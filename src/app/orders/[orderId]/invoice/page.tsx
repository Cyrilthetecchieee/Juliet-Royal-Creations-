"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Printer } from "lucide-react";
import { formatINR } from "@/data/products";
import { formatIstDateTime } from "@/lib/shipping/eddCalculator";
import { OrderDocument } from "@/types/commerce";

export default function PrintableGstInvoicePage() {
  const params = useParams<{ orderId: string }>();
  const orderId = params?.orderId ?? "";
  const [order, setOrder] = useState<OrderDocument | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;
    fetch(`/api/orders/${encodeURIComponent(orderId)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { order?: OrderDocument }) => {
        if (d.order) setOrder(d.order);
      })
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F7F2] text-sm text-[#6E635C]">
        Preparing GST Tax Invoice...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F8F7F2] text-[#1C1816]">
        <p>Invoice not found.</p>
        <Link href="/track" className="text-xs underline">
          Back to Order Tracker
        </Link>
      </div>
    );
  }

  const isIntraStateTn =
    order.customer.shippingAddress.state.toLowerCase().includes("tamil") ||
    order.deliveryZone === "LOCAL_TN";
  const halfGst = Math.round(order.pricing.taxIncluded / 2);

  return (
    <div className="min-h-screen bg-[#F3EFE7] px-4 py-8 text-[#1C1816] print:bg-white print:p-0">
      {/* Toolbar */}
      <div className="mx-auto mb-6 flex max-w-3xl items-center justify-between print:hidden">
        <Link
          href={`/track/${order.orderId}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#6E635C] hover:text-[#8C4A3B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Order Tracker
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1C1816] px-4 py-2.5 text-xs font-medium text-[#F8F7F2] hover:bg-[#8C4A3B]"
        >
          <Printer className="h-4 w-4" />
          Download / Print GST Invoice
        </button>
      </div>

      {/* A4 Tax Invoice Sheet */}
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#E6DFD5] bg-white p-8 shadow-sm print:max-w-none print:rounded-none print:border-none print:shadow-none">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-[#E6DFD5] pb-6">
          <div>
            <span className="block font-cinzel text-2xl tracking-[0.1em]">
              JULIET
            </span>
            <span className="mt-1 block font-cinzel text-[9px] tracking-[0.26em] text-[#6E635C]">
              ROYAL CREATIONS
            </span>
            <p className="mt-3 text-xs leading-relaxed text-[#6E635C]">
              Heritage Textile Studio, Madurai, Tamil Nadu &ndash; 625001
              <br />
              GSTIN: 33AABCJ2026R1Z8 &bull; State Code: 33 (Tamil Nadu)
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8C4A3B]">
              Tax Invoice
            </span>
            <p className="mt-1 text-base font-semibold">
              Invoice #{order.orderNumber.replace("JRC", "INV")}
            </p>
            <p className="text-xs text-[#6E635C]">
              Order Number: {order.orderNumber}
              <br />
              Order Date: {formatIstDateTime(order.createdAt)}
              {order.awb ? (
                <>
                  <br />
                  AWB Waybill: {order.awb}
                </>
              ) : null}
            </p>
          </div>
        </div>

        {/* Billed / Shipped To */}
        <div className="mt-6 grid grid-cols-1 gap-6 border-b border-[#E6DFD5] pb-6 sm:grid-cols-2 text-xs">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6E635C]">
              Billed &amp; Shipped To
            </span>
            <p className="mt-1.5 text-sm font-semibold">{order.customer.name}</p>
            <p className="mt-0.5 leading-relaxed text-[#4A403A]">
              {order.customer.shippingAddress.line1}
              {order.customer.shippingAddress.line2
                ? `, ${order.customer.shippingAddress.line2}`
                : ""}
              <br />
              {order.customer.shippingAddress.city},{" "}
              {order.customer.shippingAddress.state} &ndash;{" "}
              {order.customer.shippingAddress.pincode}
              <br />
              Phone: +91 {order.customer.phone} &bull; {order.customer.email}
            </p>
          </div>

          <div className="sm:text-right">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6E635C]">
              Payment &amp; Dispatch Summary
            </span>
            <p className="mt-1.5 text-sm font-semibold">
              {order.paymentMethod === "COD"
                ? "Cash on Delivery"
                : order.paymentMethod === "PAYPAL"
                ? "PayPal Online"
                : "Prepaid Online"}
            </p>
            <p className="mt-0.5 text-[#6E635C]">
              Payment Status: {order.paymentStatus}
              {order.gatewayPaymentId ? ` (${order.gatewayPaymentId})` : ""}
              <br />
              Place of Supply: {order.customer.shippingAddress.state}
            </p>
          </div>
        </div>

        {/* Line Items */}
        <table className="mt-6 w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#E6DFD5] text-[10.5px] uppercase tracking-[0.12em] text-[#6E635C]">
              <th className="pb-2.5">Description &amp; HSN</th>
              <th className="pb-2.5">Size</th>
              <th className="pb-2.5 text-right">MRP</th>
              <th className="pb-2.5 text-right">Rate</th>
              <th className="pb-2.5 text-right">Qty</th>
              <th className="pb-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6DFD5]/70">
            {order.items.map((item) => (
              <tr key={`${item.productId}-${item.size}`}>
                <td className="py-3 pr-3">
                  <p className="font-medium text-[#1C1816]">{item.title}</p>
                  <p className="text-[11px] text-[#6E635C]">
                    SKU: {item.sku} &bull; HSN: 6208 (Cotton Nightwear)
                  </p>
                </td>
                <td className="py-3">{item.size}</td>
                <td className="py-3 text-right text-[#6E635C]">
                  {formatINR(item.mrp)}
                </td>
                <td className="py-3 text-right">{formatINR(item.unitPrice)}</td>
                <td className="py-3 text-right">{item.qty}</td>
                <td className="py-3 text-right font-medium">
                  {formatINR(item.unitPrice * item.qty)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="mt-6 flex justify-end border-t border-[#E6DFD5] pt-5">
          <dl className="w-full max-w-xs space-y-2 text-xs">
            <div className="flex justify-between text-[#6E635C]">
              <dt>Item Subtotal</dt>
              <dd>{formatINR(order.pricing.subtotal)}</dd>
            </div>
            {order.pricing.bundleDiscount > 0 && (
              <div className="flex justify-between text-[#8C4A3B]">
                <dt>Bundle Discount (Buy 2, Save 10%)</dt>
                <dd>&minus;{formatINR(order.pricing.bundleDiscount)}</dd>
              </div>
            )}
            {order.pricing.couponDiscount > 0 && (
              <div className="flex justify-between text-[#8C4A3B]">
                <dt>Coupon ({order.pricing.couponCode})</dt>
                <dd>&minus;{formatINR(order.pricing.couponDiscount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-[#6E635C]">
              <dt>Shipping Charges</dt>
              <dd>
                {order.pricing.shippingFee === 0
                  ? "FREE"
                  : formatINR(order.pricing.shippingFee)}
              </dd>
            </div>
            {order.pricing.codFee > 0 && (
              <div className="flex justify-between text-[#6E635C]">
                <dt>COD Fee</dt>
                <dd>{formatINR(order.pricing.codFee)}</dd>
              </div>
            )}
            {isIntraStateTn ? (
              <>
                <div className="flex justify-between text-[11px] text-[#6E635C]">
                  <dt>Included CGST (6%)</dt>
                  <dd>{formatINR(halfGst)}</dd>
                </div>
                <div className="flex justify-between text-[11px] text-[#6E635C]">
                  <dt>Included SGST (6%)</dt>
                  <dd>{formatINR(order.pricing.taxIncluded - halfGst)}</dd>
                </div>
              </>
            ) : (
              <div className="flex justify-between text-[11px] text-[#6E635C]">
                <dt>Included IGST (12%)</dt>
                <dd>{formatINR(order.pricing.taxIncluded)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-[#E6DFD5] pt-2.5 text-sm font-bold text-[#1C1816]">
              <dt>Grand Total (INR)</dt>
              <dd>{formatINR(order.pricing.grandTotal)}</dd>
            </div>
          </dl>
        </div>

        <p className="mt-8 border-t border-[#E6DFD5] pt-4 text-center text-[11px] text-[#6E635C]">
          Computer-generated GST tax invoice from Juliet Royal Creations,
          Madurai. Eligible for 7-day unwashed size exchange with original tag.
        </p>
      </div>
    </div>
  );
}
