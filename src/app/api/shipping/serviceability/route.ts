import { NextRequest, NextResponse } from "next/server";
import { evaluatePincodeServiceability } from "@/lib/shipping/serviceability";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const pincode = searchParams.get("pincode") ?? "";
  const amountRaw = Number(searchParams.get("amount") ?? "1850");
  const amount = Number.isFinite(amountRaw) && amountRaw >= 0 ? amountRaw : 1850;

  const quote = await evaluatePincodeServiceability(pincode, amount);
  return NextResponse.json(quote, {
    status: quote.valid ? 200 : 400,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { pincode?: string; amount?: number };
    const pincode = String(body.pincode ?? "");
    const amount =
      typeof body.amount === "number" && body.amount >= 0 ? body.amount : 1850;

    const quote = await evaluatePincodeServiceability(pincode, amount);
    return NextResponse.json(quote, {
      status: quote.valid ? 200 : 400,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid serviceability request payload." },
      { status: 400 }
    );
  }
}
