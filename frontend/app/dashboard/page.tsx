"use client";

import Link from "next/link";
import {
  BarChart3, BriefcaseBusiness, Building2, Globe2, LineChart, Search, Target, ArrowRight,
} from "lucide-react";
import LiveQuoteGrid from "../../components/markets/live-quote-grid";
import { DASHBOARD_INDICES, MARKET_GROUPS } from "../../lib/markets-config";

const cryptoGroup = MARKET_GROUPS.find((g) => g.key === "crypto")!;
const commoditiesGroup = MARKET_GROUPS.find((g) => g.key === "commodities")!;

const shortcuts = [
  { href: "/markets", label: "Global Markets", desc: "Cross-asset live prices", icon: Globe2 },
  { href: "/screening", label: "Screening", desc: "Filter the equity universe", icon: Search },
  { href: "/intelligence", label: "Company Intelligence", desc: "Profile, quote, financials", icon: LineChart },
  { href: "/comps", label: "Comparables", desc: "Peer multiples analysis", icon: BarChart3 },
  { href: "/valuation", label: "Valuation", desc: "Implied EV / football field", icon: Target },
  { href: "/banking", label: "Investment Banking", desc: "Capital-markets coverage", icon: BriefcaseBusiness },
  { href: "/private-markets", label: "Private Markets", desc: "PE / credit monitor", icon: Building2 },
];

export default function DashboardPage() {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Command Center</h1>
          <p className="page-sub">Cross-asset snapshot and quick access to every workflow. Market data from Finnhub, refreshed every 60 seconds; may be delayed.</p>
        </div>
      </div>

      <section className="card">
        <div className="card-head">
          <div className="section-title">Global Equity Indices</div>
          <Link href="/markets" style={{ fontSize: 12.5, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}>
            All markets <ArrowRight size={13} />
          </Link>
        </div>
        <div className="card-body">
          <LiveQuoteGrid symbols={DASHBOARD_INDICES} />
        </div>
      </section>

      <div className="split">
        <section className="card">
          <div className="card-head"><div className="section-title">Commodities</div></div>
          <div className="card-body"><LiveQuoteGrid symbols={commoditiesGroup.symbols} /></div>
        </section>
        <section className="card">
          <div className="card-head"><div className="section-title">Crypto</div></div>
          <div className="card-body"><LiveQuoteGrid symbols={cryptoGroup.symbols.slice(0, 4)} /></div>
        </section>
      </div>

      <section className="card card-body">
        <div className="section-title" style={{ marginBottom: 14 }}>Workflows</div>
        <div className="grid grid-auto">
          {shortcuts.map((s) => (
            <Link key={s.href} href={s.href} className="card card-hover card-pad" style={{ display: "block" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <span style={{ width: 34, height: 34, borderRadius: 9, background: "var(--brand-soft)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <s.icon size={17} color="var(--brand)" />
                </span>
                <span style={{ fontWeight: 650, color: "var(--text)", fontSize: 13.5 }}>{s.label}</span>
              </div>
              <div style={{ fontSize: 12.5, color: "var(--text-3)" }}>{s.desc}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
