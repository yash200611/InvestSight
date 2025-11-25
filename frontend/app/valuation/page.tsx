"use client";

import { useState } from "react";
import { impliedValuation, getCompanyForValuation, searchCompanies } from "../../lib/api";
import FootballFieldChart from "../../components/valuation/football-field-chart";
import SensitivityTable from "../../components/valuation/sensitivity-table";

export default function ValuationPage() {
  const [ticker, setTicker] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [revenue, setRevenue] = useState<string>("");
  const [ebitda, setEbitda] = useState<string>("");
  const [evEbitda, setEvEbitda] = useState<string>("");
  const [evRevenue, setEvRevenue] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [loadingAuto, setLoadingAuto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any | null>(null);

  async function handleSearchCompany(query: string) {
    setSearchQuery(query);
    if (query.length < 1) {
      setSearchResults([]);
      return;
    }
    try {
      const results = await searchCompanies(query);
      setSearchResults(results || []);
    } catch (err) {
      console.error('Search failed:', err);
    }
  }

  async function handleSelectCompany(selectedTicker: string, companyName: string) {
    setTicker(selectedTicker);
    setSearchQuery(companyName);
    setSearchResults([]);
    setLoadingAuto(true);
    setError(null);

    try {
      const data = await getCompanyForValuation(selectedTicker);
      // Auto-populate fields with data in millions
      setRevenue(((data.revenue || 0) / 1_000_000).toFixed(1));
      setEbitda(((data.ebitda || 0) / 1_000_000).toFixed(1));
      setEvEbitda((data.suggestedEvEbitda || 12).toFixed(1));
      setEvRevenue((data.suggestedEvRevenue || 3).toFixed(1));
    } catch (err: any) {
      setError("Failed to auto-populate financials");
    } finally {
      setLoadingAuto(false);
    }
  }

  async function handleSubmit() {
    setError(null);
    setLoading(true);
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
      setError(err.message || "Valuation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div style={{ marginBottom: "1.5rem" }}>
        <p style={{ margin: 0, fontSize: 14, color: "#6B7280" }}>
          Use trading and transaction comps to derive valuation ranges
        </p>
      </div>

      {/* Company Search */}
      <div style={{ marginBottom: "1.5rem", position: "relative" }}>
        <input
          type="text"
          placeholder="Search ticker or company name (e.g., AAPL)..."
          value={searchQuery}
          onChange={(e) => handleSearchCompany(e.target.value)}
          style={{
            width: "100%",
            padding: "0.75rem 1rem",
            border: "1px solid #E5E7EB",
            borderRadius: 8,
            fontSize: 14,
            outline: "none",
          }}
        />
        {searchResults.length > 0 && (
          <div style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            backgroundColor: "#FFFFFF",
            border: "1px solid #E5E7EB",
            borderRadius: 8,
            marginTop: 4,
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
            zIndex: 10,
            maxHeight: 300,
            overflowY: "auto",
          }}>
            {searchResults.map((c) => (
              <div
                key={c.symbol}
                onClick={() => handleSelectCompany(c.symbol, c.name)}
                style={{
                  padding: "0.75rem 1rem",
                  cursor: "pointer",
                  borderBottom: "1px solid #F3F4F6",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#F9FAFB"; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#FFFFFF"; }}
              >
                <div style={{ fontWeight: 600, color: "#111827" }}>{c.symbol}</div>
                <div style={{ fontSize: 12, color: "#6B7280" }}>{c.name}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {loadingAuto && (
        <div style={{ padding: "0.75rem 1rem", backgroundColor: "#EFF6FF", border: "1px solid #BFDBFE", borderRadius: 8, marginBottom: "1rem" }}>
          <div style={{ color: "#1E40AF", fontSize: 14 }}>Loading company data...</div>
        </div>
      )}

      {error && (
        <div style={{ padding: "0.75rem 1rem", backgroundColor: "#FEE2E2", border: "1px solid #FCA5A5", borderRadius: 8, marginBottom: "1rem" }}>
          <div style={{ color: "#991B1B", fontSize: 14 }}>{error}</div>
        </div>
      )}

      {/* Three-column layout */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "1.5rem", marginBottom: "1.5rem" }}>
        {/* Column 1: Inputs */}
        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 12,
            padding: "1.5rem",
            border: "1px solid #E5E7EB",
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: "1rem", color: "#111827" }}>
            Company Financials
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <div>
              <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 4 }}>
                Revenue (in millions)
              </label>
              <input
                type="number"
                value={revenue}
                onChange={(e) => setRevenue(e.target.value)}
                placeholder="50"
                style={{
                  width: "100%",
                  padding: "0.5rem 0.75rem",
                  border: "1px solid #E5E7EB",
                  borderRadius: 6,
                  fontSize: 14,
                  textAlign: "right",
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 4 }}>
                EBITDA (in millions)
              </label>
              <input
                type="number"
                value={ebitda}
                onChange={(e) => setEbitda(e.target.value)}
                placeholder="12"
                style={{
                  width: "100%",
                  padding: "0.5rem 0.75rem",
                  border: "1px solid #E5E7EB",
                  borderRadius: 6,
                  fontSize: 14,
                  textAlign: "right",
                }}
              />
            </div>
          </div>
        </div>

        {/* Column 2: Multiples */}
        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 12,
            padding: "1.5rem",
            border: "1px solid #E5E7EB",
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: "1rem", color: "#111827" }}>
            Multiples
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <div>
              <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 4 }}>
                EV/EBITDA Multiple
              </label>
              <input
                type="number"
                value={evEbitda}
                onChange={(e) => setEvEbitda(e.target.value)}
                placeholder="12.5"
                style={{
                  width: "100%",
                  padding: "0.5rem 0.75rem",
                  border: "1px solid #E5E7EB",
                  borderRadius: 6,
                  fontSize: 14,
                  textAlign: "right",
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 4 }}>
                EV/Revenue Multiple
              </label>
              <input
                type="number"
                value={evRevenue}
                onChange={(e) => setEvRevenue(e.target.value)}
                placeholder="6.5"
                style={{
                  width: "100%",
                  padding: "0.5rem 0.75rem",
                  border: "1px solid #E5E7EB",
                  borderRadius: 6,
                  fontSize: 14,
                  textAlign: "right",
                }}
              />
            </div>
          </div>
        </div>

        {/* Column 3: Output Preview */}
        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 12,
            padding: "1.5rem",
            border: "1px solid #E5E7EB",
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: "1rem", color: "#111827" }}>
            Actions
          </div>
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              width: "100%",
              padding: "0.75rem 1rem",
              backgroundColor: !loading ? "#C9A86A" : "#D1D5DB",
              color: "#FFFFFF",
              border: "none",
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 14,
              cursor: !loading ? "pointer" : "not-allowed",
            }}
          >
            {loading ? "Calculating..." : "Run Valuation"}
          </button>
          {error && (
            <div
              style={{
                marginTop: "1rem",
                padding: "0.5rem",
                backgroundColor: "#FEE2E2",
                borderRadius: 6,
                fontSize: 12,
                color: "#991B1B",
              }}
            >
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div>
          <div
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              padding: "1.5rem",
              border: "2px solid #C9A86A",
              marginBottom: "1.5rem",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 12, color: "#6B7280", marginBottom: 4, textTransform: "uppercase" }}>
              Implied Enterprise Value Range
            </div>
            <div style={{ fontSize: 36, fontWeight: 700, color: "#111827" }}>
              ${result.valuation_range?.low || 0}M - ${result.valuation_range?.high || 0}M
            </div>
          </div>

          <FootballFieldChart
            ranges={[
              { label: "Trading Comps", low: result.valuation_range?.low || 0, high: result.valuation_range?.high || 0, color: "#C9A86A" },
              { label: "Transaction Comps", low: (result.valuation_range?.low || 0) * 1.1, high: (result.valuation_range?.high || 0) * 1.2, color: "#6B7280" },
            ]}
          />

          <SensitivityTable table={result.sensitivity_table} />
        </div>
      )}
    </div>
  );
}
