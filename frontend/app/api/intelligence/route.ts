import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import * as finnhub from '@/lib/services/finnhub';
import * as fmp from '@/lib/services/fmp';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * MODULE E: Intelligence - Company Strategic Snapshot
 * GET /api/intelligence?symbol=AAPL
 * Returns comprehensive company intelligence with AI insights
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const symbol = searchParams.get('symbol');

    if (!symbol) {
      return NextResponse.json({ error: 'Symbol required' }, { status: 400 });
    }

    // Step 1: Fetch all data in parallel
    const [profile, quote, peers, news, incomeStatements, keyMetrics, ratios] = await Promise.all([
      finnhub.getProfile(symbol),
      finnhub.getQuote(symbol),
      finnhub.getPeers(symbol),
      finnhub.getCompanyNews(symbol, 30),
      fmp.getIncomeStatements(symbol, 5),
      fmp.getKeyMetrics(symbol, 5),
      fmp.getRatios(symbol, 5),
    ]);

    // Step 2: Build chart data (5-year trends)
    const chartData = incomeStatements.map(stmt => ({
      date: stmt.date,
      revenue: stmt.revenue / 1_000_000_000, // Convert to billions
      ebitda: stmt.ebitda / 1_000_000_000,
      netIncome: stmt.netIncome / 1_000_000_000,
    }));

    // Step 3: Generate AI insights
    const latestIncome = incomeStatements[0] || {};
    const latestMetrics = keyMetrics[0] || {};
    const latestRatios = ratios[0] || {};

    const aiPrompt = `You are an investment banking analyst providing strategic insights.

Company: ${profile.name} (${symbol})
Sector: ${profile.finnhubIndustry || 'N/A'}
Current Price: $${quote.c}
Market Cap: $${((latestMetrics.marketCap || 0) / 1_000_000_000).toFixed(1)}B

Financial Performance (Latest):
- Revenue: $${((latestIncome.revenue || 0) / 1_000_000_000).toFixed(1)}B
- EBITDA: $${((latestIncome.ebitda || 0) / 1_000_000_000).toFixed(1)}B
- Net Income: $${((latestIncome.netIncome || 0) / 1_000_000_000).toFixed(1)}B
- EBITDA Margin: ${((latestIncome.ebitdaratio || 0) * 100).toFixed(1)}%

Valuation Metrics:
- P/E Ratio: ${(latestMetrics.peRatio || 0).toFixed(1)}x
- EV/EBITDA: ${(latestMetrics.enterpriseValueOverEBITDA || 0).toFixed(1)}x
- ROE: ${((latestRatios.returnOnEquity || 0) * 100).toFixed(1)}%

Provide a concise strategic analysis with:

1. **Investment Highlights** (3-4 key strengths)
2. **Key Risks** (3-4 main concerns)
3. **Market Opportunities** (2-3 growth opportunities)
4. **Competitive Positioning** (market position assessment)

Keep each section to 2-3 sentences. Be specific and actionable.`;

    let aiInsights;
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: aiPrompt }],
        temperature: 0.7,
        max_tokens: 1000,
      });

      aiInsights = completion.choices[0].message.content || 'AI insights unavailable';
    } catch (aiError) {
      console.error('OpenAI error:', aiError);
      aiInsights = 'AI insights currently unavailable. Please try again later.';
    }

    // Step 4: Build response
    const response = {
      profile: {
        name: profile.name,
        ticker: symbol,
        sector: profile.finnhubIndustry,
        marketCap: latestMetrics.marketCap || profile.marketCapitalization * 1_000_000,
        logo: profile.logo,
        weburl: profile.weburl,
      },
      quote: {
        current: quote.c,
        change: quote.d,
        changePercent: quote.dp,
        high: quote.h,
        low: quote.l,
        open: quote.o,
      },
      financials: {
        latest: {
          revenue: latestIncome.revenue,
          ebitda: latestIncome.ebitda,
          netIncome: latestIncome.netIncome,
          ebitdaMargin: latestIncome.ebitdaratio,
          netMargin: latestIncome.netIncomeRatio,
        },
        historical: chartData,
      },
      valuation: {
        peRatio: latestMetrics.peRatio,
        priceToBook: latestMetrics.pbRatio,
        evToEbitda: latestMetrics.enterpriseValueOverEBITDA,
        evToSales: latestMetrics.evToSales,
      },
      performance: {
        roe: latestRatios.returnOnEquity,
        roa: latestRatios.returnOnAssets,
        debtToEquity: latestRatios.debtEquityRatio,
        currentRatio: latestRatios.currentRatio,
      },
      peers: peers.slice(0, 5),
      news: news.slice(0, 10).map(item => ({
        headline: item.headline,
        source: item.source,
        url: item.url,
        datetime: item.datetime,
        summary: item.summary,
      })),
      aiInsights,
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Intelligence fetch error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch company intelligence' },
      { status: 500 }
    );
  }
}
