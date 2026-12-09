"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  Lock,
  Package,
  Printer,
  RefreshCw,
  Search,
  Send,
  Truck,
  X,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import CatalogImage from "@/components/CatalogImage";
import { formatINR } from "@/data/products";
import {
  formatIstDateTime,
  formatShortIstDate,
} from "@/lib/shipping/eddCalculator";
import {
  CarrierCode,
  CarrierRateQuote,
  OrderDocument,
  ShipmentDocument,
} from "@/types/commerce";

type QueueTabId =
  | "ALL"
  | "NEEDS_PACKING"
  | "READY_TO_SHIP"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "EXCEPTIONS"
  | "DELIVERED"
  | "RTO";

const QUEUE_TABS: { id: QueueTabId; label: string }[] = [
  { id: "ALL", label: "All Orders" },
  { id: "NEEDS_PACKING", label: "Needs Packing" },
  { id: "READY_TO_SHIP", label: "Ready to Ship" },
  { id: "IN_TRANSIT", label: "In Transit" },
  { id: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { id: "EXCEPTIONS", label: "Exceptions / NDR" },
  { id: "DELIVERED", label: "Delivered" },
  { id: "RTO", label: "RTO" },
];

const PASSCODE_STORAGE_KEY = "jrc-admin-passcode";

export default function AdminOrdersConsolePage() {
  const [passcodeInput, setPasscodeInput] = useState("JRC-ADMIN-2026");
  const [authenticatedPasscode, setAuthenticatedPasscode] = useState<
    string | null
  >(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [orders, setOrders] = useState<OrderDocument[]>([]);
  const [shipmentsByAwb, setShipmentsByAwb] = useState<
    Record<string, ShipmentDocument>
  >({});
  const [loading, setLoading] = useState(false);
  const [syncingActive, setSyncingActive] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<QueueTabId>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Drawer state
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [carrierQuotes, setCarrierQuotes] = useState<CarrierRateQuote[]>([]);
  const [loadingQuotes, setLoadingQuotes] = useState(false);
  const [chosenServiceId, setChosenServiceId] =
    useState<string>("DELHIVERY_SURFACE");
  const [chosenCarrierCode, setChosenCarrierCode] =
    useState<CarrierCode>("DELHIVERY");
  const [actionBusy, setActionBusy] = useState(false);

  // Pickup & NDR inputs
  const [pickupDate, setPickupDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [pickupSlot, setPickupSlot] = useState("14:00 - 18:00 IST");
  const [ndrInstruction, setNdrInstruction] = useState("");

  const fetchOrders = useCallback(async (passcode: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/orders", {
        headers: { "x-admin-passcode": passcode },
        cache: "no-store",
      });
      const data = (await res.json()) as {
        error?: string;
        orders?: OrderDocument[];
        shipmentsByAwb?: Record<string, ShipmentDocument>;
      };
      if (!res.ok) {
        setAuthError(data.error || "Invalid passcode.");
        setAuthenticatedPasscode(null);
        return;
      }
      setAuthenticatedPasscode(passcode);
      try {
        window.sessionStorage.setItem(PASSCODE_STORAGE_KEY, passcode);
      } catch {
        // Ignore storage errors
      }
      setOrders(data.orders ?? []);
      setShipmentsByAwb(data.shipmentsByAwb ?? {});
    } catch {
      setAuthError("Unable to load studio orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(PASSCODE_STORAGE_KEY);
      if (saved) {
        setPasscodeInput(saved);
        void fetchOrders(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, [fetchOrders]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.orderId === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  const selectedShipment = useMemo(
    () =>
      selectedOrder?.awb ? shipmentsByAwb[selectedOrder.awb] ?? null : null,
    [selectedOrder, shipmentsByAwb]
  );

  // Load live carrier quotes whenever drawer opens on an order
  useEffect(() => {
    if (!selectedOrder || !authenticatedPasscode) return;
    setLoadingQuotes(true);
    fetch(
      `/api/admin/orders?quoteOrderId=${encodeURIComponent(
        selectedOrder.orderId
      )}`,
      {
        headers: { "x-admin-passcode": authenticatedPasscode },
        cache: "no-store",
      }
    )
      .then((r) => r.json())
      .then((d: { quotes?: CarrierRateQuote[] }) => {
        const list = d.quotes ?? [];
        setCarrierQuotes(list);
        const rec =
          list.find((q) => q.carrierCode === "DELHIVERY" && q.recommended) ??
          list.find((q) => q.carrierCode === "DELHIVERY") ??
          list[0];
        if (rec) {
          setChosenServiceId(rec.serviceId);
          setChosenCarrierCode(rec.carrierCode);
        }
      })
      .finally(() => setLoadingQuotes(false));
  }, [selectedOrder?.orderId, authenticatedPasscode]);

  const matchesTab = useCallback(
    (order: OrderDocument, tab: QueueTabId): boolean => {
      const shipment = order.awb ? shipmentsByAwb[order.awb] : null;
      const isRto =
        order.fulfillmentStatus === "RTO_IN_TRANSIT" ||
        order.fulfillmentStatus === "RTO_DELIVERED";
      const hasException = Boolean(shipment?.isException) && !isRto;

      switch (tab) {
        case "ALL":
          return true;
        case "NEEDS_PACKING":
          return order.fulfillmentStatus === "PACKING";
        case "READY_TO_SHIP":
          return (
            order.fulfillmentStatus === "READY_TO_SHIP" ||
            order.fulfillmentStatus === "MANIFESTED"
          );
        case "IN_TRANSIT":
          return (
            order.fulfillmentStatus === "PICKED_UP" ||
            order.fulfillmentStatus === "IN_TRANSIT"
          );
        case "OUT_FOR_DELIVERY":
          return (
            order.fulfillmentStatus === "OUT_FOR_DELIVERY" && !hasException
          );
        case "EXCEPTIONS":
          return hasException;
        case "DELIVERED":
          return order.fulfillmentStatus === "DELIVERED";
        case "RTO":
          return isRto;
        default:
          return true;
      }
    },
    [shipmentsByAwb]
  );

  const tabCounts = useMemo(() => {
    const counts: Record<QueueTabId, number> = {
      ALL: orders.length,
      NEEDS_PACKING: 0,
      READY_TO_SHIP: 0,
      IN_TRANSIT: 0,
      OUT_FOR_DELIVERY: 0,
      EXCEPTIONS: 0,
      DELIVERED: 0,
      RTO: 0,
    };
    for (const o of orders) {
      for (const tab of QUEUE_TABS) {
        if (tab.id !== "ALL" && matchesTab(o, tab.id)) {
          counts[tab.id] += 1;
        }
      }
    }
    return counts;
  }, [orders, matchesTab]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (!matchesTab(o, activeTab)) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        o.customer.phone.includes(q) ||
        o.customer.shippingAddress.pincode.includes(q) ||
        (o.awb && o.awb.toLowerCase().includes(q))
      );
    });
  }, [orders, activeTab, searchQuery, matchesTab]);

  const executeShippingAction = async (
    payload: Record<string, unknown>,
    successMsg: string
  ) => {
    if (!authenticatedPasscode) return;
    setActionBusy(true);
    setStatusBanner(null);
    try {
      const res = await fetch("/api/admin/ship", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-passcode": authenticatedPasscode,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatusBanner(data.error || "Action failed.");
        return;
      }
      setStatusBanner(successMsg);
      await fetchOrders(authenticatedPasscode);
    } catch {
      setStatusBanner("Network error executing shipping action.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleSyncActiveShipments = async () => {
    setSyncingActive(true);
    setStatusBanner(null);
    try {
      const res = await fetch("/api/shipping/sync-active", { method: "POST" });
      const data = (await res.json()) as { activeCount?: number };
      setStatusBanner(
        `Synced ${data.activeCount ?? 0} active non-terminal shipments with carrier hubs.`
      );
      if (authenticatedPasscode) {
        await fetchOrders(authenticatedPasscode);
      }
    } finally {
      setSyncingActive(false);
    }
  };

  return (
    <>
      <Navbar forceSolid />
      <main className="min-h-screen bg-[#F8F7F2] pt-24 pb-20 text-[#1C1816]">
        {!authenticatedPasscode ? (
          <div className="mx-auto mt-10 max-w-md px-5">
            <div className="rounded-3xl border border-[#E6DFD5] bg-white p-8 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F3EFE7] text-[#8C4A3B]">
                <Lock className="h-5 w-5" />
              </div>
              <span className="mt-4 block text-[11px] font-medium uppercase tracking-[0.18em] text-[#8C4A3B]">
                Madurai Dispatch Hub (625001)
              </span>
              <h1 className="mt-1 font-cormorant text-3xl font-medium">
                Atelier Shipping Console
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-[#6E635C]">
                Enter the studio fulfillment passcode to manage orders, manifest
                Delhivery &amp; multi-carrier waybills, print thermal labels,
                and handle NDR exceptions.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void fetchOrders(passcodeInput);
                }}
                className="mt-5 space-y-3"
              >
                <input
                  type="password"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Studio Passcode"
                  className="w-full rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3.5 py-2.5 text-sm text-[#1C1816] focus:border-[#8C4A3B] focus:bg-white focus:outline-none"
                />
                {authError && (
                  <p className="text-xs text-[#8C4A3B]">{authError}</p>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C1816] py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B]"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Unlock Shipping Console"
                  )}
                </button>
                <p className="text-center text-[11px] text-[#6E635C]">
                  Default studio passcode: <code>JRC-ADMIN-2026</code>
                </p>
              </form>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
            {/* Console Header */}
            <div className="flex flex-col justify-between gap-4 border-b border-[#E6DFD5] pb-6 md:flex-row md:items-end">
              <div>
                <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#8C4A3B]">
                  Juliet Royal Creations &bull; Multi-Carrier Orchestrator
                </span>
                <h1 className="mt-1 font-cormorant text-3xl sm:text-4xl font-normal">
                  Fulfillment &amp; Live Dispatch Console
                </h1>
                <p className="mt-1 text-xs text-[#6E635C]">
                  Origin Warehouse: Madurai Hub (625001) &bull; Cut-off: 3:00 PM
                  IST (Mon&ndash;Sat)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={syncingActive}
                  onClick={handleSyncActiveShipments}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E6DFD5] bg-white px-4 py-2.5 text-xs font-medium text-[#1C1816] shadow-sm transition-colors hover:border-[#8C4A3B] hover:text-[#8C4A3B]"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      syncingActive ? "animate-spin text-[#8C4A3B]" : ""
                    }`}
                  />
                  Sync Active Shipments
                </button>

                <Link
                  href="/track"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C1816] px-4 py-2.5 text-xs font-medium text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B]"
                >
                  Buyer Tracking Portal
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {statusBanner && (
              <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#8C4A3B]/30 bg-[#F3EFE7] px-4 py-3 text-xs text-[#1C1816]">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#8C4A3B]" />
                  {statusBanner}
                </span>
                <button
                  type="button"
                  onClick={() => setStatusBanner(null)}
                  className="text-[#6E635C] hover:text-[#1C1816]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Queue Tabs + Search */}
            <div className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div className="flex flex-wrap items-center gap-2">
                {QUEUE_TABS.map((tab) => {
                  const active = activeTab === tab.id;
                  const count = tabCounts[tab.id];
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                        active
                          ? "border-[#1C1816] bg-[#1C1816] text-[#F8F7F2]"
                          : "border-[#E6DFD5] bg-white text-[#6E635C] hover:border-[#8C4A3B]/50 hover:text-[#1C1816]"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                          active
                            ? "bg-[#8C4A3B] text-[#F8F7F2]"
                            : "bg-[#F3EFE7] text-[#6E635C]"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-72">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E635C]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Order #, AWB, Name, PIN..."
                  className="w-full rounded-xl border border-[#E6DFD5] bg-white py-2 pl-9 pr-3 text-xs text-[#1C1816] focus:border-[#8C4A3B] focus:outline-none"
                />
              </div>
            </div>

            {/* Orders Queue Table */}
            <div className="mt-6 overflow-hidden rounded-3xl border border-[#E6DFD5] bg-white shadow-sm">
              {filteredOrders.length === 0 ? (
                <div className="py-16 text-center text-sm text-[#6E635C]">
                  No orders in this queue tab right now.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[920px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E6DFD5] bg-[#F3EFE7]/75 text-[10.5px] uppercase tracking-[0.14em] text-[#6E635C]">
                        <th className="px-5 py-3.5">Order &amp; Date</th>
                        <th className="px-4 py-3.5">Customer &amp; Destination</th>
                        <th className="px-4 py-3.5">Items &amp; Weight</th>
                        <th className="px-4 py-3.5">Payment</th>
                        <th className="px-4 py-3.5">Fulfillment &amp; Carrier</th>
                        <th className="px-5 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6DFD5]/75">
                      {filteredOrders.map((order) => {
                        const shipment = order.awb
                          ? shipmentsByAwb[order.awb]
                          : null;
                        return (
                          <tr
                            key={order.orderId}
                            className="transition-colors hover:bg-[#F8F7F2]"
                          >
                            <td className="px-5 py-4">
                              <span className="block font-semibold text-[#1C1816]">
                                {order.orderNumber}
                              </span>
                              <span className="mt-0.5 block text-[11px] text-[#6E635C]">
                                {formatIstDateTime(order.createdAt)}
                              </span>
                            </td>

                            <td className="px-4 py-4">
                              <span className="block font-medium text-[#1C1816]">
                                {order.customer.name}
                              </span>
                              <span className="mt-0.5 block text-[11px] text-[#6E635C]">
                                {order.customer.shippingAddress.city},{" "}
                                {order.customer.shippingAddress.state} &ndash;{" "}
                                <strong>
                                  {order.customer.shippingAddress.pincode}
                                </strong>
                              </span>
                            </td>

                            <td className="px-4 py-4">
                              <span className="block font-medium text-[#1C1816]">
                                {order.items.reduce((s, i) => s + i.qty, 0)}{" "}
                                {order.items.reduce((s, i) => s + i.qty, 0) === 1
                                  ? "piece"
                                  : "pieces"}{" "}
                                ({order.weightGrams}g)
                              </span>
                              <span className="mt-0.5 block max-w-[200px] truncate text-[11px] text-[#6E635C]">
                                {order.items
                                  .map((i) => `${i.title} (${i.size})`)
                                  .join(", ")}
                              </span>
                            </td>

                            <td className="px-4 py-4">
                              <span className="block font-semibold text-[#1C1816]">
                                {formatINR(order.pricing.grandTotal)}
                              </span>
                              <span
                                className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                  order.paymentStatus === "PAID"
                                    ? "bg-emerald-900/10 text-emerald-800"
                                    : order.paymentStatus === "COD_PENDING"
                                    ? "bg-amber-900/10 text-amber-900"
                                    : "bg-[#8C4A3B]/12 text-[#8C4A3B]"
                                }`}
                              >
                                {order.paymentMethod} &bull; {order.paymentStatus}
                              </span>
                            </td>

                            <td className="px-4 py-4">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="rounded-full border border-[#E6DFD5] bg-[#F3EFE7] px-2.5 py-0.5 text-[10.5px] font-medium text-[#1C1816]">
                                  {order.fulfillmentStatus.replace(/_/g, " ")}
                                </span>
                                {shipment?.isException && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#8C4A3B]/15 px-2 py-0.5 text-[10px] font-semibold text-[#8C4A3B]">
                                    <AlertTriangle className="h-3 w-3" />
                                    {shipment.exceptionType || "NDR"}
                                  </span>
                                )}
                              </div>
                              {order.awb ? (
                                <span className="mt-1 block font-mono text-[11px] text-[#6E635C]">
                                  {order.assignedServiceName}: {order.awb}
                                </span>
                              ) : (
                                <span className="mt-1 block text-[11px] text-[#6E635C]">
                                  Promised by{" "}
                                  {formatShortIstDate(order.promisedEddEnd)}
                                </span>
                              )}
                            </td>

                            <td className="px-5 py-4 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedOrderId(order.orderId)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C1816] px-3.5 py-2 text-xs font-medium text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B]"
                              >
                                <Truck className="h-3.5 w-3.5" />
                                {order.awb ? "Manage Shipment" : "Ship Order"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Per-Order Slide-Over Multi-Carrier Shipping Drawer */}
      <AnimatePresence>
        {selectedOrder && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrderId(null)}
              className="fixed inset-0 bg-[#1C1816]/45 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-[#E6DFD5] bg-[#F8F7F2] shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E6DFD5] bg-[#F8F7F2]/95 px-6 py-4 backdrop-blur-md">
                <div>
                  <span className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#8C4A3B]">
                    {selectedOrder.fulfillmentStatus.replace(/_/g, " ")}
                  </span>
                  <h2 className="font-cormorant text-2xl font-medium">
                    Order {selectedOrder.orderNumber}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedOrderId(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DFD5] bg-white text-[#1C1816] hover:border-[#8C4A3B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-6 p-6">
                {/* Printable Label, GST Invoice & Live Buyer Tracker Bar */}
                <div className="flex flex-wrap items-center gap-2.5">
                  {selectedOrder.awb && (
                    <Link
                      href={`/admin/orders/${selectedOrder.orderId}/label`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C1816] px-3.5 py-2 text-xs font-medium text-[#F8F7F2] hover:bg-[#8C4A3B]"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Print Shipping Label
                    </Link>
                  )}

                  <Link
                    href={`/orders/${selectedOrder.orderId}/invoice`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD5] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1816] hover:border-[#8C4A3B]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#8C4A3B]" />
                    GST Tax Invoice
                  </Link>

                  <Link
                    href={`/track/${selectedOrder.orderId}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD5] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1816] hover:border-[#8C4A3B]"
                  >
                    Buyer Tracking Page
                    <ExternalLink className="h-3 w-3 text-[#8C4A3B]" />
                  </Link>
                </div>

                {/* Recipient & Items Card */}
                <div className="rounded-2xl border border-[#E6DFD5] bg-white p-4 text-xs">
                  <div className="flex items-start justify-between gap-4 border-b border-[#E6DFD5] pb-3">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.16em] text-[#6E635C]">
                        Ship To ({selectedOrder.deliveryZone.replace("_", " ")})
                      </span>
                      <p className="mt-1 text-sm font-semibold">
                        {selectedOrder.customer.name}
                      </p>
                      <p className="mt-0.5 text-[#4A403A]">
                        {selectedOrder.customer.shippingAddress.line1},{" "}
                        {selectedOrder.customer.shippingAddress.city},{" "}
                        {selectedOrder.customer.shippingAddress.state} &ndash;{" "}
                        <strong>
                          {selectedOrder.customer.shippingAddress.pincode}
                        </strong>
                      </p>
                      <p className="mt-0.5 text-[#6E635C]">
                        +91 {selectedOrder.customer.phone}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="font-semibold text-sm">
                        {formatINR(selectedOrder.pricing.grandTotal)}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-[#6E635C]">
                        {selectedOrder.paymentMethod} &bull;{" "}
                        {selectedOrder.weightGrams}g
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 space-y-2">
                    {selectedOrder.items.map((item) => (
                      <div
                        key={`${item.productId}-${item.size}`}
                        className="flex items-center gap-3"
                      >
                        <div className="relative h-11 w-9 shrink-0 overflow-hidden rounded-md bg-[#F3EFE7]">
                          <CatalogImage
                            primarySrc={item.image}
                            alt={item.title}
                            fill
                            sizes="40px"
                            className="object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-[#1C1816]">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-[#6E635C]">
                            SKU {item.sku} &bull; Size {item.size} &bull; Qty{" "}
                            {item.qty}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Step A: Mark Packed & Ready */}
                {selectedOrder.fulfillmentStatus === "PACKING" && (
                  <div className="rounded-2xl border border-[#E6DFD5] bg-[#F3EFE7] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[#1C1816]">
                          Atelier Quality &amp; Tissue Fold Check
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#6E635C]">
                          Confirm pieces are inspected and sealed before waybill
                          manifestation.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() =>
                          executeShippingAction(
                            {
                              action: "MARK_READY_TO_SHIP",
                              orderId: selectedOrder.orderId,
                            },
                            `Order ${selectedOrder.orderNumber} marked Ready to Ship.`
                          )
                        }
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#1C1816] px-3.5 py-2 text-xs font-medium text-[#F8F7F2] hover:bg-[#8C4A3B]"
                      >
                        <Package className="h-3.5 w-3.5" />
                        Mark Packed &amp; Ready
                      </button>
                    </div>
                  </div>
                )}

                {/* Step B: Live Multi-Carrier Quote Comparison & One-Click Ship */}
                {(selectedOrder.fulfillmentStatus === "PACKING" ||
                  selectedOrder.fulfillmentStatus === "READY_TO_SHIP" ||
                  selectedOrder.fulfillmentStatus === "MANIFESTED") && (
                  <div className="rounded-2xl border border-[#E6DFD5] bg-white p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#8C4A3B]">
                          {selectedOrder.awb
                            ? "Switch Courier Prior to Pickup"
                            : "Multi-Carrier Quote Comparison"}
                        </span>
                        <h3 className="font-cormorant text-xl font-medium">
                          Select Carrier from Madurai (625001)
                        </h3>
                      </div>
                      {loadingQuotes && (
                        <Loader2 className="h-4 w-4 animate-spin text-[#8C4A3B]" />
                      )}
                    </div>

                    <div className="mt-3 space-y-2">
                      {carrierQuotes.map((q) => {
                        const selected = chosenServiceId === q.serviceId;
                        return (
                          <label
                            key={q.serviceId}
                            className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 text-xs transition-all ${
                              selected
                                ? "border-[#8C4A3B] bg-[#F8F7F2]"
                                : "border-[#E6DFD5] bg-white hover:border-[#8C4A3B]/40"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <input
                                type="radio"
                                name="carrierQuote"
                                checked={selected}
                                onChange={() => {
                                  setChosenServiceId(q.serviceId);
                                  setChosenCarrierCode(q.carrierCode);
                                }}
                                className="accent-[#8C4A3B]"
                              />
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-[#1C1816]">
                                    {q.serviceName}
                                  </span>
                                  {q.recommended && (
                                    <span className="rounded-full bg-[#8C4A3B]/12 px-2 py-0.5 text-[10px] font-medium text-[#8C4A3B]">
                                      Recommended
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] text-[#6E635C]">
                                  Est. Delivery: {q.formattedEdd} ({q.mode})
                                </span>
                              </div>
                            </div>

                            <div className="text-right">
                              <span className="block font-semibold text-[#1C1816]">
                                {formatINR(q.estimatedChargeInr)}
                              </span>
                              <span className="text-[10px] text-[#6E635C]">
                                SLA {q.reliabilityScore}%
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      disabled={actionBusy || carrierQuotes.length === 0}
                      onClick={() =>
                        executeShippingAction(
                          {
                            action: "CREATE_SHIPMENT",
                            orderId: selectedOrder.orderId,
                            carrierCode: chosenCarrierCode,
                            serviceId: chosenServiceId,
                          },
                          `Generated waybill via ${chosenCarrierCode} for ${selectedOrder.orderNumber}.`
                        )
                      }
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C1816] py-3 px-5 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F7F2] transition-colors hover:bg-[#8C4A3B] disabled:opacity-50"
                    >
                      {actionBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Truck className="h-4 w-4" />
                      )}
                      {selectedOrder.awb
                        ? `Re-Assign & Ship with ${chosenCarrierCode}`
                        : `Ship with ${
                            chosenCarrierCode === "DELHIVERY"
                              ? "Delhivery"
                              : chosenCarrierCode
                          }`}
                    </button>
                  </div>
                )}

                {/* Step C: Active Shipment Details, Pickup Scheduler & NDR / Scan Controls */}
                {selectedOrder.awb && selectedShipment && (
                  <div className="space-y-4">
                    {/* Waybill & Pickup Scheduler */}
                    <div className="rounded-2xl border border-[#E6DFD5] bg-white p-4 text-xs">
                      <div className="flex items-center justify-between border-b border-[#E6DFD5] pb-3">
                        <div>
                          <span className="text-[10px] uppercase tracking-[0.16em] text-[#6E635C]">
                            Active Waybill ({selectedShipment.serviceName})
                          </span>
                          <p className="mt-0.5 font-mono text-sm font-bold text-[#1C1816]">
                            {selectedShipment.awb}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#F3EFE7] px-2.5 py-1 text-[11px] font-medium">
                          EDD:{" "}
                          {formatShortIstDate(
                            selectedShipment.estimatedDeliveryDate
                          )}
                        </span>
                      </div>

                      <div className="mt-3">
                        <span className="flex items-center gap-1.5 font-semibold text-[#1C1816]">
                          <Calendar className="h-3.5 w-3.5 text-[#8C4A3B]" />
                          Courier Pickup Scheduler
                        </span>
                        {selectedShipment.pickupScheduledAt ? (
                          <p className="mt-1 text-[11px] text-emerald-800">
                            Pickup confirmed for{" "}
                            <strong>{selectedShipment.pickupScheduledAt}</strong>
                          </p>
                        ) : (
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <input
                              type="date"
                              value={pickupDate}
                              onChange={(e) => setPickupDate(e.target.value)}
                              className="rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3 py-1.5 text-xs"
                            />
                            <select
                              value={pickupSlot}
                              onChange={(e) => setPickupSlot(e.target.value)}
                              className="rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] px-3 py-1.5 text-xs"
                            >
                              <option value="11:00 - 14:00 IST">
                                11:00 - 14:00 IST
                              </option>
                              <option value="14:00 - 18:00 IST">
                                14:00 - 18:00 IST
                              </option>
                            </select>
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() =>
                                executeShippingAction(
                                  {
                                    action: "SCHEDULE_PICKUP",
                                    orderId: selectedOrder.orderId,
                                    pickupDate,
                                    pickupSlot,
                                  },
                                  `Pickup scheduled for ${selectedShipment.awb}.`
                                )
                              }
                              className="rounded-xl bg-[#1C1816] px-3.5 py-1.5 text-xs font-medium text-[#F8F7F2] hover:bg-[#8C4A3B]"
                            >
                              Schedule Pickup
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* NDR Exception Resolution Card */}
                    {selectedShipment.isException && (
                      <div className="rounded-2xl border border-[#8C4A3B]/40 bg-[#8C4A3B]/10 p-4 text-xs">
                        <div className="flex items-start gap-2 font-semibold text-[#8C4A3B]">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>
                            Active {selectedShipment.exceptionType || "NDR"}{" "}
                            Exception
                          </span>
                        </div>
                        <p className="mt-1 text-[#4A403A]">
                          {selectedShipment.exceptionNote}
                        </p>
                        <div className="mt-3 flex gap-2">
                          <input
                            type="text"
                            value={ndrInstruction}
                            onChange={(e) => setNdrInstruction(e.target.value)}
                            placeholder="Enter re-attempt note / landmark..."
                            className="w-full rounded-xl border border-[#E6DFD5] bg-white px-3 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            disabled={actionBusy}
                            onClick={() =>
                              executeShippingAction(
                                {
                                  action: "RESOLVE_NDR",
                                  orderId: selectedOrder.orderId,
                                  note: ndrInstruction,
                                },
                                "NDR re-attempt instructions dispatched to courier."
                              )
                            }
                            className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-[#8C4A3B] px-3.5 py-1.5 text-xs font-medium text-[#F8F7F2]"
                          >
                            <Send className="h-3 w-3" />
                            Re-Attempt
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Carrier Lifecycle & Exception Controls */}
                    <div className="rounded-2xl border border-[#E6DFD5] bg-white p-4 text-xs">
                      <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6E635C]">
                        Dispatch &amp; Exception Scan Controls
                      </span>
                      <p className="mt-0.5 text-[11px] text-[#6E635C]">
                        Record courier handover, hub arrival, NDR attempt,
                        delivery, or RTO scan into the buyer&apos;s live
                        timeline.
                      </p>

                      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {(
                          [
                            { id: "PICKED_UP", label: "Mark Picked Up" },
                            { id: "IN_TRANSIT", label: "Destination Hub" },
                            { id: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
                            { id: "DELIVERED", label: "Mark Delivered" },
                            { id: "NDR", label: "Trigger NDR" },
                            { id: "RTO_IN_TRANSIT", label: "Mark RTO" },
                          ] as const
                        ).map((btn) => (
                          <button
                            key={btn.id}
                            type="button"
                            disabled={actionBusy}
                            onClick={() =>
                              executeShippingAction(
                                {
                                  action: "PUSH_CARRIER_SCAN",
                                  orderId: selectedOrder.orderId,
                                  scanPreset: btn.id,
                                },
                                `Recorded ${btn.label} scan on ${selectedShipment.awb}.`
                              )
                            }
                            className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                              btn.id === "NDR" || btn.id === "RTO_IN_TRANSIT"
                                ? "border-[#8C4A3B]/35 bg-[#8C4A3B]/5 text-[#8C4A3B] hover:bg-[#8C4A3B] hover:text-white"
                                : "border-[#E6DFD5] bg-[#F8F7F2] text-[#1C1816] hover:border-[#8C4A3B]"
                            }`}
                          >
                            {btn.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
