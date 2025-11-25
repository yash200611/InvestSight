import { NextRequest, NextResponse } from 'next/server';

/**
 * MODULE B: Valuation - Run Valuation Analysis
 * POST /api/valuation/run
 * Body: {
 *   revenue: number,
 *   ebitda: number,
 *   evEbitdaMultiple: number,
 *   evRevenueMultiple: number,
 *   netDebt?: number,
 *   sharesOutstanding?: number
 * }
 * Returns valuation range, sensitivity table, football field
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { revenue, ebitda, evEbitdaMultiple, evRevenueMultiple, netDebt, sharesOutstanding } = body;

    // Validation
    if (!revenue && !ebitda) {
      return NextResponse.json(
        { error: 'Revenue or EBITDA required' },
        { status: 400 }
      );
    }

    if (!evRevenueMultiple && !evEbitdaMultiple) {
      return NextResponse.json(
        { error: 'At least one multiple required' },
        { status: 400 }
      );
    }

    // Calculate EV using different methods
    const methods: { method: string; value: number }[] = [];

    if (revenue && evRevenueMultiple) {
      methods.push({
        method: 'EV/Revenue',
        value: revenue * evRevenueMultiple,
      });
    }

    if (ebitda && evEbitdaMultiple) {
      methods.push({
        method: 'EV/EBITDA',
        value: ebitda * evEbitdaMultiple,
      });
    }

    const evValues = methods.map(m => m.value);
    const evLow = Math.min(...evValues);
    const evHigh = Math.max(...evValues);
    const evMid = (evLow + evHigh) / 2;

    // Calculate equity value if debt provided
    let equityLow, equityHigh, equityMid;
    let impliedPriceLow, impliedPriceHigh, impliedPriceMid;

    if (netDebt !== undefined) {
      equityLow = evLow - netDebt;
      equityMid = evMid - netDebt;
      equityHigh = evHigh - netDebt;

      if (sharesOutstanding && sharesOutstanding > 0) {
        impliedPriceLow = equityLow / sharesOutstanding;
        impliedPriceMid = equityMid / sharesOutstanding;
        impliedPriceHigh = equityHigh / sharesOutstanding;
      }
    }

    // Generate sensitivity table
    const sensitivityTable = generateSensitivityTable(ebitda || 0, evEbitdaMultiple || 12);

    // Football field data
    const footballField = methods.map((m, i) => ({
      method: m.method,
      low: m.value * 0.9,
      high: m.value * 1.1,
      color: i === 0 ? '#3B82F6' : '#10B981',
    }));

    return NextResponse.json({
      valuationLow: Math.round(evLow / 1_000_000),
      valuationMid: Math.round(evMid / 1_000_000),
      valuationHigh: Math.round(evHigh / 1_000_000),
      valuation_range: {
        low: Math.round(evLow / 1_000_000),
        high: Math.round(evHigh / 1_000_000),
      },
      equityLow: equityLow ? Math.round(equityLow / 1_000_000) : undefined,
      equityMid: equityMid ? Math.round(equityMid / 1_000_000) : undefined,
      equityHigh: equityHigh ? Math.round(equityHigh / 1_000_000) : undefined,
      impliedPriceLow: impliedPriceLow ? Number(impliedPriceLow.toFixed(2)) : undefined,
      impliedPriceMid: impliedPriceMid ? Number(impliedPriceMid.toFixed(2)) : undefined,
      impliedPriceHigh: impliedPriceHigh ? Number(impliedPriceHigh.toFixed(2)) : undefined,
      sensitivityTable,
      footballField,
    });
  } catch (error: any) {
    console.error('Valuation error:', error);
    return NextResponse.json(
      { error: error.message || 'Valuation failed' },
      { status: 500 }
    );
  }
}

function generateSensitivityTable(baseEbitda: number, baseMultiple: number): (string | number)[][] {
  if (!baseEbitda || !baseMultiple) {
    return [];
  }

  const table: (string | number)[][] = [];

  const multiples = [
    baseMultiple - 2,
    baseMultiple - 1,
    baseMultiple,
    baseMultiple + 1,
    baseMultiple + 2,
  ];
  const header = ['EBITDA \\ Multiple', ...multiples.map(m => `${m.toFixed(1)}x`)];
  table.push(header);

  const ebitdaRange = [
    baseEbitda * 0.9,
    baseEbitda * 0.95,
    baseEbitda,
    baseEbitda * 1.05,
    baseEbitda * 1.1,
  ];

  ebitdaRange.forEach(ebitda => {
    const row: (string | number)[] = [`$${(ebitda / 1_000_000).toFixed(1)}M`];
    multiples.forEach(multiple => {
      const ev = (ebitda * multiple) / 1_000_000;
      row.push(Math.round(ev));
    });
    table.push(row);
  });

  return table;
}
