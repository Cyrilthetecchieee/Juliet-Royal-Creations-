import { SizeOption } from "@/data/products";

/**
 * Strict separation between Payment, Fulfillment, and Buyer Milestone states
 * so payment retries or courier webhooks never corrupt order or scan state.
 */

export type PaymentStatus =
  | "PENDING"
  | "AUTHORIZED"
  | "PAID"
  | "FAILED"
  | "REFUND_INITIATED"
  | "REFUNDED"
  | "COD_PENDING";

export type FulfillmentStatus =
  | "UNCONFIRMED"
  | "PACKING"
  | "READY_TO_SHIP"
  | "MANIFESTED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "RTO_IN_TRANSIT"
  | "RTO_DELIVERED"
  | "CANCELLED";

/**
 * 1: Order Confirmed
 * 2: Packed & Ready
 * 3: Shipped / In Transit
 * 4: Out for Delivery
 * 5: Delivered
 */
export type TrackingMilestoneStep = 1 | 2 | 3 | 4 | 5;

export const TRACKING_MILESTONE_LABELS: Record<TrackingMilestoneStep, string> = {
  1: "Order Confirmed",
  2: "Packed & Ready",
  3: "Shipped / In Transit",
  4: "Out for Delivery",
  5: "Delivered",
};

export type PaymentMethod = "PREPAID" | "COD" | "PAYPAL";

export type PaymentGatewayProvider =
  | "RAZORPAY"
  | "CASHFREE"
  | "PAYPAL"
  | "STUDIO_SANDBOX";

export type CarrierCode =
  | "DELHIVERY"
  | "SHIPROCKET"
  | "BLUEDART"
  | "DTDC"
  | "MANUAL";

export type DeliveryZone =
  | "LOCAL_TN"
  | "SOUTH_METRO"
  | "METRO"
  | "REST_OF_INDIA"
  | "REMOTE";

export type ExceptionType =
  | "NDR"
  | "WEATHER_DELAY"
  | "ADDRESS_ISSUE"
  | "RTO"
  | null;

export interface ShippingAddress {
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string; // 6-digit Indian pincode
}

export interface OrderCustomer {
  name: string;
  phone: string; // 10-digit Indian mobile
  email: string;
  shippingAddress: ShippingAddress;
}

export interface OrderLineItem {
  productId: string;
  sku: string;
  title: string;
  image: string;
  color: string;
  size: SizeOption;
  qty: number;
  unitPrice: number;
  mrp: number;
}

export interface OrderPricing {
  mrpTotal: number;
  subtotal: number;
  brandDiscount: number; // mrpTotal - subtotal
  bundleDiscount: number; // Buy 2, Save 10%
  couponCode: string | null;
  couponDiscount: number;
  shippingFee: number;
  codFee: number;
  taxIncluded: number; // 5% GST inclusive on cotton apparel (<=1000) / 12% (>1000)
  grandTotal: number;
}

export interface NdrResolutionInstruction {
  alternatePhone?: string;
  landmark?: string;
  preferredDate?: string;
  note?: string;
  submittedBy: "BUYER" | "ADMIN";
  submittedAt: string;
}

export interface SizeExchangeRequest {
  productId: string;
  currentSize: SizeOption;
  requestedSize: SizeOption;
  reason: string;
  status: "REQUESTED" | "APPROVED" | "PICKUP_SCHEDULED";
  requestedAt: string;
}

/**
 * Firestore Collection: `orders/{orderId}`
 */
export interface OrderDocument {
  orderId: string;
  orderNumber: string; // e.g., JRC-2026-1042
  customer: OrderCustomer;
  items: OrderLineItem[];
  pricing: OrderPricing;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentGateway: PaymentGatewayProvider;
  gatewayOrderId: string | null;
  gatewayPaymentId: string | null;
  fulfillmentStatus: FulfillmentStatus;
  assignedCarrier: CarrierCode | null;
  assignedServiceName?: string | null;
  awb: string | null;
  promisedEddStart: string; // ISO string
  promisedEddEnd: string; // ISO string
  deliveryZone: DeliveryZone;
  weightGrams: number;
  ndrResolution?: NdrResolutionInstruction | null;
  exchangeRequests?: SizeExchangeRequest[];
  cancellationReason?: string | null;
  paidAt?: string | null;
  paypalCurrency?: string | null;
  paypalAmount?: string | null;
  payer?: {
    payerId?: string;
    email?: string;
    name?: string;
    countryCode?: string;
  } | null;
  refund?: {
    refundId: string;
    amount: string;
    currency: string;
    status: string;
    refundedAt: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Firestore Collection: `shipments/{awb}`
 */
export interface ShipmentDocument {
  awb: string;
  orderId: string;
  orderNumber: string;
  carrierCode: CarrierCode;
  serviceName: string;
  labelUrl: string;
  trackingUrl: string;
  pickupScheduledAt: string | null;
  pickupSlot: string | null;
  originPincode: string; // "625001" — Madurai hub
  destPincode: string;
  weightGrams: number;
  shippingChargeEstimate: number;
  currentNormalizedStatus: FulfillmentStatus;
  currentMilestoneStep: TrackingMilestoneStep;
  currentLocation: string;
  estimatedDeliveryDate: string; // ISO string (recalculated dynamically on hub scans)
  isException: boolean;
  exceptionType: ExceptionType;
  exceptionNote: string | null;
  lastSyncedAt: string;
  createdAt: string;
}

/**
 * Firestore Collection: `trackingEvents/{eventId}`
 * Deterministic ID: `${awb}_${timestamp}_${normalizedCode}_${locationHash}`
 */
export interface TrackingEventDocument {
  eventId: string;
  awb: string;
  orderId: string;
  timestamp: string; // ISO string
  rawCode: string;
  rawStatus: string;
  normalizedStatus: FulfillmentStatus;
  normalizedStep: TrackingMilestoneStep;
  buyerTitle: string;
  buyerSubtitle: string;
  location: string;
  isExceptionScan: boolean;
}

/**
 * Firestore Collection: `webhookEvents/{eventId}`
 * Strict idempotency ledger preventing duplicate payment or courier webhook execution.
 */
export interface WebhookEventDocument {
  eventId: string;
  source: "PAYMENT" | "SHIPPING";
  provider: string;
  referenceId: string; // orderId or awb
  payloadHash: string;
  processedAt: string;
  outcome: string;
}

export interface ServiceabilityQuote {
  pincode: string;
  valid: boolean;
  serviceable: boolean;
  city: string;
  state: string;
  zone: DeliveryZone;
  zoneLabel: string;
  codAvailable: boolean;
  prepaidOnlyReason: string | null;
  recommendedCarrier: CarrierCode;
  recommendedCarrierLabel: string;
  shippingFee: number;
  codFee: number;
  freeShippingThreshold: number;
  edd: {
    dispatchesToday: boolean;
    dispatchLabel: string; // "Dispatches today" | "Dispatches tomorrow" | "Dispatches Mon, Dec 14"
    countdownLabel: string | null; // "Order within 2h 14m"
    cutoffTimeIst: string; // "3:00 PM IST"
    originCity: string; // "Madurai"
    originPincode: string; // "625001"
    dispatchDateIso: string;
    eddStartIso: string;
    eddEndIso: string;
    formattedRange: string; // "Mon, Dec 14 – Wed, Dec 16"
    fullPromiseLine: string;
    transitDaysMin: number;
    transitDaysMax: number;
  };
}

export interface CarrierRateQuote {
  carrierCode: CarrierCode;
  serviceId: string;
  serviceName: string;
  mode: "SURFACE" | "AIR" | "LOCAL";
  serviceable: boolean;
  codSupported: boolean;
  estimatedChargeInr: number;
  transitDaysMin: number;
  transitDaysMax: number;
  estimatedDeliveryIso: string;
  formattedEdd: string;
  reliabilityScore: number; // e.g. 98
  recommended?: boolean;
}
