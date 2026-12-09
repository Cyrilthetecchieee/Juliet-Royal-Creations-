import {
  ExceptionType,
  FulfillmentStatus,
  OrderDocument,
  ShipmentDocument,
  TrackingEventDocument,
  TrackingMilestoneStep,
} from "@/types/commerce";
import {
  buildDeterministicTrackingEventId,
  getOrderByIdOrNumber,
  getShipmentByAwb,
  recordTrackingEventIdempotent,
  saveOrder,
  saveShipment,
} from "@/lib/commerce/repository";
import { RawCarrierScan } from "@/lib/shipping/carriers/types";

export interface NormalizedScanOutput {
  normalizedStatus: FulfillmentStatus;
  normalizedStep: TrackingMilestoneStep;
  buyerTitle: string;
  buyerSubtitle: string;
  isException: boolean;
  exceptionType: ExceptionType;
  exceptionNote: string | null;
}

function cleanCityLabel(location: string): string {
  const trimmed = (location || "").trim();
  if (!trimmed) return "regional transit";
  return trimmed.replace(/\s+hub$/i, "").trim();
}

/**
 * Two-Layer Scan Normalizer:
 * Maps raw carrier scan strings/codes (Delhivery, Blue Dart, DTDC, Shiprocket)
 * into the 5 canonical buyer milestones + parallel exception metadata.
 */
export function normalizeCarrierScan(params: {
  rawCode: string;
  rawStatus: string;
  instructions?: string;
  location: string;
  awb: string;
  carrierName: string;
}): NormalizedScanOutput {
  const combined =
    `${params.rawCode} ${params.rawStatus} ${params.instructions ?? ""}`.toLowerCase();
  const city = cleanCityLabel(params.location);

  // 1. Delivered
  if (
    /\bdelivered\b/.test(combined) &&
    !/\brto\b/.test(combined) &&
    !/\bundelivered\b/.test(combined) &&
    !/\bnot delivered\b/.test(combined)
  ) {
    return {
      normalizedStatus: "DELIVERED",
      normalizedStep: 5,
      buyerTitle: "Delivered",
      buyerSubtitle: "Delivered safely.",
      isException: false,
      exceptionType: null,
      exceptionNote: null,
    };
  }

  // 2. RTO (Return to Origin)
  if (/\brto\b/.test(combined) || params.rawCode.toUpperCase() === "RT") {
    const isRtoDelivered = /\brto[_\s-]*delivered\b/.test(combined);
    return {
      normalizedStatus: isRtoDelivered ? "RTO_DELIVERED" : "RTO_IN_TRANSIT",
      normalizedStep: 3,
      buyerTitle: isRtoDelivered
        ? "Returned to Madurai Studio"
        : "Return to Studio in Progress",
      buyerSubtitle:
        "Parcel could not be completed at destination and is returning to our Madurai studio.",
      isException: true,
      exceptionType: "RTO",
      exceptionNote:
        "This parcel is returning to our studio after unsuccessful delivery attempts. Contact concierge for instant re-dispatch or refund.",
    };
  }

  // 3. NDR / Delivery Attempted / Customer Unavailable / Address Issue
  if (
    /\bndr\b/.test(combined) ||
    /\bundelivered\b/.test(combined) ||
    /\bunavailable\b/.test(combined) ||
    /\bunreachable\b/.test(combined) ||
    /\baddress incomplete\b/.test(combined) ||
    /\bdoor locked\b/.test(combined) ||
    /\bpending\b/.test(combined)
  ) {
    const isAddress = /\baddress\b|\blandmark\b|\bpincode\b/.test(combined);
    return {
      normalizedStatus: "OUT_FOR_DELIVERY",
      normalizedStep: 4,
      buyerTitle: "Delivery Attempted — Confirm Availability",
      buyerSubtitle:
        "Courier partner attempted delivery today. Confirm your availability or alternate landmark below.",
      isException: true,
      exceptionType: isAddress ? "ADDRESS_ISSUE" : "NDR",
      exceptionNote:
        "Delivery attempted — confirm your availability or alternate landmark so we can prioritize your next delivery attempt.",
    };
  }

  // 4. Weather / Linehaul Delay
  if (/\bweather\b|\brain\b|\bdelay\b|\bdisruption\b/.test(combined)) {
    return {
      normalizedStatus: "IN_TRANSIT",
      normalizedStep: 3,
      buyerTitle: "Shipped / In Transit",
      buyerSubtitle: `In transit via ${city} hub — minor route delay reported.`,
      isException: true,
      exceptionType: "WEATHER_DELAY",
      exceptionNote:
        "Carrier reported a brief weather/linehaul delay near transit hub. Your parcel is safe and moving on priority.",
    };
  }

  // 5. Out for Delivery / Dispatched
  if (
    /\bout for delivery\b/.test(combined) ||
    /\bdispatched\b/.test(combined) ||
    params.rawCode.toUpperCase() === "OFD"
  ) {
    return {
      normalizedStatus: "OUT_FOR_DELIVERY",
      normalizedStep: 4,
      buyerTitle: "Out for Delivery",
      buyerSubtitle: "Your Juliet Royal parcel is out for delivery today.",
      isException: false,
      exceptionType: null,
      exceptionNote: null,
    };
  }

  // 6. Picked Up
  if (/\bpicked up\b|\bpickup completed\b/.test(combined)) {
    return {
      normalizedStatus: "PICKED_UP",
      normalizedStep: 3,
      buyerTitle: "Shipped / In Transit",
      buyerSubtitle: `Picked up from our Madurai studio — departed ${city} hub.`,
      isException: false,
      exceptionType: null,
      exceptionNote: null,
    };
  }

  // 7. Manifested / Packed & Ready
  if (/\bmanifested\b|\bdata received\b|\bwaybill\b/.test(combined)) {
    return {
      normalizedStatus: "MANIFESTED",
      normalizedStep: 2,
      buyerTitle: "Packed & Ready",
      buyerSubtitle: `Quality-checked, folded, and assigned waybill ${params.awb} via ${params.carrierName}.`,
      isException: false,
      exceptionType: null,
      exceptionNote: null,
    };
  }

  // 8. Default In Transit Hub Scan
  return {
    normalizedStatus: "IN_TRANSIT",
    normalizedStep: 3,
    buyerTitle: "Shipped / In Transit",
    buyerSubtitle: `On the way — arrived at ${city} hub.`,
    isException: false,
    exceptionType: null,
    exceptionNote: null,
  };
}

/**
 * Dynamic EDD Recalculation whenever a hub scan arrives ahead of schedule or hits a delay.
 */
export function recalculateDynamicEddFromScan(params: {
  currentEddIso: string;
  scanTimestampIso: string;
  normalized: NormalizedScanOutput;
  scanLocation: string;
  destinationCity: string;
}): string {
  const scanTime = new Date(params.scanTimestampIso);
  const currentEdd = new Date(params.currentEddIso);

  if (params.normalized.normalizedStatus === "DELIVERED") {
    return scanTime.toISOString();
  }

  if (
    params.normalized.normalizedStatus === "OUT_FOR_DELIVERY" &&
    !params.normalized.isException
  ) {
    // Out for delivery today!
    return scanTime.toISOString();
  }

  if (params.normalized.isException) {
    // Add +1 day buffer on NDR or weather delay relative to max(now, currentEdd)
    const base =
      currentEdd.getTime() > scanTime.getTime() ? currentEdd : scanTime;
    const delayed = new Date(base.getTime() + 86400_000);
    return delayed.toISOString();
  }

  // If IN_TRANSIT scan already reached destination city ahead of schedule -> tomorrow!
  const destClean = (params.destinationCity || "").trim().toLowerCase();
  const locClean = (params.scanLocation || "").trim().toLowerCase();
  if (
    destClean.length >= 3 &&
    locClean.includes(destClean) &&
    params.normalized.normalizedStatus === "IN_TRANSIT"
  ) {
    const tomorrow = new Date(scanTime.getTime() + 86400_000);
    if (tomorrow.getTime() < currentEdd.getTime()) {
      return tomorrow.toISOString();
    }
  }

  return params.currentEddIso;
}

const STATUS_PROGRESSION_RANK: Record<FulfillmentStatus, number> = {
  UNCONFIRMED: 0,
  PACKING: 1,
  READY_TO_SHIP: 2,
  MANIFESTED: 3,
  PICKED_UP: 4,
  IN_TRANSIT: 5,
  OUT_FOR_DELIVERY: 6,
  DELIVERED: 7,
  RTO_IN_TRANSIT: 6,
  RTO_DELIVERED: 7,
  CANCELLED: 8,
};

/**
 * Ingests one or more raw carrier scans idempotently into `trackingEvents/{eventId}`,
 * updates `shipments/{awb}` (including dynamic EDD & exception state), and syncs `orders/{orderId}`.
 */
export async function ingestCarrierScansForAwb(
  awb: string,
  scans: RawCarrierScan[]
): Promise<{
  shipment: ShipmentDocument | null;
  order: OrderDocument | null;
  insertedCount: number;
}> {
  const shipment = await getShipmentByAwb(awb);
  if (!shipment) {
    return { shipment: null, order: null, insertedCount: 0 };
  }

  const order = await getOrderByIdOrNumber(shipment.orderId);
  if (!order) {
    return { shipment, order: null, insertedCount: 0 };
  }

  const chronological = [...scans].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  let insertedCount = 0;
  let nextShipment: ShipmentDocument = { ...shipment };
  let nextOrder: OrderDocument = { ...order };

  for (const scan of chronological) {
    const normalized = normalizeCarrierScan({
      rawCode: scan.rawCode,
      rawStatus: scan.rawStatus,
      instructions: scan.instructions,
      location: scan.location,
      awb: shipment.awb,
      carrierName: shipment.serviceName,
    });

    const eventId = buildDeterministicTrackingEventId(
      shipment.awb,
      scan.timestamp,
      `${normalized.normalizedStatus}_${scan.rawCode}`,
      scan.location
    );

    const trackingDoc: TrackingEventDocument = {
      eventId,
      awb: shipment.awb,
      orderId: order.orderId,
      timestamp: scan.timestamp,
      rawCode: scan.rawCode,
      rawStatus: scan.rawStatus,
      normalizedStatus: normalized.normalizedStatus,
      normalizedStep: normalized.normalizedStep,
      buyerTitle: normalized.buyerTitle,
      buyerSubtitle: normalized.buyerSubtitle,
      location: scan.location || "Transit Hub",
      isExceptionScan: normalized.isException,
    };

    const { inserted } = await recordTrackingEventIdempotent(trackingDoc);
    if (inserted) {
      insertedCount += 1;
    }

    const currentRank =
      STATUS_PROGRESSION_RANK[nextShipment.currentNormalizedStatus] ?? 0;
    const incomingRank =
      STATUS_PROGRESSION_RANK[normalized.normalizedStatus] ?? 0;

    if (incomingRank >= currentRank || normalized.isException) {
      const nextEdd = recalculateDynamicEddFromScan({
        currentEddIso: nextShipment.estimatedDeliveryDate,
        scanTimestampIso: scan.timestamp,
        normalized,
        scanLocation: scan.location,
        destinationCity: order.customer.shippingAddress.city,
      });

      nextShipment = {
        ...nextShipment,
        currentNormalizedStatus:
          incomingRank >= currentRank
            ? normalized.normalizedStatus
            : nextShipment.currentNormalizedStatus,
        currentMilestoneStep:
          normalized.normalizedStep >= nextShipment.currentMilestoneStep
            ? normalized.normalizedStep
            : nextShipment.currentMilestoneStep,
        currentLocation: scan.location || nextShipment.currentLocation,
        estimatedDeliveryDate: nextEdd,
        isException: normalized.isException,
        exceptionType: normalized.exceptionType,
        exceptionNote: normalized.exceptionNote,
        lastSyncedAt: new Date().toISOString(),
      };

      nextOrder = {
        ...nextOrder,
        fulfillmentStatus: nextShipment.currentNormalizedStatus,
        // Automatically settle COD payment status when carrier confirms DELIVERED
        paymentStatus:
          normalized.normalizedStatus === "DELIVERED" &&
          nextOrder.paymentMethod === "COD" &&
          nextOrder.paymentStatus === "COD_PENDING"
            ? "PAID"
            : nextOrder.paymentStatus,
      };
    }
  }

  nextShipment.lastSyncedAt = new Date().toISOString();
  await saveShipment(nextShipment);
  await saveOrder(nextOrder);

  return {
    shipment: nextShipment,
    order: nextOrder,
    insertedCount,
  };
}
