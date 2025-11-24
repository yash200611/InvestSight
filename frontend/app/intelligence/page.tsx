"use client";

import { useState } from "react";
import { getCompany, strategicAnalysis } from "../../lib/api";

export default function IntelligencePage() {
  const [ticker, setTicker] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [company, setCompany] = useState<any | null>(null);
  const [analysis, setAnalysis] = useState<any | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const c = await getCompany(ticker);
      setCompany(c);
      const a = await strategicAnalysis({
        prompt: `Strategic overview and key considerations for ${ticker}`,
        context: { ticker, company: c },
      });
      setAnalysis(a);
    } catch (err: any) {
      setError(err.message || "Failed to load intelligence");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2>Company Intelligence</h2>
      <p>Quick snapshot and strategic narrative for a ticker.</p>

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "0.5rem", margin: "1rem 0" }}>
        <input
          type="text"
          placeholder="Ticker (e.g. AAPL)"
          value={ticker}
          onChange={(e) => setTicker(e.target.value.toUpperCase())}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? "Loading..." : "Load"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {company && (
        <section style={{ marginTop: "1rem" }}>
          <h3>Snapshot</h3>
          <pre style={{ background: "#f5f5f5", padding: "1rem", maxWidth: 800, overflowX: "auto" }}>
            {JSON.stringify(company, null, 2)}
          </pre>
        </section>
      )}

      {analysis && (
        <section style={{ marginTop: "1rem" }}>
          <h3>Strategic Analysis</h3>
          <pre style={{ background: "#f5f5f5", padding: "1rem", maxWidth: 800, overflowX: "auto" }}>
            {JSON.stringify(analysis, null, 2)}
          </pre>
        </section>
      )}
    </div>
  );
}
