"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  PackageSearch,
  Sparkles,
  Truck,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function OrderLookupPage() {
  const router = useRouter();
  const [orderIdentifier, setOrderIdentifier] = useState("");
  const [contactInput, setContactInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const idClean = orderIdentifier.trim();
    const contactClean = contactInput.trim();
    if (!idClean) {
      setErrorMsg("Please enter your Order Number (e.g. JRC-2026-1003) or AWB.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const url = contactClean
        ? `/api/orders/${encodeURIComponent(idClean)}?contact=${encodeURIComponent(
            contactClean
          )}`
        : `/api/orders/${encodeURIComponent(idClean)}`;
      const res = await fetch(url, { cache: "no-store" });
      const data = (await res.json()) as {
        error?: string;
        order?: { orderId: string };
      };
      if (!res.ok || !data.order) {
        setErrorMsg(
          data.error ||
            "We could not find an order matching those details. Please check and try again."
        );
        return;
      }
      router.push(`/track/${data.order.orderId}`);
    } catch {
      setErrorMsg("Network error looking up your order.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar forceSolid />
      <main className="min-h-screen bg-[#F8F7F2] pt-28 pb-20 text-[#1C1816]">
        <div className="mx-auto max-w-xl px-5 sm:px-8">
          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-7 sm:p-10 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F3EFE7] text-[#8C4A3B]">
              <PackageSearch className="h-6 w-6" strokeWidth={1.5} />
            </div>

            <span className="mt-5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#8C4A3B]">
              Live Consignment Tracker
            </span>
            <h1 className="mt-1.5 font-cormorant text-3xl sm:text-4xl font-normal">
              Track Your Juliet Royal Order
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#6E635C]">
              Enter your Order Number (<code>JRC-2026-XXXX</code>) or Courier
              Waybill (AWB) along with your registered mobile number or email.
            </p>

            <form onSubmit={handleLookup} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#6E635C]">
                  Order Number or AWB Waybill *
                </label>
                <input
                  type="text"
                  required
                  value={orderIdentifier}
                  onChange={(e) => setOrderIdentifier(e.target.value)}
                  placeholder="e.g. JRC-2026-1003 or DLV7829401182IN"
                  className="mt-1.5 w-full rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-4 py-3 text-sm font-medium text-[#1C1816] focus:border-[#8C4A3B] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6E635C]">
                  Registered Mobile Number or Email
                </label>
                <input
                  type="text"
                  value={contactInput}
                  onChange={(e) => setContactInput(e.target.value)}
                  placeholder="10-digit mobile or email address"
                  className="mt-1.5 w-full rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-4 py-3 text-sm text-[#1C1816] focus:border-[#8C4A3B] focus:bg-white focus:outline-none"
                />
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-[#8C4A3B]/40 bg-[#8C4A3B]/10 p-3 text-xs text-[#8C4A3B]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C1816] py-3.5 px-6 text-sm font-medium text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Truck className="h-4 w-4" />
                )}
                Track Live Parcel Status
              </button>
            </form>

            {/* Sample Live Tracking Previews */}
            <div className="mt-8 border-t border-[#E6DFD5] pt-5">
              <span className="flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#6E635C]">
                <Sparkles className="h-3.5 w-3.5 text-[#8C4A3B]" />
                Quick Live Shipment Previews
              </span>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                <Link
                  href="/track/ord_jrc_2026_1003"
                  className="flex items-center justify-between rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3.5 py-2.5 transition-colors hover:border-[#8C4A3B]"
                >
                  <span>
                    <strong className="block text-[#1C1816]">
                      JRC-2026-1003
                    </strong>
                    <span className="text-[11px] text-[#6E635C]">
                      In Transit &bull; Delhivery Air
                    </span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#8C4A3B]" />
                </Link>

                <Link
                  href="/track/ord_jrc_2026_1004"
                  className="flex items-center justify-between rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3.5 py-2.5 transition-colors hover:border-[#8C4A3B]"
                >
                  <span>
                    <strong className="block text-[#1C1816]">
                      JRC-2026-1004
                    </strong>
                    <span className="text-[11px] text-[#8C4A3B]">
                      Out for Delivery &bull; NDR Banner
                    </span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#8C4A3B]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
