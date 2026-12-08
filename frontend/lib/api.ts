import { getSupabaseBrowser } from "./supabase/client";

// Use Next.js API routes where server-side integrations are still needed.
const API_BASE = '/api';

async function apiFetch(path: string, options: RequestInit = {}) {
  const url = `${API_BASE}${path}`;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = 'Request failed';
    try {
      const body = await res.json();
      if (body && typeof body.error === 'string') {
        message = body.error;
      }
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  if (res.status === 204) return null;
  return res.json();
}

export async function login(payload: { email: string; password: string }) {
  const { data, error } = await getSupabaseBrowser().auth.signInWithPassword(payload);
  if (error) throw new Error(error.message);
  return data;
}

export async function register(payload: { email: string; password: string; name: string }) {
  const { data, error } = await getSupabaseBrowser().auth.signUp({
    email: payload.email,
    password: payload.password,
    options: {
      data: { full_name: payload.name },
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function logout() {
  await getSupabaseBrowser().auth.signOut();
}

export async function searchCompanies(q: string) {
  const params = new URLSearchParams({ q });
  return apiFetch(`/search?${params.toString()}`);
}

export async function generateComps(payload: { ticker: string; custom_peers?: string[] }) {
  return apiFetch('/comps/run', {
    method: 'POST',
    body: JSON.stringify({
      symbol: payload.ticker,
      peers: payload.custom_peers
    }),
  });
}

export async function impliedValuation(payload: {
  financials: { revenue?: number; ebitda?: number };
  multiples: { ev_ebitda?: number; ev_revenue?: number };
}) {
  return apiFetch('/valuation/run', {
    method: 'POST',
    body: JSON.stringify({
      revenue: payload.financials.revenue || 0,
      ebitda: payload.financials.ebitda || 0,
      evEbitdaMultiple: payload.multiples.ev_ebitda || 0,
      evRevenueMultiple: payload.multiples.ev_revenue || 0,
    }),
  });
}

export interface Deal {
  id: string;
  name: string;
  stage: string;
  company_ticker?: string | null;
  deal_value?: number | null;
  deal_type?: string | null;
  sector?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export type DealInput = Partial<Omit<Deal, "id" | "created_at" | "updated_at">>;

export async function listDeals(): Promise<Deal[]> {
  return apiFetch("/deals");
}

export async function createDeal(payload: DealInput & { name: string }): Promise<Deal> {
  return apiFetch("/deals", { method: "POST", body: JSON.stringify(payload) });
}

export async function updateDeal(id: string, payload: DealInput): Promise<Deal> {
  return apiFetch(`/deals/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(payload) });
}

export async function deleteDeal(id: string): Promise<void> {
  await apiFetch(`/deals/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function generatePitch(payload: {
  ticker: string;
  target_ticker?: string;
  deck_type: string;
  advisors?: string[];
  deal_type?: 'M&A' | 'IPO' | 'General';
}) {
  return apiFetch('/pitchdeck/generate', {
    method: 'POST',
    body: JSON.stringify({
      ticker: payload.ticker,
      target_ticker: payload.target_ticker,
      deck_type: payload.deck_type,
      advisors: payload.advisors,
      deal_type: payload.deal_type,
    }),
  });
}

export async function getMarketData(symbols: string[]) {
  const params = new URLSearchParams({ symbols: symbols.join(",") });
  return apiFetch(`/market-data?${params.toString()}`);
}

export async function runScreen(criteria: {
  sector?: string;
  minMarketCap?: number;
  maxMarketCap?: number;
  minPe?: number;
  maxPe?: number;
  minMargin?: number;
}) {
  return apiFetch("/screening", {
    method: "POST",
    body: JSON.stringify(criteria),
  });
}

export async function getCompany(ticker: string) {
  return apiFetch(`/comps/${encodeURIComponent(ticker)}`);
}

export async function getCompanyForValuation(ticker: string) {
  return apiFetch(`/valuation/${encodeURIComponent(ticker)}`);
}

export interface CopilotMessage {
  role: "user" | "assistant";
  content: string;
}

/**
 * Stream a copilot answer. `onStart` fires once headers arrive (model + live
 * data sources), `onDelta` for every chunk of text.
 */
export async function streamCopilot(
  payload: { messages: CopilotMessage[]; tickers?: string[] },
  handlers: {
    onStart?: (meta: { model: string | null; sources: { ticker: string; name: string }[] }) => void;
    onDelta: (text: string) => void;
    signal?: AbortSignal;
  }
) {
  const res = await fetch(`${API_BASE}/copilot`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: handlers.signal,
  });
  if (!res.ok || !res.body) {
    let message = "Copilot request failed";
    try {
      const body = await res.json();
      if (typeof body?.error === "string") message = body.error;
    } catch {}
    throw new Error(message);
  }
  const model = res.headers.get("X-AI-Model");
  let sources: { ticker: string; name: string }[] = [];
  try {
    sources = JSON.parse(decodeURIComponent(res.headers.get("X-AI-Sources") || "%5B%5D"));
  } catch {}
  handlers.onStart?.({ model: model ? decodeURIComponent(model) : null, sources });

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    handlers.onDelta(decoder.decode(value, { stream: true }));
  }
}

export async function listPitchDecks() {
  return apiFetch("/pitchdeck/saved");
}
