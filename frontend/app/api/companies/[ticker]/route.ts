import { NextRequest, NextResponse } from 'next/server';

const FINNHUB_KEY = process.env.FINNHUB_API_KEY;
const FMP_KEY = process.env.FMP_API_KEY;

export async function GET(
  request: NextRequest,
  { params }: { params: { ticker: string } }
) {
  try {
    const { ticker } = params;

    // Fetch from both Finnhub (profile) and FMP (metrics)
    const [profileRes, metricsRes] = await Promise.all([
      fetch(`https://finnhub.io/api/v1/stock/profile2?symbol=${ticker}&token=${FINNHUB_KEY}`),
      fetch(`https://financialmodelingprep.com/api/v3/key-metrics/${ticker}?limit=1&apikey=${FMP_KEY}`)
    ]);

    const profile = await profileRes.json();
    const metrics = await metricsRes.json();

    const firstMetric = metrics?.[0] || {};

    // Combine into unified response
    const company = {
      ticker: ticker.toUpperCase(),
      name: profile.name || ticker,
      sector: profile.finnhubIndustry || null,
      industry: profile.finnhubIndustry || null,
      market_cap: profile.marketCapitalization ? profile.marketCapitalization * 1_000_000 : null,
      ev: firstMetric.enterpriseValue || null,
      exchange: profile.exchange || null,
      metrics: {
        revenue: firstMetric.revenuePerShare ? firstMetric.revenuePerShare * firstMetric.sharesOutstanding : null,
        ebitda: null, // FMP doesn't have EBITDA in key metrics, we'd need income statement
        net_income: firstMetric.netIncomePerShare ? firstMetric.netIncomePerShare * firstMetric.sharesOutstanding : null,
      },
    };

    return NextResponse.json(company);
  } catch (error: any) {
    console.error('Company fetch error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch company' },
      { status: 500 }
    );
  }
}
