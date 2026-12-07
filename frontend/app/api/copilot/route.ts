import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { getCompanySnapshot, getNews, getQuote, type CompanySnapshot } from "@/lib/server/market-data";

export const dynamic = "force-dynamic";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

const STOPWORDS = new Set([
  "A", "I", "AN", "AND", "ARE", "AS", "AT", "BE", "BY", "CEO", "CFO", "DCF", "EV", "EPS", "ETF", "FOR", "GDP", "IN", "IPO", "IS",
  "IT", "LBO", "M", "MA", "OF", "ON", "OR", "PE", "THE", "TO", "TTM", "US", "USA", "USD", "VS", "WHAT", "WHY", "HOW", "AI", "EBITDA", "ROE", "ROA", "YOY", "Q",
]);

/** Pull candidate tickers from "$NVDA" or standalone all-caps words like "NVDA". */
function extractTickers(text: string): string[] {
  const found = new Set<string>();
  for (const m of text.matchAll(/\$([A-Za-z]{1,5})\b/g)) found.add(m[1].toUpperCase());
  for (const m of text.matchAll(/\b([A-Z]{2,5})\b/g)) if (!STOPWORDS.has(m[1])) found.add(m[1]);
  return Array.from(found);
}

const m = (millions: number) => (millions ? `$${(millions / 1000).toFixed(1)}B` : "n/a");
const x = (v: number) => (v ? `${v.toFixed(1)}x` : "n/a");
const p = (v: number) => (v ? `${v.toFixed(1)}%` : "n/a");

async function buildContext(ticker: string) {
  const company: CompanySnapshot = await getCompanySnapshot(ticker);
  const [quote, news] = await Promise.all([getQuote(ticker).catch(() => null), getNews(ticker)]);
  const lines = [
    `### ${company.name} (${company.ticker}) — ${company.industry}`,
    quote ? `Price $${quote.current.toFixed(2)} (${quote.changePercent >= 0 ? "+" : ""}${quote.changePercent.toFixed(2)}% today)` : "Price n/a",
    `Market cap ${m(company.marketCap)}, EV ${m(company.enterpriseValue)}`,
    `TTM revenue ${m(company.revenue)}, EBITDA ${m(company.ebitda)} (${p(company.ebitdaMargin)} margin), net income ${m(company.netIncome)}`,
    `Revenue growth YoY ${p(company.growth)}; ROE ${p(company.roe * 100)}; Debt/Equity ${company.debtToEquity ? company.debtToEquity.toFixed(2) : "n/a"}; Beta ${company.beta ? company.beta.toFixed(2) : "n/a"}`,
    `EV/Revenue ${x(company.evToRevenue)}, EV/EBITDA ${x(company.evToEbitda)}, P/E ${x(company.peRatio)}`,
    news.length ? `Recent headlines:\n${news.slice(0, 5).map((n) => `- ${new Date(n.datetime * 1000).toISOString().slice(0, 10)} ${n.source}: ${n.headline}`).join("\n")}` : "No recent headlines.",
  ];
  return { ticker: company.ticker, name: company.name, text: lines.join("\n") };
}

export async function POST(request: NextRequest) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: "AI Copilot needs OPENAI_API_KEY in frontend/.env.local." }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const messages: Msg[] = Array.isArray(body?.messages)
    ? body.messages
        .filter((msg: any) => (msg?.role === "user" || msg?.role === "assistant") && typeof msg.content === "string")
        .slice(-12)
        .map((msg: any) => ({ role: msg.role, content: msg.content.slice(0, 4000) }))
    : [];
  const last = messages[messages.length - 1];
  if (!last || last.role !== "user") return NextResponse.json({ error: "Ask a question" }, { status: 400 });

  const explicit: string[] = Array.isArray(body?.tickers) ? body.tickers.map((t: any) => String(t).toUpperCase()) : [];
  const candidates = Array.from(new Set([...explicit, ...extractTickers(last.content)])).slice(0, 4);
  const contexts = (await Promise.all(candidates.map((t) => buildContext(t).catch(() => null)))).filter(
    (c): c is NonNullable<typeof c> => c !== null
  );

  const system = [
    "You are InvestSight Copilot, an equity research and investment banking analyst.",
    "Ground every number in the LIVE DATA section. If a figure is not there, say it is not available rather than estimating it.",
    "Be concise and structured (short headers, bullets). Distinguish facts from your analytical judgement. This is not investment advice.",
    contexts.length
      ? `\nLIVE DATA (Finnhub, as of ${new Date().toISOString().slice(0, 16)}Z):\n\n${contexts.map((c) => c.text).join("\n\n")}`
      : "\nNo company data was loaded for this question. If the user is asking about a specific company, ask them for its ticker.",
  ].join("\n");

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.3,
      max_tokens: 1200,
      messages: [{ role: "system", content: system }, ...messages],
    });
    return NextResponse.json({
      answer: completion.choices[0]?.message?.content || "",
      sources: contexts.map((c) => ({ ticker: c.ticker, name: c.name })),
    });
  } catch (error: any) {
    const status = error?.status === 401 ? 503 : 502;
    const message = error?.status === 401 ? "OpenAI rejected the API key — update OPENAI_API_KEY." : error?.message || "AI request failed";
    return NextResponse.json({ error: message }, { status });
  }
}
