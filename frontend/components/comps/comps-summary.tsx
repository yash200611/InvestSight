interface Summary {
  medianEvEbitda?: number | null;
  medianPE?: number | null;
  medianEvRevenue?: number | null;
}

export default function CompsSummary({ summary }: { summary: Summary | null }) {
  if (!summary) return null;

  const formatMultiple = (num?: number | null) => {
    if (num === undefined || num === null || Number.isNaN(num)) {
      return "—";
    }
    return `${num.toFixed(1)}x`;
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "1rem",
        marginTop: "1.5rem",
        marginBottom: "1.5rem",
      }}
    >
      <SummaryCard label="Median EV/EBITDA" value={formatMultiple(summary.medianEvEbitda)} />
      <SummaryCard label="Median P/E" value={formatMultiple(summary.medianPE)} />
      <SummaryCard label="Median EV/Revenue" value={formatMultiple(summary.medianEvRevenue)} />
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: "1.25rem",
        border: "2px solid #C9A86A",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 4, textTransform: "uppercase" }}>
        {label}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: "#111827" }}>{value}</div>
    </div>
  );
}
