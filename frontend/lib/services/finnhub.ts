// Finnhub service layer (server-side only).
//
// Caching strategy, so free-tier limits (60 calls/min) are not hit during a demo:
//   1. Next.js data cache (`next.revalidate`): persistent on Vercel, shared by all
//      instances. Only HTTP 200 responses are stored, and an expired entry is
//      served immediately while it revalidates in the background, so a failed
//      refresh (429, outage) keeps serving the last good response.
//   2. In-process last-good map: covers the gap when the data cache has no entry
//      and the provider fails (e.g. rate limit right after a cold start).
// Failures are logged server-side; callers decide how to present them.

const BASE_URL = 'https://finnhub.io/api/v1';

/** Cache TTLs in seconds. Quotes are short-lived; fundamentals change at most daily. */
export const TTL = {
  quote: 60,
  search: 3600,
  news: 900,
  profile: 86_400,
  metrics: 86_400,
  peers: 86_400,
  filings: 86_400,
} as const;

export interface Fetched<T> {
  data: T;
  /** Epoch ms when the provider produced this response. */
  fetchedAt: number;
  /** True when served from the last-good fallback after a failed refresh. */
  stale: boolean;
}

const lastGood = new Map<string, { data: unknown; fetchedAt: number }>();

export class FinnhubError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
  }
}

export function hasFinnhubKey() {
  return Boolean(process.env.FINNHUB_API_KEY);
}

/** GET a Finnhub path with caching and last-good fallback. Throws only if nothing usable exists. */
export async function finnhubGet<T>(path: string, ttl: number): Promise<Fetched<T>> {
  const key = process.env.FINNHUB_API_KEY;
  if (!key) throw new FinnhubError('FINNHUB_API_KEY not set');

  try {
    // Token goes in a header so it never appears in URLs, cache keys or logs.
    const res = await fetch(`${BASE_URL}${path}`, {
      headers: { 'X-Finnhub-Token': key },
      next: { revalidate: ttl },
    });
    if (!res.ok) throw new FinnhubError(`Finnhub ${res.status} for ${path}`, res.status);
    const data = (await res.json()) as T;
    const date = Date.parse(res.headers.get('date') || '');
    const fetchedAt = Number.isFinite(date) ? date : Date.now();
    lastGood.set(path, { data, fetchedAt });
    return { data, fetchedAt, stale: false };
  } catch (error: any) {
    const cached = lastGood.get(path);
    console.error(`[finnhub] ${error?.message || error}${cached ? ' (serving last good value)' : ''}`);
    if (cached) return { data: cached.data as T, fetchedAt: cached.fetchedAt, stale: true };
    throw error instanceof FinnhubError ? error : new FinnhubError(error?.message || 'Finnhub request failed');
  }
}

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
  t: number; // Quote timestamp (unix seconds)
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

const enc = encodeURIComponent;

export async function searchSymbol(query: string): Promise<{ symbol: string; description: string }[]> {
  const { data } = await finnhubGet<any>(`/search?q=${enc(query)}`, TTL.search);
  return (
    data?.result
      ?.filter((item: any) => item.type === 'Common Stock')
      .slice(0, 10)
      .map((item: any) => ({ symbol: item.symbol, description: item.description })) || []
  );
}

export async function getProfile(symbol: string): Promise<FinnhubProfile> {
  return (await finnhubGet<FinnhubProfile>(`/stock/profile2?symbol=${enc(symbol)}`, TTL.profile)).data;
}

/** Quote with provenance (fetch time + stale flag). */
export async function getQuoteFetched(symbol: string): Promise<Fetched<FinnhubQuote>> {
  return finnhubGet<FinnhubQuote>(`/quote?symbol=${enc(symbol)}`, TTL.quote);
}

export async function getQuote(symbol: string): Promise<FinnhubQuote> {
  return (await getQuoteFetched(symbol)).data;
}

export async function getPeers(symbol: string): Promise<string[]> {
  return (await finnhubGet<string[]>(`/stock/peers?symbol=${enc(symbol)}`, TTL.peers)).data;
}

export async function getCompanyNews(symbol: string, daysBack: number = 30): Promise<FinnhubNews[]> {
  const toDate = new Date().toISOString().split('T')[0];
  const fromDate = new Date(Date.now() - daysBack * 86_400_000).toISOString().split('T')[0];
  return (await finnhubGet<FinnhubNews[]>(`/company-news?symbol=${enc(symbol)}&from=${fromDate}&to=${toDate}`, TTL.news)).data;
}

export async function getBasicFinancials(symbol: string): Promise<any> {
  return (await finnhubGet<any>(`/stock/metric?symbol=${enc(symbol)}&metric=all`, TTL.metrics)).data;
}
