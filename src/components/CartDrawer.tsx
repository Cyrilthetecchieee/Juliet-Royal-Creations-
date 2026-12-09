"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Minus,
  PackageSearch,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  BUNDLE_MIN_ITEMS,
  FREE_SHIPPING_THRESHOLD,
  formatINR,
} from "@/data/catalog";
import { useShop } from "@/context/ShopContext";
import CatalogImage from "@/components/CatalogImage";
import DeliveryPromiseWidget from "@/components/commerce/DeliveryPromiseWidget";

export default function CartDrawer() {
  const {
    cart,
    totalItems,
    subtotal,
    mrpSubtotal,
    hasBundleDiscount,
    bundleDiscount,
    finalTotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
  } = useShop();

  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isCartOpen) {
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCartOpen, closeCart]);

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - finalTotal
  );
  const shippingProgress = Math.min(
    100,
    Math.round((finalTotal / FREE_SHIPPING_THRESHOLD) * 100)
  );
  const itemsNeededForBundle = Math.max(0, BUNDLE_MIN_ITEMS - totalItems);
  const brandOfferSavings = Math.max(0, mrpSubtotal - subtotal);
  const totalSavings = Math.max(0, mrpSubtotal - finalTotal);

  const handleCheckout = () => {
    closeCart();
    router.push("/checkout");
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shopping-bag-heading"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={closeCart}
            className="fixed inset-0 bg-[#1C1816]/40 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Slide-Over Panel */}
          <motion.aside
            initial={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E6DFD5] bg-[#F8F7F2] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E6DFD5] px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="shopping-bag-heading"
                  className="font-cormorant text-2xl font-medium text-[#1C1816]"
                >
                  Your Shopping Bag
                </h2>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E635C]">
                  {totalItems} {totalItems === 1 ? "Piece" : "Pieces"} Selected
                </p>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close shopping bag"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DFD5] bg-white text-[#1C1816] transition-colors hover:border-[#8C4A3B] hover:text-[#8C4A3B]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Free Shipping Progress Bar + Buy 2 Save 10% Tracker */}
            {cart.length > 0 && (
              <div className="space-y-2.5 border-b border-[#E6DFD5] bg-[#F3EFE7] px-5 py-3.5 sm:px-6">
                {/* Free Shipping Progress */}
                <div>
                  <div className="flex items-center justify-between text-xs text-[#1C1816]">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Truck
                        className="h-3.5 w-3.5 text-[#8C4A3B]"
                        strokeWidth={1.6}
                      />
                      {remainingForFreeShipping === 0 && totalItems > 0
                        ? "Free shipping unlocked!"
                        : "Free shipping on orders above ₹1,999"}
                    </span>
                    {totalItems > 0 && (
                      <span className="text-[11px] text-[#6E635C]">
                        {shippingProgress}%
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E6DFD5]">
                    <div
                      className="h-full bg-[#8C4A3B] transition-all duration-500"
                      style={{ width: `${totalItems > 0 ? shippingProgress : 0}%` }}
                    />
                  </div>

                  {totalItems > 0 && remainingForFreeShipping > 0 && (
                    <p className="mt-1 text-[11px] text-[#6E635C]">
                      Add{" "}
                      <span className="font-medium text-[#1C1816]">
                        {formatINR(remainingForFreeShipping)}
                      </span>{" "}
                      more to unlock complimentary shipping across India.
                    </p>
                  )}
                </div>

                {/* Bundle Offer Status Strip */}
                <div
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                    hasBundleDiscount
                      ? "border-[#8C4A3B]/35 bg-white text-[#1C1816]"
                      : "border-[#E6DFD5] bg-[#F8F7F2] text-[#6E635C]"
                  }`}
                >
                  <Tag
                    className="h-3.5 w-3.5 shrink-0 text-[#8C4A3B]"
                    strokeWidth={1.6}
                  />
                  {hasBundleDiscount ? (
                    <span>
                      <strong className="font-medium text-[#8C4A3B]">
                        Buy 2, Save 10% Applied:
                      </strong>{" "}
                      Extra {formatINR(bundleDiscount)} off your bag
                    </span>
                  ) : itemsNeededForBundle === 1 ? (
                    <span>
                      Add{" "}
                      <strong className="font-medium text-[#1C1816]">
                        1 more style
                      </strong>{" "}
                      to unlock{" "}
                      <strong className="font-medium text-[#8C4A3B]">
                        Buy 2, Save 10%
                      </strong>
                    </span>
                  ) : (
                    <span>
                      <strong className="font-medium text-[#1C1816]">
                        Buy 2, Save 10%
                      </strong>{" "}
                      automatically applied on 2+ styles
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E6DFD5] bg-white text-[#6E635C]">
                    <ShoppingBag className="h-6 w-6" strokeWidth={1.3} />
                  </div>
                  <h3 className="mt-5 font-cormorant text-2xl font-normal text-[#1C1816]">
                    Your Bag is Currently Empty
                  </h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#6E635C]">
                    Explore breathable combed cotton nighties, kaftans,
                    two-piece night suits, and bridal gift boxes.
                  </p>
                  <div className="mt-7 flex flex-col items-center gap-3">
                    <Link
                      href="/collection"
                      onClick={closeCart}
                      className="inline-flex items-center justify-center rounded-xl bg-[#1C1816] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B]"
                    >
                      Explore Nightwear
                    </Link>
                    <Link
                      href="/track"
                      onClick={closeCart}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C4A3B] hover:underline"
                    >
                      <PackageSearch className="h-3.5 w-3.5" />
                      Track an Existing Order
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <ul className="space-y-3.5">
                  {cart.map((item) => (
                    <li
                      key={item.key}
                      className="flex gap-3.5 rounded-2xl border border-[#E6DFD5] bg-white p-3 shadow-sm"
                    >
                      {/* Thumbnail */}
                      <div className="relative h-24 w-[72px] shrink-0 overflow-hidden rounded-xl bg-[#F3EFE7]">
                        <CatalogImage
                          primarySrc={item.product.image}
                          alt={item.product.title}
                          fill
                          sizes="80px"
                          className="object-cover object-top"
                        />
                      </div>

                      {/* Item Info */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="truncate font-cormorant text-lg font-medium leading-tight text-[#1C1816]">
                              {item.product.title}
                            </h3>
                            <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-[#6E635C]">
                              Size: {item.size} &bull; {item.product.color}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={`Remove ${item.product.title} from bag`}
                            className="shrink-0 p-1 text-[#6E635C] transition-colors hover:text-[#8C4A3B]"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.4} />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          {/* Quantity +/- Controls */}
                          <div className="inline-flex items-center rounded-lg border border-[#E6DFD5] bg-[#F8F7F2] px-1.5 py-0.5">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, -1)}
                              aria-label="Decrease item quantity"
                              className="flex h-6 w-6 items-center justify-center text-[#6E635C] hover:text-[#1C1816]"
                            >
                              <Minus className="h-3 w-3" strokeWidth={1.6} />
                            </button>
                            <span className="w-6 text-center text-xs font-medium text-[#1C1816]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, 1)}
                              aria-label="Increase item quantity"
                              className="flex h-6 w-6 items-center justify-center text-[#6E635C] hover:text-[#1C1816]"
                            >
                              <Plus className="h-3 w-3" strokeWidth={1.6} />
                            </button>
                          </div>

                          <div className="text-right">
                            <span className="block text-sm font-semibold text-[#1C1816]">
                              {formatINR(item.product.price * item.quantity)}
                            </span>
                            <span className="block text-[11px] text-[#6E635C] line-through">
                              {formatINR(item.product.mrp * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                  </ul>

                  {/* Pre-Order Delivery & COD Promise inside Bag Drawer */}
                  <DeliveryPromiseWidget orderAmount={finalTotal} compact />
                </div>
              )}
            </div>

            {/* Footer / Zero-Surprise Itemized Checkout Summary */}
            {cart.length > 0 && (
              <div className="border-t border-[#E6DFD5] bg-[#F3EFE7] px-5 py-4 sm:px-6">
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[#6E635C]">
                    <span>MRP Total</span>
                    <span>{formatINR(mrpSubtotal)}</span>
                  </div>

                  {brandOfferSavings > 0 && (
                    <div className="flex items-center justify-between text-[#6E635C]">
                      <span>Brand Offer Savings</span>
                      <span className="font-medium text-emerald-800">
                        &minus;{formatINR(brandOfferSavings)}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-[#6E635C]">
                      Buy 2, Save 10% Bundle
                    </span>
                    {hasBundleDiscount ? (
                      <span className="font-medium text-[#8C4A3B]">
                        &minus;{formatINR(bundleDiscount)}
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#6E635C]">
                        Add 1 more style
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[#6E635C]">
                    <span>Shipping</span>
                    <span
                      className={
                        remainingForFreeShipping === 0
                          ? "font-medium text-emerald-800"
                          : ""
                      }
                    >
                      {remainingForFreeShipping === 0
                        ? "FREE"
                        : "Free above ₹1,999"}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between border-t border-[#E6DFD5] pt-2 text-base font-semibold text-[#1C1816]">
                    <div>
                      <span>Total Payable</span>
                      <span className="ml-1.5 text-[10.5px] font-normal text-[#6E635C]">
                        (Incl. all taxes)
                      </span>
                    </div>
                    <span>{formatINR(finalTotal)}</span>
                  </div>

                  {totalSavings > 0 && (
                    <p className="text-right text-[11px] font-medium text-[#8C4A3B]">
                      Total savings on this order: {formatINR(totalSavings)}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C1816] py-3.5 px-6 text-sm font-medium tracking-[0.04em] text-[#F8F7F2] transition-colors duration-300 hover:bg-[#8C4A3B]"
                >
                  <Sparkles className="h-4 w-4" strokeWidth={1.5} />
                  Proceed to Checkout &bull; {formatINR(finalTotal)}
                </button>

                <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#6E635C]">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#8C4A3B]" />
                    7-day easy size exchange
                  </span>
                  <Link
                    href="/track"
                    onClick={closeCart}
                    className="font-medium text-[#8C4A3B] hover:underline"
                  >
                    Track Order &rarr;
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
