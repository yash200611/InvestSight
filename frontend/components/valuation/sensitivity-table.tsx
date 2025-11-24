export default function SensitivityTable({ table }: { table: (string | number)[][] | null }) {
  if (!table || table.length === 0) return null;

  return (
    <div
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: "1.5rem",
        border: "1px solid #E5E7EB",
        marginTop: "1rem",
      }}
    >
      <div style={{ fontSize: 16, fontWeight: 600, marginBottom: "1rem", color: "#111827" }}>
        Sensitivity Analysis
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ backgroundColor: "#F9FAFB" }}>
              {table[0].map((cell, idx) => (
                <th
                  key={idx}
                  style={{
                    padding: "0.5rem 0.75rem",
                    textAlign: "right",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#6B7280",
                    borderBottom: "2px solid #E5E7EB",
                  }}
                >
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.slice(1).map((row, rowIdx) => (
              <tr key={rowIdx}>
                {row.map((cell, cellIdx) => (
                  <td
                    key={cellIdx}
                    style={{
                      padding: "0.5rem 0.75rem",
                      textAlign: "right",
                      fontSize: 13,
                      color: "#111827",
                      borderBottom: "1px solid #F3F4F6",
                    }}
                  >
                    {typeof cell === "number" ? `$${cell}M` : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
