import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/comps/[ticker]
 * Returns complete company snapshot for Comps page
 * Fetches from FMP + Finnhub to populate all fields
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { ticker: string } }
) {
  try {
    const { ticker } = params;
    
    const fmpKey = process.env.FMP_API_KEY;
    const finnhubKey = process.env.FINNHUB_API_KEY;

    // 1️⃣ FMP PROFILE (provides market cap, revenue, EBITDA, etc.)
    const profileRes = await fetch(
      `https://financialmodelingprep.com/api/v3/profile/${ticker}?apikey=${fmpKey}`
    );
    const profileData = await profileRes.json();
    const profile = profileData[0];

    if (!profile) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 });
    }

    // 2️⃣ FINNHUB METRICS (provides enterprise value, margins, growth)
    const metricRes = await fetch(
      `https://finnhub.io/api/v1/stock/metric?symbol=${ticker}&metric=all&token=${finnhubKey}`
    );
    const metricData = await metricRes.json();
    const metric = metricData.metric || {};

    // 3️⃣ Build response matching frontend expectations
    return NextResponse.json({
      ticker: ticker.toUpperCase(),
      name: profile.companyName || ticker,
      sector: profile.sector || 'N/A',
      industry: profile.industry || 'N/A',
      
      // Financials (in actual values, not formatted)
      marketCap: profile.mktCap || 0,
      revenue: profile.revenueTTM || 0,
      ebitda: profile.ebitda || 0,
      netIncome: profile.netIncomeTTM || 0,
      
      // Additional metrics
      enterpriseValue: metric.enterpriseValue || 0,
      revenueGrowth: metric.revenueGrowth3Y || 0,
      ebitdaMargin: metric.ebitdaMargin || 0,
      
      // For display
      price: profile.price || 0,
      beta: profile.beta || 0,
      volAvg: profile.volAvg || 0,
      lastDiv: profile.lastDiv || 0,
      changes: profile.changes || 0,
      ceo: profile.ceo || 'N/A',
      website: profile.website || '',
      description: profile.description || '',
      image: profile.image || '',
    });
  } catch (error: any) {
    console.error('Company fetch error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch company data' },
      { status: 500 }
    );
  }
}
