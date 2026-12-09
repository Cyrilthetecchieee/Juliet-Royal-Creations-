import {
  CarrierCode,
  CarrierRateQuote,
  OrderDocument,
  PaymentMethod,
} from "@/types/commerce";

export interface RawCarrierScan {
  timestamp: string; // ISO string
  rawCode: string;
  rawStatus: string;
  location: string;
  instructions?: string;
}

export interface CreatedShipmentResult {
  awb: string;
  carrierCode: CarrierCode;
  courierName: string;
  labelUrl: string;
  trackingUrl: string;
  eddIso: string;
  estimatedChargeInr: number;
}

export interface PickupScheduleResult {
  pickupId: string;
  scheduledDate: string;
  slot: string;
  awbCount: number;
  carrierMessage: string;
}

/**
 * Clean Carrier Adapter contract allowing Delhivery to work natively alongside
 * Shiprocket, Blue Dart, DTDC, or Custom Couriers without changing UI code.
 */
export interface ShippingCarrierAdapter {
  readonly carrierCode: CarrierCode;
  readonly displayName: string;

  checkServiceability(
    originPin: string,
    destPin: string,
    weightGrams: number,
    paymentMode: PaymentMethod,
    declaredValueInr?: number
  ): Promise<CarrierRateQuote[]>;

  createShipment(
    order: OrderDocument,
    serviceId?: string
  ): Promise<CreatedShipmentResult>;

  schedulePickup(
    awbs: string[],
    pickupDate: string,
    slot: string
  ): Promise<PickupScheduleResult>;

  cancelShipment(awb: string): Promise<{ cancelled: boolean; message: string }>;

  fetchTracking(awb: string): Promise<RawCarrierScan[]>;
}
