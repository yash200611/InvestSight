import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

interface ServiceStatus {
  ok: boolean;
  message: string;
}

export async function GET() {
  const services: Record<string, ServiceStatus> = {};

  // Check Finnhub
  const finnhubKey = process.env.FINNHUB_API_KEY;
  if (!finnhubKey) {
    services.finnhub = { ok: false, message: 'FINNHUB_API_KEY not configured' };
  } else {
    try {
      const res = await fetch(
        `https://finnhub.io/api/v1/stock/profile2?symbol=AAPL&token=${finnhubKey}`,
        { signal: AbortSignal.timeout(5000) }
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

  // Check OpenAI
  const openaiKey = process.env.OPENAI_API_KEY;
  if (!openaiKey) {
    services.openai = { ok: false, message: 'OPENAI_API_KEY not configured' };
  } else {
    try {
      const res = await fetch('https://api.openai.com/v1/models', {
        headers: { Authorization: `Bearer ${openaiKey}` },
        signal: AbortSignal.timeout(5000),
      });
      if (res.status === 401) {
        services.openai = { ok: false, message: 'Invalid API key — update OPENAI_API_KEY' };
      } else if (!res.ok) {
        services.openai = { ok: false, message: `HTTP ${res.status}` };
      } else {
        services.openai = { ok: true, message: 'Connected' };
      }
    } catch {
      services.openai = { ok: false, message: 'Connection failed' };
    }
  }

  // Check Supabase
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) {
    services.supabase = { ok: false, message: 'Supabase env vars not configured' };
  } else {
    try {
      const res = await fetch(`${supabaseUrl}/rest/v1/`, {
        headers: { apikey: supabaseKey },
        signal: AbortSignal.timeout(5000),
      });
      // 400 = connected but no table specified, that's fine
      if (res.ok || res.status === 400) {
        services.supabase = { ok: true, message: 'Connected' };
      } else if (res.status === 401 || res.status === 403) {
        services.supabase = { ok: false, message: 'Invalid key — update NEXT_PUBLIC_SUPABASE_ANON_KEY' };
      } else {
        services.supabase = { ok: false, message: `HTTP ${res.status} — project may be paused` };
      }
    } catch {
      services.supabase = { ok: false, message: 'Connection failed — visit supabase.com to resume project' };
    }
  }

  const allOk = Object.values(services).every(s => s.ok);
  return NextResponse.json({ ok: allOk, services });
}
