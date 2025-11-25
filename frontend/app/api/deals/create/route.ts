import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/**
 * MODULE C: Deals - Create New Deal
 * POST /api/deals/create
 * Creates a new deal in Supabase database (REAL DATA)
 */
export async function POST(request: NextRequest) {
  try {
    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      console.error('[DEALS] Supabase not configured');
      return NextResponse.json({
        error: 'Database not configured. Please add Supabase environment variables.'
      }, { status: 500 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    const body = await request.json();
    const { name, company_ticker, deal_value, stage, deal_type, sector } = body;

    // Validation
    if (!name || !stage) {
      return NextResponse.json(
        { error: 'Name and stage are required' },
        { status: 400 }
      );
    }

    // Create deal in database
    const dealData: any = {
      name,
      stage,
      user_id: 'demo-user-id', // TODO: Replace with real auth when implemented
      status: 'Active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Add optional fields
    if (company_ticker) dealData.company_ticker = company_ticker;
    if (deal_value) dealData.deal_value = Number(deal_value);
    if (deal_type) dealData.deal_type = deal_type;
    if (sector) dealData.sector = sector;

    const { data: deal, error } = await supabase
      .from('deals')
      .insert(dealData)
      .select()
      .single();

    if (error) {
      console.error('[DEALS] Insert error:', error);
      throw error;
    }

    console.log('[DEALS] Created deal:', deal.name, '- ID:', deal.id);
    return NextResponse.json(deal);

  } catch (error: any) {
    console.error('[DEALS] Create error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create deal' },
      { status: 500 }
    );
  }
}
