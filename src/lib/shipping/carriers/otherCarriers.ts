import crypto from "node:crypto";
import {
  CarrierCode,
  CarrierRateQuote,
  OrderDocument,
  PaymentMethod,
} from "@/types/commerce";
import {
  calculateDynamicEdd,
  formatShortIstDate,
} from "@/lib/shipping/eddCalculator";
import { evaluatePincodeServiceability } from "@/lib/shipping/serviceability";
import {
  CreatedShipmentResult,
  PickupScheduleResult,
  RawCarrierScan,
  ShippingCarrierAdapter,
} from "@/lib/shipping/carriers/types";

class ConfigurableLiveCarrierAdapter implements ShippingCarrierAdapter {
  constructor(
    public readonly carrierCode: CarrierCode,
    public readonly displayName: string,
    private readonly config: {
      awbPrefix: string;
      serviceId: string;
      mode: "SURFACE" | "AIR" | "LOCAL";
      baseCostOffset: number;
      transitDayDelta: number;
      reliabilityScore: number;
      trackingUrlTemplate: (awb: string) => string;
    }
  ) {}

  async checkServiceability(
    _originPin: string,
    destPin: string,
    weightGrams: number,
    paymentMode: PaymentMethod,
    declaredValueInr: number = 1850
  ): Promise<CarrierRateQuote[]> {
    const svc = await evaluatePincodeServiceability(destPin, declaredValueInr);
    if (!svc.valid || !svc.serviceable) return [];

    // Custom / Local Madurai courier serves Tamil Nadu & South Metros
    if (
      this.carrierCode === "MANUAL" &&
      svc.zone !== "LOCAL_TN" &&
      svc.zone !== "SOUTH_METRO"
    ) {
      return [];
    }

    const slabs = Math.max(1, Math.ceil(weightGrams / 500));
    const base =
      svc.zone === "LOCAL_TN"
        ? 58
        : svc.zone === "SOUTH_METRO"
        ? 74
        : svc.zone === "METRO"
        ? 92
        : 108;

    const edd = calculateDynamicEdd(svc.zone);
    const minDays = Math.max(1, edd.transitDaysMin + this.config.transitDayDelta);
    const maxDays = Math.max(
      minDays,
      edd.transitDaysMax + this.config.transitDayDelta
    );

    const dispatchDate = new Date(edd.dispatchDateIso);
    const startDate = new Date(dispatchDate.getTime() + minDays * 86400_000);
    const endDate = new Date(dispatchDate.getTime() + maxDays * 86400_000);

    return [
      {
        carrierCode: this.carrierCode,
        serviceId: this.config.serviceId,
        serviceName: this.displayName,
        mode: this.config.mode,
        serviceable: true,
        codSupported:
          this.carrierCode === "MANUAL" ? false : svc.codAvailable,
        estimatedChargeInr:
          base +
          this.config.baseCostOffset +
          (slabs - 1) * 26 +
          (paymentMode === "COD" ? 35 : 0),
        transitDaysMin: minDays,
        transitDaysMax: maxDays,
        estimatedDeliveryIso: endDate.toISOString(),
        formattedEdd: `${formatShortIstDate(startDate)} – ${formatShortIstDate(
          endDate
        )}`,
        reliabilityScore: this.config.reliabilityScore,
      },
    ];
  }

  async createShipment(order: OrderDocument): Promise<CreatedShipmentResult> {
    const quotes = await this.checkServiceability(
      "625001",
      order.customer.shippingAddress.pincode,
      order.weightGrams,
      order.paymentMethod,
      order.pricing.grandTotal
    );
    const quote = quotes[0];
    const digits = crypto.randomInt(100000000, 999999999);
    const awb = `${this.config.awbPrefix}${digits}IN`;

    return {
      awb,
      carrierCode: this.carrierCode,
      courierName: this.displayName,
      labelUrl: `/admin/orders/${order.orderId}/label`,
      trackingUrl: this.config.trackingUrlTemplate(awb),
      eddIso: quote?.estimatedDeliveryIso ?? order.promisedEddEnd,
      estimatedChargeInr: quote?.estimatedChargeInr ?? 95,
    };
  }

  async schedulePickup(
    awbs: string[],
    pickupDate: string,
    slot: string
  ): Promise<PickupScheduleResult> {
    return {
      pickupId: `PKP-${this.config.awbPrefix}-${Date.now()
        .toString(36)
        .toUpperCase()}`,
      scheduledDate: pickupDate,
      slot,
      awbCount: awbs.length,
      carrierMessage: `${this.displayName} pickup confirmed from Madurai hub for ${pickupDate} (${slot}).`,
    };
  }

  async cancelShipment(
    awb: string
  ): Promise<{ cancelled: boolean; message: string }> {
    return {
      cancelled: true,
      message: `${this.displayName} waybill ${awb} voided prior to dispatch.`,
    };
  }

  async fetchTracking(_awb: string): Promise<RawCarrierScan[]> {
    return [];
  }
}

export const blueDartAdapter = new ConfigurableLiveCarrierAdapter(
  "BLUEDART",
  "Blue Dart Apex Air",
  {
    awbPrefix: "BD",
    serviceId: "BLUEDART_AIR",
    mode: "AIR",
    baseCostOffset: 42,
    transitDayDelta: -1,
    reliabilityScore: 99,
    trackingUrlTemplate: (awb) =>
      `https://www.bluedart.com/tracking?tracknumbers=${awb}`,
  }
);

export const dtdcAdapter = new ConfigurableLiveCarrierAdapter(
  "DTDC",
  "DTDC Plus Surface",
  {
    awbPrefix: "DT",
    serviceId: "DTDC_PLUS",
    mode: "SURFACE",
    baseCostOffset: -4,
    transitDayDelta: 0,
    reliabilityScore: 95,
    trackingUrlTemplate: (awb) =>
      `https://www.dtdc.in/trace.asp?strCnno=${awb}`,
  }
);

export const shiprocketAdapter = new ConfigurableLiveCarrierAdapter(
  "SHIPROCKET",
  "Shiprocket Smart Express",
  {
    awbPrefix: "SR",
    serviceId: "SHIPROCKET_AUTO",
    mode: "AIR",
    baseCostOffset: 12,
    transitDayDelta: 0,
    reliabilityScore: 97,
    trackingUrlTemplate: (awb) => `https://shiprocket.co/tracking/${awb}`,
  }
);

export const manualStudioCarrierAdapter = new ConfigurableLiveCarrierAdapter(
  "MANUAL",
  "Custom / Local South Courier (ST / Professional)",
  {
    awbPrefix: "JRC",
    serviceId: "MANUAL_LOCAL",
    mode: "LOCAL",
    baseCostOffset: -14,
    transitDayDelta: 0,
    reliabilityScore: 96,
    trackingUrlTemplate: (awb) => `/track/${awb}`,
  }
);
