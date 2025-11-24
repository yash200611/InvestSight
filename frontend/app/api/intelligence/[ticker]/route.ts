import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const FINNHUB_KEY = process.env.FINNHUB_API_KEY;
const FMP_KEY = process.env.FMP_API_KEY;

export async function GET(
  request: NextRequest,
  { params }: { params: { ticker: string } }
) {
  try {
    const { ticker } = params;

    // Fetch comprehensive data
    const [profileRes, quoteRes, peersRes, newsRes, incomeRes] = await Promise.all([
      fetch(`https://finnhub.io/api/v1/stock/profile2?symbol=${ticker}&token=${FINNHUB_KEY}`),
      fetch(`https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${FINNHUB_KEY}`),
      fetch(`https://finnhub.io/api/v1/stock/peers?symbol=${ticker}&token=${FINNHUB_KEY}`),
      fetch(`https://finnhub.io/api/v1/company-news?symbol=${ticker}&from=${getDateDaysAgo(30)}&to=${getDateToday()}&token=${FINNHUB_KEY}`),
      fetch(`https://financialmodelingprep.com/api/v3/income-statement/${ticker}?limit=5&apikey=${FMP_KEY}`)
    ]);

    const profile = await profileRes.json();
    const quote = await quoteRes.json();
    const peers = await peersRes.json();
    const news = await newsRes.json();
    const income = await incomeRes.json();

    // Generate AI insights
    const aiPrompt = `Analyze ${profile.name || ticker} (${profile.finnhubIndustry || 'N/A'} sector).

Current price: $${quote.c}
Market cap: $${((profile.marketCapitalization || 0) * 1_000_000 / 1_000_000_000).toFixed(1)}B
Recent revenue: $${income[0]?.revenue ? (income[0].revenue / 1_000_000_000).toFixed(1) + 'B' : 'N/A'}

Provide a concise strategic analysis covering:
1. Investment highlights
2. Key risks
3. Market opportunities
4. Competitive positioning

Keep it brief and actionable (3-4 sentences per section).`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: aiPrompt }],
      temperature: 0.7,
      max_tokens: 500,
    });

    const aiInsights = completion.choices[0].message.content || 'Insights unavailable';

    return NextResponse.json({
      company: {
        ticker,
        name: profile.name,
        sector: profile.finnhubIndustry,
        marketCap: profile.marketCapitalization ? profile.marketCapitalization * 1_000_000 : null,
      },
      quote: {
        current: quote.c,
        change: quote.d,
        changePercent: quote.dp,
        high: quote.h,
        low: quote.l,
      },
      peers: peers?.slice(0, 5) || [],
      news: news?.slice(0, 5).map((item: any) => ({
        headline: item.headline,
        source: item.source,
        url: item.url,
        datetime: item.datetime,
      })) || [],
      financials: income?.slice(0, 5).map((item: any) => ({
        date: item.date,
        revenue: item.revenue,
        grossProfit: item.grossProfit,
        netIncome: item.netIncome,
      })) || [],
      aiInsights,
    });
  } catch (error: any) {
    console.error('Intelligence error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch intelligence' },
      { status: 500 }
    );
  }
}

function getDateDaysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split('T')[0];
}

function getDateToday(): string {
  return new Date().toISOString().split('T')[0];
}
