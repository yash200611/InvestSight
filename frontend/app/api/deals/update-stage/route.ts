import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';

/**
 * MODULE C: Deals - Update Deal Stage
 * POST /api/deals/update-stage
 * Body: {
 *   dealId: string,
 *   newStage: string
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient();

    // Get authenticated user
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { dealId, newStage } = body;

    // Validation
    if (!dealId || !newStage) {
      return NextResponse.json(
        { error: 'dealId and newStage are required' },
        { status: 400 }
      );
    }

    // Update deal stage
    const { data: deal, error } = await supabase
      .from('deals')
      .update({ stage: newStage })
      .eq('id', dealId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json(deal);
  } catch (error: any) {
    console.error('Update deal stage error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update deal stage' },
      { status: 500 }
    );
  }
}
