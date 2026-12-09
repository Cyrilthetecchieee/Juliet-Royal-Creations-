import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getOrderByGatewayOrderId,
  getOrderByIdOrNumber,
  hasWebhookEventProcessed,
  markOrderPaidAndConfirmedAtomic,
  recordWebhookEvent,
  saveOrder,
  updateOrderPaymentState,
} from "@/lib/commerce/repository";
import { verifyPayPalWebhookSignature } from "@/lib/payments/paypalClient";

interface PayPalWebhookResource {
  id?: string;
  status?: string;
  custom_id?: string;
  invoice_id?: string;
  amount?: {
    currency_code?: string;
    value?: string;
  };
  supplementary_data?: {
    related_ids?: {
      order_id?: string;
      capture_id?: string;
    };
  };
  purchase_units?: Array<{
    reference_id?: string;
    custom_id?: string;
    payments?: {
      captures?: Array<{
        id?: string;
        status?: string;
        amount?: {
          currency_code?: string;
          value?: string;
        };
      }>;
    };
  }>;
  payer?: {
    payer_id?: string;
    email_address?: string;
    name?: { given_name?: string; surname?: string };
    address?: { country_code?: string };
  };
  links?: Array<{ rel?: string; href?: string }>;
}

interface PayPalWebhookEvent {
  id?: string;
  event_type?: string;
  create_time?: string;
  resource?: PayPalWebhookResource;
}

function extractOrderIdentifiers(event: PayPalWebhookEvent): {
  orderId?: string;
  paypalOrderId?: string;
  captureId?: string;
} {
  const res = event.resource;
  if (!res) return {};

  const firstPu = res.purchase_units?.[0];
  const firstCapture = firstPu?.payments?.captures?.[0];

  const orderId =
    res.custom_id || firstPu?.custom_id || firstPu?.reference_id || undefined;

  const isOrderEvent = (event.event_type || "").startsWith("CHECKOUT.ORDER.");
  const paypalOrderId = isOrderEvent
    ? res.id
    : res.supplementary_data?.related_ids?.order_id;

  const captureId = isOrderEvent
    ? firstCapture?.id || res.id
    : res.supplementary_data?.related_ids?.capture_id || res.id;

  return { orderId, paypalOrderId, captureId };
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();

  let event: PayPalWebhookEvent;
  try {
    event = JSON.parse(rawBody) as PayPalWebhookEvent;
  } catch {
    return NextResponse.json(
      { error: "Malformed PayPal webhook JSON payload." },
      { status: 400 }
    );
  }

  const headers = {
    transmissionId: req.headers.get("paypal-transmission-id") || "",
    transmissionTime: req.headers.get("paypal-transmission-time") || "",
    transmissionSig: req.headers.get("paypal-transmission-sig") || "",
    certUrl: req.headers.get("paypal-cert-url") || "",
    authAlgo: req.headers.get("paypal-auth-algo") || "",
  };

  try {
    const verification = await verifyPayPalWebhookSignature({
      headers,
      webhookEvent: event as unknown as Record<string, unknown>,
    });

    if (!verification.verified) {
      return NextResponse.json(
        { error: verification.reason || "Invalid PayPal webhook signature." },
        { status: 401 }
      );
    }
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "PayPal webhook signature verification failed.";
    return NextResponse.json({ error: message }, { status: 401 });
  }

  const eventId = String(event.id ?? "").trim();
  if (!eventId) {
    return NextResponse.json(
      { error: "Missing PayPal event id." },
      { status: 400 }
    );
  }

  // Strict idempotency check in `webhookEvents/{event.id}`
  if (await hasWebhookEventProcessed(eventId)) {
    return NextResponse.json(
      { ok: true, duplicate: true, eventId },
      { status: 200 }
    );
  }

  const eventType = String(event.event_type ?? "").trim();
  const { orderId, paypalOrderId, captureId } = extractOrderIdentifiers(event);

  const order =
    (orderId ? await getOrderByIdOrNumber(orderId) : null) ??
    (paypalOrderId ? await getOrderByGatewayOrderId(paypalOrderId) : null);

  if (!order) {
    return NextResponse.json(
      { error: "Matching order not found for PayPal webhook." },
      { status: 404 }
    );
  }

  const nowIso = new Date().toISOString();
  const payloadHash = crypto
    .createHash("sha256")
    .update(rawBody)
    .digest("hex");

  let outcome = "IGNORED_UNHANDLED_EVENT";

  if (
    eventType === "PAYMENT.CAPTURE.COMPLETED" ||
    eventType === "CHECKOUT.ORDER.COMPLETED"
  ) {
    const resolvedCaptureId = captureId || `pp_cap_${Date.now().toString(36)}`;
    const payerName = [
      event.resource?.payer?.name?.given_name,
      event.resource?.payer?.name?.surname,
    ]
      .filter(Boolean)
      .join(" ")
      .trim();

    await markOrderPaidAndConfirmedAtomic({
      orderId: order.orderId,
      captureId: resolvedCaptureId,
      gatewayOrderId: paypalOrderId ?? order.gatewayOrderId,
      payer: event.resource?.payer
        ? {
            payerId: event.resource.payer.payer_id,
            email: event.resource.payer.email_address,
            name: payerName || undefined,
            countryCode: event.resource.payer.address?.country_code,
          }
        : undefined,
      rawCode: eventType,
      rawStatus: `PayPal webhook verified (${eventType}: ${resolvedCaptureId})`,
    });

    outcome = "PAID_AND_CONFIRMED";
  } else if (
    eventType === "PAYMENT.CAPTURE.DENIED" ||
    eventType === "PAYMENT.CAPTURE.DECLINED"
  ) {
    if (order.paymentStatus === "PAID") {
      outcome = "IGNORED_ALREADY_PAID";
    } else {
      await updateOrderPaymentState(order.orderId, {
        paymentStatus: "FAILED",
        gatewayPaymentId: captureId ?? order.gatewayPaymentId,
        promoteToPackingIfUnconfirmed: false,
      });
      outcome = "MARKED_PAYMENT_FAILED";
    }
  } else if (eventType === "PAYMENT.CAPTURE.REFUNDED") {
    const refundAmount = event.resource?.amount?.value || order.paypalAmount || String(order.pricing.grandTotal);
    const refundCurrency =
      event.resource?.amount?.currency_code || order.paypalCurrency || "USD";

    await saveOrder({
      ...order,
      paymentStatus: "REFUNDED",
      refund: {
        refundId: event.resource?.id || `pp_ref_${Date.now().toString(36)}`,
        amount: refundAmount,
        currency: refundCurrency,
        status: event.resource?.status || "COMPLETED",
        refundedAt: event.create_time || nowIso,
      },
    });
    outcome = "MARKED_REFUNDED";
  }

  await recordWebhookEvent({
    eventId,
    source: "PAYMENT",
    provider: "PAYPAL",
    referenceId: order.orderId,
    payloadHash,
    processedAt: nowIso,
    outcome,
  });

  return NextResponse.json(
    { ok: true, duplicate: false, eventId, outcome, orderId: order.orderId },
    { status: 200 }
  );
}
