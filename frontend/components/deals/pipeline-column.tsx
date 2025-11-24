import DealCard from "./deal-card";

interface Deal {
  id: string;
  name: string;
  stage: string;
  company_ticker?: string;
  deal_value?: number;
  created_at?: string;
  updated_at?: string;
}

export default function PipelineColumn({
  title,
  stage,
  deals,
  onDealClick,
}: {
  title: string;
  stage: string;
  deals: Deal[];
  onDealClick?: (deal: Deal) => void;
}) {
  const stageDeals = deals.filter((d) => d.stage === stage);

  return (
    <div
      style={{
        backgroundColor: "#F8FAFC",
        borderRadius: 12,
        padding: "1rem",
        minHeight: 400,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>{title}</div>
        <div
          style={{
            backgroundColor: "#FFFFFF",
            border: "1px solid #E5E7EB",
            borderRadius: 999,
            padding: "2px 8px",
            fontSize: 12,
            fontWeight: 600,
            color: "#6B7280",
          }}
        >
          {stageDeals.length}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", flex: 1 }}>
        {stageDeals.map((deal) => (
          <DealCard key={deal.id} deal={deal} onClick={() => onDealClick?.(deal)} />
        ))}
      </div>
    </div>
  );
}
