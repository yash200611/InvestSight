// Mock intelligence data for fallback when Finnhub or OpenAI keys are missing
export function getMockIntelligence(symbol: string) {
    const now = new Date();
    return {
        profile: {
            name: `Mock Company ${symbol}`,
            ticker: symbol,
            sector: 'Technology',
            marketCap: 5_000_000_000,
            logo: 'https://via.placeholder.com/64',
            weburl: 'https://example.com',
        },
        quote: {
            current: 100,
            change: 0,
            changePercent: 0,
            high: 105,
            low: 95,
            open: 100,
        },
        financials: {
            latest: {
                revenue: 2_000_000_000,
                ebitda: 500_000_000,
                netIncome: 300_000_000,
                ebitdaMargin: 0.25,
                netMargin: 0.15,
            },
            historical: [],
        },
        valuation: {
            peRatio: 15,
            priceToBook: 3,
            evToEbitda: 10,
            evToSales: 2,
        },
        performance: {
            roe: 0.12,
            roa: 0.08,
            debtToEquity: 0.5,
            currentRatio: 1.5,
        },
        peers: ['MOCK1', 'MOCK2', 'MOCK3'],
        news: [],
        aiInsights: `This is a placeholder strategic analysis for ${symbol}. No live data available.`,
        generatedAt: now.toISOString(),
    };
}
