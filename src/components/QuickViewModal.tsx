"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  Sparkles,
  Star,
  X,
  ZoomIn,
} from "lucide-react";
import {
  ALL_SIZES,
  SIZE_CHART_ROWS,
  SizeOption,
  formatINR,
} from "@/data/products";
import { useShop } from "@/context/ShopContext";
import CatalogImage from "@/components/CatalogImage";
import DeliveryPromiseWidget from "@/components/commerce/DeliveryPromiseWidget";

export default function QuickViewModal() {
  const {
    quickViewProduct,
    quickViewInitialSize,
    closeQuickView,
    addToBag,
    toggleWishlist,
    isWishlisted,
  } = useShop();

  const [selectedSize, setSelectedSize] = useState<SizeOption>("M");
  const [quantity, setQuantity] = useState<number>(1);
  const [showSizeChart, setShowSizeChart] = useState<boolean>(false);
  const [isZooming, setIsZooming] = useState<boolean>(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({
    x: 50,
    y: 25,
  });

  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (quickViewProduct) {
      const nextSize =
        quickViewInitialSize &&
        quickViewProduct.sizes.includes(quickViewInitialSize)
          ? quickViewInitialSize
          : quickViewProduct.sizes[1] ?? quickViewProduct.sizes[0] ?? "M";
      setSelectedSize(nextSize);
      setQuantity(1);
      setShowSizeChart(false);
      setIsZooming(false);
    }
  }, [quickViewProduct, quickViewInitialSize]);

  useEffect(() => {
    if (!quickViewProduct) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQuickView();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [quickViewProduct, closeQuickView]);

  const handleMouseMoveZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(
      100,
      Math.max(0, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const y = Math.min(
      100,
      Math.max(0, ((e.clientY - rect.top) / rect.height) * 100)
    );
    setZoomOrigin({ x, y });
  };

  const activeSizeRow =
    SIZE_CHART_ROWS.find((r) => r.size === selectedSize) ?? SIZE_CHART_ROWS[1];

  const wishlisted = quickViewProduct
    ? isWishlisted(quickViewProduct.id)
    : false;

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quickview-product-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={closeQuickView}
            className="fixed inset-0 bg-[#1C1816]/48 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Spacious 2-Column Modal Dialog */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 24, scale: 0.97 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.98 }
            }
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-h-[92svh] w-full max-w-4xl overflow-y-auto rounded-[24px] border border-[#E6DFD5] bg-[#F8F7F2] p-4 sm:p-7 shadow-[0_28px_80px_rgba(28,24,22,0.24)]"
          >
            {/* Top-Right Controls: Wishlist + Close */}
            <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(quickViewProduct.id)}
                aria-pressed={wishlisted}
                aria-label={
                  wishlisted ? "Remove from wishlist" : "Add to wishlist"
                }
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DFD5] bg-white/95 text-[#1C1816] shadow-sm transition-colors hover:border-[#8C4A3B]"
              >
                <Heart
                  className={`h-4 w-4 ${
                    wishlisted
                      ? "fill-[#8C4A3B] text-[#8C4A3B]"
                      : "text-[#1C1816]"
                  }`}
                  strokeWidth={1.6}
                />
              </button>

              <button
                type="button"
                onClick={closeQuickView}
                aria-label="Close product detail view"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DFD5] bg-white/95 text-[#1C1816] shadow-sm transition-colors hover:border-[#8C4A3B] hover:text-[#8C4A3B]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12 md:gap-8">
              {/* Left Column: Large 3:4 Product Image with Interactive Zoom-on-Hover */}
              <div className="md:col-span-5 md:sticky md:top-0">
                <div className="rounded-[20px] border border-[#E6DFD5] bg-white p-2.5 shadow-[0_20px_50px_rgba(28,24,22,0.08)]">
                  <div
                    onMouseEnter={() => setIsZooming(true)}
                    onMouseLeave={() => setIsZooming(false)}
                    onMouseMove={handleMouseMoveZoom}
                    className="relative aspect-[3/4] w-full cursor-zoom-in overflow-hidden rounded-[14px] bg-[#E6DFD5]"
                  >
                    <CatalogImage
                      primarySrc={quickViewProduct.image}
                      alt={quickViewProduct.title}
                      fill
                      sizes="(max-width: 768px) 92vw, 390px"
                      style={{
                        transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                        transform: isZooming ? "scale(1.68)" : "scale(1)",
                      }}
                      className="object-cover object-top transition-transform duration-200 ease-out"
                    />

                    <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#F8F7F2]/92 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.15em] text-[#1C1816] backdrop-blur-sm">
                      {quickViewProduct.pillBadge}
                    </span>

                    <span
                      className={`pointer-events-none absolute bottom-3 right-3 hidden sm:inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10.5px] font-medium text-[#6E635C] shadow-sm backdrop-blur-sm transition-opacity duration-200 ${
                        isZooming ? "opacity-0" : "opacity-100"
                      }`}
                    >
                      <ZoomIn className="h-3 w-3 text-[#8C4A3B]" strokeWidth={1.6} />
                      Hover to Zoom
                    </span>
                  </div>
                </div>

                {/* ID, SKU & Colourway Summary Bar */}
                <div className="mt-3 flex items-center justify-between rounded-xl border border-[#E6DFD5] bg-[#F3EFE7]/80 px-3.5 py-2.5 text-xs">
                  <span className="flex items-center gap-2 font-medium text-[#1C1816]">
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-[#1C1816]/15"
                      style={{ backgroundColor: quickViewProduct.colorHex }}
                    />
                    <span>{quickViewProduct.color}</span>
                  </span>
                  <span className="font-mono text-[11px] tracking-[0.06em] text-[#6E635C]">
                    {quickViewProduct.id} &bull; {quickViewProduct.sku}
                  </span>
                </div>
              </div>

              {/* Right Column: Full Specs, Size Selector, Size Chart & Wash Care */}
              <div className="flex flex-col justify-between pt-1 md:col-span-7 md:pr-2">
                <div>
                  {/* SKU & Category Badge */}
                  <div className="flex flex-wrap items-center gap-2 pr-20">
                    <span className="rounded-full border border-[#8C4A3B]/30 bg-[#F3EFE7] px-3 py-0.5 text-[10.5px] font-medium uppercase tracking-[0.15em] text-[#8C4A3B]">
                      {quickViewProduct.category}
                    </span>
                    <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#6E635C]">
                      SKU: {quickViewProduct.sku}
                    </span>
                  </div>

                  {/* Full Serif Product Title (never truncated) */}
                  <h2
                    id="quickview-product-title"
                    className="mt-2 pr-14 font-cormorant text-2xl sm:text-[30px] font-medium leading-[1.12] text-[#1C1816]"
                  >
                    {quickViewProduct.title}
                  </h2>

                  {/* Rating & Verified Reviews */}
                  <div className="mt-2.5 flex items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 font-medium text-[#1C1816] border border-[#E6DFD5]">
                      <Star className="h-3.5 w-3.5 fill-[#8C4A3B] text-[#8C4A3B]" />
                      {quickViewProduct.rating.toFixed(1)}
                    </span>
                    <span className="text-[#6E635C]">
                      Based on {quickViewProduct.reviewCount} verified customer
                      reviews
                    </span>
                  </div>

                  {/* Selling Price + Strikethrough MRP + % OFF */}
                  <div className="mt-3.5 flex flex-wrap items-baseline gap-2.5">
                    <span className="font-sans text-2xl font-semibold text-[#1C1816]">
                      ₹{quickViewProduct.price.toLocaleString("en-IN")}
                    </span>
                    <span className="font-sans text-sm text-[#6E635C] line-through">
                      MRP ₹{quickViewProduct.mrp.toLocaleString("en-IN")}
                    </span>
                    <span className="rounded-full bg-[#8C4A3B]/12 px-2.5 py-0.5 text-xs font-medium text-[#8C4A3B]">
                      {quickViewProduct.discountPercent}% OFF
                    </span>
                    <span className="text-xs text-[#6E635C]">
                      Inclusive of all taxes
                    </span>
                  </div>

                  {/* Bundle Savings Banner */}
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#8C4A3B]/25 bg-[#F3EFE7] px-3 py-1.5 text-xs text-[#1C1816]">
                    <Sparkles
                      className="h-3.5 w-3.5 shrink-0 text-[#8C4A3B]"
                      strokeWidth={1.6}
                    />
                    <span>
                      <strong>Buy 2, Save 10%</strong> — Automatic bundle
                      savings + free shipping above ₹1,999
                    </span>
                  </div>

                  {/* Full 2-Sentence Description */}
                  <p className="mt-4 text-sm leading-relaxed text-[#4A403A]">
                    {quickViewProduct.description}
                  </p>

                  {/* Structured Product Specifications Grid */}
                  <div className="mt-5 rounded-2xl border border-[#E6DFD5] bg-white p-4">
                    <span className="block text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#8C4A3B]">
                      Product Specifications
                    </span>

                    <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                      <div className="rounded-xl bg-[#F8F7F2] p-2.5">
                        <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#6E635C]">
                          Fabric &amp; GSM
                        </dt>
                        <dd className="mt-0.5 font-medium leading-snug text-[#1C1816]">
                          {quickViewProduct.fabric}
                        </dd>
                      </div>

                      <div className="rounded-xl bg-[#F8F7F2] p-2.5">
                        <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#6E635C]">
                          Sleeve &amp; Length
                        </dt>
                        <dd className="mt-0.5 font-medium leading-snug text-[#1C1816]">
                          {quickViewProduct.sleeveAndLength}
                        </dd>
                      </div>

                      <div className="rounded-xl bg-[#F8F7F2] p-2.5">
                        <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#6E635C]">
                          Neckline &amp; Closure
                        </dt>
                        <dd className="mt-0.5 font-medium leading-snug text-[#1C1816]">
                          {quickViewProduct.necklineAndClosure}
                        </dd>
                      </div>

                      <div className="rounded-xl bg-[#F8F7F2] p-2.5">
                        <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#6E635C]">
                          Utility Pocket
                        </dt>
                        <dd className="mt-0.5 font-medium leading-snug text-[#1C1816]">
                          {quickViewProduct.utilityPocket}
                        </dd>
                      </div>

                      <div className="rounded-xl bg-[#F8F7F2] p-2.5 sm:col-span-2">
                        <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#6E635C]">
                          Print &amp; Artisan Craft
                        </dt>
                        <dd className="mt-0.5 font-medium leading-snug text-[#1C1816]">
                          {quickViewProduct.printCraft}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Interactive Size Selector (S–3XL) + Inline Size Chart Toggle */}
                  <div className="mt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#1C1816]">
                          Select Size
                        </span>
                        <span className="ml-2 text-xs text-[#6E635C]">
                          ({activeSizeRow.fitSummary})
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowSizeChart((prev) => !prev)}
                        aria-expanded={showSizeChart}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C4A3B] underline-offset-4 hover:underline"
                      >
                        <Ruler className="h-3.5 w-3.5" strokeWidth={1.6} />
                        {showSizeChart ? "Hide Size Chart" : "View Size Chart"}
                      </button>
                    </div>

                    {/* Collapsible S–3XL Size Chart Table */}
                    <AnimatePresence initial={false}>
                      {showSizeChart && (
                        <motion.div
                          initial={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, height: 0 }
                          }
                          animate={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { opacity: 1, height: "auto" }
                          }
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, height: 0 }
                          }
                          transition={{ duration: 0.28 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-3 overflow-x-auto rounded-xl border border-[#E6DFD5] bg-white p-3">
                            <table className="w-full min-w-[360px] text-left text-xs">
                              <thead>
                                <tr className="border-b border-[#E6DFD5] text-[10px] uppercase tracking-[0.14em] text-[#6E635C]">
                                  <th className="pb-2 font-medium">Size</th>
                                  <th className="pb-2 font-medium">Bust</th>
                                  <th className="pb-2 font-medium">Hip Ease</th>
                                  <th className="pb-2 font-medium">Maxi Length</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#E6DFD5]/60">
                                {SIZE_CHART_ROWS.map((row) => {
                                  const isCurrent = row.size === selectedSize;
                                  return (
                                    <tr
                                      key={row.size}
                                      className={
                                        isCurrent
                                          ? "bg-[#F3EFE7] font-medium text-[#1C1816]"
                                          : "text-[#6E635C]"
                                      }
                                    >
                                      <td className="py-1.5 pl-1.5 text-[#1C1816]">
                                        {row.size}
                                      </td>
                                      <td className="py-1.5">{row.bust}</td>
                                      <td className="py-1.5">{row.hip}</td>
                                      <td className="py-1.5 pr-1.5">
                                        {row.maxiLength}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="mt-2.5 grid grid-cols-6 gap-2">
                      {ALL_SIZES.map((size) => {
                        const available = quickViewProduct.sizes.includes(size);
                        const isSelected = selectedSize === size && available;
                        return (
                          <button
                            key={size}
                            type="button"
                            disabled={!available}
                            onClick={() => setSelectedSize(size)}
                            aria-pressed={isSelected}
                            className={`rounded-xl py-2.5 text-xs font-medium tracking-[0.06em] transition-all duration-200 ${
                              isSelected
                                ? "bg-[#1C1816] text-[#F8F7F2] shadow-sm"
                                : available
                                ? "border border-[#E6DFD5] bg-white text-[#1C1816] hover:border-[#8C4A3B]"
                                : "cursor-not-allowed border border-[#E6DFD5]/50 bg-[#F3EFE7]/60 text-[#6E635C]/45 line-through"
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Pre-Order Delivery Promise, Variant Stock Urgency & Garment Fit Confidence */}
                  <div className="mt-5">
                    <DeliveryPromiseWidget
                      orderAmount={quickViewProduct.price * quantity}
                      product={quickViewProduct}
                      selectedSize={selectedSize}
                    />
                  </div>

                  {/* Quantity Stepper + Add to Bag CTA */}
                  <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div
                      className="inline-flex h-12 items-center justify-between rounded-xl border border-[#E6DFD5] bg-white px-3 sm:w-36"
                      aria-label="Quantity selector"
                    >
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6E635C] transition-colors hover:bg-[#F3EFE7] hover:text-[#1C1816]"
                      >
                        <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </button>
                      <span className="text-sm font-medium text-[#1C1816]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => q + 1)}
                        aria-label="Increase quantity"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6E635C] transition-colors hover:bg-[#F3EFE7] hover:text-[#1C1816]"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        addToBag(quickViewProduct, selectedSize, quantity, {
                          openDrawer: true,
                        })
                      }
                      className="flex h-12 flex-1 items-center justify-center gap-2.5 rounded-xl bg-[#1C1816] px-6 text-sm font-medium tracking-[0.04em] text-[#F8F7F2] transition-colors duration-300 hover:bg-[#8C4A3B]"
                    >
                      <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
                      Add to Bag ({selectedSize}) &bull;{" "}
                      {formatINR(quickViewProduct.price * quantity)}
                    </button>
                  </div>
                </div>

                {/* Wash & Care Instructions */}
                <div className="mt-6 border-t border-[#E6DFD5] pt-4">
                  <span className="block text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#6E635C]">
                    Wash &amp; Garment Care
                  </span>
                  <ul className="mt-2.5 space-y-1.5">
                    {quickViewProduct.careInstructions.map((instruction) => (
                      <li
                        key={instruction}
                        className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed text-[#6E635C]"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8C4A3B]"
                          strokeWidth={1.8}
                        />
                        <span>{instruction}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
