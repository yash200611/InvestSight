"use client";

import { useEffect, useState } from "react";
import { listDeals, createDeal } from "../../lib/api";
import PipelineColumn from "../../components/deals/pipeline-column";

interface Deal {
  id: string;
  name: string;
  stage: string;
  company_ticker?: string;
  deal_value?: number;
  deal_type?: string;
  sector?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

const stages = [
  { id: "sourcing", title: "Sourcing" },
  { id: "pitch", title: "Pitch" },
  { id: "mandate", title: "Mandate Won" },
  { id: "execution", title: "Execution" },
  { id: "closed", title: "Closed" },
];

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [name, setName] = useState("");
  const [stage, setStage] = useState("sourcing");
  const [dealValue, setDealValue] = useState("");
  const [ticker, setTicker] = useState("");
  const [dealType, setDealType] = useState("M&A");
  const [sector, setSector] = useState("");
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);

  async function refresh() {
    try {
      const data = await listDeals();
      setDeals(data);
    } catch (err: any) {
      setError(err.message || "Failed to load deals");
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleCreate() {
    setError(null);
    setLoading(true);
    try {
      const payload: any = {
        name,
        stage,
      };
      if (dealValue) payload.deal_value = Number(dealValue);
      if (ticker) payload.company_ticker = ticker;
      if (dealType) payload.deal_type = dealType;
      if (sector) payload.sector = sector;

      await createDeal(payload);

      // Reset form
      setName("");
      setDealValue("");
      setTicker("");
      setDealType("M&A");
      setSector("");
      setShowCreateForm(false);
      await refresh();
    } catch (err: any) {
      setError(err.message || "Failed to create deal");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <p style={{ margin: 0, fontSize: 14, color: "#6B7280" }}>
            Track deals across your pipeline
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          style={{
            padding: "0.5rem 1.25rem",
            backgroundColor: "#C9A86A",
            color: "#FFFFFF",
            border: "none",
            borderRadius: 8,
            fontWeight: 600,
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          + New Deal
        </button>
      </div>

      {error && (
        <div
          style={{
            padding: "0.75rem 1rem",
            backgroundColor: "#FEE2E2",
            border: "1px solid #FCA5A5",
            borderRadius: 8,
            marginBottom: "1rem",
          }}
        >
          <div style={{ color: "#991B1B", fontSize: 14 }}>{error}</div>
        </div>
      )}

      {/* Create Form Modal */}
      {showCreateForm && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 50,
          }}
          onClick={() => setShowCreateForm(false)}
        >
          <div
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              padding: "2rem",
              maxWidth: 500,
              width: "100%",
              margin: "1rem",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ fontSize: 18, fontWeight: 600, marginBottom: "1.5rem", color: "#111827" }}>
              Create New Deal
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 4 }}>
                  Deal Name
                </label>
                <input
                  type="text"
                  placeholder="Project Atlas"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem",
                    border: "1px solid #E5E7EB",
                    borderRadius: 6,
                    fontSize: 14,
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 4 }}>
                  Stage
                </label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem",
                    border: "1px solid #E5E7EB",
                    borderRadius: 6,
                    fontSize: 14,
                  }}
                >
                  <option value="sourcing">Sourcing</option>
                  <option value="pitch">Pitch</option>
                  <option value="mandate">Mandate Won</option>
                  <option value="execution">Execution</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 4 }}>
                  Deal Value ($)
                </label>
                <input
                  type="number"
                  placeholder="5000000000"
                  value={dealValue}
                  onChange={(e) => setDealValue(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem",
                    border: "1px solid #E5E7EB",
                    borderRadius: 6,
                    fontSize: 14,
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 4 }}>
                  Company Ticker (Optional)
                </label>
                <input
                  type="text"
                  placeholder="AAPL"
                  value={ticker}
                  onChange={(e) => setTicker(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem",
                    border: "1px solid #E5E7EB",
                    borderRadius: 6,
                    fontSize: 14,
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 4 }}>
                  Deal Type
                </label>
                <select
                  value={dealType}
                  onChange={(e) => setDealType(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem",
                    border: "1px solid #E5E7EB",
                    borderRadius: 6,
                    fontSize: 14,
                  }}
                >
                  <option value="M&A">M&A</option>
                  <option value="IPO">IPO</option>
                  <option value="Debt Financing">Debt Financing</option>
                  <option value="Restructuring">Restructuring</option>
                  <option value="Advisory">Advisory</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 4 }}>
                  Sector (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Technology, Healthcare, etc."
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem",
                    border: "1px solid #E5E7EB",
                    borderRadius: 6,
                    fontSize: 14,
                  }}
                />
              </div>
              <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
                <button
                  onClick={handleCreate}
                  disabled={!name || loading}
                  style={{
                    flex: 1,
                    padding: "0.75rem",
                    backgroundColor: name && !loading ? "#C9A86A" : "#D1D5DB",
                    color: "#FFFFFF",
                    border: "none",
                    borderRadius: 8,
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: name && !loading ? "pointer" : "not-allowed",
                  }}
                >
                  {loading ? "Creating..." : "Create Deal"}
                </button>
                <button
                  onClick={() => setShowCreateForm(false)}
                  style={{
                    flex: 1,
                    padding: "0.75rem",
                    backgroundColor: "#FFFFFF",
                    color: "#374151",
                    border: "1px solid #E5E7EB",
                    borderRadius: 8,
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Kanban Board */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
          gap: "1rem",
          overflowX: "auto",
        }}
      >
        {stages.map((stageConfig) => (
          <PipelineColumn
            key={stageConfig.id}
            title={stageConfig.title}
            stage={stageConfig.id}
            deals={deals}
            onDealClick={(deal) => setSelectedDeal(deal)}
          />
        ))}
      </div>

      {/* Deal Detail Modal */}
      {selectedDeal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 50,
          }}
          onClick={() => setSelectedDeal(null)}
        >
          <div
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              padding: "2rem",
              maxWidth: 700,
              width: "100%",
              margin: "1rem",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ marginBottom: "1.5rem", paddingBottom: "1rem", borderBottom: "2px solid #E5E7EB" }}>
              <div style={{ fontSize: 24, fontWeight: 700, marginBottom: "0.5rem", color: "#111827" }}>
                {selectedDeal.name}
              </div>
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                {selectedDeal.deal_type && (
                  <span style={{
                    padding: "4px 12px",
                    backgroundColor: "#DBEAFE",
                    color: "#1E40AF",
                    fontSize: 12,
                    fontWeight: 600,
                    borderRadius: 20,
                  }}>
                    {selectedDeal.deal_type}
                  </span>
                )}
                {selectedDeal.sector && (
                  <span style={{
                    padding: "4px 12px",
                    backgroundColor: "#FEF3C7",
                    color: "#92400E",
                    fontSize: 12,
                    fontWeight: 600,
                    borderRadius: 20,
                  }}>
                    {selectedDeal.sector}
                  </span>
                )}
                <span style={{
                  padding: "4px 12px",
                  backgroundColor: selectedDeal.stage === 'closed' ? "#D1FAE5" : "#FEE2E2",
                  color: selectedDeal.stage === 'closed' ? "#065F46" : "#991B1B",
                  fontSize: 12,
                  fontWeight: 600,
                  borderRadius: 20,
                }}>
                  {selectedDeal.stage.charAt(0).toUpperCase() + selectedDeal.stage.slice(1)}
                </span>
              </div>
            </div>

            {/* Deal Metrics */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "1rem",
              marginBottom: "1.5rem",
            }}>
              {selectedDeal.deal_value && (
                <div style={{
                  padding: "1rem",
                  backgroundColor: "#F9FAFB",
                  borderRadius: 8,
                  border: "1px solid #E5E7EB",
                }}>
                  <div style={{ fontSize: 11, color: "#6B7280", marginBottom: 4, textTransform: "uppercase", fontWeight: 600 }}>
                    Deal Value
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#111827" }}>
                    ${(selectedDeal.deal_value / 1_000_000_000).toFixed(2)}B
                  </div>
                </div>
              )}
              {selectedDeal.company_ticker && (
                <div style={{
                  padding: "1rem",
                  backgroundColor: "#F9FAFB",
                  borderRadius: 8,
                  border: "1px solid #E5E7EB",
                }}>
                  <div style={{ fontSize: 11, color: "#6B7280", marginBottom: 4, textTransform: "uppercase", fontWeight: 600 }}>
                    Company Ticker
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#111827" }}>
                    {selectedDeal.company_ticker}
                  </div>
                </div>
              )}
            </div>

            {/* Timeline */}
            {selectedDeal.created_at && (
              <div style={{ marginBottom: "1.5rem" }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: "0.5rem" }}>
                  Timeline
                </div>
                <div style={{ fontSize: 13, color: "#6B7280" }}>
                  Created: {new Date(selectedDeal.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
                {selectedDeal.updated_at && (
                  <div style={{ fontSize: 13, color: "#6B7280" }}>
                    Last Updated: {new Date(selectedDeal.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button
                onClick={() => setSelectedDeal(null)}
                style={{
                  flex: 1,
                  padding: "0.75rem 1rem",
                  backgroundColor: "#C9A86A",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
