import { NextRequest, NextResponse } from "next/server";
import { verifyAdminPasscode } from "@/lib/commerce/adminAuth";
import {
  buildDeterministicTrackingEventId,
  getOrderByIdOrNumber,
  getShipmentByAwb,
  recordTrackingEventIdempotent,
  saveOrder,
  saveShipment,
} from "@/lib/commerce/repository";
import { getCarrierAdapter } from "@/lib/shipping/carriers";
import { WAREHOUSE_ORIGIN_PINCODE } from "@/lib/shipping/eddCalculator";
import { ingestCarrierScansForAwb } from "@/lib/shipping/trackingNormalizer";
import { CarrierCode, ShipmentDocument } from "@/types/commerce";

export async function POST(req: NextRequest) {
  if (!verifyAdminPasscode(req)) {
    return NextResponse.json(
      { error: "Invalid studio admin passcode." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as {
      action?: string;
      orderId?: string;
      carrierCode?: CarrierCode;
      serviceId?: string;
      pickupDate?: string;
      pickupSlot?: string;
      scanPreset?:
        | "PICKED_UP"
        | "IN_TRANSIT"
        | "OUT_FOR_DELIVERY"
        | "DELIVERED"
        | "NDR"
        | "RTO_IN_TRANSIT";
      location?: string;
      note?: string;
      alternatePhone?: string;
      landmark?: string;
    };

    const orderId = String(body.orderId ?? "").trim();
    const order = await getOrderByIdOrNumber(orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const nowIso = new Date().toISOString();

    // 1. Mark Order Packed & Ready to Ship
    if (body.action === "MARK_READY_TO_SHIP") {
      const updated = await saveOrder({
        ...order,
        fulfillmentStatus: "READY_TO_SHIP",
      });

      await recordTrackingEventIdempotent({
        eventId: buildDeterministicTrackingEventId(
          order.orderId,
          nowIso,
          "READY_TO_SHIP",
          "Madurai Studio"
        ),
        awb: order.awb || "PENDING",
        orderId: order.orderId,
        timestamp: nowIso,
        rawCode: "PACKED",
        rawStatus: "Steamed, folded in signature tissue, and ready for waybill",
        normalizedStatus: "READY_TO_SHIP",
        normalizedStep: 2,
        buyerTitle: "Packed & Ready",
        buyerSubtitle:
          "Quality-checked, tissue-wrapped, and queued for courier waybill assignment.",
        location: "Madurai, Tamil Nadu",
        isExceptionScan: false,
      });

      return NextResponse.json({ ok: true, order: updated });
    }

    // 2. One-Click Ship with Selected Carrier (or Switch Carrier Prior to Pickup)
    if (body.action === "CREATE_SHIPMENT") {
      const carrierCode: CarrierCode = body.carrierCode || "DELHIVERY";
      const serviceId = body.serviceId || "DELHIVERY_SURFACE";

      // If switching courier prior to pickup, void previous manifested AWB first
      if (order.awb && order.fulfillmentStatus === "MANIFESTED") {
        const prevShipment = await getShipmentByAwb(order.awb);
        if (prevShipment) {
          const prevAdapter = getCarrierAdapter(prevShipment.carrierCode);
          await prevAdapter.cancelShipment(prevShipment.awb);
        }
      }

      const adapter = getCarrierAdapter(carrierCode);
      const created = await adapter.createShipment(order, serviceId);

      const newShipment: ShipmentDocument = {
        awb: created.awb,
        orderId: order.orderId,
        orderNumber: order.orderNumber,
        carrierCode: created.carrierCode,
        serviceName: created.courierName,
        labelUrl: created.labelUrl,
        trackingUrl: created.trackingUrl,
        pickupScheduledAt: null,
        pickupSlot: null,
        originPincode: WAREHOUSE_ORIGIN_PINCODE,
        destPincode: order.customer.shippingAddress.pincode,
        weightGrams: order.weightGrams,
        shippingChargeEstimate: created.estimatedChargeInr,
        currentNormalizedStatus: "MANIFESTED",
        currentMilestoneStep: 2,
        currentLocation: "Juliet Royal Madurai Studio",
        estimatedDeliveryDate: created.eddIso,
        isException: false,
        exceptionType: null,
        exceptionNote: null,
        lastSyncedAt: nowIso,
        createdAt: nowIso,
      };

      await saveShipment(newShipment);

      const updatedOrder = await saveOrder({
        ...order,
        fulfillmentStatus: "MANIFESTED",
        assignedCarrier: created.carrierCode,
        assignedServiceName: created.courierName,
        awb: created.awb,
      });

      await recordTrackingEventIdempotent({
        eventId: buildDeterministicTrackingEventId(
          created.awb,
          nowIso,
          "MANIFESTED",
          "Madurai Studio"
        ),
        awb: created.awb,
        orderId: order.orderId,
        timestamp: nowIso,
        rawCode: "Manifested",
        rawStatus: `Waybill ${created.awb} generated via ${created.courierName}`,
        normalizedStatus: "MANIFESTED",
        normalizedStep: 2,
        buyerTitle: "Packed & Ready",
        buyerSubtitle: `Quality-checked, folded, and assigned waybill ${created.awb} via ${created.courierName}.`,
        location: "Madurai, Tamil Nadu",
        isExceptionScan: false,
      });

      return NextResponse.json({
        ok: true,
        order: updatedOrder,
        shipment: newShipment,
      });
    }

    // 3. Schedule Courier Pickup
    if (body.action === "SCHEDULE_PICKUP") {
      if (!order.awb || !order.assignedCarrier) {
        return NextResponse.json(
          { error: "Assign a carrier waybill before scheduling pickup." },
          { status: 400 }
        );
      }

      const shipment = await getShipmentByAwb(order.awb);
      if (!shipment) {
        return NextResponse.json(
          { error: "Shipment record not found." },
          { status: 404 }
        );
      }

      const pickupDate =
        body.pickupDate || new Date().toISOString().slice(0, 10);
      const pickupSlot = body.pickupSlot || "14:00 - 18:00 IST";

      const adapter = getCarrierAdapter(order.assignedCarrier);
      const scheduled = await adapter.schedulePickup(
        [order.awb],
        pickupDate,
        pickupSlot
      );

      const updatedShipment = await saveShipment({
        ...shipment,
        pickupScheduledAt: `${pickupDate} (${pickupSlot})`,
        pickupSlot,
        lastSyncedAt: nowIso,
      });

      return NextResponse.json({
        ok: true,
        pickup: scheduled,
        shipment: updatedShipment,
      });
    }

    // 4. Push Carrier Scan / Exception Update (Live Admin Console / Carrier Simulation)
    if (body.action === "PUSH_CARRIER_SCAN") {
      if (!order.awb) {
        return NextResponse.json(
          { error: "Generate waybill before pushing carrier scans." },
          { status: 400 }
        );
      }

      const preset = body.scanPreset || "IN_TRANSIT";
      const destCity = order.customer.shippingAddress.city || "Destination";

      const presetMap: Record<
        string,
        { rawCode: string; rawStatus: string; defaultLoc: string }
      > = {
        PICKED_UP: {
          rawCode: "Picked Up",
          rawStatus: "Picked up from Juliet Royal Madurai Studio",
          defaultLoc: "Madurai Hub, Tamil Nadu",
        },
        IN_TRANSIT: {
          rawCode: "In Transit",
          rawStatus: `Arrived at ${destCity} Regional Linehaul Hub`,
          defaultLoc: `${destCity} Hub`,
        },
        OUT_FOR_DELIVERY: {
          rawCode: "Dispatched",
          rawStatus: "Out for delivery with local courier executive",
          defaultLoc: `${destCity} Delivery Center`,
        },
        DELIVERED: {
          rawCode: "Delivered",
          rawStatus: `Delivered safely to ${order.customer.name}`,
          defaultLoc: destCity,
        },
        NDR: {
          rawCode: "Pending / NDR",
          rawStatus:
            body.note ||
            "Customer unavailable / phone unreachable at doorstep",
          defaultLoc: `${destCity} Delivery Center`,
        },
        RTO_IN_TRANSIT: {
          rawCode: "RTO",
          rawStatus:
            body.note ||
            "Maximum delivery attempts exceeded — RTO initiated to Madurai 625001",
          defaultLoc: `${destCity} Hub`,
        },
      };

      const chosen = presetMap[preset] ?? presetMap.IN_TRANSIT;
      const result = await ingestCarrierScansForAwb(order.awb, [
        {
          timestamp: nowIso,
          rawCode: chosen.rawCode,
          rawStatus: chosen.rawStatus,
          location: body.location?.trim() || chosen.defaultLoc,
          instructions: body.note,
        },
      ]);

      return NextResponse.json({
        ok: true,
        order: result.order,
        shipment: result.shipment,
      });
    }

    // 5. Admin NDR Re-Attempt Instruction Submission
    if (body.action === "RESOLVE_NDR") {
      if (!order.awb) {
        return NextResponse.json(
          { error: "No active waybill on order." },
          { status: 400 }
        );
      }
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

      const updatedOrder = await saveOrder({
        ...order,
        ndrResolution: {
          alternatePhone: body.alternatePhone || undefined,
          landmark: body.landmark || undefined,
          note: body.note || "Re-attempt requested by Madurai studio team",
          submittedBy: "ADMIN",
          submittedAt: nowIso,
        },
      });

      await recordTrackingEventIdempotent({
        eventId: buildDeterministicTrackingEventId(
          order.awb,
          nowIso,
          "ADMIN_NDR_REATTEMPT",
          order.customer.shippingAddress.city
        ),
        awb: order.awb,
        orderId: order.orderId,
        timestamp: nowIso,
        rawCode: "REATTEMPT_QUEUED",
        rawStatus:
          body.note ||
          "NDR re-attempt instructions transmitted to courier delivery center",
        normalizedStatus: order.fulfillmentStatus,
        normalizedStep: shipment?.currentMilestoneStep ?? 4,
        buyerTitle: "Re-Attempt Scheduled",
        buyerSubtitle:
          "Our studio team updated your courier partner for priority doorstep re-attempt.",
        location: order.customer.shippingAddress.city,
        isExceptionScan: false,
      });

      return NextResponse.json({
        ok: true,
        order: updatedOrder,
        shipment: await getShipmentByAwb(order.awb),
      });
    }

    return NextResponse.json(
      { error: "Unsupported admin shipping action." },
      { status: 400 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to execute shipping action.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
