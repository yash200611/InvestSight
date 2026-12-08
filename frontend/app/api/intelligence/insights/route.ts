import { publicError } from "@/lib/server/errors";
import { NextRequest, NextResponse } from "next/server";
import { generateAiInsights, getCompanySnapshot } from "@/lib/server/market-data";
import { getAiConfig } from "@/lib/server/ai";

export const dynamic = "force-dynamic";

// Separate from /api/intelligence so the page renders market data instantly
// while the (possibly local, slower) model writes its analysis.
export async function GET(request: NextRequest) {
  const symbol = request.nextUrl.searchParams.get("symbol")?.trim();
  if (!symbol) return NextResponse.json({ error: "Symbol required" }, { status: 400 });
  const ai = getAiConfig();
  if (!ai) return NextResponse.json({ insights: null, model: null });

  try {
    const company = await getCompanySnapshot(symbol);
    const insights = await generateAiInsights(company);
    return NextResponse.json({ insights, model: insights ? ai.label : null });
  } catch (error: any) {
    return publicError(error, "Failed to generate insights", 500);
  }
}
