import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const FINNHUB_KEY = process.env.FINNHUB_API_KEY;
const FMP_KEY = process.env.FMP_API_KEY;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ticker, deck_type } = body;

    if (!ticker) {
      return NextResponse.json({ error: 'Ticker required' }, { status: 400 });
    }

    // Step 1: Fetch company data
    const [profileRes, metricsRes] = await Promise.all([
      fetch(`https://finnhub.io/api/v1/stock/profile2?symbol=${ticker}&token=${FINNHUB_KEY}`),
      fetch(`https://financialmodelingprep.com/api/v3/key-metrics/${ticker}?limit=1&apikey=${FMP_KEY}`)
    ]);

    const profile = await profileRes.json();
    const metrics = await metricsRes.json();

    // Step 2: Generate slides with OpenAI
    const prompt = `You are an investment banking analyst creating a pitch deck for ${deck_type}.

Company: ${profile.name || ticker}
Sector: ${profile.finnhubIndustry || 'N/A'}
Market Cap: $${((profile.marketCapitalization || 0) * 1_000_000 / 1_000_000_000).toFixed(1)}B

Generate a JSON array of slide objects for a professional pitch deck. Each slide should have:
- slide_id (unique)
- title (slide title)
- type (title, executive_summary, market_overview, financial_snapshot, valuation, strategic_rationale, appendix)
- content (brief bullet points)

Return ONLY valid JSON, no markdown.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 2000,
    });

    let slides;
    try {
      const content = completion.choices[0].message.content || '[]';
      slides = JSON.parse(content.replace(/```json\n?/g, '').replace(/```\n?/g, ''));
    } catch (parseError) {
      // Fallback slides if OpenAI returns invalid JSON
      slides = [
        {
          slide_id: '1',
          title: 'Cover Page',
          type: 'title',
          content: { company: profile.name || ticker, deal_type: deck_type },
        },
        {
          slide_id: '2',
          title: 'Executive Summary',
          type: 'executive_summary',
          content: ['Company overview', 'Market position', 'Investment highlights'],
        },
        {
          slide_id: '3',
          title: 'Financial Snapshot',
          type: 'financial_snapshot',
          content: ['Revenue trends', 'Profitability metrics', 'Growth trajectory'],
        },
        {
          slide_id: '4',
          title: 'Valuation',
          type: 'valuation',
          content: ['Trading comps', 'Transaction comps', 'Implied valuation range'],
        },
        {
          slide_id: '5',
          title: 'Strategic Rationale',
          type: 'strategic_rationale',
          content: ['Market opportunity', 'Competitive advantages', 'Value creation'],
        },
      ];
    }

    return NextResponse.json({
      pitch_id: `pitch_${Date.now()}`,
      ticker,
      deck_type,
      slides,
      created_at: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Pitch generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Pitch generation failed' },
      { status: 500 }
    );
  }
}
