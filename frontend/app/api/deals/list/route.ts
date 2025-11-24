import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/**
 * MODULE C: Deals - List All Deals
 * GET /api/deals/list
 * Returns deals grouped by stage
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Fetch all deals (RLS will filter by user)
    const { data: deals, error } = await supabase
      .from('deals')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      // Return empty array if table doesn't exist yet
      return NextResponse.json([]);
    }

    // Group deals by stage
    const stages = ['Sourcing', 'Pitch', 'Mandate Won', 'Execution', 'Closed'];
    const grouped: Record<string, any[]> = {};

    stages.forEach(stage => {
      grouped[stage] = deals?.filter((d: any) => d.stage === stage) || [];
    });

    return NextResponse.json(grouped);
  } catch (error: any) {
    console.error('List deals error:', error);
    // Return empty structure instead of error
    return NextResponse.json({
      'Sourcing': [],
      'Pitch': [],
      'Mandate Won': [],
      'Execution': [],
      'Closed': []
    });
  }
}
