"use client";

import React, { useState } from "react";
import { ArrowUpRight, Heart, ShoppingBag, Star } from "lucide-react";
import { Product, SizeOption } from "@/data/products";
import { useShop } from "@/context/ShopContext";
import CatalogImage from "@/components/CatalogImage";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { openQuickView, addToBag, toggleWishlist, isWishlisted } = useShop();
  const [selectedSize, setSelectedSize] = useState<SizeOption>(
    product.sizes[1] ?? product.sizes[0] ?? "M"
  );
  const wishlisted = isWishlisted(product.id);

  const handleWishlistClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    addToBag(product, selectedSize, 1, { openDrawer: false, showToast: true });
  };

  return (
    <article className="group flex h-auto flex-col rounded-[20px] border border-[#E6DFD5] bg-white p-3 shadow-[0_18px_40px_rgba(28,24,22,0.06)] transition-all duration-500 hover:border-[#8C4A3B]/40 hover:shadow-[0_22px_48px_rgba(28,24,22,0.10)]">
      {/* 3:4 Framed Image (object-cover object-top) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => openQuickView(product, selectedSize)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openQuickView(product, selectedSize);
          }
        }}
        aria-label={`View full details for ${product.title}`}
        className="relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-[14px] bg-[#E6DFD5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A3B]"
      >
        <CatalogImage
          primarySrc={product.image}
          alt={product.title}
          fill
          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 23vw"
          className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />

        {/* Top-Left Category / Feature Pill */}
        <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-[#F8F7F2]/92 px-2.5 py-1 text-[9.5px] sm:text-[10px] font-medium uppercase tracking-[0.14em] text-[#1C1816] shadow-sm backdrop-blur-sm">
          {product.pillBadge}
        </span>

        {/* Top-Right Wishlist Heart Toggle */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-pressed={wishlisted}
          aria-label={
            wishlisted
              ? `Remove ${product.title} from wishlist`
              : `Save ${product.title} to wishlist`
          }
          className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#1C1816] shadow-sm backdrop-blur-sm transition-transform duration-200 hover:scale-105 hover:bg-white"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              wishlisted
                ? "fill-[#8C4A3B] text-[#8C4A3B]"
                : "text-[#1C1816] hover:text-[#8C4A3B]"
            }`}
            strokeWidth={1.6}
          />
        </button>

        {/* Bottom-Left Rating Pill */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-1 text-[10.5px] font-medium text-[#1C1816] shadow-sm backdrop-blur-sm">
          <Star className="h-3 w-3 fill-[#8C4A3B] text-[#8C4A3B]" />
          <span>{product.rating.toFixed(1)}</span>
          <span className="text-[#6E635C]/70">|</span>
          <span className="text-[#6E635C]">{product.reviewCount}</span>
        </div>
      </div>

      {/* Product Details Below Image — h-auto, clean vertical stack with gap-1.5, zero clipping */}
      <div className="flex flex-1 flex-col justify-between px-1 pt-3.5 pb-0.5">
        <div className="flex flex-col gap-1.5">
          {/* Micro-label: {fabricShort} + {closureAndUtility} */}
          <p className="text-[10.5px] font-medium uppercase tracking-[0.11em] leading-snug text-[#6E635C]">
            {product.fabricShort} &bull; {product.closureAndUtility}
          </p>

          {/* Serif Product Title (Cormorant Garamond, 2-line clamp max, never cut off mid-word) */}
          <h3>
            <button
              type="button"
              onClick={() => openQuickView(product, selectedSize)}
              className="line-clamp-2 w-full break-normal text-left font-cormorant text-[19px] sm:text-[20px] font-medium leading-[1.2] text-[#1C1816] transition-colors duration-200 hover:text-[#8C4A3B] focus:outline-none"
            >
              {product.title}
            </button>
          </h3>

          {/* Sleeve & Length Spec */}
          <p className="text-xs leading-snug text-[#6E635C]">
            {product.sleeveAndLength}
          </p>

          {/* Price Row */}
          <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
            <span className="font-sans text-base font-semibold text-[#1C1816]">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            <span className="font-sans text-xs text-[#6E635C] line-through">
              ₹{product.mrp.toLocaleString("en-IN")}
            </span>
            <span className="rounded-full bg-[#8C4A3B]/10 px-2 py-0.5 font-sans text-[10.5px] font-medium tracking-[0.04em] text-[#8C4A3B]">
              {product.discountPercent}% OFF
            </span>
          </div>
        </div>

        {/* Available Sizes Row (S M L XL 2XL 3XL) + View Full Details & Quick Add */}
        <div className="mt-3.5 flex flex-col gap-2.5 border-t border-[#E6DFD5]/80 pt-3">
          <div
            className="grid grid-cols-6 gap-1"
            role="group"
            aria-label={`Available sizes for ${product.title}`}
          >
            {product.sizes.map((size) => {
              const isSelected = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedSize(size)}
                  className={`rounded-lg py-1 text-[10.5px] font-medium tracking-[0.04em] transition-colors ${
                    isSelected
                      ? "bg-[#1C1816] text-[#F8F7F2]"
                      : "border border-[#E6DFD5] bg-[#F8F7F2] text-[#1C1816] hover:border-[#8C4A3B]"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openQuickView(product, selectedSize)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] py-2 px-3 text-xs font-medium text-[#1C1816] transition-colors hover:border-[#8C4A3B] hover:bg-white hover:text-[#8C4A3B]"
            >
              <span>View Full Details</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={handleQuickAdd}
              aria-label={`Quick add ${product.title} size ${selectedSize} to bag`}
              title={`Add size ${selectedSize} to Bag`}
              className="inline-flex h-[34px] items-center justify-center gap-1 rounded-xl bg-[#1C1816] px-3 text-xs font-medium text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B]"
            >
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>+{selectedSize}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
