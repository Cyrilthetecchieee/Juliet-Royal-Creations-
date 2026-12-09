import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  FulfillmentStatus,
  OrderDocument,
  PaymentStatus,
  ShipmentDocument,
  TrackingEventDocument,
  WebhookEventDocument,
} from "@/types/commerce";
import { PRODUCTS } from "@/data/products";
import {
  firestoreCommitAtomic,
  firestoreGetDocument,
  firestoreUpsertDocument,
  isFirestoreCloudConfigured,
} from "@/lib/firebase/firestoreRest";

interface LocalFirestoreLedger {
  sequence: number;
  orders: Record<string, OrderDocument>;
  shipments: Record<string, ShipmentDocument>;
  trackingEvents: Record<string, TrackingEventDocument>;
  webhookEvents: Record<string, WebhookEventDocument>;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const LEDGER_PATH = path.join(DATA_DIR, "firestore-ledger.json");

export function buildDeterministicTrackingEventId(
  awbOrRef: string,
  timestampIso: string,
  normalizedCode: string,
  location: string
): string {
  const locHash = crypto
    .createHash("sha1")
    .update((location || "madurai").trim().toLowerCase())
    .digest("hex")
    .slice(0, 8);
  const cleanTs = timestampIso.replace(/[^0-9TZ]/g, "");
  const cleanCode = normalizedCode.replace(/[^A-Z0-9_]/gi, "").toUpperCase();
  const cleanRef = awbOrRef.replace(/[^A-Z0-9-]/gi, "");
  return `${cleanRef}_${cleanTs}_${cleanCode}_${locHash}`;
}

function buildInitialSeedLedger(): LocalFirestoreLedger {
  const now = new Date();
  const hoursAgo = (h: number) =>
    new Date(now.getTime() - h * 3600_000).toISOString();
  const daysFromNow = (d: number) =>
    new Date(now.getTime() + d * 86400_000).toISOString();

  const p1 = PRODUCTS[0];
  const p2 = PRODUCTS[1] ?? PRODUCTS[0];
  const p3 = PRODUCTS[2] ?? PRODUCTS[0];
  const p4 = PRODUCTS[3] ?? PRODUCTS[0];

  // Order 1: Needs Packing (Paid Prepaid)
  const o1Id = "ord_jrc_2026_1001";
  const o1: OrderDocument = {
    orderId: o1Id,
    orderNumber: "JRC-2026-1001",
    customer: {
      name: "Ananya Subramanian",
      phone: "9840123456",
      email: "ananya.s@example.in",
      shippingAddress: {
        line1: "Flat 4B, Lotus Courtyard, 2nd Main Road",
        line2: "Adyar",
        landmark: "Near Adyar Bakery",
        city: "Chennai",
        state: "Tamil Nadu",
        pincode: "600020",
      },
    },
    items: [
      {
        productId: p1.id,
        sku: p1.sku,
        title: p1.title,
        image: p1.image,
        color: p1.color,
        size: "L",
        qty: 1,
        unitPrice: p1.price,
        mrp: p1.mrp,
      },
      {
        productId: p2.id,
        sku: p2.sku,
        title: p2.title,
        image: p2.image,
        color: p2.color,
        size: "XL",
        qty: 1,
        unitPrice: p2.price,
        mrp: p2.mrp,
      },
    ],
    pricing: {
      mrpTotal: p1.mrp + p2.mrp,
      subtotal: p1.price + p2.price,
      brandDiscount: p1.mrp + p2.mrp - (p1.price + p2.price),
      bundleDiscount: Math.round((p1.price + p2.price) * 0.1),
      couponCode: null,
      couponDiscount: 0,
      shippingFee: 0,
      codFee: 0,
      taxIncluded: Math.round(
        (p1.price + p2.price - Math.round((p1.price + p2.price) * 0.1)) * 0.05
      ),
      grandTotal: p1.price + p2.price - Math.round((p1.price + p2.price) * 0.1),
    },
    paymentMethod: "PREPAID",
    paymentStatus: "PAID",
    paymentGateway: "RAZORPAY",
    gatewayOrderId: "order_RzpSeed1001",
    gatewayPaymentId: "pay_RzpSeed1001",
    fulfillmentStatus: "PACKING",
    assignedCarrier: null,
    assignedServiceName: null,
    awb: null,
    promisedEddStart: daysFromNow(1),
    promisedEddEnd: daysFromNow(2),
    deliveryZone: "LOCAL_TN",
    weightGrams: 740,
    createdAt: hoursAgo(3),
    updatedAt: hoursAgo(3),
  };

  // Order 2: Ready to Ship (COD Confirmed)
  const o2Id = "ord_jrc_2026_1002";
  const o2: OrderDocument = {
    orderId: o2Id,
    orderNumber: "JRC-2026-1002",
    customer: {
      name: "Meera Nair",
      phone: "9845098765",
      email: "meera.nair@example.in",
      shippingAddress: {
        line1: "218, 12th Cross, Indiranagar Stage 2",
        landmark: "Opposite Park",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560038",
      },
    },
    items: [
      {
        productId: p3.id,
        sku: p3.sku,
        title: p3.title,
        image: p3.image,
        color: p3.color,
        size: "M",
        qty: 1,
        unitPrice: p3.price,
        mrp: p3.mrp,
      },
    ],
    pricing: {
      mrpTotal: p3.mrp,
      subtotal: p3.price,
      brandDiscount: p3.mrp - p3.price,
      bundleDiscount: 0,
      couponCode: null,
      couponDiscount: 0,
      shippingFee: p3.price >= 1999 ? 0 : 79,
      codFee: 49,
      taxIncluded: Math.round(p3.price * 0.05),
      grandTotal: p3.price + (p3.price >= 1999 ? 0 : 79) + 49,
    },
    paymentMethod: "COD",
    paymentStatus: "COD_PENDING",
    paymentGateway: "STUDIO_SANDBOX",
    gatewayOrderId: null,
    gatewayPaymentId: null,
    fulfillmentStatus: "READY_TO_SHIP",
    assignedCarrier: null,
    assignedServiceName: null,
    awb: null,
    promisedEddStart: daysFromNow(2),
    promisedEddEnd: daysFromNow(3),
    deliveryZone: "SOUTH_METRO",
    weightGrams: 380,
    createdAt: hoursAgo(8),
    updatedAt: hoursAgo(5),
  };

  // Order 3: In Transit via Delhivery (AWB assigned, multi-hub scans)
  const o3Id = "ord_jrc_2026_1003";
  const awb3 = "DLV7829401182IN";
  const o3: OrderDocument = {
    orderId: o3Id,
    orderNumber: "JRC-2026-1003",
    customer: {
      name: "Kavitha Deshmukh",
      phone: "9820112233",
      email: "kavitha.d@example.in",
      shippingAddress: {
        line1: "902, Sea Breeze Residency, Bandra West",
        landmark: "Near Carter Road Promenade",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400050",
      },
    },
    items: [
      {
        productId: p4.id,
        sku: p4.sku,
        title: p4.title,
        image: p4.image,
        color: p4.color,
        size: "XL",
        qty: 1,
        unitPrice: p4.price,
        mrp: p4.mrp,
      },
      {
        productId: p1.id,
        sku: p1.sku,
        title: p1.title,
        image: p1.image,
        color: p1.color,
        size: "XL",
        qty: 1,
        unitPrice: p1.price,
        mrp: p1.mrp,
      },
    ],
    pricing: {
      mrpTotal: p4.mrp + p1.mrp,
      subtotal: p4.price + p1.price,
      brandDiscount: p4.mrp + p1.mrp - (p4.price + p1.price),
      bundleDiscount: Math.round((p4.price + p1.price) * 0.1),
      couponCode: null,
      couponDiscount: 0,
      shippingFee: 0,
      codFee: 0,
      taxIncluded: Math.round((p4.price + p1.price) * 0.9 * 0.05),
      grandTotal: p4.price + p1.price - Math.round((p4.price + p1.price) * 0.1),
    },
    paymentMethod: "PREPAID",
    paymentStatus: "PAID",
    paymentGateway: "RAZORPAY",
    gatewayOrderId: "order_RzpSeed1003",
    gatewayPaymentId: "pay_RzpSeed1003",
    fulfillmentStatus: "IN_TRANSIT",
    assignedCarrier: "DELHIVERY",
    assignedServiceName: "Delhivery Express Air",
    awb: awb3,
    promisedEddStart: daysFromNow(1),
    promisedEddEnd: daysFromNow(2),
    deliveryZone: "METRO",
    weightGrams: 760,
    createdAt: hoursAgo(28),
    updatedAt: hoursAgo(4),
  };

  const s3: ShipmentDocument = {
    awb: awb3,
    orderId: o3Id,
    orderNumber: o3.orderNumber,
    carrierCode: "DELHIVERY",
    serviceName: "Delhivery Express Air",
    labelUrl: `/admin/orders/${o3Id}/label`,
    trackingUrl: `https://www.delhivery.com/track/package/${awb3}`,
    pickupScheduledAt: hoursAgo(22),
    pickupSlot: "14:00 - 18:00 IST",
    originPincode: "625001",
    destPincode: "400050",
    weightGrams: 760,
    shippingChargeEstimate: 118,
    currentNormalizedStatus: "IN_TRANSIT",
    currentMilestoneStep: 3,
    currentLocation: "Mumbai Bhiwandi Hub",
    estimatedDeliveryDate: daysFromNow(1),
    isException: false,
    exceptionType: null,
    exceptionNote: null,
    lastSyncedAt: hoursAgo(1),
    createdAt: hoursAgo(24),
  };

  // Order 4: NDR Exception during Out for Delivery (demonstrates NDR banner)
  const o4Id = "ord_jrc_2026_1004";
  const awb4 = "DLV9941052374IN";
  const o4: OrderDocument = {
    orderId: o4Id,
    orderNumber: "JRC-2026-1004",
    customer: {
      name: "Priya Raghavan",
      phone: "9811223344",
      email: "priya.r@example.in",
      shippingAddress: {
        line1: "C-44, Defence Colony",
        landmark: "Near Main Market Gate 2",
        city: "New Delhi",
        state: "Delhi",
        pincode: "110024",
      },
    },
    items: [
      {
        productId: p2.id,
        sku: p2.sku,
        title: p2.title,
        image: p2.image,
        color: p2.color,
        size: "2XL",
        qty: 1,
        unitPrice: p2.price,
        mrp: p2.mrp,
      },
    ],
    pricing: {
      mrpTotal: p2.mrp,
      subtotal: p2.price,
      brandDiscount: p2.mrp - p2.price,
      bundleDiscount: 0,
      couponCode: null,
      couponDiscount: 0,
      shippingFee: p2.price >= 1999 ? 0 : 79,
      codFee: 0,
      taxIncluded: Math.round(p2.price * 0.05),
      grandTotal: p2.price + (p2.price >= 1999 ? 0 : 79),
    },
    paymentMethod: "PREPAID",
    paymentStatus: "PAID",
    paymentGateway: "RAZORPAY",
    gatewayOrderId: "order_RzpSeed1004",
    gatewayPaymentId: "pay_RzpSeed1004",
    fulfillmentStatus: "OUT_FOR_DELIVERY",
    assignedCarrier: "DELHIVERY",
    assignedServiceName: "Delhivery Surface",
    awb: awb4,
    promisedEddStart: daysFromNow(0),
    promisedEddEnd: daysFromNow(1),
    deliveryZone: "METRO",
    weightGrams: 410,
    createdAt: hoursAgo(62),
    updatedAt: hoursAgo(2),
  };

  const s4: ShipmentDocument = {
    awb: awb4,
    orderId: o4Id,
    orderNumber: o4.orderNumber,
    carrierCode: "DELHIVERY",
    serviceName: "Delhivery Surface",
    labelUrl: `/admin/orders/${o4Id}/label`,
    trackingUrl: `https://www.delhivery.com/track/package/${awb4}`,
    pickupScheduledAt: hoursAgo(54),
    pickupSlot: "14:00 - 18:00 IST",
    originPincode: "625001",
    destPincode: "110024",
    weightGrams: 410,
    shippingChargeEstimate: 86,
    currentNormalizedStatus: "OUT_FOR_DELIVERY",
    currentMilestoneStep: 4,
    currentLocation: "New Delhi Okhla Delivery Center",
    estimatedDeliveryDate: daysFromNow(1),
    isException: true,
    exceptionType: "NDR",
    exceptionNote:
      "Delivery attempted — recipient phone unreachable at gate. Please confirm availability or share an alternate landmark for priority re-attempt.",
    lastSyncedAt: hoursAgo(1),
    createdAt: hoursAgo(56),
  };

  const events: TrackingEventDocument[] = [
    {
      eventId: buildDeterministicTrackingEventId(
        o1Id,
        hoursAgo(3),
        "ORDER_CONFIRMED",
        "Madurai Studio"
      ),
      awb: "PENDING",
      orderId: o1Id,
      timestamp: hoursAgo(3),
      rawCode: "PAID",
      rawStatus: "Order Confirmed & Payment Captured",
      normalizedStatus: "PACKING",
      normalizedStep: 1,
      buyerTitle: "Order Confirmed",
      buyerSubtitle:
        "Your order has been verified and sent to our Madurai studio.",
      location: "Madurai, Tamil Nadu",
      isExceptionScan: false,
    },
    {
      eventId: buildDeterministicTrackingEventId(
        o2Id,
        hoursAgo(8),
        "ORDER_CONFIRMED",
        "Madurai Studio"
      ),
      awb: "PENDING",
      orderId: o2Id,
      timestamp: hoursAgo(8),
      rawCode: "COD_CONFIRMED",
      rawStatus: "Cash on Delivery Order Confirmed",
      normalizedStatus: "PACKING",
      normalizedStep: 1,
      buyerTitle: "Order Confirmed",
      buyerSubtitle:
        "Your order has been verified and sent to our Madurai studio.",
      location: "Madurai, Tamil Nadu",
      isExceptionScan: false,
    },
    {
      eventId: buildDeterministicTrackingEventId(
        o2Id,
        hoursAgo(5),
        "READY_TO_SHIP",
        "Madurai Studio"
      ),
      awb: "PENDING",
      orderId: o2Id,
      timestamp: hoursAgo(5),
      rawCode: "PACKED",
      rawStatus: "Garments steamed, folded in tissue, and ready for courier handover",
      normalizedStatus: "READY_TO_SHIP",
      normalizedStep: 2,
      buyerTitle: "Packed & Ready",
      buyerSubtitle:
        "Quality-checked, tissue-wrapped, and queued for courier waybill assignment.",
      location: "Madurai, Tamil Nadu",
      isExceptionScan: false,
    },
    // Order 3 events
    {
      eventId: buildDeterministicTrackingEventId(
        o3Id,
        hoursAgo(28),
        "ORDER_CONFIRMED",
        "Madurai Studio"
      ),
      awb: awb3,
      orderId: o3Id,
      timestamp: hoursAgo(28),
      rawCode: "PAID",
      rawStatus: "Order Confirmed",
      normalizedStatus: "PACKING",
      normalizedStep: 1,
      buyerTitle: "Order Confirmed",
      buyerSubtitle:
        "Your order has been verified and sent to our Madurai studio.",
      location: "Madurai, Tamil Nadu",
      isExceptionScan: false,
    },
    {
      eventId: buildDeterministicTrackingEventId(
        awb3,
        hoursAgo(24),
        "MANIFESTED",
        "Madurai Studio"
      ),
      awb: awb3,
      orderId: o3Id,
      timestamp: hoursAgo(24),
      rawCode: "Manifested",
      rawStatus: "Consignment Manifested",
      normalizedStatus: "MANIFESTED",
      normalizedStep: 2,
      buyerTitle: "Packed & Ready",
      buyerSubtitle: `Quality-checked, folded, and assigned waybill ${awb3} via Delhivery Express Air.`,
      location: "Madurai, Tamil Nadu",
      isExceptionScan: false,
    },
    {
      eventId: buildDeterministicTrackingEventId(
        awb3,
        hoursAgo(20),
        "PICKED_UP",
        "Madurai Hub"
      ),
      awb: awb3,
      orderId: o3Id,
      timestamp: hoursAgo(20),
      rawCode: "Picked Up",
      rawStatus: "Shipment picked up from Juliet Royal Madurai Studio",
      normalizedStatus: "PICKED_UP",
      normalizedStep: 3,
      buyerTitle: "Shipped / In Transit",
      buyerSubtitle: "Picked up by courier partner — departed Madurai hub.",
      location: "Madurai Hub, Tamil Nadu",
      isExceptionScan: false,
    },
    {
      eventId: buildDeterministicTrackingEventId(
        awb3,
        hoursAgo(12),
        "IN_TRANSIT",
        "Chennai Airport Hub"
      ),
      awb: awb3,
      orderId: o3Id,
      timestamp: hoursAgo(12),
      rawCode: "In Transit",
      rawStatus: "Bagged for air linehaul connection",
      normalizedStatus: "IN_TRANSIT",
      normalizedStep: 3,
      buyerTitle: "Shipped / In Transit",
      buyerSubtitle: "On the way — arrived at Chennai Airport hub.",
      location: "Chennai Airport Hub, Tamil Nadu",
      isExceptionScan: false,
    },
    {
      eventId: buildDeterministicTrackingEventId(
        awb3,
        hoursAgo(4),
        "IN_TRANSIT",
        "Mumbai Bhiwandi Hub"
      ),
      awb: awb3,
      orderId: o3Id,
      timestamp: hoursAgo(4),
      rawCode: "In Transit",
      rawStatus: "Shipment received at destination city facility",
      normalizedStatus: "IN_TRANSIT",
      normalizedStep: 3,
      buyerTitle: "Shipped / In Transit",
      buyerSubtitle: "On the way — arrived at Mumbai Bhiwandi hub.",
      location: "Mumbai Bhiwandi Hub, Maharashtra",
      isExceptionScan: false,
    },
    // Order 4 events
    {
      eventId: buildDeterministicTrackingEventId(
        o4Id,
        hoursAgo(62),
        "ORDER_CONFIRMED",
        "Madurai Studio"
      ),
      awb: awb4,
      orderId: o4Id,
      timestamp: hoursAgo(62),
      rawCode: "PAID",
      rawStatus: "Order Confirmed",
      normalizedStatus: "PACKING",
      normalizedStep: 1,
      buyerTitle: "Order Confirmed",
      buyerSubtitle:
        "Your order has been verified and sent to our Madurai studio.",
      location: "Madurai, Tamil Nadu",
      isExceptionScan: false,
    },
    {
      eventId: buildDeterministicTrackingEventId(
        awb4,
        hoursAgo(56),
        "MANIFESTED",
        "Madurai Studio"
      ),
      awb: awb4,
      orderId: o4Id,
      timestamp: hoursAgo(56),
      rawCode: "Manifested",
      rawStatus: "Consignment Manifested",
      normalizedStatus: "MANIFESTED",
      normalizedStep: 2,
      buyerTitle: "Packed & Ready",
      buyerSubtitle: `Quality-checked, folded, and assigned waybill ${awb4} via Delhivery Surface.`,
      location: "Madurai, Tamil Nadu",
      isExceptionScan: false,
    },
    {
      eventId: buildDeterministicTrackingEventId(
        awb4,
        hoursAgo(20),
        "IN_TRANSIT",
        "New Delhi Hub"
      ),
      awb: awb4,
      orderId: o4Id,
      timestamp: hoursAgo(20),
      rawCode: "In Transit",
      rawStatus: "Arrived at New Delhi Okhla Hub",
      normalizedStatus: "IN_TRANSIT",
      normalizedStep: 3,
      buyerTitle: "Shipped / In Transit",
      buyerSubtitle: "On the way — arrived at New Delhi Okhla hub.",
      location: "New Delhi Okhla Hub, Delhi",
      isExceptionScan: false,
    },
    {
      eventId: buildDeterministicTrackingEventId(
        awb4,
        hoursAgo(5),
        "OUT_FOR_DELIVERY",
        "New Delhi Okhla Delivery Center"
      ),
      awb: awb4,
      orderId: o4Id,
      timestamp: hoursAgo(5),
      rawCode: "Dispatched",
      rawStatus: "Out for delivery with executive",
      normalizedStatus: "OUT_FOR_DELIVERY",
      normalizedStep: 4,
      buyerTitle: "Out for Delivery",
      buyerSubtitle: "Your Juliet Royal parcel is out for delivery today.",
      location: "New Delhi Okhla Delivery Center",
      isExceptionScan: false,
    },
    {
      eventId: buildDeterministicTrackingEventId(
        awb4,
        hoursAgo(2),
        "NDR_ATTEMPT",
        "New Delhi Okhla Delivery Center"
      ),
      awb: awb4,
      orderId: o4Id,
      timestamp: hoursAgo(2),
      rawCode: "Pending / NDR",
      rawStatus: "Customer unreachable on phone at gate — re-attempt queued",
      normalizedStatus: "OUT_FOR_DELIVERY",
      normalizedStep: 4,
      buyerTitle: "Delivery Attempted — Action Needed",
      buyerSubtitle:
        "Courier executive attempted delivery. Confirm your availability or alternate landmark for next delivery attempt.",
      location: "New Delhi, Delhi",
      isExceptionScan: true,
    },
  ];

  const trackingMap: Record<string, TrackingEventDocument> = {};
  for (const ev of events) {
    trackingMap[ev.eventId] = ev;
  }

  return {
    sequence: 1005,
    orders: {
      [o1Id]: o1,
      [o2Id]: o2,
      [o3Id]: o3,
      [o4Id]: o4,
    },
    shipments: {
      [awb3]: s3,
      [awb4]: s4,
    },
    trackingEvents: trackingMap,
    webhookEvents: {},
  };
}

function readLedger(): LocalFirestoreLedger {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(LEDGER_PATH)) {
      const seeded = buildInitialSeedLedger();
      fs.writeFileSync(LEDGER_PATH, JSON.stringify(seeded, null, 2), "utf8");
      return seeded;
    }
    const raw = fs.readFileSync(LEDGER_PATH, "utf8");
    const parsed = JSON.parse(raw) as LocalFirestoreLedger;
    if (!parsed || typeof parsed !== "object" || !parsed.orders) {
      const seeded = buildInitialSeedLedger();
      fs.writeFileSync(LEDGER_PATH, JSON.stringify(seeded, null, 2), "utf8");
      return seeded;
    }
    return parsed;
  } catch {
    return buildInitialSeedLedger();
  }
}

function writeLedger(ledger: LocalFirestoreLedger): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${LEDGER_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(ledger, null, 2), "utf8");
    fs.renameSync(tmpPath, LEDGER_PATH);
  } catch {
    // Fallback direct write on Windows if rename locks momentarily
    try {
      fs.writeFileSync(LEDGER_PATH, JSON.stringify(ledger, null, 2), "utf8");
    } catch {
      // Ignore in read-only edge runtimes
    }
  }
}

export function allocateNextOrderIdentity(): {
  orderId: string;
  orderNumber: string;
} {
  const ledger = readLedger();
  const seq = ledger.sequence || 1005;
  ledger.sequence = seq + 1;
  writeLedger(ledger);
  return {
    orderId: `ord_jrc_2026_${seq}`,
    orderNumber: `JRC-2026-${seq}`,
  };
}

export async function saveOrder(order: OrderDocument): Promise<OrderDocument> {
  const ledger = readLedger();
  const updated: OrderDocument = {
    ...order,
    updatedAt: new Date().toISOString(),
  };
  ledger.orders[updated.orderId] = updated;
  writeLedger(ledger);
  await firestoreUpsertDocument("orders", updated.orderId, updated);
  return updated;
}

export async function getOrderByIdOrNumber(
  identifier: string
): Promise<OrderDocument | null> {
  const clean = identifier.trim();
  if (!clean) return null;

  const ledger = readLedger();
  if (ledger.orders[clean]) {
    return ledger.orders[clean];
  }

  const upper = clean.toUpperCase();
  const byNumberOrAwb = Object.values(ledger.orders).find(
    (o) =>
      o.orderNumber.toUpperCase() === upper ||
      o.orderId.toUpperCase() === upper ||
      (o.awb && o.awb.toUpperCase() === upper)
  );
  if (byNumberOrAwb) {
    return byNumberOrAwb;
  }

  if (isFirestoreCloudConfigured()) {
    const cloudDoc = await firestoreGetDocument<OrderDocument>("orders", clean);
    if (cloudDoc) {
      ledger.orders[cloudDoc.orderId] = cloudDoc;
      writeLedger(ledger);
      return cloudDoc;
    }
  }

  return null;
}

export async function getOrderByGatewayOrderId(
  gatewayOrderId: string
): Promise<OrderDocument | null> {
  const ledger = readLedger();
  return (
    Object.values(ledger.orders).find(
      (o) => o.gatewayOrderId === gatewayOrderId
    ) ?? null
  );
}

export async function listAllOrders(): Promise<OrderDocument[]> {
  const ledger = readLedger();
  return Object.values(ledger.orders).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Strictly updates payment fields only; only promotes fulfillmentStatus from
 * UNCONFIRMED -> PACKING on initial capture so shipping states are never clobbered.
 */
export async function updateOrderPaymentState(
  orderId: string,
  update: {
    paymentStatus: PaymentStatus;
    gatewayPaymentId?: string | null;
    gatewayOrderId?: string | null;
    promoteToPackingIfUnconfirmed?: boolean;
  }
): Promise<OrderDocument | null> {
  const existing = await getOrderByIdOrNumber(orderId);
  if (!existing) return null;

  let nextFulfillment: FulfillmentStatus = existing.fulfillmentStatus;
  if (
    update.promoteToPackingIfUnconfirmed &&
    existing.fulfillmentStatus === "UNCONFIRMED"
  ) {
    nextFulfillment = "PACKING";
  }

  const nextOrder: OrderDocument = {
    ...existing,
    paymentStatus: update.paymentStatus,
    gatewayPaymentId:
      update.gatewayPaymentId !== undefined
        ? update.gatewayPaymentId
        : existing.gatewayPaymentId,
    gatewayOrderId:
      update.gatewayOrderId !== undefined
        ? update.gatewayOrderId
        : existing.gatewayOrderId,
    fulfillmentStatus: nextFulfillment,
    updatedAt: new Date().toISOString(),
  };

  return saveOrder(nextOrder);
}

/**
 * Atomically marks an order PAID, sets gatewayPaymentId + paidAt, promotes
 * UNCONFIRMED -> PACKING, and appends Milestone 1 (Order Confirmed) to
 * `trackingEvents` if not already recorded.
 */
export async function markOrderPaidAndConfirmedAtomic(params: {
  orderId: string;
  captureId: string;
  gatewayOrderId?: string | null;
  payer?: OrderDocument["payer"];
  rawCode?: string;
  rawStatus?: string;
}): Promise<{ order: OrderDocument; milestoneInserted: boolean } | null> {
  const ledger = readLedger();
  const existing =
    ledger.orders[params.orderId] ?? (await getOrderByIdOrNumber(params.orderId));
  if (!existing) return null;

  const nowIso = new Date().toISOString();
  const nextFulfillment: FulfillmentStatus =
    existing.fulfillmentStatus === "UNCONFIRMED"
      ? "PACKING"
      : existing.fulfillmentStatus;

  const updatedOrder: OrderDocument = {
    ...existing,
    paymentStatus: "PAID",
    gatewayPaymentId: params.captureId,
    gatewayOrderId:
      params.gatewayOrderId !== undefined
        ? params.gatewayOrderId
        : existing.gatewayOrderId,
    fulfillmentStatus: nextFulfillment,
    paidAt: existing.paidAt || nowIso,
    payer: params.payer ?? existing.payer ?? null,
    updatedAt: nowIso,
  };

  const milestoneEventId = buildDeterministicTrackingEventId(
    existing.orderId,
    existing.createdAt,
    "ORDER_CONFIRMED",
    "Madurai Studio"
  );

  // Also check if any step-1 event already exists for this order
  const hasStepOne =
    Boolean(ledger.trackingEvents[milestoneEventId]) ||
    Object.values(ledger.trackingEvents).some(
      (ev) => ev.orderId === existing.orderId && ev.normalizedStep === 1
    );

  const milestoneEvent: TrackingEventDocument | null = hasStepOne
    ? null
    : {
        eventId: milestoneEventId,
        awb: existing.awb || "PENDING",
        orderId: existing.orderId,
        timestamp: nowIso,
        rawCode: params.rawCode || "PAYMENT_CAPTURED",
        rawStatus:
          params.rawStatus ||
          `PayPal payment captured (${params.captureId})`,
        normalizedStatus: nextFulfillment,
        normalizedStep: 1,
        buyerTitle: "Order Confirmed",
        buyerSubtitle:
          "Your order has been verified and sent to our Madurai studio.",
        location: "Madurai, Tamil Nadu",
        isExceptionScan: false,
      };

  ledger.orders[updatedOrder.orderId] = updatedOrder;
  if (milestoneEvent) {
    ledger.trackingEvents[milestoneEvent.eventId] = milestoneEvent;
  }
  writeLedger(ledger);

  const writes = [
    {
      collection: "orders",
      docId: updatedOrder.orderId,
      data: updatedOrder,
      serverTimestampFields: ["paidAt"],
    },
    ...(milestoneEvent
      ? [
          {
            collection: "trackingEvents",
            docId: milestoneEvent.eventId,
            data: milestoneEvent,
          },
        ]
      : []),
  ];

  await firestoreCommitAtomic(writes);

  return {
    order: updatedOrder,
    milestoneInserted: Boolean(milestoneEvent),
  };
}

export async function saveShipment(
  shipment: ShipmentDocument
): Promise<ShipmentDocument> {
  const ledger = readLedger();
  ledger.shipments[shipment.awb] = shipment;
  writeLedger(ledger);
  await firestoreUpsertDocument("shipments", shipment.awb, shipment);
  return shipment;
}

export async function getShipmentByAwb(
  awb: string
): Promise<ShipmentDocument | null> {
  if (!awb) return null;
  const ledger = readLedger();
  if (ledger.shipments[awb]) {
    return ledger.shipments[awb];
  }
  if (isFirestoreCloudConfigured()) {
    const cloudShipment = await firestoreGetDocument<ShipmentDocument>(
      "shipments",
      awb
    );
    if (cloudShipment) {
      ledger.shipments[awb] = cloudShipment;
      writeLedger(ledger);
      return cloudShipment;
    }
  }
  return null;
}

export async function listActiveNonTerminalShipments(): Promise<
  ShipmentDocument[]
> {
  const ledger = readLedger();
  const activeStatuses: FulfillmentStatus[] = [
    "MANIFESTED",
    "PICKED_UP",
    "IN_TRANSIT",
    "OUT_FOR_DELIVERY",
    "RTO_IN_TRANSIT",
  ];
  return Object.values(ledger.shipments).filter((s) =>
    activeStatuses.includes(s.currentNormalizedStatus)
  );
}

export async function listAllShipments(): Promise<ShipmentDocument[]> {
  const ledger = readLedger();
  return Object.values(ledger.shipments);
}

/**
 * Deduplicated append to `trackingEvents/{eventId}`.
 * Returns `{ inserted: boolean, event: TrackingEventDocument }`.
 */
export async function recordTrackingEventIdempotent(
  event: TrackingEventDocument
): Promise<{ inserted: boolean; event: TrackingEventDocument }> {
  const ledger = readLedger();
  if (ledger.trackingEvents[event.eventId]) {
    return { inserted: false, event: ledger.trackingEvents[event.eventId] };
  }
  ledger.trackingEvents[event.eventId] = event;
  writeLedger(ledger);
  await firestoreUpsertDocument("trackingEvents", event.eventId, event);
  return { inserted: true, event };
}

export async function listTrackingEventsForOrder(
  orderId: string,
  awb?: string | null
): Promise<TrackingEventDocument[]> {
  const ledger = readLedger();
  return Object.values(ledger.trackingEvents)
    .filter((ev) => ev.orderId === orderId || (awb && ev.awb === awb))
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
}

/**
 * Webhook Idempotency Ledger (`webhookEvents/{eventId}`)
 */
export async function hasWebhookEventProcessed(
  eventId: string
): Promise<boolean> {
  const ledger = readLedger();
  if (ledger.webhookEvents[eventId]) return true;
  if (isFirestoreCloudConfigured()) {
    const cloudDoc = await firestoreGetDocument<WebhookEventDocument>(
      "webhookEvents",
      eventId
    );
    if (cloudDoc) return true;
  }
  return false;
}

export async function recordWebhookEvent(
  doc: WebhookEventDocument
): Promise<void> {
  const ledger = readLedger();
  ledger.webhookEvents[doc.eventId] = doc;
  writeLedger(ledger);
  await firestoreUpsertDocument("webhookEvents", doc.eventId, doc);
}
