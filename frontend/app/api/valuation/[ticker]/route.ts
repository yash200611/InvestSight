import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/valuation/[ticker]
 * Auto-fetches financials to pre-populate valuation inputs
 * User should NEVER type revenue/EBITDA manually
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { ticker: string } }
) {
  try {
    const { ticker } = params;
    
    const fmpKey = process.env.FMP_API_KEY;

    // Fetch TTM financial metrics
    const res = await fetch(
      `https://financialmodelingprep.com/api/v3/key-metrics-ttm/${ticker}?apikey=${fmpKey}`
    );
    const data = await res.json();
    const metrics = data[0];

    if (!metrics) {
      return NextResponse.json({ error: 'Metrics not found' }, { status: 404 });
    }

    // Also get profile for additional data
    const profileRes = await fetch(
      `https://financialmodelingprep.com/api/v3/profile/${ticker}?apikey=${fmpKey}`
    );
    const profileData = await profileRes.json();
    const profile = profileData[0];

    return NextResponse.json({
      ticker: ticker.toUpperCase(),
      name: profile?.companyName || ticker,
      
      // Auto-populate these fields
      revenue: profile?.revenueTTM || metrics?.revenueTTM || 0,
      ebitda: profile?.ebitda || metrics?.ebitdaTTM || 0,
      netDebt: metrics?.netDebtTTM || 0,
      sharesOutstanding: metrics?.numberOfShares || profile?.shareOutstanding || 0,
      
      // Suggested multiples from market
      suggestedEvEbitda: metrics?.enterpriseValueOverEBITDATTM || 12.0,
      suggestedEvRevenue: metrics?.priceToSalesRatioTTM || 3.0,
    });
  } catch (error: any) {
    console.error('Valuation fetch error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch valuation data' },
      { status: 500 }
    );
  }
}
