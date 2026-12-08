import { publicError } from "@/lib/server/errors";
import { NextRequest, NextResponse } from "next/server";
import { screenStocks } from "@/lib/server/market-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const rows = await screenStocks({
      sector: body.sector,
      minMarketCap: numOrUndef(body.minMarketCap),
      maxMarketCap: numOrUndef(body.maxMarketCap),
      minPe: numOrUndef(body.minPe),
      maxPe: numOrUndef(body.maxPe),
      minMargin: numOrUndef(body.minMargin),
      symbols: Array.isArray(body.symbols) ? body.symbols : undefined,
    });
    return NextResponse.json({ rows, count: rows.length, asOf: Date.now() });
  } catch (error: any) {
    return publicError(error, "Screening failed", 500);
  }
}

function numOrUndef(value: unknown): number | undefined {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}
