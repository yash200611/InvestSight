"use client";

import { usePathname } from "next/navigation";

function getTitle(pathname: string): string {
  if (pathname.startsWith("/comps")) return "Comparable Company Analysis";
  if (pathname.startsWith("/valuation")) return "Valuation Engine";
  if (pathname.startsWith("/deals")) return "Deal Pipeline";
  if (pathname.startsWith("/pitch")) return "Pitch Decks";
  if (pathname.startsWith("/intelligence")) return "Company Intelligence";
  if (pathname.startsWith("/dashboard")) return "Dashboard";
  return "InvestSight";
}

export default function Topbar() {
  const pathname = usePathname();
  const title = getTitle(pathname);

  return (
    <header
      style={{
        height: 64,
        borderBottom: "1px solid #E5E7EB",
        backgroundColor: "#F9FAFB",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 1.5rem",
      }}
    >
      <div>
        <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#111827" }}>{title}</h1>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14 }}>
            🔍
          </span>
          <input
            type="search"
            placeholder="Search companies or deals…"
            style={{
              borderRadius: 999,
              border: "1px solid #E5E7EB",
              padding: "0.5rem 0.75rem 0.5rem 2.25rem",
              minWidth: 280,
              fontSize: 14,
              backgroundColor: "#FFFFFF",
              outline: "none",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "#C9A86A";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "#E5E7EB";
            }}
          />
          <span
            style={{
              position: "absolute",
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
              fontSize: 11,
              color: "#9CA3AF",
            }}
          >
            ⌘K
          </span>
        </div>
        <button
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            border: "none",
            backgroundColor: "transparent",
            cursor: "pointer",
            fontSize: 16,
          }}
          title="Notifications"
        >
          🔔
        </button>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            backgroundColor: "#C9A86A",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 600,
            fontSize: 14,
            color: "#0A1128",
            cursor: "pointer",
          }}
          title="User menu"
        >
          U
        </div>
      </div>
    </header>
  );
}
