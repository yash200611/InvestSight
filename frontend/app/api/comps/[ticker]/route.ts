import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/comps/[ticker]
 * Returns company snapshot for Comps page using Finnhub only
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { ticker: string } }
) {
  try {
    const { ticker } = params;
    const finnhubKey = process.env.FINNHUB_API_KEY;

    if (!finnhubKey) {
      return NextResponse.json({ error: 'FINNHUB_API_KEY not configured' }, { status: 500 });
    }

    const [profileRes, metricsRes, quoteRes] = await Promise.all([
      fetch(`https://finnhub.io/api/v1/stock/profile2?symbol=${ticker}&token=${finnhubKey}`),
      fetch(`https://finnhub.io/api/v1/stock/metric?symbol=${ticker}&metric=all&token=${finnhubKey}`),
      fetch(`https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${finnhubKey}`),
    ]);

    if (profileRes.status === 401 || metricsRes.status === 401) {
      return NextResponse.json({ error: 'Invalid Finnhub API key — update FINNHUB_API_KEY' }, { status: 500 });
    }

    const profile = await profileRes.json();
    const metricsData = await metricsRes.json();
    const quote = await quoteRes.json();

    if (!profile || !profile.name) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 });
    }

    const metric = metricsData.metric || {};
    const marketCap = (profile.marketCapitalization || 0) * 1_000_000;
    const sharesOutstanding = (profile.shareOutstanding || 0) * 1_000_000;

    // Derive revenue and EBITDA from Finnhub metrics
    const ebitdaPerShare = metric.ebitdPerShareTTM || metric.ebitdPerShareAnnual || 0;
    const ebitda = ebitdaPerShare * sharesOutstanding;
    const operatingMargin = (metric.operatingMarginTTM || metric.operatingMarginAnnual || 0) / 100;
    let revenue = 0;
    if (operatingMargin > 0 && ebitda > 0) {
      revenue = ebitda / operatingMargin;
    } else {
      const psRatio = metric.psTTM || metric.psAnnual || 0;
      if (psRatio > 0) revenue = marketCap / psRatio;
    }

    const epsAnnual = metric.epsAnnual || 0;
    const netIncome = epsAnnual * sharesOutstanding;

    return NextResponse.json({
      ticker: ticker.toUpperCase(),
      name: profile.name || ticker,
      sector: profile.finnhubIndustry || 'N/A',
      industry: profile.finnhubIndustry || 'N/A',

      marketCap,
      revenue,
      ebitda,
      netIncome,

      enterpriseValue: metric.enterpriseValueTTM || 0,
      revenueGrowth: metric.revenueGrowth3Y || 0,
      ebitdaMargin: operatingMargin,

      price: quote.c || 0,
      priceChange: quote.d || 0,
      priceChangePct: quote.dp || 0,
      beta: metric.beta || 0,
      peRatio: metric.peTTM || metric.peAnnual || 0,

      logo: profile.logo || '',
      website: profile.weburl || '',
      description: '',
      image: profile.logo || '',
    });
  } catch (error: any) {
    console.error('Company fetch error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch company data' },
      { status: 500 }
    );
  }
}
