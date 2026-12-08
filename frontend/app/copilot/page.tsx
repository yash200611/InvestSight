"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, Send, User } from "lucide-react";
import { askCopilot, type CopilotMessage } from "../../lib/api";

const SUGGESTIONS = [
  "Compare NVDA and AMD on valuation and margins",
  "Write a short buy-side memo on MSFT",
  "What are the key risks for TSLA right now?",
  "Is JPM cheap relative to BAC and GS?",
];

interface Turn extends CopilotMessage {
  sources?: { ticker: string; name: string }[];
  model?: string;
}

export default function CopilotPage() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns, loading]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || loading) return;
    const next: Turn[] = [...turns, { role: "user", content: question }];
    setTurns(next);
    setInput("");
    setError(null);
    setLoading(true);
    try {
      const res = await askCopilot({ messages: next.map(({ role, content }) => ({ role, content })) });
      setTurns([...next, { role: "assistant", content: res.answer, sources: res.sources, model: res.model }]);
    } catch (err: any) {
      setError(err.message || "Copilot request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page" style={{ maxWidth: 900, margin: "0 auto" }}>
      <div className="page-head">
        <div>
          <h1 className="page-title">AI Copilot</h1>
          <p className="page-sub">
            Ask about any US-listed company. Mention tickers (e.g. NVDA or $AAPL) and the copilot pulls live price, fundamentals and
            headlines before answering.
          </p>
        </div>
      </div>

      <div className="card card-pad" style={{ minHeight: 420, display: "flex", flexDirection: "column", gap: 14 }}>
        {!turns.length && (
          <div style={{ display: "grid", gap: 8 }}>
            <div className="field-label">Try asking</div>
            <div className="grid grid-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} className="btn btn-ghost" style={{ justifyContent: "flex-start", textAlign: "left" }} onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {turns.map((t, i) => (
          <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: t.role === "user" ? "var(--surface-2)" : "var(--brand-soft)", color: t.role === "user" ? "var(--text-2)" : "var(--brand)" }}>
              {t.role === "user" ? <User size={15} /> : <Bot size={15} />}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.6, color: "var(--text)" }}>{t.content}</div>
              {t.model && <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 6 }}>Answered by {t.model}</div>}
              {t.sources && t.sources.length > 0 && (
                <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ fontSize: 11.5, color: "var(--text-3)" }}>Live data used:</span>
                  {t.sources.map((s) => (
                    <Link key={s.ticker} href={`/comps/${s.ticker}`} className="badge badge-brand">{s.ticker}</Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && <div style={{ color: "var(--text-3)", fontSize: 13 }}>Pulling live data and running the model… (local models can take 10–30 s)</div>}
        {error && <div style={{ background: "var(--neg-soft)", color: "var(--neg)", padding: "10px 12px", borderRadius: 8, fontSize: 13 }}>{error}</div>}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        style={{ display: "flex", gap: 8, marginTop: 12 }}
      >
        <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about a company, sector or deal…" maxLength={2000} />
        <button className="btn btn-primary" type="submit" disabled={loading || !input.trim()}>
          <Send size={15} /> Ask
        </button>
      </form>
      <p style={{ fontSize: 11.5, color: "var(--text-3)", marginTop: 8 }}>AI-generated analysis for research purposes only — not investment advice.</p>
    </div>
  );
}
