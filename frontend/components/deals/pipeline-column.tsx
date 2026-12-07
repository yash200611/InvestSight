"use client";

import { useState } from "react";
import type { Deal } from "../../lib/api";
import DealCard from "./deal-card";


export default function PipelineColumn({
  title,
  stage,
  deals,
  onDealClick,
  onDropDeal,
}: {
  title: string;
  stage: string;
  deals: Deal[];
  onDealClick?: (deal: Deal) => void;
  onDropDeal?: (dealId: string, stage: string) => void;
}) {
  const stageDeals = deals.filter((d) => d.stage === stage);
  const [over, setOver] = useState(false);

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const id = e.dataTransfer.getData("text/deal-id");
        if (id) onDropDeal?.(id, stage);
      }}
     
      style={{
        backgroundColor: over ? "#EEF0FF" : "#F8FAFC",
        outline: over ? "2px dashed var(--brand)" : "none",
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
