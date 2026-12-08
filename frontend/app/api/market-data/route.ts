import { publicError } from "@/lib/server/errors";
import { NextRequest, NextResponse } from "next/server";
import { getQuotes } from "@/lib/server/market-data";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("symbols")?.trim();
  if (!raw) return NextResponse.json({ error: "symbols query param required" }, { status: 400 });

  const symbols = raw.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 30);
  if (!symbols.length) return NextResponse.json({ error: "No valid symbols" }, { status: 400 });

  try {
    const quotes = await getQuotes(symbols);
    return NextResponse.json({ quotes, asOf: Date.now() });
  } catch (error: any) {
    return publicError(error, "Failed to fetch market data", 500);
  }
}
