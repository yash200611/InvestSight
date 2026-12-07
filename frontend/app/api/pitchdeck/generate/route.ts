import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { getCompanySnapshot, getQuote, type CompanySnapshot } from "@/lib/server/market-data";
import { getSupabaseServer, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export interface Slide {
  slide_id: string;
  title: string;
  type: string;
  content: string[];
}

const DECK_TYPES = ["M&A", "IPO", "General"] as const;

// Snapshot values are in USD millions.
const money = (millions: number) => {
  if (!millions) return "n/a";
  const abs = Math.abs(millions);
  if (abs >= 1_000_000) return `$${(millions / 1_000_000).toFixed(2)}T`;
  if (abs >= 1_000) return `$${(millions / 1_000).toFixed(1)}B`;
  return `$${millions.toFixed(0)}M`;
};
const multiple = (x: number) => (x ? `${x.toFixed(1)}x` : "n/a");
const pct = (x: number) => (x ? `${x.toFixed(1)}%` : "n/a");

function factSheet(c: CompanySnapshot, price?: number) {
  return [
    `${c.name} (${c.ticker}) — ${c.industry}, ${c.exchange}`,
    price ? `Share price: $${price.toFixed(2)}` : null,
    `Market cap: ${money(c.marketCap)} | Enterprise value: ${money(c.enterpriseValue)}`,
    `Revenue (TTM): ${money(c.revenue)} | EBITDA (TTM): ${money(c.ebitda)} | Net income (TTM): ${money(c.netIncome)}`,
    `EBITDA margin: ${pct(c.ebitdaMargin)} | Revenue growth (YoY): ${pct(c.growth)}`,
    `EV/Revenue: ${multiple(c.evToRevenue)} | EV/EBITDA: ${multiple(c.evToEbitda)} | P/E: ${multiple(c.peRatio)}`,
    `Debt/Equity: ${c.debtToEquity ? c.debtToEquity.toFixed(2) : "n/a"} | ROE: ${pct(c.roe * 100)} | Beta: ${c.beta ? c.beta.toFixed(2) : "n/a"}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** Slides built purely from reported data — used when no AI key is set. */
function dataSlides(deckType: string, a: CompanySnapshot, aPrice: number, t: CompanySnapshot | null, tPrice: number): Slide[] {
  const overview = (c: CompanySnapshot, price: number) => [
    `${c.industry} · ${c.exchange}`,
    price ? `Share price $${price.toFixed(2)}` : "Share price n/a",
    `Market cap ${money(c.marketCap)} · EV ${money(c.enterpriseValue)}`,
    `Revenue ${money(c.revenue)} · EBITDA ${money(c.ebitda)} (${pct(c.ebitdaMargin)} margin)`,
    `Revenue growth ${pct(c.growth)} YoY · Net income ${money(c.netIncome)}`,
  ];
  const slides: Slide[] = [
    {
      slide_id: "1",
      title: t ? `${a.name} / ${t.name}` : `${a.name} — ${deckType} Discussion Materials`,
      type: "cover",
      content: [deckType === "General" ? "Discussion materials" : `${deckType} discussion materials`, new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })],
    },
    { slide_id: "2", title: `${a.name} Overview`, type: "company_overview", content: overview(a, aPrice) },
  ];
  if (t) slides.push({ slide_id: "3", title: `${t.name} Overview`, type: "target_overview", content: overview(t, tPrice) });

  const rows = t ? [a, t] : [a];
  slides.push({
    slide_id: String(slides.length + 1),
    title: "Trading Multiples",
    type: "valuation",
    content: rows.map((c) => `${c.ticker}: EV/Revenue ${multiple(c.evToRevenue)} · EV/EBITDA ${multiple(c.evToEbitda)} · P/E ${multiple(c.peRatio)}`),
  });

  if (t && t.marketCap > 0 && a.marketCap > 0) {
    const combinedRevenue = a.revenue + t.revenue;
    const combinedEbitda = a.ebitda + t.ebitda;
    slides.push({
      slide_id: String(slides.length + 1),
      title: "Illustrative Combination (pre-synergy, pre-premium)",
      type: "pro_forma",
      content: [
        `Relative size: target equity value is ${((t.marketCap / a.marketCap) * 100).toFixed(1)}% of acquirer`,
        `Combined revenue ${money(combinedRevenue)} · combined EBITDA ${money(combinedEbitda)}`,
        `Combined EBITDA margin ${pct(combinedRevenue ? (combinedEbitda / combinedRevenue) * 100 : 0)}`,
        `Target EV at current multiple ${money(t.enterpriseValue)}; at 30% premium ≈ ${money(t.marketCap * 1.3 + (t.enterpriseValue - t.marketCap))}`,
      ],
    });
  }

  slides.push({
    slide_id: String(slides.length + 1),
    title: "Balance Sheet & Returns",
    type: "financials",
    content: rows.map((c) => `${c.ticker}: Debt/Equity ${c.debtToEquity ? c.debtToEquity.toFixed(2) : "n/a"} · Current ratio ${c.currentRatio ? c.currentRatio.toFixed(2) : "n/a"} · ROE ${pct(c.roe * 100)} · ROA ${pct(c.roa * 100)}`),
  });
  return slides;
}

function parseAiSlides(raw: string): Slide[] | null {
  try {
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : parsed.slides;
    if (!Array.isArray(list) || !list.length) return null;
    return list.map((s: any, i: number) => ({
      slide_id: String(i + 1),
      title: String(s.title || `Slide ${i + 1}`),
      type: String(s.type || "content"),
      content: (Array.isArray(s.content) ? s.content : Array.isArray(s.bullets) ? s.bullets : []).map(String),
    }));
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const symbol = String(body.ticker || "").trim().toUpperCase();
  const targetSymbol = String(body.target_ticker || "").trim().toUpperCase();
  const deckType = DECK_TYPES.includes(body.deck_type) ? body.deck_type : "General";
  const advisors: string[] = Array.isArray(body.advisors) ? body.advisors.map(String).filter(Boolean).slice(0, 6) : [];

  if (!symbol) return NextResponse.json({ error: "Ticker required" }, { status: 400 });

  let acquirer: CompanySnapshot;
  let target: CompanySnapshot | null = null;
  try {
    acquirer = await getCompanySnapshot(symbol);
    if (targetSymbol) target = await getCompanySnapshot(targetSymbol);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Company data unavailable" }, { status: 404 });
  }
  const [aQuote, tQuote] = await Promise.all([
    getQuote(symbol).catch(() => null),
    target ? getQuote(targetSymbol).catch(() => null) : Promise.resolve(null),
  ]);

  let slides: Slide[] | null = null;
  let aiGenerated = false;
  let aiError: string | null = null;

  if (process.env.OPENAI_API_KEY) {
    const facts = [
      `Deck type: ${deckType}`,
      advisors.length ? `Advisors: ${advisors.join(", ")}` : null,
      `\nCOMPANY${target ? " (ACQUIRER)" : ""}:\n${factSheet(acquirer, aQuote?.current)}`,
      target ? `\nTARGET:\n${factSheet(target, tQuote?.current)}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        temperature: 0.4,
        max_tokens: 3000,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are an investment banking associate drafting a pitch book. Use ONLY the figures in the fact sheet; never invent numbers, " +
              "and write 'n/a' where data is missing. Qualitative points must be framed as discussion items, not facts. " +
              'Return JSON: {"slides":[{"title":string,"type":string,"content":string[]}]} with 7-9 slides, 3-5 concise bullets each.',
          },
          {
            role: "user",
            content:
              `${facts}\n\nSlides: cover, executive summary, ${target ? "strategic rationale, target overview, illustrative pro forma combination, " : "company overview, investment highlights, "}` +
              `valuation (trading multiples), key risks, next steps.`,
          },
        ],
      });
      slides = parseAiSlides(completion.choices[0]?.message?.content || "");
      aiGenerated = Boolean(slides);
      if (!slides) aiError = "AI returned an unreadable response";
    } catch (error: any) {
      aiError = error?.status === 401 ? "OpenAI key rejected" : error?.message || "AI generation failed";
    }
  }

  if (!slides) slides = dataSlides(deckType, acquirer, aQuote?.current || 0, target, tQuote?.current || 0);

  // Persist for signed-in users (row-level security scopes it to them).
  let pitchId: string | null = null;
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseServer();
    const { data: auth } = await supabase.auth.getUser();
    if (auth.user) {
      const { data } = await supabase
        .from("pitch_decks")
        .insert({ ticker: symbol, target_ticker: targetSymbol || null, deck_type: deckType, slides, ai_generated: aiGenerated, user_id: auth.user.id })
        .select("id")
        .single();
      pitchId = data?.id ?? null;
    }
  }

  return NextResponse.json({
    pitch_id: pitchId,
    ticker: symbol,
    target_ticker: targetSymbol || null,
    deck_type: deckType,
    company_name: acquirer.name,
    target_name: target?.name ?? null,
    slides,
    ai_generated: aiGenerated,
    ai_error: aiError,
    saved: Boolean(pitchId),
    created_at: new Date().toISOString(),
  });
}
