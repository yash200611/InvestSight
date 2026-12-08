import { chat, getAiConfig } from "@/lib/server/ai";
import * as finnhub from "@/lib/services/finnhub";

// Every value returned here is fetched live from Finnhub. When data is not
// available (no key, rate limit, or an unpriced symbol) we surface that
// honestly as "unavailable" — we never fabricate or synthesise numbers.
export type DataSource = "provider" | "unavailable";

export interface CompanySnapshot {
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
  peRatio: number;
  ebitdaMargin: number;
  growth: number;
  roe: number;
  roa: number;
  debtToEquity: number;
  currentRatio: number;
  beta: number;
  sharesOutstanding: number;
  description: string;
  recommendedPeers: string[];
  logo?: string;
  weburl?: string;
  source: DataSource;
}

export interface SearchResult {
  symbol: string;
  ticker: string;
  companyName: string;
  name: string;
  exchange: string;
  exchangeShortName: string;
  industry: string;
  marketCap: number;
  marketCapFormatted: string;
  score: number;
  isExactMatch: boolean;
  source: DataSource;
}

export interface QuoteSnapshot {
  current: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
}

export interface NewsItem {
  headline: string;
  source: string;
  url: string;
  datetime: number;
  summary: string;
}

class MissingKeyError extends Error {
  name = "MissingKeyError";
  constructor() {
    super("FINNHUB_API_KEY is not configured — set it in frontend/.env.local to load live data.");
  }
}

function requireKey() {
  if (!process.env.FINNHUB_API_KEY) throw new MissingKeyError();
}

function formatMarketCap(marketCapInMillions: number) {
  if (marketCapInMillions >= 1_000_000) return `$${(marketCapInMillions / 1_000_000).toFixed(2)}T`;
  if (marketCapInMillions >= 1_000) return `$${(marketCapInMillions / 1_000).toFixed(1)}B`;
  if (marketCapInMillions > 0) return `$${marketCapInMillions.toFixed(1)}M`;
  return "—";
}

// Curated peer suggestions by industry keyword — these are real tickers, then
// hydrated with live data. Used only to seed a comps peer set when the caller
// does not supply one.
const PEER_GROUPS: { match: string[]; peers: string[] }[] = [
  { match: ["semiconductor"], peers: ["NVDA", "AMD", "AVGO", "QCOM", "TSM", "INTC"] },
  { match: ["software", "technology", "internet"], peers: ["MSFT", "ORCL", "CRM", "ADBE", "GOOGL", "NOW"] },
  { match: ["media", "communication", "entertainment"], peers: ["GOOGL", "META", "NFLX", "DIS", "CMCSA"] },
  { match: ["bank", "financ", "capital markets"], peers: ["JPM", "BAC", "WFC", "GS", "MS", "C"] },
  { match: ["pharma", "health", "biotech", "drug"], peers: ["LLY", "JNJ", "MRK", "ABBV", "PFE", "UNH"] },
  { match: ["oil", "energy", "gas"], peers: ["XOM", "CVX", "COP", "SLB", "EOG"] },
  { match: ["retail", "consumer", "food", "beverage"], peers: ["WMT", "COST", "HD", "MCD", "KO", "PEP"] },
  { match: ["auto"], peers: ["TSLA", "F", "GM", "TM", "RIVN"] },
];

export function peersForIndustry(industry: string, ticker: string) {
  const key = (industry || "").toLowerCase();
  const group = PEER_GROUPS.find((g) => g.match.some((m) => key.includes(m)));
  const peers = group?.peers || ["MSFT", "GOOGL", "AMZN", "META", "NVDA"];
  return peers.filter((peer) => peer !== ticker.toUpperCase()).slice(0, 5);
}

// All figures are derived from Finnhub-reported fundamentals. Values in
// millions USD (Finnhub's unit). Anything Finnhub does not report stays 0 and
// the UI renders it as "—"; nothing is estimated or back-solved.
function num(...values: unknown[]): number {
  for (const v of values) if (typeof v === "number" && Number.isFinite(v)) return v;
  return 0;
}

function normalizeProfile(symbol: string, profile: any, metrics: any): CompanySnapshot {
  const metric = metrics?.metric || {};
  const marketCap = num(profile.marketCapitalization, metric.marketCapitalization);
  const shares = num(profile.shareOutstanding);
  const revenue = num(metric.revenuePerShareTTM, metric.revenuePerShareAnnual) * shares;
  const ebitda = num(metric.ebitdPerShareTTM, metric.ebitdPerShareAnnual) * shares;
  const netIncome = num(metric.epsTTM, metric.epsAnnual) * shares;
  const enterpriseValue = num(metric.enterpriseValue);
  const industry = profile.finnhubIndustry || "—";

  return {
    ticker: profile.ticker || symbol.toUpperCase(),
    name: profile.name || symbol.toUpperCase(),
    exchange: profile.exchange || "",
    sector: industry,
    industry,
    marketCap,
    enterpriseValue,
    revenue,
    ebitda,
    netIncome,
    evToEbitda: num(metric.evEbitdaTTM) || (ebitda > 0 && enterpriseValue > 0 ? enterpriseValue / ebitda : 0),
    evToRevenue: num(metric.evRevenueTTM) || (revenue > 0 && enterpriseValue > 0 ? enterpriseValue / revenue : 0),
    peRatio: num(metric.peTTM, metric.peAnnual),
    ebitdaMargin: revenue > 0 && ebitda !== 0 ? (ebitda / revenue) * 100 : 0,
    growth: num(metric.revenueGrowthTTMYoy, metric.revenueGrowthQuarterlyYoy),
    roe: num(metric.roeTTM, metric.roeAnnual) / 100,
    roa: num(metric.roaTTM, metric.roaAnnual) / 100,
    debtToEquity: num(metric["totalDebt/totalEquityQuarterly"], metric["totalDebt/totalEquityAnnual"]),
    currentRatio: num(metric.currentRatioQuarterly, metric.currentRatioAnnual),
    beta: num(metric.beta),
    sharesOutstanding: shares,
    description: `${profile.name || symbol} — ${industry}, listed on ${profile.exchange || "—"}.`,
    recommendedPeers: peersForIndustry(industry, profile.ticker || symbol),
    logo: profile.logo,
    weburl: profile.weburl,
    source: "provider",
  };
}

export async function getCompanySnapshot(symbol: string): Promise<CompanySnapshot> {
  requireKey();
  const ticker = symbol.trim().toUpperCase();
  const [profile, metrics] = await Promise.all([
    finnhub.getProfile(ticker),
    finnhub.getBasicFinancials(ticker),
  ]);
  if (!profile?.name) throw new Error(`No company data available for "${ticker}".`);
  return normalizeProfile(ticker, profile, metrics);
}

export async function searchCompanies(query: string): Promise<SearchResult[]> {
  const q = query.trim();
  if (!q) return [];
  requireKey();

  const providerResults = await finnhub.searchSymbol(q);
  const hydrated = await Promise.all(
    providerResults.slice(0, 8).map(async (item, index): Promise<SearchResult | null> => {
      try {
        const company = await getCompanySnapshot(item.symbol);
        return toSearchResult(company, q, 150 - index);
      } catch {
        // Symbol matched search but has no profile/metrics — keep it as a thin
        // result rather than dropping it, with no fabricated financials.
        return {
          symbol: item.symbol,
          ticker: item.symbol,
          companyName: item.description,
          name: item.description,
          exchange: "",
          exchangeShortName: "",
          industry: "",
          marketCap: 0,
          marketCapFormatted: "—",
          score: 100 - index,
          isExactMatch: item.symbol.toLowerCase() === q.toLowerCase(),
          source: "provider",
        };
      }
    })
  );
  return dedupeResults(hydrated.filter((r): r is SearchResult => r !== null)).slice(0, 8);
}

function toSearchResult(company: CompanySnapshot, query: string, baseScore: number): SearchResult {
  const isExactMatch = company.ticker.toLowerCase() === query.toLowerCase();
  const score = baseScore + (isExactMatch ? 100 : 0);
  return {
    symbol: company.ticker,
    ticker: company.ticker,
    companyName: company.name,
    name: company.name,
    exchange: company.exchange,
    exchangeShortName: company.exchange.split(" ")[0],
    industry: company.industry,
    marketCap: company.marketCap,
    marketCapFormatted: formatMarketCap(company.marketCap),
    score,
    isExactMatch,
    source: company.source,
  };
}

function dedupeResults(results: SearchResult[]) {
  const seen = new Set<string>();
  return results.filter((result) => {
    if (seen.has(result.symbol)) return false;
    seen.add(result.symbol);
    return true;
  });
}

export async function getQuote(symbol: string): Promise<QuoteSnapshot> {
  requireKey();
  const ticker = symbol.trim().toUpperCase();
  const quote = await finnhub.getQuote(ticker);
  if (!quote || !quote.c) throw new Error(`No live quote available for "${ticker}".`);
  return {
    current: quote.c,
    change: quote.d || 0,
    changePercent: quote.dp || 0,
    high: quote.h || quote.c,
    low: quote.l || quote.c,
    open: quote.o || quote.c,
  };
}

export interface LiveQuote {
  symbol: string;
  current: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  source: DataSource;
  /** Epoch ms of the quote (exchange timestamp when provided). */
  asOf?: number;
  /** True when a refresh failed and the last good value is being served. */
  stale?: boolean;
}

const UNAVAILABLE = (symbol: string): LiveQuote => ({
  symbol,
  current: 0,
  change: 0,
  changePercent: 0,
  high: 0,
  low: 0,
  open: 0,
  previousClose: 0,
  source: "unavailable",
});

export async function getQuotes(symbols: string[]): Promise<LiveQuote[]> {
  const clean = Array.from(new Set(symbols.map((s) => s.trim().toUpperCase()).filter(Boolean)));
  if (!process.env.FINNHUB_API_KEY) return clean.map(UNAVAILABLE);

  return Promise.all(
    clean.map(async (symbol): Promise<LiveQuote> => {
      try {
        const { data: quote, fetchedAt, stale } = await finnhub.getQuoteFetched(symbol);
        if (!quote || !quote.c) return UNAVAILABLE(symbol);
        return {
          symbol,
          current: quote.c,
          change: quote.d || 0,
          changePercent: quote.dp || 0,
          high: quote.h || quote.c,
          low: quote.l || quote.c,
          open: quote.o || quote.c,
          previousClose: quote.pc || quote.c - (quote.d || 0),
          source: "provider",
          asOf: quote.t ? quote.t * 1000 : fetchedAt,
          stale,
        };
      } catch {
        return UNAVAILABLE(symbol);
      }
    })
  );
}

export interface ScreenRow {
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  marketCap: number;
  price: number;
  changePercent: number;
  peRatio: number;
  evEbitda: number;
  ebitdaMargin: number;
  revenue: number;
  source: DataSource;
}

// Kept under ~25 names: screening fires 2 Finnhub calls per symbol, and the
// free tier allows 60 req/min — a larger universe trips the rate limit.
// Dot-suffixed tickers (BRK.B) are excluded because Finnhub's free endpoints
// reject them.
const SCREEN_UNIVERSE = [
  "AAPL", "MSFT", "GOOGL", "AMZN", "META", "NVDA", "TSLA", "AVGO", "ORCL", "CRM",
  "JPM", "BAC", "GS", "V", "MA", "UNH", "JNJ", "LLY", "XOM", "CVX",
  "WMT", "COST", "HD", "KO",
];

export async function screenStocks(criteria: {
  symbols?: string[];
  sector?: string;
  minMarketCap?: number;
  maxMarketCap?: number;
  minPe?: number;
  maxPe?: number;
  minMargin?: number;
}): Promise<ScreenRow[]> {
  const universe = criteria.symbols?.length ? criteria.symbols : SCREEN_UNIVERSE;
  const snapshots = await Promise.all(
    universe.map(async (symbol): Promise<ScreenRow | null> => {
      try {
        const [company, quote] = await Promise.all([getCompanySnapshot(symbol), getQuote(symbol)]);
        return {
          symbol: company.ticker,
          name: company.name,
          sector: company.sector,
          industry: company.industry,
          marketCap: company.marketCap * 1_000_000,
          price: quote.current,
          changePercent: quote.changePercent,
          peRatio: company.peRatio,
          evEbitda: company.evToEbitda,
          ebitdaMargin: company.ebitdaMargin,
          revenue: company.revenue * 1_000_000,
          source: company.source,
        };
      } catch {
        return null;
      }
    })
  );

  return snapshots
    .filter((row): row is ScreenRow => row !== null && row.marketCap > 0)
    .filter((row) => {
      if (criteria.sector && criteria.sector !== "All" && !matchesSector(row, criteria.sector)) return false;
      if (criteria.minMarketCap && row.marketCap < criteria.minMarketCap) return false;
      if (criteria.maxMarketCap && row.marketCap > criteria.maxMarketCap) return false;
      if (criteria.minPe && row.peRatio < criteria.minPe) return false;
      if (criteria.maxPe && row.peRatio > criteria.maxPe) return false;
      if (criteria.minMargin && row.ebitdaMargin < criteria.minMargin) return false;
      return true;
    })
    .sort((a, b) => b.marketCap - a.marketCap);
}

// Finnhub reports granular industries ("Semiconductors", "Software"); map the
// broad sector buttons in the UI to the keywords that actually appear.
const SECTOR_KEYWORDS: Record<string, string[]> = {
  technology: ["technolog", "semiconductor", "software", "hardware", "electronic", "internet"],
  financial: ["financ", "bank", "insurance", "capital markets", "credit"],
  healthcare: ["health", "pharma", "biotech", "medical", "life science", "drug"],
  energy: ["energy", "oil", "gas", "petroleum", "renewable"],
  consumer: ["consumer", "retail", "food", "beverage", "apparel", "restaurant", "auto"],
  industrial: ["industrial", "machinery", "aerospace", "defense", "transport", "logistics", "construction"],
  communication: ["communication", "media", "telecom", "entertainment", "advertis"],
};

function matchesSector(row: ScreenRow, sector: string): boolean {
  const haystack = `${row.sector} ${row.industry}`.toLowerCase();
  const keywords = SECTOR_KEYWORDS[sector.toLowerCase()];
  if (!keywords) return haystack.includes(sector.toLowerCase());
  return keywords.some((kw) => haystack.includes(kw));
}

export async function getNews(symbol: string): Promise<NewsItem[]> {
  if (!process.env.FINNHUB_API_KEY) return [];
  try {
    const news = await finnhub.getCompanyNews(symbol, 30);
    return news.slice(0, 10).map((item) => ({
      headline: item.headline,
      source: item.source,
      url: item.url,
      datetime: item.datetime,
      summary: item.summary,
    }));
  } catch {
    return [];
  }
}

export async function getCompanyIntelligence(symbol: string, { includeAi = false }: { includeAi?: boolean } = {}) {
  const [company, quote, news] = await Promise.all([
    getCompanySnapshot(symbol),
    getQuote(symbol),
    getNews(symbol),
  ]);

  return {
    profile: {
      name: company.name,
      ticker: company.ticker,
      sector: company.sector,
      marketCap: company.marketCap * 1_000_000,
      logo: company.logo,
      weburl: company.weburl,
    },
    quote,
    financials: {
      latest: {
        revenue: company.revenue * 1_000_000,
        ebitda: company.ebitda * 1_000_000,
        netIncome: company.netIncome * 1_000_000,
        ebitdaMargin: company.ebitdaMargin / 100,
        netMargin: company.revenue > 0 ? company.netIncome / company.revenue : 0,
      },
      historical: [],
    },
    valuation: {
      peRatio: company.peRatio,
      priceToBook: 0,
      evToEbitda: company.evToEbitda,
      evToSales: company.evToRevenue,
    },
    performance: {
      roe: company.roe,
      roa: company.roa,
      debtToEquity: company.debtToEquity,
      currentRatio: company.currentRatio,
    },
    peers: company.recommendedPeers,
    news,
    aiInsights: includeAi ? await generateAiInsights(company) : null,
    aiEnabled: Boolean(getAiConfig()),
    aiModel: getAiConfig()?.label ?? null,
    source: company.source,
  };
}

export async function generateAiInsights(company: CompanySnapshot) {
  // No AI provider configured — null lets the UI show an honest
  // "AI insights unavailable" state rather than a canned paragraph.
  if (!getAiConfig()) return null;
  const b = (v: number) => (v ? `$${(v / 1000).toFixed(1)}B` : "n/a");
  try {
    const { text } = await chat({
      temperature: 0.4,
      maxTokens: 700,
      messages: [
        {
          role: "system",
          content: "You are an equity research analyst. Use only the figures provided; do not invent numbers. Be concise.",
        },
        {
          role: "user",
          content:
            `${company.name} (${company.ticker}), ${company.industry}. Market cap ${b(company.marketCap)}, EV ${b(company.enterpriseValue)}, ` +
            `TTM revenue ${b(company.revenue)}, EBITDA ${b(company.ebitda)}, revenue growth ${company.growth ? company.growth.toFixed(1) + "%" : "n/a"}, ` +
            `EV/EBITDA ${company.evToEbitda ? company.evToEbitda.toFixed(1) + "x" : "n/a"}, P/E ${company.peRatio ? company.peRatio.toFixed(1) + "x" : "n/a"}.\n\n` +
            "Write: Investment highlights (3 bullets), Key risks (3 bullets), Competitive positioning (2 sentences).",
        },
      ],
    });
    return text || null;
  } catch {
    return null;
  }
}

export async function getValuationSeed(symbol: string) {
  const [company, quote] = await Promise.all([getCompanySnapshot(symbol), getQuote(symbol).catch(() => null)]);
  // Net debt implied by reported EV vs market cap (negative = net cash).
  const netDebt = company.enterpriseValue > 0 ? company.enterpriseValue - company.marketCap : 0;
  return {
    ticker: company.ticker,
    name: company.name,
    price: quote?.current || 0,
    revenue: company.revenue * 1_000_000,
    ebitda: company.ebitda * 1_000_000,
    netDebt: netDebt * 1_000_000,
    sharesOutstanding: company.sharesOutstanding * 1_000_000,
    suggestedEvEbitda: company.evToEbitda || 0,
    suggestedEvRevenue: company.evToRevenue || 0,
    source: company.source,
  };
}

export async function getComps(symbol: string, peerSymbols?: string[]) {
  const target = await getCompanySnapshot(symbol);
  const peers = await Promise.all(
    (peerSymbols?.length ? peerSymbols : target.recommendedPeers).map((s) => getCompanySnapshot(s).catch(() => null))
  );
  const validPeers = peers.filter((p): p is CompanySnapshot => p !== null && p.revenue > 0 && p.enterpriseValue > 0);
  const multiplesTable = validPeers.map((peer) => ({
    symbol: peer.ticker,
    name: peer.name,
    evRevenue: Number(peer.evToRevenue.toFixed(2)),
    evEbitda: Number(peer.evToEbitda.toFixed(2)),
    peRatio: Number(peer.peRatio.toFixed(2)),
    ebitdaMargin: Number(peer.ebitdaMargin.toFixed(1)),
  }));

  return {
    target: {
      symbol: target.ticker,
      name: target.name,
      revenue: target.revenue * 1_000_000,
      ebitda: target.ebitda * 1_000_000,
      marketCap: target.marketCap * 1_000_000,
      enterpriseValue: target.enterpriseValue * 1_000_000,
      evRevenue: target.evToRevenue,
      evEbitda: target.evToEbitda,
      peRatio: target.peRatio,
      ebitdaMargin: target.ebitdaMargin,
    },
    peers: validPeers.map((peer) => ({
      symbol: peer.ticker,
      name: peer.name,
      revenue: peer.revenue * 1_000_000,
      ebitda: peer.ebitda * 1_000_000,
      marketCap: peer.marketCap * 1_000_000,
      enterpriseValue: peer.enterpriseValue * 1_000_000,
      evRevenue: peer.evToRevenue,
      evEbitda: peer.evToEbitda,
      peRatio: peer.peRatio,
      ebitdaMargin: peer.ebitdaMargin,
    })),
    multiplesTable,
    summary: summarizeMultiples(multiplesTable),
  };
}

function summarizeMultiples(rows: any[]) {
  return {
    medianEvRevenue: median(rows.map((row) => row.evRevenue)),
    medianEvEbitda: median(rows.map((row) => row.evEbitda)),
    medianPE: median(rows.map((row) => row.peRatio)),
    medianEbitdaMargin: median(rows.map((row) => row.ebitdaMargin)),
  };
}

function median(values: number[]) {
  const clean = values.filter((value) => Number.isFinite(value) && value > 0).sort((a, b) => a - b);
  if (!clean.length) return 0;
  const mid = Math.floor(clean.length / 2);
  return Number((clean.length % 2 ? clean[mid] : (clean[mid - 1] + clean[mid]) / 2).toFixed(2));
}
