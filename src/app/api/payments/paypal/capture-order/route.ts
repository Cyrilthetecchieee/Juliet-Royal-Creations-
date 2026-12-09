import { NextRequest, NextResponse } from "next/server";
import {
  getOrderByGatewayOrderId,
  getOrderByIdOrNumber,
  markOrderPaidAndConfirmedAtomic,
} from "@/lib/commerce/repository";
import {
  buildPayPalOrderBreakdown,
  getPayPalCurrency,
  paypalApiRequest,
} from "@/lib/payments/paypalClient";

interface CapturePayPalOrderBody {
  paypalOrderId?: string;
  orderId?: string;
}

interface PayPalCaptureResponse {
  id: string;
  status: string;
  payer?: {
    payer_id?: string;
    email_address?: string;
    name?: {
      given_name?: string;
      surname?: string;
    };
    address?: {
      country_code?: string;
    };
  };
  purchase_units?: Array<{
    reference_id?: string;
    custom_id?: string;
    payments?: {
      captures?: Array<{
        id: string;
        status: string;
        amount?: {
          currency_code?: string;
          value?: string;
        };
      }>;
    };
  }>;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CapturePayPalOrderBody;
    const paypalOrderId = String(body.paypalOrderId ?? "").trim();
    const requestedOrderId = String(body.orderId ?? "").trim();

    if (!paypalOrderId) {
      return NextResponse.json(
        { error: "Missing paypalOrderId for payment capture." },
        { status: 400 }
      );
    }

    const order =
      (requestedOrderId
        ? await getOrderByIdOrNumber(requestedOrderId)
        : null) ?? (await getOrderByGatewayOrderId(paypalOrderId));

    if (!order) {
      return NextResponse.json(
        { error: "Matching order not found." },
        { status: 404 }
      );
    }

    if (order.gatewayOrderId && order.gatewayOrderId !== paypalOrderId) {
      return NextResponse.json(
        { error: "PayPal Order ID does not match the expected order." },
        { status: 400 }
      );
    }

    if (order.paymentStatus === "PAID") {
      return NextResponse.json({
        ok: true,
        orderId: order.orderId,
        orderNumber: order.orderNumber,
        captureId: order.gatewayPaymentId,
        paymentStatus: "PAID",
        alreadyCaptured: true,
      });
    }

    const captureRes = await paypalApiRequest<PayPalCaptureResponse>(
      `/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`,
      {
        method: "POST",
        body: {},
        idempotencyKey: `capture_${order.orderId}_${paypalOrderId}`,
      }
    );

    const purchaseUnit = captureRes.purchase_units?.[0];
    const capture = purchaseUnit?.payments?.captures?.[0];

    if (
      captureRes.status !== "COMPLETED" ||
      !capture ||
      capture.status !== "COMPLETED"
    ) {
      return NextResponse.json(
        {
          error: `PayPal capture did not complete (status: ${
            capture?.status || captureRes.status || "UNKNOWN"
          }).`,
        },
        { status: 402 }
      );
    }

    // Validate captured currency and amount against server-computed order total
    const fallbackBreakdown = buildPayPalOrderBreakdown(
      order.items,
      order.pricing,
      order.paypalCurrency || getPayPalCurrency()
    );
    const expectedCurrency = (
      order.paypalCurrency || fallbackBreakdown.currencyCode
    ).toUpperCase();
    const expectedAmount = Number(
      order.paypalAmount || fallbackBreakdown.grandTotal
    );

    const capturedCurrency = (
      capture.amount?.currency_code || ""
    ).toUpperCase();
    const capturedAmount = Number(capture.amount?.value ?? NaN);

    if (
      capturedCurrency !== expectedCurrency ||
      !Number.isFinite(capturedAmount) ||
      Math.abs(capturedAmount - expectedAmount) >= 0.01
    ) {
      return NextResponse.json(
        {
          error: `Captured PayPal amount (${capturedCurrency} ${capture.amount?.value}) does not match expected order total (${expectedCurrency} ${expectedAmount.toFixed(
            2
          )}).`,
        },
        { status: 422 }
      );
    }

    const payerName = [
      captureRes.payer?.name?.given_name,
      captureRes.payer?.name?.surname,
    ]
      .filter(Boolean)
      .join(" ")
      .trim();

    const atomicResult = await markOrderPaidAndConfirmedAtomic({
      orderId: order.orderId,
      captureId: capture.id,
      gatewayOrderId: paypalOrderId,
      payer: {
        payerId: captureRes.payer?.payer_id,
        email: captureRes.payer?.email_address,
        name: payerName || undefined,
        countryCode: captureRes.payer?.address?.country_code,
      },
      rawCode: "PAYPAL_CAPTURED",
      rawStatus: `PayPal payment captured (${capture.id} · ${capturedCurrency} ${capture.amount?.value})`,
    });

    if (!atomicResult) {
      return NextResponse.json(
        { error: "Order vanished before capture could be recorded." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      orderId: atomicResult.order.orderId,
      orderNumber: atomicResult.order.orderNumber,
      captureId: capture.id,
      paymentStatus: "PAID",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "PayPal order capture failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
