"use client";

import { useState } from "react";

interface PeerRow {
  ticker: string;
  ev_ebitda?: number;
  ev_revenue?: number;
  pe_ratio?: number;
  ebitda_margin?: number;
}

export default function CompsTable({ peers }: { peers: PeerRow[] }) {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  if (peers.length === 0) {
    return (
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 12,
          padding: "2rem",
          border: "1px solid #E5E7EB",
          textAlign: "center",
          color: "#9CA3AF",
        }}
      >
        Generate comps to see the analysis table
      </div>
    );
  }

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const sortedPeers = [...peers].sort((a, b) => {
    if (!sortColumn) return 0;
    const aVal = a[sortColumn as keyof PeerRow];
    const bVal = b[sortColumn as keyof PeerRow];
    if (typeof aVal === "number" && typeof bVal === "number") {
      return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
    }
    return 0;
  });

  const formatMultiple = (num: number | null | undefined) => {
    if (num == null || isNaN(num)) return '—';
    return `${num.toFixed(1)}x`;
  };
  const formatPercent = (num: number | null | undefined) => {
    if (num == null || isNaN(num)) return '—';
    return `${num.toFixed(1)}%`;
  };

  return (
    <div
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        border: "1px solid #E5E7EB",
        overflow: "hidden",
        boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
      }}
    >
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead style={{ backgroundColor: "#0A1128", color: "#FFFFFF" }}>
            <tr>
              {["Ticker", "EV/EBITDA", "EV/Revenue", "P/E", "EBITDA Margin"].map((header, idx) => (
                <th
                  key={header}
                  onClick={() => idx > 0 && handleSort(getColumnKey(idx))}
                  style={{
                    padding: "0.75rem 1rem",
                    textAlign: idx === 0 ? "left" : "right",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: idx > 0 ? "pointer" : "default",
                    borderRight: idx === 0 ? "1px solid rgba(255,255,255,0.1)" : "none",
                  }}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedPeers.map((peer, idx) => (
              <tr
                key={peer.ticker}
                style={{
                  backgroundColor: idx % 2 === 0 ? "#FFFFFF" : "#F9FAFB",
                  transition: "background-color 0.15s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "rgba(201,168,106,0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = idx % 2 === 0 ? "#FFFFFF" : "#F9FAFB";
                }}
              >
                <td
                  style={{
                    padding: "0.75rem 1rem",
                    fontWeight: 600,
                    color: "#111827",
                    borderRight: "1px solid #E5E7EB",
                  }}
                >
                  {peer.ticker}
                </td>
                <td style={{ padding: "0.75rem 1rem", textAlign: "right", fontSize: 14 }}>
                  {formatMultiple(peer.ev_ebitda)}
                </td>
                <td style={{ padding: "0.75rem 1rem", textAlign: "right", fontSize: 14 }}>
                  {formatMultiple(peer.ev_revenue)}
                </td>
                <td style={{ padding: "0.75rem 1rem", textAlign: "right", fontSize: 14 }}>
                  {formatMultiple(peer.pe_ratio)}
                </td>
                <td style={{ padding: "0.75rem 1rem", textAlign: "right", fontSize: 14 }}>
                  {formatPercent(peer.ebitda_margin)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot style={{ borderTop: "2px solid #E5E7EB", backgroundColor: "#F3F4F6", fontWeight: 600 }}>
            <tr>
              <td style={{ padding: "0.75rem 1rem", color: "#374151" }}>Mean</td>
              <td style={{ padding: "0.75rem 1rem", textAlign: "right" }}>
                {formatMultiple(peers.filter(p => p.ev_ebitda != null).reduce((sum, p) => sum + (p.ev_ebitda || 0), 0) / peers.filter(p => p.ev_ebitda != null).length)}
              </td>
              <td style={{ padding: "0.75rem 1rem", textAlign: "right" }}>
                {formatMultiple(peers.filter(p => p.ev_revenue != null).reduce((sum, p) => sum + (p.ev_revenue || 0), 0) / peers.filter(p => p.ev_revenue != null).length)}
              </td>
              <td style={{ padding: "0.75rem 1rem", textAlign: "right" }}>
                {formatMultiple(peers.filter(p => p.pe_ratio != null).reduce((sum, p) => sum + (p.pe_ratio || 0), 0) / peers.filter(p => p.pe_ratio != null).length)}
              </td>
              <td style={{ padding: "0.75rem 1rem", textAlign: "right" }}>
                {formatPercent(peers.filter(p => p.ebitda_margin != null).reduce((sum, p) => sum + (p.ebitda_margin || 0), 0) / peers.filter(p => p.ebitda_margin != null).length)}
              </td>
            </tr>
            <tr>
              <td style={{ padding: "0.75rem 1rem", color: "#374151" }}>Median</td>
              <td style={{ padding: "0.75rem 1rem", textAlign: "right" }}>
                {formatMultiple(calculateMedian(peers.map(p => p.ev_ebitda).filter((v): v is number => v != null)))}
              </td>
              <td style={{ padding: "0.75rem 1rem", textAlign: "right" }}>
                {formatMultiple(calculateMedian(peers.map(p => p.ev_revenue).filter((v): v is number => v != null)))}
              </td>
              <td style={{ padding: "0.75rem 1rem", textAlign: "right" }}>
                {formatMultiple(calculateMedian(peers.map(p => p.pe_ratio).filter((v): v is number => v != null)))}
              </td>
              <td style={{ padding: "0.75rem 1rem", textAlign: "right" }}>
                {formatPercent(calculateMedian(peers.map(p => p.ebitda_margin).filter((v): v is number => v != null)))}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function getColumnKey(idx: number): string {
  const keys = ["ticker", "ev_ebitda", "ev_revenue", "pe_ratio", "ebitda_margin"];
  return keys[idx];
}

function calculateMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}
