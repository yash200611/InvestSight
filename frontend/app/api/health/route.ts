import { NextRequest, NextResponse } from 'next/server';
import { diagnosticsEnabled } from '@/lib/server/errors';
import { createClient } from '@supabase/supabase-js';
import { getAiConfig, ollamaBaseUrl, openaiBaseUrl } from '@/lib/server/ai';

export const dynamic = 'force-dynamic';

interface ServiceStatus {
  ok: boolean;
  message: string;
}

export async function GET(request: NextRequest) {
  const verbose = diagnosticsEnabled(request.nextUrl.searchParams.get('token'));
  const hosted = Boolean(process.env.VERCEL);
  const services: Record<string, ServiceStatus> = {};

  // Check Finnhub
  const finnhubKey = process.env.FINNHUB_API_KEY;
  if (!finnhubKey) {
    services.finnhub = { ok: false, message: 'FINNHUB_API_KEY not set — market data is unavailable' };
  } else {
    try {
      const res = await fetch(
        'https://finnhub.io/api/v1/stock/profile2?symbol=AAPL',
        { headers: { 'X-Finnhub-Token': finnhubKey }, signal: AbortSignal.timeout(5000), cache: 'no-store' }
      );
      if (res.status === 401 || res.status === 403) {
        services.finnhub = { ok: false, message: 'Invalid API key — update FINNHUB_API_KEY' };
      } else if (!res.ok) {
        services.finnhub = { ok: false, message: `HTTP ${res.status}` };
      } else {
        services.finnhub = { ok: true, message: 'Connected' };
      }
    } catch {
      services.finnhub = { ok: false, message: 'Connection failed' };
    }
  }

  // Check AI provider (local Ollama takes precedence over OpenAI)
  const ai = getAiConfig();
  if (!ai) {
    services.ai = { ok: false, message: 'No AI provider — set OLLAMA_MODEL or OPENAI_API_KEY' };
  } else if (ai.provider === 'ollama') {
    try {
      const res = await fetch(`${ollamaBaseUrl()}/api/tags`, { signal: AbortSignal.timeout(3000), cache: 'no-store' });
      const data = res.ok ? await res.json() : null;
      const names: string[] = (data?.models || []).map((m: any) => m.name);
      const installed = names.some((n) => n === ai.model || n === `${ai.model}:latest`);
      services.ai = installed
        ? { ok: true, message: `Connected (${ai.label})` }
        : { ok: false, message: `Model "${ai.model}" not installed — run: ollama pull ${ai.model}` };
    } catch {
      services.ai = {
        ok: false,
        message: process.env.VERCEL
          ? 'Ollama runs on your own machine and is not reachable from Vercel — remove OLLAMA_MODEL and set OPENAI_API_KEY (OpenAI or Groq)'
          : `Ollama not reachable at ${ollamaBaseUrl()} — run: ollama serve`,
      };
    }
  } else {
    try {
      const res = await fetch(`${openaiBaseUrl() || 'https://api.openai.com/v1'}/models`, {
        headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
        signal: AbortSignal.timeout(5000),
      });
      services.ai =
        res.status === 401
          ? { ok: false, message: 'Invalid API key — update OPENAI_API_KEY' }
          : res.ok
            ? { ok: true, message: `Connected (${ai.label})` }
            : { ok: false, message: `HTTP ${res.status}` };
    } catch {
      services.ai = { ok: false, message: 'Connection failed' };
    }
  }

  // Check Supabase (database + auth): the deals table must exist.
  const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const sbKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!sbUrl || !sbKey) {
    services.supabase = { ok: false, message: 'Supabase not configured — deals, accounts and saved decks are disabled' };
  } else {
    try {
      const sb = createClient(sbUrl, sbKey, { auth: { persistSession: false } });
      const { error } = await sb.from('deals').select('id', { head: true, count: 'exact' });
      if (!error) {
        services.supabase = { ok: true, message: 'Connected' };
      } else if (/relation|schema cache|does not exist/i.test(error.message)) {
        services.supabase = { ok: false, message: 'Tables missing — run supabase/schema.sql in the Supabase SQL editor' };
      } else {
        services.supabase = { ok: false, message: error.message || 'Query failed' };
      }
    } catch {
      services.supabase = { ok: false, message: 'Connection failed' };
    }
  }

  const allOk = Object.values(services).every(s => s.ok);
  for (const [name, s] of Object.entries(services)) {
    if (!s.ok) console.error(`[health] ${name}: ${s.message}`);
  }
  if (!verbose) {
    // Public callers learn only up/down — never which key is missing or why.
    const summary = Object.fromEntries(
      Object.entries(services).map(([name, s]) => [name, { ok: s.ok, message: s.ok ? 'Operational' : 'Degraded' }])
    );
    return NextResponse.json({ ok: allOk, services: summary });
  }
  return NextResponse.json({ ok: allOk, hosted, verbose: true, services });
}
