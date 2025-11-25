import { NextRequest, NextResponse } from 'next/server';
import * as finnhub from '@/lib/services/finnhub';

export const dynamic = 'force-dynamic';

/**
 * MODULE A: Comps - Company Search
 * GET /api/company/search?query=AAPL
 * Returns autocomplete options
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('query');

    if (!query || query.length < 1) {
      return NextResponse.json({ error: 'Query parameter required' }, { status: 400 });
    }

    const results = await finnhub.searchSymbol(query);

    return NextResponse.json(results);
  } catch (error: any) {
    console.error('Company search error:', error);
    return NextResponse.json(
      { error: error.message || 'Search failed' },
      { status: 500 }
    );
  }
}
