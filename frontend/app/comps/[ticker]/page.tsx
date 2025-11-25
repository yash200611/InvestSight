"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { generateComps } from "../../../lib/api";
import CompanySnapshotCard from "../../../components/comps/company-snapshot-card";
import CompsTable from "../../../components/comps/comps-table";
import CompsSummary from "../../../components/comps/comps-summary";

export default function CompsTickerPage() {
  const params = useParams();
  const router = useRouter();
  const ticker = (params.ticker as string)?.toUpperCase();

  const [companyData, setCompanyData] = useState<any>(null);
  const [compsResult, setCompsResult] = useState<any>(null);
  const [activePeers, setActivePeers] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-fetch company data and generate comps on mount
  useEffect(() => {
    async function fetchAndGenerateComps() {
      if (!ticker) return;

      setLoading(true);
      setError(null);

      try {
        // Fetch company data
        const response = await fetch(`/api/company/${ticker}`);
        if (!response.ok) {
          throw new Error('No financial data available for this ticker.');
        }

        const data = await response.json();
        setCompanyData(data);
        setActivePeers(data.recommendedPeers || []);

        console.log(`[COMPS] Auto-loaded ${ticker}: ${data.name}`);

        // Auto-generate comps with recommended peers
        setGenerating(true);
        const compsData = await generateComps({
          ticker: ticker,
          custom_peers: data.recommendedPeers || [],
        });
        setCompsResult(compsData);

        console.log(`[COMPS] Generated comps for ${ticker}`);
      } catch (err: any) {
        setError(err.message || 'Failed to load company data.');
      } finally {
        setLoading(false);
        setGenerating(false);
      }
    }

    fetchAndGenerateComps();
  }, [ticker]);

  async function handleRegenerateComps(customPeers?: string[]) {
    setGenerating(true);
    setError(null);

    try {
      const peersToUse = customPeers || activePeers;
      const compsData = await generateComps({
        ticker: ticker,
        custom_peers: peersToUse,
      });
      setCompsResult(compsData);
    } catch (err: any) {
      setError(err.message || 'Failed to generate comps.');
    } finally {
      setGenerating(false);
    }
  }

  function handleTogglePeer(peer: string) {
    let newPeers;
    if (activePeers.includes(peer)) {
      newPeers = activePeers.filter(p => p !== peer);
    } else {
      newPeers = [...activePeers, peer];
    }
    setActivePeers(newPeers);
    handleRegenerateComps(newPeers);
  }

  if (loading) {
    return (
      <div style={{ padding: "2rem" }}>
        <div style={{ textAlign: "center", paddingTop: "4rem" }}>
          <div style={{ fontSize: 18, color: "#6B7280", marginBottom: 12 }}>
            Loading {ticker} data...
          </div>
          <div style={{ fontSize: 14, color: "#9CA3AF" }}>
            Fetching company profile and generating comps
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
            onClick={() => router.push('/comps')}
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
            onClick={() => router.push('/comps')}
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
            Comps Analysis: {companyData?.name || ticker}
          </h1>
        </div>
        <p style={{ margin: 0, fontSize: 14, color: "#6B7280" }}>
          {companyData?.industry} • Revenue: ${companyData?.revenue.toFixed(1)}M • EBITDA: ${companyData?.ebitda.toFixed(1)}M
        </p>
      </div>

      {/* Company Snapshot */}
      {companyData && (
        <div style={{ marginBottom: "2rem" }}>
          <CompanySnapshotCard
            company={{
              ticker: ticker,
              name: companyData.name,
              sector: companyData.sector,
              industry: companyData.industry,
              marketCap: companyData.marketCap * 1_000_000, // Convert back to actual value
              revenue: companyData.revenue * 1_000_000,
              ebitda: companyData.ebitda * 1_000_000,
              enterpriseValue: companyData.enterpriseValue * 1_000_000,
              netIncome: companyData.netIncome * 1_000_000,
              growth: companyData.growth,
            }}
          />
        </div>
      )}

      {/* Recommended Peers */}
      {companyData?.recommendedPeers && companyData.recommendedPeers.length > 0 && (
        <div style={{
          backgroundColor: "#F0F9FF",
          border: "1px solid #BAE6FD",
          borderRadius: 8,
          padding: "1rem",
          marginBottom: "1.5rem",
        }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#0369A1", marginBottom: 8 }}>
            Select Peers for Comparison:
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {companyData.recommendedPeers.map((peer: string) => {
              const isActive = activePeers.includes(peer);
              return (
                <button
                  key={peer}
                  onClick={() => handleTogglePeer(peer)}
                  style={{
                    padding: "6px 12px",
                    fontSize: 12,
                    fontWeight: 600,
                    backgroundColor: isActive ? "#0284C7" : "#FFFFFF",
                    color: isActive ? "#FFFFFF" : "#0369A1",
                    border: isActive ? "1px solid #0284C7" : "1px solid #BAE6FD",
                    borderRadius: 20,
                    cursor: "pointer",
                    transition: "all 0.2s",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  {peer}
                  {isActive && <span>✓</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Generating State */}
      {generating && !compsResult && (
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <div style={{ fontSize: 16, color: "#6B7280", marginBottom: 8 }}>
            Generating comps analysis...
          </div>
          <div style={{ fontSize: 13, color: "#9CA3AF" }}>
            Analyzing peers and calculating multiples
          </div>
        </div>
      )}

      {/* Comps Results */}
      {compsResult && (
        <>
          <CompsSummary summary={compsResult.summary || null} />
          <CompsTable peers={compsResult.peers || []} />

          <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
            <button
              onClick={() => handleRegenerateComps()}
              disabled={generating}
              style={{
                padding: "10px 20px",
                fontSize: 14,
                fontWeight: 600,
                color: "#374151",
                backgroundColor: "#FFFFFF",
                border: "1px solid #D1D5DB",
                borderRadius: 6,
                cursor: generating ? "not-allowed" : "pointer",
              }}
            >
              {generating ? "Regenerating..." : "Regenerate Comps"}
            </button>
          </div>
        </>
      )}

      {error && compsResult === null && !generating && (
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
