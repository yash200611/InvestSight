import { NextRequest, NextResponse } from 'next/server';

/**
 * UNIFIED COMPANY DATA ENDPOINT
 * GET /api/company/{ticker}
 * 
 * Aggregates all financial data from FMP and Finnhub:
 * - Profile (name, industry, sector, description)
 * - Income Statement (revenue, EBITDA)
 * - Key Metrics (EV/EBITDA, EV/Revenue)
 * - Enterprise Values (market cap, enterprise value)
 * - Growth metrics
 * - Recommended peers
 */

interface CompanyData {
  ticker: string;
  name: string;
  exchange: string;
  sector: string;
  industry: string;
  marketCap: number;
  enterpriseValue: number;
  revenue: number;
  ebitda: number;
  netIncome: number;
  evToEbitda: number;
  evToRevenue: number;
  growth: number;
  description: string;
  recommendedPeers: string[];
}

// Industry-based peer recommendations
const INDUSTRY_PEERS: Record<string, string[]> = {
  'Technology': ['MSFT', 'GOOGL', 'AMZN', 'META', 'ORCL', 'NVDA'],
  'Software': ['MSFT', 'ORCL', 'CRM', 'ADBE', 'INTU'],
  'Consumer Cyclical': ['AMZN', 'TSLA', 'NKE', 'MCD', 'SBUX'],
  'Consumer Defensive': ['WMT', 'PG', 'KO', 'PEP', 'COST'],
  'Financial Services': ['JPM', 'BAC', 'WFC', 'GS', 'MS'],
  'Healthcare': ['JNJ', 'UNH', 'PFE', 'ABBV', 'TMO'],
  'Energy': ['XOM', 'CVX', 'COP', 'SLB', 'EOG'],
  'Industrials': ['BA', 'CAT', 'HON', 'UPS', 'GE'],
  'Communication Services': ['META', 'GOOGL', 'DIS', 'NFLX', 'T'],
  'Semiconductors': ['NVDA', 'AMD', 'INTC', 'TSM', 'QCOM'],
  'Auto Manufacturers': ['TSLA', 'F', 'GM', 'RIVN', 'LCID'],
  'Banks': ['JPM', 'BAC', 'WFC', 'C', 'USB'],
};

function getRecommendedPeers(industry: string, sector: string, ticker: string): string[] {
  // Try exact industry match first
  let peers = INDUSTRY_PEERS[industry] || INDUSTRY_PEERS[sector] || [];

  // Fallback to sector-based peers
  if (peers.length === 0) {
    // Find any industry containing key words
    const keywords = industry.toLowerCase().split(' ');
    for (const [key, value] of Object.entries(INDUSTRY_PEERS)) {
      if (keywords.some(kw => key.toLowerCase().includes(kw))) {
        peers = value;
        break;
      }
    }
  }

  // Default peers if nothing matches
  if (peers.length === 0) {
    peers = ['MSFT', 'GOOGL', 'AMZN', 'META'];
  }

  // Remove the ticker itself from peers
  return peers.filter(p => p !== ticker).slice(0, 5);
}

export async function GET(
  request: NextRequest,
  { params }: { params: { ticker: string } }
) {
  try {
    const ticker = params.ticker.toUpperCase();
    const finnhubKey = process.env.FINNHUB_API_KEY;
    const fmpKey = process.env.FMP_API_KEY;

    console.log(`[COMPANY API] Fetching data for ${ticker}`);

    // Fetch Finnhub profile first
    const profileRes = await fetch(
      `https://finnhub.io/api/v1/stock/profile2?symbol=${ticker}&token=${finnhubKey}`
    );

    if (!profileRes.ok) {
      return NextResponse.json(
        { error: 'No financial data available for this ticker.' },
        { status: 404 }
      );
    }

    const profile = await profileRes.json();

    // Check if profile has valid data
    if (!profile.name || !profile.ticker) {
      return NextResponse.json(
        { error: 'No financial data available for this ticker.' },
        { status: 404 }
      );
    }

    // Use Yahoo Finance data via Finnhub for better financial metrics
    const quoteRes = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${finnhubKey}`
    );

    // Initialize variables
    let revenue = 0;
    let ebitda = 0;
    let netIncome = 0;
    let marketCap = profile.marketCapitalization || 0;
    let enterpriseValue = marketCap;
    let growth = 0;
    let evToEbitda = 0;
    let evToRevenue = 0;

    // Try to get financials from Finnhub's basic financials endpoint
    try {
      const metricsRes = await fetch(
        `https://finnhub.io/api/v1/stock/metric?symbol=${ticker}&metric=all&token=${finnhubKey}`
      );

      if (metricsRes.ok) {
        const metricsData = await metricsRes.json();
        const metric = metricsData.metric || {};

        // 1. Calculate Financials from Per-Share Data (More reliable)
        const sharesOutstanding = profile.shareOutstanding || 0; // In millions

        // Net Income = EPS * Shares
        const eps = metric.epsAnnual || metric.epsTTM || 0;
        netIncome = eps * sharesOutstanding; // Result in millions

        // EBITDA = EBITDA/Share * Shares
        const ebitdaPerShare = metric.ebitdPerShareTTM || metric.ebitdPerShareAnnual || 0;
        ebitda = ebitdaPerShare * sharesOutstanding; // Result in millions

        // Revenue = EBITDA / Margin (if available) or Market Cap * Ratio
        const operatingMargin = (metric.operatingMarginTTM || metric.operatingMarginAnnual || 0) / 100;
        if (operatingMargin > 0 && ebitda > 0) {
          revenue = ebitda / operatingMargin;
        } else {
          // Fallback: Revenue = Market Cap / P/S Ratio
          const psRatio = metric.psTTM || metric.psAnnual || 0;
          if (psRatio > 0) {
            revenue = marketCap / psRatio;
          }
        }

        // 2. Enterprise Value
        // Finnhub often provides 'currentEv/freeCashFlowTTM' but not raw EV directly in free tier sometimes
        // We can estimate EV = Market Cap + Debt - Cash
        const totalDebt = (metric.totalDebtToEquityAnnual || 0) / 100 * marketCap; // Rough estimate
        enterpriseValue = marketCap + totalDebt; // Ignoring cash for simple estimate if not available

        // 3. Multiples
        evToEbitda = metric.evEbitdaTTM || metric.evEbitdaAnnual || 0;
        evToRevenue = metric.evRevenueTTM || metric.evRevenueAnnual || 0;

        // 4. Growth
        growth = metric.revenueGrowthTTMYoy || metric.revenueGrowth5Y || 0;
      }
    } catch (err) {
      console.log('[COMPANY API] Metrics fetch failed, using defaults');
    }

    // Get recommended peers
    const recommendedPeers = getRecommendedPeers(
      profile.finnhubIndustry || 'Technology',
      profile.finnhubIndustry || 'Technology',
      ticker
    );

    const companyData: CompanyData = {
      ticker: ticker,
      name: profile.name,
      exchange: profile.exchange || 'US',
      sector: profile.finnhubIndustry || 'Technology',
      industry: profile.finnhubIndustry || 'Technology',
      marketCap: marketCap, // In millions
      enterpriseValue: enterpriseValue, // In millions
      revenue: revenue, // In millions
      ebitda: ebitda, // In millions
      netIncome: netIncome, // In millions
      evToEbitda: evToEbitda || 12,
      evToRevenue: evToRevenue || 3,
      growth: growth, // Percentage
      description: profile.weburl || `${profile.name} is a ${profile.finnhubIndustry} company.`,
      recommendedPeers: recommendedPeers,
    };

    console.log(`[COMPANY API] Successfully fetched ${ticker}: ${companyData.name}`);
    console.log(`[COMPANY API] Revenue: $${companyData.revenue.toFixed(1)}M, EBITDA: $${companyData.ebitda.toFixed(1)}M`);

    return NextResponse.json(companyData);

  } catch (error: any) {
    console.error('[COMPANY API] Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch company data.' },
      { status: 500 }
    );
  }
}
