"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Printer } from "lucide-react";
import { formatINR } from "@/data/products";
import { formatIstDateTime } from "@/lib/shipping/eddCalculator";
import { OrderDocument, ShipmentDocument } from "@/types/commerce";

export default function PrintableShippingLabelPage() {
  const params = useParams<{ orderId: string }>();
  const orderId = params?.orderId ?? "";
  const [order, setOrder] = useState<OrderDocument | null>(null);
  const [shipment, setShipment] = useState<ShipmentDocument | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;
    fetch(`/api/orders/${encodeURIComponent(orderId)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { order?: OrderDocument; shipment?: ShipmentDocument }) => {
        if (d.order) setOrder(d.order);
        if (d.shipment) setShipment(d.shipment);
      })
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F7F2] text-sm text-[#6E635C]">
        Generating waybill shipping label...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F8F7F2] text-[#1C1816]">
        <p>Order not found.</p>
        <Link href="/admin/orders" className="text-xs underline">
          Return to Admin Console
        </Link>
      </div>
    );
  }

  const awb = shipment?.awb || order.awb || "UNASSIGNED";
  // Deterministic visual bar pattern from AWB characters
  const bars = Array.from(awb).flatMap((ch, idx) => {
    const code = ch.charCodeAt(0) + idx;
    return [
      code % 3 === 0 ? 4 : 2,
      1,
      code % 2 === 0 ? 3 : 1,
      2,
    ];
  });

  return (
    <div className="min-h-screen bg-[#F3EFE7] px-4 py-8 text-[#1C1816] print:bg-white print:p-0">
      {/* Screen Toolbar (Hidden when printing) */}
      <div className="mx-auto mb-6 flex max-w-xl items-center justify-between print:hidden">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#6E635C] hover:text-[#8C4A3B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Shipping Console
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1C1816] px-4 py-2.5 text-xs font-medium text-[#F8F7F2] hover:bg-[#8C4A3B]"
        >
          <Printer className="h-4 w-4" />
          Print 4&times;6 Thermal Waybill
        </button>
      </div>

      {/* 4x6 Standard Courier Thermal Waybill Box */}
      <div className="mx-auto max-w-xl border-2 border-[#1C1816] bg-white p-5 shadow-md print:max-w-none print:shadow-none">
        {/* Top Carrier + Payment Mode Banner */}
        <div className="flex items-center justify-between border-b-2 border-[#1C1816] pb-3">
          <div>
            <span className="font-cinzel text-lg font-semibold tracking-[0.08em]">
              {shipment?.serviceName || order.assignedServiceName || "DELHIVERY"}
            </span>
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E635C]">
              Origin Hub: Madurai 625001 &bull; Wt: {order.weightGrams}g
            </p>
          </div>

          <div className="border-2 border-[#1C1816] px-3 py-1.5 text-right">
            <span className="block text-sm font-bold uppercase tracking-[0.08em]">
              {order.paymentMethod === "COD" ? "CASH ON DELIVERY" : "PREPAID"}
            </span>
            {order.paymentMethod === "COD" && (
              <span className="block text-sm font-bold text-[#8C4A3B]">
                Collect: {formatINR(order.pricing.grandTotal)}
              </span>
            )}
          </div>
        </div>

        {/* Waybill Barcode Block */}
        <div className="border-b-2 border-[#1C1816] py-4 text-center">
          <div
            className="mx-auto flex h-16 max-w-md items-stretch justify-center gap-[2px]"
            aria-hidden="true"
          >
            {bars.map((w, i) => (
              <span
                key={i}
                className={i % 2 === 0 ? "bg-[#1C1816]" : "bg-transparent"}
                style={{ width: `${w}px` }}
              />
            ))}
          </div>
          <p className="mt-2 font-mono text-base font-bold tracking-[0.18em]">
            AWB: {awb}
          </p>
        </div>

        {/* Deliver To + Routing Pincode Box */}
        <div className="grid grid-cols-12 border-b-2 border-[#1C1816]">
          <div className="col-span-8 border-r-2 border-[#1C1816] p-3.5">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6E635C]">
              Deliver To
            </span>
            <p className="mt-1 text-base font-bold">{order.customer.name}</p>
            <p className="mt-0.5 text-xs leading-relaxed">
              {order.customer.shippingAddress.line1}
              {order.customer.shippingAddress.line2
                ? `, ${order.customer.shippingAddress.line2}`
                : ""}
              {order.customer.shippingAddress.landmark
                ? ` (Landmark: ${order.customer.shippingAddress.landmark})`
                : ""}
            </p>
            <p className="mt-1 text-xs font-semibold">
              {order.customer.shippingAddress.city},{" "}
              {order.customer.shippingAddress.state}
            </p>
            <p className="mt-1 text-xs font-bold">
              Ph: +91 {order.customer.phone}
            </p>
          </div>

          <div className="col-span-4 flex flex-col items-center justify-center p-3 text-center">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6E635C]">
              DEST PIN
            </span>
            <span className="mt-1 font-mono text-2xl font-bold tracking-[0.06em]">
              {order.customer.shippingAddress.pincode}
            </span>
            <span className="mt-1 rounded bg-[#F3EFE7] px-2 py-0.5 text-[10px] font-semibold uppercase">
              {order.deliveryZone.replace("_", " ")}
            </span>
          </div>
        </div>

        {/* Order Items Table */}
        <div className="border-b-2 border-[#1C1816] py-3">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold">
            <span>Order Ref: {order.orderNumber}</span>
            <span>Date: {formatIstDateTime(order.createdAt)}</span>
          </div>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E6DFD5] text-[10px] uppercase text-[#6E635C]">
                <th className="py-1">SKU / Item</th>
                <th className="py-1">Size</th>
                <th className="py-1 text-right">Qty</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={`${item.productId}-${item.size}`} className="border-b border-[#E6DFD5]/60">
                  <td className="py-1.5 pr-2">
                    <span className="font-mono text-[10.5px] font-semibold">
                      {item.sku}
                    </span>{" "}
                    &mdash; {item.title}
                  </td>
                  <td className="py-1.5 font-semibold">{item.size}</td>
                  <td className="py-1.5 text-right font-semibold">{item.qty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Return / RTO Address */}
        <div className="pt-3 text-[11px] leading-relaxed">
          <span className="font-bold uppercase tracking-[0.12em]">
            If Undelivered, Return To (RTO):
          </span>{" "}
          Juliet Royal Creations — Heritage Textile Dispatch Studio, Madurai,
          Tamil Nadu &ndash; <strong>625001</strong> &bull;
          concierge@julietroyal.in
        </div>
      </div>
    </div>
  );
}
