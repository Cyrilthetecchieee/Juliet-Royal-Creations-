"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { Product, SizeOption } from "@/data/products";
import {
  getGarmentFitHighlights,
  getVariantStockStatus,
} from "@/lib/commerce/inventory";
import { ServiceabilityQuote } from "@/types/commerce";

const PINCODE_STORAGE_KEY = "juliet-royal-delivery-pincode";

interface DeliveryPromiseWidgetProps {
  orderAmount: number;
  product?: Product;
  selectedSize?: SizeOption;
  pincode?: string;
  onPincodeResolved?: (quote: ServiceabilityQuote) => void;
  compact?: boolean;
}

export default function DeliveryPromiseWidget({
  orderAmount,
  product,
  selectedSize = "M",
  pincode: controlledPincode,
  onPincodeResolved,
  compact = false,
}: DeliveryPromiseWidgetProps) {
  const [pincodeInput, setPincodeInput] = useState<string>(
    controlledPincode || "600020"
  );
  const [quote, setQuote] = useState<ServiceabilityQuote | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const checkPincode = useCallback(
    async (pinToQuery: string, amt: number) => {
      const clean = pinToQuery.replace(/\D/g, "").slice(0, 6);
      if (clean.length !== 6) {
        setErrorMsg("Enter a valid 6-digit Indian pincode");
        return;
      }
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch(
          `/api/shipping/serviceability?pincode=${clean}&amount=${Math.round(
            amt
          )}`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as ServiceabilityQuote & {
          error?: string;
        };
        if (!res.ok || !data.valid) {
          setErrorMsg(
            data.prepaidOnlyReason ||
              data.error ||
              "Unable to verify this pincode."
          );
          setQuote(null);
        } else {
          setQuote(data);
          try {
            window.localStorage.setItem(PINCODE_STORAGE_KEY, clean);
          } catch {
            // Ignore storage errors
          }
          onPincodeResolved?.(data);
        }
      } catch {
        setErrorMsg("Network error checking delivery timeline.");
      } finally {
        setLoading(false);
      }
    },
    [onPincodeResolved]
  );

  // Restore saved pincode on mount
  useEffect(() => {
    let initialPin = controlledPincode || "";
    if (!initialPin) {
      try {
        initialPin =
          window.localStorage.getItem(PINCODE_STORAGE_KEY) || "600020";
      } catch {
        initialPin = "600020";
      }
    }
    setPincodeInput(initialPin);
    if (/^[1-9][0-9]{5}$/.test(initialPin)) {
      void checkPincode(initialPin, orderAmount);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync when controlledPincode or orderAmount changes meaningfully
  useEffect(() => {
    if (
      controlledPincode &&
      /^[1-9][0-9]{5}$/.test(controlledPincode) &&
      controlledPincode !== quote?.pincode
    ) {
      setPincodeInput(controlledPincode);
      void checkPincode(controlledPincode, orderAmount);
    } else if (quote && /^[1-9][0-9]{5}$/.test(quote.pincode)) {
      void checkPincode(quote.pincode, orderAmount);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlledPincode, orderAmount]);

  const stockStatus =
    product && selectedSize
      ? getVariantStockStatus(product, selectedSize)
      : null;
  const fitHighlights =
    product && selectedSize
      ? getGarmentFitHighlights(product, selectedSize)
      : null;

  const handleTriggerCheck = () => {
    void checkPincode(pincodeInput, orderAmount);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleTriggerCheck();
    }
  };

  return (
    <div className="rounded-2xl border border-[#E6DFD5] bg-[#F3EFE7]/75 p-3.5 sm:p-4 text-[#1C1816]">
      {/* 1. Variant Stock Urgency & Garment Fit Confidence (Product Quick-View Mode) */}
      {product && stockStatus && fitHighlights && !compact && (
        <div className="mb-3.5 border-b border-[#E6DFD5] pb-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                stockStatus.isLowStock
                  ? "bg-[#8C4A3B]/12 text-[#8C4A3B]"
                  : "bg-white text-[#1C1816] border border-[#E6DFD5]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  stockStatus.isLowStock ? "bg-[#8C4A3B]" : "bg-emerald-700"
                }`}
              />
              {stockStatus.urgencyLabel}
            </span>

            <span className="text-[11px] font-medium text-[#6E635C]">
              Size {selectedSize}: {fitHighlights.bustAndHipSummary}
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] text-[#4A403A]">
            <span className="rounded-lg border border-[#E6DFD5] bg-white/90 px-2.5 py-1">
              {fitHighlights.lengthHighlight}
            </span>
            <span className="rounded-lg border border-[#E6DFD5] bg-white/90 px-2.5 py-1">
              {fitHighlights.pocketHighlight}
            </span>
            <span className="rounded-lg border border-[#E6DFD5] bg-white/90 px-2.5 py-1">
              {fitHighlights.closureHighlight}
            </span>
          </div>
        </div>
      )}

      {/* 2. Pincode Check Bar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#6E635C]">
          <MapPin className="h-3.5 w-3.5 text-[#8C4A3B]" strokeWidth={1.7} />
          <span>Delivery &amp; COD Promise</span>
        </div>

        <div className="flex items-center gap-1.5">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pincodeInput}
            onChange={(e) =>
              setPincodeInput(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            onKeyDown={handleInputKeyDown}
            placeholder="Enter 6-digit PIN"
            aria-label="Enter 6-digit delivery pincode"
            className="w-32 rounded-xl border border-[#E6DFD5] bg-white px-3 py-1.5 text-xs font-medium tracking-[0.08em] text-[#1C1816] placeholder-[#6E635C]/60 focus:border-[#8C4A3B] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleTriggerCheck}
            disabled={loading}
            className="inline-flex items-center gap-1 rounded-xl bg-[#1C1816] px-3 py-1.5 text-xs font-medium text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B] disabled:opacity-60"
          >
            {loading ? (
              <RefreshCw className="h-3 w-3 animate-spin" />
            ) : (
              "Check"
            )}
          </button>
        </div>
      </div>

      {errorMsg && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-[#8C4A3B]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </p>
      )}

      {/* 3. Dynamic Cut-Off-Aware EDD & COD Eligibility Output */}
      {quote && quote.serviceable && !errorMsg && (
        <div className="mt-3 space-y-2 rounded-xl border border-[#E6DFD5] bg-white p-3">
          <div className="flex items-start gap-2.5">
            <Truck
              className="mt-0.5 h-4 w-4 shrink-0 text-[#8C4A3B]"
              strokeWidth={1.6}
            />
            <div className="min-w-0 flex-1 text-xs">
              <p className="font-medium text-[#1C1816]">
                Estimated delivery by{" "}
                <span className="text-[#8C4A3B]">
                  {quote.edd.formattedRange}
                </span>{" "}
                to {quote.city} ({quote.pincode})
              </p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-[#6E635C]">
                {quote.edd.countdownLabel && (
                  <span className="inline-flex items-center gap-1 font-medium text-[#1C1816]">
                    <Clock className="h-3 w-3 text-[#8C4A3B]" />
                    {quote.edd.countdownLabel}
                  </span>
                )}
                <span>
                  &bull; {quote.edd.dispatchLabel} from Madurai Hub via{" "}
                  {quote.recommendedCarrierLabel}
                </span>
              </p>
            </div>
          </div>

          {/* COD vs Prepaid Transparency Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DFD5]/70 pt-2 text-[11px]">
            {quote.codAvailable ? (
              <span className="inline-flex items-center gap-1.5 text-[#1C1816]">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-emerald-700"
                  strokeWidth={1.7}
                />
                <span>
                  <strong>Pay on Delivery (COD)</strong> available (+₹
                  {quote.codFee}) &bull;{" "}
                  <strong>FREE Prepaid</strong> dispatch above ₹1,999
                </span>
              </span>
            ) : (
              <span className="inline-flex items-start gap-1.5 text-[#8C4A3B]">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  <strong>Prepaid Only:</strong> {quote.prepaidOnlyReason}
                </span>
              </span>
            )}
          </div>
        </div>
      )}

      {/* 4. Zero-Surprise Policy Guarantee */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6E635C]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[#8C4A3B]" strokeWidth={1.6} />
          <span>7-day easy size exchange &bull; Free pre-dispatch cancellation</span>
        </span>
        <span>Inclusive of all taxes</span>
      </div>
    </div>
  );
}
