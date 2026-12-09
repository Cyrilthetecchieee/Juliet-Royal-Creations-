"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ShoppingBag, X } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import CatalogImage from "@/components/CatalogImage";

export default function BagToast() {
  const { toast, dismissToast, openCart, totalItems, hasBundleDiscount } =
    useShop();
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          role="status"
          aria-live="polite"
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 20, scale: 0.97 }
          }
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 1, y: 0, scale: 1 }
          }
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 12, scale: 0.98 }
          }
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-[#E6DFD5] bg-white/95 p-3.5 shadow-[0_24px_60px_rgba(28,24,22,0.16)] backdrop-blur-md"
        >
          <div className="flex items-start gap-3">
            <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-[#F3EFE7]">
              <CatalogImage
                primarySrc={toast.product.image}
                alt={toast.product.title}
                fill
                sizes="56px"
                className="object-cover object-top"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#8C4A3B]">
                <Check className="h-3 w-3" strokeWidth={2} />
                <span>Added to Bag</span>
              </div>

              <p className="mt-0.5 truncate font-cormorant text-[17px] font-medium leading-snug text-[#1C1816]">
                {toast.product.title}
              </p>

              <p className="mt-0.5 text-xs text-[#6E635C]">
                Size <span className="font-medium text-[#1C1816]">{toast.size}</span>{" "}
                &bull; {toast.product.formattedPrice}
              </p>

              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#6E635C]">
                  {hasBundleDiscount
                    ? "Extra 10% bundle savings unlocked"
                    : totalItems === 1
                    ? "Add 1 more style for 10% off"
                    : `${totalItems} styles in bag`}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    dismissToast();
                    openCart();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#1C1816] px-2.5 py-1 text-[11px] font-medium tracking-[0.04em] text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B]"
                >
                  <ShoppingBag className="h-3 w-3" strokeWidth={1.6} />
                  View Bag
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="shrink-0 rounded-full p-1 text-[#6E635C] transition-colors hover:bg-[#F3EFE7] hover:text-[#1C1816]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
