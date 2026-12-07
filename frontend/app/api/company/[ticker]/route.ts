import { NextResponse } from "next/server";
import { getCompanySnapshot } from "@/lib/server/market-data";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { ticker: string } }) {
  try {
    const company = await getCompanySnapshot(params.ticker);
    return NextResponse.json(company);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to fetch company data" }, { status: 500 });
  }
}
