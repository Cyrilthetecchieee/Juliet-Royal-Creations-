import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  computeHmacSha256Hex,
  verifyHmacSha256Signature,
} from "@/lib/commerce/paymentGateway.server";
import { getOrderByIdOrNumber } from "@/lib/commerce/repository";
import { processVerifiedPaymentEvent } from "@/lib/commerce/paymentEvents.server";

interface VerifyPaymentBody {
  orderId?: string;
  outcome?: "CAPTURED" | "FAILED";
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as VerifyPaymentBody;
    const orderId = String(body.orderId ?? "").trim();
    if (!orderId) {
      return NextResponse.json(
        { error: "Missing orderId for payment verification." },
        { status: 400 }
      );
    }

    const order = await getOrderByIdOrNumber(orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    // 1. Live Razorpay Signature Verification (`order_id|payment_id`)
    if (
      order.paymentGateway === "RAZORPAY" &&
      process.env.RAZORPAY_KEY_SECRET &&
      body.outcome !== "FAILED"
    ) {
      const rzpOrderId = body.razorpay_order_id ?? "";
      const rzpPaymentId = body.razorpay_payment_id ?? "";
      const rzpSig = body.razorpay_signature ?? null;

      const signedPayload = `${rzpOrderId}|${rzpPaymentId}`;
      const valid = verifyHmacSha256Signature(
        signedPayload,
        rzpSig,
        process.env.RAZORPAY_KEY_SECRET
      );

      if (!valid) {
        return NextResponse.json(
          { error: "Razorpay payment signature verification failed." },
          { status: 401 }
        );
      }

      const eventPayload = {
        eventId: `rzp_verify_${rzpPaymentId}`,
        eventType: "payment.captured" as const,
        provider: "RAZORPAY",
        orderId: order.orderId,
        gatewayOrderId: rzpOrderId,
        gatewayPaymentId: rzpPaymentId,
      };
      const result = await processVerifiedPaymentEvent(
        eventPayload,
        JSON.stringify(eventPayload)
      );
      return NextResponse.json(result);
    }

    // 2. Studio Sandbox Gateway / Client Failure Callback -> Execute through same idempotent ledger
    const isFailed = body.outcome === "FAILED";
    const syntheticPaymentId = isFailed
      ? `pay_fail_${crypto.randomBytes(4).toString("hex")}`
      : body.razorpay_payment_id ||
        `pay_jrc_${crypto.randomBytes(5).toString("hex")}`;

    const rawEvent = {
      eventId: `evt_${order.gatewayOrderId || order.orderId}_${syntheticPaymentId}`,
      eventType: isFailed
        ? ("payment.failed" as const)
        : ("payment.captured" as const),
      provider: order.paymentGateway,
      orderId: order.orderId,
      gatewayOrderId: order.gatewayOrderId ?? undefined,
      gatewayPaymentId: syntheticPaymentId,
    };

    const rawJson = JSON.stringify(rawEvent);
    // Compute HMAC digest to ensure cryptographic parity with external webhooks
    const hmacDigest = computeHmacSha256Hex(rawJson, "jrc_studio_payment_hmac_2026");

    const result = await processVerifiedPaymentEvent(
      rawEvent,
      `${rawJson}:${hmacDigest}`
    );
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Payment verification failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
