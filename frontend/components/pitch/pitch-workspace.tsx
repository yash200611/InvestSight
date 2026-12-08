"use client";

import { useEffect, useState } from "react";
import { Download, Sparkles } from "lucide-react";
import { generatePitch, listPitchDecks } from "../../lib/api";
import { exportDeckToPptx } from "../../lib/export-pptx";
import { useUser } from "../auth/use-user";
import SlideList from "./slide-list";
import SlideEditor from "./slide-editor";

interface Slide {
  slide_id: string;
  title: string;
  type: string;
  content: string[];
}

interface Deck {
  pitch_id: string | null;
  ticker: string;
  target_ticker: string | null;
  deck_type: string;
  slides: Slide[];
  ai_generated: boolean;
  ai_error?: string | null;
  ai_model?: string | null;
  saved?: boolean;
}

interface SavedDeck {
  id: string;
  ticker: string;
  target_ticker: string | null;
  deck_type: string;
  slides: Slide[];
  ai_generated: boolean;
  created_at: string;
}

export default function PitchWorkspace({ initialTicker = "" }: { initialTicker?: string }) {
  const { user } = useUser();
  const [ticker, setTicker] = useState(initialTicker.toUpperCase());
  const [targetTicker, setTargetTicker] = useState("");
  const [advisors, setAdvisors] = useState("");
  const [deckType, setDeckType] = useState<"General" | "M&A" | "IPO">("General");
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deck, setDeck] = useState<Deck | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedDeck[]>([]);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!loading) return;
    const started = Date.now();
    setElapsed(0);
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(id);
  }, [loading]);

  useEffect(() => {
    if (!user) return setSaved([]);
    listPitchDecks().then(setSaved).catch(() => setSaved([]));
  }, [user, deck?.pitch_id]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data: Deck = await generatePitch({
        ticker: ticker.trim(),
        target_ticker: deckType === "M&A" ? targetTicker.trim() || undefined : undefined,
        deck_type: deckType,
        deal_type: deckType,
        advisors: advisors.split(",").map((a) => a.trim()).filter(Boolean),
      });
      setDeck(data);
      setSelectedId(data.slides[0]?.slide_id ?? null);
    } catch (err: any) {
      setError(err.message || "Pitch generation failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleExport() {
    if (!deck) return;
    setExporting(true);
    try {
      const name = [deck.ticker, deck.target_ticker, deck.deck_type.replace("&", "and"), "pitch"].filter(Boolean).join("_");
      await exportDeckToPptx({ fileName: name, slides: deck.slides, subtitle: "Prepared with InvestSight" });
    } catch (err: any) {
      setError(err.message || "Export failed");
    } finally {
      setExporting(false);
    }
  }

  function openSaved(d: SavedDeck) {
    setDeck({ pitch_id: d.id, ticker: d.ticker, target_ticker: d.target_ticker, deck_type: d.deck_type, slides: d.slides, ai_generated: d.ai_generated, saved: true });
    setSelectedId(d.slides[0]?.slide_id ?? null);
  }

  const selected = deck?.slides.find((s) => s.slide_id === selectedId) || null;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Pitch Decks</h1>
          <p className="page-sub">Generate a pitch book from live fundamentals, edit the slides, and export to PowerPoint.</p>
        </div>
        {deck && (
          <button className="btn btn-primary" onClick={handleExport} disabled={exporting}>
            <Download size={15} /> {exporting ? "Exporting…" : "Export .pptx"}
          </button>
        )}
      </div>

      <form onSubmit={handleGenerate} className="card card-pad" style={{ display: "grid", gap: 12, marginBottom: 16 }}>
        <div className="grid grid-4">
          <label>
            <span className="field-label">Deck type</span>
            <select className="select" value={deckType} onChange={(e) => setDeckType(e.target.value as any)}>
              <option value="General">Company pitch</option>
              <option value="M&A">M&amp;A</option>
              <option value="IPO">IPO</option>
            </select>
          </label>
          <label>
            <span className="field-label">{deckType === "M&A" ? "Acquirer ticker" : "Company ticker"}</span>
            <input className="input" required value={ticker} onChange={(e) => setTicker(e.target.value.toUpperCase())} placeholder="MSFT" maxLength={12} />
          </label>
          {deckType === "M&A" && (
            <label>
              <span className="field-label">Target ticker</span>
              <input className="input" value={targetTicker} onChange={(e) => setTargetTicker(e.target.value.toUpperCase())} placeholder="CRM" maxLength={12} />
            </label>
          )}
          <label>
            <span className="field-label">Advisors (optional)</span>
            <input className="input" value={advisors} onChange={(e) => setAdvisors(e.target.value)} placeholder="Goldman Sachs, Evercore" />
          </label>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <button type="submit" className="btn btn-primary" disabled={loading || !ticker.trim()}>
            <Sparkles size={15} /> {loading ? `Generating… ${elapsed}s` : "Generate deck"}
          </button>
          {loading && (
            <span style={{ fontSize: 12.5, color: "var(--text-3)", display: "flex", alignItems: "center", gap: 6 }}>
              <span className="live-dot" /> Pulling live fundamentals and drafting slides — a local model takes 1–2 minutes.
            </span>
          )}
          {!loading && !user && <span style={{ fontSize: 12.5, color: "var(--text-3)" }}>Sign in to save decks to your account.</span>}
        </div>
      </form>

      {error && <div style={{ background: "var(--neg-soft)", color: "var(--neg)", padding: "10px 12px", borderRadius: 8, fontSize: 13, marginBottom: 12 }}>{error}</div>}

      {deck && (
        <>
          <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
            <span className={`badge ${deck.ai_generated ? "badge-brand" : "badge-warn"}`}>
              {deck.ai_generated ? `AI-drafted from live data${deck.ai_model ? ` · ${deck.ai_model}` : ""}` : "Built from live data (AI unavailable)"}
            </span>
            {deck.saved && <span className="badge badge-pos">Saved to your account</span>}
            {deck.ai_error && <span style={{ fontSize: 12, color: "var(--text-3)" }}>AI: {deck.ai_error}</span>}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 16 }}>
            <SlideList slides={deck.slides} selectedSlideId={selectedId ?? undefined} onSelectSlide={setSelectedId} />
            <SlideEditor
              slide={selected}
              onUpdate={(id, updates) =>
                setDeck((d) => (d ? { ...d, slides: d.slides.map((s) => (s.slide_id === id ? { ...s, ...updates } : s)) } : d))
              }
            />
          </div>
        </>
      )}

      {user && saved.length > 0 && (
        <section className="card" style={{ marginTop: 20 }}>
          <div className="card-head"><div className="section-title">Your saved decks</div></div>
          <div className="card-body">
            <table className="table">
              <thead>
                <tr><th>Company</th><th>Type</th><th>Slides</th><th>Source</th><th>Created</th><th /></tr>
              </thead>
              <tbody>
                {saved.map((d) => (
                  <tr key={d.id}>
                    <td className="td-sym">{d.ticker}{d.target_ticker ? ` → ${d.target_ticker}` : ""}</td>
                    <td>{d.deck_type}</td>
                    <td>{d.slides.length}</td>
                    <td>{d.ai_generated ? "AI" : "Data"}</td>
                    <td>{new Date(d.created_at).toLocaleString()}</td>
                    <td><button className="btn btn-ghost" onClick={() => openSaved(d)}>Open</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
