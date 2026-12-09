import { NextRequest, NextResponse } from "next/server";
import {
  listActiveNonTerminalShipments,
  saveShipment,
} from "@/lib/commerce/repository";
import { getCarrierAdapter } from "@/lib/shipping/carriers";
import { ingestCarrierScansForAwb } from "@/lib/shipping/trackingNormalizer";

/**
 * Background Hybrid Sync Endpoint (`/api/shipping/sync-active`):
 * Polls ONLY active non-terminal shipments (`MANIFESTED` through `OUT_FOR_DELIVERY`)
 * and automatically stops polling once `DELIVERED`, `RTO_DELIVERED`, or `CANCELLED`.
 */
export async function POST(_req: NextRequest) {
  const activeShipments = await listActiveNonTerminalShipments();

  const summary: Array<{
    awb: string;
    carrier: string;
    status: string;
    newScans: number;
  }> = [];

  for (const shipment of activeShipments) {
    const adapter = getCarrierAdapter(shipment.carrierCode);
    const liveScans = await adapter.fetchTracking(shipment.awb);

    if (liveScans.length > 0) {
      const updated = await ingestCarrierScansForAwb(shipment.awb, liveScans);
      summary.push({
        awb: shipment.awb,
        carrier: shipment.carrierCode,
        status:
          updated.shipment?.currentNormalizedStatus ??
          shipment.currentNormalizedStatus,
        newScans: updated.insertedCount,
      });
    } else {
      await saveShipment({
        ...shipment,
        lastSyncedAt: new Date().toISOString(),
      });
      summary.push({
        awb: shipment.awb,
        carrier: shipment.carrierCode,
        status: shipment.currentNormalizedStatus,
        newScans: 0,
      });
    }
  }

  return NextResponse.json({
    ok: true,
    syncedAt: new Date().toISOString(),
    activeCount: activeShipments.length,
    shipments: summary,
  });
}

export async function GET(req: NextRequest) {
  return POST(req);
}
