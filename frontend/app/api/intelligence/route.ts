import { publicError } from "@/lib/server/errors";
import { NextRequest, NextResponse } from "next/server";
import { getCompanyIntelligence } from "@/lib/server/market-data";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const symbol = request.nextUrl.searchParams.get("symbol")?.trim();
  if (!symbol) return NextResponse.json({ error: "Symbol required" }, { status: 400 });

  try {
    return NextResponse.json(await getCompanyIntelligence(symbol));
  } catch (error: any) {
    return publicError(error, "Failed to fetch company intelligence", 500);
  }
}
