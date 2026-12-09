"use client";

import React, { useMemo, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { StoreCategory, buildCategoryCarousel } from "@/data/products";
import { useShop } from "@/context/ShopContext";
import CatalogImage from "@/components/CatalogImage";

interface CategoryCarouselProps {
  activeCategory: StoreCategory;
  onSelectCategory: (category: StoreCategory) => void;
}

export default function CategoryCarousel({
  activeCategory,
  onSelectCategory,
}: CategoryCarouselProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { products } = useShop();

  const carouselItems = useMemo(
    () => buildCategoryCarousel(products),
    [products]
  );

  const getCategoryCount = (category: StoreCategory): number => {
    if (category === "All Nightwear") return products.length;
    return products.filter((p) => p.category === category).length;
  };

  const scrollByAmount = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const offset = direction === "left" ? -320 : 320;
    scrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div className="mb-3.5 flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E635C]">
          Shop by Silhouette
        </span>
        <div className="hidden sm:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollByAmount("left")}
            aria-label="Scroll categories left"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E6DFD5] bg-white text-[#1C1816] transition-colors hover:border-[#8C4A3B] hover:text-[#8C4A3B]"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount("right")}
            aria-label="Scroll categories right"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E6DFD5] bg-white text-[#1C1816] transition-colors hover:border-[#8C4A3B] hover:text-[#8C4A3B]"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        role="tablist"
        aria-label="Nightwear categories"
        className="flex items-stretch gap-3 overflow-x-auto pb-2.5 pt-0.5 scrollbar-thin"
      >
        {carouselItems.map((item) => {
          const isActive = activeCategory === item.id;
          const count = getCategoryCount(item.id);

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(item.id)}
              className={`group flex shrink-0 items-center gap-3 rounded-2xl border p-2 pr-4 text-left transition-all duration-300 ${
                isActive
                  ? "border-[#8C4A3B] bg-white shadow-[0_12px_30px_rgba(28,24,22,0.08)]"
                  : "border-[#E6DFD5]/90 bg-white/80 hover:border-[#8C4A3B]/50 hover:bg-white"
              }`}
            >
              <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-[#E6DFD5]">
                <CatalogImage
                  primarySrc={item.thumbnail}
                  alt={item.label}
                  fill
                  sizes="56px"
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`whitespace-nowrap font-cormorant text-[17px] font-semibold leading-tight transition-colors ${
                      isActive
                        ? "text-[#1C1816]"
                        : "text-[#1C1816] group-hover:text-[#8C4A3B]"
                    }`}
                  >
                    {item.label}
                  </span>
                  <span
                    className={`inline-flex h-5 min-w-[22px] items-center justify-center rounded-full px-1.5 text-[10px] font-medium transition-colors ${
                      isActive
                        ? "bg-[#8C4A3B] text-[#F8F7F2]"
                        : "bg-[#F3EFE7] text-[#6E635C]"
                    }`}
                  >
                    {count}
                  </span>
                </div>
                <span className="mt-0.5 block whitespace-nowrap text-[11px] text-[#6E635C]">
                  {item.subtitle}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
