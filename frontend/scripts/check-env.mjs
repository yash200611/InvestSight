#!/usr/bin/env node
// Lists which environment variables are set, what each one powers, and what
// happens without it. Reads frontend/.env.local and .env (like Next.js), with
// real environment variables (e.g. on Vercel) taking precedence.
// Values are never printed.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fileVars = {};
for (const name of [".env", ".env.local"]) {
  const path = join(root, name);
  if (!existsSync(path)) continue;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) fileVars[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const get = (k) => (process.env[k] ?? fileVars[k] ?? "").trim();
const has = (k) => get(k) !== "";
const hosted = Boolean(process.env.VERCEL);

const checks = [
  {
    feature: "Market data (Company Intelligence, Comparables, Valuation, Screening)",
    required: true,
    vars: ["FINNHUB_API_KEY"],
    ok: () => has("FINNHUB_API_KEY"),
    missing: "Every price and fundamental is empty. Get a free key at https://finnhub.io/register.",
  },
  {
    feature: "Peer volatility for Private Company Valuation",
    required: false,
    vars: ["TIINGO_API_KEY"],
    ok: () => has("TIINGO_API_KEY"),
    missing: "Volatility must be entered by hand. Free key at https://www.tiingo.com/account/api/token.",
  },
  {
    feature: "AI commentary (insights, copilot, AI-drafted decks)",
    required: false,
    vars: ["OPENAI_API_KEY", "OPENAI_BASE_URL", "OPENAI_MODEL", "OLLAMA_MODEL", "OLLAMA_BASE_URL"],
    ok: () => has("OPENAI_API_KEY") || (!hosted && has("OLLAMA_MODEL")),
    missing: "AI sections are hidden; all sourced figures still work. Set OPENAI_API_KEY (OpenAI, or Groq with OPENAI_BASE_URL), or OLLAMA_MODEL when running locally.",
  },
  {
    feature: "Accounts and saved work (sign-in, saved valuations, deals, decks)",
    required: false,
    vars: ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"],
    ok: () => has("NEXT_PUBLIC_SUPABASE_URL") && has("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    missing: "Sign-in is disabled; work is kept in the browser only. Create a Supabase project and run supabase/schema.sql.",
  },
  {
    feature: "Production diagnostics banner (?diagnostics=<token>)",
    required: false,
    vars: ["DIAGNOSTICS_TOKEN"],
    ok: () => has("DIAGNOSTICS_TOKEN"),
    missing: "No admin view of service health in production (visitors never see it either way).",
  },
];

const green = (s) => `\x1b[32m${s}\x1b[0m`;
const red = (s) => `\x1b[31m${s}\x1b[0m`;
const yellow = (s) => `\x1b[33m${s}\x1b[0m`;

console.log(`\nInvestSight environment check (${hosted ? "Vercel" : "local: frontend/.env.local"})\n`);
let failed = false;
for (const c of checks) {
  const ok = c.ok();
  const mark = ok ? green("✓") : c.required ? red("✗") : yellow("–");
  console.log(`${mark} ${c.feature}`);
  console.log(`    ${c.vars.map((v) => (has(v) ? green(v) : v)).join(", ")}`);
  if (!ok) {
    console.log(`    ${c.required ? red("Missing (required):") : yellow("Not set (optional):")} ${c.missing}`);
    if (c.required) failed = true;
  }
}

const warnings = [];
if (hosted && has("OLLAMA_MODEL")) warnings.push("OLLAMA_MODEL is set on Vercel. Ollama only runs on your own machine, and it overrides OPENAI_API_KEY, so AI will fail. Remove it in Vercel.");
if (has("OPENAI_BASE_URL") && !has("OPENAI_API_KEY")) warnings.push("OPENAI_BASE_URL is set but OPENAI_API_KEY is not.");
if (has("NEXT_PUBLIC_SUPABASE_URL") !== has("NEXT_PUBLIC_SUPABASE_ANON_KEY")) warnings.push("Only one of the two Supabase variables is set; both are needed.");
if (warnings.length) {
  console.log("");
  for (const w of warnings) console.log(`${yellow("!")} ${w}`);
}
console.log(`\nNEXT_PUBLIC_* values are baked in at build time: after changing them on Vercel, redeploy.\n`);
process.exit(failed ? 1 : 0);
