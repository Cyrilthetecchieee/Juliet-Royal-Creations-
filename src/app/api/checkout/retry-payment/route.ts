import { NextRequest, NextResponse } from "next/server";
import { initializePrepaidGatewayOrder } from "@/lib/commerce/paymentGateway.server";
import {
  getOrderByIdOrNumber,
  updateOrderPaymentState,
} from "@/lib/commerce/repository";

/**
 * One-click Retry Payment endpoint: issues a fresh gatewayOrderId for a
 * FAILED or PENDING order without losing items, pricing, or shipping address.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { orderId?: string };
    const orderId = String(body.orderId ?? "").trim();
    const order = await getOrderByIdOrNumber(orderId);

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.paymentStatus === "PAID") {
      return NextResponse.json(
        { error: "This order has already been paid.", order },
        { status: 400 }
      );
    }

    const gatewayInit = await initializePrepaidGatewayOrder({
      orderId: order.orderId,
      orderNumber: order.orderNumber,
      amountInr: order.pricing.grandTotal,
      customerName: order.customer.name,
      customerEmail: order.customer.email,
      customerPhone: order.customer.phone,
    });

    const updated = await updateOrderPaymentState(order.orderId, {
      paymentStatus: "PENDING",
      gatewayOrderId: gatewayInit.gatewayOrderId,
      promoteToPackingIfUnconfirmed: false,
    });

    return NextResponse.json({
      orderId: order.orderId,
      orderNumber: order.orderNumber,
      gateway: gatewayInit.gateway,
      gatewayOrderId: gatewayInit.gatewayOrderId,
      gatewayKeyId: gatewayInit.gatewayKeyId,
      paymentSessionId: gatewayInit.paymentSessionId ?? null,
      amount: order.pricing.grandTotal,
      amountPaise: gatewayInit.amountPaise,
      currency: "INR",
      order: updated,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to re-initialize payment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
