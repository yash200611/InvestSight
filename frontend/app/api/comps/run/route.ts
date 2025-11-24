import { NextRequest, NextResponse } from 'next/server';
import * as compsService from '@/lib/services/comps';

/**
 * MODULE A: Comps - Run Comps Analysis
 * POST /api/comps/run
 * Body: { symbol: "AAPL", peers: ["MSFT", "GOOGL", "AMZN", "META"] }
 * Returns full comps analysis with multiples table and summary
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { symbol, peers } = body;

    // Validation
    if (!symbol) {
      return NextResponse.json({ error: 'Symbol required' }, { status: 400 });
    }

    // Get peers if not provided
    let peerSymbols = peers;
    if (!peerSymbols || peerSymbols.length === 0) {
      peerSymbols = await compsService.getSuggestedPeers(symbol, 5);
    }

    if (peerSymbols.length === 0) {
      return NextResponse.json(
        { error: 'No peer companies found' },
        { status: 400 }
      );
    }

    // Run comps analysis
    const result = await compsService.runComps(symbol, peerSymbols);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Comps analysis error:', error);
    return NextResponse.json(
      { error: error.message || 'Comps analysis failed' },
      { status: 500 }
    );
  }
}
