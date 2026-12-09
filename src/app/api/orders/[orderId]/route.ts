import { NextRequest, NextResponse } from "next/server";
import { ALL_SIZES, SizeOption } from "@/data/products";
import {
  buildDeterministicTrackingEventId,
  getOrderByIdOrNumber,
  getShipmentByAwb,
  listTrackingEventsForOrder,
  recordTrackingEventIdempotent,
  saveOrder,
  saveShipment,
} from "@/lib/commerce/repository";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await context.params;
  const { searchParams } = new URL(req.url);
  const contact = (searchParams.get("contact") ?? "").trim().toLowerCase();

  const order = await getOrderByIdOrNumber(decodeURIComponent(orderId));
  if (!order) {
    return NextResponse.json(
      { error: "No order found matching that Order ID or Waybill." },
      { status: 404 }
    );
  }

  // If `contact` query param is supplied (from /track lookup form), verify phone or email match
  if (contact) {
    const cleanDigits = contact.replace(/\D/g, "").slice(-10);
    const phoneMatches =
      cleanDigits.length === 10 && order.customer.phone.endsWith(cleanDigits);
    const emailMatches = order.customer.email.toLowerCase() === contact;

    if (!phoneMatches && !emailMatches) {
      return NextResponse.json(
        {
          error:
            "The mobile number or email entered does not match this Order ID.",
        },
        { status: 403 }
      );
    }
  }

  const shipment = order.awb ? await getShipmentByAwb(order.awb) : null;
  const events = await listTrackingEventsForOrder(order.orderId, order.awb);

  return NextResponse.json(
    {
      order,
      shipment,
      events,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

/**
 * Buyer Self-Service Actions on `/track/[orderId]`:
 * 1. `CONFIRM_NDR_REATTEMPT`: Submit alternate landmark / phone / date when carrier reports NDR
 * 2. `REQUEST_SIZE_EXCHANGE`: 7-day easy size exchange request on delivered items
 * 3. `CANCEL_PRE_DISPATCH`: Cancel order prior to courier pickup
 */
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await context.params;
  const order = await getOrderByIdOrNumber(decodeURIComponent(orderId));
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  try {
    const body = (await req.json()) as {
      action?: string;
      alternatePhone?: string;
      landmark?: string;
      preferredDate?: string;
      note?: string;
      productId?: string;
      currentSize?: SizeOption;
      requestedSize?: SizeOption;
      reason?: string;
    };

    const nowIso = new Date().toISOString();

    if (body.action === "CONFIRM_NDR_REATTEMPT") {
      const landmark = String(body.landmark ?? "").trim();
      const alternatePhone = String(body.alternatePhone ?? "")
        .replace(/\D/g, "")
        .slice(-10);

      const nextOrder = await saveOrder({
        ...order,
        customer: {
          ...order.customer,
          shippingAddress: {
            ...order.customer.shippingAddress,
            landmark: landmark || order.customer.shippingAddress.landmark,
          },
        },
        ndrResolution: {
          alternatePhone: alternatePhone || undefined,
          landmark: landmark || undefined,
          preferredDate: body.preferredDate || undefined,
          note: body.note || undefined,
          submittedBy: "BUYER",
          submittedAt: nowIso,
        },
      });

      if (order.awb) {
        const shipment = await getShipmentByAwb(order.awb);
        if (shipment) {
          await saveShipment({
            ...shipment,
            isException: false,
            exceptionType: null,
            exceptionNote: null,
            lastSyncedAt: nowIso,
          });
        }

        await recordTrackingEventIdempotent({
          eventId: buildDeterministicTrackingEventId(
            order.awb,
            nowIso,
            "NDR_BUYER_CONFIRMED",
            order.customer.shippingAddress.city
          ),
          awb: order.awb,
          orderId: order.orderId,
          timestamp: nowIso,
          rawCode: "NDR_REATTEMPT_QUEUED",
          rawStatus: "Buyer confirmed landmark & availability for priority re-attempt",
          normalizedStatus: order.fulfillmentStatus,
          normalizedStep: shipment?.currentMilestoneStep ?? 4,
          buyerTitle: "Priority Re-Attempt Scheduled",
          buyerSubtitle: `Updated delivery instructions shared with ${
            shipment?.serviceName ?? "courier partner"
          }.`,
          location: order.customer.shippingAddress.city,
          isExceptionScan: false,
        });
      }

      return NextResponse.json({
        ok: true,
        order: nextOrder,
        shipment: order.awb ? await getShipmentByAwb(order.awb) : null,
        events: await listTrackingEventsForOrder(order.orderId, order.awb),
      });
    }

    if (body.action === "REQUEST_SIZE_EXCHANGE") {
      const requestedSize = body.requestedSize as SizeOption;
      if (!ALL_SIZES.includes(requestedSize)) {
        return NextResponse.json(
          { error: "Please select a valid exchange size (S–3XL)." },
          { status: 400 }
        );
      }

      const targetItem =
        order.items.find((i) => i.productId === body.productId) ??
        order.items[0];
      const existingExchanges = order.exchangeRequests ?? [];

      const nextOrder = await saveOrder({
        ...order,
        exchangeRequests: [
          ...existingExchanges,
          {
            productId: targetItem.productId,
            currentSize: body.currentSize ?? targetItem.size,
            requestedSize,
            reason: String(body.reason || "Size fit adjustment").trim(),
            status: "REQUESTED",
            requestedAt: nowIso,
          },
        ],
      });

      return NextResponse.json({
        ok: true,
        order: nextOrder,
      });
    }

    if (body.action === "CANCEL_PRE_DISPATCH") {
      const cancellable: string[] = [
        "UNCONFIRMED",
        "PACKING",
        "READY_TO_SHIP",
        "MANIFESTED",
      ];
      if (!cancellable.includes(order.fulfillmentStatus)) {
        return NextResponse.json(
          {
            error:
              "This parcel has already been picked up by the courier and can no longer be cancelled pre-dispatch.",
          },
          { status: 400 }
        );
      }

      const nextOrder = await saveOrder({
        ...order,
        fulfillmentStatus: "CANCELLED",
        paymentStatus:
          order.paymentStatus === "PAID"
            ? "REFUND_INITIATED"
            : order.paymentStatus,
        cancellationReason:
          String(body.reason ?? "").trim() || "Cancelled by customer pre-dispatch",
      });

      return NextResponse.json({
        ok: true,
        order: nextOrder,
      });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process request." },
      { status: 400 }
    );
  }
}
