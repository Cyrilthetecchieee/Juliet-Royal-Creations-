import { OrderLineItem, OrderPricing } from "@/types/commerce";

interface CachedOAuthToken {
  token: string;
  expiresAtMs: number;
  cacheKey: string;
}

let cachedPayPalToken: CachedOAuthToken | null = null;

/**
 * Resolves the PayPal REST API base URL from PAYPAL_ENV.
 * Uses sandbox unless PAYPAL_ENV is explicitly 'live'.
 */
export function getPayPalBaseUrl(): string {
  const env = (process.env.PAYPAL_ENV || "sandbox").trim().toLowerCase();
  return env === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
}

export function getPayPalCurrency(): string {
  return (
    process.env.PAYPAL_CURRENCY ||
    process.env.NEXT_PUBLIC_PAYPAL_CURRENCY ||
    "USD"
  )
    .trim()
    .toUpperCase();
}

export function getPayPalCredentials(): {
  clientId: string;
  clientSecret: string;
} {
  const clientId = (
    process.env.PAYPAL_CLIENT_ID ||
    process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ||
    ""
  ).trim();
  const clientSecret = (process.env.PAYPAL_CLIENT_SECRET || "").trim();

  if (!clientId || !clientSecret) {
    throw new Error(
      "PayPal server credentials are not configured. Set PAYPAL_CLIENT_ID (or NEXT_PUBLIC_PAYPAL_CLIENT_ID) and PAYPAL_CLIENT_SECRET in .env.local."
    );
  }

  return { clientId, clientSecret };
}

/**
 * Retrieves and caches an OAuth2 access token from PayPal `/v1/oauth2/token`,
 * automatically refreshing 60 seconds before expiry.
 */
export async function getPayPalAccessToken(): Promise<string> {
  const baseUrl = getPayPalBaseUrl();
  const { clientId, clientSecret } = getPayPalCredentials();
  const cacheKey = `${baseUrl}:${clientId}`;

  if (
    cachedPayPalToken &&
    cachedPayPalToken.cacheKey === cacheKey &&
    Date.now() < cachedPayPalToken.expiresAtMs - 60_000
  ) {
    return cachedPayPalToken.token;
  }

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString(
    "base64"
  );

  const res = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `PayPal OAuth2 token request failed (${res.status}): ${errText || res.statusText}`
    );
  }

  const data = (await res.json()) as {
    access_token?: string;
    expires_in?: number;
  };

  if (!data.access_token) {
    throw new Error("PayPal OAuth2 response did not include an access_token.");
  }

  const expiresInSec =
    typeof data.expires_in === "number" && data.expires_in > 0
      ? data.expires_in
      : 32400;

  cachedPayPalToken = {
    token: data.access_token,
    expiresAtMs: Date.now() + expiresInSec * 1000,
    cacheKey,
  };

  return data.access_token;
}

export async function paypalApiRequest<T>(
  apiPath: string,
  options: {
    method?: "GET" | "POST" | "PATCH";
    body?: unknown;
    idempotencyKey?: string;
  } = {}
): Promise<T> {
  const baseUrl = getPayPalBaseUrl();
  const accessToken = await getPayPalAccessToken();

  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (options.idempotencyKey) {
    headers["PayPal-Request-Id"] = options.idempotencyKey;
  }

  const res = await fetch(`${baseUrl}${apiPath}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  const text = await res.text();
  let parsed: unknown = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }

  if (!res.ok) {
    const paypalMsg =
      (parsed as { message?: string; details?: Array<{ description?: string }> } | null)
        ?.details?.[0]?.description ||
      (parsed as { message?: string } | null)?.message ||
      text ||
      res.statusText;
    throw new Error(`PayPal API error (${res.status}): ${paypalMsg}`);
  }

  return parsed as T;
}

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export interface PayPalComputedBreakdown {
  currencyCode: string;
  exchangeRateFromInr: number;
  itemTotal: string;
  shipping: string;
  discount: string;
  grandTotal: string;
  items: Array<{
    name: string;
    sku: string;
    unit_amount: { currency_code: string; value: string };
    quantity: string;
    category: "PHYSICAL_GOODS";
  }>;
}

/**
 * Converts authoritative server INR pricing into PayPal currency while
 * mathematically guaranteeing PayPal's strict breakdown invariant:
 * sum(unit_amount * qty) === item_total AND item_total + shipping - discount === grandTotal.
 */
export function buildPayPalOrderBreakdown(
  items: OrderLineItem[],
  pricing: OrderPricing,
  currencyCode: string = getPayPalCurrency()
): PayPalComputedBreakdown {
  const isInr = currencyCode === "INR";
  const configuredRate = Number(process.env.PAYPAL_INR_TO_USD_RATE || "0.012");
  const rate =
    isInr || !Number.isFinite(configuredRate) || configuredRate <= 0
      ? isInr
        ? 1
        : 0.012
      : configuredRate;

  const paypalItems = items.map((item) => {
    const convertedUnit = roundCurrency(item.unitPrice * rate);
    return {
      name: `${item.title} (Size ${item.size})`.slice(0, 127),
      sku: item.sku.slice(0, 127),
      unit_amount: {
        currency_code: currencyCode,
        value: convertedUnit.toFixed(2),
      },
      quantity: String(item.qty),
      category: "PHYSICAL_GOODS" as const,
      _lineTotal: roundCurrency(convertedUnit * item.qty),
    };
  });

  const itemTotalNum = roundCurrency(
    paypalItems.reduce((sum, li) => sum + li._lineTotal, 0)
  );
  const shippingNum = roundCurrency(pricing.shippingFee * rate);
  const rawDiscountNum = roundCurrency(
    (pricing.bundleDiscount + pricing.couponDiscount) * rate
  );
  const discountNum = Math.min(rawDiscountNum, itemTotalNum);
  const grandTotalNum = roundCurrency(
    Math.max(0.01, itemTotalNum + shippingNum - discountNum)
  );

  return {
    currencyCode,
    exchangeRateFromInr: rate,
    itemTotal: itemTotalNum.toFixed(2),
    shipping: shippingNum.toFixed(2),
    discount: discountNum.toFixed(2),
    grandTotal: grandTotalNum.toFixed(2),
    items: paypalItems.map(({ _lineTotal: _, ...rest }) => rest),
  };
}

export interface PayPalWebhookHeaders {
  transmissionId: string;
  transmissionTime: string;
  transmissionSig: string;
  certUrl: string;
  authAlgo: string;
}

export async function verifyPayPalWebhookSignature(params: {
  headers: PayPalWebhookHeaders;
  webhookEvent: Record<string, unknown>;
}): Promise<{ verified: boolean; status?: string; reason?: string }> {
  const webhookId = (process.env.PAYPAL_WEBHOOK_ID || "").trim();
  if (!webhookId) {
    return { verified: false, reason: "PAYPAL_WEBHOOK_ID is not configured." };
  }

  const { headers, webhookEvent } = params;
  if (
    !headers.transmissionId ||
    !headers.transmissionTime ||
    !headers.transmissionSig ||
    !headers.certUrl ||
    !headers.authAlgo
  ) {
    return {
      verified: false,
      reason: "Missing required PayPal webhook signature headers.",
    };
  }

  const verification = await paypalApiRequest<{
    verification_status?: string;
  }>("/v1/notifications/verify-webhook-signature", {
    method: "POST",
    body: {
      auth_algo: headers.authAlgo,
      cert_url: headers.certUrl,
      transmission_id: headers.transmissionId,
      transmission_sig: headers.transmissionSig,
      transmission_time: headers.transmissionTime,
      webhook_id: webhookId,
      webhook_event: webhookEvent,
    },
  });

  const ok = verification.verification_status === "SUCCESS";
  return {
    verified: ok,
    status: verification.verification_status,
    reason: ok ? undefined : "PayPal webhook signature verification did not succeed.",
  };
}
