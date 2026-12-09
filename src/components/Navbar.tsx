"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useShop } from "@/context/ShopContext";

interface NavLinkItem {
  label: string;
  href: string;
}

const NAV_LINKS: NavLinkItem[] = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Collection",
    href: "/collection",
  },
];

interface NavbarProps {
  forceSolid?: boolean;
}

export default function Navbar({ forceSolid = false }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { totalItems, openCart } = useShop();
  const prefersReducedMotion = useReducedMotion();
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    link: NavLinkItem
  ) => {
    setMobileMenuOpen(false);
    if (pathname === link.href) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  };

  const isSolid = forceSolid || scrolled || mobileMenuOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        isSolid
          ? "border-b border-[#E6DFD5] bg-[#F8F7F2]/88 py-3.5 backdrop-blur-md"
          : "border-b border-transparent bg-transparent py-5 md:py-6"
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-14">
        {/* Stacked Brand Logo */}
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

        {/* Desktop Links (Home, Collection) + Shopping Bag */}
        <div className="flex items-center gap-6 lg:gap-9">
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 lg:gap-9"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link)}
                aria-current={pathname === link.href ? "page" : undefined}
                className={`relative py-1 text-[13px] tracking-[0.05em] transition-colors duration-300 hover:text-[#8C4A3B] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:bg-[#8C4A3B] after:transition-all after:duration-300 hover:after:w-full ${
                  pathname === link.href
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
              className="group relative flex items-center gap-2 rounded-full border border-[#E6DFD5]/90 bg-white/75 px-3.5 py-2 text-[#1C1816] backdrop-blur-sm transition-all duration-300 hover:border-[#8C4A3B]/40 hover:bg-white"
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

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={
                mobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={mobileMenuOpen}
              className="flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-[#E6DFD5] bg-white/75 text-[#1C1816] backdrop-blur-sm transition-colors hover:bg-white"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Sheet */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Mobile Navigation"
            className="overflow-hidden border-t border-[#E6DFD5] bg-[#F8F7F2]/95 backdrop-blur-md md:hidden"
          >
            <div className="flex flex-col space-y-3 px-6 py-5">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link)}
                  className={`py-1 font-cormorant text-2xl font-medium transition-colors hover:text-[#8C4A3B] ${
                    pathname === link.href ? "text-[#8C4A3B]" : "text-[#1C1816]"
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
