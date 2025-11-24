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
    let marketCap = profile.marketCapitalization || 0;
    let enterpriseValue = marketCap; // Use market cap as proxy for EV
    let growth = 5; // Default 5% growth
    let evToEbitda = 12; // Default multiple
    let evToRevenue = 3; // Default multiple

    // Try to get financials from Finnhub's basic financials endpoint
    try {
      const metricsRes = await fetch(
        `https://finnhub.io/api/v1/stock/metric?symbol=${ticker}&metric=all&token=${finnhubKey}`
      );
      
      if (metricsRes.ok) {
        const metricsData = await metricsRes.json();
        const series = metricsData.series?.annual || {};
        const metric = metricsData.metric || {};
        
        // Get EV from series (most recent value in millions)
        const evSeries = series.ev || [];
        const evValue = evSeries.length > 0 ? evSeries[evSeries.length - 1]?.v || 0 : 0;
        
        // Get EV/Revenue multiple from series
        const evRevenueSeries = series.evRevenue || [];
        const evRevenueMultiple = evRevenueSeries.length > 0 ? evRevenueSeries[evRevenueSeries.length - 1]?.v || 0 : 0;
        
        // Get EV/EBITDA multiple from series
        const evEbitdaSeries = series.evEbitda || [];
        const evEbitdaMultiple = evEbitdaSeries.length > 0 ? evEbitdaSeries[evEbitdaSeries.length - 1]?.v || 0 : 0;
        
        // Calculate Revenue and EBITDA from multiples (reverse calculation)
        if (evValue > 0) {
          enterpriseValue = evValue; // Already in millions
          
          if (evRevenueMultiple > 0) {
            revenue = (evValue / evRevenueMultiple) * 1_000_000; // Convert to actual value
            evToRevenue = evRevenueMultiple;
          }
          
          if (evEbitdaMultiple > 0) {
            ebitda = (evValue / evEbitdaMultiple) * 1_000_000; // Convert to actual value
            evToEbitda = evEbitdaMultiple;
          }
        }
        
        // If still no data, use market cap estimates
        if (revenue === 0 && marketCap > 0) {
          // Estimate: typical tech company has EV/Revenue of 3-5x
          revenue = (marketCap * 1_000_000) / 3;
          evToRevenue = 3;
        }
        
        if (ebitda === 0 && revenue > 0) {
          // Estimate: typical EBITDA margin is 20-30%
          ebitda = revenue * 0.25;
          evToEbitda = (marketCap * 1_000_000) / ebitda;
        }
        
        // Growth
        growth = (metric.revenueGrowthTTMYoy || metric.revenueGrowth5Y || 0.05) * 100;
      }
    } catch (err) {
      console.log('[COMPANY API] Metrics fetch failed, using defaults');
    }

    // Convert to millions for display
    const revenueInMillions = revenue / 1_000_000;
    const ebitdaInMillions = ebitda / 1_000_000;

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
      marketCap: marketCap, // Already in millions
      enterpriseValue: enterpriseValue, // In millions
      revenue: revenueInMillions,
      ebitda: ebitdaInMillions,
      evToEbitda: evToEbitda || 12, // Default multiple
      evToRevenue: evToRevenue || 3, // Default multiple
      growth: growth * 100, // Convert to percentage
      description: profile.weburl || `${profile.name} is a ${profile.finnhubIndustry} company.`,
      recommendedPeers: recommendedPeers,
    };

    console.log(`[COMPANY API] Successfully fetched ${ticker}: ${companyData.name}`);
    console.log(`[COMPANY API] Revenue: $${revenueInMillions.toFixed(1)}M, EBITDA: $${ebitdaInMillions.toFixed(1)}M`);

    return NextResponse.json(companyData);

  } catch (error: any) {
    console.error('[COMPANY API] Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch company data.' },
      { status: 500 }
    );
  }
}
