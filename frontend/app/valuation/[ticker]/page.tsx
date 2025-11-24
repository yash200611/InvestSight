"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { impliedValuation } from "../../../lib/api";
import FootballFieldChart from "../../../components/valuation/football-field-chart";
import SensitivityTable from "../../../components/valuation/sensitivity-table";

export default function ValuationTickerPage() {
  const params = useParams();
  const router = useRouter();
  const ticker = (params.ticker as string)?.toUpperCase();

  const [companyData, setCompanyData] = useState<any>(null);
  const [revenue, setRevenue] = useState<string>("");
  const [ebitda, setEbitda] = useState<string>("");
  const [evEbitda, setEvEbitda] = useState<string>("");
  const [evRevenue, setEvRevenue] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any | null>(null);

  // Auto-fetch company data on mount
  useEffect(() => {
    async function fetchCompanyData() {
      if (!ticker) return;
      
      setLoading(true);
      setError(null);
      
      try {
        const response = await fetch(`/api/company/${ticker}`);
        if (!response.ok) {
          throw new Error('No financial data available for this ticker.');
        }
        
        const data = await response.json();
        setCompanyData(data);
        
        // Auto-populate fields
        setRevenue(data.revenue.toFixed(1));
        setEbitda(data.ebitda.toFixed(1));
        setEvEbitda(data.evToEbitda.toFixed(1));
        setEvRevenue(data.evToRevenue.toFixed(1));
        
        console.log(`[VALUATION] Auto-populated ${ticker}: Revenue=$${data.revenue.toFixed(1)}M, EBITDA=$${data.ebitda.toFixed(1)}M`);
      } catch (err: any) {
        setError(err.message || 'Failed to load company data.');
      } finally {
        setLoading(false);
      }
    }
    
    fetchCompanyData();
  }, [ticker]);

  async function handleCalculate() {
    setError(null);
    setCalculating(true);
    
    try {
      const financials: { revenue?: number; ebitda?: number } = {};
      if (revenue) financials.revenue = Number(revenue) * 1_000_000;
      if (ebitda) financials.ebitda = Number(ebitda) * 1_000_000;

      const multiples: { ev_ebitda?: number; ev_revenue?: number } = {};
      if (evEbitda) multiples.ev_ebitda = Number(evEbitda);
      if (evRevenue) multiples.ev_revenue = Number(evRevenue);

      const data = await impliedValuation({ financials, multiples });
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Valuation calculation failed");
    } finally {
      setCalculating(false);
    }
  }

  if (loading) {
    return (
      <div style={{ padding: "2rem" }}>
        <div style={{ textAlign: "center", paddingTop: "4rem" }}>
          <div style={{ fontSize: 18, color: "#6B7280", marginBottom: 12 }}>
            Loading {ticker} data...
          </div>
          <div style={{ fontSize: 14, color: "#9CA3AF" }}>
            Fetching financials and multiples
          </div>
        </div>
      </div>
    );
  }

  if (error && !companyData) {
    return (
      <div style={{ padding: "2rem" }}>
        <div style={{ textAlign: "center", paddingTop: "4rem" }}>
          <div style={{ fontSize: 18, color: "#EF4444", marginBottom: 12 }}>
            {error}
          </div>
          <button
            onClick={() => router.push('/valuation')}
            style={{
              marginTop: 16,
              padding: "8px 16px",
              fontSize: 14,
              fontWeight: 600,
              color: "#FFFFFF",
              backgroundColor: "#C9A86A",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "2rem" }}>
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <button
            onClick={() => router.push('/valuation')}
            style={{
              padding: "6px 12px",
              fontSize: 13,
              color: "#6B7280",
              backgroundColor: "#F9FAFB",
              border: "1px solid #E5E7EB",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            ← Back
          </button>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "#111827" }}>
            Valuation: {companyData?.name || ticker}
          </h1>
        </div>
        <p style={{ margin: 0, fontSize: 14, color: "#6B7280" }}>
          {companyData?.industry} • Market Cap: ${(companyData?.marketCap || 0).toFixed(1)}M
        </p>
      </div>

      {/* Input Fields */}
      <div style={{
        backgroundColor: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: 12,
        padding: "1.5rem",
        marginBottom: "1.5rem",
      }}>
        <h2 style={{ margin: 0, marginBottom: "1rem", fontSize: 18, fontWeight: 600, color: "#111827" }}>
          Financial Inputs (Pre-filled)
        </h2>
        
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
          {/* Revenue */}
          <div>
            <label style={{ display: "block", marginBottom: 6, fontSize: 13, fontWeight: 600, color: "#374151" }}>
              Revenue (in millions)
            </label>
            <input
              type="number"
              value={revenue}
              onChange={(e) => setRevenue(e.target.value)}
              placeholder="e.g., 10000"
              style={{
                width: "100%",
                padding: "10px 12px",
                fontSize: 14,
                border: "1px solid #D1D5DB",
                borderRadius: 6,
                backgroundColor: "#F9FAFB",
              }}
            />
          </div>

          {/* EBITDA */}
          <div>
            <label style={{ display: "block", marginBottom: 6, fontSize: 13, fontWeight: 600, color: "#374151" }}>
              EBITDA (in millions)
            </label>
            <input
              type="number"
              value={ebitda}
              onChange={(e) => setEbitda(e.target.value)}
              placeholder="e.g., 2500"
              style={{
                width: "100%",
                padding: "10px 12px",
                fontSize: 14,
                border: "1px solid #D1D5DB",
                borderRadius: 6,
                backgroundColor: "#F9FAFB",
              }}
            />
          </div>

          {/* EV/EBITDA Multiple */}
          <div>
            <label style={{ display: "block", marginBottom: 6, fontSize: 13, fontWeight: 600, color: "#374151" }}>
              EV/EBITDA Multiple
            </label>
            <input
              type="number"
              value={evEbitda}
              onChange={(e) => setEvEbitda(e.target.value)}
              placeholder="e.g., 12"
              style={{
                width: "100%",
                padding: "10px 12px",
                fontSize: 14,
                border: "1px solid #D1D5DB",
                borderRadius: 6,
                backgroundColor: "#F9FAFB",
              }}
            />
          </div>

          {/* EV/Revenue Multiple */}
          <div>
            <label style={{ display: "block", marginBottom: 6, fontSize: 13, fontWeight: 600, color: "#374151" }}>
              EV/Revenue Multiple
            </label>
            <input
              type="number"
              value={evRevenue}
              onChange={(e) => setEvRevenue(e.target.value)}
              placeholder="e.g., 3"
              style={{
                width: "100%",
                padding: "10px 12px",
                fontSize: 14,
                border: "1px solid #D1D5DB",
                borderRadius: 6,
                backgroundColor: "#F9FAFB",
              }}
            />
          </div>
        </div>

        <button
          onClick={handleCalculate}
          disabled={calculating}
          style={{
            marginTop: "1.5rem",
            padding: "12px 24px",
            fontSize: 15,
            fontWeight: 600,
            color: "#FFFFFF",
            backgroundColor: calculating ? "#9CA3AF" : "#C9A86A",
            border: "none",
            borderRadius: 8,
            cursor: calculating ? "not-allowed" : "pointer",
          }}
        >
          {calculating ? "Calculating..." : "Run Valuation"}
        </button>
      </div>

      {/* Results */}
      {result && (
        <>
          <FootballFieldChart 
            ranges={result.ranges || []}
            currentValue={result.currentValue}
          />
          <SensitivityTable table={result.sensitivityTable || null} />
        </>
      )}

      {error && result === null && (
        <div style={{
          padding: "1rem",
          backgroundColor: "#FEE2E2",
          border: "1px solid #FCA5A5",
          borderRadius: 8,
          color: "#991B1B",
          fontSize: 14,
        }}>
          {error}
        </div>
      )}
    </div>
  );
}
