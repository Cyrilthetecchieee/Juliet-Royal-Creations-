import { NextRequest, NextResponse } from "next/server";
import {
  computeAuthoritativeOrderPricing,
  RawCartInputItem,
} from "@/lib/commerce/pricing.server";
import {
  allocateNextOrderIdentity,
  buildDeterministicTrackingEventId,
  recordTrackingEventIdempotent,
  saveOrder,
} from "@/lib/commerce/repository";
import { initializePrepaidGatewayOrder } from "@/lib/commerce/paymentGateway.server";
import { OrderDocument, PaymentMethod } from "@/types/commerce";

interface CreateOrderRequestBody {
  customer?: {
    name?: string;
    phone?: string;
    email?: string;
    shippingAddress?: {
      line1?: string;
      line2?: string;
      landmark?: string;
      city?: string;
      state?: string;
      pincode?: string;
    };
  };
  items?: RawCartInputItem[];
  paymentMethod?: PaymentMethod;
  couponCode?: string | null;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CreateOrderRequestBody;

    const name = String(body.customer?.name ?? "").trim();
    const phone = String(body.customer?.phone ?? "")
      .replace(/\D/g, "")
      .slice(-10);
    const email = String(body.customer?.email ?? "").trim();
    const addr = body.customer?.shippingAddress;
    const line1 = String(addr?.line1 ?? "").trim();
    const line2 = String(addr?.line2 ?? "").trim();
    const landmark = String(addr?.landmark ?? "").trim();
    const pincode = String(addr?.pincode ?? "").trim();
    const paymentMethod: PaymentMethod =
      body.paymentMethod === "COD" ? "COD" : "PREPAID";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter recipient's full name." },
        { status: 400 }
      );
    }
    if (!/^[6-9][0-9]{9}$/.test(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address for order updates." },
        { status: 400 }
      );
    }
    if (line1.length < 5) {
      return NextResponse.json(
        { error: "Please enter your complete house / street shipping address." },
        { status: 400 }
      );
    }

    // Recompute all prices, discounts, shipping & COD eligibility strictly on server
    const evaluated = await computeAuthoritativeOrderPricing({
      rawItems: body.items ?? [],
      pincode,
      paymentMethod,
      couponCode: body.couponCode,
    });

    const city = String(addr?.city ?? "").trim() || evaluated.serviceability.city;
    const state =
      String(addr?.state ?? "").trim() || evaluated.serviceability.state;

    const { orderId, orderNumber } = allocateNextOrderIdentity();
    const nowIso = new Date().toISOString();

    if (paymentMethod === "COD") {
      const codOrder: OrderDocument = {
        orderId,
        orderNumber,
        customer: {
          name,
          phone,
          email,
          shippingAddress: {
            line1,
            line2: line2 || undefined,
            landmark: landmark || undefined,
            city,
            state,
            pincode,
          },
        },
        items: evaluated.items,
        pricing: evaluated.pricing,
        paymentMethod: "COD",
        paymentStatus: "COD_PENDING",
        paymentGateway: "STUDIO_SANDBOX",
        gatewayOrderId: null,
        gatewayPaymentId: null,
        fulfillmentStatus: "PACKING",
        assignedCarrier: null,
        assignedServiceName: null,
        awb: null,
        promisedEddStart: evaluated.serviceability.edd.eddStartIso,
        promisedEddEnd: evaluated.serviceability.edd.eddEndIso,
        deliveryZone: evaluated.serviceability.zone,
        weightGrams: evaluated.weightGrams,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      await saveOrder(codOrder);

      // Write Milestone 1 (Order Confirmed) immediately for COD orders
      await recordTrackingEventIdempotent({
        eventId: buildDeterministicTrackingEventId(
          orderId,
          nowIso,
          "COD_CONFIRMED",
          "Madurai Studio"
        ),
        awb: "PENDING",
        orderId,
        timestamp: nowIso,
        rawCode: "COD_CONFIRMED",
        rawStatus: "Cash on Delivery Order Confirmed",
        normalizedStatus: "PACKING",
        normalizedStep: 1,
        buyerTitle: "Order Confirmed",
        buyerSubtitle:
          "Your order has been verified and sent to our Madurai studio.",
        location: "Madurai, Tamil Nadu",
        isExceptionScan: false,
      });

      return NextResponse.json({
        orderId,
        orderNumber,
        paymentMethod: "COD",
        paymentStatus: "COD_PENDING",
        fulfillmentStatus: "PACKING",
        gateway: null,
        gatewayOrderId: null,
        amount: evaluated.pricing.grandTotal,
        currency: "INR",
        pricing: evaluated.pricing,
      });
    }

    // PREPAID Order Creation
    const gatewayInit = await initializePrepaidGatewayOrder({
      orderId,
      orderNumber,
      amountInr: evaluated.pricing.grandTotal,
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
    });

    const prepaidOrder: OrderDocument = {
      orderId,
      orderNumber,
      customer: {
        name,
        phone,
        email,
        shippingAddress: {
          line1,
          line2: line2 || undefined,
          landmark: landmark || undefined,
          city,
          state,
          pincode,
        },
      },
      items: evaluated.items,
      pricing: evaluated.pricing,
      paymentMethod: "PREPAID",
      paymentStatus: "PENDING",
      paymentGateway: gatewayInit.gateway,
      gatewayOrderId: gatewayInit.gatewayOrderId,
      gatewayPaymentId: null,
      fulfillmentStatus: "UNCONFIRMED",
      assignedCarrier: null,
      assignedServiceName: null,
      awb: null,
      promisedEddStart: evaluated.serviceability.edd.eddStartIso,
      promisedEddEnd: evaluated.serviceability.edd.eddEndIso,
      deliveryZone: evaluated.serviceability.zone,
      weightGrams: evaluated.weightGrams,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await saveOrder(prepaidOrder);

    return NextResponse.json({
      orderId,
      orderNumber,
      paymentMethod: "PREPAID",
      paymentStatus: "PENDING",
      fulfillmentStatus: "UNCONFIRMED",
      gateway: gatewayInit.gateway,
      gatewayOrderId: gatewayInit.gatewayOrderId,
      gatewayKeyId: gatewayInit.gatewayKeyId,
      paymentSessionId: gatewayInit.paymentSessionId ?? null,
      amount: evaluated.pricing.grandTotal,
      amountPaise: gatewayInit.amountPaise,
      currency: "INR",
      pricing: evaluated.pricing,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to create order.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
