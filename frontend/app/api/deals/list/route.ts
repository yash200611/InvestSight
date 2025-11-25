import { NextRequest, NextResponse } from 'next/server';
import { dealsStore } from '@/lib/stores/deals';

/**
 * MODULE C: Deals - List All Deals
 * GET /api/deals/list
 * Returns all deals from in-memory store
 */
export async function GET(request: NextRequest) {
  try {
    const deals = dealsStore.getAll();
    console.log(`[DEALS API] Returning ${deals.length} deals`);
    return NextResponse.json(deals);
  } catch (error: any) {
    console.error('List deals error:', error);
    return NextResponse.json([], { status: 200 });
  }
}
