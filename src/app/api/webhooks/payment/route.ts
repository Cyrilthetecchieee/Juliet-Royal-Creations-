import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getPaymentWebhookSecret,
  verifyHmacSha256Signature,
} from "@/lib/commerce/paymentGateway.server";
import {
  PaymentWebhookNormalizedPayload,
  processVerifiedPaymentEvent,
} from "@/lib/commerce/paymentEvents.server";

function parsePaymentWebhookPayload(
  rawJson: Record<string, unknown>,
  headerEventId: string | null
): PaymentWebhookNormalizedPayload | null {
  const eventStr = String(
    rawJson.event ?? rawJson.type ?? rawJson.eventType ?? ""
  );
  const payloadObj = rawJson.payload as
    | {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            notes?: { orderId?: string };
          };
        };
      }
    | undefined;

  const entity = payloadObj?.payment?.entity;
  const gatewayPaymentId =
    entity?.id ||
    (typeof rawJson.gatewayPaymentId === "string"
      ? rawJson.gatewayPaymentId
      : undefined);
  const gatewayOrderId =
    entity?.order_id ||
    (typeof rawJson.gatewayOrderId === "string"
      ? rawJson.gatewayOrderId
      : undefined);
  const orderId =
    entity?.notes?.orderId ||
    (typeof rawJson.orderId === "string" ? rawJson.orderId : undefined);

  let eventType:
    | "payment.captured"
    | "payment.failed"
    | "payment.authorized"
    | null = null;

  if (
    eventStr === "payment.captured" ||
    eventStr === "PAYMENT_SUCCESS_WEBHOOK"
  ) {
    eventType = "payment.captured";
  } else if (
    eventStr === "payment.failed" ||
    eventStr === "PAYMENT_FAILED_WEBHOOK"
  ) {
    eventType = "payment.failed";
  } else if (eventStr === "payment.authorized") {
    eventType = "payment.authorized";
  }

  if (!eventType) return null;

  const fallbackId = crypto
    .createHash("sha256")
    .update(
      `${eventType}:${orderId ?? ""}:${gatewayOrderId ?? ""}:${
        gatewayPaymentId ?? ""
      }`
    )
    .digest("hex")
    .slice(0, 24);

  return {
    eventId:
      headerEventId ||
      (typeof rawJson.eventId === "string"
        ? rawJson.eventId
        : `pay_evt_${fallbackId}`),
    eventType,
    provider:
      typeof rawJson.provider === "string" ? rawJson.provider : "RAZORPAY",
    orderId,
    gatewayOrderId,
    gatewayPaymentId,
  };
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature =
    req.headers.get("x-razorpay-signature") ||
    req.headers.get("x-webhook-signature");

  const secret = getPaymentWebhookSecret();
  if (!verifyHmacSha256Signature(rawBody, signature, secret)) {
    return NextResponse.json(
      { error: "Invalid HMAC-SHA256 payment webhook signature." },
      { status: 401 }
    );
  }

  try {
    const json = JSON.parse(rawBody) as Record<string, unknown>;
    const headerEventId =
      req.headers.get("x-razorpay-event-id") || req.headers.get("x-webhook-id");
    const parsed = parsePaymentWebhookPayload(json, headerEventId);

    if (!parsed) {
      return NextResponse.json(
        { ok: true, ignored: true, reason: "Unhandled payment event type." },
        { status: 200 }
      );
    }

    const result = await processVerifiedPaymentEvent(parsed, rawBody);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status ?? 400 }
      );
    }

    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON webhook body." },
      { status: 400 }
    );
  }
}
