# InvestSight

**Capital-markets workbench for equity research and investment banking workflows** — live market data, trading comps, valuation, an AI analyst copilot, pitch-book generation with PowerPoint export, and a per-user deal pipeline.

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3ecf8e?logo=supabase&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-local%20LLM-000000?logo=ollama&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-gpt--4o--mini-412991?logo=openai&logoColor=white)

Every number on screen comes from reported data (Finnhub). When a figure is not reported, the app shows "—" instead of estimating it.

---

## Features

| Module | What it does |
| --- | --- |
| **Command Center / Global Markets** | Live quotes across equity indices, fixed income & credit, commodities, FX and crypto (via ETF proxies), refreshed every 30 s. |
| **Screening** | Filters a 24-name large-cap universe by sector, market cap, P/E and EBITDA margin, using live fundamentals. |
| **Company Intelligence** | Profile, live quote, TTM financials, valuation multiples, returns, recent news and AI-written highlights. |
| **Trading Comps** | Builds a peer set (by industry, or chosen by you) and calculates the EV/Revenue, EV/EBITDA, P/E and margin medians. |
| **Valuation** | Implied EV, equity value and price per share from multiples, with a sensitivity table and football-field chart. Comes pre-filled from reported revenue, EBITDA, net debt and share count. |
| **AI Copilot** | Chat analyst. It finds the tickers in your question, loads their live price, fundamentals and headlines, and answers from that data only. |
| **Pitch Decks** | M&A, IPO or company pitch books drafted from live fundamentals, with an acquirer/target pro forma. You can edit slides in the browser and **export to .pptx**. Decks are saved to your account. |
| **Deal Pipeline** | Kanban board across five stages with drag-and-drop, deal notes, and links to that deal's comps, valuation and deck. Stored in Postgres and private to each user. |
| **Auth** | Email and password accounts through Supabase Auth. Sessions are cookie-based and refreshed by Next.js middleware. |

## Architecture

```
Browser (React, Next.js App Router)
   │  typed client: frontend/lib/api.ts
   ▼
Next.js API routes  (frontend/app/api/*)    ← the backend
   │
   ├─ lib/server/market-data.ts   Finnhub → normalized company, quote, news and comps models
   ├─ lib/server/ai.ts            one chat() entry point → local Ollama (e.g. qwen3:8b) or OpenAI;
   │                              copilot, deck drafting, insights; prompts limited to the fetched data
   └─ Supabase                    Postgres with row-level security + Auth
```

- **Backend-for-frontend:** provider keys stay on the server, the browser only calls `/api/*`, and routes return normalized shapes rather than raw vendor payloads.
- **Row-level security:** API routes query Supabase as the signed-in user, so Postgres policies (`auth.uid() = user_id`) make sure no one can read or change another user's deals or decks.
- **Caching:** Finnhub responses are cached for a set time per endpoint (quotes 30 s, news 15 min, fundamentals 1 h, profiles 24 h), which keeps the app inside the free tier's 60 requests/min.
- **Pluggable LLM:** the AI features run fully on-device through Ollama's OpenAI-compatible API (no key, no cost) or on OpenAI, chosen by environment variable. Thinking mode is turned off for reasoning models, and insights load separately so a slow local model never holds up the page.
- **Health checks:** `/api/health` checks each provider, and a banner in the app flags any key that is missing or invalid.

### API

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/search?q=` | Company search |
| GET | `/api/company/:ticker` | Normalized company snapshot |
| GET | `/api/comps/:ticker` | Snapshot + live quote |
| POST | `/api/comps/run` | Comps table for `{ symbol, peers? }` |
| GET | `/api/valuation/:ticker` | Valuation seed (revenue, EBITDA, net debt, shares) |
| POST | `/api/valuation/run` | Implied valuation range + sensitivity |
| GET | `/api/intelligence?symbol=` | Company intelligence (data) |
| GET | `/api/intelligence/insights?symbol=` | AI-written highlights, risks, positioning |
| GET | `/api/market-data?symbols=` | Batch live quotes |
| POST | `/api/screening` | Screen by criteria |
| POST | `/api/copilot` | AI analyst chat grounded in live data |
| POST | `/api/pitchdeck/generate` | Generate (and save) a pitch deck |
| GET | `/api/pitchdeck/saved` | Your saved decks |
| GET/POST | `/api/deals` | List / create deals |
| PATCH/DELETE | `/api/deals/:id` | Update stage, notes, etc. / delete |
| GET | `/api/health` | Provider status |

## Getting started

**Requirements:** Node 18.17+, free [Finnhub](https://finnhub.io) and [Supabase](https://supabase.com) accounts, and an AI provider: either [Ollama](https://ollama.com) running locally (free) or an [OpenAI](https://platform.openai.com) key.

```bash
git clone https://github.com/yash200611/InvestSight.git
cd InvestSight
npm install
cp frontend/.env.example frontend/.env.local   # then fill in the keys
```

**Local AI (optional, free):**

```bash
ollama pull qwen3:8b        # ~5 GB; runs well on 16 GB RAM
# frontend/.env.local
OLLAMA_MODEL=qwen3:8b
```

When `OLLAMA_MODEL` is set it takes priority over `OPENAI_API_KEY`.

**Database setup (one time):**
1. Create a Supabase project.
2. Open **SQL Editor → New query**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
3. Copy **Project URL** and the **anon public** key from **Settings → API** into `frontend/.env.local`.
4. Optional, for local testing: turn off **Authentication → Providers → Email → Confirm email** so new accounts can sign in right away.

**Run it:**

```bash
npm run dev            # http://localhost:3000
# or a production build
npm run build && npm start
```

Visit `/api/health`. It should report `"ok": true` for Finnhub, AI and Supabase.

## Deployment (Vercel)

1. Import the repo on [vercel.com/new](https://vercel.com/new) and set **Root Directory** to `frontend`.
2. In **Settings → Environment Variables**, add these (`.env.local` is never deployed):

   | Variable | Value |
   | --- | --- |
   | `FINNHUB_API_KEY` | your Finnhub key |
   | `OPENAI_API_KEY` | an OpenAI key, **or** a free [Groq](https://console.groq.com/keys) key |
   | `OPENAI_BASE_URL` | Groq only: `https://api.groq.com/openai/v1` |
   | `OPENAI_MODEL` | Groq only: `llama-3.3-70b-versatile` |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |

   Don't set `OLLAMA_MODEL` on Vercel. Ollama runs on your own machine, and the hosted app can't reach it.
3. **Redeploy** (Deployments → ⋯ → Redeploy). `NEXT_PUBLIC_*` values are built into the bundle, so a redeploy is needed after changing them.
4. In Supabase **Authentication → URL Configuration**, set the Site URL to your Vercel domain and add `https://<your-domain>/auth/callback` to the redirect URLs.
5. Open `https://<your-domain>/api/health`. Every service should report `"ok": true`.

## Project structure

```
frontend/
  app/                 pages (App Router) and api/ routes
  components/          shell, auth, deals, pitch, comps, valuation, markets
  lib/
    api.ts             typed browser client
    server/            market-data service, deal validation
    services/finnhub.ts
    supabase/          browser and server clients
    export-pptx.ts     client-side PowerPoint export
  middleware.ts        Supabase session refresh
supabase/schema.sql    tables + row-level security policies
```

## Data notes

- Fundamentals are trailing-twelve-month figures derived from Finnhub per-share metrics multiplied by shares outstanding. Enterprise value is Finnhub's reported EV.
- Finnhub's free tier does not price raw indices or FX, so the markets pages use liquid ETFs as clearly labelled proxies (for example SPY for the S&P 500).
- AI output is for research and demonstration only and is not investment advice.
