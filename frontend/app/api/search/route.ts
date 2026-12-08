import { publicError } from "@/lib/server/errors";
import { NextRequest, NextResponse } from "next/server";
import { searchCompanies } from "@/lib/server/market-data";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() || "";
  if (!q) return NextResponse.json([]);

  try {
    return NextResponse.json(await searchCompanies(q));
  } catch (error: any) {
    return publicError(error, "Search failed", 500);
  }
}
