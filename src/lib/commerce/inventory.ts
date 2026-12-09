import { Product, SIZE_CHART_ROWS, SizeOption } from "@/data/products";

export interface VariantStockStatus {
  size: SizeOption;
  available: boolean;
  unitsLeft: number;
  isLowStock: boolean;
  urgencyLabel: string;
}

export interface GarmentFitHighlights {
  size: SizeOption;
  bustAndHipSummary: string;
  lengthHighlight: string;
  pocketHighlight: string;
  closureHighlight: string;
}

/**
 * Deterministic studio stock model per SKU + size so urgency alerts
 * ("Only 3 left in XL") remain consistent across Quick-View and Checkout.
 */
export function getVariantStockStatus(
  product: Product,
  size: SizeOption
): VariantStockStatus {
  if (!product.sizes.includes(size)) {
    return {
      size,
      available: false,
      unitsLeft: 0,
      isLowStock: false,
      urgencyLabel: `Out of stock in ${size}`,
    };
  }

  let unitsLeft = product.sizeStock?.[size];
  if (typeof unitsLeft !== "number") {
    let hash = 0;
    const seed = `${product.id}:${size}`;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
    }
    // Realistic boutique stock between 2 and 11 units per size
    unitsLeft = (hash % 10) + 2;
  }
  const isLowStock = unitsLeft <= 4;

  return {
    size,
    available: true,
    unitsLeft,
    isLowStock,
    urgencyLabel: isLowStock
      ? `Only ${unitsLeft} left in ${size} — ready at Madurai studio`
      : `In stock (${unitsLeft} pieces in ${size}) · Ready to dispatch`,
  };
}

export function getGarmentFitHighlights(
  product: Product,
  size: SizeOption
): GarmentFitHighlights {
  const row =
    SIZE_CHART_ROWS.find((r) => r.size === size) ?? SIZE_CHART_ROWS[1];

  return {
    size,
    bustAndHipSummary: `Bust ${row.bust} · Hip ease ${row.hip}`,
    lengthHighlight: `${row.maxiLength} full length`,
    pocketHighlight: product.utilityPocket || "Concealed right-side pocket",
    closureHighlight:
      product.necklineAndClosure || "Easy front button / zip placket",
  };
}
