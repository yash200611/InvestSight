import { NextRequest, NextResponse } from 'next/server';
import * as finnhub from '@/lib/services/finnhub';
import * as fmp from '@/lib/services/fmp';

/**
 * MODULE A: Comps - Company Details
 * GET /api/company/details?symbol=AAPL
 * Returns comprehensive company data from Finnhub + FMP
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const symbol = searchParams.get('symbol');

    if (!symbol) {
      return NextResponse.json({ error: 'Symbol parameter required' }, { status: 400 });
    }

    // Fetch data in parallel
    const [profile, incomeStatements, keyMetrics, ratios] = await Promise.all([
      finnhub.getProfile(symbol),
      fmp.getIncomeStatements(symbol, 5),
      fmp.getKeyMetrics(symbol, 5),
      fmp.getRatios(symbol, 5),
    ]);

    const response = {
      profile,
      financials: {
        incomeStatements,
        latestRevenue: incomeStatements[0]?.revenue || 0,
        latestEbitda: incomeStatements[0]?.ebitda || 0,
        latestNetIncome: incomeStatements[0]?.netIncome || 0,
      },
      keyMetrics,
      ratios,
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
