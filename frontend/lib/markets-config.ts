// Symbol groups for the live markets terminal.
// Finnhub's free tier prices US-listed stocks/ETFs and crypto pairs, but NOT
// raw indices, FX rates, or historical candles. We therefore track liquid ETF
// proxies (clearly labelled) so every number on screen is a real, live quote.

export interface MarketSymbol {
  symbol: string; // symbol sent to the quote API
  name: string; // display label
  detail: string; // sub-label (what it proxies / region)
}

export interface MarketGroup {
  key: string;
  title: string;
  note: string;
  symbols: MarketSymbol[];
}

export const MARKET_GROUPS: MarketGroup[] = [
  {
    key: "equities",
    title: "Equity Indices",
    note: "Tracked via liquid index ETFs (live quotes).",
    symbols: [
      { symbol: "SPY", name: "S&P 500", detail: "US large-cap · SPY" },
      { symbol: "QQQ", name: "Nasdaq 100", detail: "US growth · QQQ" },
      { symbol: "DIA", name: "Dow Jones", detail: "US blue-chip · DIA" },
      { symbol: "IWM", name: "Russell 2000", detail: "US small-cap · IWM" },
      { symbol: "EWU", name: "FTSE / UK", detail: "United Kingdom · EWU" },
      { symbol: "EWG", name: "DAX / Germany", detail: "Germany · EWG" },
      { symbol: "EWJ", name: "Nikkei / Japan", detail: "Japan · EWJ" },
      { symbol: "MCHI", name: "China", detail: "China large-cap · MCHI" },
      { symbol: "INDA", name: "India", detail: "India · INDA" },
      { symbol: "EWH", name: "Hang Seng / HK", detail: "Hong Kong · EWH" },
    ],
  },
  {
    key: "fixedIncome",
    title: "Fixed Income & Credit",
    note: "Treasury, IG and HY exposure via bond ETFs.",
    symbols: [
      { symbol: "SHY", name: "1-3Y Treasury", detail: "Short rates · SHY" },
      { symbol: "IEF", name: "7-10Y Treasury", detail: "Belly · IEF" },
      { symbol: "TLT", name: "20Y+ Treasury", detail: "Long duration · TLT" },
      { symbol: "LQD", name: "IG Corporate", detail: "Investment grade · LQD" },
      { symbol: "HYG", name: "High Yield", detail: "HY credit · HYG" },
      { symbol: "TIP", name: "TIPS", detail: "Inflation-linked · TIP" },
    ],
  },
  {
    key: "commodities",
    title: "Commodities",
    note: "Spot exposure via commodity ETFs.",
    symbols: [
      { symbol: "GLD", name: "Gold", detail: "GLD" },
      { symbol: "SLV", name: "Silver", detail: "SLV" },
      { symbol: "USO", name: "WTI Crude", detail: "USO" },
      { symbol: "BNO", name: "Brent Crude", detail: "BNO" },
      { symbol: "UNG", name: "Natural Gas", detail: "UNG" },
      { symbol: "CPER", name: "Copper", detail: "CPER" },
    ],
  },
  {
    key: "fx",
    title: "Foreign Exchange",
    note: "FX exposure via currency ETFs (live proxies).",
    symbols: [
      { symbol: "UUP", name: "US Dollar Index", detail: "USD strength · UUP" },
      { symbol: "FXE", name: "Euro", detail: "EUR/USD · FXE" },
      { symbol: "FXB", name: "British Pound", detail: "GBP/USD · FXB" },
      { symbol: "FXY", name: "Japanese Yen", detail: "JPY/USD · FXY" },
      { symbol: "FXF", name: "Swiss Franc", detail: "CHF/USD · FXF" },
      { symbol: "CYB", name: "Chinese Yuan", detail: "CNY/USD · CYB" },
    ],
  },
  {
    key: "crypto",
    title: "Cryptocurrencies",
    note: "Live spot prices from Binance.",
    symbols: [
      { symbol: "BINANCE:BTCUSDT", name: "Bitcoin", detail: "BTC/USDT" },
      { symbol: "BINANCE:ETHUSDT", name: "Ethereum", detail: "ETH/USDT" },
      { symbol: "BINANCE:SOLUSDT", name: "Solana", detail: "SOL/USDT" },
      { symbol: "BINANCE:BNBUSDT", name: "BNB", detail: "BNB/USDT" },
      { symbol: "BINANCE:XRPUSDT", name: "XRP", detail: "XRP/USDT" },
      { symbol: "BINANCE:ADAUSDT", name: "Cardano", detail: "ADA/USDT" },
    ],
  },
];

// Compact set used on the Command Center dashboard header.
export const DASHBOARD_INDICES: MarketSymbol[] = [
  { symbol: "SPY", name: "S&P 500", detail: "SPY" },
  { symbol: "QQQ", name: "Nasdaq 100", detail: "QQQ" },
  { symbol: "DIA", name: "Dow Jones", detail: "DIA" },
  { symbol: "IWM", name: "Russell 2000", detail: "IWM" },
  { symbol: "INDA", name: "India", detail: "INDA" },
  { symbol: "BINANCE:BTCUSDT", name: "Bitcoin", detail: "BTC" },
];

// Public-company proxies for the Investment Banking desk: liquid bulge-bracket
// names whose moves are read as deal-flow / capital-markets signals.
export const BANKING_PROXIES: MarketSymbol[] = [
  { symbol: "GS", name: "Goldman Sachs", detail: "Advisory · GS" },
  { symbol: "MS", name: "Morgan Stanley", detail: "Advisory · MS" },
  { symbol: "JPM", name: "JPMorgan", detail: "Universal · JPM" },
  { symbol: "BAC", name: "Bank of America", detail: "Universal · BAC" },
  { symbol: "C", name: "Citigroup", detail: "Universal · C" },
  { symbol: "EVR", name: "Evercore", detail: "M&A boutique · EVR" },
  { symbol: "LAZ", name: "Lazard", detail: "M&A boutique · LAZ" },
  { symbol: "PJT", name: "PJT Partners", detail: "Restructuring · PJT" },
  { symbol: "MC", name: "Moelis", detail: "M&A boutique · MC" },
  { symbol: "HLI", name: "Houlihan Lokey", detail: "Mid-market · HLI" },
];

// Listed alternative-asset managers / BDCs as live proxies for private markets.
export const PRIVATE_MARKET_PROXIES: MarketSymbol[] = [
  { symbol: "BX", name: "Blackstone", detail: "PE / alts · BX" },
  { symbol: "KKR", name: "KKR", detail: "PE / alts · KKR" },
  { symbol: "APO", name: "Apollo", detail: "PE / credit · APO" },
  { symbol: "ARES", name: "Ares Management", detail: "Private credit · ARES" },
  { symbol: "CG", name: "Carlyle", detail: "PE · CG" },
  { symbol: "OWL", name: "Blue Owl", detail: "Private credit · OWL" },
  { symbol: "ARCC", name: "Ares Capital", detail: "BDC · ARCC" },
  { symbol: "OBDC", name: "Blue Owl Capital", detail: "BDC · OBDC" },
  { symbol: "HTGC", name: "Hercules Capital", detail: "Venture debt · HTGC" },
  { symbol: "MAIN", name: "Main Street", detail: "BDC · MAIN" },
];
