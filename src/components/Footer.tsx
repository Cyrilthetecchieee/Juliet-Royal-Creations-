"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { StoreCategory } from "@/data/products";
import { useShop } from "@/context/ShopContext";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const { setActiveCategory } = useShop();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  const handleFilterLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    category: StoreCategory
  ) => {
    e.preventDefault();
    setActiveCategory(category);
    const el = document.querySelector("#collection");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className="border-t border-[#E6DFD5] bg-[#F3EFE7] text-[#1C1816]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Brand Wordmark & Newsletter */}
          <div className="flex flex-col items-start lg:col-span-5">
            <Link href="/" className="flex flex-col items-start">
              <span className="font-cinzel text-2xl sm:text-[26px] leading-none tracking-[0.1em] text-[#1C1816]">
                JULIET
              </span>
              <span className="mt-1.5 font-cinzel text-[9px] leading-none tracking-[0.26em] text-[#6E635C]">
                ROYAL CREATIONS
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#6E635C]">
              Heritage Indian nightwear and loungewear crafted in 100% pure
              combed cotton, soft rayon, and heirloom cotton-lace—celebrating
              unhurried rituals of rest.
            </p>

            {/* Join the Royal Edit Newsletter */}
            <div className="mt-8 w-full max-w-sm">
              <label
                htmlFor="royal-edit-email"
                className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E635C]"
              >
                Join the Royal Edit
              </label>

              {subscribed ? (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#8C4A3B]/30 bg-[#F8F7F2] px-4 py-3 text-xs text-[#1C1816]">
                  <Check className="h-4 w-4 text-[#8C4A3B]" strokeWidth={1.6} />
                  <span>
                    Thank you. You are subscribed to private seasonal previews.
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="mt-3 flex items-center overflow-hidden rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] p-1 transition-colors focus-within:border-[#8C4A3B]"
                >
                  <input
                    id="royal-edit-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full min-w-0 bg-transparent px-3 py-2 text-sm text-[#1C1816] placeholder-[#6E635C]/70 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe to Join the Royal Edit"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1C1816] text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B]"
                  >
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* 3 Clean Link Columns: Shop, Care & Sizing, Boutique */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {/* Column 1: Shop */}
            <div>
              <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E635C]">
                Shop Nightwear
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#1C1816]/85">
                <li>
                  <Link
                    href="/collection"
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    The Complete Collection Archive
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop"
                    onClick={() => setActiveCategory("All Nightwear")}
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    All 40 Unique Styles
                  </Link>
                </li>
                <li>
                  <a
                    href="#collection"
                    onClick={(e) => handleFilterLink(e, "Cotton Nighties")}
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    Cotton Nighties
                  </a>
                </li>
                <li>
                  <a
                    href="#collection"
                    onClick={(e) => handleFilterLink(e, "Kaftan Nighties")}
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    Kaftan Nighties
                  </a>
                </li>
                <li>
                  <a
                    href="#collection"
                    onClick={(e) => handleFilterLink(e, "Full Open & Feeding")}
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    Full Open &amp; Feeding
                  </a>
                </li>
                <li>
                  <a
                    href="#collection"
                    onClick={(e) => handleFilterLink(e, "Loungewear Sets")}
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    Loungewear Sets
                  </a>
                </li>
                <li>
                  <a
                    href="#collection"
                    onClick={(e) => handleFilterLink(e, "Satin & Robe Sets")}
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    Satin &amp; Robe Sets
                  </a>
                </li>
                <li>
                  <a
                    href="#collection"
                    onClick={(e) => handleFilterLink(e, "Gift Boxes")}
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    Gift Boxes
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 2: Care & Sizing */}
            <div>
              <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E635C]">
                Care &amp; Sizing
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#1C1816]/85">
                <li>
                  <a
                    href="#collection"
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    S – 3XL Relaxed Fit Guide
                  </a>
                </li>
                <li>
                  <a
                    href="/#craft"
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    Pure Cotton Wash Care
                  </a>
                </li>
                <li>
                  <a
                    href="#collection"
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    Buy 2, Save 10% Bundle
                  </a>
                </li>
                <li>
                  <a
                    href="/#gifting"
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    Trousseau &amp; Bulk Gifting
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Boutique */}
            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E635C]">
                Boutique
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#1C1816]/85">
                <li>
                  <a
                    href="/#collage"
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    The Heritage Lookbook
                  </a>
                </li>
                <li>
                  <a
                    href="/#craft"
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    Artisan Threadwork
                  </a>
                </li>
                <li>
                  <span className="text-[#6E635C]">
                    Mon &ndash; Sat, 10 AM &ndash; 7 PM IST
                  </span>
                </li>
                <li>
                  <Link
                    href="/track"
                    className="font-medium text-[#8C4A3B] transition-colors hover:text-[#1C1816]"
                  >
                    Track Your Order
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/orders"
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    Atelier Shipping Console
                  </Link>
                </li>
                <li>
                  <a
                    href="mailto:concierge@julietroyal.in"
                    className="transition-colors hover:text-[#8C4A3B]"
                  >
                    concierge@julietroyal.in
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Hairline & Copyright */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#E6DFD5] pt-7 text-xs text-[#6E635C] sm:flex-row">
          <p>&copy; 2026 Juliet Royal Creations. Crafted in India.</p>
          <p className="text-[10px] uppercase tracking-[0.12em]">
            100% Pure Combed Cotton &bull; S to 3XL Heritage Comfort
          </p>
        </div>
      </div>
    </footer>
  );
}
