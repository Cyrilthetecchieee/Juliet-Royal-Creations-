"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  FolderOpen,
  ImagePlus,
  RotateCcw,
  Shuffle,
} from "lucide-react";
import {
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
  buildProductsFromUniqueFilenames,
  formatINR,
} from "@/data/products";
import { useShop } from "@/context/ShopContext";
import ProductCard from "@/components/store/ProductCard";

type ArchiveFilterCategory = "All" | ProductCategory;
type PriceTierId = "all" | "1500-2000" | "2001-2500" | "2501-3000";
type ArchiveSort = "featured" | "price-asc" | "price-desc";

const PRICE_TIERS: {
  id: PriceTierId;
  label: string;
  min: number;
  max: number;
}[] = [
  { id: "all", label: "All (₹1.5k–₹3k)", min: 1500, max: 3000 },
  { id: "1500-2000", label: "₹1,500–₹2,000", min: 1500, max: 2000 },
  { id: "2001-2500", label: "₹2,001–₹2,500", min: 2001, max: 2500 },
  { id: "2501-3000", label: "₹2,501–₹3,000", min: 2501, max: 3000 },
];

const SHUFFLE_PRICE_STEPS = [
  1550, 1590, 1650, 1690, 1750, 1790, 1850, 1890, 1950, 1990,
  2090, 2150, 2190, 2250, 2290, 2350, 2450, 2490,
  2590, 2690, 2790, 2890, 2990,
];

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

interface LocalPickedFile {
  name: string;
  url: string;
}

export default function CollectionArchiveView() {
  const { products: diskProducts } = useShop();

  const [activeCategory, setActiveCategory] =
    useState<ArchiveFilterCategory>("All");
  const [priceTier, setPriceTier] = useState<PriceTierId>("all");
  const [sortBy, setSortBy] = useState<ArchiveSort>("featured");
  const [shuffleRound, setShuffleRound] = useState<number>(0);
  const [localPhotos, setLocalPhotos] = useState<LocalPickedFile[] | null>(
    null
  );

  const multiFileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (folderInputRef.current) {
      folderInputRef.current.setAttribute("webkitdirectory", "");
      folderInputRef.current.setAttribute("directory", "");
    }
  }, []);

  useEffect(() => {
    return () => {
      if (localPhotos) {
        for (const p of localPhotos) URL.revokeObjectURL(p.url);
      }
    };
  }, [localPhotos]);

  const handleFilesPicked = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const seenNames = new Set<string>();
    const imageFiles = Array.from(fileList)
      .filter((file) => {
        const isImg =
          file.type.startsWith("image/") ||
          /\.(png|jpe?g|webp)$/i.test(file.name);
        if (!isImg || seenNames.has(file.name)) return false;
        seenNames.add(file.name);
        return true;
      })
      .sort((a, b) =>
        a.name.localeCompare(b.name, "en", {
          numeric: true,
          sensitivity: "base",
        })
      );

    if (imageFiles.length === 0) return;

    const nextPicked: LocalPickedFile[] = imageFiles.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }));

    setLocalPhotos((prev) => {
      if (prev) {
        for (const old of prev) URL.revokeObjectURL(old.url);
      }
      return nextPicked;
    });
  };

  const handleResetLocalPhotos = () => {
    setLocalPhotos((prev) => {
      if (prev) {
        for (const old of prev) URL.revokeObjectURL(old.url);
      }
      return null;
    });
  };

  const baseProducts: Product[] = useMemo(() => {
    if (localPhotos && localPhotos.length > 0) {
      const built = buildProductsFromUniqueFilenames(
        localPhotos.map((p) => p.name)
      );
      const urlByName = new Map(localPhotos.map((p) => [p.name, p.url]));
      return built.map((prod) => {
        const fname = prod.image.split("/").pop() ?? "";
        return {
          ...prod,
          image: urlByName.get(fname) ?? prod.image,
        };
      });
    }
    return diskProducts;
  }, [diskProducts, localPhotos]);

  const activeProducts: Product[] = useMemo(() => {
    if (shuffleRound === 0) return baseProducts;
    return baseProducts.map((p, idx) => {
      const h = hashSeed(`${p.id}::${p.sku}::round-${shuffleRound}::${idx}`);
      const nextPrice = SHUFFLE_PRICE_STEPS[h % SHUFFLE_PRICE_STEPS.length];
      const markup = 609 + ((h % 3) * 100); // 609, 709, or 809
      const nextMrp = nextPrice + markup;
      const discountPercent = Math.round(
        ((nextMrp - nextPrice) / nextMrp) * 100
      );
      return {
        ...p,
        price: nextPrice,
        mrp: nextMrp,
        discountPercent,
        formattedPrice: formatINR(nextPrice),
        formattedMrp: formatINR(nextMrp),
      };
    });
  }, [baseProducts, shuffleRound]);

  const filterTabs: ArchiveFilterCategory[] = ["All", ...PRODUCT_CATEGORIES];

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: activeProducts.length };
    for (const cat of PRODUCT_CATEGORIES) counts[cat] = 0;
    for (const item of activeProducts) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, [activeProducts]);

  const filteredProducts = useMemo(() => {
    const tierDef =
      PRICE_TIERS.find((t) => t.id === priceTier) ?? PRICE_TIERS[0];

    const list = activeProducts.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) {
        return false;
      }
      if (item.price < tierDef.min || item.price > tierDef.max) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => a.price - b.price || a.featuredOrder - b.featuredOrder);
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => b.price - a.price || a.featuredOrder - b.featuredOrder);
    } else {
      sorted.sort((a, b) => a.featuredOrder - b.featuredOrder);
    }

    return sorted;
  }, [activeProducts, activeCategory, priceTier, sortBy]);

  return (
    <div className="min-h-screen bg-[#F8F7F2] text-[#1C1816]">
      {/* Editorial Page Header & Outlined Cinzel JULIET Watermark */}
      <section
        aria-label="The Juliet Royal Collection Editorial Header"
        className="relative overflow-hidden border-b border-[#E6DFD5] bg-[#F8F7F2] py-16 sm:py-20 md:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
        >
          <span className="juliet-outline-text select-none whitespace-nowrap font-cinzel text-[24vw] sm:text-[20vw] md:text-[16.5vw] font-normal uppercase leading-none tracking-[0.18em] opacity-40">
            JULIET
          </span>
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-5 text-center sm:px-8">
          <span className="inline-block text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.22em] text-[#8C4A3B]">
            THE COMPLETE ARCHIVE &bull; {activeProducts.length} UNIQUE STYLES
          </span>

          <h1
            className="mt-3.5 font-cormorant font-normal text-[#1C1816]"
            style={{
              fontSize: "clamp(2.6rem, 5vw, 4.35rem)",
              lineHeight: 1.05,
            }}
          >
            The Juliet Royal Collection
          </h1>

          <p className="mx-auto mt-4 max-w-2xl font-sans text-sm sm:text-[15.5px] leading-relaxed text-[#6E635C]">
            Every garment in our heritage archive—from 140 GSM combed cotton
            embroidered nighties and drawstring kaftans to concealed-zip
            nursing silhouettes, piped pyjama sets, and bridal lace robes—mapped
            1-to-1 with complete specifications between ₹1,500 and ₹3,000.
          </p>
        </div>
      </section>

      {/* Filter, Price-Tier, Shuffle & Local Photo Picker Toolbar */}
      <section
        aria-label="Filter and sort collection"
        className="border-b border-[#E6DFD5] bg-[#F3EFE7]/75 py-5"
      >
        <div className="mx-auto max-w-[1440px] space-y-4 px-5 sm:px-8 lg:px-14">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Filter archive by category"
              className="flex flex-wrap items-center gap-2"
            >
              {filterTabs.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-[13px] font-medium tracking-[0.03em] transition-all duration-300 ${
                      isActive
                        ? "bg-[#1C1816] text-[#F8F7F2] shadow-sm"
                        : "border border-[#E6DFD5] bg-white text-[#6E635C] hover:border-[#8C4A3B]/50 hover:text-[#1C1816]"
                    }`}
                  >
                    <span>{category}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        isActive
                          ? "bg-[#8C4A3B] text-[#F8F7F2]"
                          : "bg-[#F3EFE7] text-[#6E635C]"
                      }`}
                    >
                      {categoryCounts[category] ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={multiFileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => handleFilesPicked(e.target.files)}
                className="hidden"
              />
              <input
                ref={folderInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => handleFilesPicked(e.target.files)}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => folderInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD5] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1816] transition-colors hover:border-[#8C4A3B] hover:text-[#8C4A3B]"
              >
                <FolderOpen className="h-3.5 w-3.5 text-[#8C4A3B]" strokeWidth={1.6} />
                <span>Load Photo Folder</span>
              </button>

              <button
                type="button"
                onClick={() => multiFileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD5] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1816] transition-colors hover:border-[#8C4A3B] hover:text-[#8C4A3B]"
              >
                <ImagePlus className="h-3.5 w-3.5 text-[#6E635C]" strokeWidth={1.6} />
                <span>Pick Photos</span>
              </button>

              {localPhotos && (
                <button
                  type="button"
                  onClick={handleResetLocalPhotos}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#8C4A3B]/40 bg-[#8C4A3B]/10 px-3 py-2 text-xs font-medium text-[#8C4A3B] transition-colors hover:bg-[#8C4A3B] hover:text-[#F8F7F2]"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Restore Archive ({diskProducts.length})</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#E6DFD5]/80 pt-3.5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="mr-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[#6E635C]">
                Price Tier:
              </span>
              {PRICE_TIERS.map((tier) => {
                const active = priceTier === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPriceTier(tier.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? "border border-[#8C4A3B] bg-[#8C4A3B] text-[#F8F7F2]"
                        : "border border-[#E6DFD5] bg-white/85 text-[#6E635C] hover:border-[#8C4A3B]/50 hover:text-[#1C1816]"
                    }`}
                  >
                    {tier.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
              <span className="text-xs text-[#6E635C]">
                Showing{" "}
                <strong className="font-medium text-[#1C1816]">
                  {filteredProducts.length}
                </strong>{" "}
                of {activeProducts.length} Unique Styles
              </span>

              <button
                type="button"
                onClick={() => setShuffleRound((r) => r + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD5] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1816] transition-colors hover:border-[#8C4A3B] hover:text-[#8C4A3B]"
              >
                <Shuffle className="h-3.5 w-3.5 text-[#8C4A3B]" strokeWidth={1.6} />
                <span>Shuffle Prices (₹1.5k–₹3k)</span>
              </button>

              {shuffleRound > 0 && (
                <button
                  type="button"
                  onClick={() => setShuffleRound(0)}
                  className="text-xs font-medium text-[#8C4A3B] underline-offset-4 hover:underline"
                >
                  Reset Prices
                </button>
              )}

              <div className="relative">
                <select
                  aria-label="Sort collection items"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as ArchiveSort)}
                  className="appearance-none rounded-xl border border-[#E6DFD5] bg-white py-1.5 pl-3.5 pr-8 text-xs font-medium text-[#1C1816] transition-colors hover:border-[#8C4A3B] focus:border-[#8C4A3B] focus:outline-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Sort: Price: Low to High</option>
                  <option value="price-desc">Sort: Price: High to Low</option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E635C]"
                  strokeWidth={1.6}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Responsive Product Grid Using Unclipped ProductCard */}
      <section
        aria-label="Collection Product Grid"
        className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 md:py-16 lg:px-14"
      >
        {filteredProducts.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-[20px] border border-[#E6DFD5] bg-white p-12 text-center shadow-[0_18px_40px_rgba(28,24,22,0.08)]">
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E635C]">
              No Matching Pieces
            </span>
            <h2 className="mt-2 font-cormorant text-3xl font-normal text-[#1C1816]">
              No styles found in this filter tier
            </h2>
            <p className="mt-2 text-sm text-[#6E635C]">
              Reset the category or price-tier filter to view all{" "}
              {activeProducts.length} unique Juliet Royal pieces.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("All");
                setPriceTier("all");
              }}
              className="mt-6 rounded-xl bg-[#1C1816] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B]"
            >
              Show Complete Collection
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
