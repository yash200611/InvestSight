"use client";

import { useEffect, useState } from "react";

interface IntelligenceData {
  profile: { name: string; ticker: string; sector: string; marketCap: number; logo?: string; weburl?: string };
  quote: { current: number; change: number; changePercent: number; high: number; low: number; open: number };
  financials: { latest: { revenue: number; ebitda: number; netIncome: number; ebitdaMargin: number; netMargin: number } };
  valuation: { peRatio: number; priceToBook: number; evToEbitda: number; evToSales: number };
  performance: { roe: number; roa: number; debtToEquity: number; currentRatio: number };
  peers: string[];
  news: { headline: string; source: string; url: string; datetime: number; summary: string }[];
  aiInsights: string | null;
  aiEnabled?: boolean;
  aiModel?: string | null;
}

function fmtCurrency(n: number): string {
  if (!n || n === 0) return 'N/A';
  if (n >= 1e12) return `$${(n / 1e12).toFixed(1)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  return `$${n.toFixed(0)}`;
}

function fmtPct(n: number): string {
  if (n === 0 || n === undefined) return 'N/A';
  return `${(n * 100).toFixed(1)}%`;
}

function fmtMultiple(n: number): string {
  if (!n || n === 0) return 'N/A';
  return `${n.toFixed(1)}x`;
}

const card: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  borderRadius: 12,
  padding: '1.25rem 1.5rem',
  border: '1px solid #E5E7EB',
  marginBottom: '1.25rem',
};

const label: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 600,
  color: '#9CA3AF',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  marginBottom: 4,
};

const value: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 600,
  color: '#111827',
};

function MetricRow({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${items.length}, 1fr)`, gap: '1rem' }}>
      {items.map(({ label: l, value: v }) => (
        <div key={l}>
          <div style={label}>{l}</div>
          <div style={value}>{v}</div>
        </div>
      ))}
    </div>
  );
}

export default function IntelligencePage() {
  const [ticker, setTicker] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<IntelligenceData | null>(null);
  const [insights, setInsights] = useState<{ status: 'idle' | 'loading' | 'done'; text: string | null; model: string | null }>({ status: 'idle', text: null, model: null });

  async function load(sym: string) {
    if (!sym) return;
    setError(null);
    setData(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/intelligence?symbol=${encodeURIComponent(sym)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load intelligence');
      setData(json);
      if (json.aiEnabled) {
        setInsights({ status: 'loading', text: null, model: json.aiModel ?? null });
        fetch(`/api/intelligence/insights?symbol=${encodeURIComponent(sym)}`)
          .then((r) => r.json())
          .then((d) => setInsights({ status: 'done', text: d.insights ?? null, model: d.model ?? null }))
          .catch(() => setInsights({ status: 'done', text: null, model: null }));
      } else {
        setInsights({ status: 'done', text: null, model: null });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load intelligence');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    load(ticker.trim().toUpperCase());
  }

  // Auto-load when arriving from global search (?symbol=AAPL)
  useEffect(() => {
    const sym = new URLSearchParams(window.location.search).get("symbol");
    if (sym) {
      setTicker(sym.toUpperCase());
      load(sym.toUpperCase());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeColor = data && data.quote.change >= 0 ? '#059669' : '#DC2626';

  return (
    <div style={{ maxWidth: 900 }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.25rem', fontSize: 22, fontWeight: 700, color: '#111827' }}>
          Company Intelligence
        </h2>
        <p style={{ margin: 0, fontSize: 14, color: '#6B7280' }}>
          AI-powered strategic snapshot for any ticker
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <input
          type="text"
          placeholder="Ticker (e.g. AAPL)"
          value={ticker}
          onChange={e => setTicker(e.target.value.toUpperCase())}
          required
          style={{
            flex: 1,
            maxWidth: 220,
            padding: '0.625rem 1rem',
            border: '1px solid #E5E7EB',
            borderRadius: 8,
            fontSize: 14,
            outline: 'none',
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '0.625rem 1.5rem',
            backgroundColor: loading ? '#D1D5DB' : '#C9A86A',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 8,
            fontWeight: 600,
            fontSize: 14,
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Loading...' : 'Analyze'}
        </button>
      </form>

      {error && (
        <div style={{
          padding: '0.875rem 1rem',
          backgroundColor: '#FEE2E2',
          border: '1px solid #FCA5A5',
          borderRadius: 8,
          color: '#991B1B',
          fontSize: 14,
          marginBottom: '1.25rem',
        }}>
          {error}
        </div>
      )}

      {data && (
        <>
          {/* Header */}
          <div style={{ ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: 6 }}>
                {data.profile.logo && (
                  <img
                    src={data.profile.logo}
                    alt=""
                    style={{ width: 36, height: 36, borderRadius: 6, objectFit: 'contain', background: '#F9FAFB', padding: 2 }}
                  />
                )}
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#111827' }}>{data.profile.name}</div>
                  <div style={{ fontSize: 13, color: '#6B7280' }}>{data.profile.ticker} · {data.profile.sector}</div>
                </div>
              </div>
              {data.profile.weburl && (
                <a href={data.profile.weburl} target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: 12, color: '#C9A86A', textDecoration: 'none' }}>
                  {data.profile.weburl.replace(/^https?:\/\//, '')}
                </a>
              )}
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#111827' }}>
                ${data.quote.current?.toFixed(2) || 'N/A'}
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: changeColor }}>
                {data.quote.change >= 0 ? '+' : ''}{data.quote.change?.toFixed(2)}{' '}
                ({data.quote.changePercent >= 0 ? '+' : ''}{data.quote.changePercent?.toFixed(2)}%)
              </div>
              <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 4 }}>
                Market Cap: {fmtCurrency(data.profile.marketCap)}
              </div>
            </div>
          </div>

          {/* Financials + Valuation */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
            <div style={card}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: '1rem' }}>Financials (TTM)</div>
              <MetricRow items={[
                { label: 'Revenue', value: fmtCurrency(data.financials.latest.revenue) },
                { label: 'EBITDA', value: fmtCurrency(data.financials.latest.ebitda) },
                { label: 'Net Income', value: fmtCurrency(data.financials.latest.netIncome) },
              ]} />
              <div style={{ marginTop: '1rem' }}>
                <MetricRow items={[
                  { label: 'EBITDA Margin', value: fmtPct(data.financials.latest.ebitdaMargin) },
                  { label: 'Net Margin', value: fmtPct(data.financials.latest.netMargin) },
                ]} />
              </div>
            </div>
            <div style={card}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: '1rem' }}>Valuation</div>
              <MetricRow items={[
                { label: 'P/E', value: fmtMultiple(data.valuation.peRatio) },
                { label: 'EV/EBITDA', value: fmtMultiple(data.valuation.evToEbitda) },
              ]} />
              <div style={{ marginTop: '1rem' }}>
                <MetricRow items={[
                  { label: 'EV/Sales', value: fmtMultiple(data.valuation.evToSales) },
                  { label: 'P/B', value: fmtMultiple(data.valuation.priceToBook) },
                ]} />
              </div>
            </div>
          </div>

          {/* Performance + Peers */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
            <div style={card}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: '1rem' }}>Performance</div>
              <MetricRow items={[
                { label: 'ROE', value: fmtPct(data.performance.roe) },
                { label: 'ROA', value: fmtPct(data.performance.roa) },
              ]} />
              <div style={{ marginTop: '1rem' }}>
                <MetricRow items={[
                  { label: 'Debt/Equity', value: data.performance.debtToEquity ? data.performance.debtToEquity.toFixed(2) : 'N/A' },
                  { label: 'Current Ratio', value: data.performance.currentRatio ? data.performance.currentRatio.toFixed(2) : 'N/A' },
                ]} />
              </div>
            </div>
            <div style={card}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: '1rem' }}>Peer Companies</div>
              {data.peers.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {data.peers.map(peer => (
                    <span key={peer} style={{
                      padding: '4px 12px',
                      backgroundColor: '#F3F4F6',
                      borderRadius: 999,
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#374151',
                    }}>
                      {peer}
                    </span>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 13, color: '#9CA3AF' }}>No peer data available</div>
              )}
            </div>
          </div>

          {/* AI Insights */}
          <div style={card}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 16 }}>✦</span>
              AI Strategic Insights
            </div>
            <div style={{ fontSize: 14, color: insights.text ? '#374151' : '#9CA3AF', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
              {insights.status === 'loading'
                ? `Generating analysis${insights.model ? ` with ${insights.model}` : ''}…`
                : insights.text ||
                  (data.aiEnabled
                    ? 'The AI model did not return an analysis — try again.'
                    : (process.env.NODE_ENV !== 'production'
                      ? 'AI insights are off — set OLLAMA_MODEL (local) or OPENAI_API_KEY to enable generated analysis.'
                      : 'AI commentary is not enabled for this deployment. All figures above are sourced data.'))}
            </div>
            {insights.status === 'done' && insights.text && insights.model && (
              <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 8 }}>Generated by {insights.model} from the figures above</div>
            )}
          </div>

          {/* News */}
          {data.news.length > 0 && (
            <div style={card}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: '1rem' }}>Recent News</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                {data.news.slice(0, 5).map((item, i) => (
                  <div key={i} style={{ borderBottom: i < 4 ? '1px solid #F3F4F6' : 'none', paddingBottom: i < 4 ? '0.875rem' : 0 }}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: 14, fontWeight: 600, color: '#111827', textDecoration: 'none', lineHeight: 1.4 }}
                    >
                      {item.headline}
                    </a>
                    <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 4 }}>
                      {item.source} · {new Date(item.datetime * 1000).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
