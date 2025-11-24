import { TransactionSearchInput } from './transactions.schema';

interface Transaction {
  id: string;
  target: string;
  acquirer: string;
  deal_value: number;
  ev_ebitda: number;
  ev_revenue: number;
  premium: number;
  sector: string;
  region: string;
  timestamp: string;
}

const transactions: Transaction[] = [
  {
    id: 'txn-1',
    target: 'ExampleSoft Inc',
    acquirer: 'Strategic Buyer LLC',
    deal_value: 500_000_000,
    ev_ebitda: 14.5,
    ev_revenue: 6.2,
    premium: 28.0,
    sector: 'software',
    region: 'US',
    timestamp: new Date().toISOString(),
  },
];

export async function searchTransactions(input: TransactionSearchInput): Promise<Transaction[]> {
  return transactions.filter((t) => {
    if (input.sector && t.sector.toLowerCase() !== input.sector.toLowerCase()) return false;
    if (input.region && t.region.toLowerCase() !== input.region.toLowerCase()) return false;
    if (input.deal_size_min != null && t.deal_value < input.deal_size_min) return false;
    if (input.deal_size_max != null && t.deal_value > input.deal_size_max) return false;
    return true;
  });
}
