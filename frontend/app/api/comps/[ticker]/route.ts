import { publicError } from "@/lib/server/errors";
import { NextResponse } from "next/server";
import { getCompanySnapshot, getQuote } from "@/lib/server/market-data";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { ticker: string } }) {
  try {
    const company = await getCompanySnapshot(params.ticker);
    const quote = await getQuote(params.ticker);

    return NextResponse.json({
      ticker: company.ticker,
      name: company.name,
      sector: company.sector,
      industry: company.industry,
      marketCap: company.marketCap * 1_000_000,
      revenue: company.revenue * 1_000_000,
      ebitda: company.ebitda * 1_000_000,
      netIncome: company.netIncome * 1_000_000,
      enterpriseValue: company.enterpriseValue * 1_000_000,
      revenueGrowth: company.growth,
      ebitdaMargin: company.ebitdaMargin / 100,
      price: quote.current,
      priceChange: quote.change,
      priceChangePct: quote.changePercent,
      beta: company.beta,
      peRatio: company.peRatio,
      logo: company.logo || "",
      website: company.weburl || "",
      description: company.description,
      image: company.logo || "",
      source: company.source,
    });
  } catch (error: any) {
    return publicError(error, "Failed to fetch company data", 500);
  }
}
