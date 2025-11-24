import { ImpliedValuationInput } from './valuation.schema';

interface ValuationRange {
  low: number;
  high: number;
}

interface ImpliedValuationResult {
  valuation_range: ValuationRange;
  sensitivity_table: (string | number)[][];
}

function roundMillions(value: number): number {
  return Math.round(value / 1_000_000);
}

export async function computeImpliedValuation(
  input: ImpliedValuationInput,
): Promise<ImpliedValuationResult> {
  const { financials, multiples } = input;

  const valuations: number[] = [];

  if (financials.ebitda != null && multiples.ev_ebitda != null) {
    valuations.push(financials.ebitda * multiples.ev_ebitda);
  }

  if (financials.revenue != null && multiples.ev_revenue != null) {
    valuations.push(financials.revenue * multiples.ev_revenue);
  }

  if (valuations.length === 0) {
    return {
      valuation_range: { low: 0, high: 0 },
      sensitivity_table: [],
    };
  }

  const lowRaw = Math.min(...valuations);
  const highRaw = Math.max(...valuations);

  const low = roundMillions(lowRaw);
  const high = roundMillions(highRaw);

  const baseMultiple = multiples.ev_ebitda ?? multiples.ev_revenue ?? 0;
  const steps = [-2, 0, 2];

  const header: string[] = steps.map((delta) => `x${baseMultiple + delta}`);
  const row: number[] = steps.map((delta) => {
    const multiple = baseMultiple + delta;
    if (financials.ebitda != null && multiples.ev_ebitda != null) {
      return roundMillions(financials.ebitda * multiple);
    }
    if (financials.revenue != null && multiples.ev_revenue != null) {
      return roundMillions(financials.revenue * multiple);
    }
    return 0;
  });

  return {
    valuation_range: { low, high },
    sensitivity_table: [header, row],
  };
}
