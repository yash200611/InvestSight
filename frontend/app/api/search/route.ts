import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * REVAMPED SEARCH API - Multi-Stage with Exact Match Priority
 * 
 * Stage 1: Exact ticker lookup (AAPL → Apple Inc profile)
 * Stage 2: Fuzzy symbol search (apple → AAPL, APLE, etc.)
 * Stage 3: Intelligent scoring and ranking
 * Stage 4: Filter penny stocks (<$50M)
 * Stage 5: Return top 8 results, US exchanges first
 */

interface SearchResult {
  symbol: string;
  companyName: string;
  exchange: string;
  industry: string;
  marketCap: number;
  score: number;
  isExactMatch?: boolean;
}

function formatMarketCap(marketCap: number): string {
  if (marketCap >= 1_000_000) {
    return `$${(marketCap / 1_000_000).toFixed(2)}T`;
  } else if (marketCap >= 1_000) {
    return `$${(marketCap / 1_000).toFixed(1)}B`;
  } else {
    return `$${marketCap.toFixed(1)}M`;
  }
}

function isUSExchange(exchange: string): boolean {
  const usExchanges = ['NASDAQ', 'NYSE', 'NASDAQ NMS', 'NEW YORK STOCK EXCHANGE', 'NASDAQ GLOBAL'];
  return usExchanges.some(us => exchange.toUpperCase().includes(us));
}

function calculateScore(result: SearchResult, query: string, topIndustry?: string): number {
  let score = result.score || 0;
  const queryLower = query.toLowerCase();
  const symbolLower = result.symbol.toLowerCase();
  const nameLower = result.companyName.toLowerCase();

  // Exact ticker match: +100
  if (symbolLower === queryLower) {
    score += 100;
    result.isExactMatch = true;
  }

  // Symbol starts with query: +75
  else if (symbolLower.startsWith(queryLower)) {
    score += 75;
  }

  // Exact company name match: +75
  else if (nameLower === queryLower) {
    score += 75;
  }

  // Company name contains query: +50
  else if (nameLower.includes(queryLower)) {
    score += 50;
  }

  // Same industry as top result: +25
  if (topIndustry && result.industry === topIndustry) {
    score += 25;
  }

  // US exchange priority: +15
  if (isUSExchange(result.exchange)) {
    score += 15;
  }

  // Fuzzy ticker match: +5
  else {
    score += 5;
  }

  return score;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const q = searchParams.get('q');

    if (!q || q.length < 1) {
      return NextResponse.json([]);
    }

    const finnhubKey = process.env.FINNHUB_API_KEY;

    if (!finnhubKey) {
      return NextResponse.json({ error: 'FINNHUB_API_KEY not configured' }, { status: 500 });
    }

    const results: SearchResult[] = [];
    const qUpper = q.toUpperCase();

    console.log(`[SEARCH] Query: "${q}"`);

    // STAGE 1: Exact ticker match (highest priority)
    try {
      const profileRes = await fetch(
        `https://finnhub.io/api/v1/stock/profile2?symbol=${encodeURIComponent(qUpper)}&token=${finnhubKey}`
      );

      if (profileRes.status === 401) {
        return NextResponse.json({ error: 'Invalid Finnhub API key — update FINNHUB_API_KEY' }, { status: 500 });
      }

      if (profileRes.ok) {
        const profile = await profileRes.json();

        // Check if we got valid data (Finnhub returns empty object for invalid tickers)
        if (profile.name && profile.ticker) {
          const marketCapInMillions = profile.marketCapitalization || 0;

          // Only add if above $50M threshold
          if (marketCapInMillions >= 50) {
            results.push({
              symbol: profile.ticker || qUpper,
              companyName: profile.name,
              exchange: profile.exchange || 'US',
              industry: profile.finnhubIndustry || 'N/A',
              marketCap: marketCapInMillions,
              score: 200, // Highest base score for exact match
              isExactMatch: true,
            });
            console.log(`[SEARCH] Exact match found: ${profile.ticker}`);
          }
        }
      }
    } catch (error) {
      console.log(`[SEARCH] Exact ticker lookup failed for "${qUpper}"`);
    }

    // STAGE 2: Fuzzy symbol search
    try {
      const searchRes = await fetch(
        `https://finnhub.io/api/v1/search?q=${encodeURIComponent(q)}&token=${finnhubKey}`
      );

      if (searchRes.ok) {
        const searchData = await searchRes.json();
        const symbolResults = (searchData.result || [])
          .filter((item: any) => item.type === 'Common Stock')
          .slice(0, 20); // Get more candidates for filtering

        // Fetch profiles for each symbol
        const profilePromises = symbolResults.map(async (item: any) => {
          try {
            const profRes = await fetch(
              `https://finnhub.io/api/v1/stock/profile2?symbol=${encodeURIComponent(item.symbol)}&token=${finnhubKey}`
            );

            if (profRes.ok) {
              const prof = await profRes.json();
              if (prof.name && prof.marketCapitalization >= 50) {
                return {
                  symbol: item.symbol,
                  companyName: prof.name || item.description,
                  exchange: prof.exchange || 'US',
                  industry: prof.finnhubIndustry || 'N/A',
                  marketCap: prof.marketCapitalization,
                  score: 0, // Will be calculated later
                };
              }
            }
          } catch {
            return null;
          }
          return null;
        });

        const profiles = await Promise.all(profilePromises);
        const validProfiles = profiles.filter((p): p is SearchResult => p !== null);

        // Add to results (avoid duplicates)
        const existingSymbols = new Set(results.map(r => r.symbol));
        for (const profile of validProfiles) {
          if (!existingSymbols.has(profile.symbol)) {
            results.push(profile);
          }
        }
      }
    } catch (error) {
      console.error('[SEARCH] Fuzzy search failed:', error);
    }

    // STAGE 3: Calculate scores
    const topIndustry = results[0]?.industry;
    results.forEach(result => {
      result.score = calculateScore(result, q, topIndustry);
    });

    // STAGE 4: Sort by score (descending)
    results.sort((a, b) => {
      // Exact matches always first
      if (a.isExactMatch && !b.isExactMatch) return -1;
      if (!a.isExactMatch && b.isExactMatch) return 1;

      // Then by score
      if (b.score !== a.score) return b.score - a.score;

      // Then by market cap (larger first)
      return b.marketCap - a.marketCap;
    });

    // STAGE 5: Return top 8 results
    const topResults = results.slice(0, 8).map(r => ({
      symbol: r.symbol,
      companyName: r.companyName,
      exchange: r.exchange,
      exchangeShortName: r.exchange.split(' ')[0], // Simplify exchange name
      industry: r.industry,
      marketCap: r.marketCap,
      marketCapFormatted: formatMarketCap(r.marketCap),
      score: r.score,
      isExactMatch: r.isExactMatch || false,
      // Legacy compatibility fields
      name: r.companyName,
      ticker: r.symbol,
    }));

    console.log(`[SEARCH] Returning ${topResults.length} results (exact match: ${topResults[0]?.isExactMatch})`);
    return NextResponse.json(topResults);

  } catch (error: any) {
    console.error('[SEARCH] Error:', error);
    return NextResponse.json({ error: error.message || 'Search failed' }, { status: 500 });
  }
}
