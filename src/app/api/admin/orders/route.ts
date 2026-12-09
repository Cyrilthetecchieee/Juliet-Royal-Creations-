import { NextRequest, NextResponse } from "next/server";
import { verifyAdminPasscode } from "@/lib/commerce/adminAuth";
import {
  getOrderByIdOrNumber,
  listAllOrders,
  listAllShipments,
} from "@/lib/commerce/repository";
import { compareCarrierQuotesForOrder } from "@/lib/shipping/carriers";

export async function GET(req: NextRequest) {
  if (!verifyAdminPasscode(req)) {
    return NextResponse.json(
      { error: "Invalid studio admin passcode." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(req.url);
  const quoteOrderId = searchParams.get("quoteOrderId");

  if (quoteOrderId) {
    const order = await getOrderByIdOrNumber(quoteOrderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    const quotes = await compareCarrierQuotesForOrder(order);
    return NextResponse.json(
      { orderId: order.orderId, quotes },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const [orders, shipmentsList] = await Promise.all([
    listAllOrders(),
    listAllShipments(),
  ]);

  const shipmentsByAwb = Object.fromEntries(
    shipmentsList.map((s) => [s.awb, s])
  );

  return NextResponse.json(
    {
      orders,
      shipmentsByAwb,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
