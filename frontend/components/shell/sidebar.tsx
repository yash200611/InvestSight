"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/comps", label: "Comps", icon: "📈" },
  { href: "/valuation", label: "Valuation", icon: "💰" },
  { href: "/deals", label: "Deals", icon: "📋" },
  { href: "/pitch", label: "Pitch Decks", icon: "📄" },
  { href: "/intelligence", label: "Intelligence", icon: "🔍" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: 240,
        backgroundColor: "#0A1128",
        color: "#E5E7EB",
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        position: "sticky",
        top: 0,
      }}
    >
      {/* Logo Block */}
      <div
        style={{
          height: 70,
          display: "flex",
          alignItems: "center",
          padding: "0 1.25rem",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 20, color: "#FFFFFF", letterSpacing: "-0.5px" }}>
          Invest<span style={{ color: "#C9A86A" }}>Sight</span>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: "1rem 0.5rem" }}>
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {navItems.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <li key={item.href} style={{ marginBottom: 4 }}>
                <Link
                  href={item.href}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "0.65rem 0.75rem",
                    borderLeft: active ? "3px solid #C9A86A" : "3px solid transparent",
                    backgroundColor: active ? "rgba(255,255,255,0.08)" : "transparent",
                    textDecoration: "none",
                    color: active ? "#FFFFFF" : "#E5E7EB",
                    fontSize: 15,
                    fontWeight: active ? 600 : 500,
                    borderRadius: "0 6px 6px 0",
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!active) {
                      e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.04)";
                      e.currentTarget.style.borderLeft = "3px solid rgba(201,168,106,0.3)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      e.currentTarget.style.backgroundColor = "transparent";
                      e.currentTarget.style.borderLeft = "3px solid transparent";
                    }
                  }}
                >
                  <span style={{ fontSize: 18 }}>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Block */}
      <div
        style={{
          padding: "1rem",
          borderTop: "1px solid rgba(255,255,255,0.1)",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            backgroundColor: "#C9A86A",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 600,
            fontSize: 16,
            color: "#0A1128",
          }}
        >
          U
        </div>
        <div style={{ flex: 1, fontSize: 14 }}>
          <div style={{ fontWeight: 600, color: "#FFFFFF" }}>User</div>
          <div style={{ fontSize: 12, color: "#9CA3AF" }}>Analyst</div>
        </div>
      </div>
    </aside>
  );
}
