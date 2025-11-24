// Valuation Service Layer
// Business logic for valuation calculations

export interface ValuationInput {
  revenue: number;
  ebitda: number;
  evRevenue: number;
  evEbitda: number;
  netDebt?: number;
  sharesOutstanding?: number;
}

export interface ValuationResult {
  evRange: {
    low: number;
    mid: number;
    high: number;
  };
  equityRange?: {
    low: number;
    mid: number;
    high: number;
  };
  impliedPriceRange?: {
    low: number;
    mid: number;
    high: number;
  };
  sensitivityTable: (string | number)[][];
  footballField: {
    method: string;
    low: number;
    high: number;
    color: string;
  }[];
}

/**
 * Run valuation analysis
 */
export function runValuation(input: ValuationInput): ValuationResult {
  const { revenue, ebitda, evRevenue, evEbitda, netDebt, sharesOutstanding } = input;

  // Calculate EV using different methods
  const methods: { method: string; value: number }[] = [];

  if (revenue && evRevenue) {
    methods.push({
      method: 'EV/Revenue',
      value: revenue * evRevenue,
    });
  }

  if (ebitda && evEbitda) {
    methods.push({
      method: 'EV/EBITDA',
      value: ebitda * evEbitda,
    });
  }

  if (methods.length === 0) {
    throw new Error('Insufficient data for valuation');
  }

  // Calculate EV range
  const evValues = methods.map(m => m.value);
  const evLow = Math.min(...evValues);
  const evHigh = Math.max(...evValues);
  const evMid = (evLow + evHigh) / 2;

  // Calculate equity value if debt and shares provided
  let equityRange;
  let impliedPriceRange;

  if (netDebt !== undefined && sharesOutstanding !== undefined && sharesOutstanding > 0) {
    equityRange = {
      low: evLow - netDebt,
      mid: evMid - netDebt,
      high: evHigh - netDebt,
    };

    impliedPriceRange = {
      low: equityRange.low / sharesOutstanding,
      mid: equityRange.mid / sharesOutstanding,
      high: equityRange.high / sharesOutstanding,
    };
  }

  // Generate sensitivity table (EV/EBITDA vs EBITDA)
  const sensitivityTable = generateSensitivityTable(ebitda, evEbitda);

  // Generate football field data
  const footballField = methods.map((m, i) => ({
    method: m.method,
    low: m.value * 0.9,
    high: m.value * 1.1,
    color: i === 0 ? '#3B82F6' : '#10B981',
  }));

  return {
    evRange: {
      low: Math.round(evLow / 1_000_000),
      mid: Math.round(evMid / 1_000_000),
      high: Math.round(evHigh / 1_000_000),
    },
    equityRange: equityRange
      ? {
          low: Math.round(equityRange.low / 1_000_000),
          mid: Math.round(equityRange.mid / 1_000_000),
          high: Math.round(equityRange.high / 1_000_000),
        }
      : undefined,
    impliedPriceRange: impliedPriceRange
      ? {
          low: Number(impliedPriceRange.low.toFixed(2)),
          mid: Number(impliedPriceRange.mid.toFixed(2)),
          high: Number(impliedPriceRange.high.toFixed(2)),
        }
      : undefined,
    sensitivityTable,
    footballField,
  };
}

/**
 * Generate sensitivity table
 */
function generateSensitivityTable(baseEbitda: number, baseMultiple: number): (string | number)[][] {
  if (!baseEbitda || !baseMultiple) {
    return [];
  }

  const table: (string | number)[][] = [];

  // Header row
  const multiples = [
    baseMultiple - 2,
    baseMultiple - 1,
    baseMultiple,
    baseMultiple + 1,
    baseMultiple + 2,
  ];
  const header = ['EBITDA \\ Multiple', ...multiples.map(m => `${m.toFixed(1)}x`)];
  table.push(header);

  // Data rows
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
