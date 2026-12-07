import type { Deal } from "../../lib/api";

export default function DealCard({
  deal,
  onClick,
}: {
  deal: Deal;
  onClick?: () => void;
}) {
  const formatValue = (value: number | null | undefined) => {
    if (!value) return null;
    if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`;
    if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
    return `$${value.toLocaleString()}`;
  };

  const getStageColor = (stage: string) => {
    const colors: Record<string, string> = {
      sourcing: "#3B82F6",
      pitch: "#8B5CF6",
      mandate: "#10B981",
      execution: "#F59E0B",
      closed: "#6B7280",
    };
    return colors[stage] || "#6B7280";
  };

  return (
    <div
      onClick={onClick}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/deal-id", deal.id);
        e.dataTransfer.effectAllowed = "move";
      }}
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 8,
        padding: "1rem",
        border: "1px solid #E5E7EB",
        cursor: onClick ? "pointer" : "default",
        transition: "all 0.15s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "0 4px 6px -1px rgba(0, 0, 0, 0.1)";
        e.currentTarget.style.borderColor = "#C9A86A";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.borderColor = "#E5E7EB";
      }}
    >
      <div style={{ display: "flex", alignItems: "start", justifyContent: "space-between", marginBottom: "0.5rem" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14, color: "#111827", marginBottom: 2 }}>
            {deal.name}
          </div>
          {deal.company_ticker && (
            <div style={{ fontSize: 12, color: "#6B7280" }}>{deal.company_ticker}</div>
          )}
        </div>
        <div
          style={{
            backgroundColor: getStageColor(deal.stage),
            color: "#FFFFFF",
            padding: "2px 8px",
            borderRadius: 999,
            fontSize: 10,
            fontWeight: 600,
            textTransform: "uppercase",
          }}
        >
          {deal.stage}
        </div>
      </div>

      {deal.deal_value && (
        <div style={{ fontSize: 16, fontWeight: 700, color: "#111827", marginBottom: "0.75rem" }}>
          {formatValue(deal.deal_value)}
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: "50%",
              backgroundColor: "#C9A86A",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 10,
              fontWeight: 600,
              color: "#0A1128",
            }}
          >
            U
          </div>
        </div>
        <div style={{ fontSize: 11, color: "#9CA3AF" }}>
          {deal.updated_at ? new Date(deal.updated_at).toLocaleDateString() : ""}
        </div>
      </div>
    </div>
  );
}
