interface CompanySnapshot {
  ticker: string;
  name: string;
  sector?: string;
  industry?: string;
  marketCap?: number | null;
  market_cap?: number | null;
  enterpriseValue?: number | null;
  ev?: number | null;
  revenue?: number | null;
  ebitda?: number | null;
  netIncome?: number | null;
  growth?: number | null;
  metrics?: {
    revenue?: number;
    ebitda?: number;
    net_income?: number;
  };
}

export default function CompanySnapshotCard({ company }: { company: CompanySnapshot | null }) {
  if (!company) {
    return (
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 12,
          padding: "1.5rem",
          border: "1px solid #E5E7EB",
        }}
      >
        <div style={{ color: "#9CA3AF", fontSize: 14 }}>Select a company to view details</div>
      </div>
    );
  }

  const formatNumber = (num: number | undefined | null) => {
    if (num == null) return "—";
    if (num >= 1_000_000_000) return `$${(num / 1_000_000_000).toFixed(1)}B`;
    if (num >= 1_000_000) return `$${(num / 1_000_000).toFixed(1)}M`;
    return `$${num.toLocaleString()}`;
  };

  const formatPercent = (num: number | undefined | null) => {
    if (num == null) return "—";
    return `${num.toFixed(1)}%`;
  };

  return (
    <div
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: "1.5rem",
        border: "1px solid #E5E7EB",
        boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
      }}
    >
      <div style={{ marginBottom: "1rem" }}>
        <div style={{ fontSize: 24, fontWeight: 700, color: "#111827", marginBottom: 4 }}>
          {company.ticker}
        </div>
        <div style={{ fontSize: 14, color: "#6B7280", marginBottom: 8 }}>{company.name}</div>
        {company.sector && (
          <div style={{ fontSize: 12, color: "#9CA3AF" }}>
            {company.sector} {company.industry ? `• ${company.industry}` : ""}
          </div>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: "1rem",
          marginTop: "1rem",
        }}
      >
        <MetricItem label="Market Cap" value={formatNumber(company.marketCap || company.market_cap)} />
        <MetricItem label="Enterprise Value" value={formatNumber(company.enterpriseValue || company.ev)} />
        <MetricItem label="Revenue" value={formatNumber(company.revenue || company.metrics?.revenue)} />
        <MetricItem label="EBITDA" value={formatNumber(company.ebitda || company.metrics?.ebitda)} />
        <MetricItem label="Net Income" value={formatNumber(company.netIncome || company.metrics?.net_income)} />
        <MetricItem label="Growth %" value={formatPercent(company.growth)} />
      </div>
    </div>
  );
}

function MetricItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: "#9CA3AF", marginBottom: 2, textTransform: "uppercase" }}>
        {label}
      </div>
      <div style={{ fontSize: 20, fontWeight: 600, color: "#111827" }}>{value}</div>
    </div>
  );
}
