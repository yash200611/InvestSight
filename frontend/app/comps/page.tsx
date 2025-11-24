"use client";

import { useState } from "react";
import { searchCompanies, generateComps, getCompany } from "../../lib/api";
import CompanySnapshotCard from "../../components/comps/company-snapshot-card";
import CompsTable from "../../components/comps/comps-table";
import CompsSummary from "../../components/comps/comps-summary";

interface CompanySearchResult {
  ticker?: string;
  symbol?: string;
  name?: string;
  companyName?: string;
  sector?: string;
  industry?: string;
  exchange?: string;
  exchangeShortName?: string;
  marketCap?: number;
  marketCapFormatted?: string;
  description?: string;
  score?: number;
  isExactMatch?: boolean;
}

export default function CompsPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CompanySearchResult[]>([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [loadingGenerate, setLoadingGenerate] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<any | null>(null);
  const [compsResult, setCompsResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeers, setSelectedPeers] = useState<string[]>([]);

  async function handleSearch(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!query || query.trim().length < 1) {
      setResults([]);
      return;
    }
    setError(null);
    setLoadingSearch(true);
    try {
      const data = await searchCompanies(query.trim());
      if (Array.isArray(data)) {
        setResults(data);
      } else {
        setResults([]);
        setError("No companies found");
      }
    } catch (err: any) {
      console.error("Search error:", err);
      setError(err.message || "Search failed. Please try again.");
      setResults([]);
    } finally {
      setLoadingSearch(false);
    }
  }

  async function handleSelectCompany(ticker: string) {
    try {
      const company = await getCompany(ticker);
      setSelectedCompany(company);
      setResults([]);
      setQuery("");
    } catch (err: any) {
      setError("Failed to load company details");
    }
  }

  async function handleGenerate() {
    if (!selectedCompany) return;
    setError(null);
    setLoadingGenerate(true);
    try {
      const data = await generateComps({
        ticker: selectedCompany.ticker,
        custom_peers: selectedPeers.length > 0 ? selectedPeers : undefined,
      });
      setCompsResult(data);
    } catch (err: any) {
      setError("Comps generation failed");
    } finally {
      setLoadingGenerate(false);
    }
  }

  const togglePeer = (ticker: string) => {
    setSelectedPeers((prev) =>
      prev.includes(ticker) ? prev.filter((t) => t !== ticker) : [...prev, ticker]
    );
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <p style={{ margin: 0, fontSize: 14, color: "#6B7280" }}>
            Generate valuation multiples in minutes
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button
            onClick={handleGenerate}
            disabled={!selectedCompany || loadingGenerate}
            style={{
              padding: "0.5rem 1.25rem",
              backgroundColor: selectedCompany && !loadingGenerate ? "#C9A86A" : "#D1D5DB",
              color: "#FFFFFF",
              border: "none",
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 14,
              cursor: selectedCompany && !loadingGenerate ? "pointer" : "not-allowed",
            }}
          >
            {loadingGenerate ? "Generating..." : "Generate Comps"}
          </button>
          <button
            style={{
              padding: "0.5rem 1.25rem",
              backgroundColor: "#FFFFFF",
              color: "#374151",
              border: "1px solid #E5E7EB",
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Export Excel
          </button>
        </div>
      </div>

      {/* Company Search */}
      <div style={{ marginBottom: "1.5rem", position: "relative" }}>
        <input
          type="text"
          placeholder="Search ticker or company name (e.g., AAPL, Apple)..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            // Auto-search as user types
            const value = e.target.value;
            if (value.length >= 1) {
              clearTimeout((window as any).searchTimeout);
              (window as any).searchTimeout = setTimeout(() => {
                handleSearch();
              }, 300);
            } else {
              setResults([]);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSearch();
            }
          }}
          style={{
            width: "100%",
            padding: "0.75rem 1rem 0.75rem 3rem",
            border: "1px solid #E5E7EB",
            borderRadius: 8,
            fontSize: 14,
            outline: "none",
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = "#C9A86A";
          }}
          onBlur={(e) => {
            // Capture currentTarget before setTimeout
            const target = e.currentTarget;
            // Delay to allow click on results
            setTimeout(() => {
              target.style.borderColor = "#E5E7EB";
            }, 200);
          }}
        />
        <svg
          style={{
            position: "absolute",
            left: "1rem",
            top: "50%",
            transform: "translateY(-50%)",
            width: 16,
            height: 16,
            color: "#9CA3AF",
          }}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        {loadingSearch && (
          <div style={{
            position: "absolute",
            right: "1rem",
            top: "50%",
            transform: "translateY(-50%)",
            fontSize: 12,
            color: "#6B7280",
          }}>
            Searching...
          </div>
        )}
        {results.length > 0 && (
          <div
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              backgroundColor: "#FFFFFF",
              border: "1px solid #E5E7EB",
              borderRadius: 8,
              marginTop: 4,
              boxShadow: "0 8px 16px -4px rgba(0, 0, 0, 0.1)",
              zIndex: 10,
              maxHeight: 400,
              overflowY: "auto",
            }}
          >
            {results.map((c, idx) => (
              <div
                key={`${c.symbol || c.ticker}-${idx}`}
                style={{
                  padding: "1rem 1.25rem",
                  cursor: "pointer",
                  borderBottom: idx < results.length - 1 ? "1px solid #F3F4F6" : "none",
                  transition: "background-color 0.15s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#F9FAFB";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#FFFFFF";
                }}
              >
                {/* Company Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5, flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, fontSize: 16, color: "#111827" }}>
                        {c.symbol || c.ticker}
                      </span>
                      {c.isExactMatch && (
                        <span style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: "3px 8px",
                          backgroundColor: "#10B981",
                          color: "#FFFFFF",
                          borderRadius: 4,
                          letterSpacing: "0.5px",
                        }}>
                          EXACT MATCH
                        </span>
                      )}
                      {c.exchangeShortName && (
                        <span style={{
                          fontSize: 10,
                          fontWeight: 600,
                          padding: "2px 7px",
                          backgroundColor: "#EFF6FF",
                          color: "#1E40AF",
                          borderRadius: 4,
                        }}>
                          {c.exchangeShortName}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 14, color: "#374151", fontWeight: 500, marginBottom: 2 }}>
                      {c.companyName || c.name}
                    </div>
                  </div>
                  {c.marketCapFormatted && (
                    <div style={{ textAlign: "right", minWidth: 90 }}>
                      <div style={{ fontSize: 10, color: "#9CA3AF", marginBottom: 3, textTransform: "uppercase", letterSpacing: "0.5px" }}>Market Cap</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#059669" }}>{c.marketCapFormatted}</div>
                    </div>
                  )}
                </div>

                {/* Industry & Exchange Info */}
                {c.industry && c.industry !== 'N/A' && (
                  <div style={{ marginBottom: 10, marginTop: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                        <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                        <line x1="12" y1="22.08" x2="12" y2="12"></line>
                      </svg>
                      <span style={{
                        fontSize: 12,
                        color: "#6B7280",
                        fontWeight: 500,
                      }}>
                        {c.industry}
                      </span>
                      {c.exchange && c.exchange !== 'US' && (
                        <>
                          <span style={{ color: "#D1D5DB" }}>•</span>
                          <span style={{ fontSize: 11, color: "#9CA3AF" }}>{c.exchange}</span>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Quick Actions */}
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const ticker = c.symbol || c.ticker;
                      if (ticker) window.location.href = `/comps/${ticker}`;
                    }}
                    style={{
                      flex: 1,
                      padding: "6px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#FFFFFF",
                      backgroundColor: "#C9A86A",
                      border: "none",
                      borderRadius: 6,
                      cursor: "pointer",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#B89858";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#C9A86A";
                    }}
                  >
                    View Comps
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const ticker = c.symbol || c.ticker;
                      if (ticker) window.location.href = `/valuation/${ticker}`;
                    }}
                    style={{
                      flex: 1,
                      padding: "6px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#374151",
                      backgroundColor: "#FFFFFF",
                      border: "1px solid #E5E7EB",
                      borderRadius: 6,
                      cursor: "pointer",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#F9FAFB";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#FFFFFF";
                    }}
                  >
                    Valuation
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const ticker = c.symbol || c.ticker;
                      if (ticker) window.location.href = `/pitch/${ticker}`;
                    }}
                    style={{
                      padding: "6px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#374151",
                      backgroundColor: "#FFFFFF",
                      border: "1px solid #E5E7EB",
                      borderRadius: 6,
                      cursor: "pointer",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#F9FAFB";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#FFFFFF";
                    }}
                  >
                    Pitch
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div style={{ padding: "0.75rem 1rem", backgroundColor: "#FEE2E2", border: "1px solid #FCA5A5", borderRadius: 8, marginBottom: "1rem" }}>
          <div style={{ color: "#991B1B", fontSize: 14 }}>{error}</div>
        </div>
      )}

      {/* Two-panel layout */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginBottom: "1.5rem" }}>
        <CompanySnapshotCard company={selectedCompany} />
        
        {/* Peer Selection Panel */}
        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 12,
            padding: "1.5rem",
            border: "1px solid #E5E7EB",
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: "1rem", color: "#111827" }}>
            Peer Selection
          </div>
          <div style={{ marginBottom: "1rem" }}>
            <div style={{ fontSize: 12, color: "#6B7280", marginBottom: 8 }}>AI-Recommended Peers</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {["MSFT", "GOOGL", "AMZN", "META"].map((ticker) => {
                const selected = selectedPeers.includes(ticker);
                return (
                  <button
                    key={ticker}
                    onClick={() => togglePeer(ticker)}
                    style={{
                      padding: "0.35rem 0.75rem",
                      backgroundColor: selected ? "#C9A86A" : "#F3F4F6",
                      color: selected ? "#FFFFFF" : "#374151",
                      border: "none",
                      borderRadius: 999,
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {ticker}
                  </button>
                );
              })}
            </div>
          </div>
          <div style={{ fontSize: 12, color: "#6B7280", marginTop: "1rem" }}>
            {selectedPeers.length > 0
              ? `${selectedPeers.length} peer(s) selected`
              : "Select peers or use default set"}
          </div>
        </div>
      </div>

      {/* Comps Table */}
      <CompsTable peers={compsResult?.peers || []} />

      {/* Summary */}
      {compsResult?.summary && <CompsSummary summary={compsResult.summary} />}
    </div>
  );
}

