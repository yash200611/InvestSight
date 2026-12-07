"use client";

import { useState } from "react";
import { Play, Loader2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { runScreen } from "../../lib/api";

interface ScreenRow {
  symbol: string;
  name: string;
  sector: string;
  marketCap: number;
  price: number;
  changePercent: number;
  peRatio: number;
  evEbitda: number;
  ebitdaMargin: number;
  source: "provider" | "unavailable";
}

const SECTORS = ["All", "Technology", "Financial", "Healthcare", "Energy", "Consumer", "Industrial", "Communication"];

function fmtCap(value: number) {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(0)}M`;
  return "—";
}

export default function StockScreener() {
  const [sector, setSector] = useState("All");
  const [minMarketCap, setMinMarketCap] = useState("");
  const [maxPe, setMaxPe] = useState("");
  const [minMargin, setMinMargin] = useState("");
  const [rows, setRows] = useState<ScreenRow[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRun() {
    setLoading(true);
    setError(null);
    try {
      const data = await runScreen({
        sector: sector === "All" ? undefined : sector,
        minMarketCap: minMarketCap ? Number(minMarketCap) * 1e9 : undefined,
        maxPe: maxPe ? Number(maxPe) : undefined,
        minMargin: minMargin ? Number(minMargin) : undefined,
      });
      setRows(data.rows || []);
    } catch (err: any) {
      setError(err.message || "Screen failed");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card">
      <div className="card-head">
        <div className="section-title">Live Equity Screener</div>
        <span className="badge">Finnhub · live fundamentals</span>
      </div>

      <div className="card-body">
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", marginBottom: 16 }}>
          <div>
            <label className="field-label">Sector</label>
            <select className="select" value={sector} onChange={(e) => setSector(e.target.value)}>
              {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Min market cap ($B)</label>
            <input className="input" type="number" min="0" placeholder="e.g. 50" value={minMarketCap} onChange={(e) => setMinMarketCap(e.target.value)} />
          </div>
          <div>
            <label className="field-label">Max P/E</label>
            <input className="input" type="number" min="0" placeholder="e.g. 30" value={maxPe} onChange={(e) => setMaxPe(e.target.value)} />
          </div>
          <div>
            <label className="field-label">Min EBITDA margin (%)</label>
            <input className="input" type="number" min="0" placeholder="e.g. 20" value={minMargin} onChange={(e) => setMinMargin(e.target.value)} />
          </div>
        </div>

        <button className="btn btn-primary" onClick={handleRun} disabled={loading}>
          {loading ? <Loader2 size={15} className="spin" /> : <Play size={15} />}
          {loading ? "Screening…" : "Run Screen"}
        </button>

        {error && <div style={{ color: "var(--neg)", fontSize: 13, marginTop: 14 }}>{error}</div>}

        {rows && (
          <div style={{ marginTop: 18 }}>
            <div className="meta-row" style={{ marginBottom: 10 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                <span className={`live-dot ${rows.length ? "on" : "off"}`} />
                {rows.length} {rows.length === 1 ? "match" : "matches"}
              </span>
            </div>

            {rows.length === 0 ? (
              <div className="empty">No companies match these filters.</div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="table">
                  <thead>
                    <tr>
                      {["Ticker", "Company", "Sector", "Price", "Chg %", "Mkt Cap", "P/E", "EV/EBITDA", "Margin %"].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const up = r.changePercent >= 0;
                      return (
                        <tr key={r.symbol}>
                          <td className="td-sym mono">{r.symbol}</td>
                          <td style={{ maxWidth: 230, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.name}</td>
                          <td style={{ color: "var(--text-3)" }}>{r.sector}</td>
                          <td className="num">{r.price ? `$${r.price.toFixed(2)}` : "—"}</td>
                          <td>
                            <span className={`chg ${up ? "chg-up" : "chg-down"}`} style={{ padding: "1px 6px" }}>
                              {up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                              {up ? "+" : ""}{r.changePercent.toFixed(2)}%
                            </span>
                          </td>
                          <td className="num">{fmtCap(r.marketCap)}</td>
                          <td className="num">{r.peRatio ? r.peRatio.toFixed(1) : "—"}</td>
                          <td className="num">{r.evEbitda ? r.evEbitda.toFixed(1) : "—"}</td>
                          <td className="num">{r.ebitdaMargin ? r.ebitdaMargin.toFixed(1) : "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
