"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CatalogImage from "@/components/CatalogImage";
import DeliveryPromiseWidget from "@/components/commerce/DeliveryPromiseWidget";
import PaymentGatewayModal from "@/components/commerce/PaymentGatewayModal";
import PayPalCheckoutButton from "@/components/checkout/PayPalCheckoutButton";
import { FREE_SHIPPING_THRESHOLD, formatINR } from "@/data/products";
import { useShop } from "@/context/ShopContext";
import {
  PaymentGatewayProvider,
  PaymentMethod,
  ServiceabilityQuote,
} from "@/types/commerce";

interface ActiveGatewaySession {
  orderId: string;
  orderNumber: string;
  gateway: PaymentGatewayProvider;
  gatewayOrderId: string;
  gatewayKeyId: string | null;
  amount: number;
}

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    totalItems,
    subtotal,
    mrpSubtotal,
    bundleDiscount,
    finalTotal,
    clearCart,
  } = useShop();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pincode, setPincode] = useState("600020");
  const [city, setCity] = useState("Chennai");
  const [stateName, setStateName] = useState("Tamil Nadu");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [landmark, setLandmark] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("PREPAID");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [serviceQuote, setServiceQuote] = useState<ServiceabilityQuote | null>(
    null
  );

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [failedOrderSession, setFailedOrderSession] = useState<{
    orderId: string;
    orderNumber: string;
    message: string;
  } | null>(null);
  const [gatewayModalSession, setGatewayModalSession] =
    useState<ActiveGatewaySession | null>(null);

  useEffect(() => {
    try {
      const savedPin = window.localStorage.getItem(
        "juliet-royal-delivery-pincode"
      );
      if (savedPin && /^[1-9][0-9]{5}$/.test(savedPin)) {
        setPincode(savedPin);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const couponDiscount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon === "ROYAL100" && finalTotal >= 1500) return 100;
    if (appliedCoupon === "JULIET5" && finalTotal >= 1500)
      return Math.round(finalTotal * 0.05);
    if (appliedCoupon === "TROUSSEAU200" && finalTotal >= 2999) return 200;
    return 0;
  }, [appliedCoupon, finalTotal]);

  const merchandiseAfterDiscounts = Math.max(0, finalTotal - couponDiscount);

  const handlePincodeResolved = useCallback((quote: ServiceabilityQuote) => {
    setServiceQuote(quote);
    if (quote.city) setCity(quote.city);
    if (quote.state) setStateName(quote.state);
    if (!quote.codAvailable) {
      setPaymentMethod("PREPAID");
    }
  }, []);

  const brandSavings = Math.max(0, mrpSubtotal - subtotal);
  const shippingFee = serviceQuote
    ? serviceQuote.shippingFee
    : merchandiseAfterDiscounts >= FREE_SHIPPING_THRESHOLD
    ? 0
    : 79;
  const codFee =
    paymentMethod === "COD" && serviceQuote?.codAvailable
      ? serviceQuote.codFee
      : 0;
  const grandTotal = merchandiseAfterDiscounts + shippingFee + codFee;
  const totalOverallSavings = brandSavings + bundleDiscount + couponDiscount;
  const estimatedGstIncluded = Math.round(
    (merchandiseAfterDiscounts * 12) / 112
  );

  const handleApplyCoupon = (codeToApply?: string) => {
    const clean = (codeToApply ?? couponInput).trim().toUpperCase();
    if (!clean) return;
    if (clean === "ROYAL100" && finalTotal >= 1500) {
      setAppliedCoupon("ROYAL100");
      setCouponInput("ROYAL100");
      setFormError(null);
    } else if (clean === "JULIET5" && finalTotal >= 1500) {
      setAppliedCoupon("JULIET5");
      setCouponInput("JULIET5");
      setFormError(null);
    } else if (clean === "TROUSSEAU200" && finalTotal >= 2999) {
      setAppliedCoupon("TROUSSEAU200");
      setCouponInput("TROUSSEAU200");
      setFormError(null);
    } else {
      setFormError(
        "Coupon code invalid or bag minimum not met (try ROYAL100 or JULIET5)."
      );
    }
  };

  const validateRecipientAndShipping = useCallback((): string | null => {
    if (cart.length === 0) {
      return "Your shopping bag is empty.";
    }
    if (name.trim().length < 2) {
      return "Please enter the recipient's full name in Step 1 before paying with PayPal.";
    }
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    if (!/^[6-9][0-9]{9}$/.test(cleanPhone)) {
      return "Please enter a valid 10-digit Indian mobile number in Step 1.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return "Please enter a valid email address in Step 1 for order updates.";
    }
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      return "Please enter a valid 6-digit delivery pincode in Step 2.";
    }
    if (serviceQuote && !serviceQuote.serviceable) {
      return (
        serviceQuote.prepaidOnlyReason ||
        "Delivery is currently not serviceable to this pincode."
      );
    }
    if (line1.trim().length < 5) {
      return "Please enter your complete house / street shipping address in Step 2.";
    }
    return null;
  }, [cart.length, email, line1, name, phone, pincode, serviceQuote]);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (paymentMethod === "PAYPAL") {
      return;
    }

    // If user already created an order whose payment failed, retry directly!
    if (failedOrderSession && paymentMethod === "PREPAID") {
      await handleRetryFailedPayment();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            name,
            phone,
            email,
            shippingAddress: {
              line1,
              line2,
              landmark,
              city,
              state: stateName,
              pincode,
            },
          },
          items: cart.map((item) => ({
            productId: item.product.id,
            size: item.size,
            qty: item.quantity,
          })),
          paymentMethod,
          couponCode: appliedCoupon,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        orderId: string;
        orderNumber: string;
        paymentMethod: PaymentMethod;
        gateway: PaymentGatewayProvider | null;
        gatewayOrderId: string | null;
        gatewayKeyId?: string | null;
        amount: number;
      };

      if (!res.ok || data.error) {
        setFormError(data.error || "Unable to create order.");
        return;
      }

      if (data.paymentMethod === "COD") {
        clearCart();
        router.push(`/track/${data.orderId}?placed=1`);
        return;
      }

      // Open Prepaid Payment Gateway Modal
      setGatewayModalSession({
        orderId: data.orderId,
        orderNumber: data.orderNumber,
        gateway: data.gateway || "STUDIO_SANDBOX",
        gatewayOrderId: data.gatewayOrderId || `order_${data.orderId}`,
        gatewayKeyId: data.gatewayKeyId ?? null,
        amount: data.amount,
      });
    } catch {
      setFormError("Network error while creating your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetryFailedPayment = async () => {
    if (!failedOrderSession) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const res = await fetch("/api/checkout/retry-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: failedOrderSession.orderId }),
      });
      const data = (await res.json()) as {
        error?: string;
        orderId: string;
        orderNumber: string;
        gateway: PaymentGatewayProvider;
        gatewayOrderId: string;
        gatewayKeyId?: string | null;
        amount: number;
      };
      if (!res.ok || data.error) {
        setFormError(data.error || "Could not re-initialize payment.");
        return;
      }
      setGatewayModalSession({
        orderId: data.orderId,
        orderNumber: data.orderNumber,
        gateway: data.gateway,
        gatewayOrderId: data.gatewayOrderId,
        gatewayKeyId: data.gatewayKeyId ?? null,
        amount: data.amount,
      });
    } catch {
      setFormError("Network error retrying payment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar forceSolid />
      <main className="min-h-screen bg-[#F8F7F2] pt-24 pb-20 text-[#1C1816]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          {/* Top Back Breadcrumb */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E6DFD5] pb-5">
            <div>
              <Link
                href="/collection"
                className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#6E635C] transition-colors hover:text-[#8C4A3B]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Collection
              </Link>
              <h1 className="mt-2 font-cormorant text-3xl sm:text-4xl font-normal text-[#1C1816]">
                Secure Boutique Checkout
              </h1>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-[#E6DFD5] bg-white px-4 py-2 text-xs text-[#6E635C]">
              <Lock className="h-3.5 w-3.5 text-[#8C4A3B]" />
              <span>Dispatched from Juliet Royal Madurai Studio (625001)</span>
            </div>
          </div>

          {cart.length === 0 && !failedOrderSession ? (
            <div className="mx-auto max-w-lg rounded-3xl border border-[#E6DFD5] bg-white p-10 text-center shadow-sm">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F3EFE7] text-[#8C4A3B]">
                <ShoppingBag className="h-6 w-6" strokeWidth={1.4} />
              </div>
              <h2 className="mt-4 font-cormorant text-3xl font-normal">
                Your Shopping Bag is Empty
              </h2>
              <p className="mt-2 text-sm text-[#6E635C]">
                Add your favourite pure combed cotton nighties, kaftans, or
                lounge sets to proceed to checkout, or track an existing order.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/collection"
                  className="rounded-xl bg-[#1C1816] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B]"
                >
                  Explore Collection
                </Link>
                <Link
                  href="/track"
                  className="rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#1C1816] transition-colors hover:border-[#8C4A3B]"
                >
                  Track an Order
                </Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handlePlaceOrder}
              className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
            >
              {/* LEFT COLUMN: Shipping Address, Delivery Promise & Payment Mode */}
              <div className="space-y-6 lg:col-span-7">
                {/* Payment Failure One-Click Retry Banner */}
                {failedOrderSession && (
                  <div className="rounded-2xl border border-[#8C4A3B]/45 bg-[#8C4A3B]/8 p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#8C4A3B]" />
                      <div className="flex-1">
                        <h3 className="text-sm font-semibold text-[#1C1816]">
                          Payment Pending for Order{" "}
                          {failedOrderSession.orderNumber}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#4A403A]">
                          {failedOrderSession.message}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={handleRetryFailedPayment}
                            disabled={submitting}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#8C4A3B] px-4 py-2 text-xs font-medium text-[#F8F7F2] transition-colors hover:bg-[#1C1816]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Retry Payment Now ({formatINR(grandTotal)})
                          </button>
                          <Link
                            href={`/track/${failedOrderSession.orderId}`}
                            className="text-xs font-medium text-[#1C1816] underline underline-offset-4 hover:text-[#8C4A3B]"
                          >
                            View Order Page
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 1: Recipient Contact */}
                <section className="rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-sm">
                  <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8C4A3B]">
                    1. Recipient Details
                  </span>
                  <h2 className="mt-1 font-cormorant text-2xl font-medium">
                    Contact for Live Dispatch Alerts
                  </h2>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#6E635C]">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Ananya Subramanian"
                        className="mt-1.5 w-full rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3.5 py-2.5 text-sm text-[#1C1816] focus:border-[#8C4A3B] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#6E635C]">
                        10-Digit Mobile Number (WhatsApp / Courier SMS) *
                      </label>
                      <div className="mt-1.5 flex items-center overflow-hidden rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] focus-within:border-[#8C4A3B] focus-within:bg-white">
                        <span className="border-r border-[#E6DFD5] px-3 py-2.5 text-xs font-medium text-[#6E635C]">
                          +91
                        </span>
                        <input
                          type="tel"
                          required
                          inputMode="numeric"
                          maxLength={10}
                          value={phone}
                          onChange={(e) =>
                            setPhone(
                              e.target.value.replace(/\D/g, "").slice(0, 10)
                            )
                          }
                          placeholder="9840123456"
                          className="w-full bg-transparent px-3 py-2.5 text-sm text-[#1C1816] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#6E635C]">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ananya@example.in"
                        className="mt-1.5 w-full rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3.5 py-2.5 text-sm text-[#1C1816] focus:border-[#8C4A3B] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </section>

                {/* Step 2: Delivery Address + Pre-Order Promise Engine */}
                <section className="rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-sm">
                  <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8C4A3B]">
                    2. Shipping Address &amp; Delivery Promise
                  </span>
                  <h2 className="mt-1 font-cormorant text-2xl font-medium">
                    Doorstep Delivery Across India
                  </h2>

                  <div className="mt-4">
                    <DeliveryPromiseWidget
                      orderAmount={merchandiseAfterDiscounts}
                      pincode={pincode}
                      onPincodeResolved={(q) => {
                        setPincode(q.pincode);
                        handlePincodeResolved(q);
                      }}
                    />
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-medium text-[#6E635C]">
                        6-Digit Pincode *
                      </label>
                      <input
                        type="text"
                        required
                        inputMode="numeric"
                        maxLength={6}
                        value={pincode}
                        onChange={(e) =>
                          setPincode(
                            e.target.value.replace(/\D/g, "").slice(0, 6)
                          )
                        }
                        placeholder="600020"
                        className="mt-1.5 w-full rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3.5 py-2.5 text-sm font-medium tracking-[0.06em] text-[#1C1816] focus:border-[#8C4A3B] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#6E635C]">
                        City / District *
                      </label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3.5 py-2.5 text-sm text-[#1C1816] focus:border-[#8C4A3B] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#6E635C]">
                        State *
                      </label>
                      <input
                        type="text"
                        required
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3.5 py-2.5 text-sm text-[#1C1816] focus:border-[#8C4A3B] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-xs font-medium text-[#6E635C]">
                        House / Flat No., Building &amp; Street *
                      </label>
                      <input
                        type="text"
                        required
                        value={line1}
                        onChange={(e) => setLine1(e.target.value)}
                        placeholder="Flat 4B, Lotus Courtyard, 2nd Main Road"
                        className="mt-1.5 w-full rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3.5 py-2.5 text-sm text-[#1C1816] focus:border-[#8C4A3B] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#6E635C]">
                        Area / Locality (Optional)
                      </label>
                      <input
                        type="text"
                        value={line2}
                        onChange={(e) => setLine2(e.target.value)}
                        placeholder="Adyar / Indiranagar"
                        className="mt-1.5 w-full rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3.5 py-2.5 text-sm text-[#1C1816] focus:border-[#8C4A3B] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#6E635C]">
                        Landmark (Optional)
                      </label>
                      <input
                        type="text"
                        value={landmark}
                        onChange={(e) => setLandmark(e.target.value)}
                        placeholder="Near Post Office"
                        className="mt-1.5 w-full rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3.5 py-2.5 text-sm text-[#1C1816] focus:border-[#8C4A3B] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </section>

                {/* Step 3: Payment Mode Selection */}
                <section className="rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-sm">
                  <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8C4A3B]">
                    3. Payment Method
                  </span>
                  <h2 className="mt-1 font-cormorant text-2xl font-medium">
                    Choose How You Would Like to Pay
                  </h2>

                  <div className="mt-4 space-y-3">
                    {/* PREPAID */}
                    <label
                      className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition-all ${
                        paymentMethod === "PREPAID"
                          ? "border-[#8C4A3B] bg-[#F8F7F2]"
                          : "border-[#E6DFD5] bg-white hover:border-[#8C4A3B]/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === "PREPAID"}
                        onChange={() => setPaymentMethod("PREPAID")}
                        className="mt-1 accent-[#8C4A3B]"
                      />
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-sm font-semibold text-[#1C1816]">
                            <CreditCard className="h-4 w-4 text-[#8C4A3B]" />
                            Pay Online (UPI, GPay, Cards, Netbanking)
                          </span>
                          <span className="rounded-full bg-[#8C4A3B]/12 px-2.5 py-0.5 text-[10.5px] font-medium text-[#8C4A3B]">
                            No COD Fee &bull; Priority Dispatch
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#6E635C]">
                          Instant order confirmation with 256-bit HMAC verified
                          payment protection and complimentary transit insurance.
                        </p>
                      </div>
                    </label>

                    {/* PAYPAL */}
                    <label
                      className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition-all ${
                        paymentMethod === "PAYPAL"
                          ? "border-[#8C4A3B] bg-[#F8F7F2]"
                          : "border-[#E6DFD5] bg-white hover:border-[#8C4A3B]/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === "PAYPAL"}
                        onChange={() => setPaymentMethod("PAYPAL")}
                        className="mt-1 accent-[#8C4A3B]"
                      />
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-sm font-semibold text-[#1C1816]">
                            <ShieldCheck className="h-4 w-4 text-[#8C4A3B]" />
                            PayPal (Cards &amp; PayPal Wallet)
                          </span>
                          <span className="rounded-full bg-[#F3EFE7] border border-[#E6DFD5] px-2.5 py-0.5 text-[10.5px] font-medium text-[#8C4A3B]">
                            Instant Confirmation &bull; No COD Fee
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#6E635C]">
                          Pay securely via PayPal Express Checkout with buyer
                          protection and server-verified pricing.
                        </p>
                      </div>
                    </label>

                    {/* COD */}
                    <label
                      className={`flex items-start gap-3.5 rounded-2xl border p-4 transition-all ${
                        serviceQuote && !serviceQuote.codAvailable
                          ? "cursor-not-allowed border-[#E6DFD5]/70 bg-[#F3EFE7]/50 opacity-75"
                          : paymentMethod === "COD"
                          ? "cursor-pointer border-[#8C4A3B] bg-[#F8F7F2]"
                          : "cursor-pointer border-[#E6DFD5] bg-white hover:border-[#8C4A3B]/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        disabled={Boolean(
                          serviceQuote && !serviceQuote.codAvailable
                        )}
                        checked={paymentMethod === "COD"}
                        onChange={() => setPaymentMethod("COD")}
                        className="mt-1 accent-[#8C4A3B]"
                      />
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-sm font-semibold text-[#1C1816]">
                            <Banknote className="h-4 w-4 text-[#8C4A3B]" />
                            Cash / UPI on Delivery (COD)
                          </span>
                          <span className="text-xs font-medium text-[#6E635C]">
                            {serviceQuote && !serviceQuote.codAvailable
                              ? "Prepaid Only"
                              : "+₹49 COD handling"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#6E635C]">
                          {serviceQuote && !serviceQuote.codAvailable
                            ? serviceQuote.prepaidOnlyReason
                            : "Pay via cash or scan courier UPI QR at your doorstep upon delivery."}
                        </p>
                      </div>
                    </label>
                  </div>
                </section>
              </div>

              {/* RIGHT COLUMN: Sticky Zero-Surprise Order Summary */}
              <div className="lg:col-span-5 lg:sticky lg:top-24">
                <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between border-b border-[#E6DFD5] pb-4">
                    <h2 className="font-cormorant text-2xl font-medium">
                      Order Summary
                    </h2>
                    <span className="text-xs uppercase tracking-[0.16em] text-[#6E635C]">
                      {totalItems} {totalItems === 1 ? "Piece" : "Pieces"}
                    </span>
                  </div>

                  {/* Line Items */}
                  <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
                    {cart.map((item) => (
                      <li
                        key={item.key}
                        className="flex items-center gap-3 rounded-2xl border border-[#E6DFD5]/80 bg-[#F8F7F2] p-2.5"
                      >
                        <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-[#E6DFD5]">
                          <CatalogImage
                            primarySrc={item.product.image}
                            alt={item.product.title}
                            fill
                            sizes="60px"
                            className="object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-cormorant text-base font-medium text-[#1C1816]">
                            {item.product.title}
                          </p>
                          <p className="text-[11px] text-[#6E635C]">
                            Size {item.size} &bull; Qty {item.quantity}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="block text-xs font-semibold text-[#1C1816]">
                            {formatINR(item.product.price * item.quantity)}
                          </span>
                          <span className="block text-[10.5px] text-[#6E635C] line-through">
                            {formatINR(item.product.mrp * item.quantity)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Privilege Coupon Input */}
                  <div className="mt-5 rounded-2xl border border-[#E6DFD5] bg-[#F3EFE7]/70 p-3.5">
                    <div className="flex items-center gap-2">
                      <Tag className="h-3.5 w-3.5 text-[#8C4A3B]" />
                      <span className="text-xs font-medium text-[#1C1816]">
                        Boutique Privilege Code
                      </span>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) =>
                          setCouponInput(e.target.value.toUpperCase())
                        }
                        placeholder="ROYAL100 or JULIET5"
                        className="w-full rounded-xl border border-[#E6DFD5] bg-white px-3 py-1.5 text-xs font-medium uppercase tracking-[0.08em] text-[#1C1816] focus:border-[#8C4A3B] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon()}
                        className="rounded-xl bg-[#1C1816] px-3.5 py-1.5 text-xs font-medium text-[#F8F7F2] hover:bg-[#8C4A3B]"
                      >
                        Apply
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon("ROYAL100")}
                        className="rounded-full border border-[#E6DFD5] bg-white px-2.5 py-0.5 text-[#6E635C] hover:border-[#8C4A3B] hover:text-[#1C1816]"
                      >
                        ROYAL100 (₹100 OFF)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon("JULIET5")}
                        className="rounded-full border border-[#E6DFD5] bg-white px-2.5 py-0.5 text-[#6E635C] hover:border-[#8C4A3B] hover:text-[#1C1816]"
                      >
                        JULIET5 (5% OFF)
                      </button>
                    </div>
                  </div>

                  {/* Zero-Surprise Itemized Breakdown */}
                  <dl className="mt-5 space-y-2.5 border-t border-[#E6DFD5] pt-4 text-xs sm:text-sm">
                    <div className="flex justify-between text-[#6E635C]">
                      <dt>MRP Total</dt>
                      <dd>{formatINR(mrpSubtotal)}</dd>
                    </div>

                    {brandSavings > 0 && (
                      <div className="flex justify-between text-[#6E635C]">
                        <dt>Brand Offer Savings</dt>
                        <dd className="font-medium text-emerald-800">
                          &minus;{formatINR(brandSavings)}
                        </dd>
                      </div>
                    )}

                    <div className="flex justify-between text-[#6E635C]">
                      <dt>Buy 2, Save 10% Bundle Discount</dt>
                      <dd
                        className={
                          bundleDiscount > 0
                            ? "font-medium text-[#8C4A3B]"
                            : "text-xs"
                        }
                      >
                        {bundleDiscount > 0
                          ? `−${formatINR(bundleDiscount)}`
                          : "Add 2+ styles"}
                      </dd>
                    </div>

                    {appliedCoupon && couponDiscount > 0 && (
                      <div className="flex justify-between text-[#8C4A3B]">
                        <dt className="flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Coupon ({appliedCoupon})
                        </dt>
                        <dd className="font-medium">
                          &minus;{formatINR(couponDiscount)}
                        </dd>
                      </div>
                    )}

                    <div className="flex justify-between text-[#6E635C]">
                      <dt>Shipping (Free above ₹1,999)</dt>
                      <dd
                        className={
                          shippingFee === 0 ? "font-medium text-emerald-800" : ""
                        }
                      >
                        {shippingFee === 0 ? "FREE" : formatINR(shippingFee)}
                      </dd>
                    </div>

                    {paymentMethod === "COD" && (
                      <div className="flex justify-between text-[#6E635C]">
                        <dt>COD Handling Fee</dt>
                        <dd>{formatINR(codFee)}</dd>
                      </div>
                    )}

                    <div className="flex items-baseline justify-between border-t border-[#E6DFD5] pt-3 text-base font-semibold text-[#1C1816]">
                      <dt>Grand Total Payable</dt>
                      <dd className="text-lg">{formatINR(grandTotal)}</dd>
                    </div>

                    <p className="text-[11px] text-[#6E635C]">
                      Inclusive of all taxes (includes est. {formatINR(estimatedGstIncluded)} GST)
                    </p>

                    {totalOverallSavings > 0 && (
                      <div className="rounded-xl bg-[#F3EFE7] px-3 py-2 text-xs font-medium text-[#8C4A3B]">
                        You save {formatINR(totalOverallSavings)} on this Juliet
                        Royal order.
                      </div>
                    )}
                  </dl>

                  {formError && (
                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#8C4A3B]/40 bg-[#8C4A3B]/10 p-3 text-xs text-[#8C4A3B]">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {paymentMethod === "PAYPAL" ? (
                    <div className="mt-5">
                      <PayPalCheckoutButton
                        orderId={failedOrderSession?.orderId ?? null}
                        customer={{ name, phone, email }}
                        shippingAddress={{
                          line1,
                          line2,
                          landmark,
                          city,
                          state: stateName,
                          pincode,
                        }}
                        items={cart.map((item) => ({
                          productId: item.product.id,
                          size: item.size,
                          qty: item.quantity,
                        }))}
                        couponCode={appliedCoupon}
                        grandTotalInr={grandTotal}
                        disabled={Boolean(
                          serviceQuote && !serviceQuote.serviceable
                        )}
                        onBeforeCreate={validateRecipientAndShipping}
                        onSuccess={({ orderId }) => {
                          clearCart();
                          router.push(`/track/${orderId}?placed=true`);
                        }}
                        onSwitchPaymentMethod={() => setPaymentMethod("PREPAID")}
                      />
                    </div>
                  ) : (
                    <button
                      type="submit"
                      disabled={
                        submitting ||
                        Boolean(serviceQuote && !serviceQuote.serviceable)
                      }
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C1816] py-4 px-6 text-sm font-medium tracking-[0.04em] text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Sparkles className="h-4 w-4" />
                      )}
                      {paymentMethod === "COD"
                        ? `Place COD Order • ${formatINR(grandTotal)}`
                        : `Proceed to Secure Payment • ${formatINR(grandTotal)}`}
                    </button>
                  )}

                  <div className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-[#6E635C]">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8C4A3B]" />
                    <span>
                      <strong>7-Day Easy Size Exchange</strong> &amp; effortless
                      1-click cancellation anytime prior to Madurai studio
                      courier handover.
                    </span>
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>
      </main>
      <Footer />

      {gatewayModalSession && (
        <PaymentGatewayModal
          open={Boolean(gatewayModalSession)}
          orderId={gatewayModalSession.orderId}
          orderNumber={gatewayModalSession.orderNumber}
          amountInr={gatewayModalSession.amount}
          gateway={gatewayModalSession.gateway}
          gatewayOrderId={gatewayModalSession.gatewayOrderId}
          gatewayKeyId={gatewayModalSession.gatewayKeyId}
          customerName={name}
          customerEmail={email}
          customerPhone={phone}
          onSuccess={(confirmedOrderId) => {
            setGatewayModalSession(null);
            clearCart();
            router.push(`/track/${confirmedOrderId}?placed=1`);
          }}
          onFailure={(msg) => {
            const failed = gatewayModalSession;
            setGatewayModalSession(null);
            setFailedOrderSession({
              orderId: failed.orderId,
              orderNumber: failed.orderNumber,
              message: msg,
            });
          }}
          onClose={() => setGatewayModalSession(null)}
        />
      )}
    </>
  );
}
