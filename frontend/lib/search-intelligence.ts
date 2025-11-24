/**
 * Search Intelligence Layer
 * Provides semantic search, industry mapping, and query understanding
 */

export interface SearchResult {
  symbol: string;
  name: string;
  sector?: string;
  industry?: string;
  exchange?: string;
  exchangeShortName?: string;
  marketCap?: number;
  description?: string;
  relevanceScore?: number;
}

// Industry keyword mappings for semantic search
export const INDUSTRY_KEYWORDS: Record<string, string[]> = {
  // Technology
  'semiconductors': ['NVDA', 'AMD', 'INTC', 'TSM', 'QCOM', 'AVGO', 'TXN', 'ASML'],
  'chips': ['NVDA', 'AMD', 'INTC', 'TSM', 'QCOM', 'AVGO', 'MU'],
  'ai': ['NVDA', 'MSFT', 'GOOGL', 'META', 'AMZN', 'ORCL', 'CRM'],
  'cloud': ['MSFT', 'AMZN', 'GOOGL', 'ORCL', 'IBM', 'SNOW', 'NET'],
  'software': ['MSFT', 'ORCL', 'ADBE', 'CRM', 'INTU', 'NOW', 'WDAY'],
  'cybersecurity': ['CRWD', 'PANW', 'ZS', 'FTNT', 'S', 'OKTA'],
  
  // Automotive
  'cars': ['TSLA', 'F', 'GM', 'TM', 'STLA', 'RIVN', 'LCID'],
  'electric vehicles': ['TSLA', 'RIVN', 'LCID', 'NIO', 'XPEV', 'LI'],
  'ev': ['TSLA', 'RIVN', 'LCID', 'NIO', 'F', 'GM'],
  'tesla': ['TSLA'],
  
  // Finance
  'banks': ['JPM', 'BAC', 'WFC', 'C', 'GS', 'MS', 'USB'],
  'banking': ['JPM', 'BAC', 'WFC', 'C', 'GS', 'MS'],
  'insurance': ['BRK.B', 'UNH', 'PGR', 'MET', 'ALL', 'TRV', 'AIG'],
  'investment banking': ['GS', 'MS', 'JPM', 'BAC', 'C'],
  'goldman sachs': ['GS'],
  'morgan stanley': ['MS'],
  'jp morgan': ['JPM'],
  
  // Consumer
  'retail': ['AMZN', 'WMT', 'TGT', 'COST', 'HD', 'LOW'],
  'ecommerce': ['AMZN', 'SHOP', 'EBAY', 'ETSY', 'MELI'],
  'restaurants': ['MCD', 'SBUX', 'YUM', 'CMG', 'QSR', 'DPZ'],
  'apparel': ['NKE', 'LULU', 'ADDYY', 'TJX', 'GPS'],
  
  // Tech Giants
  'apple': ['AAPL'],
  'microsoft': ['MSFT'],
  'google': ['GOOGL', 'GOOG'],
  'amazon': ['AMZN'],
  'meta': ['META'],
  'facebook': ['META'],
  'netflix': ['NFLX'],
  'nvidia': ['NVDA'],
  
  // Healthcare
  'pharma': ['JNJ', 'PFE', 'MRK', 'ABBV', 'LLY', 'BMY', 'AMGN'],
  'biotech': ['GILD', 'AMGN', 'REGN', 'VRTX', 'BIIB', 'ILMN'],
  'healthcare': ['UNH', 'JNJ', 'PFE', 'ABT', 'TMO', 'DHR'],
  
  // Energy
  'oil': ['XOM', 'CVX', 'COP', 'SLB', 'EOG', 'MPC'],
  'energy': ['XOM', 'CVX', 'COP', 'NEE', 'DUK', 'SO'],
  'renewable': ['NEE', 'ENPH', 'SEDG', 'FSLR', 'PLUG'],
  
  // Telecom
  'telecom': ['T', 'VZ', 'TMUS', 'CMCSA', 'CHTR'],
  'wireless': ['T', 'VZ', 'TMUS'],
  '5g': ['QCOM', 'AAPL', 'TMUS', 'VZ', 'NOK'],
  
  // Industrial
  'aerospace': ['BA', 'LMT', 'RTX', 'GD', 'NOC', 'GE'],
  'defense': ['LMT', 'RTX', 'NOC', 'BA', 'GD', 'HII'],
  'manufacturing': ['GE', 'CAT', 'DE', 'HON', 'MMM', 'EMR'],
  
  // Real Estate
  'real estate': ['AMT', 'PLD', 'CCI', 'EQIX', 'PSA', 'SPG'],
  'reits': ['AMT', 'PLD', 'CCI', 'EQIX', 'PSA', 'O'],
};

// Sector to industry mapping
export const SECTOR_INDUSTRIES: Record<string, string[]> = {
  'Technology': ['Software', 'Hardware', 'Semiconductors', 'IT Services', 'Cloud Computing'],
  'Financial Services': ['Banks', 'Insurance', 'Investment Banking', 'Asset Management'],
  'Healthcare': ['Pharmaceuticals', 'Biotechnology', 'Medical Devices', 'Health Insurance'],
  'Consumer Cyclical': ['Auto Manufacturers', 'Retail', 'Apparel', 'Restaurants'],
  'Consumer Defensive': ['Food & Beverage', 'Household Products', 'Retail - Defensive'],
  'Energy': ['Oil & Gas', 'Renewable Energy', 'Utilities'],
  'Industrials': ['Aerospace & Defense', 'Manufacturing', 'Transportation'],
  'Communication Services': ['Telecom', 'Media', 'Entertainment'],
  'Real Estate': ['REITs', 'Real Estate Services'],
  'Utilities': ['Electric', 'Gas', 'Water'],
  'Basic Materials': ['Chemicals', 'Metals & Mining', 'Paper & Forest Products'],
};

/**
 * Detect query type and intent
 */
export function detectQueryType(query: string): {
  type: 'ticker' | 'company' | 'industry' | 'keyword';
  confidence: number;
} {
  const q = query.trim().toUpperCase();
  
  // Ticker detection (2-5 chars, all caps after normalization)
  if (q.length >= 2 && q.length <= 5 && /^[A-Z]+$/.test(q)) {
    return { type: 'ticker', confidence: 0.9 };
  }
  
  // Check if it matches industry keywords
  const lowerQuery = query.toLowerCase().trim();
  if (INDUSTRY_KEYWORDS[lowerQuery]) {
    return { type: 'industry', confidence: 0.95 };
  }
  
  // Check for partial industry matches
  for (const keyword of Object.keys(INDUSTRY_KEYWORDS)) {
    if (keyword.includes(lowerQuery) || lowerQuery.includes(keyword)) {
      return { type: 'industry', confidence: 0.7 };
    }
  }
  
  // Multi-word queries are likely industry/sector searches
  if (query.includes(' ')) {
    return { type: 'keyword', confidence: 0.6 };
  }
  
  // Default to company name search
  return { type: 'company', confidence: 0.5 };
}

/**
 * Get ticker suggestions based on industry keywords
 */
export function getIndustrySuggestions(query: string): string[] {
  const lowerQuery = query.toLowerCase().trim();
  
  // Exact match
  if (INDUSTRY_KEYWORDS[lowerQuery]) {
    return INDUSTRY_KEYWORDS[lowerQuery];
  }
  
  // Partial match
  const suggestions: string[] = [];
  for (const [keyword, tickers] of Object.entries(INDUSTRY_KEYWORDS)) {
    if (keyword.includes(lowerQuery) || lowerQuery.includes(keyword)) {
      suggestions.push(...tickers);
    }
  }
  
  // Remove duplicates and limit
  return [...new Set(suggestions)].slice(0, 10);
}

/**
 * Format market cap for display
 */
export function formatMarketCap(marketCap?: number): string {
  if (!marketCap) return 'N/A';
  
  if (marketCap >= 1_000_000_000_000) {
    return `$${(marketCap / 1_000_000_000_000).toFixed(2)}T`;
  } else if (marketCap >= 1_000_000_000) {
    return `$${(marketCap / 1_000_000_000).toFixed(1)}B`;
  } else if (marketCap >= 1_000_000) {
    return `$${(marketCap / 1_000_000).toFixed(1)}M`;
  }
  
  return `$${marketCap.toLocaleString()}`;
}

/**
 * Calculate relevance score based on query and result
 */
export function calculateRelevance(query: string, result: SearchResult): number {
  const q = query.toLowerCase();
  let score = 0;
  
  // Exact symbol match
  if (result.symbol.toLowerCase() === q) {
    score += 100;
  } else if (result.symbol.toLowerCase().startsWith(q)) {
    score += 50;
  }
  
  // Company name match
  if (result.name.toLowerCase().includes(q)) {
    score += 30;
  }
  
  // Industry/sector match
  if (result.industry?.toLowerCase().includes(q)) {
    score += 20;
  }
  if (result.sector?.toLowerCase().includes(q)) {
    score += 15;
  }
  
  // Prefer US exchanges
  if (result.exchangeShortName === 'NASDAQ' || result.exchangeShortName === 'NYSE') {
    score += 10;
  }
  
  return score;
}

/**
 * Sort and filter search results by relevance
 */
export function rankSearchResults(query: string, results: SearchResult[]): SearchResult[] {
  // Calculate relevance scores
  const scored = results.map(result => ({
    ...result,
    relevanceScore: calculateRelevance(query, result),
  }));
  
  // Sort by relevance (descending)
  scored.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));
  
  // Filter out low-relevance results
  return scored.filter(r => (r.relevanceScore || 0) > 5);
}
