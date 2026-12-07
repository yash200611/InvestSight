"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Search, Loader2, CornerDownLeft } from "lucide-react";
import UserMenu from "../auth/user-menu";
import { searchCompanies } from "../../lib/api";

function getTitle(pathname: string): string {
  if (pathname.startsWith("/markets")) return "Global Markets";
  if (pathname.startsWith("/private-markets")) return "Private Markets";
  if (pathname.startsWith("/copilot")) return "AI Copilot";
  if (pathname.startsWith("/screening")) return "Screening";
  if (pathname.startsWith("/comps")) return "Comparable Analysis";
  if (pathname.startsWith("/valuation")) return "Valuation";
  if (pathname.startsWith("/deals")) return "Deal Pipeline";
  if (pathname.startsWith("/pitch")) return "Pitch Decks";
  if (pathname.startsWith("/intelligence")) return "Company Intelligence";
  if (pathname.startsWith("/dashboard")) return "Command Center";
  if (pathname.startsWith("/auth")) return "Account";
  return "InvestSight";
}

interface Hit {
  symbol?: string;
  ticker?: string;
  name?: string;
  companyName?: string;
  exchange?: string;
  marketCapFormatted?: string;
}

export default function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const title = getTitle(pathname);

  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounced live search
  useEffect(() => {
    const term = q.trim();
    if (term.length < 1) { setHits([]); setOpen(false); return; }
    setLoading(true);
    const id = setTimeout(async () => {
      try {
        const data = await searchCompanies(term);
        setHits(Array.isArray(data) ? data.slice(0, 8) : []);
        setOpen(true);
        setActive(0);
      } catch {
        setHits([]);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(id);
  }, [q]);

  // ⌘K focus + outside click
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("mousedown", onClick); };
  }, []);

  function go(hit: Hit) {
    const sym = (hit.ticker || hit.symbol || "").toUpperCase();
    if (!sym) return;
    setOpen(false);
    setQ("");
    setHits([]);
    router.push(`/intelligence?symbol=${encodeURIComponent(sym)}`);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open || !hits.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); go(hits[active]); }
    else if (e.key === "Escape") { setOpen(false); }
  }

  return (
    <header
      style={{
        height: 60,
        borderBottom: "1px solid var(--border)",
        background: "var(--surface)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        position: "sticky",
        top: 0,
        zIndex: 40,
      }}
    >
      <h1 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.01em" }}>{title}</h1>

      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div ref={boxRef} style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-3)", display: "flex" }}>
            {loading ? <Loader2 size={15} className="spin" /> : <Search size={15} />}
          </span>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => { if (hits.length) setOpen(true); }}
            onKeyDown={onKeyDown}
            type="search"
            placeholder="Search any company or ticker…"
            style={{
              borderRadius: 10,
              border: "1px solid var(--border-2)",
              padding: "9px 64px 9px 34px",
              minWidth: 320,
              fontSize: 13.5,
              background: "var(--surface-2)",
              outline: "none",
              color: "var(--text)",
            }}
            onFocusCapture={(e) => { e.currentTarget.style.borderColor = "var(--brand)"; e.currentTarget.style.boxShadow = "0 0 0 3px var(--brand-ring)"; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-2)"; e.currentTarget.style.boxShadow = "none"; }}
          />
          <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 11, color: "var(--text-3)", fontWeight: 600, border: "1px solid var(--border-2)", borderRadius: 5, padding: "1px 5px" }}>⌘K</span>

          {open && hits.length > 0 && (
            <div style={{ position: "absolute", top: "calc(100% + 8px)", left: 0, right: 0, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, boxShadow: "var(--shadow-lg)", overflow: "hidden", zIndex: 50 }}>
              {hits.map((hit, i) => {
                const sym = (hit.ticker || hit.symbol || "").toUpperCase();
                const name = hit.name || hit.companyName || "";
                return (
                  <button
                    key={sym + i}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(hit)}
                    style={{
                      width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "10px 14px",
                      background: i === active ? "var(--surface-2)" : "transparent", border: "none", textAlign: "left",
                    }}
                  >
                    <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600, fontSize: 12.5, color: "var(--brand)", minWidth: 56 }}>{sym}</span>
                    <span style={{ flex: 1, fontSize: 13, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</span>
                    {hit.marketCapFormatted && <span style={{ fontSize: 11.5, color: "var(--text-3)" }}>{hit.marketCapFormatted}</span>}
                    {i === active && <CornerDownLeft size={13} color="var(--text-3)" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <UserMenu />
      </div>
    </header>
  );
}
