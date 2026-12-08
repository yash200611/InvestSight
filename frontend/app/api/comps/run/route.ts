import { publicError } from "@/lib/server/errors";
import { NextRequest, NextResponse } from "next/server";
import { getComps } from "@/lib/server/market-data";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const { symbol, peers } = await request.json();
    if (!symbol) {
      return NextResponse.json({ error: "Symbol required" }, { status: 400 });
    }

    return NextResponse.json(await getComps(symbol, peers));
  } catch (error: any) {
    return publicError(error, "Comps analysis failed", 500);
  }
}
