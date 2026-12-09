"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useShop } from "@/context/ShopContext";

const COLLECTION_NAV_LINKS = [
  { label: "Home", href: "/", active: false },
  { label: "Collection", href: "/collection", active: true },
];

export default function CollectionNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems, openCart } = useShop();

  return (
    <header className="sticky inset-x-0 top-0 z-40 border-b border-[#E6DFD5] bg-[#F8F7F2]/90 py-4 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-14">
        {/* Stacked Brand Wordmark linking back to main landing page */}
        <Link
          href="/"
          className="group flex flex-col items-start focus:outline-none"
          aria-label="Juliet Royal Creations Home"
        >
          <span className="font-cinzel text-2xl leading-none tracking-[0.1em] text-[#1C1816] transition-colors duration-300 group-hover:text-[#8C4A3B]">
            JULIET
          </span>
          <span className="mt-1 font-cinzel text-[9px] leading-none tracking-[0.26em] text-[#6E635C]">
            ROYAL CREATIONS
          </span>
        </Link>

        {/* Navigation Links + Shopping Bag Trigger */}
        <div className="flex items-center gap-6 lg:gap-9">
          <nav
            aria-label="Collection Primary Navigation"
            className="hidden md:flex items-center gap-7 lg:gap-9"
          >
            {COLLECTION_NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                aria-current={link.active ? "page" : undefined}
                className={`relative py-1 text-[13px] tracking-[0.05em] transition-colors duration-300 hover:text-[#8C4A3B] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:bg-[#8C4A3B] after:transition-all after:duration-300 hover:after:w-full ${
                  link.active
                    ? "font-medium text-[#8C4A3B] after:w-full"
                    : "font-normal text-[#1C1816]/85 after:w-0"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Shopping bag with ${totalItems} items`}
              className="group relative flex items-center gap-2 rounded-full border border-[#E6DFD5] bg-white px-4 py-2 text-[#1C1816] shadow-sm transition-all duration-300 hover:border-[#8C4A3B]/50"
            >
              <ShoppingBag
                className="h-4 w-4 text-[#1C1816] transition-colors duration-300 group-hover:text-[#8C4A3B]"
                strokeWidth={1.4}
              />
              <span className="hidden sm:inline text-[11px] uppercase tracking-[0.16em] text-[#1C1816]">
                Bag
              </span>
              <span
                className={`flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-medium transition-colors duration-300 ${
                  totalItems > 0
                    ? "bg-[#8C4A3B] text-[#F8F7F2]"
                    : "bg-[#F3EFE7] text-[#6E635C]"
                }`}
              >
                {totalItems}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-[#E6DFD5] bg-white text-[#1C1816]"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            aria-label="Mobile Navigation"
            className="overflow-hidden border-t border-[#E6DFD5] bg-[#F8F7F2] md:hidden"
          >
            <div className="flex flex-col space-y-3 px-6 py-5">
              {COLLECTION_NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-1 font-cormorant text-2xl font-medium ${
                    link.active ? "text-[#8C4A3B]" : "text-[#1C1816]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
