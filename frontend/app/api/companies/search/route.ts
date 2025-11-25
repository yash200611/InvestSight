import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const FINNHUB_KEY = process.env.FINNHUB_API_KEY;

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json({ error: 'Query required' }, { status: 400 });
    }

    // Use Finnhub symbol lookup
    const response = await fetch(
      `https://finnhub.io/api/v1/search?q=${encodeURIComponent(query)}&token=${FINNHUB_KEY}`
    );

    if (!response.ok) {
      throw new Error('Finnhub API failed');
    }

    const data = await response.json();

    // Transform to our format
    const results = data.result
      ?.slice(0, 10)
      .filter((item: any) => item.type === 'Common Stock')
      .map((item: any) => ({
        ticker: item.symbol,
        name: item.description,
        exchange: item.type,
      })) || [];

    return NextResponse.json(results);
  } catch (error: any) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: error.message || 'Search failed' },
      { status: 500 }
    );
  }
}
