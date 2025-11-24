import crypto from 'crypto';
import { GenerateCompsInput, SaveCompsInput } from './comps.schema';

interface PeerRow {
  ticker: string;
  ev_ebitda: number;
  ev_revenue: number;
  pe_ratio: number;
  ebitda_margin: number;
}

interface GeneratedComps {
  target: any;
  peers: PeerRow[];
  summary: {
    median_ev_ebitda: number;
    median_pe: number;
  };
  export_id: string;
}

const savedComps: SaveCompsInput[] = [];

function generateId() {
  return crypto.randomUUID();
}

function median(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

export async function generateComps(input: GenerateCompsInput): Promise<GeneratedComps> {
  const peers: PeerRow[] = (input.custom_peers ?? ['MSFT', 'GOOGL', 'AMZN']).map((ticker) => ({
    ticker,
    ev_ebitda: 15 + Math.random() * 5,
    ev_revenue: 5 + Math.random() * 3,
    pe_ratio: 20 + Math.random() * 10,
    ebitda_margin: 20 + Math.random() * 25,
  }));

  const evEbitdaValues = peers.map((p) => p.ev_ebitda);
  const peValues = peers.map((p) => p.pe_ratio);

  const exportId = generateId();

  return {
    target: { ticker: input.ticker },
    peers,
    summary: {
      median_ev_ebitda: median(evEbitdaValues),
      median_pe: median(peValues),
    },
    export_id: exportId,
  };
}

export async function saveComps(input: SaveCompsInput): Promise<void> {
  savedComps.push(input);
}
