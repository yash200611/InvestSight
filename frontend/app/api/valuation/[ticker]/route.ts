import { publicError } from "@/lib/server/errors";
import { NextResponse } from "next/server";
import { getValuationSeed } from "@/lib/server/market-data";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { ticker: string } }) {
  try {
    return NextResponse.json(await getValuationSeed(params.ticker));
  } catch (error: any) {
    return publicError(error, "Failed to fetch valuation data", 500);
  }
}
