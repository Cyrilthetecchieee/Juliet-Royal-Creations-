"use client";

import React, { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { PRODUCTS } from "@/data/products";
import { useShop } from "@/context/ShopContext";

export default function EditorialCollage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { openQuickView } = useShop();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const driftRight = useTransform(scrollYProgress, [0, 1], [-30, 30]);
  const driftLeft = useTransform(scrollYProgress, [0, 1], [30, -30]);

  const leftProduct = PRODUCTS[0];
  const centerProduct = PRODUCTS[1];
  const rightProduct = PRODUCTS[2];

  return (
    <section
      id="collage"
      ref={sectionRef}
      aria-label="The Juliet Editorial Lookbook Collage"
      className="relative overflow-hidden bg-[#F8F7F2] py-28 md:py-36"
    >
      {/* Background Outlined Giant Typography Layer (z-0, pointer-events-none) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-between py-12 md:py-16 overflow-hidden"
      >
        <motion.div
          style={{ x: prefersReducedMotion ? 0 : driftRight }}
          className="juliet-outline-text whitespace-nowrap font-cinzel text-[17vw] sm:text-[14vw] md:text-[11vw] font-normal uppercase leading-[0.95] tracking-[0.12em] opacity-75"
        >
          JULIET
        </motion.div>

        <motion.div
          style={{ x: prefersReducedMotion ? 0 : driftLeft }}
          className="juliet-outline-text whitespace-nowrap font-cinzel text-[18vw] sm:text-[15vw] md:text-[12.5vw] font-normal uppercase leading-[0.95] tracking-[0.48em] pl-[0.48em] opacity-75"
        >
          JULIET
        </motion.div>

        <motion.div
          style={{ x: prefersReducedMotion ? 0 : driftRight }}
          className="juliet-outline-text whitespace-nowrap font-cinzel text-[17vw] sm:text-[14vw] md:text-[11vw] font-normal uppercase leading-[0.95] tracking-[0.12em] opacity-75"
        >
          JULIET
        </motion.div>
      </div>

      {/* Foreground 3-Column White-Framed Gallery Cards (z-10) */}
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8 lg:gap-10 items-center">
          {/* Left Card */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 28 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col"
          >
            <div className="mb-3 flex items-center justify-start px-1">
              <span className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.18em] text-[#6E635C]">
                NEW ARRIVAL
              </span>
            </div>

            <button
              type="button"
              onClick={() => openQuickView(leftProduct)}
              aria-label={`View ${leftProduct.title}`}
              className="group block w-full text-left rounded-[20px] bg-white p-3 shadow-[0_20px_50px_rgba(28,24,22,0.08)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_26px_58px_rgba(28,24,22,0.11)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A3B]"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[12px] bg-[#F3EFE7]">
                <Image
                  src="/images/look-1-nighty.png"
                  alt="Full-length rose-madder block-print pure cotton nighty with notched embroidered neckline"
                  fill
                  sizes="(max-width: 768px) 92vw, 33vw"
                  className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </button>

            <div className="mt-3 flex items-center justify-start px-1">
              <span className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.18em] text-[#6E635C]">
                NEW ARRIVAL
              </span>
            </div>
          </motion.div>

          {/* Center Card */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 36 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{
              duration: 0.85,
              delay: 0.12,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-col"
          >
            {/* Invisible spacer on desktop to keep the 3 cards vertically aligned while micro-labels flank left & right */}
            <div
              className="mb-3 hidden md:flex items-center px-1 opacity-0 select-none"
              aria-hidden="true"
            >
              <span className="text-[12px] tracking-[0.18em]">LOUNGE</span>
            </div>

            <button
              type="button"
              onClick={() => openQuickView(centerProduct)}
              aria-label={`View ${centerProduct.title}`}
              className="group block w-full text-left rounded-[20px] bg-white p-3 shadow-[0_20px_50px_rgba(28,24,22,0.08)] transition-transform duration-500 hover:-translate-y-2 hover:shadow-[0_28px_60px_rgba(28,24,22,0.12)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A3B]"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[12px] bg-[#F3EFE7]">
                <Image
                  src="/images/look-2-lounge.png"
                  alt="Relaxed two-piece ochre and terracotta floral cotton loungewear set seated on a cane chair"
                  fill
                  sizes="(max-width: 768px) 92vw, 33vw"
                  className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </button>

            <div
              className="mt-3 hidden md:flex items-center px-1 opacity-0 select-none"
              aria-hidden="true"
            >
              <span className="text-[12px] tracking-[0.18em]">LOUNGE</span>
            </div>
          </motion.div>

          {/* Right Card */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 28 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{
              duration: 0.85,
              delay: 0.22,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-col"
          >
            <div className="mb-3 flex items-center justify-end px-1">
              <span className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.18em] text-[#6E635C]">
                100% RICH COTTON
              </span>
            </div>

            <button
              type="button"
              onClick={() => openQuickView(rightProduct)}
              aria-label={`View ${rightProduct.title}`}
              className="group block w-full text-left rounded-[20px] bg-white p-3 shadow-[0_20px_50px_rgba(28,24,22,0.08)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_26px_58px_rgba(28,24,22,0.11)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C4A3B]"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[12px] bg-[#F3EFE7]">
                <Image
                  src="/images/look-3-detail.png"
                  alt="Macro close-up of floral cotton nighty showing cream lace trim, embroidered yoke, and buttoned front placket"
                  fill
                  sizes="(max-width: 768px) 92vw, 33vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </button>

            <div className="mt-3 flex items-center justify-end px-1">
              <span className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.18em] text-[#6E635C]">
                THE JULIET COLLECTION
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
