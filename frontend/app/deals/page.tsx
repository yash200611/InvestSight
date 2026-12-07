"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import PipelineColumn from "../../components/deals/pipeline-column";
import { useUser } from "../../components/auth/use-user";
import { createDeal, deleteDeal, listDeals, updateDeal, type Deal } from "../../lib/api";

const STAGES = [
  { id: "sourcing", title: "Sourcing" },
  { id: "pitch", title: "Pitch" },
  { id: "mandate", title: "Mandate Won" },
  { id: "execution", title: "Execution" },
  { id: "closed", title: "Closed" },
];

const DEAL_TYPES = ["M&A", "IPO", "Debt Financing", "Restructuring", "Advisory"];

const emptyForm = { name: "", stage: "sourcing", deal_value: "", company_ticker: "", deal_type: "M&A", sector: "" };

function formatValue(value?: number | null) {
  if (!value) return "—";
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`;
  return `$${value.toLocaleString()}`;
}

export default function DealsPage() {
  const { user, loading: userLoading, configured } = useUser();
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState<Deal | null>(null);
  const [notes, setNotes] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setDeals(await listDeals());
    } catch (err: any) {
      setError(err.message || "Failed to load deals");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) refresh();
  }, [user, refresh]);

  useEffect(() => {
    setNotes(selected?.notes || "");
  }, [selected]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const deal = await createDeal({
        name: form.name,
        stage: form.stage,
        deal_value: form.deal_value ? Number(form.deal_value) : null,
        company_ticker: form.company_ticker || null,
        deal_type: form.deal_type || null,
        sector: form.sector || null,
      });
      setDeals((d) => [deal, ...d]);
      setForm(emptyForm);
      setShowCreate(false);
    } catch (err: any) {
      setError(err.message || "Failed to create deal");
    } finally {
      setSaving(false);
    }
  }

  async function patchDeal(id: string, patch: Partial<Deal>) {
    const before = deals;
    setDeals((d) => d.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    try {
      const updated = await updateDeal(id, patch);
      setDeals((d) => d.map((x) => (x.id === id ? updated : x)));
      setSelected((s) => (s?.id === id ? updated : s));
    } catch (err: any) {
      setDeals(before);
      setError(err.message || "Failed to update deal");
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteDeal(id);
      setDeals((d) => d.filter((x) => x.id !== id));
      setSelected(null);
    } catch (err: any) {
      setError(err.message || "Failed to delete deal");
    }
  }

  if (!configured) {
    return (
      <div className="card card-pad empty">
        The deal pipeline needs a database. Add the Supabase keys to <code>frontend/.env.local</code> (see README).
      </div>
    );
  }

  if (userLoading) return <div className="card card-pad empty">Loading…</div>;

  if (!user) {
    return (
      <div className="card card-pad" style={{ textAlign: "center", padding: 48 }}>
        <h2 className="section-title" style={{ marginBottom: 8 }}>Sign in to manage your deal pipeline</h2>
        <p className="page-sub" style={{ marginBottom: 18 }}>Deals are saved to your account and private to you.</p>
        <Link href="/auth/login?next=/deals" className="btn btn-primary">Sign in</Link>
      </div>
    );
  }

  const pipelineValue = deals.filter((d) => d.stage !== "closed").reduce((sum, d) => sum + (Number(d.deal_value) || 0), 0);
  const closedValue = deals.filter((d) => d.stage === "closed").reduce((sum, d) => sum + (Number(d.deal_value) || 0), 0);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Deal Pipeline</h1>
          <p className="page-sub">
            {deals.length} deals · {formatValue(pipelineValue)} active pipeline · {formatValue(closedValue)} closed. Drag cards between stages.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={15} /> New deal
        </button>
      </div>

      {error && (
        <div style={{ background: "var(--neg-soft)", color: "var(--neg)", padding: "10px 12px", borderRadius: 8, fontSize: 13, marginBottom: 12 }}>
          {error}
        </div>
      )}

      {loading && !deals.length ? (
        <div className="card card-pad empty">Loading deals…</div>
      ) : !deals.length ? (
        <div className="card card-pad empty">No deals yet. Create your first one to start tracking your pipeline.</div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(200px, 1fr))", gap: "1rem", overflowX: "auto" }}>
          {STAGES.map((s) => (
            <PipelineColumn
              key={s.id}
              title={s.title}
              stage={s.id}
              deals={deals}
              onDealClick={setSelected}
              onDropDeal={(id, stage) => {
                const deal = deals.find((d) => d.id === id);
                if (deal && deal.stage !== stage) patchDeal(id, { stage });
              }}
            />
          ))}
        </div>
      )}

      {showCreate && (
        <Modal onClose={() => setShowCreate(false)}>
          <form onSubmit={handleCreate} style={{ display: "grid", gap: 12 }}>
            <h2 className="section-title">New deal</h2>
            <Field label="Deal name">
              <input className="input" required maxLength={200} placeholder="Project Atlas" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
            <div className="grid grid-2">
              <Field label="Stage">
                <select className="select" value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })}>
                  {STAGES.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
                </select>
              </Field>
              <Field label="Deal type">
                <select className="select" value={form.deal_type} onChange={(e) => setForm({ ...form, deal_type: e.target.value })}>
                  {DEAL_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Deal value (USD)">
                <input className="input" type="number" min={0} placeholder="5000000000" value={form.deal_value} onChange={(e) => setForm({ ...form, deal_value: e.target.value })} />
              </Field>
              <Field label="Company ticker">
                <input className="input" maxLength={12} placeholder="AAPL" value={form.company_ticker} onChange={(e) => setForm({ ...form, company_ticker: e.target.value.toUpperCase() })} />
              </Field>
            </div>
            <Field label="Sector">
              <input className="input" maxLength={80} placeholder="Technology" value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} />
            </Field>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" className="btn btn-ghost" onClick={() => setShowCreate(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving || !form.name.trim()}>{saving ? "Saving…" : "Create deal"}</button>
            </div>
          </form>
        </Modal>
      )}

      {selected && (
        <Modal onClose={() => setSelected(null)}>
          <div style={{ display: "grid", gap: 14 }}>
            <div>
              <h2 className="section-title" style={{ fontSize: 20 }}>{selected.name}</h2>
              <p className="page-sub">
                {[selected.deal_type, selected.sector, selected.company_ticker].filter(Boolean).join(" · ") || "—"}
              </p>
            </div>
            <div className="grid grid-2">
              <Field label="Stage">
                <select className="select" value={selected.stage} onChange={(e) => patchDeal(selected.id, { stage: e.target.value })}>
                  {STAGES.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
                </select>
              </Field>
              <Field label="Deal value">
                <div className="num" style={{ fontSize: 18, fontWeight: 700, paddingTop: 6 }}>{formatValue(selected.deal_value)}</div>
              </Field>
            </div>
            {selected.company_ticker && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Link className="btn btn-ghost" href={`/comps/${selected.company_ticker}`}>Comps</Link>
                <Link className="btn btn-ghost" href={`/valuation/${selected.company_ticker}`}>Valuation</Link>
                <Link className="btn btn-ghost" href={`/pitch/${selected.company_ticker}`}>Pitch deck</Link>
              </div>
            )}
            <Field label="Notes">
              <textarea className="input" rows={4} maxLength={5000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Key contacts, next steps, diligence items…" />
            </Field>
            <div style={{ fontSize: 12, color: "var(--text-3)" }}>
              Created {new Date(selected.created_at).toLocaleDateString()} · Updated {new Date(selected.updated_at).toLocaleString()}
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "space-between" }}>
              <button className="btn btn-ghost" style={{ color: "var(--neg)" }} onClick={() => handleDelete(selected.id)}>
                <Trash2 size={14} /> Delete
              </button>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-ghost" onClick={() => setSelected(null)}>Close</button>
                <button className="btn btn-primary" disabled={notes === (selected.notes || "")} onClick={() => patchDeal(selected.id, { notes })}>
                  Save notes
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "block" }}>
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}

function Modal({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(11,18,32,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 16 }}
    >
      <div onClick={(e) => e.stopPropagation()} className="card card-pad" style={{ width: "100%", maxWidth: 560, maxHeight: "90vh", overflowY: "auto" }}>
        {children}
      </div>
    </div>
  );
}
