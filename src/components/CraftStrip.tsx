"use client";

import React from "react";
import { Feather, Sparkles, Pocket, Droplets } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const CRAFT_PILLARS = [
  {
    icon: Feather,
    title: "100% Pure Combed Cotton",
    description:
      "Breathable, pre-shrunk weaves for all-season Indian weather.",
  },
  {
    icon: Sparkles,
    title: "Hand-Crafted Yoke Embroidery",
    description:
      "Traditional threadwork and warp-knitted lace finishes.",
  },
  {
    icon: Pocket,
    title: "Thoughtful Daily Utility",
    description:
      "Deep right-side pockets and smooth front-open button/zip plackets.",
  },
  {
    icon: Droplets,
    title: "Skin-Friendly Heritage Dyes",
    description:
      "Authentic block prints that stay soft wash after wash.",
  },
];

export default function CraftStrip() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="craft"
      aria-label="Craftsmanship and Fabric Story"
      className="border-y border-[#E6DFD5] bg-[#F3EFE7] py-16 md:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {CRAFT_PILLARS.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.75,
                  delay: index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex flex-col items-start"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-[#E6DFD5] bg-[#F8F7F2] text-[#8C4A3B]">
                  <Icon className="h-5 w-5" strokeWidth={1.25} />
                </div>
                <h2 className="font-cormorant text-xl sm:text-[22px] font-medium leading-snug text-[#1C1816]">
                  {pillar.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#6E635C]">
                  {pillar.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
