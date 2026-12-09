"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  ColorFilter,
  FabricFilter,
  FeatureFilter,
  PRICE_RANGES,
  PriceRangeId,
  Product,
  SORT_OPTIONS,
  SizeOption,
  SortOption,
  StyleFilter,
} from "@/data/products";
import { useShop } from "@/context/ShopContext";
import CategoryCarousel from "@/components/store/CategoryCarousel";
import FilterSidebar, {
  FilterState,
  INITIAL_FILTER_STATE,
} from "@/components/store/FilterSidebar";
import ProductCard from "@/components/store/ProductCard";
import BuyingGuideFaq from "@/components/store/BuyingGuideFaq";

const PAGE_SIZE = 12;

interface CollectionGridProps {
  isStandalonePage?: boolean;
}

interface ActiveChip {
  key: string;
  label: string;
  onRemove: () => void;
}

function toggleArrayItem<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
}

export default function CollectionGrid({
  isStandalonePage = false,
}: CollectionGridProps) {
  const { products, activeCategory, setActiveCategory, wishlist } = useShop();

  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTER_STATE);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  // Reset pagination whenever category, filters, or sort order changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory, filters, sortBy]);

  const handleToggleStyle = (style: StyleFilter) =>
    setFilters((prev) => ({
      ...prev,
      styles: toggleArrayItem(prev.styles, style),
    }));

  const handleToggleFabric = (fabric: FabricFilter) =>
    setFilters((prev) => ({
      ...prev,
      fabrics: toggleArrayItem(prev.fabrics, fabric),
    }));

  const handleToggleSize = (size: SizeOption) =>
    setFilters((prev) => ({
      ...prev,
      sizes: toggleArrayItem(prev.sizes, size),
    }));

  const handleToggleFeature = (feature: FeatureFilter) =>
    setFilters((prev) => ({
      ...prev,
      features: toggleArrayItem(prev.features, feature),
    }));

  const handleToggleColor = (color: ColorFilter) =>
    setFilters((prev) => ({
      ...prev,
      colors: toggleArrayItem(prev.colors, color),
    }));

  const handleTogglePriceRange = (rangeId: PriceRangeId) =>
    setFilters((prev) => ({
      ...prev,
      priceRanges: toggleArrayItem(prev.priceRanges, rangeId),
    }));

  const handleToggleWishlistedOnly = () =>
    setFilters((prev) => ({
      ...prev,
      wishlistedOnly: !prev.wishlistedOnly,
    }));

  const handleClearAll = () => {
    setFilters(INITIAL_FILTER_STATE);
    setActiveCategory("All Nightwear");
  };

  const facetFilterCount =
    filters.styles.length +
    filters.fabrics.length +
    filters.sizes.length +
    filters.features.length +
    filters.colors.length +
    filters.priceRanges.length +
    (filters.wishlistedOnly ? 1 : 0);

  const filteredProducts = useMemo(() => {
    const result = products.filter((product: Product) => {
      if (
        activeCategory !== "All Nightwear" &&
        product.category !== activeCategory
      ) {
        return false;
      }

      if (filters.wishlistedOnly && !wishlist.includes(product.id)) {
        return false;
      }

      if (
        filters.styles.length > 0 &&
        !filters.styles.includes(product.style)
      ) {
        return false;
      }

      if (
        filters.fabrics.length > 0 &&
        !filters.fabrics.includes(product.fabricFacet)
      ) {
        return false;
      }

      if (
        filters.sizes.length > 0 &&
        !filters.sizes.some((size) => product.sizes.includes(size))
      ) {
        return false;
      }

      if (
        filters.features.length > 0 &&
        !filters.features.every((feat) => product.features.includes(feat))
      ) {
        return false;
      }

      if (
        filters.colors.length > 0 &&
        !filters.colors.includes(product.color)
      ) {
        return false;
      }

      if (filters.priceRanges.length > 0) {
        const matchesAnyRange = filters.priceRanges.some((rangeId) => {
          const def = PRICE_RANGES.find((r) => r.id === rangeId);
          if (!def) return false;
          return product.price >= def.min && product.price <= def.max;
        });
        if (!matchesAnyRange) return false;
      }

      return true;
    });

    const sorted = [...result];
    switch (sortBy) {
      case "newest":
        sorted.sort((a, b) => b.releaseOrder - a.releaseOrder);
        break;
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        sorted.sort(
          (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount
        );
        break;
      case "featured":
      default:
        sorted.sort((a, b) => a.featuredOrder - b.featuredOrder);
        break;
    }

    return sorted;
  }, [products, activeCategory, filters, sortBy, wishlist]);

  const activeChips: ActiveChip[] = useMemo(() => {
    const chips: ActiveChip[] = [];

    if (activeCategory !== "All Nightwear") {
      chips.push({
        key: `cat-${activeCategory}`,
        label: activeCategory,
        onRemove: () => setActiveCategory("All Nightwear"),
      });
    }

    if (filters.wishlistedOnly) {
      chips.push({
        key: "wishlist-only",
        label: "Saved Wishlist",
        onRemove: handleToggleWishlistedOnly,
      });
    }

    for (const s of filters.styles) {
      chips.push({
        key: `style-${s}`,
        label: s,
        onRemove: () => handleToggleStyle(s),
      });
    }
    for (const f of filters.fabrics) {
      chips.push({
        key: `fabric-${f}`,
        label: f,
        onRemove: () => handleToggleFabric(f),
      });
    }
    for (const sz of filters.sizes) {
      chips.push({
        key: `size-${sz}`,
        label: `Size ${sz}`,
        onRemove: () => handleToggleSize(sz),
      });
    }
    for (const feat of filters.features) {
      chips.push({
        key: `feat-${feat}`,
        label: feat,
        onRemove: () => handleToggleFeature(feat),
      });
    }
    for (const c of filters.colors) {
      chips.push({
        key: `color-${c}`,
        label: c,
        onRemove: () => handleToggleColor(c),
      });
    }
    for (const rangeId of filters.priceRanges) {
      const def = PRICE_RANGES.find((r) => r.id === rangeId);
      if (def) {
        chips.push({
          key: `price-${rangeId}`,
          label: def.label,
          onRemove: () => handleTogglePriceRange(rangeId),
        });
      }
    }

    return chips;
  }, [activeCategory, filters, setActiveCategory]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(
    totalPages,
    Math.ceil(visibleProducts.length / PAGE_SIZE) || 1
  );
  const hasMore = visibleCount < filteredProducts.length;
  const loadProgress =
    filteredProducts.length > 0
      ? Math.min(
          100,
          Math.round((visibleProducts.length / filteredProducts.length) * 100)
        )
      : 100;

  return (
    <section
      id="collection"
      aria-label="Juliet Royal Creations Nighties & Nightdresses Store"
      className={`bg-[#F8F7F2] ${
        isStandalonePage ? "pt-28 pb-24 md:pt-32 md:pb-28" : "py-24 md:py-28"
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        {/* Editorial Store Header */}
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#E6DFD5] pb-8 md:flex-row md:items-end">
          <div>
            <span className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.18em] text-[#6E635C]">
              The Nightwear &amp; Loungewear Boutique
            </span>
            <h2
              className="mt-2.5 font-cormorant font-normal text-[#1C1816]"
              style={{
                fontSize: "clamp(2.25rem, 3.8vw, 3.35rem)",
                lineHeight: 1.06,
              }}
            >
              Nighties, Kaftans &amp; Heritage Lounge Sets
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm sm:text-[15px] leading-relaxed text-[#6E635C]">
              Thoughtfully tailored in 100% pure breathable cotton, soft rayon,
              and heirloom cotton-lace—with concealed side pockets, nursing
              ease, and relaxed Indian sizing from S to 3XL.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#8C4A3B]/25 bg-[#F3EFE7] px-3.5 py-1.5 text-xs text-[#1C1816]">
              <Sparkles className="h-3.5 w-3.5 text-[#8C4A3B]" strokeWidth={1.6} />
              <span>
                <strong className="font-medium">Buy 2, Save 10%</strong> &bull;
                Free Shipping ₹1,999+
              </span>
            </div>

            {!isStandalonePage && (
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DFD5] bg-white px-4 py-1.5 text-xs font-medium text-[#1C1816] transition-colors hover:border-[#8C4A3B] hover:text-[#8C4A3B]"
              >
                Full Store Page
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </Link>
            )}
          </div>
        </div>

        {/* 1. TOP CATEGORY VISUAL CAROUSEL */}
        <CategoryCarousel
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
        />

        {/* 2. E-COMMERCE TOP TOOLBAR */}
        <div className="mt-7 rounded-2xl border border-[#E6DFD5] bg-white/85 px-4 py-3.5 sm:px-5 backdrop-blur-sm">
          <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
            {/* Breadcrumb + Live Item Count */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-1.5 text-xs text-[#6E635C]"
              >
                {isStandalonePage ? (
                  <Link
                    href="/"
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    Home
                  </Link>
                ) : (
                  <a
                    href="#top"
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    Home
                  </a>
                )}
                <span aria-hidden="true" className="text-[#D5CCC0]">
                  /
                </span>
                <button
                  type="button"
                  onClick={() => setActiveCategory("All Nightwear")}
                  className="transition-colors hover:text-[#8C4A3B]"
                >
                  Nightwear
                </button>
                <span aria-hidden="true" className="text-[#D5CCC0]">
                  /
                </span>
                <span className="font-medium text-[#1C1816]">
                  {activeCategory === "All Nightwear"
                    ? "Nighties & Nightdresses"
                    : activeCategory}
                </span>
              </nav>

              <span
                aria-hidden="true"
                className="hidden sm:inline text-[#E6DFD5]"
              >
                |
              </span>

              <span className="text-xs font-medium tracking-[0.03em] text-[#1C1816]">
                Showing {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "Style" : "Styles"}
              </span>
            </div>

            {/* Filter Toggles + Sort Dropdown */}
            <div className="flex items-center justify-between gap-2.5 sm:justify-end">
              {/* Mobile Filter Drawer Trigger */}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex lg:hidden items-center gap-2 rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3.5 py-2 text-xs font-medium text-[#1C1816] transition-colors hover:border-[#8C4A3B]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#8C4A3B]" strokeWidth={1.6} />
                <span>Filters</span>
                {facetFilterCount > 0 && (
                  <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#8C4A3B] px-1 text-[10px] text-[#F8F7F2]">
                    {facetFilterCount}
                  </span>
                )}
              </button>

              {/* Desktop Collapsible Filter Sidebar Toggle */}
              <button
                type="button"
                onClick={() => setDesktopSidebarOpen((prev) => !prev)}
                aria-expanded={desktopSidebarOpen}
                className="hidden lg:inline-flex items-center gap-2 rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3.5 py-2 text-xs font-medium text-[#1C1816] transition-colors hover:border-[#8C4A3B]"
              >
                {desktopSidebarOpen ? (
                  <>
                    <PanelLeftClose className="h-3.5 w-3.5 text-[#6E635C]" strokeWidth={1.6} />
                    <span>Hide Filters</span>
                  </>
                ) : (
                  <>
                    <PanelLeftOpen className="h-3.5 w-3.5 text-[#8C4A3B]" strokeWidth={1.6} />
                    <span>Show Filters</span>
                    {facetFilterCount > 0 && (
                      <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#8C4A3B] px-1 text-[10px] text-[#F8F7F2]">
                        {facetFilterCount}
                      </span>
                    )}
                  </>
                )}
              </button>

              {/* Sort By Dropdown */}
              <div className="relative flex items-center">
                <label
                  htmlFor="store-sort-select"
                  className="mr-2 hidden sm:inline text-[11px] uppercase tracking-[0.14em] text-[#6E635C]"
                >
                  Sort By
                </label>
                <div className="relative">
                  <select
                    id="store-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="appearance-none rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] py-2 pl-3.5 pr-8 text-xs font-medium text-[#1C1816] transition-colors hover:border-[#8C4A3B] focus:border-[#8C4A3B] focus:outline-none"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E635C]"
                    strokeWidth={1.6}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Active Filter Chips + Clear All */}
          {activeChips.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E6DFD5]/80 pt-3">
              <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#6E635C]">
                Active:
              </span>
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#8C4A3B]/30 bg-[#F3EFE7] px-3 py-1 text-xs text-[#1C1816] transition-colors hover:border-[#8C4A3B] hover:bg-white"
                >
                  <span>{chip.label}</span>
                  <X className="h-3 w-3 text-[#8C4A3B]" strokeWidth={1.8} />
                </button>
              ))}
              <button
                type="button"
                onClick={handleClearAll}
                className="ml-1 text-xs font-medium text-[#8C4A3B] underline-offset-4 hover:underline"
              >
                Clear All
              </button>
            </div>
          )}
        </div>

        {/* MAIN STORE BODY: LEFT FILTER SIDEBAR + 4-COLUMN PRODUCT GRID */}
        <div className="mt-7 flex items-start gap-7">
          {desktopSidebarOpen && (
            <FilterSidebar
              activeCategory={activeCategory}
              filters={filters}
              onToggleStyle={handleToggleStyle}
              onToggleFabric={handleToggleFabric}
              onToggleSize={handleToggleSize}
              onToggleFeature={handleToggleFeature}
              onToggleColor={handleToggleColor}
              onTogglePriceRange={handleTogglePriceRange}
              onToggleWishlistedOnly={handleToggleWishlistedOnly}
              onClearAll={handleClearAll}
              activeFilterCount={facetFilterCount}
              filteredTotalCount={filteredProducts.length}
              wishlistCount={wishlist.length}
              mobileOpen={mobileFiltersOpen}
              onCloseMobile={() => setMobileFiltersOpen(false)}
            />
          )}

          {/* Keep Mobile Filter Drawer mounted even when desktop sidebar is collapsed */}
          {!desktopSidebarOpen && (
            <div className="lg:hidden">
              <FilterSidebar
                activeCategory={activeCategory}
                filters={filters}
                onToggleStyle={handleToggleStyle}
                onToggleFabric={handleToggleFabric}
                onToggleSize={handleToggleSize}
                onToggleFeature={handleToggleFeature}
                onToggleColor={handleToggleColor}
                onTogglePriceRange={handleTogglePriceRange}
                onToggleWishlistedOnly={handleToggleWishlistedOnly}
                onClearAll={handleClearAll}
                activeFilterCount={facetFilterCount}
                filteredTotalCount={filteredProducts.length}
                wishlistCount={wishlist.length}
                mobileOpen={mobileFiltersOpen}
                onCloseMobile={() => setMobileFiltersOpen(false)}
              />
            </div>
          )}

          {/* 3. 4-COLUMN CAMPAIGN PRODUCT GRID (Desktop 4-col, Tablet 3-col, Mobile 2-col) */}
          <div className="min-w-0 flex-1">
            {filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E6DFD5] bg-white px-6 py-20 text-center">
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E635C]">
                  No Matching Silhouettes
                </span>
                <h3 className="mt-2 font-cormorant text-3xl font-normal text-[#1C1816]">
                  We couldn&apos;t find styles matching every selected filter
                </h3>
                <p className="mt-2 max-w-md text-sm text-[#6E635C]">
                  Try removing one or two filters or reset the edit to explore
                  all {products.length} pure cotton, kaftan, and bridal lace
                  designs.
                </p>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="mt-6 rounded-xl bg-[#1C1816] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B]"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div
                  className={`grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 ${
                    desktopSidebarOpen ? "xl:grid-cols-4" : "lg:grid-cols-4"
                  }`}
                >
                  {visibleProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* 4. LOAD MORE & PAGINATION BAR */}
                <div className="mt-12 flex flex-col items-center rounded-2xl border border-[#E6DFD5] bg-white/80 px-5 py-7 text-center">
                  <p className="text-xs tracking-[0.04em] text-[#6E635C]">
                    Viewing{" "}
                    <span className="font-medium text-[#1C1816]">
                      {visibleProducts.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-medium text-[#1C1816]">
                      {filteredProducts.length}
                    </span>{" "}
                    {filteredProducts.length === 1 ? "Style" : "Styles"}
                  </p>

                  <div className="mt-3 h-1 w-52 overflow-hidden rounded-full bg-[#E6DFD5]">
                    <div
                      className="h-full bg-[#8C4A3B] transition-all duration-500"
                      style={{ width: `${loadProgress}%` }}
                    />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    {hasMore && (
                      <button
                        type="button"
                        onClick={() =>
                          setVisibleCount((prev) =>
                            Math.min(filteredProducts.length, prev + PAGE_SIZE)
                          )
                        }
                        className="rounded-xl bg-[#1C1816] px-7 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F7F2] transition-colors duration-300 hover:bg-[#8C4A3B]"
                      >
                        Load More Styles (+
                        {Math.min(
                          PAGE_SIZE,
                          filteredProducts.length - visibleProducts.length
                        )}
                        )
                      </button>
                    )}

                    {hasMore &&
                      filteredProducts.length - visibleProducts.length >
                        PAGE_SIZE && (
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleCount(filteredProducts.length)
                          }
                          className="rounded-xl border border-[#E6DFD5] bg-white px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#1C1816] transition-colors hover:border-[#8C4A3B] hover:text-[#8C4A3B]"
                        >
                          View All {filteredProducts.length}
                        </button>
                      )}
                  </div>

                  {/* Page Jump Pills */}
                  {totalPages > 1 && (
                    <div
                      aria-label="Catalog pagination"
                      className="mt-5 flex items-center gap-1.5"
                    >
                      {Array.from({ length: totalPages }, (_, idx) => {
                        const pageNum = idx + 1;
                        const active = pageNum <= currentPage;
                        const isCurrentMax = pageNum === currentPage;
                        return (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() =>
                              setVisibleCount(
                                Math.min(
                                  filteredProducts.length,
                                  pageNum * PAGE_SIZE
                                )
                              )
                            }
                            aria-label={`Show up to page ${pageNum}`}
                            aria-current={isCurrentMax ? "page" : undefined}
                            className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                              isCurrentMax
                                ? "bg-[#8C4A3B] text-[#F8F7F2]"
                                : active
                                ? "border border-[#8C4A3B]/40 bg-[#F3EFE7] text-[#1C1816]"
                                : "border border-[#E6DFD5] bg-white text-[#6E635C] hover:border-[#8C4A3B]"
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* EXPANDABLE NIGHTWEAR BUYING GUIDE & FAQs IN #F3EFE7 LINEN */}
        <BuyingGuideFaq />
      </div>
    </section>
  );
}
