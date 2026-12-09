import crypto from "node:crypto";
import {
  buildDeterministicTrackingEventId,
  getOrderByGatewayOrderId,
  getOrderByIdOrNumber,
  hasWebhookEventProcessed,
  recordTrackingEventIdempotent,
  recordWebhookEvent,
  updateOrderPaymentState,
} from "@/lib/commerce/repository";

export interface PaymentWebhookNormalizedPayload {
  eventId: string;
  eventType: "payment.captured" | "payment.failed" | "payment.authorized";
  provider: string;
  orderId?: string;
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
}

export async function processVerifiedPaymentEvent(
  parsed: PaymentWebhookNormalizedPayload,
  rawBodyForHash: string
) {
  // 1. Strict idempotency check in `webhookEvents/{eventId}`
  if (await hasWebhookEventProcessed(parsed.eventId)) {
    return { ok: true, duplicate: true, eventId: parsed.eventId };
  }

  const order =
    (parsed.orderId ? await getOrderByIdOrNumber(parsed.orderId) : null) ??
    (parsed.gatewayOrderId
      ? await getOrderByGatewayOrderId(parsed.gatewayOrderId)
      : null);

  if (!order) {
    return { ok: false, error: "Matching order not found.", status: 404 };
  }

  const nowIso = new Date().toISOString();
  const payloadHash = crypto
    .createHash("sha256")
    .update(rawBodyForHash)
    .digest("hex");

  if (parsed.eventType === "payment.captured") {
    const updated = await updateOrderPaymentState(order.orderId, {
      paymentStatus: "PAID",
      gatewayPaymentId:
        parsed.gatewayPaymentId ?? `pay_${Date.now().toString(36)}`,
      promoteToPackingIfUnconfirmed: true,
    });

    // Write Milestone 1 (Order Confirmed) to `trackingEvents`
    await recordTrackingEventIdempotent({
      eventId: buildDeterministicTrackingEventId(
        order.orderId,
        order.createdAt,
        "ORDER_CONFIRMED",
        "Madurai Studio"
      ),
      awb: order.awb || "PENDING",
      orderId: order.orderId,
      timestamp: nowIso,
      rawCode: "PAYMENT_CAPTURED",
      rawStatus: `Prepaid payment captured (${
        parsed.gatewayPaymentId ?? "Verified"
      })`,
      normalizedStatus: updated?.fulfillmentStatus ?? "PACKING",
      normalizedStep: 1,
      buyerTitle: "Order Confirmed",
      buyerSubtitle:
        "Your order has been verified and sent to our Madurai studio.",
      location: "Madurai, Tamil Nadu",
      isExceptionScan: false,
    });

    await recordWebhookEvent({
      eventId: parsed.eventId,
      source: "PAYMENT",
      provider: parsed.provider,
      referenceId: order.orderId,
      payloadHash,
      processedAt: nowIso,
      outcome: "PAID_AND_CONFIRMED",
    });

    return { ok: true, duplicate: false, order: updated };
  }

  if (parsed.eventType === "payment.failed") {
    if (order.paymentStatus === "PAID") {
      await recordWebhookEvent({
        eventId: parsed.eventId,
        source: "PAYMENT",
        provider: parsed.provider,
        referenceId: order.orderId,
        payloadHash,
        processedAt: nowIso,
        outcome: "IGNORED_ALREADY_PAID",
      });
      return { ok: true, duplicate: false, order };
    }

    const updated = await updateOrderPaymentState(order.orderId, {
      paymentStatus: "FAILED",
      gatewayPaymentId: parsed.gatewayPaymentId ?? null,
      promoteToPackingIfUnconfirmed: false,
    });

    await recordWebhookEvent({
      eventId: parsed.eventId,
      source: "PAYMENT",
      provider: parsed.provider,
      referenceId: order.orderId,
      payloadHash,
      processedAt: nowIso,
      outcome: "MARKED_PAYMENT_FAILED",
    });

    return { ok: true, duplicate: false, order: updated };
  }

  const updated =
    order.paymentStatus === "PAID"
      ? order
      : await updateOrderPaymentState(order.orderId, {
          paymentStatus: "AUTHORIZED",
          gatewayPaymentId: parsed.gatewayPaymentId ?? null,
        });

  await recordWebhookEvent({
    eventId: parsed.eventId,
    source: "PAYMENT",
    provider: parsed.provider,
    referenceId: order.orderId,
    payloadHash,
    processedAt: nowIso,
    outcome: "AUTHORIZED",
  });

  return { ok: true, duplicate: false, order: updated };
}
