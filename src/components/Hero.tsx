"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

export default function Hero() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="top"
      className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-[#F8F7F2]"
      aria-label="Juliet Royal Creations Editorial Hero"
    >
      {/* Full-bleed Background Portrait */}
      <div className="absolute inset-0 overflow-hidden">
        <Image
          src="/images/hero-clean.png"
          alt="Indian model in a rose-terracotta hand-embroidered pure cotton nighty by Juliet Royal Creations in a sunlit bedroom"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center md:object-right-top"
        />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 flex h-full w-full flex-col justify-end md:justify-between pl-4 pr-5 pt-28 pb-9 sm:pl-5 sm:pr-8 sm:pb-12 md:pl-6 md:pt-32 md:pb-14 lg:pl-7 lg:pr-14">
        {/* Top spacer on desktop to keep editorial copy vertically centered */}
        <div className="hidden md:block" aria-hidden="true" />

        {/* Left-Aligned Editorial Block */}
        <motion.div
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }
          }
          animate={
            prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
          }
          transition={{
            duration: 0.85,
            delay: prefersReducedMotion ? 0.1 : 1.45,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mb-7 md:my-auto max-w-[360px] lg:max-w-[400px]"
        >
          <h1
            className="font-cormorant font-normal text-[#1C1816] tracking-[-0.01em]"
            style={{
              fontSize: "clamp(2.45rem, 3.6vw, 3.75rem)",
              lineHeight: 1.05,
            }}
          >
            Candid Comfort,
            <br />
            Timeless Elegance
          </h1>
          <p className="mt-4 md:mt-5 max-w-[320px] lg:max-w-[345px] font-sans text-sm sm:text-[16px] leading-relaxed text-[#4A403A]">
            Experience the gentle touch of printed cotton and hand-crafted
            embroidery.
          </p>
        </motion.div>

        {/* Bottom-Left Single Frosted Glass CTA */}
        <motion.div
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }
          }
          animate={
            prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
          }
          transition={{
            duration: 0.8,
            delay: prefersReducedMotion ? 0.15 : 1.65,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="flex items-center"
        >
          <Link
            href="/collection"
            className="frosted-cta inline-flex items-center justify-center rounded-xl bg-white/75 backdrop-blur-md border border-white/70 px-7 py-3.5 text-[14px] font-medium tracking-[0.03em] text-[#1C1816] shadow-sm transition-all duration-300 hover:bg-white hover:shadow-md hover:text-[#8C4A3B]"
          >
            Explore the Collection
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
