import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  hasWebhookEventProcessed,
  recordWebhookEvent,
} from "@/lib/commerce/repository";
import { ingestCarrierScansForAwb } from "@/lib/shipping/trackingNormalizer";

/**
 * Real-Time Multi-Carrier Webhook Receiver (`/api/webhooks/shipping`).
 * Supports Delhivery Webhook payloads (`Shipment.AWB`, `Shipment.Status`)
 * as well as normalized carrier scan payloads, protected by idempotency ledger.
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.text();

  // Optional token / HMAC check when SHIPPING_WEBHOOK_SECRET is strictly enforced via header
  const configuredToken = process.env.SHIPPING_WEBHOOK_TOKEN;
  if (configuredToken) {
    const authHeader =
      req.headers.get("x-shipping-token") || req.headers.get("authorization");
    if (!authHeader || !authHeader.includes(configuredToken)) {
      return NextResponse.json(
        { error: "Unauthorized carrier webhook token." },
        { status: 401 }
      );
    }
  }

  try {
    const json = JSON.parse(rawBody) as Record<string, unknown>;

    // Parse Delhivery format (`Shipment.AWB`, `Shipment.Status.Status`, `Shipment.Status.StatusLocation`)
    const delhiveryShipment = json.Shipment as
      | {
          AWB?: string;
          Status?: {
            Status?: string;
            StatusType?: string;
            StatusDateTime?: string;
            StatusLocation?: string;
            Instructions?: string;
          };
        }
      | undefined;

    const awb = String(
      delhiveryShipment?.AWB ?? json.awb ?? json.waybill ?? ""
    ).trim();

    if (!awb) {
      return NextResponse.json(
        { error: "Missing AWB / waybill in shipping webhook." },
        { status: 400 }
      );
    }

    const rawCode = String(
      delhiveryShipment?.Status?.StatusType ?? json.rawCode ?? json.status_code ?? "SCAN"
    );
    const rawStatus = String(
      delhiveryShipment?.Status?.Status ?? json.rawStatus ?? json.status ?? "In Transit"
    );
    const location = String(
      delhiveryShipment?.Status?.StatusLocation ??
        json.location ??
        json.current_city ??
        "Transit Hub"
    );
    const instructions = String(
      delhiveryShipment?.Status?.Instructions ?? json.instructions ?? ""
    );
    const timestamp = delhiveryShipment?.Status?.StatusDateTime
      ? new Date(delhiveryShipment.Status.StatusDateTime).toISOString()
      : typeof json.timestamp === "string"
      ? new Date(json.timestamp).toISOString()
      : new Date().toISOString();

    const payloadHash = crypto
      .createHash("sha256")
      .update(rawBody)
      .digest("hex");
    const eventId =
      req.headers.get("x-webhook-id") ||
      (typeof json.eventId === "string"
        ? json.eventId
        : `shp_evt_${awb}_${payloadHash.slice(0, 16)}`);

    if (await hasWebhookEventProcessed(eventId)) {
      return NextResponse.json({
        ok: true,
        duplicate: true,
        eventId,
      });
    }

    const result = await ingestCarrierScansForAwb(awb, [
      {
        timestamp,
        rawCode,
        rawStatus,
        location,
        instructions: instructions || undefined,
      },
    ]);

    if (!result.shipment) {
      return NextResponse.json(
        { error: `Shipment with AWB ${awb} not found.` },
        { status: 404 }
      );
    }

    await recordWebhookEvent({
      eventId,
      source: "SHIPPING",
      provider: result.shipment.carrierCode,
      referenceId: awb,
      payloadHash,
      processedAt: new Date().toISOString(),
      outcome: `${result.shipment.currentNormalizedStatus} (${result.insertedCount} new scans)`,
    });

    return NextResponse.json({
      ok: true,
      duplicate: false,
      awb,
      currentStatus: result.shipment.currentNormalizedStatus,
      estimatedDeliveryDate: result.shipment.estimatedDeliveryDate,
      insertedCount: result.insertedCount,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid shipping webhook JSON payload." },
      { status: 400 }
    );
  }
}
