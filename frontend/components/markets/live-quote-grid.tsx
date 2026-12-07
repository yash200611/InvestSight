"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { getMarketData } from "../../lib/api";
import type { MarketSymbol } from "../../lib/markets-config";

interface LiveQuote {
  symbol: string;
  current: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  source: "provider" | "unavailable";
}

function fmtPrice(value: number) {
  if (value >= 1000) return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return value.toFixed(2);
}

function DayRange({ low, high, current }: { low: number; high: number; current: number }) {
  const span = high - low;
  const pct = span > 0 ? Math.min(100, Math.max(0, ((current - low) / span) * 100)) : 50;
  return (
    <div style={{ marginTop: 14 }}>
      <div className="spark">
        <div className="spark-dot" style={{ left: `${pct}%` }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, color: "var(--text-3)", fontSize: 11 }} className="mono">
        <span>{fmtPrice(low)}</span>
        <span>{fmtPrice(high)}</span>
      </div>
    </div>
  );
}

export default function LiveQuoteGrid({ symbols, refreshMs = 30000 }: { symbols: MarketSymbol[]; refreshMs?: number }) {
  const [quotes, setQuotes] = useState<Record<string, LiveQuote>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [asOf, setAsOf] = useState<number | null>(null);

  const symbolKey = symbols.map((s) => s.symbol).join(",");

  useEffect(() => {
    let active = true;
    const keys = symbols.map((s) => s.symbol);

    async function load() {
      try {
        const data = await getMarketData(keys);
        if (!active) return;
        const map: Record<string, LiveQuote> = {};
        for (const q of data.quotes || []) map[q.symbol] = q;
        setQuotes(map);
        setAsOf(data.asOf || null);
        setError(null);
      } catch (err: any) {
        if (active) setError(err.message || "Failed to load market data");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    const id = setInterval(load, refreshMs);
    return () => { active = false; clearInterval(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbolKey, refreshMs]);

  const values = Object.values(quotes);
  const isLive = values.some((q) => q.source === "provider");

  return (
    <div>
      <div className="meta-row" style={{ marginBottom: 12 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
          <span className={`live-dot ${isLive ? "on" : "off"}`} />
          {isLive ? "Live" : loading ? "Loading…" : "Unavailable"}
        </span>
        {asOf && <span>Updated {new Date(asOf).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>}
        <span>· {Math.round(refreshMs / 1000)}s refresh</span>
      </div>

      {error && <div style={{ color: "var(--neg)", fontSize: 13, marginBottom: 10 }}>{error}</div>}

      <div className="quote-grid">
        {symbols.map((meta) => {
          const q = quotes[meta.symbol];
          const unavailable = !q || q.source !== "provider" || !q.current;
          const up = (q?.changePercent ?? 0) >= 0;
          return (
            <div key={meta.symbol} className="quote-tile">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                <div style={{ minWidth: 0 }}>
                  <div className="quote-name">{meta.name}</div>
                  <div className="quote-detail">{meta.detail}</div>
                </div>
                {!unavailable && (
                  <span className={`chg ${up ? "chg-up" : "chg-down"}`}>
                    {up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                    {up ? "+" : ""}{q.changePercent.toFixed(2)}%
                  </span>
                )}
              </div>

              {unavailable ? (
                loading && !q ? (
                  <div className="skel" style={{ height: 28, width: "60%", marginTop: 16 }} />
                ) : (
                  <div style={{ marginTop: 16, color: "var(--text-3)", fontSize: 13 }}>Unavailable</div>
                )
              ) : (
                <>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
                    <span className="quote-price">{fmtPrice(q.current)}</span>
                    <span className="mono" style={{ fontSize: 12.5, color: up ? "var(--pos)" : "var(--neg)" }}>
                      {up ? "+" : ""}{q.change.toFixed(2)}
                    </span>
                  </div>
                  <DayRange low={q.low} high={q.high} current={q.current} />
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
