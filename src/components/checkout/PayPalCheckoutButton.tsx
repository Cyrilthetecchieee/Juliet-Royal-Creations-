"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  RefreshCw,
} from "lucide-react";
import { formatINR } from "@/data/products";

export interface PayPalCheckoutButtonProps {
  orderId?: string | null;
  customer: {
    name: string;
    phone: string;
    email: string;
  };
  shippingAddress: {
    line1: string;
    line2?: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: Array<{
    productId: string;
    size: string;
    qty: number;
  }>;
  couponCode?: string | null;
  grandTotalInr: number;
  currency?: string;
  disabled?: boolean;
  onBeforeCreate?: () => string | null;
  onSuccess: (result: { orderId: string; captureId: string }) => void;
  onSwitchPaymentMethod?: () => void;
}

interface PayPalButtonsActions {
  resolve: () => Promise<void>;
  reject: () => Promise<void>;
}

interface PayPalApproveData {
  orderID: string;
}

interface PayPalButtonsInstance {
  isEligible: () => boolean;
  render: (container: HTMLElement) => Promise<void>;
  close: () => Promise<void>;
}

interface PayPalNamespace {
  Buttons?: (config: {
    style?: {
      layout?: "vertical" | "horizontal";
      color?: "gold" | "blue" | "silver" | "white" | "black";
      shape?: "rect" | "pill";
      label?: "paypal" | "checkout" | "buynow" | "pay";
      height?: number;
      tagline?: boolean;
    };
    onClick?: (
      data: Record<string, unknown>,
      actions: PayPalButtonsActions
    ) => Promise<void> | void;
    createOrder: () => Promise<string>;
    onApprove: (data: PayPalApproveData) => Promise<void>;
    onCancel: () => void;
    onError: (err: unknown) => void;
  }) => PayPalButtonsInstance;
}

declare global {
  interface Window {
    paypal?: PayPalNamespace;
  }
}

export default function PayPalCheckoutButton({
  orderId: initialOrderId = null,
  customer,
  shippingAddress,
  items,
  couponCode = null,
  grandTotalInr,
  currency: currencyProp,
  disabled = false,
  onBeforeCreate,
  onSuccess,
  onSwitchPaymentMethod,
}: PayPalCheckoutButtonProps) {
  const clientId = (process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || "").trim();
  const currency = (
    currencyProp ||
    process.env.NEXT_PUBLIC_PAYPAL_CURRENCY ||
    "USD"
  )
    .trim()
    .toUpperCase();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeOrderIdRef = useRef<string | null>(initialOrderId);
  const lastAlertMessageRef = useRef<string | null>(null);

  const latestPropsRef = useRef({
    customer,
    shippingAddress,
    items,
    couponCode,
    onBeforeCreate,
    onSuccess,
  });
  latestPropsRef.current = {
    customer,
    shippingAddress,
    items,
    couponCode,
    onBeforeCreate,
    onSuccess,
  };

  useEffect(() => {
    if (initialOrderId) {
      activeOrderIdRef.current = initialOrderId;
    }
  }, [initialOrderId]);

  const [sdkState, setSdkState] = useState<
    "idle" | "loading" | "ready" | "missing-key" | "sdk-error"
  >(() => (clientId ? "loading" : "missing-key"));
  const [flowState, setFlowState] = useState<
    "idle" | "creating" | "capturing" | "confirmed" | "alert"
  >("idle");
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    if (!clientId) {
      setSdkState("missing-key");
      return;
    }

    let cancelled = false;
    let buttonsInstance: PayPalButtonsInstance | null = null;

    const renderPayPalButtons = async () => {
      if (cancelled || !containerRef.current || !window.paypal?.Buttons) {
        return;
      }

      containerRef.current.innerHTML = "";

      buttonsInstance = window.paypal.Buttons({
        style: {
          layout: "vertical",
          color: "black",
          shape: "rect",
          label: "paypal",
          height: 46,
          tagline: false,
        },
        onClick: (_data, actions) => {
          setAlertMessage(null);
          lastAlertMessageRef.current = null;
          setFlowState("idle");

          const validationError = latestPropsRef.current.onBeforeCreate?.();
          if (validationError) {
            lastAlertMessageRef.current = validationError;
            setAlertMessage(validationError);
            setFlowState("alert");
            return actions.reject();
          }
          return actions.resolve();
        },
        createOrder: async () => {
          setFlowState("creating");
          setAlertMessage(null);
          lastAlertMessageRef.current = null;

          const props = latestPropsRef.current;
          const res = await fetch("/api/payments/paypal/create-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: activeOrderIdRef.current || undefined,
              customer: props.customer,
              shippingAddress: props.shippingAddress,
              items: props.items,
              couponCode: props.couponCode,
              paymentMethod: "PAYPAL",
            }),
          });

          const data = (await res.json()) as {
            id?: string;
            orderId?: string;
            error?: string;
          };

          if (!res.ok || !data.id || !data.orderId) {
            const msg =
              data.error ||
              "Unable to initialize PayPal checkout. Please verify your details and retry.";
            lastAlertMessageRef.current = msg;
            throw new Error(msg);
          }

          activeOrderIdRef.current = data.orderId;
          setFlowState("idle");
          return data.id;
        },
        onApprove: async (data) => {
          setFlowState("capturing");
          setAlertMessage(null);

          try {
            const res = await fetch("/api/payments/paypal/capture-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                paypalOrderId: data.orderID,
                orderId: activeOrderIdRef.current,
              }),
            });

            const captureData = (await res.json()) as {
              ok?: boolean;
              orderId?: string;
              captureId?: string;
              error?: string;
            };

            if (!res.ok || !captureData.ok || !captureData.orderId) {
              const msg =
                captureData.error ||
                "PayPal payment could not be verified. Your bag and shipping details remain saved.";
              setAlertMessage(msg);
              setFlowState("alert");
              return;
            }

            setFlowState("confirmed");
            latestPropsRef.current.onSuccess({
              orderId: captureData.orderId,
              captureId: captureData.captureId || "",
            });
          } catch {
            setAlertMessage(
              "Network interruption while confirming your PayPal payment. Your shipping details are preserved — please retry."
            );
            setFlowState("alert");
          }
        },
        onCancel: () => {
          setAlertMessage(
            "PayPal checkout was cancelled before payment completed. Your bag and shipping details are safely preserved — retry below or choose another payment method."
          );
          setFlowState("alert");
        },
        onError: (err) => {
          const fallbackMsg =
            err instanceof Error && err.message
              ? err.message
              : "PayPal encountered a temporary issue. Your shipping details are saved — please retry or choose another method.";
          setAlertMessage(lastAlertMessageRef.current || fallbackMsg);
          setFlowState("alert");
        },
      });

      if (buttonsInstance.isEligible()) {
        await buttonsInstance.render(containerRef.current);
      }
      if (!cancelled) {
        setSdkState("ready");
      }
    };

    const loadScriptAndRender = async () => {
      setSdkState("loading");
      const expectedSrc = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(
        clientId
      )}&currency=${encodeURIComponent(currency)}&intent=capture&components=buttons`;

      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[data-jrc-paypal-sdk="true"]'
      );

      if (
        existingScript &&
        existingScript.src === expectedSrc &&
        window.paypal?.Buttons
      ) {
        await renderPayPalButtons();
        return;
      }

      if (existingScript) {
        existingScript.remove();
        delete window.paypal;
      }

      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = expectedSrc;
        script.async = true;
        script.dataset.jrcPaypalSdk = "true";
        script.onload = () => resolve();
        script.onerror = () =>
          reject(new Error("Unable to load PayPal JS SDK."));
        document.body.appendChild(script);
      });

      await renderPayPalButtons();
    };

    loadScriptAndRender().catch(() => {
      if (!cancelled) {
        setSdkState("sdk-error");
      }
    });

    return () => {
      cancelled = true;
      if (buttonsInstance) {
        void buttonsInstance.close().catch(() => undefined);
      }
    };
  }, [clientId, currency, reloadNonce]);

  if (sdkState === "missing-key") {
    return (
      <div className="rounded-2xl border border-[#8C4A3B]/35 bg-[#F3EFE7] p-4 text-xs text-[#1C1816]">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8C4A3B]" />
          <div className="space-y-1 leading-relaxed">
            <p className="font-semibold text-[#1C1816]">
              PayPal Client ID Not Configured
            </p>
            <p className="text-[#6E635C]">
              Set{" "}
              <code className="rounded bg-white px-1.5 py-0.5 text-[11px] text-[#1C1816]">
                NEXT_PUBLIC_PAYPAL_CLIENT_ID
              </code>{" "}
              and your server PayPal credentials in{" "}
              <code className="rounded bg-white px-1.5 py-0.5 text-[11px] text-[#1C1816]">
                .env.local
              </code>{" "}
              (see{" "}
              <code className="rounded bg-white px-1.5 py-0.5 text-[11px] text-[#1C1816]">
                .env.local.example
              </code>
              ) to enable live PayPal Sandbox or Live checkout.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Quiet-luxury PayPal header strip */}
      <div className="flex items-center justify-between rounded-2xl border border-[#E6DFD5] bg-[#F3EFE7]/75 px-3.5 py-2.5 text-[11px] text-[#6E635C]">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#1C1816]">
          <Lock className="h-3.5 w-3.5 text-[#8C4A3B]" />
          PayPal Express Checkout ({currency})
        </span>
        <span>Total: {formatINR(grandTotalInr)}</span>
      </div>

      {/* Calm #8C4A3B Terracotta Alert on Cancel / Validation / Error */}
      {flowState === "alert" && alertMessage && (
        <div
          role="alert"
          className="rounded-2xl border border-[#8C4A3B]/45 bg-[#8C4A3B]/10 p-3.5 text-xs text-[#1C1816]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8C4A3B]" />
            <div className="flex-1 space-y-2">
              <p className="leading-relaxed text-[#8C4A3B] font-medium">
                {alertMessage}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setAlertMessage(null);
                    setFlowState("idle");
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1C1816] underline underline-offset-4 hover:text-[#8C4A3B]"
                >
                  <RefreshCw className="h-3 w-3" />
                  Dismiss &amp; Retry PayPal
                </button>
                {onSwitchPaymentMethod && (
                  <button
                    type="button"
                    onClick={onSwitchPaymentMethod}
                    className="text-[11px] font-medium text-[#6E635C] underline underline-offset-4 hover:text-[#1C1816]"
                  >
                    Choose Another Payment Method
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Capturing / Creating / Confirmed status banners */}
      {(flowState === "creating" || flowState === "capturing") && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-[#E6DFD5] bg-[#F3EFE7] px-4 py-3 text-xs text-[#1C1816]">
          <Loader2 className="h-4 w-4 animate-spin text-[#8C4A3B]" />
          <span>
            {flowState === "creating"
              ? "Preparing verified order total with PayPal..."
              : "Confirming PayPal capture & reserving your garments..."}
          </span>
        </div>
      )}

      {flowState === "confirmed" && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-800/30 bg-emerald-950/5 px-4 py-3 text-xs font-medium text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>
            Payment confirmed! Redirecting to your live parcel tracker...
          </span>
        </div>
      )}

      {sdkState === "loading" && (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-[#E6DFD5] bg-[#F8F7F2] py-3.5 text-xs text-[#6E635C]">
          <Loader2 className="h-4 w-4 animate-spin text-[#8C4A3B]" />
          <span>Loading secure PayPal Checkout...</span>
        </div>
      )}

      {sdkState === "sdk-error" && (
        <div className="rounded-2xl border border-[#8C4A3B]/40 bg-[#8C4A3B]/10 p-3.5 text-xs text-[#8C4A3B]">
          <p className="font-medium">
            Unable to reach PayPal Checkout SDK. Please check your connection or
            switch payment methods.
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              className="inline-flex items-center gap-1 font-semibold text-[#1C1816] underline underline-offset-4"
            >
              <RefreshCw className="h-3 w-3" />
              Reload PayPal
            </button>
            {onSwitchPaymentMethod && (
              <button
                type="button"
                onClick={onSwitchPaymentMethod}
                className="font-medium text-[#6E635C] underline underline-offset-4"
              >
                Use Cards / UPI / COD instead
              </button>
            )}
          </div>
        </div>
      )}

      {/* PayPal SDK Button Mount Container */}
      <div
        className={
          disabled
            ? "pointer-events-none opacity-50 transition-opacity"
            : "transition-opacity"
        }
      >
        <div ref={containerRef} className="min-h-[48px]" />
      </div>
    </div>
  );
}
