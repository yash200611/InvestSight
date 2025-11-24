// Financial Modeling Prep (FMP) Service Layer
// Handles all FMP API calls for detailed financial data

const FMP_KEY = process.env.FMP_API_KEY;
const BASE_URL = 'https://financialmodelingprep.com/api/v3';

export interface FMPIncomeStatement {
  date: string;
  symbol: string;
  revenue: number;
  costOfRevenue: number;
  grossProfit: number;
  grossProfitRatio: number;
  operatingExpenses: number;
  operatingIncome: number;
  operatingIncomeRatio: number;
  ebitda: number;
  ebitdaratio: number;
  netIncome: number;
  netIncomeRatio: number;
  eps: number;
  epsdiluted: number;
}

export interface FMPBalanceSheet {
  date: string;
  symbol: string;
  totalAssets: number;
  totalLiabilities: number;
  totalStockholdersEquity: number;
  totalDebt: number;
  netDebt: number;
  cashAndCashEquivalents: number;
}

export interface FMPKeyMetrics {
  symbol: string;
  date: string;
  revenuePerShare: number;
  netIncomePerShare: number;
  operatingCashFlowPerShare: number;
  freeCashFlowPerShare: number;
  cashPerShare: number;
  bookValuePerShare: number;
  tangibleBookValuePerShare: number;
  shareholdersEquityPerShare: number;
  interestDebtPerShare: number;
  marketCap: number;
  enterpriseValue: number;
  peRatio: number;
  priceToSalesRatio: number;
  pocfratio: number;
  pfcfRatio: number;
  pbRatio: number;
  ptbRatio: number;
  evToSales: number;
  enterpriseValueOverEBITDA: number;
  evToOperatingCashFlow: number;
  evToFreeCashFlow: number;
  earningsYield: number;
  freeCashFlowYield: number;
  debtToEquity: number;
  debtToAssets: number;
  netDebtToEBITDA: number;
  currentRatio: number;
  interestCoverage: number;
  incomeQuality: number;
  dividendYield: number;
  payoutRatio: number;
  salesGeneralAndAdministrativeToRevenue: number;
  researchAndDevelopementToRevenue: number;
  intangiblesToTotalAssets: number;
  capexToOperatingCashFlow: number;
  capexToRevenue: number;
  capexToDepreciation: number;
  stockBasedCompensationToRevenue: number;
  grahamNumber: number;
  roic: number;
  returnOnTangibleAssets: number;
  grahamNetNet: number;
  workingCapital: number;
  tangibleAssetValue: number;
  netCurrentAssetValue: number;
  investedCapital: number;
  averageReceivables: number;
  averagePayables: number;
  averageInventory: number;
  daysSalesOutstanding: number;
  daysPayablesOutstanding: number;
  daysOfInventoryOnHand: number;
  receivablesTurnover: number;
  payablesTurnover: number;
  inventoryTurnover: number;
  roe: number;
  capexPerShare: number;
}

export interface FMPRatios {
  symbol: string;
  date: string;
  currentRatio: number;
  quickRatio: number;
  cashRatio: number;
  daysOfSalesOutstanding: number;
  daysOfInventoryOutstanding: number;
  operatingCycle: number;
  daysOfPayablesOutstanding: number;
  cashConversionCycle: number;
  grossProfitMargin: number;
  operatingProfitMargin: number;
  pretaxProfitMargin: number;
  netProfitMargin: number;
  effectiveTaxRate: number;
  returnOnAssets: number;
  returnOnEquity: number;
  returnOnCapitalEmployed: number;
  netIncomePerEBT: number;
  ebtPerEbit: number;
  ebitPerRevenue: number;
  debtRatio: number;
  debtEquityRatio: number;
  longTermDebtToCapitalization: number;
  totalDebtToCapitalization: number;
  interestCoverage: number;
  cashFlowToDebtRatio: number;
  companyEquityMultiplier: number;
  receivablesTurnover: number;
  payablesTurnover: number;
  inventoryTurnover: number;
  fixedAssetTurnover: number;
  assetTurnover: number;
  operatingCashFlowPerShare: number;
  freeCashFlowPerShare: number;
  cashPerShare: number;
  payoutRatio: number;
  operatingCashFlowSalesRatio: number;
  freeCashFlowOperatingCashFlowRatio: number;
  cashFlowCoverageRatios: number;
  shortTermCoverageRatios: number;
  capitalExpenditureCoverageRatio: number;
  dividendPaidAndCapexCoverageRatio: number;
  dividendPayoutRatio: number;
  priceBookValueRatio: number;
  priceToBookRatio: number;
  priceToSalesRatio: number;
  priceEarningsRatio: number;
  priceToFreeCashFlowsRatio: number;
  priceToOperatingCashFlowsRatio: number;
  priceCashFlowRatio: number;
  priceEarningsToGrowthRatio: number;
  priceSalesRatio: number;
  dividendYield: number;
  enterpriseValueMultiple: number;
  priceFairValue: number;
}

/**
 * Get income statements (5 years)
 */
export async function getIncomeStatements(symbol: string, limit: number = 5): Promise<FMPIncomeStatement[]> {
  const response = await fetch(
    `${BASE_URL}/income-statement/${symbol}?limit=${limit}&apikey=${FMP_KEY}`
  );
  
  if (!response.ok) {
    throw new Error('FMP income statement fetch failed');
  }
  
  return response.json();
}

/**
 * Get balance sheets (5 years)
 */
export async function getBalanceSheets(symbol: string, limit: number = 5): Promise<FMPBalanceSheet[]> {
  const response = await fetch(
    `${BASE_URL}/balance-sheet-statement/${symbol}?limit=${limit}&apikey=${FMP_KEY}`
  );
  
  if (!response.ok) {
    throw new Error('FMP balance sheet fetch failed');
  }
  
  return response.json();
}

/**
 * Get key metrics
 */
export async function getKeyMetrics(symbol: string, limit: number = 5): Promise<FMPKeyMetrics[]> {
  const response = await fetch(
    `${BASE_URL}/key-metrics/${symbol}?limit=${limit}&apikey=${FMP_KEY}`
  );
  
  if (!response.ok) {
    throw new Error('FMP key metrics fetch failed');
  }
  
  return response.json();
}

/**
 * Get financial ratios
 */
export async function getRatios(symbol: string, limit: number = 5): Promise<FMPRatios[]> {
  const response = await fetch(
    `${BASE_URL}/ratios/${symbol}?limit=${limit}&apikey=${FMP_KEY}`
  );
  
  if (!response.ok) {
    throw new Error('FMP ratios fetch failed');
  }
  
  return response.json();
}

/**
 * Get enterprise values
 */
export async function getEnterpriseValues(symbol: string, limit: number = 5): Promise<any[]> {
  const response = await fetch(
    `${BASE_URL}/enterprise-values/${symbol}?limit=${limit}&apikey=${FMP_KEY}`
  );
  
  if (!response.ok) {
    throw new Error('FMP enterprise values fetch failed');
  }
  
  return response.json();
}

/**
 * Get historical daily prices
 */
export async function getHistoricalPrices(symbol: string, days: number = 365): Promise<any[]> {
  const response = await fetch(
    `${BASE_URL}/historical-chart/1day/${symbol}?apikey=${FMP_KEY}`
  );
  
  if (!response.ok) {
    throw new Error('FMP historical prices fetch failed');
  }
  
  const data = await response.json();
  return data.slice(0, days);
}
