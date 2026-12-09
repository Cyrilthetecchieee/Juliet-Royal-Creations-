import { NextRequest, NextResponse } from "next/server";
import {
  computeAuthoritativeOrderPricing,
  RawCartInputItem,
} from "@/lib/commerce/pricing.server";
import {
  allocateNextOrderIdentity,
  getOrderByIdOrNumber,
  saveOrder,
} from "@/lib/commerce/repository";
import {
  buildPayPalOrderBreakdown,
  getPayPalCurrency,
  paypalApiRequest,
} from "@/lib/payments/paypalClient";
import { OrderDocument } from "@/types/commerce";

interface PayPalShippingInput {
  name?: string;
  phone?: string;
  email?: string;
  line1?: string;
  line2?: string;
  landmark?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

interface CreatePayPalOrderBody {
  orderId?: string;
  paymentMethod?: string;
  couponCode?: string | null;
  items?: RawCartInputItem[];
  shippingAddress?: PayPalShippingInput;
  customer?: {
    name?: string;
    phone?: string;
    email?: string;
    shippingAddress?: PayPalShippingInput;
  };
}

interface PayPalCreateOrderResponse {
  id: string;
  status: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CreatePayPalOrderBody;

    if (body.paymentMethod && body.paymentMethod !== "PAYPAL") {
      return NextResponse.json(
        { error: "Invalid paymentMethod for PayPal order creation." },
        { status: 400 }
      );
    }

    const existingOrder = body.orderId
      ? await getOrderByIdOrNumber(String(body.orderId))
      : null;

    if (existingOrder && existingOrder.paymentStatus === "PAID") {
      return NextResponse.json(
        { error: "This order has already been paid." },
        { status: 400 }
      );
    }

    const addrInput =
      body.shippingAddress ??
      body.customer?.shippingAddress ??
      existingOrder?.customer.shippingAddress;

    const name = String(
      body.customer?.name ??
        body.shippingAddress?.name ??
        existingOrder?.customer.name ??
        ""
    ).trim();
    const phone = String(
      body.customer?.phone ??
        body.shippingAddress?.phone ??
        existingOrder?.customer.phone ??
        ""
    )
      .replace(/\D/g, "")
      .slice(-10);
    const email = String(
      body.customer?.email ??
        body.shippingAddress?.email ??
        existingOrder?.customer.email ??
        ""
    ).trim();

    const line1 = String(addrInput?.line1 ?? "").trim();
    const line2 = String(addrInput?.line2 ?? "").trim();
    const landmark = String(addrInput?.landmark ?? "").trim();
    const pincode = String(addrInput?.pincode ?? "").trim();

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter recipient's full name before PayPal checkout." },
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

    const rawItems: RawCartInputItem[] =
      Array.isArray(body.items) && body.items.length > 0
        ? body.items
        : existingOrder?.items.map((i) => ({
            productId: i.productId,
            size: i.size,
            qty: i.qty,
          })) ?? [];

    const couponCode =
      body.couponCode !== undefined
        ? body.couponCode
        : existingOrder?.pricing.couponCode ?? null;

    // Recompute line items, bundle discount, free shipping threshold, GST & grandTotal strictly on server
    const evaluated = await computeAuthoritativeOrderPricing({
      rawItems,
      pincode,
      paymentMethod: "PAYPAL",
      couponCode,
    });

    const city =
      String(addrInput?.city ?? "").trim() || evaluated.serviceability.city;
    const state =
      String(addrInput?.state ?? "").trim() || evaluated.serviceability.state;

    const allocated = existingOrder ? null : allocateNextOrderIdentity();
    const orderId =
      existingOrder?.orderId ??
      (body.orderId?.trim() || allocated!.orderId);
    const orderNumber =
      existingOrder?.orderNumber ??
      allocated?.orderNumber ??
      allocateNextOrderIdentity().orderNumber;

    const currencyCode = getPayPalCurrency();
    const breakdown = buildPayPalOrderBreakdown(
      evaluated.items,
      evaluated.pricing,
      currencyCode
    );

    const nowIso = new Date().toISOString();

    const orderRecord: OrderDocument = {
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
      paymentMethod: "PAYPAL",
      paymentStatus: "PENDING",
      paymentGateway: "PAYPAL",
      gatewayOrderId: existingOrder?.gatewayOrderId ?? null,
      gatewayPaymentId: null,
      fulfillmentStatus: existingOrder?.fulfillmentStatus ?? "UNCONFIRMED",
      assignedCarrier: existingOrder?.assignedCarrier ?? null,
      assignedServiceName: existingOrder?.assignedServiceName ?? null,
      awb: existingOrder?.awb ?? null,
      promisedEddStart: evaluated.serviceability.edd.eddStartIso,
      promisedEddEnd: evaluated.serviceability.edd.eddEndIso,
      deliveryZone: evaluated.serviceability.zone,
      weightGrams: evaluated.weightGrams,
      paypalCurrency: breakdown.currencyCode,
      paypalAmount: breakdown.grandTotal,
      createdAt: existingOrder?.createdAt ?? nowIso,
      updatedAt: nowIso,
    };

    // Persist PENDING order record before requesting PayPal order
    await saveOrder(orderRecord);

    const paypalPayload = {
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: orderId,
          custom_id: orderId,
          description: `Juliet Royal Creations — Order ${orderNumber}`,
          amount: {
            currency_code: breakdown.currencyCode,
            value: breakdown.grandTotal,
            breakdown: {
              item_total: {
                currency_code: breakdown.currencyCode,
                value: breakdown.itemTotal,
              },
              shipping: {
                currency_code: breakdown.currencyCode,
                value: breakdown.shipping,
              },
              discount: {
                currency_code: breakdown.currencyCode,
                value: breakdown.discount,
              },
            },
          },
          items: breakdown.items,
          shipping: {
            name: { full_name: name.slice(0, 300) },
            address: {
              address_line_1: line1.slice(0, 300),
              ...(line2 ? { address_line_2: line2.slice(0, 300) } : {}),
              admin_area_2: city.slice(0, 120),
              admin_area_1: state.slice(0, 300),
              postal_code: pincode.slice(0, 60),
              country_code: "IN",
            },
          },
        },
      ],
      application_context: {
        brand_name: "Juliet Royal Creations",
        shipping_preference: "SET_PROVIDED_ADDRESS",
        user_action: "PAY_NOW",
      },
    };

    const paypalOrder = await paypalApiRequest<PayPalCreateOrderResponse>(
      "/v2/checkout/orders",
      {
        method: "POST",
        body: paypalPayload,
        idempotencyKey: `create_${orderId}_${Date.now().toString(36)}`,
      }
    );

    if (!paypalOrder?.id) {
      throw new Error("PayPal did not return an order ID.");
    }

    await saveOrder({
      ...orderRecord,
      gatewayOrderId: paypalOrder.id,
    });

    return NextResponse.json({
      id: paypalOrder.id,
      orderId,
      orderNumber,
      currency: breakdown.currencyCode,
      amount: breakdown.grandTotal,
      amountInr: evaluated.pricing.grandTotal,
      pricing: evaluated.pricing,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to initialize PayPal order.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
