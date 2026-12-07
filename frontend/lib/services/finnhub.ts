// Finnhub Service Layer
// Handles all Finnhub API calls server-side

const FINNHUB_KEY = process.env.FINNHUB_API_KEY;
const BASE_URL = 'https://finnhub.io/api/v1';

export interface FinnhubProfile {
  name: string;
  ticker: string;
  country: string;
  currency: string;
  exchange: string;
  finnhubIndustry: string;
  ipo: string;
  logo: string;
  marketCapitalization: number;
  phone: string;
  shareOutstanding: number;
  weburl: string;
}

export interface FinnhubQuote {
  c: number; // Current price
  d: number; // Change
  dp: number; // Percent change
  h: number; // High
  l: number; // Low
  o: number; // Open
  pc: number; // Previous close
  t: number; // Timestamp
}

export interface FinnhubNews {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
}

/**
 * Search for company symbols
 */
export async function searchSymbol(query: string): Promise<{ symbol: string; description: string }[]> {
  const response = await fetch(
    `${BASE_URL}/search?q=${encodeURIComponent(query)}&token=${FINNHUB_KEY}`,
    { next: { revalidate: 3600 } }
  );
  
  if (!response.ok) {
    throw new Error('Finnhub search failed');
  }
  
  const data = await response.json();
  
  return data.result
    ?.filter((item: any) => item.type === 'Common Stock')
    .slice(0, 10)
    .map((item: any) => ({
      symbol: item.symbol,
      description: item.description,
    })) || [];
}

/**
 * Get company profile
 */
export async function getProfile(symbol: string): Promise<FinnhubProfile> {
  const response = await fetch(
    `${BASE_URL}/stock/profile2?symbol=${symbol}&token=${FINNHUB_KEY}`,
    { next: { revalidate: 86400 } }
  );
  
  if (!response.ok) {
    throw new Error('Finnhub profile fetch failed');
  }
  
  return response.json();
}

/**
 * Get real-time quote
 */
export async function getQuote(symbol: string): Promise<FinnhubQuote> {
  const response = await fetch(
    `${BASE_URL}/quote?symbol=${symbol}&token=${FINNHUB_KEY}`,
    { next: { revalidate: 30 } }
  );
  
  if (!response.ok) {
    throw new Error('Finnhub quote fetch failed');
  }
  
  return response.json();
}

/**
 * Get peer companies
 */
export async function getPeers(symbol: string): Promise<string[]> {
  const response = await fetch(
    `${BASE_URL}/stock/peers?symbol=${symbol}&token=${FINNHUB_KEY}`,
    { next: { revalidate: 86400 } }
  );
  
  if (!response.ok) {
    throw new Error('Finnhub peers fetch failed');
  }
  
  return response.json();
}

/**
 * Get company news
 */
export async function getCompanyNews(symbol: string, daysBack: number = 30): Promise<FinnhubNews[]> {
  const toDate = new Date().toISOString().split('T')[0];
  const fromDate = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  
  const response = await fetch(
    `${BASE_URL}/company-news?symbol=${symbol}&from=${fromDate}&to=${toDate}&token=${FINNHUB_KEY}`,
    { next: { revalidate: 900 } }
  );
  
  if (!response.ok) {
    throw new Error('Finnhub news fetch failed');
  }
  
  return response.json();
}

/**
 * Get basic financials
 */
export async function getBasicFinancials(symbol: string): Promise<any> {
  const response = await fetch(
    `${BASE_URL}/stock/metric?symbol=${symbol}&metric=all&token=${FINNHUB_KEY}`,
    { next: { revalidate: 3600 } }
  );
  
  if (!response.ok) {
    throw new Error('Finnhub metrics fetch failed');
  }
  
  return response.json();
}
