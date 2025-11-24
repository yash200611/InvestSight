import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/**
 * MODULE C: Deals - Create New Deal
 * POST /api/deals/create
 * Body: {
 *   name: string,
 *   company: string,
 *   value: number,
 *   stage: string
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const body = await request.json();
    const { name, company, value, stage } = body;

    // Validation
    if (!name || !stage) {
      return NextResponse.json(
        { error: 'Name and stage are required' },
        { status: 400 }
      );
    }

    // Create deal
    const { data: deal, error } = await supabase
      .from('deals')
      .insert({
        name,
        company_ticker: company,
        deal_value: value,
        stage,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      throw error;
    }

    return NextResponse.json(deal);
  } catch (error: any) {
    console.error('Create deal error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create deal' },
      { status: 500 }
    );
  }
}
