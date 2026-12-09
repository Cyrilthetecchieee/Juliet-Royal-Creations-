"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  RefreshCw,
  RotateCcw,
  Truck,
  XCircle,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CatalogImage from "@/components/CatalogImage";
import PaymentGatewayModal from "@/components/commerce/PaymentGatewayModal";
import PayPalCheckoutButton from "@/components/checkout/PayPalCheckoutButton";
import { ALL_SIZES, SizeOption, formatINR } from "@/data/products";
import {
  formatIstDateTime,
  formatShortIstDate,
} from "@/lib/shipping/eddCalculator";
import {
  FulfillmentStatus,
  OrderDocument,
  PaymentGatewayProvider,
  ShipmentDocument,
  TRACKING_MILESTONE_LABELS,
  TrackingEventDocument,
  TrackingMilestoneStep,
} from "@/types/commerce";

const CANONICAL_STEPS: TrackingMilestoneStep[] = [1, 2, 3, 4, 5];

function deriveCurrentMilestoneStep(
  order: OrderDocument,
  shipment: ShipmentDocument | null
): TrackingMilestoneStep {
  if (shipment?.currentMilestoneStep) {
    return shipment.currentMilestoneStep;
  }
  const map: Record<FulfillmentStatus, TrackingMilestoneStep> = {
    UNCONFIRMED: 1,
    PACKING: 1,
    READY_TO_SHIP: 2,
    MANIFESTED: 2,
    PICKED_UP: 3,
    IN_TRANSIT: 3,
    OUT_FOR_DELIVERY: 4,
    DELIVERED: 5,
    RTO_IN_TRANSIT: 3,
    RTO_DELIVERED: 3,
    CANCELLED: 1,
  };
  return map[order.fulfillmentStatus] ?? 1;
}

function BuyerLiveOrderTrackingContent() {
  const params = useParams<{ orderId: string }>();
  const searchParams = useSearchParams();
  const orderIdParam = params?.orderId ?? "";
  const placedParam = searchParams?.get("placed");
  const justPlaced = placedParam === "1" || placedParam === "true";

  const [order, setOrder] = useState<OrderDocument | null>(null);
  const [shipment, setShipment] = useState<ShipmentDocument | null>(null);
  const [events, setEvents] = useState<TrackingEventDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [copiedAwb, setCopiedAwb] = useState(false);
  const [scansExpanded, setScansExpanded] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  // NDR buyer re-attempt inputs
  const [ndrLandmark, setNdrLandmark] = useState("");
  const [ndrPhone, setNdrPhone] = useState("");

  // 7-day size exchange panel
  const [showExchangePanel, setShowExchangePanel] = useState(false);
  const [exchangeProductId, setExchangeProductId] = useState("");
  const [exchangeSize, setExchangeSize] = useState<SizeOption>("L");
  const [exchangeReason, setExchangeReason] = useState(
    "Prefer a more relaxed fit"
  );

  // One-click payment retry gateway session
  const [retrySession, setRetrySession] = useState<{
    orderId: string;
    orderNumber: string;
    gateway: PaymentGatewayProvider;
    gatewayOrderId: string;
    gatewayKeyId: string | null;
    amount: number;
  } | null>(null);

  const loadOrderData = useCallback(async () => {
    if (!orderIdParam) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(orderIdParam)}`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as {
        error?: string;
        order?: OrderDocument;
        shipment?: ShipmentDocument | null;
        events?: TrackingEventDocument[];
      };
      if (!res.ok || !data.order) {
        setErrorMsg(data.error || "Order not found.");
        return;
      }
      setOrder(data.order);
      setShipment(data.shipment ?? null);
      setEvents(data.events ?? []);
      if (data.order.items[0] && !exchangeProductId) {
        setExchangeProductId(data.order.items[0].productId);
      }
    } catch {
      setErrorMsg("Unable to load tracking updates.");
    } finally {
      setLoading(false);
    }
  }, [orderIdParam, exchangeProductId]);

  useEffect(() => {
    void loadOrderData();
  }, [loadOrderData]);

  const activeStep = useMemo(
    () => (order ? deriveCurrentMilestoneStep(order, shipment) : 1),
    [order, shipment]
  );

  const latestSubtitleByStep = useMemo(() => {
    const map: Partial<Record<TrackingMilestoneStep, TrackingEventDocument>> =
      {};
    for (const ev of events) {
      if (!map[ev.normalizedStep]) {
        map[ev.normalizedStep] = ev;
      }
    }
    return map;
  }, [events]);

  const handleCopyAwb = () => {
    const awb = shipment?.awb || order?.awb;
    if (!awb) return;
    void navigator.clipboard?.writeText(awb);
    setCopiedAwb(true);
    setTimeout(() => setCopiedAwb(false), 2200);
  };

  const handleBuyerAction = async (payload: Record<string, unknown>) => {
    if (!order) return;
    setActionBusy(true);
    setActionMessage(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.orderId)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setActionMessage(data.error || "Could not complete request.");
        return;
      }
      setActionMessage("Your request has been confirmed by our Madurai studio.");
      setShowExchangePanel(false);
      await loadOrderData();
    } finally {
      setActionBusy(false);
    }
  };

  const handleRetryPayment = async () => {
    if (!order) return;
    setActionBusy(true);
    try {
      const res = await fetch("/api/checkout/retry-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.orderId }),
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
        setActionMessage(data.error || "Unable to re-initialize payment.");
        return;
      }
      setRetrySession({
        orderId: data.orderId,
        orderNumber: data.orderNumber,
        gateway: data.gateway,
        gatewayOrderId: data.gatewayOrderId,
        gatewayKeyId: data.gatewayKeyId ?? null,
        amount: data.amount,
      });
    } finally {
      setActionBusy(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar forceSolid />
        <main className="flex min-h-screen items-center justify-center bg-[#F8F7F2] pt-24 text-sm text-[#6E635C]">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#8C4A3B]" />
          Loading live parcel milestones...
        </main>
      </>
    );
  }

  if (errorMsg || !order) {
    return (
      <>
        <Navbar forceSolid />
        <main className="min-h-screen bg-[#F8F7F2] pt-28 pb-20 text-[#1C1816]">
          <div className="mx-auto max-w-md rounded-3xl border border-[#E6DFD5] bg-white p-8 text-center shadow-sm">
            <h1 className="font-cormorant text-3xl font-normal">
              Order Not Found
            </h1>
            <p className="mt-2 text-xs text-[#6E635C]">
              {errorMsg || "Please verify your Order ID or Waybill."}
            </p>
            <Link
              href="/track"
              className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-[#1C1816] px-5 py-2.5 text-xs font-medium text-[#F8F7F2]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Order Lookup
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const displayEdd = shipment?.estimatedDeliveryDate
    ? formatShortIstDate(shipment.estimatedDeliveryDate)
    : `${formatShortIstDate(order.promisedEddStart)} – ${formatShortIstDate(
        order.promisedEddEnd
      )}`;

  const canCancelPreDispatch = [
    "UNCONFIRMED",
    "PACKING",
    "READY_TO_SHIP",
    "MANIFESTED",
  ].includes(order.fulfillmentStatus);

  const whatsappText = encodeURIComponent(
    `Hello Juliet Royal Creations Concierge, I need assistance with my Order ${
      order.orderNumber
    }${order.awb ? ` (AWB: ${order.awb})` : ""}.`
  );

  return (
    <>
      <Navbar forceSolid />
      <main className="min-h-screen bg-[#F8F7F2] pt-24 pb-20 text-[#1C1816]">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          {/* Top Navigation Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/track"
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#6E635C] hover:text-[#8C4A3B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Track Another Order
            </Link>

            <button
              type="button"
              onClick={() => void loadOrderData()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DFD5] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1C1816] hover:border-[#8C4A3B]"
            >
              <RefreshCw className="h-3 w-3 text-[#8C4A3B]" />
              Refresh Live Status
            </button>
          </div>

          {/* Post-Checkout Confirmation Toast Banner */}
          {justPlaced && (
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-800/25 bg-emerald-950/5 p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-800" />
              <div className="text-xs leading-relaxed">
                <p className="text-sm font-semibold text-[#1C1816]">
                  Thank you, {order.customer.name}! Order {order.orderNumber} is
                  confirmed.
                </p>
                <p className="text-[#4A403A]">
                  Our Madurai studio team has received your order. Bookmark this
                  page for live doorstep tracking updates.
                </p>
              </div>
            </div>
          )}

          {/* One-Click Retry Payment Banner (if FAILED or PENDING Prepaid / PayPal) */}
          {(order.paymentMethod === "PREPAID" ||
            order.paymentMethod === "PAYPAL") &&
            (order.paymentStatus === "FAILED" ||
              order.paymentStatus === "PENDING") &&
            order.fulfillmentStatus !== "CANCELLED" && (
              <div className="mb-6 rounded-2xl border border-[#8C4A3B]/45 bg-[#8C4A3B]/10 p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#8C4A3B]">
                      Payment {order.paymentStatus}
                    </span>
                    <h2 className="mt-0.5 font-cormorant text-2xl font-medium">
                      Complete Payment to Dispatch Your Order
                    </h2>
                    <p className="mt-1 text-xs text-[#4A403A]">
                      Your pure cotton pieces are reserved. Retry online payment
                      with 1 click — no need to re-enter your address.
                    </p>
                  </div>
                  {order.paymentMethod === "PAYPAL" ? (
                    <div className="w-full sm:w-80 shrink-0 rounded-2xl border border-[#E6DFD5] bg-white p-3">
                      <PayPalCheckoutButton
                        orderId={order.orderId}
                        customer={{
                          name: order.customer.name,
                          phone: order.customer.phone,
                          email: order.customer.email,
                        }}
                        shippingAddress={order.customer.shippingAddress}
                        items={order.items.map((item) => ({
                          productId: item.productId,
                          size: item.size,
                          qty: item.qty,
                        }))}
                        couponCode={order.pricing.couponCode}
                        grandTotalInr={order.pricing.grandTotal}
                        onSuccess={() => {
                          setActionMessage(
                            "PayPal payment captured! Your order is now queued for Madurai studio packing."
                          );
                          void loadOrderData();
                        }}
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={handleRetryPayment}
                      className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#8C4A3B] px-5 py-3 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F7F2] hover:bg-[#1C1816]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Retry Payment ({formatINR(order.pricing.grandTotal)})
                    </button>
                  )}
                </div>
              </div>
            )}

          {/* PARALLEL EXCEPTION / NDR ACTION BANNER (Does NOT break 5-step progress bar) */}
          {shipment?.isException && order.fulfillmentStatus !== "CANCELLED" && (
            <div className="mb-6 rounded-3xl border border-[#8C4A3B]/45 bg-[#FFF9F5] p-5 sm:p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#8C4A3B]" />
                <div className="flex-1">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#8C4A3B]">
                    Action Recommended &bull;{" "}
                    {shipment.exceptionType || "Delivery Attempted"}
                  </span>
                  <h2 className="mt-0.5 font-cormorant text-2xl font-medium text-[#1C1816]">
                    Delivery attempted — confirm your availability or alternate
                    landmark
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#4A403A]">
                    {shipment.exceptionNote}
                  </p>

                  {shipment.exceptionType !== "RTO" && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handleBuyerAction({
                          action: "CONFIRM_NDR_REATTEMPT",
                          landmark: ndrLandmark,
                          alternatePhone: ndrPhone,
                        });
                      }}
                      className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                    >
                      <input
                        type="text"
                        required
                        value={ndrLandmark}
                        onChange={(e) => setNdrLandmark(e.target.value)}
                        placeholder="Add landmark / gate instructions"
                        className="rounded-xl border border-[#E6DFD5] bg-white px-3.5 py-2 text-xs text-[#1C1816] focus:border-[#8C4A3B] focus:outline-none"
                      />
                      <input
                        type="tel"
                        maxLength={10}
                        value={ndrPhone}
                        onChange={(e) =>
                          setNdrPhone(
                            e.target.value.replace(/\D/g, "").slice(0, 10)
                          )
                        }
                        placeholder="Alternate 10-digit mobile (optional)"
                        className="rounded-xl border border-[#E6DFD5] bg-white px-3.5 py-2 text-xs text-[#1C1816] focus:border-[#8C4A3B] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={actionBusy}
                        className="rounded-xl bg-[#8C4A3B] px-4 py-2 text-xs font-medium text-[#F8F7F2] transition-colors hover:bg-[#1C1816]"
                      >
                        Confirm Priority Re-Attempt
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}

          {actionMessage && (
            <div className="mb-6 rounded-2xl border border-[#8C4A3B]/30 bg-[#F3EFE7] px-4 py-3 text-xs font-medium text-[#1C1816]">
              {actionMessage}
            </div>
          )}

          {/* HERO ESTIMATED DELIVERY & 5-STEP CANONICAL PROGRESS CARD */}
          <section className="rounded-3xl border border-[#E6DFD5] bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col justify-between gap-4 border-b border-[#E6DFD5] pb-6 md:flex-row md:items-end">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#F3EFE7] px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#8C4A3B]">
                    {order.fulfillmentStatus === "CANCELLED"
                      ? "Order Cancelled"
                      : TRACKING_MILESTONE_LABELS[activeStep]}
                  </span>
                  <span className="text-xs text-[#6E635C]">
                    Order #{order.orderNumber}
                  </span>
                </div>

                <h1 className="mt-2.5 font-cormorant text-3xl sm:text-4xl font-normal text-[#1C1816]">
                  {order.fulfillmentStatus === "DELIVERED" ? (
                    <>Delivered on {displayEdd}</>
                  ) : order.fulfillmentStatus === "CANCELLED" ? (
                    <>Cancelled Pre-Dispatch</>
                  ) : (
                    <>
                      Estimated Delivery:{" "}
                      <span className="text-[#8C4A3B]">{displayEdd}</span>
                    </>
                  )}
                </h1>

                {shipment?.currentLocation && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#6E635C]">
                    <MapPin className="h-3.5 w-3.5 text-[#8C4A3B]" />
                    <span>
                      Latest Hub: <strong>{shipment.currentLocation}</strong>
                    </span>
                  </p>
                )}
              </div>

              {/* Copyable AWB Waybill + Direct Carrier Tracking Link */}
              {(shipment?.awb || order.awb) && (
                <div className="rounded-2xl border border-[#E6DFD5] bg-[#F8F7F2] px-4 py-3 text-xs">
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-[#6E635C]">
                    {shipment?.serviceName ||
                      order.assignedServiceName ||
                      "Courier Waybill"}
                  </span>
                  <div className="mt-1 flex items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-[#1C1816]">
                      {shipment?.awb || order.awb}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyAwb}
                      aria-label="Copy AWB waybill"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E6DFD5] bg-white px-2 py-1 text-[11px] font-medium text-[#1C1816] hover:border-[#8C4A3B]"
                    >
                      {copiedAwb ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-700" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3 text-[#8C4A3B]" />
                          Copy
                        </>
                      )}
                    </button>
                    {shipment?.trackingUrl && (
                      <a
                        href={shipment.trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8C4A3B] hover:underline"
                      >
                        Carrier Site
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 5-Step Horizontal (Desktop) / Vertical (Mobile) Canonical Milestone Bar */}
            {order.fulfillmentStatus !== "CANCELLED" && (
              <div className="mt-8">
                {/* Desktop Horizontal Stepper */}
                <div className="hidden md:grid md:grid-cols-5 md:gap-4">
                  {CANONICAL_STEPS.map((step) => {
                    const completed = step < activeStep || order.fulfillmentStatus === "DELIVERED";
                    const current =
                      step === activeStep &&
                      order.fulfillmentStatus !== "DELIVERED";
                    const matchedEvent = latestSubtitleByStep[step];

                    return (
                      <div key={step} className="relative flex flex-col">
                        <div className="flex items-center">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-all ${
                              completed
                                ? "border-[#8C4A3B] bg-[#8C4A3B] text-[#F8F7F2]"
                                : current
                                ? "border-[#1C1816] bg-[#1C1816] text-[#F8F7F2] ring-4 ring-[#8C4A3B]/15"
                                : "border-[#E6DFD5] bg-[#F8F7F2] text-[#6E635C]"
                            }`}
                          >
                            {completed ? (
                              <Check className="h-4 w-4" strokeWidth={2.2} />
                            ) : (
                              step
                            )}
                          </div>
                          {step < 5 && (
                            <div
                              className={`ml-2 h-[2px] flex-1 ${
                                step < activeStep
                                  ? "bg-[#8C4A3B]"
                                  : "bg-[#E6DFD5]"
                              }`}
                            />
                          )}
                        </div>

                        <p
                          className={`mt-3 text-xs font-semibold ${
                            completed || current
                              ? "text-[#1C1816]"
                              : "text-[#6E635C]"
                          }`}
                        >
                          {TRACKING_MILESTONE_LABELS[step]}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#6E635C]">
                          {matchedEvent
                            ? matchedEvent.buyerSubtitle
                            : step === 1
                            ? "Verified at Madurai studio"
                            : step === 2
                            ? "Quality check & waybill"
                            : step === 3
                            ? "Regional hub transit"
                            : step === 4
                            ? "Local courier executive"
                            : "Doorstep handover"}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Mobile Vertical Stepper */}
                <div className="space-y-4 md:hidden">
                  {CANONICAL_STEPS.map((step) => {
                    const completed =
                      step < activeStep ||
                      order.fulfillmentStatus === "DELIVERED";
                    const current =
                      step === activeStep &&
                      order.fulfillmentStatus !== "DELIVERED";
                    const matchedEvent = latestSubtitleByStep[step];

                    return (
                      <div key={step} className="flex items-start gap-3.5">
                        <div
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                            completed
                              ? "bg-[#8C4A3B] text-[#F8F7F2]"
                              : current
                              ? "bg-[#1C1816] text-[#F8F7F2]"
                              : "border border-[#E6DFD5] bg-[#F8F7F2] text-[#6E635C]"
                          }`}
                        >
                          {completed ? <Check className="h-3.5 w-3.5" /> : step}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#1C1816]">
                            {TRACKING_MILESTONE_LABELS[step]}
                          </p>
                          {matchedEvent && (
                            <p className="mt-0.5 text-[11px] text-[#6E635C]">
                              {matchedEvent.buyerSubtitle}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* LOWER 2-COLUMN GRID: Live Scan History Accordion + Order Summary & Quick Actions */}
          <div className="mt-7 grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
            {/* LEFT: Live Scan History Accordion (Newest Scan on Top) */}
            <section className="rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-sm lg:col-span-7">
              <button
                type="button"
                onClick={() => setScansExpanded((p) => !p)}
                aria-expanded={scansExpanded}
                className="flex w-full items-center justify-between text-left"
              >
                <div>
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#8C4A3B]">
                    Chronological Hub Ledger
                  </span>
                  <h2 className="mt-0.5 font-cormorant text-2xl font-medium">
                    Live Carrier Scan History ({events.length})
                  </h2>
                </div>
                {scansExpanded ? (
                  <ChevronUp className="h-5 w-5 text-[#6E635C]" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-[#6E635C]" />
                )}
              </button>

              {scansExpanded && (
                <div className="mt-5">
                  {events.length === 0 ? (
                    <p className="text-xs text-[#6E635C]">
                      Awaiting initial payment / studio confirmation scan.
                    </p>
                  ) : (
                    <ol className="relative ml-2.5 space-y-5 border-l border-[#E6DFD5] pl-6">
                      {events.map((ev, index) => (
                        <li key={ev.eventId} className="relative">
                          <span
                            className={`absolute -left-[30px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-white ${
                              ev.isExceptionScan
                                ? "bg-amber-600"
                                : index === 0
                                ? "bg-[#8C4A3B]"
                                : "bg-[#D5CCC0]"
                            }`}
                          />
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="text-xs font-semibold text-[#1C1816]">
                              {ev.buyerTitle}
                            </p>
                            <time className="text-[11px] text-[#6E635C]">
                              {formatIstDateTime(ev.timestamp)}
                            </time>
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#4A403A]">
                            {ev.buyerSubtitle}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#6E635C]">
                            <span>{ev.location}</span>
                            <span>&bull;</span>
                            <span className="rounded bg-[#F3EFE7] px-1.5 py-0.5 font-mono text-[10px]">
                              {ev.rawCode}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              )}
            </section>

            {/* RIGHT: Ordered Item Summary, Shipping Address & Quick Actions */}
            <div className="space-y-6 lg:col-span-5">
              {/* Quick Actions Card */}
              <section className="rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-sm">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#8C4A3B]">
                  Concierge &amp; Self-Service
                </span>
                <h2 className="mt-0.5 font-cormorant text-2xl font-medium">
                  Quick Order Actions
                </h2>

                <div className="mt-4 grid grid-cols-1 gap-2.5 text-xs">
                  <Link
                    href={`/orders/${order.orderId}/invoice`}
                    target="_blank"
                    className="flex items-center justify-between rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-4 py-3 font-medium text-[#1C1816] transition-colors hover:border-[#8C4A3B]"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[#8C4A3B]" />
                      Download GST Tax Invoice
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#6E635C]" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setShowExchangePanel((p) => !p)}
                    className="flex items-center justify-between rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-4 py-3 font-medium text-[#1C1816] transition-colors hover:border-[#8C4A3B]"
                  >
                    <span className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-[#8C4A3B]" />
                      Request 7-Day Size Exchange
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-[#6E635C]" />
                  </button>

                  {showExchangePanel && (
                    <div className="rounded-2xl border border-[#E6DFD5] bg-[#F3EFE7]/70 p-3.5 space-y-2.5">
                      <label className="block text-[11px] font-medium text-[#6E635C]">
                        Select Style &amp; Preferred New Size (S&ndash;3XL)
                      </label>
                      <select
                        value={exchangeProductId}
                        onChange={(e) => setExchangeProductId(e.target.value)}
                        className="w-full rounded-xl border border-[#E6DFD5] bg-white px-3 py-2 text-xs"
                      >
                        {order.items.map((item) => (
                          <option key={item.productId} value={item.productId}>
                            {item.title} (Current: {item.size})
                          </option>
                        ))}
                      </select>

                      <div className="grid grid-cols-6 gap-1.5">
                        {ALL_SIZES.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setExchangeSize(sz)}
                            className={`rounded-lg py-1.5 text-xs font-medium ${
                              exchangeSize === sz
                                ? "bg-[#1C1816] text-[#F8F7F2]"
                                : "border border-[#E6DFD5] bg-white text-[#1C1816]"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>

                      <input
                        type="text"
                        value={exchangeReason}
                        onChange={(e) => setExchangeReason(e.target.value)}
                        placeholder="Reason for exchange"
                        className="w-full rounded-xl border border-[#E6DFD5] bg-white px-3 py-2 text-xs"
                      />

                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() =>
                          void handleBuyerAction({
                            action: "REQUEST_SIZE_EXCHANGE",
                            productId: exchangeProductId,
                            requestedSize: exchangeSize,
                            reason: exchangeReason,
                          })
                        }
                        className="w-full rounded-xl bg-[#1C1816] py-2 text-xs font-medium text-[#F8F7F2] hover:bg-[#8C4A3B]"
                      >
                        Submit Size Exchange Request
                      </button>
                    </div>
                  )}

                  <a
                    href={`https://wa.me/919840123456?text=${whatsappText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-4 py-3 font-medium text-[#1C1816] transition-colors hover:border-[#8C4A3B]"
                  >
                    <span className="flex items-center gap-2">
                      <MessageCircle className="h-4 w-4 text-emerald-700" />
                      Need Help on WhatsApp
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#6E635C]" />
                  </a>

                  {canCancelPreDispatch && (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() =>
                        void handleBuyerAction({
                          action: "CANCEL_PRE_DISPATCH",
                          reason: "Customer requested pre-dispatch cancellation",
                        })
                      }
                      className="flex items-center justify-between rounded-xl border border-[#E6DFD5] bg-white px-4 py-2.5 text-[#6E635C] transition-colors hover:border-[#8C4A3B] hover:text-[#8C4A3B]"
                    >
                      <span className="flex items-center gap-2">
                        <XCircle className="h-4 w-4" />
                        Cancel Order (Pre-Dispatch)
                      </span>
                    </button>
                  )}
                </div>

                {order.exchangeRequests && order.exchangeRequests.length > 0 && (
                  <div className="mt-3 rounded-xl bg-[#F3EFE7] p-3 text-[11px] text-[#1C1816]">
                    <strong>Exchange Requested:</strong> New size{" "}
                    {
                      order.exchangeRequests[order.exchangeRequests.length - 1]
                        .requestedSize
                    }{" "}
                    queued for reverse pickup.
                  </div>
                )}
              </section>

              {/* Ordered Items & Delivery Address Summary */}
              <section className="rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-sm text-xs">
                <h2 className="font-cormorant text-2xl font-medium">
                  Items in This Parcel
                </h2>

                <ul className="mt-4 space-y-3">
                  {order.items.map((item) => (
                    <li
                      key={`${item.productId}-${item.size}`}
                      className="flex items-center gap-3 rounded-2xl border border-[#E6DFD5]/80 bg-[#F8F7F2] p-2.5"
                    >
                      <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-[#E6DFD5]">
                        <CatalogImage
                          primarySrc={item.image}
                          alt={item.title}
                          fill
                          sizes="50px"
                          className="object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-cormorant text-base font-medium text-[#1C1816]">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#6E635C]">
                          Size {item.size} &bull; Qty {item.qty}
                        </p>
                      </div>
                      <span className="font-semibold text-[#1C1816]">
                        {formatINR(item.unitPrice * item.qty)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 space-y-1.5 border-t border-[#E6DFD5] pt-3 text-[#6E635C]">
                  <div className="flex justify-between">
                    <span>Payment Method</span>
                    <span className="font-medium text-[#1C1816]">
                      {order.paymentMethod} ({order.paymentStatus})
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold text-[#1C1816]">
                    <span>Total Amount</span>
                    <span>{formatINR(order.pricing.grandTotal)}</span>
                  </div>
                </div>

                <div className="mt-4 border-t border-[#E6DFD5] pt-3">
                  <span className="text-[10px] uppercase tracking-[0.16em] text-[#6E635C]">
                    Delivery Address
                  </span>
                  <p className="mt-1 font-medium text-[#1C1816]">
                    {order.customer.name}
                  </p>
                  <p className="mt-0.5 leading-relaxed text-[#6E635C]">
                    {order.customer.shippingAddress.line1}
                    {order.customer.shippingAddress.line2
                      ? `, ${order.customer.shippingAddress.line2}`
                      : ""}
                    , {order.customer.shippingAddress.city},{" "}
                    {order.customer.shippingAddress.state} &ndash;{" "}
                    {order.customer.shippingAddress.pincode}
                  </p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {retrySession && (
        <PaymentGatewayModal
          open={Boolean(retrySession)}
          orderId={retrySession.orderId}
          orderNumber={retrySession.orderNumber}
          amountInr={retrySession.amount}
          gateway={retrySession.gateway}
          gatewayOrderId={retrySession.gatewayOrderId}
          gatewayKeyId={retrySession.gatewayKeyId}
          customerName={order.customer.name}
          customerEmail={order.customer.email}
          customerPhone={order.customer.phone}
          onSuccess={() => {
            setRetrySession(null);
            setActionMessage("Payment captured! Your order is now queued for Madurai studio packing.");
            void loadOrderData();
          }}
          onFailure={(msg) => {
            setRetrySession(null);
            setActionMessage(msg);
            void loadOrderData();
          }}
          onClose={() => setRetrySession(null)}
        />
      )}
    </>
  );
}

export default function BuyerLiveOrderTrackingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8F7F2] text-sm text-[#6E635C]">
          Loading order tracking...
        </div>
      }
    >
      <BuyerLiveOrderTrackingContent />
    </Suspense>
  );
}
