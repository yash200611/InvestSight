export const DEAL_STAGES = ["sourcing", "pitch", "mandate", "execution", "closed"] as const;
export type DealStage = (typeof DEAL_STAGES)[number];

export interface DealInput {
  name?: string;
  stage?: DealStage;
  company_ticker?: string | null;
  deal_value?: number | null;
  deal_type?: string | null;
  sector?: string | null;
  notes?: string | null;
}

const optionalText = (v: unknown, max: number) => {
  if (v === undefined) return undefined;
  if (v === null) return null;
  if (typeof v !== "string") return "invalid";
  const t = v.trim();
  if (t.length > max) return "invalid";
  return t || null;
};

/** Validate a create (partial=false) or update (partial=true) deal payload. */
export function parseDealInput(body: any, { partial }: { partial: boolean }): { value: DealInput } | { error: string } {
  if (!body || typeof body !== "object") return { error: "Invalid JSON body" };
  const out: DealInput = {};

  if (body.name !== undefined || !partial) {
    if (typeof body.name !== "string" || !body.name.trim()) return { error: "Deal name is required" };
    if (body.name.trim().length > 200) return { error: "Deal name too long" };
    out.name = body.name.trim();
  }

  if (body.stage !== undefined) {
    if (!DEAL_STAGES.includes(body.stage)) return { error: `Stage must be one of: ${DEAL_STAGES.join(", ")}` };
    out.stage = body.stage;
  }

  if (body.deal_value !== undefined && body.deal_value !== null && body.deal_value !== "") {
    const n = Number(body.deal_value);
    if (!Number.isFinite(n) || n < 0) return { error: "Deal value must be a positive number" };
    out.deal_value = n;
  } else if (body.deal_value === null) {
    out.deal_value = null;
  }

  const ticker = optionalText(body.company_ticker, 12);
  const dealType = optionalText(body.deal_type, 60);
  const sector = optionalText(body.sector, 80);
  const notes = optionalText(body.notes, 5000);
  if ([ticker, dealType, sector, notes].includes("invalid")) return { error: "Invalid text field" };
  if (ticker !== undefined) out.company_ticker = ticker ? ticker.toUpperCase() : null;
  if (dealType !== undefined) out.deal_type = dealType;
  if (sector !== undefined) out.sector = sector;
  if (notes !== undefined) out.notes = notes;

  if (partial && Object.keys(out).length === 0) return { error: "No fields to update" };
  return { value: out };
}
