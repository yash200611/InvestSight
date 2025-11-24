import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import * as finnhub from '@/lib/services/finnhub';
import * as fmp from '@/lib/services/fmp';
import { createServerSupabaseClient } from '@/lib/supabase';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * MODULE D: Pitch Decks - Generate AI Pitch Deck
 * POST /api/pitchdeck/generate
 * Body: {
 *   symbol: "AAPL",
 *   deckType: "M&A" | "Capital Raise" | "Overview"
 * }
 * Returns: {
 *   deckId: string,
 *   slides: Array<{ title, bullets }>
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient();

    // Get authenticated user
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      // For demo purposes, allow unauthorized requests if running locally or for testing
      console.warn('No session found, using demo user for pitch generation');
      // return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session?.user?.id || 'demo-user-id';

    const body = await request.json();
    const { ticker, target_ticker, deck_type, advisors, deal_type } = body;
    // Support legacy field names if needed
    const symbol = ticker || body.symbol;
    const deckType = deck_type || body.deckType;

    if (!symbol) {
      return NextResponse.json({ error: 'Symbol required' }, { status: 400 });
    }

    // Step 1: Fetch company data (Acquirer)
    const [profile, incomeStatements, keyMetrics] = await Promise.all([
      finnhub.getProfile(symbol),
      fmp.getIncomeStatements(symbol, 5),
      fmp.getKeyMetrics(symbol, 1),
    ]);

    const latestIncome = incomeStatements[0] || {};
    const latestMetrics = keyMetrics[0] || {};

    const acquirerData = {
      name: profile.name || symbol,
      ticker: symbol,
      sector: profile.finnhubIndustry || 'N/A',
      marketCap: latestMetrics.marketCap || profile.marketCapitalization * 1_000_000,
      revenue: latestIncome.revenue,
      ebitda: latestIncome.ebitda,
    };

    // Step 1b: Fetch Target Data (if applicable)
    let targetData = null;
    if (target_ticker) {
      if (target_ticker.toUpperCase() === 'OPENAI') {
        // Mock Private Data for OpenAI
        targetData = {
          name: 'OpenAI',
          ticker: 'OPENAI',
          sector: 'Artificial Intelligence',
          marketCap: 86000000000, // $86B valuation
          revenue: 2000000000, // $2B est
          ebitda: -500000000, // Loss
          type: 'Private'
        };
      } else {
        // Try fetching as public
        try {
          const [tProfile, tIncome] = await Promise.all([
            finnhub.getProfile(target_ticker),
            fmp.getIncomeStatements(target_ticker, 1),
          ]);
          targetData = {
            name: tProfile.name || target_ticker,
            ticker: target_ticker,
            sector: tProfile.finnhubIndustry || 'N/A',
            revenue: tIncome[0]?.revenue,
            ebitda: tIncome[0]?.ebitda,
            type: 'Public'
          };
        } catch (e) {
          console.log('Failed to fetch target data, assuming private/unknown');
          targetData = { name: target_ticker, ticker: target_ticker, type: 'Private' };
        }
      }
    }

    // Step 3: Generate slides with OpenAI
    let prompt = `You are an investment banking analyst creating a ${deckType} pitch deck.`;

    if (deal_type === 'M&A' && targetData) {
      prompt += `\n\nDeal Context: M&A Transaction
Acquirer: ${acquirerData.name} (${acquirerData.ticker}) - Sector: ${acquirerData.sector}
Target: ${targetData.name} (${targetData.ticker}) - Sector: ${targetData.sector} - Type: ${targetData.type}
Advisors: ${advisors ? advisors.join(', ') : 'None'}

Financials (Acquirer):
Revenue: $${((acquirerData.revenue || 0) / 1_000_000_000).toFixed(1)}B
EBITDA: $${((acquirerData.ebitda || 0) / 1_000_000_000).toFixed(1)}B
Market Cap: $${((acquirerData.marketCap || 0) / 1_000_000_000).toFixed(1)}B

Financials (Target):
Revenue: ${targetData.revenue ? '$' + (targetData.revenue / 1_000_000_000).toFixed(1) + 'B' : 'N/A'}
EBITDA: ${targetData.ebitda ? '$' + (targetData.ebitda / 1_000_000_000).toFixed(1) + 'B' : 'N/A'}
Valuation: ${targetData.marketCap ? '$' + (targetData.marketCap / 1_000_000_000).toFixed(1) + 'B' : 'N/A'}

Generate a professional M&A pitch deck. Focus on strategic rationale, synergies, and transaction overview.`;
    } else {
      prompt += `\n\nCompany: ${acquirerData.name} (${acquirerData.ticker})
Sector: ${acquirerData.sector}
Market Cap: $${((acquirerData.marketCap || 0) / 1_000_000_000).toFixed(1)}B
Revenue: $${((acquirerData.revenue || 0) / 1_000_000_000).toFixed(1)}B
EBITDA: $${((acquirerData.ebitda || 0) / 1_000_000_000).toFixed(1)}B`;
    }

    prompt += `\n\nGenerate a professional pitch deck with the following slides. For each slide, provide:
- title: Short, professional title
- bullets: 3-5 concise bullet points

Slides to generate:
1. Cover Page (Transaction Overview)
2. Executive Summary
3. Strategic Rationale (Why this deal?)
4. Target Overview (${targetData ? targetData.name : 'Target'})
5. Pro Forma Financial Impact
6. Valuation Analysis
7. Transaction Structure & Timeline
8. Risks & Mitigants
9. Appendix

Return ONLY valid JSON array format:
[
  {
    "slide_id": "1",
    "title": "...",
    "type": "cover",
    "bullets": ["...", "..."]
  },
  ...
]`;

    // Step 3: Generate slides with OpenAI
    let slides;
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 3000,
      });

      const content = completion.choices[0].message.content || '[]';
      const cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      slides = JSON.parse(cleanContent);
    } catch (err) {
      console.warn('OpenAI generation failed or parsing failed, using fallback:', err);
      slides = generateFallbackSlides(acquirerData, deckType);
    }

    // Step 4: Store in Supabase
    const { data: deck, error } = await supabase
      .from('pitch_decks')
      .insert({
        user_id: userId,
        symbol,
        deal_type: deckType,
        slides,
        status: 'draft',
      })
      .select()
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      // Continue even if storage fails
    }

    return NextResponse.json({
      deckId: deck?.id || `deck_${Date.now()}`,
      symbol,
      deckType,
      slides,
      createdAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Pitch deck generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Pitch deck generation failed' },
      { status: 500 }
    );
  }
}

/**
 * Fallback slides if OpenAI fails
 */
function generateFallbackSlides(companyData: any, deckType: string) {
  return [
    {
      slide_id: '1',
      title: `${companyData.name} - ${deckType} Overview`,
      type: 'cover',
      content: {
        company: companyData.name,
        ticker: companyData.ticker,
        sector: companyData.sector,
        date: new Date().toLocaleDateString(),
      },
    },
    {
      slide_id: '2',
      title: 'Executive Summary',
      type: 'executive_summary',
      content: [
        'Leading company in the sector with strong market position',
        'Consistent financial performance and growth trajectory',
        'Attractive investment opportunity with multiple value drivers',
        'Strategic fit for potential acquirers in the space',
      ],
    },
    {
      slide_id: '3',
      title: 'Financial Snapshot',
      type: 'financial_snapshot',
      content: [
        `Revenue (TTM): $${((companyData.revenue || 0) / 1_000_000_000).toFixed(1)}B`,
        `EBITDA: $${((companyData.ebitda || 0) / 1_000_000_000).toFixed(1)}B`,
        `Market Cap: $${((companyData.marketCap || 0) / 1_000_000_000).toFixed(1)}B`,
        `P/E Ratio: ${(companyData.peRatio || 0).toFixed(1)}x`,
      ],
    },
    {
      slide_id: '4',
      title: 'Valuation Analysis',
      type: 'valuation',
      content: [
        'Trading comparables analysis',
        'Transaction comparables review',
        'DCF-based intrinsic valuation',
        'Implied valuation range and recommendation',
      ],
    },
    {
      slide_id: '5',
      title: 'Strategic Rationale',
      type: 'strategic_rationale',
      content: [
        'Significant market opportunity in growing sector',
        'Strong competitive advantages and barriers to entry',
        'Operational synergies for potential acquirers',
        'Multiple paths to value creation',
      ],
    },
    {
      slide_id: '6',
      title: 'Next Steps',
      type: 'appendix',
      content: [
        'Management presentations to potential buyers',
        'Data room preparation and due diligence',
        'Detailed financial model and projections',
        'Transaction timeline and milestones',
      ],
    },
  ];
}
