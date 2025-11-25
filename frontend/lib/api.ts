// Use Next.js API routes (server-side, secure)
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
  return apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function register(payload: { email: string; password: string; name: string }) {
  return apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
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

export async function listDeals() {
  return apiFetch('/deals/list', { method: 'GET' });
}

export async function createDeal(payload: {
  name: string;
  stage: string;
  company_ticker?: string;
  deal_value?: number;
  deal_type?: string;
  sector?: string;
}) {
  return apiFetch('/deals/create', {
    method: 'POST',
    body: JSON.stringify({
      name: payload.name,
      stage: payload.stage,
      ...(payload.company_ticker ? { company_ticker: payload.company_ticker } : {}),
      ...(payload.deal_value ? { deal_value: payload.deal_value } : {}),
      ...(payload.deal_type ? { deal_type: payload.deal_type } : {}),
      ...(payload.sector ? { sector: payload.sector } : {}),
    }),
  });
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

export async function exportPitch(payload: { pitch_id: string }) {
  return apiFetch('/pitch/export', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getCompany(ticker: string) {
  return apiFetch(`/comps/${encodeURIComponent(ticker)}`);
}

export async function getCompanyForValuation(ticker: string) {
  return apiFetch(`/valuation/${encodeURIComponent(ticker)}`);
}

export async function strategicAnalysis(payload: { prompt: string; context?: Record<string, any> }) {
  return apiFetch('/ai/strategic-analysis', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
