import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import * as finnhub from '@/lib/services/finnhub';
import { getMockIntelligence } from '@/lib/mock/intelligence';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * MODULE E: Intelligence - Company Strategic Snapshot
 * GET /api/intelligence?symbol=AAPL
 * Returns comprehensive company intelligence with AI insights (Finnhub only)
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const symbol = searchParams.get('symbol');

    if (!symbol) {
      return NextResponse.json({ error: 'Symbol required' }, { status: 400 });
    }

    // If required API keys are missing, return mock data immediately
    if (!process.env.FINNHUB_API_KEY || !process.env.OPENAI_API_KEY) {
      console.warn('Missing Finnhub or OpenAI API key – returning mock intelligence');
      return NextResponse.json(getMockIntelligence(symbol));
    }

    // Fetch all data in parallel from Finnhub only
    const [profile, quote, peers, news, metrics] = await Promise.all([
      finnhub.getProfile(symbol),
      finnhub.getQuote(symbol),
      finnhub.getPeers(symbol),
      finnhub.getCompanyNews(symbol, 30),
      finnhub.getBasicFinancials(symbol),
    ]);

    // Calculate financials from metrics
    const marketCap = (profile.marketCapitalization || 0) * 1_000_000;
    const sharesOutstanding = (profile.shareOutstanding || 0) * 1_000_000;
    const ebitdaPerShare = metrics.metric?.ebitdPerShareTTM || 0;
    const epsAnnual = metrics.metric?.epsAnnual || 0;
    const ebitda = ebitdaPerShare * sharesOutstanding;
    const netIncome = epsAnnual * sharesOutstanding;
    const operatingMargin = metrics.metric?.operatingMarginTTM || 0.30;
    const netMargin = metrics.metric?.netProfitMarginTTM || 0.25;
    const revenue = operatingMargin > 0 ? ebitda / operatingMargin : marketCap * 0.3;

    // Generate AI insights
    const aiPrompt = `You are an investment banking analyst providing strategic insights.

Company: ${profile.name} (${symbol})
Sector: ${profile.finnhubIndustry || 'N/A'}
Current Price: $${quote.c}
Market Cap: $${(marketCap / 1_000_000_000).toFixed(1)}B

Financial Performance (Latest):
- Revenue: $${(revenue / 1_000_000_000).toFixed(1)}B
- EBITDA: $${(ebitda / 1_000_000_000).toFixed(1)}B
- Net Income: $${(netIncome / 1_000_000_000).toFixed(1)}B
- Operating Margin: ${(operatingMargin * 100).toFixed(1)}%

Valuation Metrics:
- P/E Ratio: ${(metrics.metric?.peTTM || 0).toFixed(1)}x
- EV/EBITDA: ${(metrics.metric?.evEbitdaTTM || 0).toFixed(1)}x
- ROE: ${((metrics.metric?.returnOnEquityTTM || 0) * 100).toFixed(1)}%

Provide a concise strategic analysis with:
1. **Investment Highlights** (3-4 key strengths)
2. **Key Risks** (3-4 main concerns)
3. **Market Opportunities** (2-3 growth opportunities)
4. **Competitive Positioning** (market position assessment)

Keep each section to 2-3 sentences. Be specific and actionable.`;

    let aiInsights: string;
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

    // Build response
    const response = {
      profile: {
        name: profile.name,
        ticker: symbol,
        sector: profile.finnhubIndustry,
        marketCap: marketCap,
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
          revenue: revenue,
          ebitda: ebitda,
          netIncome: netIncome,
          ebitdaMargin: operatingMargin,
          netMargin: netMargin,
        },
        historical: [], // Historical data not available in free Finnhub
      },
      valuation: {
        peRatio: metrics.metric?.peTTM || 0,
        priceToBook: metrics.metric?.pbAnnual || 0,
        evToEbitda: metrics.metric?.evEbitdaTTM || 0,
        evToSales: metrics.metric?.evRevenueTTM || 0,
      },
      performance: {
        roe: metrics.metric?.returnOnEquityTTM || 0,
        roa: metrics.metric?.returnOnAssetsTTM || 0,
        debtToEquity: metrics.metric?.['longTermDebt/equityAnnual'] || 0,
        currentRatio: metrics.metric?.currentRatioAnnual || 0,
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
    const symbol = request.nextUrl.searchParams.get('symbol') || 'UNKNOWN';
    return NextResponse.json(getMockIntelligence(symbol), { status: 200 });
  }
}
