"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Lock,
  Loader2,
  Smartphone,
  X,
} from "lucide-react";
import { formatINR } from "@/data/products";
import { PaymentGatewayProvider } from "@/types/commerce";

interface PaymentGatewayModalProps {
  open: boolean;
  orderId: string;
  orderNumber: string;
  amountInr: number;
  gateway: PaymentGatewayProvider;
  gatewayOrderId: string;
  gatewayKeyId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  onSuccess: (orderId: string) => void;
  onFailure: (message: string) => void;
  onClose: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: unknown) => void) => void;
    };
  }
}

export default function PaymentGatewayModal({
  open,
  orderId,
  orderNumber,
  amountInr,
  gateway,
  gatewayOrderId,
  gatewayKeyId,
  customerName,
  customerEmail,
  customerPhone,
  onSuccess,
  onFailure,
  onClose,
}: PaymentGatewayModalProps) {
  const [selectedInstrument, setSelectedInstrument] = useState<
    "UPI" | "CARD" | "NETBANKING"
  >("UPI");
  const [upiId, setUpiId] = useState("ananya@okicici");
  const [processing, setProcessing] = useState(false);

  const settleStudioPayment = async (outcome: "CAPTURED" | "FAILED") => {
    setProcessing(true);
    try {
      const res = await fetch("/api/checkout/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          outcome,
          razorpay_order_id: gatewayOrderId,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        onFailure(data.error || "Unable to verify payment signature.");
        return;
      }

      if (outcome === "FAILED") {
        onFailure(
          "Payment was declined by issuing bank or timed out. Your items are reserved — retry with 1 click."
        );
        return;
      }

      onSuccess(orderId);
    } catch {
      onFailure("Network interruption while confirming payment.");
    } finally {
      setProcessing(false);
    }
  };

  const launchLiveRazorpayIfAvailable = async () => {
    if (gateway !== "RAZORPAY" || !gatewayKeyId) {
      await settleStudioPayment("CAPTURED");
      return;
    }

    setProcessing(true);
    try {
      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Razorpay SDK load failed"));
          document.body.appendChild(script);
        });
      }

      if (!window.Razorpay) {
        throw new Error("Razorpay checkout unavailable");
      }

      const rzp = new window.Razorpay({
        key: gatewayKeyId,
        amount: Math.round(amountInr * 100),
        currency: "INR",
        name: "Juliet Royal Creations",
        description: `Order ${orderNumber}`,
        order_id: gatewayOrderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: "#8C4A3B" },
        handler: async (response: Record<string, string>) => {
          const verifyRes = await fetch("/api/checkout/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId,
              outcome: "CAPTURED",
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          if (verifyRes.ok) {
            onSuccess(orderId);
          } else {
            onFailure("Signature verification failed. Please retry.");
          }
        },
      });

      rzp.on("payment.failed", () => {
        void settleStudioPayment("FAILED");
      });

      rzp.open();
    } catch {
      onFailure("Could not open live Razorpay modal. Please retry.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-modal-heading"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={processing ? undefined : onClose}
            className="fixed inset-0 bg-[#1C1816]/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-[#E6DFD5] bg-[#F8F7F2] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E6DFD5] bg-[#1C1816] px-6 py-4 text-[#F8F7F2]">
              <div>
                <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#E6DFD5]/80">
                  <Lock className="h-3 w-3 text-[#C88D8D]" />
                  256-Bit HMAC Verified Checkout
                </span>
                <h3
                  id="payment-modal-heading"
                  className="mt-0.5 font-cormorant text-2xl font-medium"
                >
                  Juliet Royal Creations
                </h3>
              </div>
              <div className="text-right">
                <span className="block text-xs text-[#E6DFD5]/75">
                  {orderNumber}
                </span>
                <span className="text-lg font-semibold">
                  {formatINR(amountInr)}
                </span>
              </div>
            </div>

            <div className="p-6">
              {gateway === "RAZORPAY" ? (
                <div className="space-y-4 text-center">
                  <p className="text-sm text-[#6E635C]">
                    Your Razorpay order{" "}
                    <code className="rounded bg-[#F3EFE7] px-1.5 py-0.5 text-xs text-[#1C1816]">
                      {gatewayOrderId}
                    </code>{" "}
                    is ready for secure payment capture.
                  </p>
                  <button
                    type="button"
                    disabled={processing}
                    onClick={launchLiveRazorpayIfAvailable}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C1816] py-3.5 text-sm font-medium text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B]"
                  >
                    {processing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                    Open Razorpay Secure Checkout
                  </button>
                </div>
              ) : (
                <>
                  {/* Instrument Tabs */}
                  <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#E6DFD5] bg-[#F3EFE7] p-1">
                    {(
                      [
                        { id: "UPI", label: "UPI / QR" },
                        { id: "CARD", label: "Card" },
                        { id: "NETBANKING", label: "Netbanking" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSelectedInstrument(tab.id)}
                        className={`rounded-xl py-2 text-xs font-medium transition-all ${
                          selectedInstrument === tab.id
                            ? "bg-white text-[#1C1816] shadow-sm"
                            : "text-[#6E635C] hover:text-[#1C1816]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Instrument Body */}
                  <div className="mt-4 rounded-2xl border border-[#E6DFD5] bg-white p-4">
                    {selectedInstrument === "UPI" && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-xs font-medium text-[#1C1816]">
                          <Smartphone className="h-4 w-4 text-[#8C4A3B]" />
                          <span>Instant UPI (GPay, PhonePe, Paytm, BHIM)</span>
                        </div>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="yourname@upi"
                          className="w-full rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3.5 py-2.5 text-sm text-[#1C1816] focus:border-[#8C4A3B] focus:outline-none"
                        />
                      </div>
                    )}

                    {selectedInstrument === "CARD" && (
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-medium text-[#1C1816]">
                          <CreditCard className="h-4 w-4 text-[#8C4A3B]" />
                          <span>Visa, Mastercard, RuPay &amp; Amex</span>
                        </div>
                        <p className="text-xs text-[#6E635C]">
                          Tokenized RBI-compliant card authorization for{" "}
                          <strong>{formatINR(amountInr)}</strong>.
                        </p>
                      </div>
                    )}

                    {selectedInstrument === "NETBANKING" && (
                      <div className="space-y-2 text-xs text-[#6E635C]">
                        <p className="font-medium text-[#1C1816]">
                          All Major Indian Banks Supported
                        </p>
                        <p>HDFC, ICICI, SBI, Axis, Kotak &amp; Indian Bank</p>
                      </div>
                    )}

                    <div className="mt-3 flex items-center justify-between border-t border-[#E6DFD5]/70 pt-2.5 text-[11px] text-[#6E635C]">
                      <span>Gateway Ref: {gatewayOrderId}</span>
                      <span>+91 {customerPhone}</span>
                    </div>
                  </div>

                  {/* Primary Capture + Failure Test Buttons */}
                  <div className="mt-5 space-y-2.5">
                    <button
                      type="button"
                      disabled={processing}
                      onClick={() => settleStudioPayment("CAPTURED")}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C1816] py-3.5 px-5 text-sm font-medium text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B] disabled:opacity-60"
                    >
                      {processing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                      Pay {formatINR(amountInr)} Securely
                    </button>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        disabled={processing}
                        onClick={() => settleStudioPayment("FAILED")}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C4A3B] hover:underline disabled:opacity-50"
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Simulate Bank Failure (Test Retry)
                      </button>

                      <button
                        type="button"
                        disabled={processing}
                        onClick={onClose}
                        className="inline-flex items-center gap-1 text-xs text-[#6E635C] hover:text-[#1C1816]"
                      >
                        <X className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
