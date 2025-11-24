// Temporary in-memory data to make the API usable before wiring real providers.

interface CompanySnapshot {
  ticker: string;
  name: string;
  exchange: string;
  sector?: string;
  industry?: string;
  type: 'Public' | 'Private'; // Added type
  market_cap?: number;
  ev?: number;
  metrics?: {
    revenue?: number;
    ebitda?: number;
    net_income?: number;
  };
}

const companies: CompanySnapshot[] = [
  {
    ticker: 'AAPL',
    name: 'Apple Inc',
    exchange: 'NASDAQ',
    sector: 'Technology',
    industry: 'Consumer Electronics',
    type: 'Public',
  },
  {
    ticker: 'MSFT',
    name: 'Microsoft Corp',
    exchange: 'NASDAQ',
    sector: 'Technology',
    industry: 'Software',
    type: 'Public',
  },
  {
    ticker: 'GOOGL',
    name: 'Alphabet Inc Class A',
    exchange: 'NASDAQ',
    sector: 'Communication Services',
    industry: 'Internet Content & Information',
    type: 'Public',
  },
  {
    ticker: 'OPENAI',
    name: 'OpenAI',
    exchange: 'Private',
    sector: 'Technology',
    industry: 'Artificial Intelligence',
    type: 'Private',
    metrics: {
      revenue: 2000000000, // Estimated
    }
  }
];

export async function searchCompanies(q: string) {
  const query = q.toLowerCase();
  return companies.filter(
    (c) => c.ticker.toLowerCase().includes(query) || c.name.toLowerCase().includes(query)
  );
}

export async function getCompanyByTicker(ticker: string) {
  const found = companies.find((c) => c.ticker.toUpperCase() === ticker.toUpperCase());
  if (!found) return null;

  return {
    ticker: found.ticker,
    name: found.name,
    type: found.type, // Added type
    sector: found.sector ?? null,
    industry: found.industry ?? null,
    market_cap: found.market_cap ?? null,
    ev: found.ev ?? null,
    metrics: found.metrics ?? {},
    growth: {},
    margins: {},
    balance_sheet: {},
    cash_flow: {},
    historical_prices: [],
  };
}
