import { NextRequest, NextResponse } from 'next/server';
import { dealsStore } from '@/lib/stores/deals';

/**
 * MODULE C: Deals - Create New Deal
 * POST /api/deals/create
 * Creates a new deal in in-memory store
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, company_ticker, deal_value, stage, deal_type, sector } = body;

    // Validation
    if (!name || !stage) {
      return NextResponse.json(
        { error: 'Name and stage are required' },
        { status: 400 }
      );
    }

    // Create new deal
    const newDeal = dealsStore.create({
      name,
      stage,
      company_ticker: company_ticker || null,
      deal_value: deal_value ? Number(deal_value) : null,
      deal_type: deal_type || null,
      sector: sector || null,
      status: 'Active',
      user_id: 'demo-user',
    });

    console.log('[DEALS API] Created deal:', newDeal.name);
    console.log('[DEALS API] Total deals:', dealsStore.getAll().length);

    return NextResponse.json(newDeal);
  } catch (error: any) {
    console.error('Create deal error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create deal' },
      { status: 500 }
    );
  }
}
