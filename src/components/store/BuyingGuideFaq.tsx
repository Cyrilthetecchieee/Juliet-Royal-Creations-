"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Ruler } from "lucide-react";
import { BUYING_GUIDE_FAQS, SIZE_CHART_ROWS } from "@/data/catalog";

export default function BuyingGuideFaq() {
  const [openId, setOpenId] = useState<string | null>(BUYING_GUIDE_FAQS[0].id);
  const [showSizeReference, setShowSizeReference] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="mt-20 rounded-[24px] border border-[#E6DFD5] bg-[#F3EFE7] p-6 sm:p-10 md:p-12">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E6DFD5] pb-7 md:flex-row md:items-end">
        <div>
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E635C]">
            Atelier Knowledge &amp; Fit Concierge
          </span>
          <h3
            className="mt-2 font-cormorant font-normal text-[#1C1816]"
            style={{
              fontSize: "clamp(1.9rem, 3vw, 2.75rem)",
              lineHeight: 1.08,
            }}
          >
            Nightwear Buying Guide &amp; FAQs
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setShowSizeReference((prev) => !prev)}
          aria-expanded={showSizeReference}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-[#E6DFD5] bg-white px-4 py-2.5 text-xs font-medium tracking-[0.05em] text-[#1C1816] transition-colors hover:border-[#8C4A3B] hover:text-[#8C4A3B] md:self-auto"
        >
          <Ruler className="h-3.5 w-3.5 text-[#8C4A3B]" strokeWidth={1.6} />
          {showSizeReference ? "Hide S – 3XL Fit Chart" : "View S – 3XL Fit Chart"}
        </button>
      </div>

      {/* Optional Expandable S - 3XL Indian Relaxed Fit Table */}
      <AnimatePresence initial={false}>
        {showSizeReference && (
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, height: "auto" }
            }
            exit={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }
            }
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-6 overflow-x-auto rounded-2xl border border-[#E6DFD5] bg-white p-4 sm:p-5">
              <p className="mb-3 text-xs text-[#6E635C]">
                All measurements are garment-ready body fit ranges in inches with
                relaxed lounge ease built in:
              </p>
              <table className="w-full min-w-[480px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E6DFD5] text-[10px] uppercase tracking-[0.16em] text-[#6E635C]">
                    <th className="pb-2.5 font-medium">Size</th>
                    <th className="pb-2.5 font-medium">Bust</th>
                    <th className="pb-2.5 font-medium">Hip Ease</th>
                    <th className="pb-2.5 font-medium">Maxi Length</th>
                    <th className="pb-2.5 font-medium">Pyjama Inseam</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DFD5]/70 text-[#1C1816]">
                  {SIZE_CHART_ROWS.map((row) => (
                    <tr key={row.size}>
                      <td className="py-2.5 font-medium">{row.size}</td>
                      <td className="py-2.5 text-[#6E635C]">{row.bust}</td>
                      <td className="py-2.5 text-[#6E635C]">{row.hip}</td>
                      <td className="py-2.5 text-[#6E635C]">{row.maxiLength}</td>
                      <td className="py-2.5 text-[#6E635C]">{row.suitInseam}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expandable FAQ Accordion */}
      <div className="mt-4 divide-y divide-[#E6DFD5]">
        {BUYING_GUIDE_FAQS.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="py-4 sm:py-5">
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                aria-expanded={isOpen}
                className="flex w-full items-start justify-between gap-4 text-left"
              >
                <div>
                  <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#8C4A3B]">
                    {item.categoryTag}
                  </span>
                  <h4 className="mt-1 font-cormorant text-xl sm:text-[22px] font-medium leading-snug text-[#1C1816]">
                    {item.question}
                  </h4>
                </div>
                <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E6DFD5] bg-white text-[#1C1816] transition-colors">
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-[#8C4A3B]" : ""
                    }`}
                    strokeWidth={1.5}
                  />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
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
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="pt-3 pr-8 text-sm sm:text-[15px] leading-relaxed text-[#6E635C]">
                      {item.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
