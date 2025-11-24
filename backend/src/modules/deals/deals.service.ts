import crypto from 'crypto';
import { CreateDealInput, UpdateDealInput, AddNoteInput } from './deals.schema';

interface Deal {
  id: string;
  name: string;
  stage: string;
  company_ticker?: string;
  deal_value?: number;
  created_at: string;
  updated_at: string;
}

interface DealNote {
  id: string;
  deal_id: string;
  content: string;
  created_at: string;
}

const deals: Deal[] = [];
const notes: DealNote[] = [];

function generateId() {
  return crypto.randomUUID();
}

export async function listDeals(): Promise<Deal[]> {
  return deals;
}

export async function createDeal(input: CreateDealInput): Promise<Deal> {
  const now = new Date().toISOString();
  const deal: Deal = {
    id: generateId(),
    name: input.name,
    stage: input.stage,
    company_ticker: input.company_ticker,
    deal_value: input.deal_value,
    created_at: now,
    updated_at: now,
  };
  deals.push(deal);
  return deal;
}

export async function updateDeal(id: string, input: UpdateDealInput): Promise<Deal | null> {
  const deal = deals.find((d) => d.id === id);
  if (!deal) return null;
  if (input.name !== undefined) deal.name = input.name;
  if (input.stage !== undefined) deal.stage = input.stage;
  if (input.deal_value !== undefined) deal.deal_value = input.deal_value;
  deal.updated_at = new Date().toISOString();
  return deal;
}

export async function addNote(dealId: string, input: AddNoteInput): Promise<DealNote | null> {
  const deal = deals.find((d) => d.id === dealId);
  if (!deal) return null;
  const note: DealNote = {
    id: generateId(),
    deal_id: dealId,
    content: input.content,
    created_at: new Date().toISOString(),
  };
  notes.push(note);
  return note;
}
