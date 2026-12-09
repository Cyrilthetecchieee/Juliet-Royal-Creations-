"use client";

import React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useShop } from "@/context/ShopContext";

export default function GiftSpotlight() {
  const prefersReducedMotion = useReducedMotion();
  const { products, openQuickView } = useShop();

  const giftBoxProduct =
    products.find((p) => p.category === "Gift Boxes") ??
    PRODUCTS[PRODUCTS.length - 1];

  return (
    <section
      id="gifting"
      aria-label="Festive Gift Box Editorial Spotlight"
      className="bg-[#F8F7F2] pb-24 md:pb-32 px-5 sm:px-6"
    >
      <motion.div
        initial={
          prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 28 }
        }
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-6xl overflow-hidden rounded-[24px] border border-[#E6DFD5] bg-[#F3EFE7] p-6 sm:p-10 md:p-14"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: White-Framed Gift Box Flat-Lay */}
          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() => openQuickView(giftBoxProduct)}
              aria-label="Open Juliet Royal Festive Gift Box details"
              className="group block w-full rounded-[20px] bg-white p-3 shadow-[0_20px_50px_rgba(28,24,22,0.08)] transition-transform duration-500 hover:-translate-y-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A3B]"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[12px] bg-[#F8F7F2]">
                <Image
                  src="/images/look-4-giftbox.png"
                  alt="Flat-lay of linen-textured Juliet Royal Creations festive gift box with two folded embroidered cotton nighties and dusty-rose satin ribbon"
                  fill
                  sizes="(max-width: 1024px) 90vw, 38vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </button>
          </div>

          {/* Right Column: Editorial Gifting Story */}
          <div className="lg:col-span-7 flex flex-col items-start">
            <span className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.18em] text-[#6E635C]">
              THE ART OF GIFTING
            </span>

            <h2
              className="mt-3.5 font-cormorant font-normal text-[#1C1816]"
              style={{
                fontSize: "clamp(2.35rem, 4vw, 3.6rem)",
                lineHeight: 1.06,
              }}
            >
              Wrapped in Warmth &amp; Grace
            </h2>

            <p className="mt-5 max-w-xl text-[15px] sm:text-base leading-relaxed text-[#6E635C]">
              Thoughtfully composed for bridal trousseaus, festive homecomings,
              and cherished milestones. Each keepsake linen-textured box cradles
              a pair of our finest block-printed, hand-embroidered pure cotton
              nighties—bound in dusty-rose satin ribbon with a botanical garment
              care card.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 w-full max-w-lg border-y border-[#E6DFD5] py-5">
              <div>
                <span className="block text-[11px] uppercase tracking-[0.18em] text-[#6E635C]">
                  Presentation
                </span>
                <span className="mt-1 block font-cormorant text-lg font-medium text-[#1C1816]">
                  Gold-Foiled Linen Box &amp; Ribbon
                </span>
              </div>
              <div>
                <span className="block text-[11px] uppercase tracking-[0.18em] text-[#6E635C]">
                  Inside the Set
                </span>
                <span className="mt-1 block font-cormorant text-lg font-medium text-[#1C1816]">
                  2 Embroidered Pure Cotton Nighties
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => openQuickView(giftBoxProduct)}
                className="inline-flex items-center gap-2.5 rounded-xl bg-[#1C1816] px-7 py-3.5 text-sm font-medium tracking-[0.04em] text-[#F8F7F2] transition-colors duration-300 hover:bg-[#8C4A3B]"
              >
                Shop Gift Boxes
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>

              <span className="text-xs tracking-[0.04em] text-[#6E635C]">
                {giftBoxProduct.formattedPrice} &bull; Complimentary Pan-India Delivery
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
