"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bot,
  Building2,
  FileText,
  Gauge,
  Globe2,
  Layers3,
  LineChart,
  Search,
  Target,
} from "lucide-react";

const navGroups: { label: string; items: { href: string; label: string; icon: any }[] }[] = [
  {
    label: "Overview",
    items: [
      { href: "/dashboard", label: "Command Center", icon: Gauge },
      { href: "/markets", label: "Global Markets", icon: Globe2 },
      { href: "/screening", label: "Screening", icon: Search },
    ],
  },
  {
    label: "Coverage",
    items: [
      { href: "/intelligence", label: "Company Intelligence", icon: LineChart },
      { href: "/comps", label: "Comparables", icon: BarChart3 },
      { href: "/valuation", label: "Valuation", icon: Target },
    ],
  },
  {
    label: "Franchise",
    items: [
      { href: "/private-markets", label: "Private Markets", icon: Building2 },
      { href: "/deals", label: "Deal Pipeline", icon: Layers3 },
      { href: "/pitch", label: "Pitch Decks", icon: FileText },
    ],
  },
  {
    label: "Assistant",
    items: [{ href: "/copilot", label: "AI Copilot", icon: Bot }],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: 248,
        background: "var(--sidebar)",
        color: "var(--text-inv)",
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        position: "sticky",
        top: 0,
        borderRight: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {/* Logo */}
      <div style={{ height: 60, display: "flex", alignItems: "center", gap: 9, padding: "0 18px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <div style={{ width: 26, height: 26, borderRadius: 7, background: "linear-gradient(135deg,#6366f1,#4f46e5)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 14, color: "#fff" }}>
          I
        </div>
        <div style={{ fontWeight: 700, fontSize: 16.5, color: "#fff", letterSpacing: "-0.01em" }}>
          Invest<span style={{ color: "#a5b4fc" }}>Sight</span>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
        {navGroups.map((group) => (
          <div key={group.label} style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.09em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", padding: "0 10px 7px" }}>
              {group.label}
            </div>
            <ul style={{ listStyle: "none" }}>
              {group.items.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <li key={item.href} style={{ marginBottom: 2 }}>
                    <Link
                      href={item.href}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 11,
                        padding: "8px 10px",
                        borderRadius: 8,
                        background: active ? "rgba(99,102,241,0.18)" : "transparent",
                        color: active ? "#fff" : "rgba(232,235,242,0.72)",
                        fontSize: 13.5,
                        fontWeight: active ? 650 : 500,
                        transition: "background .14s ease, color .14s ease",
                      }}
                      onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
                      onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}
                    >
                      <item.icon size={16} color={active ? "#a5b4fc" : "currentColor"} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: "12px 14px", borderTop: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#4f46e5)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, color: "#fff" }}>
          A
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, color: "#fff", fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Analyst</div>
          <div style={{ fontSize: 11.5, color: "rgba(255,255,255,0.4)" }}>Institutional</div>
        </div>
      </div>
    </aside>
  );
}
