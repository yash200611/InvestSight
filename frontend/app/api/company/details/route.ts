import { NextRequest, NextResponse } from 'next/server';
import * as finnhub from '@/lib/services/finnhub';

export const dynamic = 'force-dynamic';

/**
 * MODULE A: Comps - Company Details
 * GET /api/company/details?symbol=AAPL
 * Returns comprehensive company data from Finnhub
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const symbol = searchParams.get('symbol');

    if (!symbol) {
      return NextResponse.json({ error: 'Symbol parameter required' }, { status: 400 });
    }

    // Fetch data in parallel from Finnhub only
    const [profile, metrics] = await Promise.all([
      finnhub.getProfile(symbol),
      finnhub.getBasicFinancials(symbol),
    ]);

    // Calculate financials from metrics
    const marketCap = (profile.marketCapitalization || 0) * 1_000_000;
    const sharesOutstanding = (profile.shareOutstanding || 0) * 1_000_000;
    const ebitdaPerShare = metrics.metric?.ebitdPerShareTTM || 0;
    const epsAnnual = metrics.metric?.epsAnnual || 0;
    const ebitda = ebitdaPerShare * sharesOutstanding;
    const netIncome = epsAnnual * sharesOutstanding;
    const ebitdaMargin = metrics.metric?.operatingMarginTTM || 0.30;
    const revenue = ebitdaMargin > 0 ? ebitda / ebitdaMargin : marketCap * 0.3;

    const response = {
      profile,
      financials: {
        latestRevenue: revenue,
        latestEbitda: ebitda,
        latestNetIncome: netIncome,
      },
      keyMetrics: metrics.metric || {},
      ratios: {
        peRatio: metrics.metric?.peTTM || 0,
        pbRatio: metrics.metric?.pbAnnual || 0,
        debtToEquity: metrics.metric?.['longTermDebt/equityAnnual'] || 0,
      },
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Company details error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch company details' },
      { status: 500 }
    );
  }
}
