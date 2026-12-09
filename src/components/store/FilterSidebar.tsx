"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, Heart, RotateCcw, X } from "lucide-react";
import {
  ALL_SIZES,
  COLOR_SWATCHES,
  ColorFilter,
  FABRIC_OPTIONS,
  FabricFilter,
  FEATURE_OPTIONS,
  FeatureFilter,
  PRICE_RANGES,
  PriceRangeId,
  STYLE_OPTIONS,
  SizeOption,
  StoreCategory,
  StyleFilter,
} from "@/data/products";
import { useShop } from "@/context/ShopContext";

export interface FilterState {
  styles: StyleFilter[];
  fabrics: FabricFilter[];
  sizes: SizeOption[];
  features: FeatureFilter[];
  colors: ColorFilter[];
  priceRanges: PriceRangeId[];
  wishlistedOnly: boolean;
}

export const INITIAL_FILTER_STATE: FilterState = {
  styles: [],
  fabrics: [],
  sizes: [],
  features: [],
  colors: [],
  priceRanges: [],
  wishlistedOnly: false,
};

interface FilterSidebarProps {
  activeCategory: StoreCategory;
  filters: FilterState;
  onToggleStyle: (style: StyleFilter) => void;
  onToggleFabric: (fabric: FabricFilter) => void;
  onToggleSize: (size: SizeOption) => void;
  onToggleFeature: (feature: FeatureFilter) => void;
  onToggleColor: (color: ColorFilter) => void;
  onTogglePriceRange: (rangeId: PriceRangeId) => void;
  onToggleWishlistedOnly: () => void;
  onClearAll: () => void;
  activeFilterCount: number;
  filteredTotalCount: number;
  wishlistCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

type SectionKey =
  | "style"
  | "fabric"
  | "size"
  | "features"
  | "color"
  | "price";

export default function FilterSidebar({
  activeCategory,
  filters,
  onToggleStyle,
  onToggleFabric,
  onToggleSize,
  onToggleFeature,
  onToggleColor,
  onTogglePriceRange,
  onToggleWishlistedOnly,
  onClearAll,
  activeFilterCount,
  filteredTotalCount,
  wishlistCount,
  mobileOpen,
  onCloseMobile,
}: FilterSidebarProps) {
  const prefersReducedMotion = useReducedMotion();
  const { products } = useShop();
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    style: true,
    fabric: true,
    size: true,
    features: true,
    color: true,
    price: true,
  });

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const toggleSection = (key: SectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const categoryPool =
    activeCategory === "All Nightwear"
      ? products
      : products.filter((p) => p.category === activeCategory);

  const renderFilterBody = () => (
    <div className="divide-y divide-[#E6DFD5]">
      {/* Saved Wishlist Quick Filter */}
      <div className="pb-4">
        <button
          type="button"
          onClick={onToggleWishlistedOnly}
          aria-pressed={filters.wishlistedOnly}
          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-all ${
            filters.wishlistedOnly
              ? "border-[#8C4A3B] bg-[#8C4A3B]/10 text-[#1C1816]"
              : "border-[#E6DFD5] bg-white text-[#6E635C] hover:border-[#8C4A3B]/50 hover:text-[#1C1816]"
          }`}
        >
          <span className="flex items-center gap-2">
            <Heart
              className={`h-3.5 w-3.5 ${
                filters.wishlistedOnly
                  ? "fill-[#8C4A3B] text-[#8C4A3B]"
                  : "text-[#8C4A3B]"
              }`}
              strokeWidth={1.6}
            />
            Saved Wishlist Styles
          </span>
          <span className="rounded-full bg-[#F3EFE7] px-2 py-0.5 text-[10px] text-[#1C1816]">
            {wishlistCount}
          </span>
        </button>
      </div>

      {/* 1. Style Facet */}
      <div className="py-4">
        <button
          type="button"
          onClick={() => toggleSection("style")}
          aria-expanded={openSections.style}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#1C1816]">
            Style
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#6E635C] transition-transform duration-200 ${
              openSections.style ? "rotate-180" : ""
            }`}
            strokeWidth={1.5}
          />
        </button>

        {openSections.style && (
          <div className="mt-3 space-y-2">
            {STYLE_OPTIONS.map((style) => {
              const checked = filters.styles.includes(style);
              const count = categoryPool.filter((p) => p.style === style).length;
              return (
                <label
                  key={style}
                  className="group flex cursor-pointer items-center justify-between text-[13px] text-[#6E635C] hover:text-[#1C1816]"
                >
                  <span className="flex items-center gap-2.5">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => onToggleStyle(style)}
                      className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                        checked
                          ? "border-[#8C4A3B] bg-[#8C4A3B] text-[#F8F7F2]"
                          : "border-[#D5CCC0] bg-white group-hover:border-[#8C4A3B]"
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" strokeWidth={2.2} />}
                    </button>
                    <span
                      onClick={() => onToggleStyle(style)}
                      className={checked ? "font-medium text-[#1C1816]" : ""}
                    >
                      {style}
                    </span>
                  </span>
                  <span className="text-[11px] text-[#6E635C]/80">{count}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Fabric Facet */}
      <div className="py-4">
        <button
          type="button"
          onClick={() => toggleSection("fabric")}
          aria-expanded={openSections.fabric}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#1C1816]">
            Fabric
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#6E635C] transition-transform duration-200 ${
              openSections.fabric ? "rotate-180" : ""
            }`}
            strokeWidth={1.5}
          />
        </button>

        {openSections.fabric && (
          <div className="mt-3 space-y-2">
            {FABRIC_OPTIONS.map((fabric) => {
              const checked = filters.fabrics.includes(fabric);
              const count = categoryPool.filter(
                (p) => p.fabricFacet === fabric
              ).length;
              return (
                <label
                  key={fabric}
                  className="group flex cursor-pointer items-center justify-between text-[13px] text-[#6E635C] hover:text-[#1C1816]"
                >
                  <span className="flex items-center gap-2.5">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => onToggleFabric(fabric)}
                      className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                        checked
                          ? "border-[#8C4A3B] bg-[#8C4A3B] text-[#F8F7F2]"
                          : "border-[#D5CCC0] bg-white group-hover:border-[#8C4A3B]"
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" strokeWidth={2.2} />}
                    </button>
                    <span
                      onClick={() => onToggleFabric(fabric)}
                      className={checked ? "font-medium text-[#1C1816]" : ""}
                    >
                      {fabric}
                    </span>
                  </span>
                  <span className="text-[11px] text-[#6E635C]/80">{count}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Size Pill Toggles */}
      <div className="py-4">
        <button
          type="button"
          onClick={() => toggleSection("size")}
          aria-expanded={openSections.size}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#1C1816]">
            Size
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#6E635C] transition-transform duration-200 ${
              openSections.size ? "rotate-180" : ""
            }`}
            strokeWidth={1.5}
          />
        </button>

        {openSections.size && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {ALL_SIZES.map((size) => {
              const active = filters.sizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleSize(size)}
                  className={`rounded-xl py-2 text-xs font-medium tracking-[0.06em] transition-all ${
                    active
                      ? "bg-[#1C1816] text-[#F8F7F2] shadow-sm"
                      : "border border-[#E6DFD5] bg-white text-[#1C1816] hover:border-[#8C4A3B]"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Features Facet */}
      <div className="py-4">
        <button
          type="button"
          onClick={() => toggleSection("features")}
          aria-expanded={openSections.features}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#1C1816]">
            Features
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#6E635C] transition-transform duration-200 ${
              openSections.features ? "rotate-180" : ""
            }`}
            strokeWidth={1.5}
          />
        </button>

        {openSections.features && (
          <div className="mt-3 space-y-2">
            {FEATURE_OPTIONS.map((feature) => {
              const checked = filters.features.includes(feature);
              const count = categoryPool.filter((p) =>
                p.features.includes(feature)
              ).length;
              return (
                <label
                  key={feature}
                  className="group flex cursor-pointer items-center justify-between text-[13px] text-[#6E635C] hover:text-[#1C1816]"
                >
                  <span className="flex items-center gap-2.5">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => onToggleFeature(feature)}
                      className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                        checked
                          ? "border-[#8C4A3B] bg-[#8C4A3B] text-[#F8F7F2]"
                          : "border-[#D5CCC0] bg-white group-hover:border-[#8C4A3B]"
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" strokeWidth={2.2} />}
                    </button>
                    <span
                      onClick={() => onToggleFeature(feature)}
                      className={checked ? "font-medium text-[#1C1816]" : ""}
                    >
                      {feature}
                    </span>
                  </span>
                  <span className="text-[11px] text-[#6E635C]/80">{count}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. Colour Swatches */}
      <div className="py-4">
        <button
          type="button"
          onClick={() => toggleSection("color")}
          aria-expanded={openSections.color}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#1C1816]">
            Colour Palette
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#6E635C] transition-transform duration-200 ${
              openSections.color ? "rotate-180" : ""
            }`}
            strokeWidth={1.5}
          />
        </button>

        {openSections.color && (
          <div className="mt-3 space-y-2">
            {COLOR_SWATCHES.map((swatch) => {
              const active = filters.colors.includes(swatch.name);
              const count = categoryPool.filter(
                (p) => p.color === swatch.name
              ).length;
              return (
                <button
                  key={swatch.name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleColor(swatch.name)}
                  className="group flex w-full items-center justify-between py-0.5 text-left text-[13px]"
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full transition-transform ${
                        active
                          ? "ring-2 ring-[#8C4A3B] ring-offset-2 ring-offset-[#F8F7F2] scale-105"
                          : "group-hover:scale-105"
                      }`}
                      style={{
                        backgroundColor: swatch.hex,
                        border: swatch.ring
                          ? `1px solid ${swatch.ring}`
                          : "1px solid rgba(28,24,22,0.12)",
                      }}
                    >
                      {active && (
                        <Check
                          className={`h-3 w-3 ${
                            swatch.name === "Warm Ivory"
                              ? "text-[#1C1816]"
                              : "text-white"
                          }`}
                          strokeWidth={2.3}
                        />
                      )}
                    </span>
                    <span
                      className={
                        active
                          ? "font-medium text-[#1C1816]"
                          : "text-[#6E635C] group-hover:text-[#1C1816]"
                      }
                    >
                      {swatch.name}
                    </span>
                  </span>
                  <span className="text-[11px] text-[#6E635C]/80">{count}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 6. Price Range */}
      <div className="pt-4">
        <button
          type="button"
          onClick={() => toggleSection("price")}
          aria-expanded={openSections.price}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#1C1816]">
            Price Range
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#6E635C] transition-transform duration-200 ${
              openSections.price ? "rotate-180" : ""
            }`}
            strokeWidth={1.5}
          />
        </button>

        {openSections.price && (
          <div className="mt-3 space-y-2">
            {PRICE_RANGES.map((range) => {
              const checked = filters.priceRanges.includes(range.id);
              const count = categoryPool.filter(
                (p) => p.price >= range.min && p.price <= range.max
              ).length;
              return (
                <label
                  key={range.id}
                  className="group flex cursor-pointer items-center justify-between text-[13px] text-[#6E635C] hover:text-[#1C1816]"
                >
                  <span className="flex items-center gap-2.5">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => onTogglePriceRange(range.id)}
                      className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                        checked
                          ? "border-[#8C4A3B] bg-[#8C4A3B] text-[#F8F7F2]"
                          : "border-[#D5CCC0] bg-white group-hover:border-[#8C4A3B]"
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" strokeWidth={2.2} />}
                    </button>
                    <span
                      onClick={() => onTogglePriceRange(range.id)}
                      className={checked ? "font-medium text-[#1C1816]" : ""}
                    >
                      {range.label}
                    </span>
                  </span>
                  <span className="text-[11px] text-[#6E635C]/80">{count}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky 260px Sidebar */}
      <aside
        aria-label="Filter nightwear collection"
        className="hidden lg:block w-[260px] shrink-0"
      >
        <div className="sticky top-24 max-h-[calc(100svh-7rem)] overflow-y-auto rounded-2xl border border-[#E6DFD5] bg-[#F3EFE7]/65 p-5 pr-4">
          <div className="mb-4 flex items-center justify-between border-b border-[#E6DFD5] pb-3">
            <span className="font-cormorant text-xl font-semibold text-[#1C1816]">
              Refine Edit
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#8C4A3B] transition-opacity hover:opacity-80"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.7} />
                Clear ({activeFilterCount})
              </button>
            )}
          </div>

          {renderFilterBody()}
        </div>
      </aside>

      {/* Mobile Slide-Up Filter Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-filter-heading"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-[#1C1816]/45 backdrop-blur-sm"
              aria-hidden="true"
            />

            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { y: "100%" }}
              animate={prefersReducedMotion ? { opacity: 1 } : { y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { y: "100%" }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex max-h-[86svh] w-full flex-col rounded-t-[24px] border-t border-[#E6DFD5] bg-[#F8F7F2] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#E6DFD5] px-5 py-4">
                <div>
                  <h3
                    id="mobile-filter-heading"
                    className="font-cormorant text-2xl font-medium text-[#1C1816]"
                  >
                    Filter &amp; Refine
                  </h3>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#6E635C]">
                    {filteredTotalCount}{" "}
                    {filteredTotalCount === 1 ? "Style" : "Styles"} Matching
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close filters"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DFD5] bg-white text-[#1C1816]"
                >
                  <X className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4">
                {renderFilterBody()}
              </div>

              <div className="flex items-center gap-3 border-t border-[#E6DFD5] bg-[#F3EFE7] px-5 py-4">
                <button
                  type="button"
                  onClick={onClearAll}
                  className="rounded-xl border border-[#E6DFD5] bg-white px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-[#1C1816]"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="flex-1 rounded-xl bg-[#1C1816] py-3 px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B]"
                >
                  Show {filteredTotalCount}{" "}
                  {filteredTotalCount === 1 ? "Style" : "Styles"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
