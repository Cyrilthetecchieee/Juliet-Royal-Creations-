import {
  ALL_SIZES,
  BUNDLE_DISCOUNT_RATE,
  BUNDLE_MIN_ITEMS,
  PRODUCTS,
  Product,
  SizeOption,
} from "@/data/products";
import { loadUniqueProductsFromDisk } from "@/lib/loadProducts.server";
import { evaluatePincodeServiceability } from "@/lib/shipping/serviceability";
import {
  OrderLineItem,
  OrderPricing,
  PaymentMethod,
  ServiceabilityQuote,
} from "@/types/commerce";

export interface RawCartInputItem {
  productId: string;
  size: string;
  qty: number;
}

export interface ServerPricingEvaluation {
  items: OrderLineItem[];
  pricing: OrderPricing;
  serviceability: ServiceabilityQuote;
  weightGrams: number;
}

const VALID_COUPONS: Record<
  string,
  { type: "FLAT" | "PERCENT"; value: number; minOrder: number }
> = {
  ROYAL100: { type: "FLAT", value: 100, minOrder: 1500 },
  JULIET5: { type: "PERCENT", value: 5, minOrder: 1500 },
  TROUSSEAU200: { type: "FLAT", value: 200, minOrder: 2999 },
};

function getAuthoritativeProductMap(): Map<string, Product> {
  const diskProducts = loadUniqueProductsFromDisk();
  const map = new Map<string, Product>();
  for (const p of PRODUCTS) {
    map.set(p.id, p);
  }
  for (const p of diskProducts) {
    map.set(p.id, p);
  }
  return map;
}

export async function computeAuthoritativeOrderPricing(params: {
  rawItems: RawCartInputItem[];
  pincode: string;
  paymentMethod: PaymentMethod;
  couponCode?: string | null;
}): Promise<ServerPricingEvaluation> {
  const { rawItems, pincode, paymentMethod } = params;
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error("Your shopping bag is empty.");
  }

  const productMap = getAuthoritativeProductMap();
  const lineItems: OrderLineItem[] = [];

  for (const entry of rawItems) {
    const product = productMap.get(String(entry.productId || "").trim());
    if (!product) {
      throw new Error(`Invalid or discontinued style ID: ${entry.productId}`);
    }
    const size = String(entry.size || "").trim() as SizeOption;
    if (!ALL_SIZES.includes(size) || !product.sizes.includes(size)) {
      throw new Error(`Size ${size} is unavailable for ${product.title}.`);
    }
    const qty = Math.floor(Number(entry.qty));
    if (!Number.isFinite(qty) || qty < 1 || qty > 15) {
      throw new Error(`Invalid quantity for ${product.title}.`);
    }

    const existing = lineItems.find(
      (li) => li.productId === product.id && li.size === size
    );
    if (existing) {
      existing.qty += qty;
    } else {
      lineItems.push({
        productId: product.id,
        sku: product.sku,
        title: product.title,
        image: product.image,
        color: product.color,
        size,
        qty,
        unitPrice: product.price,
        mrp: product.mrp,
      });
    }
  }

  const totalQty = lineItems.reduce((sum, i) => sum + i.qty, 0);
  const mrpTotal = lineItems.reduce((sum, i) => sum + i.mrp * i.qty, 0);
  const subtotal = lineItems.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  const brandDiscount = Math.max(0, mrpTotal - subtotal);

  const bundleDiscount =
    totalQty >= BUNDLE_MIN_ITEMS
      ? Math.round(subtotal * BUNDLE_DISCOUNT_RATE)
      : 0;

  const afterBundle = Math.max(0, subtotal - bundleDiscount);

  let appliedCoupon: string | null = null;
  let couponDiscount = 0;
  const cleanCoupon = (params.couponCode ?? "").trim().toUpperCase();
  if (cleanCoupon && VALID_COUPONS[cleanCoupon]) {
    const rule = VALID_COUPONS[cleanCoupon];
    if (afterBundle >= rule.minOrder) {
      appliedCoupon = cleanCoupon;
      couponDiscount =
        rule.type === "FLAT"
          ? rule.value
          : Math.round((afterBundle * rule.value) / 100);
    }
  }

  const discountedMerchandise = Math.max(0, afterBundle - couponDiscount);
  const serviceability = await evaluatePincodeServiceability(
    pincode,
    discountedMerchandise
  );

  if (!serviceability.valid || !serviceability.serviceable) {
    throw new Error(
      serviceability.prepaidOnlyReason ||
        "Delivery is not serviceable to the entered 6-digit pincode."
    );
  }

  if (paymentMethod === "COD" && !serviceability.codAvailable) {
    throw new Error(
      serviceability.prepaidOnlyReason ||
        "Cash on Delivery is unavailable for this order. Please choose Prepaid."
    );
  }

  const shippingFee = serviceability.shippingFee;
  const codFee = paymentMethod === "COD" ? serviceability.codFee : 0;
  const grandTotal = discountedMerchandise + shippingFee + codFee;

  // Cotton apparel GST inclusive estimate (5% <= ₹1000/pc, 12% > ₹1000/pc)
  const taxIncluded = Math.round((discountedMerchandise * 12) / 112);

  // Average combed cotton nightwear parcel weight ~370g per garment + 40g packaging
  const weightGrams = totalQty * 370 + 40;

  return {
    items: lineItems,
    pricing: {
      mrpTotal,
      subtotal,
      brandDiscount,
      bundleDiscount,
      couponCode: appliedCoupon,
      couponDiscount,
      shippingFee,
      codFee,
      taxIncluded,
      grandTotal,
    },
    serviceability,
    weightGrams,
  };
}
