import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/**
 * MODULE C: Deals - List All Deals
 * GET /api/deals/list
 * Returns all deals from Supabase database (REAL DATA)
 */
export async function GET(request: NextRequest) {
  try {
    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      console.error('[DEALS] Supabase not configured - please add environment variables');
      return NextResponse.json({
        error: 'Database not configured. Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to environment variables.'
      }, { status: 500 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    // Fetch all deals from database
    const { data: deals, error } = await supabase
      .from('deals')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[DEALS] Supabase error:', error);
      throw error;
    }

    console.log(`[DEALS] Fetched ${deals?.length || 0} deals from database`);
    return NextResponse.json(deals || []);

  } catch (error: any) {
    console.error('[DEALS] List error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch deals' },
      { status: 500 }
    );
  }
}
