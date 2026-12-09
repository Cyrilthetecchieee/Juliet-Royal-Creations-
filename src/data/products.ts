export type ProductCategory =
  | "Cotton Nighties"
  | "Kaftan Nighties"
  | "Full Open & Feeding"
  | "Loungewear Sets"
  | "Satin & Robe Sets"
  | "Gift Boxes";

export type StoreCategory = "All Nightwear" | ProductCategory;

export type SizeOption = "S" | "M" | "L" | "XL" | "2XL" | "3XL";

export type StyleFilter =
  | "Long Maxi"
  | "Kaftan"
  | "Full-Open Button"
  | "Maternity / Feeding"
  | "Pyjama Lounge Set"
  | "Short Lounge Dress"
  | "Bridal Robe Set";

export type FabricFilter =
  | "100% Pure Combed Cotton"
  | "Mulmul & Dobby Cotton"
  | "Cotton-Lace Weave"
  | "Yarn-Dyed Woven Cotton"
  | "Luxe Satin & Chantilly Lace";

export type FeatureFilter =
  | "Side Pockets"
  | "Concealed Nursing Zip"
  | "Front Button Placket"
  | "Embroidered Yoke"
  | "Adjustable Drawstring";

export type ColorFilter =
  | "Dusty Rose"
  | "Terracotta"
  | "Sage Olive"
  | "Warm Ivory"
  | "Indigo & Slate"
  | "Mustard Ochre"
  | "Wine & Cocoa";

export type PriceRangeId =
  | "1500-1899"
  | "1900-2299"
  | "2300-2699"
  | "2700-3000";

export type SortOption =
  | "featured"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "rating";

export interface Product {
  id: string; // JRC-001 through JRC-040
  sku: string; // e.g. JRC-CN-101
  title: string;
  category: ProductCategory;
  price: number; // Strictly ₹1,500 – ₹3,000
  mrp: number; // Strictly price + 500 to 900
  discountPercent: number;
  formattedPrice: string;
  formattedMrp: string;
  image: string; // Strict 1-to-1 unique image path in /images/collection/
  pillBadge: string; // e.g. '100% COTTON', 'SIDE POCKET', 'FEEDING ZIP'
  fabric: string; // Full weave & GSM
  fabricShort: string; // Concise weave tag for card micro-label
  sleeveAndLength: string;
  closureAndUtility: string;
  necklineAndClosure: string;
  utilityPocket: string;
  printCraft: string;
  description: string; // 2 crisp sentences
  sizes: SizeOption[];
  sizeStock?: Record<SizeOption, number>;
  careInstructions: string[];
  rating: number; // 4.7 – 5.0
  reviewCount: number; // 38 – 210
  // Multi-facet filter fields
  style: StyleFilter;
  fabricFacet: FabricFilter;
  color: ColorFilter;
  colorHex: string;
  features: FeatureFilter[];
  featuredOrder: number;
  releaseOrder: number;
}

export const ALL_SIZES: SizeOption[] = ["S", "M", "L", "XL", "2XL", "3XL"];

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Cotton Nighties",
  "Kaftan Nighties",
  "Full Open & Feeding",
  "Loungewear Sets",
  "Satin & Robe Sets",
  "Gift Boxes",
];

export const FILTER_CATEGORIES: StoreCategory[] = [
  "All Nightwear",
  ...PRODUCT_CATEGORIES,
];

export const STYLE_OPTIONS: StyleFilter[] = [
  "Long Maxi",
  "Kaftan",
  "Full-Open Button",
  "Maternity / Feeding",
  "Pyjama Lounge Set",
  "Short Lounge Dress",
  "Bridal Robe Set",
];

export const FABRIC_OPTIONS: FabricFilter[] = [
  "100% Pure Combed Cotton",
  "Mulmul & Dobby Cotton",
  "Cotton-Lace Weave",
  "Yarn-Dyed Woven Cotton",
  "Luxe Satin & Chantilly Lace",
];

export const FEATURE_OPTIONS: FeatureFilter[] = [
  "Side Pockets",
  "Concealed Nursing Zip",
  "Front Button Placket",
  "Embroidered Yoke",
  "Adjustable Drawstring",
];

export const COLOR_SWATCHES: {
  name: ColorFilter;
  hex: string;
  ring?: string;
}[] = [
  { name: "Dusty Rose", hex: "#C88D8D" },
  { name: "Terracotta", hex: "#8C4A3B" },
  { name: "Sage Olive", hex: "#7E8B75" },
  { name: "Warm Ivory", hex: "#EFEAE1", ring: "#D5CCC0" },
  { name: "Indigo & Slate", hex: "#384B63" },
  { name: "Mustard Ochre", hex: "#C6943F" },
  { name: "Wine & Cocoa", hex: "#632833" },
];

export const COLOR_HEX_MAP: Record<ColorFilter, string> = {
  "Dusty Rose": "#C88D8D",
  Terracotta: "#8C4A3B",
  "Sage Olive": "#7E8B75",
  "Warm Ivory": "#EFEAE1",
  "Indigo & Slate": "#384B63",
  "Mustard Ochre": "#C6943F",
  "Wine & Cocoa": "#632833",
};

export interface PriceRangeOption {
  id: PriceRangeId;
  label: string;
  min: number;
  max: number;
}

export const PRICE_RANGES: PriceRangeOption[] = [
  { id: "1500-1899", label: "₹1,500 – ₹1,899", min: 1500, max: 1899 },
  { id: "1900-2299", label: "₹1,900 – ₹2,299", min: 1900, max: 2299 },
  { id: "2300-2699", label: "₹2,300 – ₹2,699", min: 2300, max: 2699 },
  { id: "2700-3000", label: "₹2,700 – ₹3,000", min: 2700, max: 3000 },
];

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest First" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
];

export interface SizeChartRow {
  size: SizeOption;
  bust: string;
  hip: string;
  maxiLength: string;
  suitInseam: string;
  fitSummary: string;
}

export const SIZE_CHART_ROWS: SizeChartRow[] = [
  {
    size: "S",
    bust: "36 – 37 in",
    hip: "39 – 40 in",
    maxiLength: "52 in",
    suitInseam: "26.5 in",
    fitSummary: "Bust 36–37 in • Length 52 in",
  },
  {
    size: "M",
    bust: "38 – 40 in",
    hip: "41 – 43 in",
    maxiLength: "53 in",
    suitInseam: "27 in",
    fitSummary: "Bust 38–40 in • Length 53 in",
  },
  {
    size: "L",
    bust: "41 – 43 in",
    hip: "44 – 46 in",
    maxiLength: "54 in",
    suitInseam: "27.5 in",
    fitSummary: "Bust 41–43 in • Length 54 in",
  },
  {
    size: "XL",
    bust: "44 – 46 in",
    hip: "47 – 49 in",
    maxiLength: "55 in",
    suitInseam: "28 in",
    fitSummary: "Bust 44–46 in • Length 55 in",
  },
  {
    size: "2XL",
    bust: "47 – 49 in",
    hip: "50 – 52 in",
    maxiLength: "56 in",
    suitInseam: "28 in",
    fitSummary: "Bust 47–49 in • Length 56 in",
  },
  {
    size: "3XL",
    bust: "50 – 52 in",
    hip: "53 – 55 in",
    maxiLength: "56.5 in",
    suitInseam: "28.5 in",
    fitSummary: "Bust 50–52 in • Length 56.5 in",
  },
];

export const FREE_SHIPPING_THRESHOLD = 1999;
export const BUNDLE_MIN_ITEMS = 2;
export const BUNDLE_DISCOUNT_RATE = 0.1;

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function naturalSortFilenames(filenames: string[]): string[] {
  return [...filenames].sort((a, b) =>
    a.localeCompare(b, "en", { numeric: true, sensitivity: "base" })
  );
}

const STANDARD_COTTON_CARE: string[] = [
  "Gentle machine or hand wash in cold water",
  "Use mild liquid detergent; avoid chlorine bleach",
  "Dry in natural shade to preserve azo-free block-print dyes",
  "Warm iron on reverse side over embroidered yoke",
];

const DELICATE_LACE_CARE: string[] = [
  "Cold hand wash or delicate cycle inside a mesh laundry bag",
  "Use mild pH-neutral liquid wash; do not wring lace borders",
  "Dry flat or hang in indoor shade away from direct sunlight",
  "Lightly steam or cool iron on reverse side",
];

const NURSING_ZIP_CARE: string[] = [
  "Close concealed nursing zippers completely before washing",
  "Gentle cold machine or hand wash with baby-safe mild detergent",
  "Dry in shade to keep cotton plackets crisp and colourfast",
  "Warm iron on reverse, avoiding direct heat on zipper teeth",
];

export interface ProductSeedMeta {
  skuPrefix: string;
  title: string;
  category: ProductCategory;
  price: number; // 1500..3000
  mrpMarkup: number; // 500..900
  pillBadge: string;
  fabric: string;
  fabricShort: string;
  sleeveAndLength: string;
  closureAndUtility: string;
  necklineAndClosure: string;
  utilityPocket: string;
  printCraft: string;
  description: string;
  careInstructions: string[];
  rating: number;
  reviewCount: number;
  style: StyleFilter;
  fabricFacet: FabricFilter;
  color: ColorFilter;
  features: FeatureFilter[];
}

/**
 * Exact 1-to-1 metadata mapped by filename for all 40 unique photographs in `public/images/collection/`.
 */
export const IMAGE_PRODUCT_META: Record<string, ProductSeedMeta> = {
  "Gemini_Generated_Image_22zkj522zkj522zk.png": {
    skuPrefix: "FF",
    title: "Peach-Terracotta Blossom Frill-Placket Cotton Nighty",
    category: "Full Open & Feeding",
    price: 1790,
    mrpMarkup: 609,
    pillBadge: "BUTTON PLACKET",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Flounced Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Extended Front Button Placket • Deep Right-Side Pocket",
    necklineAndClosure: "Ruffled Round Collar with Extended Front Button Placket",
    utilityPocket: "Deep Concealed Right-Side Smartphone Pocket",
    printCraft: "Sunlit Peach-Terracotta Botanical Vine Block Print",
    description:
      "Tailored in airy pre-shrunk combed cotton with a soft ruffled neckline, extended front button placket, and flounced three-quarter cuffs. Dyed with skin-friendly azo-free pigments that stay cool and soften further with every wash.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 148,
    style: "Full-Open Button",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Terracotta",
    features: ["Front Button Placket", "Side Pockets"],
  },
  "Gemini_Generated_Image_22zkj522zkj522zk (1).png": {
    skuPrefix: "LS",
    title: "Slate-Teal Lotus Block-Print Collared Pyjama Set",
    category: "Loungewear Sets",
    price: 2190,
    mrpMarkup: 709,
    pillBadge: "SIDE POCKET",
    fabric: "100% Pure Combed Cotton • 145 GSM Soft-Spun Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Short Sleeves • Hip-Length Shirt & 38 in Trouser",
    closureAndUtility: "Piped Notched Collar • Dual Trouser Side Pockets",
    necklineAndClosure: "Contrast-Piped Notched Lapel & Full Front Buttons",
    utilityPocket: "Chest Patch Pocket & Two Deep Side-Seam Trouser Pockets",
    printCraft: "Hand-Guided Slate-Teal & Warm Beige Lotus Motif Print",
    description:
      "A relaxed two-piece cotton lounge shirt and straight-cut pyjama ensemble block-printed with serene lotus stems and framed in ivory contrast piping. Finished with a non-roll elastic drawstring waist for unhurried morning-to-night ease.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 119,
    style: "Pyjama Lounge Set",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Indigo & Slate",
    features: ["Side Pockets", "Front Button Placket", "Adjustable Drawstring"],
  },
  "Gemini_Generated_Image_22zkj522zkj522zk (2).png": {
    skuPrefix: "CN",
    title: "Charcoal-Slate & Cream Meadow Embroidered Maxi Nighty",
    category: "Cotton Nighties",
    price: 1690,
    mrpMarkup: 609,
    pillBadge: "100% COTTON",
    fabric: "100% Pure Combed Cotton • 140 GSM Pre-Shrunk Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Short Comfort Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Notched Embroidered Yoke • Deep Right-Side Pocket",
    necklineAndClosure: "Split V-Notched Square Yoke with Soft Cotton Lining",
    utilityPocket: "Deep Concealed Right-Side Utility Pocket",
    printCraft: "Cream Meadow Floral Block Print & Resham Yoke Threadwork",
    description:
      "Printed with delicate cream wildflowers across a grounded charcoal-slate cotton canvas and crowned with fine resham embroidery at the chest. Cut with generous A-line drape and breathable short sleeves for humid Indian evenings.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 134,
    style: "Long Maxi",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Indigo & Slate",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_22zkj522zkj522zk (3).png": {
    skuPrefix: "FF",
    title: "Sand & Taupe Woven-Check Full-Open Button Nighty",
    category: "Full Open & Feeding",
    price: 1950,
    mrpMarkup: 649,
    pillBadge: "BUTTON PLACKET",
    fabric: "100% Yarn-Dyed Woven Cotton • 145 GSM Textured Weave",
    fabricShort: "Yarn-Dyed Woven Cotton",
    sleeveAndLength: "3/4 Cuffed Sleeves • Full Maxi Length (54.5 in)",
    closureAndUtility: "Top-to-Hem Button Placket • Dual Side Pockets",
    necklineAndClosure: "Split Band Collar with Full-Length Front Button Opening",
    utilityPocket: "Dual Concealed Side-Seam Pockets",
    printCraft: "Loom-Woven Sand & Warm Taupe Heritage Windowpane Check",
    description:
      "Woven from yarn-dyed sand and warm taupe cotton threads in a coat-style full-open silhouette requiring zero overhead pulling. Ideal for nursing mothers, elders, and effortless everyday lounging with full opaque coverage.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 96,
    style: "Full-Open Button",
    fabricFacet: "Yarn-Dyed Woven Cotton",
    color: "Warm Ivory",
    features: ["Front Button Placket", "Side Pockets"],
  },
  "Gemini_Generated_Image_22zkj522zkj522zk (4).png": {
    skuPrefix: "SR",
    title: "Champagne Blush Satin & Ivory Lace Bridal Robe Set",
    category: "Satin & Robe Sets",
    price: 2690,
    mrpMarkup: 809,
    pillBadge: "BRIDAL ROBE",
    fabric: "Luxe Matte Satin with Cotton Bust Lining • 125 GSM Weave",
    fabricShort: "Luxe Matte Satin & Lace",
    sleeveAndLength: "3/4 Lace-Cuff Robe • Midi-Length Lounge Slip & Robe (44 in)",
    closureAndUtility: "Detachable Waist Sash • Inner Modesty Ties",
    necklineAndClosure: "V-Neck Lace Slip with Belted Wrap Kimono Robe",
    utilityPocket: "Discreet Right-Side Seam Pocket on Outer Robe",
    printCraft: "Scalloped Ivory Chantilly-Style Floral Lace Appliqué",
    description:
      "A two-piece bridal lounge ensemble pairing a luminous champagne-blush slip dress with a matching wrap robe bordered in scalloped ivory floral lace. Lined softly at the bodice for breathable, non-cling evening elegance.",
    careInstructions: DELICATE_LACE_CARE,
    rating: 4.9,
    reviewCount: 78,
    style: "Bridal Robe Set",
    fabricFacet: "Luxe Satin & Chantilly Lace",
    color: "Dusty Rose",
    features: ["Embroidered Yoke", "Adjustable Drawstring", "Side Pockets"],
  },
  "Gemini_Generated_Image_22zkj522zkj522zk (5).png": {
    skuPrefix: "KN",
    title: "Cinnamon-Terracotta Geometric Border Drawstring Kaftan",
    category: "Kaftan Nighties",
    price: 1890,
    mrpMarkup: 609,
    pillBadge: "KAFTAN DRAPE",
    fabric: "100% Pure Combed Cotton • 135 GSM Airy Cambric Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Fluid Kimono Sleeves • Full Ankle Length (53.5 in)",
    closureAndUtility: "Tasseled Waist Drawstring • Concealed Side Pockets",
    necklineAndClosure: "Bordered V-Slit Neckline with Internal Waist Tunnel Tie",
    utilityPocket: "Dual Side-Seam Pockets Integrated Without Hip Bulk",
    printCraft: "Woven Cream Geometric Border Detail on Cinnamon Cotton",
    description:
      "Cut in fluid kimono-sleeve proportions from earthy cinnamon-terracotta cotton and framed with crisp cream geometric borders along the neckline, sleeves, and hem. Cinches gently via a tasseled waist tie for custom lounge shaping.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 112,
    style: "Kaftan",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Terracotta",
    features: ["Adjustable Drawstring", "Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_22zkj522zkj522zk (6).png": {
    skuPrefix: "FF",
    title: "Taupe-Mauve Crochet-Lace Dual-Zip Nursing Nighty",
    category: "Full Open & Feeding",
    price: 1990,
    mrpMarkup: 709,
    pillBadge: "FEEDING ZIP",
    fabric: "100% Mulmul Combed Cotton • 135 GSM Pre-Washed Weave",
    fabricShort: "100% Mulmul Cotton",
    sleeveAndLength: "3/4 Lace-Edged Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Concealed Vertical Nursing Zips • Side Pocket",
    necklineAndClosure: "Twin 10-in Invisible YKK Nursing Zips Under Pintuck Yoke",
    utilityPocket: "Deep Right-Side Utility Pocket for Nursery Essentials",
    printCraft: "Heirloom Cream Warp-Crochet Lace & Fine Bodice Pintucks",
    description:
      "Thoughtfully engineered for pre- and post-natal comfort with twin vertical invisible nursing zippers tucked seamlessly beneath tailored chest pintucks and cream crochet lace. Backed internally with soft mulmul guards so zipper teeth never touch skin.",
    careInstructions: NURSING_ZIP_CARE,
    rating: 5.0,
    reviewCount: 184,
    style: "Maternity / Feeding",
    fabricFacet: "Cotton-Lace Weave",
    color: "Dusty Rose",
    features: ["Concealed Nursing Zip", "Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_22zkj522zkj522zk (7).png": {
    skuPrefix: "CN",
    title: "Forest Green Trailing-Floral Embroidered Yoke Nighty",
    category: "Cotton Nighties",
    price: 1750,
    mrpMarkup: 599,
    pillBadge: "100% COTTON",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Embroidered Square Yoke • Deep Right-Side Pocket",
    necklineAndClosure: "Square Resham-Embroidered Yoke with Short Chest Placket",
    utilityPocket: "Deep Concealed Right-Side Pocket",
    printCraft: "Deep Forest Botanical Block Print & Ivory Threadwork",
    description:
      "Rich forest-olive pure cotton scattered with cream trailing florals and finished with intricate botanical embroidery across the square chest yoke. Pre-washed for zero shrinkage and effortless year-round breathability.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 127,
    style: "Long Maxi",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Sage Olive",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_22zkj522zkj522zk (8).png": {
    skuPrefix: "LS",
    title: "Terracotta-Rose Yarn-Dyed Striped Cotton Pyjama Set",
    category: "Loungewear Sets",
    price: 2290,
    mrpMarkup: 709,
    pillBadge: "SIDE POCKET",
    fabric: "100% Yarn-Dyed Woven Cotton • 140 GSM Crisp Lounge Weave",
    fabricShort: "Yarn-Dyed Woven Cotton",
    sleeveAndLength: "Full Cuffed Sleeves • Collared Shirt & 38.5 in Trouser",
    closureAndUtility: "Front Button Shirt • Drawstring Waist & Side Pockets",
    necklineAndClosure: "Piped Notched Lapel Shirt with Mother-of-Pearl Buttons",
    utilityPocket: "Shirt Chest Pocket & Dual Deep Trouser Side Pockets",
    printCraft: "Yarn-Dyed Terracotta-Rose & Warm Ivory Classic Stripe",
    description:
      "Classic quiet-luxury sleep tailoring in yarn-dyed terracotta-rose and warm ivory stripes, pairing a long-sleeve piped lapel shirt with relaxed straight trousers. Built with French interior seams for chafe-free overnight comfort.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 108,
    style: "Pyjama Lounge Set",
    fabricFacet: "Yarn-Dyed Woven Cotton",
    color: "Terracotta",
    features: ["Side Pockets", "Front Button Placket", "Adjustable Drawstring"],
  },
  "Gemini_Generated_Image_22zkj522zkj522zk (9).png": {
    skuPrefix: "LS",
    title: "Warm Ivory & Sage Buta Pintuck Midi Lounge Dress",
    category: "Loungewear Sets",
    price: 1590,
    mrpMarkup: 559,
    pillBadge: "100% COTTON",
    fabric: "100% Pure Cambric Cotton • 125 GSM Summer-Light Weave",
    fabricShort: "100% Pure Cambric Cotton",
    sleeveAndLength: "3/4 Crochet-Trim Sleeves • Below-Knee Midi Length (43 in)",
    closureAndUtility: "Buttoned Split Neckline • Concealed Side Pockets",
    necklineAndClosure: "Pintucked Bodice with 3-Button Split Henley Placket",
    utilityPocket: "Dual Concealed Side-Seam Utility Pockets",
    printCraft: "Sage-Olive Botanical Buta Block Print & Cotton Crochet Trim",
    description:
      "An airy below-knee summer lounge dress block-printed with serene sage-olive floral butas on warm ivory cambric cotton. Finished with fine vertical chest pintucks and cotton crochet cuff edging for breezy daytime-to-bedtime wear.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 94,
    style: "Short Lounge Dress",
    fabricFacet: "Cotton-Lace Weave",
    color: "Warm Ivory",
    features: ["Side Pockets", "Front Button Placket"],
  },
  "Gemini_Generated_Image_fptkgafptkgafptk.png": {
    skuPrefix: "CN",
    title: "Deep Indigo & Terracotta Blossom Notched-Yoke Nighty",
    category: "Cotton Nighties",
    price: 1850,
    mrpMarkup: 649,
    pillBadge: "100% COTTON",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Bordered Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Notched Embroidered Yoke • Deep Right-Side Pocket",
    necklineAndClosure: "Slit V-Notched Square Yoke with Cotton Voile Backing",
    utilityPocket: "Deep Concealed Right-Side Smartphone Pocket",
    printCraft: "Ajrakh-Inspired Indigo & Terracotta Floral Block Print",
    description:
      "Vibrant terracotta lotus blossoms set against a deep midnight-indigo combed cotton ground, anchored by coordinated rust-and-ivory yoke embroidery. Softly gathered beneath the bust for an effortless, non-restrictive sleep drape.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 176,
    style: "Long Maxi",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Indigo & Slate",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_jq8sjgjq8sjgjq8s.png": {
    skuPrefix: "CN",
    title: "Dusty Rose Self-Jacquard Resham-Yoke Cotton Nighty",
    category: "Cotton Nighties",
    price: 1890,
    mrpMarkup: 609,
    pillBadge: "100% COTTON",
    fabric: "100% Mulmul Jacquard Cotton • 135 GSM Textured Weave",
    fabricShort: "100% Mulmul Jacquard Cotton",
    sleeveAndLength: "3/4 Embroidered-Cuff Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Hand-Embroidered Yoke • Deep Right-Side Pocket",
    necklineAndClosure: "Notched Square Resham Yoke Lined in Soft Mul-Cotton",
    utilityPocket: "Deep Concealed Right-Side Pocket",
    printCraft: "Tonal Self-Jacquard Motif with Ivory & Rust Threadwork",
    description:
      "Our signature quiet-luxury blush silhouette woven with subtle tonal floral motifs and adorned with intricate ivory-and-terracotta resham embroidery at the yoke. Feather-soft against sensitive skin with zero metallic or scratchy threads.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 5.0,
    reviewCount: 210,
    style: "Long Maxi",
    fabricFacet: "Mulmul & Dobby Cotton",
    color: "Dusty Rose",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_jq8sjgjq8sjgjq8s (1).png": {
    skuPrefix: "FF",
    title: "Sage Meadow Crochet-Yoke Full-Open Button Nighty",
    category: "Full Open & Feeding",
    price: 1950,
    mrpMarkup: 649,
    pillBadge: "BUTTON PLACKET",
    fabric: "100% Pure Combed Cotton • 140 GSM Soft-Washed Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Lace-Trim Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Full Front Button Placket • Concealed Side Pocket",
    necklineAndClosure: "Crochet-Framed Pleated Yoke with Full Button Opening",
    utilityPocket: "Deep Concealed Right-Side Utility Pocket",
    printCraft: "Ochre Floral Bud Block Print on Soothing Sage Cotton",
    description:
      "Designed for effortless dressing and nursing convenience with a full-length front button placket framed in heirloom ivory crochet lace and soft chest pleats. Crafted in calming sage-green pure cotton dyed with gentle botanical pigments.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 152,
    style: "Full-Open Button",
    fabricFacet: "Cotton-Lace Weave",
    color: "Sage Olive",
    features: ["Front Button Placket", "Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_jq8sjgjq8sjgjq8s (2).png": {
    skuPrefix: "FF",
    title: "Warm Ivory & Rose Botanical Concealed-Zip Nursing Nighty",
    category: "Full Open & Feeding",
    price: 1890,
    mrpMarkup: 609,
    pillBadge: "FEEDING ZIP",
    fabric: "100% Pure Mulmul Cotton • 135 GSM Baby-Safe Weave",
    fabricShort: "100% Pure Mulmul Cotton",
    sleeveAndLength: "3/4 Lace-Edged Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Concealed Nursing Zipper • Deep Right-Side Pocket",
    necklineAndClosure: "Lace-Trimmed Pleated Bodice with Discreet Nursing Zip",
    utilityPocket: "Deep Concealed Right-Side Pocket",
    printCraft: "Delicate Rose-Pink Botanical Stem Block Print on Ivory",
    description:
      "Tailored alongside new mothers in double-softened warm ivory mulmul printed with rose-pink botanical stems and discreet nursing zipper access. Generous front pleats provide comfortable room from late pregnancy through postpartum rest.",
    careInstructions: NURSING_ZIP_CARE,
    rating: 4.9,
    reviewCount: 163,
    style: "Maternity / Feeding",
    fabricFacet: "Mulmul & Dobby Cotton",
    color: "Warm Ivory",
    features: ["Concealed Nursing Zip", "Side Pockets"],
  },
  "Gemini_Generated_Image_jq8sjgjq8sjgjq8s (3).png": {
    skuPrefix: "KN",
    title: "Rust-Terracotta Floral Block-Print Drawstring Kaftan",
    category: "Kaftan Nighties",
    price: 1850,
    mrpMarkup: 649,
    pillBadge: "SIDE POCKET",
    fabric: "100% Pure Combed Cotton • 135 GSM Fluid Cambric Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Breezy Kimono Sleeves • Ankle Kaftan Length (53.5 in)",
    closureAndUtility: "Adjustable Waist Drawstring • Dual Side Pockets",
    necklineAndClosure: "Embroidered V-Slit Neckline & Tasseled Waist Channel Tie",
    utilityPocket: "Concealed Side-Seam Pockets on Both Hips",
    printCraft: "Sun-Baked Terracotta & Cream Heritage Floral Block Print",
    description:
      "An effortless slip-on pure cotton kaftan drenched in warm terracotta florals, structured softly at the waist with an adjustable self-fabric drawstring. Side ankle vents and airy kimono sleeves keep every evening breeze circulating freely.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 141,
    style: "Kaftan",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Terracotta",
    features: ["Adjustable Drawstring", "Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_jq8sjgjq8sjgjq8s (4).png": {
    skuPrefix: "CN",
    title: "Mulberry Wine Gold-Resham Square-Yoke Cotton Nighty",
    category: "Cotton Nighties",
    price: 1990,
    mrpMarkup: 709,
    pillBadge: "100% COTTON",
    fabric: "100% Pure Combed Cotton • 145 GSM Rich Opaque Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Embroidered Sleeves • Full Maxi Length (54.5 in)",
    closureAndUtility: "Wide Resham Square Yoke • Deep Right-Side Pocket",
    necklineAndClosure: "Split-Neck Square Yoke Lined Internally with Soft Cotton",
    utilityPocket: "Deep Concealed Right-Side Utility Pocket",
    printCraft: "Warm Gold & Ivory Resham Threadwork (Zero Metallic Zari)",
    description:
      "Regal mulberry-wine pure combed cotton highlighted by an heirloom square yoke embroidered in soft antique-gold and ivory resham threads. Offers dignified, non-sheer full coverage ideal for festive stays and joint-family homes.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 158,
    style: "Long Maxi",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Wine & Cocoa",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_jq8sjgjq8sjgjq8s (5).png": {
    skuPrefix: "LS",
    title: "Mustard-Ochre & Rust Floral Vine Piped Pyjama Set",
    category: "Loungewear Sets",
    price: 2350,
    mrpMarkup: 749,
    pillBadge: "SIDE POCKET",
    fabric: "100% Pure Combed Cotton • 145 GSM Soft-Spun Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Full Piped Sleeves • Collared Shirt & 38.5 in Trouser",
    closureAndUtility: "Button-Down Lapel Shirt • Elastic Drawstring Waist",
    necklineAndClosure: "Contrast-Piped Notched Collar & Full Front Placket",
    utilityPocket: "Chest Pocket & Dual Deep Side-Seam Trouser Pockets",
    printCraft: "Ochre & Rust Botanical Vine Heritage Block Print",
    description:
      "Warm sunlit ochre cotton patterned with trailing rust-red florals across a classic long-sleeve lounge shirt and straight-leg pyjama trouser set. Tailored with generous hip and thigh ease so the fabric never pulls while resting.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 129,
    style: "Pyjama Lounge Set",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Mustard Ochre",
    features: ["Side Pockets", "Front Button Placket", "Adjustable Drawstring"],
  },
  "Gemini_Generated_Image_mj5lpemj5lpemj5l.png": {
    skuPrefix: "CN",
    title: "Warm Cream & Ochre Paisley Pintuck-Yoke Cotton Nighty",
    category: "Cotton Nighties",
    price: 1790,
    mrpMarkup: 609,
    pillBadge: "100% COTTON",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Bordered Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Pintucked Embroidered Yoke • Deep Right-Side Pocket",
    necklineAndClosure: "Notched V-Neckline with Fine Vertical Bodice Pintucks",
    utilityPocket: "Deep Concealed Right-Side Smartphone Pocket",
    printCraft: "Sanganeri Ochre-Madder Paisley Print & Yoke Threadwork",
    description:
      "Heirloom ochre and madder-terracotta paisleys printed across warm cream combed cotton, structured cleanly at the chest with twelve vertical pintucks. Releases into a breezy A-line maxi skirt that drapes gracefully without clinging.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 169,
    style: "Long Maxi",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Mustard Ochre",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_mj5lpemj5lpemj5l (1).png": {
    skuPrefix: "CN",
    title: "Dusty Terracotta-Rose Ivory-Resham Pintuck Nighty",
    category: "Cotton Nighties",
    price: 1850,
    mrpMarkup: 649,
    pillBadge: "SIDE POCKET",
    fabric: "100% Mulmul Combed Cotton • 135 GSM Washed Weave",
    fabricShort: "100% Mulmul Cotton",
    sleeveAndLength: "3/4 Cuffed Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Split Embroidered Neckline • Concealed Side Pocket",
    necklineAndClosure: "Ivory Floral Resham Split Neckline & Bodice Pintucks",
    utilityPocket: "Deep Concealed Right-Side Pocket",
    printCraft: "Hand-Guided Ivory Botanical Threadwork on Dusty Rose",
    description:
      "Soft terracotta-blush pure mulmul cotton elevated with delicate ivory floral embroidery flanking a relaxed split neckline and crisp bodice pintucks. Lightweight, breathable, and pre-washed for cloud-like softness from night one.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 115,
    style: "Long Maxi",
    fabricFacet: "Mulmul & Dobby Cotton",
    color: "Dusty Rose",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_mj5lpemj5lpemj5l (2).png": {
    skuPrefix: "LS",
    title: "Deep Indigo & Marigold Block-Print Cotton Pyjama Set",
    category: "Loungewear Sets",
    price: 2190,
    mrpMarkup: 709,
    pillBadge: "100% COTTON",
    fabric: "100% Pure Combed Cotton • 140 GSM Cool-Touch Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Short Piped Sleeves • Collared Shirt & 38 in Trouser",
    closureAndUtility: "Button-Front Shirt • Elastic Drawstring & Pockets",
    necklineAndClosure: "Cream-Piped Notched Collar with Front Button Placket",
    utilityPocket: "Two Deep Side-Seam Pyjama Pockets",
    printCraft: "Indigo Ground Block-Printed with Marigold-Ochre Florals",
    description:
      "Crisp short-sleeve notched-collar cotton lounge shirt and straight pyjama trousers printed in high-contrast marigold florals over deep indigo. Edged in warm cream piping with a soft flat-front drawstring waist.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 143,
    style: "Pyjama Lounge Set",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Indigo & Slate",
    features: ["Side Pockets", "Front Button Placket", "Adjustable Drawstring"],
  },
  "Gemini_Generated_Image_mj5lpemj5lpemj5l (4).png": {
    skuPrefix: "FF",
    title: "Sage Olive Dobby-Cotton Concealed-Zip Nursing Nighty",
    category: "Full Open & Feeding",
    price: 2090,
    mrpMarkup: 709,
    pillBadge: "FEEDING ZIP",
    fabric: "100% Textured Dobby Cotton • 135 GSM Breathable Weave",
    fabricShort: "100% Textured Dobby Cotton",
    sleeveAndLength: "3/4 Lace-Cuff Sleeves • Full Maxi Length (54.5 in)",
    closureAndUtility: "Dual Concealed Nursing Zips • Deep Side Pocket",
    necklineAndClosure: "Embroidered V-Yoke with Twin Invisible Vertical Zips",
    utilityPocket: "Deep Concealed Right-Side Utility Pocket",
    printCraft: "Woven Self-Dobby Texture with Ivory Botanical Embroidery",
    description:
      "Soothing sage-olive dobby-woven pure cotton tailored with twin invisible nursing zippers hidden neatly alongside chest pleats and cream crochet trim. Designed with extra empire-line ease for maternity comfort and long-term post-nursing wear.",
    careInstructions: NURSING_ZIP_CARE,
    rating: 5.0,
    reviewCount: 192,
    style: "Maternity / Feeding",
    fabricFacet: "Mulmul & Dobby Cotton",
    color: "Sage Olive",
    features: ["Concealed Nursing Zip", "Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_mj5lpemj5lpemj5l (5).png": {
    skuPrefix: "GB",
    title: "Petal-Rose Scalloped Lace Bridal Gown & Robe Gift Box",
    category: "Gift Boxes",
    price: 2890,
    mrpMarkup: 809,
    pillBadge: "GIFT EDITION",
    fabric: "Luxe Matte Satin & Cotton Lining • 125 GSM Bridal Weave",
    fabricShort: "Luxe Satin & Scalloped Lace",
    sleeveAndLength: "3/4 Lace-Trim Robe • Full-Length Gown & Robe (55 in)",
    closureAndUtility: "Belted Lace Wrap Robe • Keepsake Linen Gift Box",
    necklineAndClosure: "Lace V-Neck Slip Gown + Detachable Sash Belted Robe",
    utilityPocket: "Concealed Right-Side Seam Pocket on Outer Robe",
    printCraft: "Wide Scalloped Ivory Floral Lace & Gold-Foiled Gift Box",
    description:
      "Presented in our signature ribbon-tied linen trousseau gift box, pairing a full-length petal-rose slip nightgown with a floor-sweeping scalloped ivory lace robe. Complete with a botanical garment care card for bridal and milestone gifting.",
    careInstructions: DELICATE_LACE_CARE,
    rating: 5.0,
    reviewCount: 84,
    style: "Bridal Robe Set",
    fabricFacet: "Luxe Satin & Chantilly Lace",
    color: "Dusty Rose",
    features: ["Embroidered Yoke", "Adjustable Drawstring", "Side Pockets"],
  },
  "Gemini_Generated_Image_mj5lpemj5lpemj5l (6).png": {
    skuPrefix: "CN",
    title: "Mustard-Ochre Blossom Ivory-Embroidered Cotton Nighty",
    category: "Cotton Nighties",
    price: 1750,
    mrpMarkup: 599,
    pillBadge: "100% COTTON",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Ivory Embroidered Square Yoke • Right-Side Pocket",
    necklineAndClosure: "Slit-Neck Square Yoke with Soft Cotton Backing",
    utilityPocket: "Deep Concealed Right-Side Smartphone Pocket",
    printCraft: "Warm Mustard-Ochre Floral Block Print & Ivory Resham",
    description:
      "Radiant mustard-ochre floral block-printed cotton crowned with a crisp ivory hand-embroidered square yoke and gentle chest gathers. Azo-free natural-toned dyes ensure skin-safe comfort through warm nights and sunlit mornings.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 121,
    style: "Long Maxi",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Mustard Ochre",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_mj5lpemj5lpemj5l (7).png": {
    skuPrefix: "LS",
    title: "Crisp Ivory & Madder-Vine Embroidered Midi Lounge Dress",
    category: "Loungewear Sets",
    price: 1550,
    mrpMarkup: 549,
    pillBadge: "SIDE POCKET",
    fabric: "100% Pure Cambric Cotton • 125 GSM Feather-Light Weave",
    fabricShort: "100% Pure Cambric Cotton",
    sleeveAndLength: "3/4 Sleeves • Knee-Grazing Midi Length (42 in)",
    closureAndUtility: "Embroidered Slit Placket • Dual Side-Seam Pockets",
    necklineAndClosure: "Embroidered Split V-Placket Neckline",
    utilityPocket: "Two Concealed Side-Seam Pockets",
    printCraft: "Madder-Red Trailing Floral Vines on Warm Ivory Cotton",
    description:
      "Tailored to skim comfortably below the knee in crisp 125 GSM cambric cotton printed with delicate madder-red floral vines. Ideal for warm summer nights and relaxed daytime lounging around the home.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.7,
    reviewCount: 68,
    style: "Short Lounge Dress",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Warm Ivory",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_mj5lpemj5lpemj5l (8).png": {
    skuPrefix: "KN",
    title: "Aubergine & Marigold Tassel-Drawstring Cotton Kaftan",
    category: "Kaftan Nighties",
    price: 1950,
    mrpMarkup: 649,
    pillBadge: "KAFTAN DRAPE",
    fabric: "100% Pure Combed Cotton • 135 GSM Fluid Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Kimono Drape Sleeves • Full Ankle Length (53.5 in)",
    closureAndUtility: "Tasseled Waist Drawstring • Concealed Side Pockets",
    necklineAndClosure: "Embroidered Slit V-Neck & Channelled Waist Drawstring",
    utilityPocket: "Dual Concealed Side-Seam Pockets",
    printCraft: "Rich Aubergine Ground with Marigold Block-Print Borders",
    description:
      "Deep aubergine-wine cotton patterned with vibrant marigold florals and contrast border framing from shoulder to hem. Adjust the tasseled waist tie for a gently defined silhouette or wear loose for maximum airflow.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 117,
    style: "Kaftan",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Wine & Cocoa",
    features: ["Adjustable Drawstring", "Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_mj5lpemj5lpemj5l (9).png": {
    skuPrefix: "LS",
    title: "Terracotta Meadow Piped Collared Cotton Pyjama Set",
    category: "Loungewear Sets",
    price: 2250,
    mrpMarkup: 749,
    pillBadge: "100% COTTON",
    fabric: "100% Pure Combed Cotton • 145 GSM Soft-Spun Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Piped Sleeves • Collared Shirt & 38 in Trouser",
    closureAndUtility: "Front Button Placket • Drawstring Waist & Pockets",
    necklineAndClosure: "Notched Lapel Collar Framed in Warm Cream Piping",
    utilityPocket: "Dual Deep Trouser Side Pockets",
    printCraft: "Earthy Terracotta Meadow Blossom Block Print",
    description:
      "Our bestselling terracotta floral two-piece cotton night suit featuring a cream-piped notched lapel shirt and straight-fit ankle trousers. Crafted with pre-washed pure cotton and a soft non-pinch waistband for deep, restful sleep.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 164,
    style: "Pyjama Lounge Set",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Terracotta",
    features: ["Side Pockets", "Front Button Placket", "Adjustable Drawstring"],
  },
  "Gemini_Generated_Image_n004lgn004lgn004.png": {
    skuPrefix: "CN",
    title: "Classic Indigo & Ivory Crochet-Trim Yoke Cotton Nighty",
    category: "Cotton Nighties",
    price: 1850,
    mrpMarkup: 649,
    pillBadge: "100% COTTON",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Crochet-Edged Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Crochet-Trimmed Embroidered Yoke • Side Pocket",
    necklineAndClosure: "Notched Square Yoke Framed in Cream Cotton Crochet",
    utilityPocket: "Deep Concealed Right-Side Smartphone Pocket",
    printCraft: "Indigo & Warm Ivory Floral Block Print with Threadwork",
    description:
      "Timeless indigo and warm-ivory botanical block prints paired with an intricately embroidered chest yoke edged in 100% cotton crochet lace. Softly gathered for generous maxi movement and breathable all-night comfort.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 188,
    style: "Long Maxi",
    fabricFacet: "Cotton-Lace Weave",
    color: "Indigo & Slate",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_n004lgn004lgn004 (1).png": {
    skuPrefix: "KN",
    title: "Honey-Ochre Lotus Lace-Trimmed Drawstring Cotton Kaftan",
    category: "Kaftan Nighties",
    price: 1990,
    mrpMarkup: 659,
    pillBadge: "KAFTAN DRAPE",
    fabric: "100% Pure Combed Cotton • 135 GSM Airy Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Lace-Edged Kimono Sleeves • Ankle Kaftan Length (53.5 in)",
    closureAndUtility: "Tasseled Waist Drawstring • Concealed Side Pockets",
    necklineAndClosure: "Embroidered Slit Neckline & Adjustable Waist Tie",
    utilityPocket: "Dual Side-Seam Utility Pockets",
    printCraft: "Sunlit Honey-Ochre Lotus Print & Ivory Crochet Lace",
    description:
      "Luminous honey-ochre lotus florals printed on weightless combed cotton and trimmed with delicate ivory crochet lace along the fluid kimono sleeves. Cinches effortlessly at the waist for sunlit morning tea and evening rest.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 92,
    style: "Kaftan",
    fabricFacet: "Cotton-Lace Weave",
    color: "Mustard Ochre",
    features: ["Adjustable Drawstring", "Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_n004lgn004lgn004 (2).png": {
    skuPrefix: "LS",
    title: "Dusty Lavender Botanical Piped Cotton Pyjama Set",
    category: "Loungewear Sets",
    price: 2250,
    mrpMarkup: 699,
    pillBadge: "SIDE POCKET",
    fabric: "100% Pure Combed Cotton • 140 GSM Peached Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Short Piped Sleeves • Collared Shirt & 38 in Trouser",
    closureAndUtility: "Front Button Shirt • Drawstring Waist & Pockets",
    necklineAndClosure: "Classic Notched Lounge Collar with Cream Piping",
    utilityPocket: "Two Deep Side-Seam Pyjama Pockets",
    printCraft: "Muted Lavender-Mauve Botanical Block Print",
    description:
      "Calming dusty-lavender botanical sprigs printed on ultra-smooth peached combed cotton across a relaxed collared shirt and straight pyjama trouser set. Tailored with breathable ease and contrast cream piping.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 105,
    style: "Pyjama Lounge Set",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Dusty Rose",
    features: ["Side Pockets", "Front Button Placket", "Adjustable Drawstring"],
  },
  "Gemini_Generated_Image_n004lgn004lgn004 (3).png": {
    skuPrefix: "CN",
    title: "Warm Ivory Mulmul Terracotta-Embroidered Pintuck Nighty",
    category: "Cotton Nighties",
    price: 1890,
    mrpMarkup: 659,
    pillBadge: "100% COTTON",
    fabric: "100% Double-Washed Mulmul Cotton • 135 GSM Opaque Weave",
    fabricShort: "100% Mulmul Cotton",
    sleeveAndLength: "3/4 Embroidered-Cuff Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Terracotta Resham Yoke & Pintucks • Side Pocket",
    necklineAndClosure: "Round Split Placket Flanked by Floral Resham & Pintucks",
    utilityPocket: "Deep Concealed Right-Side Pocket",
    printCraft: "Artisan Terracotta Floral Threadwork on Unbleached Ivory",
    description:
      "Quiet gallery luxury in unbleached warm ivory mulmul cotton, richly accented with terracotta-madder floral embroidery across the chest panels and sleeve cuffs. Double-washed for a non-sheer, cloud-soft drape.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 5.0,
    reviewCount: 174,
    style: "Long Maxi",
    fabricFacet: "Mulmul & Dobby Cotton",
    color: "Warm Ivory",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_n004lgn004lgn004 (4).png": {
    skuPrefix: "LS",
    title: "Warm Cream & Terracotta Vine Slit-Neck Midi Lounge Dress",
    category: "Loungewear Sets",
    price: 1590,
    mrpMarkup: 559,
    pillBadge: "100% COTTON",
    fabric: "100% Pure Cambric Cotton • 125 GSM Summer Weave",
    fabricShort: "100% Pure Cambric Cotton",
    sleeveAndLength: "3/4 Sleeves • Below-Knee Midi Length (42.5 in)",
    closureAndUtility: "Embroidered Slit Neckline • Dual Side Pockets",
    necklineAndClosure: "Tonal Embroidered V-Slit Lounge Neckline",
    utilityPocket: "Dual Concealed Side-Seam Pockets",
    printCraft: "Warm Terracotta Botanical Block Print on Cream Cotton",
    description:
      "Light-filled warm cream cotton scattered with terracotta floral vines in an easy knee-grazing lounge silhouette. Offers unrestricted movement and cool breathability from morning chores to afternoon reading.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.7,
    reviewCount: 73,
    style: "Short Lounge Dress",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Warm Ivory",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_n004lgn004lgn004 (5).png": {
    skuPrefix: "CN",
    title: "Blush-Rose & Rust Floral Curved-Yoke Cotton Nighty",
    category: "Cotton Nighties",
    price: 1690,
    mrpMarkup: 609,
    pillBadge: "SIDE POCKET",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Curved Embroidered Yoke • Deep Right-Side Pocket",
    necklineAndClosure: "Curved Floral-Embroidered Yoke with Soft Gathers",
    utilityPocket: "Deep Concealed Right-Side Smartphone Pocket",
    printCraft: "Rust-Terracotta Floral Print on Soft Blush-Rose Cotton",
    description:
      "Gentle blush-rose pure combed cotton printed with rust blossoms and gathered softly beneath a curved floral-embroidered yoke. Pre-shrunk and colourfast for effortless daily machine washing.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 138,
    style: "Long Maxi",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Dusty Rose",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_pk6l6qpk6l6qpk6l.png": {
    skuPrefix: "SR",
    title: "Champagne-Blush Chantilly-Lace Belted Bridal Robe Set",
    category: "Satin & Robe Sets",
    price: 2790,
    mrpMarkup: 809,
    pillBadge: "BRIDAL ROBE",
    fabric: "Luxe Matte Satin with Cotton Bodice Lining • 125 GSM Weave",
    fabricShort: "Luxe Satin & Chantilly Lace",
    sleeveAndLength: "3/4 Scalloped-Lace Sleeves • Full Maxi Length (54.5 in)",
    closureAndUtility: "Belted Lace-Edged Robe • Side Seam Pocket",
    necklineAndClosure: "Lace-Trimmed V-Neck Slip Gown + Tie-Belt Wrap Robe",
    utilityPocket: "Discreet Right-Side Pocket on Outer Wrap Robe",
    printCraft: "Heirloom Ivory Chantilly-Style Scalloped Lace Borders",
    description:
      "Low-lustre champagne-blush matte satin paired with wide ivory floral lace borders across a full-length slip nightgown and matching belted robe. Lined internally with soft cotton at the bust for cool, non-static comfort.",
    careInstructions: DELICATE_LACE_CARE,
    rating: 5.0,
    reviewCount: 114,
    style: "Bridal Robe Set",
    fabricFacet: "Luxe Satin & Chantilly Lace",
    color: "Dusty Rose",
    features: ["Embroidered Yoke", "Adjustable Drawstring", "Side Pockets"],
  },
  "Gemini_Generated_Image_pk6l6qpk6l6qpk6l (1).png": {
    skuPrefix: "CN",
    title: "Midnight Indigo & Cream-Vine Slit-Yoke Cotton Nighty",
    category: "Cotton Nighties",
    price: 1750,
    mrpMarkup: 599,
    pillBadge: "100% COTTON",
    fabric: "100% Pure Combed Cotton • 140 GSM Pre-Shrunk Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Contrast Embroidered Slit Yoke • Right-Side Pocket",
    necklineAndClosure: "Slit-Neck Square Yoke with Cotton Backing Lining",
    utilityPocket: "Deep Concealed Right-Side Utility Pocket",
    printCraft: "Cream Trailing Floral Vines on Deep Indigo Cotton",
    description:
      "Deep midnight-indigo pure cotton patterned with luminous cream floral vines and anchored by a contrast embroidered slit-neck yoke. High colourfastness botanical dyes retain their depth wash after wash.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 132,
    style: "Long Maxi",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Indigo & Slate",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_pk6l6qpk6l6qpk6l (2).png": {
    skuPrefix: "LS",
    title: "Sandstone-Beige Terracotta-Embroidered Midi Lounge Dress",
    category: "Loungewear Sets",
    price: 1650,
    mrpMarkup: 549,
    pillBadge: "100% COTTON",
    fabric: "100% Slub-Linen Finish Cotton • 135 GSM Textured Weave",
    fabricShort: "100% Textured Slub Cotton",
    sleeveAndLength: "3/4 Embroidered-Cuff Sleeves • Midi Lounge Length (43 in)",
    closureAndUtility: "Terracotta Resham Yoke • Dual Side-Seam Pockets",
    necklineAndClosure: "Slit V-Neck Yoke with Terracotta Floral Embroidery",
    utilityPocket: "Two Concealed Side-Seam Utility Pockets",
    printCraft: "Artisan Terracotta Resham Threadwork on Sandstone Cotton",
    description:
      "Earthy sandstone-beige textured pure cotton adorned with rich terracotta floral threadwork across the slit-neck yoke and three-quarter cuffs. Effortlessly polished for daytime hosting, balcony reading, and cool summer sleep.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 89,
    style: "Short Lounge Dress",
    fabricFacet: "Mulmul & Dobby Cotton",
    color: "Warm Ivory",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "Gemini_Generated_Image_pk6l6qpk6l6qpk6l (4).png": {
    skuPrefix: "FF",
    title: "Dusty Mauve Tailored-Pleat Dual-Zip Nursing Nighty",
    category: "Full Open & Feeding",
    price: 1990,
    mrpMarkup: 659,
    pillBadge: "FEEDING ZIP",
    fabric: "100% Mulmul Combed Cotton • 135 GSM Pre-Washed Weave",
    fabricShort: "100% Mulmul Cotton",
    sleeveAndLength: "3/4 Lace-Trim Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Concealed Vertical Nursing Zips • Side Pocket",
    necklineAndClosure: "Tonal Lace Yoke with Twin 10-in Invisible Nursing Zips",
    utilityPocket: "Deep Concealed Right-Side Pocket",
    printCraft: "Solid Garment-Dyed Dusty Mauve with Tonal Crochet Lace",
    description:
      "Minimalist solid dusty-mauve pure cotton tailored with crisp front maternity pleats, tonal crochet lace edging, and twin invisible nursing zippers. Discreet enough to remain a favourite sleepwear staple long after nursing ends.",
    careInstructions: NURSING_ZIP_CARE,
    rating: 4.9,
    reviewCount: 156,
    style: "Maternity / Feeding",
    fabricFacet: "Cotton-Lace Weave",
    color: "Dusty Rose",
    features: ["Concealed Nursing Zip", "Side Pockets"],
  },
  "Gemini_Generated_Image_pk6l6qpk6l6qpk6l (5).png": {
    skuPrefix: "LS",
    title: "Sage Olive Sunflower Block-Print Collared Pyjama Set",
    category: "Loungewear Sets",
    price: 2290,
    mrpMarkup: 709,
    pillBadge: "SIDE POCKET",
    fabric: "100% Pure Combed Cotton • 145 GSM Soft-Spun Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Short Piped Sleeves • Collared Shirt & 38 in Trouser",
    closureAndUtility: "Notched Button Shirt • Drawstring Waist & Pockets",
    necklineAndClosure: "Cream-Piped Notched Lapel Collar & Button Placket",
    utilityPocket: "Shirt Chest Pocket & Dual Deep Trouser Side Pockets",
    printCraft: "Sage-Olive Ground Block-Printed with Ivory Sunflowers",
    description:
      "Serene sage-olive pure cotton block-printed with ivory botanical blooms across a short-sleeve notched-collar shirt and straight lounge pyjamas. Graded specifically for relaxed Indian hip and thigh comfort.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 171,
    style: "Pyjama Lounge Set",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Sage Olive",
    features: ["Side Pockets", "Front Button Placket", "Adjustable Drawstring"],
  },
  "Gemini_Generated_Image_pk6l6qpk6l6qpk6l (6).png": {
    skuPrefix: "KN",
    title: "Cinnamon-Rust Ivory-Floral Crochet Drawstring Kaftan",
    category: "Kaftan Nighties",
    price: 1950,
    mrpMarkup: 649,
    pillBadge: "KAFTAN DRAPE",
    fabric: "100% Pure Combed Cotton • 135 GSM Airy Cambric Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Crochet-Edged Kimono Sleeves • Ankle Length (53.5 in)",
    closureAndUtility: "Adjustable Waist Drawstring • Dual Side Pockets",
    necklineAndClosure: "Slit V-Neckline with Internal Waist Drawstring Channel",
    utilityPocket: "Concealed Side-Seam Pockets on Both Hips",
    printCraft: "Ivory Botanical Print on Cinnamon-Rust with Crochet Trim",
    description:
      "Warm cinnamon-rust cotton scattered with crisp ivory florals, edged in cotton crochet lace along the kimono sleeves, and gathered gently at the waist. Delivers airy volume without ever feeling heavy or bulky.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 109,
    style: "Kaftan",
    fabricFacet: "Cotton-Lace Weave",
    color: "Terracotta",
    features: ["Adjustable Drawstring", "Side Pockets"],
  },
  "Gemini_Generated_Image_pk6l6qpk6l6qpk6l (7).png": {
    skuPrefix: "FF",
    title: "Cocoa-Espresso Golden-Buti Full-Open Wooden-Button Nighty",
    category: "Full Open & Feeding",
    price: 1890,
    mrpMarkup: 659,
    pillBadge: "BUTTON PLACKET",
    fabric: "100% Pure Combed Cotton • 145 GSM Opaque Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Bordered Sleeves • Full Maxi Length (54.5 in)",
    closureAndUtility: "Top-to-Hem Wooden Button Placket • Dual Pockets",
    necklineAndClosure: "Round Split Collar with Full-Length Wooden Buttons",
    utilityPocket: "Dual Concealed Front-Hip Seam Pockets",
    printCraft: "Golden-Beige Floral Buti Block Print on Cocoa Cotton",
    description:
      "Deep cocoa-espresso combed cotton dotted with golden-beige floral butis and fastened top-to-hem with smooth carved wooden buttons. Combines effortless step-free dressing with stain-forgiving dark-ground elegance.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 137,
    style: "Full-Open Button",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Wine & Cocoa",
    features: ["Front Button Placket", "Side Pockets"],
  },
  "Gemini_Generated_Image_pk6l6qpk6l6qpk6l (8).png": {
    skuPrefix: "GB",
    title: "Royal Champagne Lace Robe & Slip Trousseau Gift Box",
    category: "Gift Boxes",
    price: 2990,
    mrpMarkup: 859,
    pillBadge: "GIFT EDITION",
    fabric: "Luxe Matte Satin & Sheer Embroidered Tulle Lace • 120 GSM",
    fabricShort: "Luxe Satin & Embroidered Lace",
    sleeveAndLength: "Full Lace-Cuff Robe • Floor-Length Gown & Robe (55.5 in)",
    closureAndUtility: "Belted Embroidered Robe • Gold-Foiled Keepsake Box",
    necklineAndClosure: "Satin V-Slip Nightgown + Floor-Length Lace Wrap Robe",
    utilityPocket: "Keepsake Ribboned Linen Box & Wardrobe Care Card",
    printCraft: "Tonal Botanical Lace Embroidery & Trousseau Packaging",
    description:
      "Our flagship bridal gift box pairing a lustrous champagne-blush satin maxi slip with a gossamer floor-length robe trimmed in tonal floral embroidery. Hand-packed in a gold-foiled linen keepsake trunk ready for wedding and festive gifting.",
    careInstructions: DELICATE_LACE_CARE,
    rating: 5.0,
    reviewCount: 64,
    style: "Bridal Robe Set",
    fabricFacet: "Luxe Satin & Chantilly Lace",
    color: "Warm Ivory",
    features: ["Embroidered Yoke", "Adjustable Drawstring"],
  },
  // --- NEW ARRIVAL BATCH (look-41.png .. look-65.png) ---
  "look-41.png": {
    skuPrefix: "NW",
    title: "Dusty-Rose Ivory Blossom Collared Pyjama Lounge Set",
    category: "Loungewear Sets",
    price: 2150,
    mrpMarkup: 649,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Short Sleeves • Full-Length Relaxed Pyjama (39 in)",
    closureAndUtility: "Notched Piped Collar • Elasticated Drawstring Waist & Pockets",
    necklineAndClosure: "Ivory-Piped Resort Collar with Mother-of-Pearl Buttons",
    utilityPocket: "Chest Patch Pocket & Two Deep Trouser Side Pockets",
    printCraft: "Ivory Botanical Floral Block Print on Dusty Rose",
    description:
      "Tailored in soft 140 GSM combed cotton printed with airy ivory blossoms on a dusty-rose ground and finished with crisp ivory piping. Offers effortless resort-collar polish from slow mornings to restful nights.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 42,
    style: "Pyjama Lounge Set",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Dusty Rose",
    features: ["Front Button Placket", "Side Pockets", "Adjustable Drawstring"],
  },
  "look-42.png": {
    skuPrefix: "NW",
    title: "Warm-Ivory Terracotta-Embroidered Concealed-Zip Nighty",
    category: "Full Open & Feeding",
    price: 1890,
    mrpMarkup: 609,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 145 GSM Opaque Mul-Lined Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Short Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Twin 10-Inch Concealed Nursing Zips • Side Pocket",
    necklineAndClosure: "Notched Square Yoke with Hidden Vertical Feeding Zippers",
    utilityPocket: "Deep Concealed Right-Side Utility Pocket",
    printCraft: "Terracotta & Sage Hand-Embroidered Botanical Yoke",
    description:
      "Warm ivory combed cotton adorned with terracotta floral yoke embroidery and twin concealed vertical nursing zippers backed by a soft mulmul guard. Designed for breathable maternity and post-partum ease without compromising quiet-luxury grace.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 5.0,
    reviewCount: 58,
    style: "Maternity / Feeding",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Warm Ivory",
    features: ["Concealed Nursing Zip", "Embroidered Yoke", "Side Pockets"],
  },
  "look-43.png": {
    skuPrefix: "NW",
    title: "Sage-Olive Botanical Tasseled Drawstring Kaftan",
    category: "Kaftan Nighties",
    price: 2290,
    mrpMarkup: 709,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 135 GSM Mulmul-Soft Weave",
    fabricShort: "135 GSM Combed Cotton",
    sleeveAndLength: "Flowing Kimono Sleeves • Full Maxi Length (53.5 in)",
    closureAndUtility: "Tasseled Tie Neckline • Internal Waist Drawstring & Pockets",
    necklineAndClosure: "Embroidered Slit Neckline with Hand-Twisted Sage Tassels",
    utilityPocket: "Concealed Side-Seam Pockets on Both Hips",
    printCraft: "Cream Botanical Blossom Block Print on Sage Olive",
    description:
      "Earthy sage-olive cotton scattered with cream botanical blooms, finished with hand-twisted tassels at the neckline and an adjustable cinch waist. Drapes effortlessly in humid Indian summers with airy kimono-sleeve movement.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 49,
    style: "Kaftan",
    fabricFacet: "Mulmul & Dobby Cotton",
    color: "Sage Olive",
    features: ["Adjustable Drawstring", "Embroidered Yoke", "Side Pockets"],
  },
  "look-44.png": {
    skuPrefix: "NW",
    title: "Royal Mulberry Satin & Gold Chantilly Lace Robe Set",
    category: "Satin & Robe Sets",
    price: 2850,
    mrpMarkup: 849,
    pillBadge: "NEW ARRIVAL",
    fabric: "Luxe Mulberry-Finish Satin & Chantilly Lace • 125 GSM",
    fabricShort: "Luxe Satin & Chantilly Lace",
    sleeveAndLength: "Lace-Cuff Long Robe • Floor-Length Slip & Robe (55 in)",
    closureAndUtility: "Adjustable Slip Straps • Belted Lace-Trimmed Robe",
    necklineAndClosure: "Scalloped Lace V-Neck Slip + Belted Wrap Robe",
    utilityPocket: "Concealed Side-Seam Robe Pocket & Satin Tie Sash",
    printCraft: "Champagne-Gold Chantilly Lace Borders on Deep Mulberry",
    description:
      "Lustrous deep mulberry-wine satin paired with an ankle-length bias slip and belted wrap robe framed in antique-gold Chantilly lace. Brings heirloom bridal poise with a cool, fluid drape against the skin.",
    careInstructions: DELICATE_LACE_CARE,
    rating: 5.0,
    reviewCount: 47,
    style: "Bridal Robe Set",
    fabricFacet: "Luxe Satin & Chantilly Lace",
    color: "Wine & Cocoa",
    features: ["Adjustable Drawstring", "Embroidered Yoke"],
  },
  "look-45.png": {
    skuPrefix: "NW",
    title: "Mustard-Ochre Floral Crochet-Yoke Short Lounge Dress",
    category: "Loungewear Sets",
    price: 1650,
    mrpMarkup: 549,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Short Sleeves • Knee-Length Lounge Silhouette (39 in)",
    closureAndUtility: "Crochet Lace Yoke • Front Button Placket & Side Pocket",
    necklineAndClosure: "Notched Collar with Ivory Crochet Trim & 4-Button Placket",
    utilityPocket: "Deep Right-Side Utility Pocket",
    printCraft: "Cream Daisy & Vine Print on Warm Mustard Ochre",
    description:
      "Sunlit mustard-ochre cotton printed with delicate cream florals and framed by an ivory crochet-lace yoke. Tailored to a breezy knee length for effortless daytime lounging and warm-weather sleep.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 39,
    style: "Short Lounge Dress",
    fabricFacet: "Cotton-Lace Weave",
    color: "Mustard Ochre",
    features: ["Front Button Placket", "Side Pockets"],
  },
  "look-46.png": {
    skuPrefix: "NW",
    title: "Blush-Terracotta Ivory-Embroidered Full-Open Nighty",
    category: "Full Open & Feeding",
    price: 2190,
    mrpMarkup: 659,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 145 GSM Slub-Textured Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Embroidered-Cuff Sleeves • Full Maxi Length (54.5 in)",
    closureAndUtility: "Top-to-Hem Front Button Placket • Dual Side Pockets",
    necklineAndClosure: "Split Round Neckline with Full-Length Button Placket",
    utilityPocket: "Dual Concealed Side-Seam Pockets",
    printCraft: "Ivory Floral Vine Embroidery Along Placket & Cuffs",
    description:
      "Soft blush-terracotta cotton traced from collar to hem with delicate ivory floral embroidery and matching cuff detailing. Opens completely down the front for effortless dressing, maternity comfort, and post-surgery ease.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 61,
    style: "Full-Open Button",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Dusty Rose",
    features: ["Front Button Placket", "Embroidered Yoke", "Side Pockets"],
  },
  "look-47.png": {
    skuPrefix: "NW",
    title: "Cocoa-Cream Yarn-Dyed Gingham Long-Sleeve Pyjama Set",
    category: "Loungewear Sets",
    price: 2390,
    mrpMarkup: 709,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Yarn-Dyed Woven Cotton • 145 GSM Soft-Brushed",
    fabricShort: "Yarn-Dyed Woven Cotton",
    sleeveAndLength: "Full Sleeves • Full-Length Relaxed Trouser (39.5 in)",
    closureAndUtility: "Notched Resort Collar • Drawstring Waist & Trouser Pockets",
    necklineAndClosure: "Ivory-Piped Lapel Collar with Full Button Front",
    utilityPocket: "Chest Patch Pocket & Two Deep Side Pockets",
    printCraft: "Yarn-Dyed Cocoa & Warm Cream Heritage Gingham Check",
    description:
      "Woven from yarn-dyed cocoa and cream cotton threads rather than surface-printed, giving this two-piece pyjama set lasting depth and softness. Full sleeves and a relaxed drawstring trouser make it ideal for air-conditioned rooms and winter evenings.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 54,
    style: "Pyjama Lounge Set",
    fabricFacet: "Yarn-Dyed Woven Cotton",
    color: "Wine & Cocoa",
    features: ["Front Button Placket", "Side Pockets", "Adjustable Drawstring"],
  },
  "look-48.png": {
    skuPrefix: "NW",
    title: "Warm-Ivory Golden-Lotus Embroidered Square-Neck Nighty",
    category: "Cotton Nighties",
    price: 1790,
    mrpMarkup: 599,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Short Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Embroidered Square Yoke • Deep Right-Side Pocket",
    necklineAndClosure: "Square Neckline with Gathered Bust & Embroidered Trim",
    utilityPocket: "Deep Concealed Right-Side Utility Pocket",
    printCraft: "Ochre-Gold Heritage Lotus Block Print on Warm Ivory",
    description:
      "Luminous warm ivory cotton block-printed with vertical ochre-gold lotus stems and framed by an embroidered square yoke. Soft bust gathers release into an airy A-line drape built for all-night breathability.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 45,
    style: "Long Maxi",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Warm Ivory",
    features: ["Embroidered Yoke", "Side Pockets"],
  },
  "look-49.png": {
    skuPrefix: "NW",
    title: "Cinnamon-Cocoa Paisley Crochet-Border Kaftan",
    category: "Kaftan Nighties",
    price: 2350,
    mrpMarkup: 699,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton with Crochet Trim • 140 GSM",
    fabricShort: "Cotton-Lace Weave",
    sleeveAndLength: "Crochet-Edged Kimono Sleeves • Ankle Length (53.5 in)",
    closureAndUtility: "Slit Neckline • Waist Drawstring & Dual Side Pockets",
    necklineAndClosure: "V-Slit Neckline with Internal Waist Drawstring Channel",
    utilityPocket: "Concealed Side-Seam Pockets on Both Hips",
    printCraft: "Ivory Paisley Block Print on Cinnamon-Cocoa with Crochet Lace",
    description:
      "Rich cinnamon-cocoa cotton printed in classic ivory paisleys and edged along the kimono sleeves, sides, and hem with scalloped cream crochet lace. Offers generous airflow with an adjustable waist tie for customized drape.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 52,
    style: "Kaftan",
    fabricFacet: "Cotton-Lace Weave",
    color: "Wine & Cocoa",
    features: ["Adjustable Drawstring", "Side Pockets"],
  },
  "look-50.png": {
    skuPrefix: "NW",
    title: "Terracotta-Rust Floral Vine Embroidered Maxi Nighty",
    category: "Cotton Nighties",
    price: 1850,
    mrpMarkup: 599,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Bordered Sleeves • Full Maxi Length (54.5 in)",
    closureAndUtility: "Embroidered Notched Yoke • Deep Side-Seam Pockets",
    necklineAndClosure: "Notched V-Yoke with Tonal Floral Embroidery",
    utilityPocket: "Dual Concealed Side-Seam Utility Pockets",
    printCraft: "Cream Botanical Vine Block Print on Terracotta Rust",
    description:
      "Signature Juliet terracotta-rust combed cotton scattered with cream floral vines and accented by an intricately embroidered notched yoke. Pre-shrunk for a true, relaxed Indian maxi fit with deep pockets on both sides.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 67,
    style: "Long Maxi",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Terracotta",
    features: ["Embroidered Yoke", "Side Pockets"],
  },
  "look-51.png": {
    skuPrefix: "NW",
    title: "Mustard-Indigo Botanical Vine Collared Pyjama Set",
    category: "Loungewear Sets",
    price: 2190,
    mrpMarkup: 659,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Short Sleeves • Full-Length Relaxed Pyjama (39 in)",
    closureAndUtility: "Ivory-Piped Resort Collar • Elasticated Drawstring Waist",
    necklineAndClosure: "Notched Piped Collar with Button-Down Shirt Front",
    utilityPocket: "Chest Patch Pocket & Two Deep Trouser Pockets",
    printCraft: "Indigo & Cream Wildflower Vine Print on Mustard Ochre",
    description:
      "Vibrant mustard-ochre cotton woven with deep indigo leaves and cream blossoms, trimmed in crisp ivory piping along the collar, pocket, and cuffs. Pairs structured lounge elegance with cool, breathable sleep comfort.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 44,
    style: "Pyjama Lounge Set",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Mustard Ochre",
    features: ["Front Button Placket", "Side Pockets", "Adjustable Drawstring"],
  },
  "look-52.png": {
    skuPrefix: "NW",
    title: "Misty-Slate Botanical Crochet-Edged Kaftan Nighty",
    category: "Kaftan Nighties",
    price: 2250,
    mrpMarkup: 699,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton with Crochet Lace • 135 GSM",
    fabricShort: "Cotton-Lace Weave",
    sleeveAndLength: "Lace-Trimmed Kimono Sleeves • Ankle Length (53.5 in)",
    closureAndUtility: "Tasseled Drawstring Waist • Dual Side Pockets",
    necklineAndClosure: "Notched V-Neckline with Tasseled Waist Cinch",
    utilityPocket: "Concealed Side-Seam Pockets on Both Hips",
    printCraft: "Cream Botanical Blossom Print on Misty Slate-Sage",
    description:
      "Soothing misty-slate cotton blooming with cream florals and bordered in fine ivory crochet lace along the sleeves and side slits. The tasseled drawstring gathers softly at the waist for an unrestrictive, cooling silhouette.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 51,
    style: "Kaftan",
    fabricFacet: "Cotton-Lace Weave",
    color: "Indigo & Slate",
    features: ["Adjustable Drawstring", "Side Pockets"],
  },
  "look-53.png": {
    skuPrefix: "NW",
    title: "Oatmeal Woven-Check Embroidered Feeding Maxi Nighty",
    category: "Full Open & Feeding",
    price: 2050,
    mrpMarkup: 649,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Yarn-Dyed Woven Cotton • 140 GSM Soft-Washed",
    fabricShort: "Yarn-Dyed Woven Cotton",
    sleeveAndLength: "3/4 Embroidered-Cuff Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Twin Concealed Nursing Zips • Pintuck Pleats & Pocket",
    necklineAndClosure: "Notched Embroidered Yoke with Hidden Vertical Zippers",
    utilityPocket: "Deep Concealed Right-Side Utility Pocket",
    printCraft: "Oatmeal Micro-Check Weave with Terracotta Floral Embroidery",
    description:
      "Textured oatmeal yarn-dyed micro-check cotton paired with terracotta floral yoke embroidery and fine vertical pintucks. Twin invisible nursing zippers sit discreetly beneath the pleats for effortless feeding comfort.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 5.0,
    reviewCount: 63,
    style: "Maternity / Feeding",
    fabricFacet: "Yarn-Dyed Woven Cotton",
    color: "Warm Ivory",
    features: ["Concealed Nursing Zip", "Embroidered Yoke", "Side Pockets"],
  },
  "look-54.png": {
    skuPrefix: "NW",
    title: "Dusty-Rose Meadow Crochet-Collar Short Lounge Dress",
    category: "Loungewear Sets",
    price: 1590,
    mrpMarkup: 549,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Lace-Edged Short Sleeves • Knee-Length Dress (39 in)",
    closureAndUtility: "Crochet Collar & Button Placket • Deep Side Pocket",
    necklineAndClosure: "Crochet-Trimmed Split Neckline with Front Buttons",
    utilityPocket: "Deep Right-Side Utility Pocket",
    printCraft: "Dusty Rose & Ochre Wildflower Print on Warm Cream",
    description:
      "Warm cream cotton scattered with dusty-rose and ochre wildflowers, finished with delicate ivory crochet edging at the collar and short sleeves. Lightweight and modest for breezy summer afternoons and restful sleep.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 41,
    style: "Short Lounge Dress",
    fabricFacet: "Cotton-Lace Weave",
    color: "Dusty Rose",
    features: ["Front Button Placket", "Side Pockets"],
  },
  "look-55.png": {
    skuPrefix: "NW",
    title: "Espresso-Ajrakh Medallion Heritage Cotton Maxi Nighty",
    category: "Cotton Nighties",
    price: 1950,
    mrpMarkup: 649,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 145 GSM Opaque Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Bordered Sleeves • Full Maxi Length (54.5 in)",
    closureAndUtility: "Notched Ajrakh Yoke • Deep Right-Side Pocket",
    necklineAndClosure: "Split Keyhole Neckline with Geometric Border Placket",
    utilityPocket: "Deep Concealed Right-Side Utility Pocket",
    printCraft: "Deep Espresso, Terracotta & Cream Ajrakh Medallion Block Print",
    description:
      "Inspired by traditional Ajrakh geometric medallions in espresso, terracotta, and warm cream on opaque 145 GSM combed cotton. Features a clean keyhole neckline, 3/4 sleeves, and deep pocket utility for everyday wear.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 73,
    style: "Long Maxi",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Wine & Cocoa",
    features: ["Side Pockets", "Embroidered Yoke"],
  },
  "look-56.png": {
    skuPrefix: "NW",
    title: "Peach-Terracotta Sage-Vine Bordered Cotton Kaftan",
    category: "Kaftan Nighties",
    price: 2290,
    mrpMarkup: 699,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 135 GSM Mulmul-Soft Weave",
    fabricShort: "135 GSM Combed Cotton",
    sleeveAndLength: "Bordered Kimono Sleeves • Ankle Length (53.5 in)",
    closureAndUtility: "Tasseled Waist Drawstring • Concealed Side Pockets",
    necklineAndClosure: "Embroidered V-Slit Neckline with Cream Tassel Tie",
    utilityPocket: "Concealed Side-Seam Pockets on Both Hips",
    printCraft: "Terracotta Blossom & Sage Leaf Print on Soft Peach",
    description:
      "Soft peach-cream cotton blooming with terracotta florals and sage foliage, framed by hand-printed border stripes along the kimono sleeves and sides. Cinches gently with a tasseled drawstring for an effortless, cooling fit.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 46,
    style: "Kaftan",
    fabricFacet: "Mulmul & Dobby Cotton",
    color: "Terracotta",
    features: ["Adjustable Drawstring", "Embroidered Yoke", "Side Pockets"],
  },
  "look-57.png": {
    skuPrefix: "NW",
    title: "Terracotta-Cream Yarn-Dyed Stripe Long-Sleeve Pyjama Set",
    category: "Loungewear Sets",
    price: 2450,
    mrpMarkup: 749,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Yarn-Dyed Woven Cotton • 145 GSM Soft-Brushed",
    fabricShort: "Yarn-Dyed Woven Cotton",
    sleeveAndLength: "Full Sleeves • Full-Length Relaxed Trouser (39.5 in)",
    closureAndUtility: "Notched Piped Collar • Elasticated Drawstring Waist",
    necklineAndClosure: "Cream-Piped Resort Collar with Button-Down Top",
    utilityPocket: "Chest Patch Pocket & Two Deep Trouser Pockets",
    printCraft: "Yarn-Dyed Terracotta, Cinnamon & Cream Vertical Stripe",
    description:
      "Rich terracotta and cream vertical stripes woven directly into soft-brushed 145 GSM cotton for enduring colour depth. Tailored with cream piping, full sleeves, and deep trouser pockets for elevated year-round lounging.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 55,
    style: "Pyjama Lounge Set",
    fabricFacet: "Yarn-Dyed Woven Cotton",
    color: "Terracotta",
    features: ["Front Button Placket", "Side Pockets", "Adjustable Drawstring"],
  },
  "look-58.png": {
    skuPrefix: "NW",
    title: "Champagne-Blush Satin & Ivory Chantilly Lace Robe Set",
    category: "Satin & Robe Sets",
    price: 2890,
    mrpMarkup: 849,
    pillBadge: "NEW ARRIVAL",
    fabric: "Luxe Matte Satin & Ivory Chantilly Lace • 125 GSM",
    fabricShort: "Luxe Satin & Chantilly Lace",
    sleeveAndLength: "Lace-Cuff Long Robe • Floor-Length Slip & Robe (55 in)",
    closureAndUtility: "Adjustable Slip Straps • Belted Satin Wrap Robe",
    necklineAndClosure: "Lace-Trimmed V-Neck Slip + Belted Wrap Robe",
    utilityPocket: "Concealed Side-Seam Robe Pocket & Satin Sash",
    printCraft: "Ivory Floral Chantilly Lace Trim on Champagne Blush",
    description:
      "Luminous champagne-blush matte satin pairing a bias-cut floor-length slip with a matching belted robe edged in ivory Chantilly lace. Designed for bridal trousseaus, anniversary gifting, and serene evening luxury.",
    careInstructions: DELICATE_LACE_CARE,
    rating: 5.0,
    reviewCount: 62,
    style: "Bridal Robe Set",
    fabricFacet: "Luxe Satin & Chantilly Lace",
    color: "Dusty Rose",
    features: ["Adjustable Drawstring", "Embroidered Yoke"],
  },
  "look-59.png": {
    skuPrefix: "NW",
    title: "Warm-Ivory Terracotta-Lotus Short Cotton Lounge Dress",
    category: "Loungewear Sets",
    price: 1690,
    mrpMarkup: 559,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Short Bordered Sleeves • Knee-Length Dress (39 in)",
    closureAndUtility: "Notched Button Placket • Deep Right-Side Pocket",
    necklineAndClosure: "Bordered Split Collar with 4-Button Placket",
    utilityPocket: "Deep Concealed Right-Side Utility Pocket",
    printCraft: "Terracotta & Ochre Lotus Vine Print on Warm Ivory",
    description:
      "Crisp warm-ivory combed cotton printed with terracotta lotus blooms and accented with a bordered split placket. Cut to an easy knee length that keeps you cool through warm Indian nights.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 48,
    style: "Short Lounge Dress",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Warm Ivory",
    features: ["Front Button Placket", "Side Pockets"],
  },
  "look-60.png": {
    skuPrefix: "NW",
    title: "Deep-Wine Paisley Pintuck-Embroidered Cotton Maxi Nighty",
    category: "Cotton Nighties",
    price: 1990,
    mrpMarkup: 659,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 145 GSM Opaque Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Bordered Sleeves • Full Maxi Length (54.5 in)",
    closureAndUtility: "Embroidered Pintuck Yoke • Deep Side Pockets",
    necklineAndClosure: "Notched Round Neckline with Floral Yoke Embroidery",
    utilityPocket: "Dual Concealed Side-Seam Utility Pockets",
    printCraft: "Ochre & Ivory Paisley Block Print on Deep Wine",
    description:
      "Deep wine-cocoa combed cotton richly printed in ochre and ivory paisleys, detailed with vertical pintucks and delicate floral embroidery at the neckline. Opaque 145 GSM weave delivers graceful drape and lasting comfort.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 71,
    style: "Long Maxi",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Wine & Cocoa",
    features: ["Embroidered Yoke", "Side Pockets"],
  },
  "look-61.png": {
    skuPrefix: "NW",
    title: "Midnight-Indigo Satin & Gold Lace Short Robe Set",
    category: "Satin & Robe Sets",
    price: 2590,
    mrpMarkup: 799,
    pillBadge: "NEW ARRIVAL",
    fabric: "Luxe Mulberry-Finish Satin & Chantilly Lace • 125 GSM",
    fabricShort: "Luxe Satin & Chantilly Lace",
    sleeveAndLength: "3/4 Lace-Cuff Robe • Knee-Length Slip & Robe (39 in)",
    closureAndUtility: "Adjustable Slip Straps • Belted Satin Wrap Robe",
    necklineAndClosure: "Scalloped Lace V-Neck Slip + Belted Short Robe",
    utilityPocket: "Concealed Side-Seam Robe Pocket & Satin Sash",
    printCraft: "Champagne-Gold Chantilly Lace on Midnight Indigo Satin",
    description:
      "Deep midnight-indigo satin paired in a flattering knee-length slip and belted wrap robe trimmed with antique-champagne Chantilly lace. Effortlessly chic for warm evenings, travel packing, and bridal gifting.",
    careInstructions: DELICATE_LACE_CARE,
    rating: 4.9,
    reviewCount: 53,
    style: "Bridal Robe Set",
    fabricFacet: "Luxe Satin & Chantilly Lace",
    color: "Indigo & Slate",
    features: ["Adjustable Drawstring", "Embroidered Yoke"],
  },
  "look-62.png": {
    skuPrefix: "NW",
    title: "Mustard-Ochre Charcoal-Floral Bordered Cotton Kaftan",
    category: "Kaftan Nighties",
    price: 2290,
    mrpMarkup: 699,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "Bordered Kimono Sleeves • Ankle Length (53.5 in)",
    closureAndUtility: "Tasseled Waist Drawstring • Dual Side Pockets",
    necklineAndClosure: "Embroidered Slit Neckline with Tasseled Waist Tie",
    utilityPocket: "Concealed Side-Seam Pockets on Both Hips",
    printCraft: "Charcoal & Cream Botanical Block Print on Mustard Ochre",
    description:
      "Warm mustard-ochre cotton printed with charcoal-outlined cream florals and finished with heritage border bands along the sleeves and hem. Designed with a soft waist drawstring for a relaxed yet flattering drape.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 44,
    style: "Kaftan",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Mustard Ochre",
    features: ["Adjustable Drawstring", "Side Pockets"],
  },
  "look-63.png": {
    skuPrefix: "NW",
    title: "Dusty-Rose Cream Yarn-Dyed Stripe Long-Sleeve Pyjama Set",
    category: "Loungewear Sets",
    price: 2390,
    mrpMarkup: 709,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Yarn-Dyed Woven Cotton • 145 GSM Soft-Brushed",
    fabricShort: "Yarn-Dyed Woven Cotton",
    sleeveAndLength: "Full Sleeves • Full-Length Relaxed Trouser (39.5 in)",
    closureAndUtility: "Ivory-Piped Resort Collar • Drawstring Waist & Pockets",
    necklineAndClosure: "Notched Lapel Collar with Full Button Front",
    utilityPocket: "Chest Patch Pocket & Two Deep Side Pockets",
    printCraft: "Yarn-Dyed Dusty Rose & Warm Cream Heritage Stripe",
    description:
      "Soft dusty-rose and cream vertical stripes woven into 145 GSM brushed cotton and tailored with crisp ivory piping. Offers breathable full-sleeve coverage with a relaxed drawstring trouser for effortless comfort.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 49,
    style: "Pyjama Lounge Set",
    fabricFacet: "Yarn-Dyed Woven Cotton",
    color: "Dusty Rose",
    features: ["Front Button Placket", "Side Pockets", "Adjustable Drawstring"],
  },
  "look-64.png": {
    skuPrefix: "NW",
    title: "Forest-Sage Cream-Lotus Crochet-Placket Lounge Dress",
    category: "Loungewear Sets",
    price: 1750,
    mrpMarkup: 579,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "Cotton-Lace Weave",
    sleeveAndLength: "Short Sleeves • Knee-Length Lounge Silhouette (39 in)",
    closureAndUtility: "Crochet-Edged Placket • Deep Right-Side Pocket",
    necklineAndClosure: "V-Slit Neckline with Cream Crochet Lace & Buttons",
    utilityPocket: "Deep Concealed Right-Side Utility Pocket",
    printCraft: "Cream Lotus & Vine Block Print on Forest Sage Green",
    description:
      "Deep forest-sage combed cotton scattered with cream lotus blossoms and accented with delicate crochet lace along the split button placket. Light, breathable, and easy to wear from morning tea through sleep.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 56,
    style: "Short Lounge Dress",
    fabricFacet: "Cotton-Lace Weave",
    color: "Sage Olive",
    features: ["Front Button Placket", "Side Pockets"],
  },
  "look-65.png": {
    skuPrefix: "NW",
    title: "Warm-Ivory Sanganeri-Buti Full-Open Cotton Maxi Nighty",
    category: "Full Open & Feeding",
    price: 1890,
    mrpMarkup: 609,
    pillBadge: "NEW ARRIVAL",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Bordered Sleeves • Full Maxi Length (54.5 in)",
    closureAndUtility: "Top-to-Hem Front Button Placket • Dual Side Pockets",
    necklineAndClosure: "Split Round Neckline with Full-Length Button Placket",
    utilityPocket: "Dual Concealed Side-Seam Utility Pockets",
    printCraft: "Terracotta Sanganeri Floral Buti Block Print on Warm Ivory",
    description:
      "Classic warm-ivory combed cotton stamped with terracotta Sanganeri floral butis and tailored with a full-length front button placket. Combines breathable 140 GSM softness with step-free dressing and nursing convenience.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.9,
    reviewCount: 60,
    style: "Full-Open Button",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Warm Ivory",
    features: ["Front Button Placket", "Side Pockets"],
  },
};

/**
 * Fallback deterministic builder if a user ever drops a 41st+ new image file
 * into `public/images/collection/` before adding an explicit entry in `IMAGE_PRODUCT_META`.
 */
function buildFallbackMetaForNewFile(
  filename: string,
  index: number
): ProductSeedMeta {
  const cleanStem = filename
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim();
  const displayNum = String(index + 1).padStart(2, "0");
  const priceSteps = [1650, 1790, 1890, 1990, 2190, 2390, 2590, 2790];
  const price = priceSteps[index % priceSteps.length];

  return {
    skuPrefix: "CN",
    title: /^Gemini_Generated_Image/i.test(cleanStem)
      ? `Juliet Heritage Pure Cotton Edition No. ${displayNum}`
      : `${cleanStem} Pure Cotton Edition`,
    category: "Cotton Nighties",
    price,
    mrpMarkup: 609,
    pillBadge: "100% COTTON",
    fabric: "100% Pure Combed Cotton • 140 GSM Breathable Weave",
    fabricShort: "100% Pure Combed Cotton",
    sleeveAndLength: "3/4 Sleeves • Full Maxi Length (54 in)",
    closureAndUtility: "Notched Embroidered Yoke • Deep Right-Side Pocket",
    necklineAndClosure: "Notched Embroidered Yoke Lined with Soft Mul-Cotton",
    utilityPocket: "Deep Concealed Right-Side Utility Pocket",
    printCraft: "Azo-Free Heritage Botanical Block Print",
    description:
      "Crafted in breathable 140 GSM pre-shrunk combed cotton with soft interior French seams and relaxed Indian sleep proportions. Dyed with skin-safe botanical pigments that stay cool and soften gracefully wash after wash.",
    careInstructions: STANDARD_COTTON_CARE,
    rating: 4.8,
    reviewCount: 54 + ((index * 11) % 90),
    style: "Long Maxi",
    fabricFacet: "100% Pure Combed Cotton",
    color: "Terracotta",
    features: ["Side Pockets", "Embroidered Yoke"],
  };
}

/**
 * Converts a naturally sorted list of unique filenames from `public/images/collection/`
 * into strictly validated 1-to-1 `Product` objects (`JRC-001` .. `JRC-040+`).
 */
export function buildProductsFromUniqueFilenames(
  filenames: string[],
  baseImageDir: string = "/images/collection"
): Product[] {
  const sortedUniqueFiles = naturalSortFilenames(Array.from(new Set(filenames)));

  const products: Product[] = sortedUniqueFiles.map((filename, index) => {
    const num = index + 1;
    const id = `JRC-${String(num).padStart(3, "0")}`;
    const meta =
      IMAGE_PRODUCT_META[filename] ?? buildFallbackMetaForNewFile(filename, index);

    const sku = `JRC-${meta.skuPrefix}-${100 + num}`;
    const price = Math.min(3000, Math.max(1500, meta.price));
    const clampedMarkup = Math.min(900, Math.max(500, meta.mrpMarkup));
    const mrp = price + clampedMarkup;
    const discountPercent = Math.round(((mrp - price) / mrp) * 100);
    const image = `${baseImageDir}/${filename}`;

    // Deterministic per-size stock counts (including realistic 2-3 unit low-stock sizes)
    const sizeStock: Record<SizeOption, number> = {
      S: 6 + (num % 4),
      M: 10 + (num % 5),
      L: 12 + (num % 4),
      XL: 8 + (num % 4),
      "2XL": num % 3 === 0 ? 3 : 5 + (num % 3),
      "3XL": num % 2 === 0 ? 2 : 3,
    };

    return {
      id,
      sku,
      title: meta.title,
      category: meta.category,
      price,
      mrp,
      discountPercent,
      formattedPrice: formatINR(price),
      formattedMrp: formatINR(mrp),
      image,
      pillBadge: meta.pillBadge,
      fabric: meta.fabric,
      fabricShort: meta.fabricShort,
      sleeveAndLength: meta.sleeveAndLength,
      closureAndUtility: meta.closureAndUtility,
      necklineAndClosure: meta.necklineAndClosure,
      utilityPocket: meta.utilityPocket,
      printCraft: meta.printCraft,
      description: meta.description,
      sizes: [...ALL_SIZES],
      sizeStock,
      careInstructions: [...meta.careInstructions],
      rating: meta.rating,
      reviewCount: meta.reviewCount,
      style: meta.style,
      fabricFacet: meta.fabricFacet,
      color: meta.color,
      colorHex: COLOR_HEX_MAP[meta.color],
      features: [...meta.features],
      featuredOrder: num,
      releaseOrder: sortedUniqueFiles.length + 1 - num,
    };
  });

  assertUniqueProducts(products);
  return products;
}

/**
 * Compile-time / runtime Set guard ensuring NO two products ever share an image path, ID, or SKU,
 * and every required field & ₹1,500–₹3,000 price constraint is satisfied.
 */
export function assertUniqueProducts(products: Product[]): void {
  const seenImages = new Set<string>();
  const seenIds = new Set<string>();
  const seenSkus = new Set<string>();

  for (const p of products) {
    if (seenImages.has(p.image)) {
      throw new Error(
        `[Duplicate Product Image Guard] Image "${p.image}" is assigned to more than one product (${p.id}).`
      );
    }
    seenImages.add(p.image);

    if (seenIds.has(p.id)) {
      throw new Error(`[Duplicate Product ID Guard] Duplicate ID "${p.id}".`);
    }
    seenIds.add(p.id);

    if (seenSkus.has(p.sku)) {
      throw new Error(`[Duplicate Product SKU Guard] Duplicate SKU "${p.sku}".`);
    }
    seenSkus.add(p.sku);

    if (p.price < 1500 || p.price > 3000) {
      throw new Error(
        `[Product Price Guard] ${p.id} price ₹${p.price} must be within ₹1,500–₹3,000.`
      );
    }

    if (
      !p.title.trim() ||
      !p.fabric.trim() ||
      !p.sleeveAndLength.trim() ||
      !p.closureAndUtility.trim() ||
      !p.description.trim() ||
      p.careInstructions.length === 0
    ) {
      throw new Error(
        `[Product Completeness Guard] ${p.id} has missing required specification fields.`
      );
    }
  }
}

export const KNOWN_UNIQUE_COLLECTION_FILES: string[] = naturalSortFilenames(
  Object.keys(IMAGE_PRODUCT_META)
);

export const PRODUCTS: Product[] = buildProductsFromUniqueFilenames(
  KNOWN_UNIQUE_COLLECTION_FILES
);

export interface CategoryCarouselItem {
  id: StoreCategory;
  label: string;
  subtitle: string;
  thumbnail: string;
}

/**
 * Builds the top category visual carousel where every category thumbnail
 * pulls a distinct representative product image from its own category.
 */
export function buildCategoryCarousel(
  products: Product[] = PRODUCTS
): CategoryCarouselItem[] {
  const usedThumbs = new Set<string>();
  const pickThumb = (cat?: ProductCategory): string => {
    const pool = cat ? products.filter((p) => p.category === cat) : products;
    const distinct = pool.find((p) => !usedThumbs.has(p.image)) ?? pool[0] ?? products[0];
    if (distinct) usedThumbs.add(distinct.image);
    return distinct ? distinct.image : "/images/hero-clean.png";
  };

  return [
    {
      id: "All Nightwear",
      label: "All Nightwear",
      subtitle: `Complete ${products.length}-Piece Edit`,
      thumbnail: "/images/hero-clean.png",
    },
    {
      id: "Cotton Nighties",
      label: "Cotton Nighties",
      subtitle: "Maxi & Hand-Crafted Yokes",
      thumbnail: pickThumb("Cotton Nighties"),
    },
    {
      id: "Kaftan Nighties",
      label: "Kaftan Nighties",
      subtitle: "Airy & Waist Drawstring",
      thumbnail: pickThumb("Kaftan Nighties"),
    },
    {
      id: "Full Open & Feeding",
      label: "Full Open & Feeding",
      subtitle: "Buttons & Concealed Zips",
      thumbnail: pickThumb("Full Open & Feeding"),
    },
    {
      id: "Loungewear Sets",
      label: "Loungewear Sets",
      subtitle: "Pyjama Sets & Midi Lounge",
      thumbnail: pickThumb("Loungewear Sets"),
    },
    {
      id: "Satin & Robe Sets",
      label: "Satin & Robe Sets",
      subtitle: "Chantilly Lace & Belted Robes",
      thumbnail: pickThumb("Satin & Robe Sets"),
    },
    {
      id: "Gift Boxes",
      label: "Gift Boxes",
      subtitle: "Bridal & Trousseau Trunks",
      thumbnail: pickThumb("Gift Boxes"),
    },
  ];
}

export interface BuyingGuideFaq {
  id: string;
  categoryTag: string;
  question: string;
  answer: string;
}

export const BUYING_GUIDE_FAQS: BuyingGuideFaq[] = [
  {
    id: "cotton-weaves-gsm",
    categoryTag: "Fabric & GSM Guide",
    question:
      "What is the difference between our 140 GSM Combed Cotton, 135 GSM Mulmul, and Dobby weaves?",
    answer:
      "Our 140–145 GSM Pure Combed Cotton offers crisp structure, high opacity, and durable daily washability. Our 135 GSM Mulmul and Dobby-woven cottons provide an even lighter, cloud-soft hand-feel ideal for maternity wear and peak Indian summers, while our cotton-lined Luxe Satin & Chantilly Lace sets bring breathable bridal glamour.",
  },
  {
    id: "sizing-s-to-3xl",
    categoryTag: "Sizing S – 3XL",
    question: "How do I choose my size from S to 3XL for a relaxed sleep fit?",
    answer:
      "Every Juliet Royal silhouette is graded specifically for Indian body proportions with 3–4 inches of built-in breathing ease across the bust and hip. Select your usual Indian kurti bust size (S: 36–37\", M: 38–40\", L: 41–43\", XL: 44–46\", 2XL: 47–49\", 3XL: 50–52\"). All pure cotton weaves are pre-shrunk prior to tailoring.",
  },
  {
    id: "maternity-zip-care",
    categoryTag: "Maternity & Nursing",
    question:
      "How do Concealed Vertical Nursing Zips work, and how should I wash them?",
    answer:
      "Our feeding-friendly styles feature twin 10-inch vertical YKK invisible zippers hidden neatly beneath front yoke pleats and backed internally by a soft mulmul guard so zipper teeth never touch skin. Always close both zippers completely before machine washing on a gentle cold cycle.",
  },
  {
    id: "bundle-and-gifting",
    categoryTag: "Offers & Trousseau",
    question: "How do the 'Buy 2, Save 10%' bundle offer and Gift Boxes work?",
    answer:
      "Add any 2 or more styles across the collection to your Shopping Bag and an extra 10% bundle discount is applied automatically, along with complimentary pan-India shipping on orders above ₹1,999. Gift Box editions arrive ready-to-present in gold-foiled linen keepsake boxes.",
  },
];
