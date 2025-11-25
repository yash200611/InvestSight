// Comps Service Layer
// Business logic for comparable company analysis

import * as finnhub from './finnhub';


export interface CompanyData {
  symbol: string;
  name: string;
  revenue: number;
  ebitda: number;
  marketCap: number;
  enterpriseValue: number;
  evRevenue: number;
  evEbitda: number;
  peRatio: number;
  ebitdaMargin: number;
}

export interface CompsResult {
  target: CompanyData;
  peers: CompanyData[];
  multiplesTable: any[];
  summary: {
    medianEvRevenue: number;
    medianEvEbitda: number;
    medianPE: number;
    medianEbitdaMargin: number;
  };
}

/**
 * Extract company data from FMP and Finnhub
 */
/**
 * Extract company data from Finnhub
 */
async function extractCompanyData(symbol: string): Promise<CompanyData> {
  try {
    // Fetch data in parallel
    const [profile, metrics] = await Promise.all([
      finnhub.getProfile(symbol),
      finnhub.getBasicFinancials(symbol),
    ]);

    const metric = metrics.metric || {};

    // Extract financials
    const marketCap = (profile.marketCapitalization || 0) * 1_000_000;
    const sharesOutstanding = (profile.shareOutstanding || 0) * 1_000_000;

    // EBITDA
    const ebitdaPerShare = metric.ebitdPerShareTTM || metric.ebitdPerShareAnnual || 0;
    const ebitda = ebitdaPerShare * sharesOutstanding;

    // Revenue
    const operatingMargin = (metric.operatingMarginTTM || metric.operatingMarginAnnual || 0) / 100;
    let revenue = 0;
    if (operatingMargin > 0 && ebitda > 0) {
      revenue = ebitda / operatingMargin;
    } else {
      const psRatio = metric.psTTM || metric.psAnnual || 0;
      if (psRatio > 0) revenue = marketCap / psRatio;
    }

    // Enterprise Value
    const totalDebt = (metric.totalDebtToEquityAnnual || 0) / 100 * marketCap;
    const enterpriseValue = marketCap + totalDebt;

    // Multiples (use Finnhub provided or calculate)
    const evRevenue = metric.evRevenueTTM || (revenue > 0 ? enterpriseValue / revenue : 0);
    const evEbitda = metric.evEbitdaTTM || (ebitda > 0 ? enterpriseValue / ebitda : 0);
    const peRatio = metric.peTTM || metric.peAnnual || 0;
    const ebitdaMargin = operatingMargin * 100;

    return {
      symbol,
      name: profile.name || symbol,
      revenue,
      ebitda,
      marketCap,
      enterpriseValue,
      evRevenue,
      evEbitda,
      peRatio,
      ebitdaMargin,
    };
  } catch (error) {
    console.error(`Failed to fetch data for ${symbol}:`, error);
    // Return placeholder data
    return {
      symbol,
      name: symbol,
      revenue: 0,
      ebitda: 0,
      marketCap: 0,
      enterpriseValue: 0,
      evRevenue: 0,
      evEbitda: 0,
      peRatio: 0,
      ebitdaMargin: 0,
    };
  }
}

/**
 * Calculate median of array
 */
function median(arr: number[]): number {
  if (arr.length === 0) return 0;
  const sorted = arr.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Run comps analysis
 */
export async function runComps(symbol: string, peerSymbols: string[]): Promise<CompsResult> {
  // Fetch target company data
  const target = await extractCompanyData(symbol);

  // Fetch peer company data in parallel
  const peerPromises = peerSymbols.map(peer => extractCompanyData(peer));
  const peers = await Promise.all(peerPromises);

  // Filter out invalid peers (no data)
  const validPeers = peers.filter(p => p.enterpriseValue > 0 && p.revenue > 0);

  // Build multiples table
  const multiplesTable = validPeers.map(peer => ({
    symbol: peer.symbol,
    name: peer.name,
    evRevenue: Number(peer.evRevenue.toFixed(2)),
    evEbitda: Number(peer.evEbitda.toFixed(2)),
    peRatio: Number(peer.peRatio.toFixed(2)),
    ebitdaMargin: Number(peer.ebitdaMargin.toFixed(1)),
  }));

  // Calculate summary statistics
  const evRevenueValues = validPeers.map(p => p.evRevenue).filter(v => v > 0);
  const evEbitdaValues = validPeers.map(p => p.evEbitda).filter(v => v > 0);
  const peValues = validPeers.map(p => p.peRatio).filter(v => v > 0);
  const ebitdaMarginValues = validPeers.map(p => p.ebitdaMargin).filter(v => v > 0);

  const summary = {
    medianEvRevenue: Number(median(evRevenueValues).toFixed(2)),
    medianEvEbitda: Number(median(evEbitdaValues).toFixed(2)),
    medianPE: Number(median(peValues).toFixed(2)),
    medianEbitdaMargin: Number(median(ebitdaMarginValues).toFixed(1)),
  };

  return {
    target,
    peers: validPeers,
    multiplesTable,
    summary,
  };
}

/**
 * Get AI-suggested peers
 */
export async function getSuggestedPeers(symbol: string, limit: number = 5): Promise<string[]> {
  try {
    const peers = await finnhub.getPeers(symbol);
    return peers.slice(0, limit);
  } catch (error) {
    console.error('Failed to get suggested peers:', error);
    return [];
  }
}
