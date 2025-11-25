interface ValuationRange {
  label: string;
  low: number;
  high: number;
  color: string;
}

export default function FootballFieldChart({
  ranges,
  currentValue,
}: {
  ranges: ValuationRange[];
  currentValue?: number;
}) {
  if (ranges.length === 0) return null;

  const allValues = ranges.flatMap((r) => [r.low, r.high]);
  if (currentValue) allValues.push(currentValue);
  const min = Math.min(...allValues);
  const max = Math.max(...allValues);
  const range = max - min || 1; // Avoid division by zero

  const getPosition = (value: number) => ((value - min) / range) * 100;

  return (
    <div
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: "1.5rem",
        border: "1px solid #E5E7EB",
      }}
    >
      <div style={{ fontSize: 16, fontWeight: 600, marginBottom: "1.5rem", color: "#111827" }}>
        Football Field Valuation
      </div>
      <div style={{ position: "relative", paddingBottom: "1rem" }}>
        {ranges.map((range, idx) => (
          <div key={idx} style={{ marginBottom: "1.5rem" }}>
            <div style={{ fontSize: 12, color: "#6B7280", marginBottom: 8 }}>{range.label}</div>
            <div style={{ position: "relative", height: 32, backgroundColor: "#F3F4F6", borderRadius: 4 }}>
              <div
                style={{
                  position: "absolute",
                  left: `${getPosition(range.low)}%`,
                  width: `${getPosition(range.high) - getPosition(range.low)}%`,
                  height: "100%",
                  backgroundColor: range.color,
                  borderRadius: 4,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#FFFFFF",
                }}
              >
                ${range.low}M - ${range.high}M
              </div>
            </div>
          </div>
        ))}
        {currentValue && (
          <div
            style={{
              position: "absolute",
              left: `${getPosition(currentValue)}%`,
              top: 0,
              bottom: 0,
              width: 2,
              backgroundColor: "#DC2626",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -8,
                left: -20,
                backgroundColor: "#DC2626",
                color: "#FFFFFF",
                padding: "2px 6px",
                fontSize: 10,
                fontWeight: 600,
                borderRadius: 4,
                whiteSpace: "nowrap",
              }}
            >
              Current: ${currentValue}M
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
