import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import * as finnhub from '@/lib/services/finnhub';
import { createServerSupabaseClient } from '@/lib/supabase';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * MODULE D: Pitch Decks - Generate AI Pitch Deck
 * POST /api/pitchdeck/generate
 * Body: {
 *   ticker: "AAPL",
 *   target_ticker?: "OPENAI",
 *   deck_type: "M&A" | "IPO" | "General",
 *   advisors?: ["Goldman Sachs", "Evercore"],
 *   deal_type?: "M&A" | "IPO" | "General"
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

    // Step 1: Fetch company data (Acquirer) using Finnhub only
    let profile: any = {};
    let metrics: any = { metric: {} };
    try {
      [profile, metrics] = await Promise.all([
        finnhub.getProfile(symbol),
        finnhub.getBasicFinancials(symbol),
      ]);
    } catch (err) {
      console.warn('[PITCHDECK] Finnhub fetch failed, proceeding with limited data:', err);
    }

    // Extract financial data from Finnhub metrics
    const marketCap = (profile.marketCapitalization || 0) * 1_000_000; // Finnhub returns in millions
    const ebitdaPerShare = metrics.metric?.ebitdPerShareTTM || 0;
    const epsAnnual = metrics.metric?.epsAnnual || 0;
    const sharesOutstanding = (profile.shareOutstanding || 0) * 1_000_000; // Finnhub returns in millions

    // Calculate TTM financials
    const ebitda = ebitdaPerShare * sharesOutstanding;
    const netIncome = epsAnnual * sharesOutstanding;

    // Estimate revenue from EBITDA margin (typical tech margin ~30%)
    const ebitdaMargin = metrics.metric?.operatingMarginTTM || 0.30;
    const revenue = ebitdaMargin > 0 ? ebitda / ebitdaMargin : marketCap * 0.3;

    const acquirerData = {
      name: profile.name || symbol,
      ticker: symbol,
      sector: profile.finnhubIndustry || 'N/A',
      marketCap: marketCap,
      revenue: revenue,
      ebitda: ebitda,
      netIncome: netIncome,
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
        // Try fetching as public using Finnhub
        try {
          const [tProfile, tMetrics] = await Promise.all([
            finnhub.getProfile(target_ticker),
            finnhub.getBasicFinancials(target_ticker),
          ]);

          const tMarketCap = (tProfile.marketCapitalization || 0) * 1_000_000;
          const tEbitdaPerShare = tMetrics.metric?.ebitdPerShareTTM || 0;
          const tSharesOutstanding = (tProfile.shareOutstanding || 0) * 1_000_000;
          const tEbitda = tEbitdaPerShare * tSharesOutstanding;
          const tEbitdaMargin = tMetrics.metric?.operatingMarginTTM || 0.30;
          const tRevenue = tEbitdaMargin > 0 ? tEbitda / tEbitdaMargin : tMarketCap * 0.3;

          targetData = {
            name: tProfile.name || target_ticker,
            ticker: target_ticker,
            sector: tProfile.finnhubIndustry || 'N/A',
            marketCap: tMarketCap,
            revenue: tRevenue,
            ebitda: tEbitda,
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
- content: Array of 3-5 concise bullet points or key information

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
    "content": ["...", "..."]
  },
  ...
]`;

    // Step 3: Generate slides with OpenAI
    let slides;
    let usedFallback = false;
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 3000,
      });

      const content = completion.choices[0].message.content || '[]';
      const cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      const parsedSlides = JSON.parse(cleanContent);

      // Ensure content field exists (map bullets to content if needed)
      slides = parsedSlides.map((slide: any) => ({
        ...slide,
        content: slide.content || slide.bullets || []
      }));
    } catch (err) {
      console.warn('OpenAI generation failed or parsing failed, using fallback:', err);
      slides = generateFallbackSlides(acquirerData, deckType);
      usedFallback = true;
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
      aiGenerated: !usedFallback,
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
