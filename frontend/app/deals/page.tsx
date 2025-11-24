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
      const payload: { name: string; stage: string; deal_value?: number } = {
        name,
        stage,
      };
      if (dealValue) payload.deal_value = Number(dealValue);
      await createDeal(payload);
      setName("");
      setDealValue("");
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
                  Deal Value
                </label>
                <input
                  type="number"
                  placeholder="Enter value"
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

      {/* Deal Detail Modal (placeholder) */}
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
              maxWidth: 600,
              width: "100%",
              margin: "1rem",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ fontSize: 20, fontWeight: 600, marginBottom: "1rem", color: "#111827" }}>
              {selectedDeal.name}
            </div>
            <div style={{ fontSize: 14, color: "#6B7280", marginBottom: "0.5rem" }}>
              Stage: {selectedDeal.stage}
            </div>
            {selectedDeal.deal_value && (
              <div style={{ fontSize: 14, color: "#6B7280", marginBottom: "0.5rem" }}>
                Value: ${selectedDeal.deal_value.toLocaleString()}
              </div>
            )}
            <button
              onClick={() => setSelectedDeal(null)}
              style={{
                marginTop: "1.5rem",
                padding: "0.5rem 1rem",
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
      )}
    </div>
  );
}
