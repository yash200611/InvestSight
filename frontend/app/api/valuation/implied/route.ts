import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { financials, multiples } = body;

    if (!financials || !multiples) {
      return NextResponse.json({ error: 'Financials and multiples required' }, { status: 400 });
    }

    const { revenue, ebitda } = financials;
    const { ev_ebitda, ev_revenue } = multiples;

    let valuations: number[] = [];

    // EV/EBITDA method
    if (ebitda && ev_ebitda) {
      valuations.push(ebitda * ev_ebitda);
    }

    // EV/Revenue method
    if (revenue && ev_revenue) {
      valuations.push(revenue * ev_revenue);
    }

    if (valuations.length === 0) {
      return NextResponse.json({ error: 'Insufficient data for valuation' }, { status: 400 });
    }

    const low = Math.min(...valuations);
    const high = Math.max(...valuations);

    // Generate sensitivity table (EV/EBITDA vs EBITDA)
    const sensTable: (string | number)[][] = [['EBITDA \\ Multiple', '10.0x', '12.0x', '14.0x', '16.0x']];

    if (ebitda) {
      const ebitdaRange = [ebitda * 0.9, ebitda, ebitda * 1.1];
      const multipleRange = [10, 12, 14, 16];

      ebitdaRange.forEach((eb) => {
        const row: (string | number)[] = [`$${(eb / 1_000_000).toFixed(1)}M`];
        multipleRange.forEach((mult) => {
          row.push(Math.round((eb * mult) / 1_000_000));
        });
        sensTable.push(row);
      });
    }

    return NextResponse.json({
      valuation_range: {
        low: Math.round(low / 1_000_000),
        high: Math.round(high / 1_000_000),
      },
      sensitivity_table: sensTable,
      methods_used: valuations.map((v, i) =>
        i === 0 ? 'EV/EBITDA' : 'EV/Revenue'
      ),
    });
  } catch (error: any) {
    console.error('Valuation error:', error);
    return NextResponse.json(
      { error: error.message || 'Valuation failed' },
      { status: 500 }
    );
  }
}
