import {
  CarrierCode,
  CarrierRateQuote,
  OrderDocument,
} from "@/types/commerce";
import { WAREHOUSE_ORIGIN_PINCODE } from "@/lib/shipping/eddCalculator";
import { DelhiveryCarrierAdapter } from "@/lib/shipping/carriers/delhivery";
import {
  blueDartAdapter,
  dtdcAdapter,
  manualStudioCarrierAdapter,
  shiprocketAdapter,
} from "@/lib/shipping/carriers/otherCarriers";
import { ShippingCarrierAdapter } from "@/lib/shipping/carriers/types";

const delhiveryAdapter = new DelhiveryCarrierAdapter();

const ADAPTER_REGISTRY: Record<CarrierCode, ShippingCarrierAdapter> = {
  DELHIVERY: delhiveryAdapter,
  BLUEDART: blueDartAdapter,
  DTDC: dtdcAdapter,
  SHIPROCKET: shiprocketAdapter,
  MANUAL: manualStudioCarrierAdapter,
};

export function getCarrierAdapter(code: CarrierCode): ShippingCarrierAdapter {
  return ADAPTER_REGISTRY[code] ?? delhiveryAdapter;
}

export async function compareCarrierQuotesForOrder(
  order: OrderDocument
): Promise<CarrierRateQuote[]> {
  const adapters = Object.values(ADAPTER_REGISTRY);
  const results = await Promise.all(
    adapters.map((adapter) =>
      adapter.checkServiceability(
        WAREHOUSE_ORIGIN_PINCODE,
        order.customer.shippingAddress.pincode,
        order.weightGrams,
        order.paymentMethod,
        order.pricing.grandTotal
      )
    )
  );

  const flat = results
    .flat()
    .filter(
      (q) =>
        q.serviceable && (order.paymentMethod !== "COD" || q.codSupported)
    );

  return flat.sort((a, b) => {
    if (a.recommended && !b.recommended) return -1;
    if (!a.recommended && b.recommended) return 1;
    return a.estimatedChargeInr - b.estimatedChargeInr;
  });
}
