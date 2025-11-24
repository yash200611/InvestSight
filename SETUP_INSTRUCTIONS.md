# InvestSight Setup Instructions

## 🚀 Quick Start Guide

This guide will get your Goldman Sachs-grade InvestSight platform running in production mode with all integrations.

---

## 📋 Prerequisites

- Node.js 18+ installed
- Supabase account (with Google OAuth configured)
- API keys for: Finnhub, FMP, OpenAI

---

## 1️⃣ Supabase Setup

### A. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note your:
   - Project URL: `https://[your-project].supabase.co`
   - Anon key: (found in Settings > API)
   - Service role key: (found in Settings > API)

### B. Enable Google OAuth

1. Go to Authentication > Providers > Google
2. Enable Google provider
3. Add your Google OAuth credentials:
   - Client ID
   - Client Secret
4. Add authorized redirect URL: `https://[your-project].supabase.co/auth/v1/callback`

### C. Run Database Schema

1. Go to SQL Editor in Supabase
2. Copy entire contents of `/supabase_schema.sql`
3. Run the SQL script
4. Verify tables are created

---

## 2️⃣ Install Dependencies

```bash
# Frontend
cd frontend
npm install

# This will install:
# - Next.js
# - Supabase client & auth helpers
# - OpenAI SDK
# - React
```

---

## 3️⃣ Configure Environment Variables

### Frontend: `/frontend/.env.local`

```env
# Supabase (Public - safe for frontend)
NEXT_PUBLIC_SUPABASE_URL=https://vbrnnspaadryomweqguo.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# External APIs (SERVER-SIDE ONLY - NEVER EXPOSED TO BROWSER)
FINNHUB_API_KEY=d4e8j3pr01qgp2f7bj7gd4e8j3pr01qgp2f7bj80
FMP_API_KEY=oakaZqP4wCZd0ctV0eB79M4fYu7fp2b9
OPENAI_API_KEY=sk-proj-...your-key-here...
```

**⚠️ IMPORTANT:** 
- `NEXT_PUBLIC_*` variables are safe for the browser
- Other API keys are ONLY used server-side in `/app/api/*` routes
- Never import API keys into client components

---

## 4️⃣ Run the Application

```bash
cd frontend
npm run dev
```

Visit: **http://localhost:3000**

---

## 🔐 How Authentication Works

### Login Flow

1. User clicks "Login with Google"
2. Supabase redirects to Google OAuth
3. Google authenticates user
4. Callback returns to `/auth/callback`
5. Session token stored in browser
6. User redirected to `/dashboard`

### Protected Routes

All data operations check for `auth.uid()` in Supabase RLS policies. No user ID = no access.

---

## 📊 How Each Feature Uses Your APIs

### **Comps Workspace**

- **Finnhub**: Company profiles, peer lists, real-time prices
- **FMP**: Financial statements, multiples, ratios
- **OpenAI**: Peer justification narrative
- **Supabase**: Save/load comps analysis

### **Valuation Engine**

- **FMP**: Financial metrics (revenue, EBITDA)
- **Finnhub**: Real-time EV/EBITDA multiples
- **Supabase**: Save valuations

### **Deal Pipeline**

- **Supabase ONLY**: Deals, notes, documents, stage transitions

### **Pitch Deck Generator**

- **Finnhub**: Company profile, basic metrics
- **FMP**: Detailed financials
- **OpenAI**: Generate slide content with GPT-4
- **Supabase**: Save pitch decks

### **Intelligence Dashboard**

- **Finnhub**: Real-time quote, peers, news
- **FMP**: Historical financials, 5-year trends
- **OpenAI**: Strategic insights and commentary
- **Supabase**: Save favorite companies

---

## 🛡️ Security Architecture

```
Browser (Frontend)
    ↓
Next.js Client Components (public code)
    ↓ calls
Next.js API Routes (/app/api/*)
    ↓ server-side only
External APIs (Finnhub, FMP, OpenAI)
```

**Key Points:**
- API keys NEVER sent to browser
- All external calls happen in `/app/api/*` routes
- Supabase RLS enforces user-level access control
- Google OAuth handles authentication securely

---

## 📁 Project Structure

```
/frontend
  /app
    /api                    ← Server-side API routes (secure)
      /companies
      /comps
      /valuation
      /pitch
      /intelligence
    /auth/callback         ← OAuth callback handler
    /dashboard             ← Main pages
    /comps
    /valuation
    /deals
    /pitch
    /intelligence
  /components
    /shell                 ← Sidebar, Topbar
    /comps                 ← Comps-specific components
    /valuation            ← Valuation components
    /deals                ← Deal cards, Kanban
    /pitch                ← Pitch deck editor
    /auth                 ← Login button
  /lib
    /supabase.ts          ← Supabase client
    /api.ts               ← API helpers
```

---

## 🧪 Testing the Integration

### 1. Test Authentication

1. Click "Login with Google"
2. Complete OAuth flow
3. Should redirect to dashboard
4. Check Supabase > Authentication > Users (user should appear)

### 2. Test Comps

1. Go to `/comps`
2. Search for a ticker (e.g., "AAPL")
3. Select company
4. Click "Generate Comps"
5. Should see table with peers and multiples (from Finnhub + FMP)

### 3. Test Valuation

1. Go to `/valuation`
2. Enter financials and multiples
3. Click "Run Valuation"
4. Should see valuation range and sensitivity table

### 4. Test Pitch Deck

1. Go to `/pitch`
2. Click "+ Generate Deck"
3. Enter ticker (e.g., "AAPL")
4. Click "Generate"
5. OpenAI generates slides with GPT-4

### 5. Test Intelligence

1. Go to `/intelligence`
2. Enter ticker
3. Should see:
   - Company profile (Finnhub)
   - Real-time price (Finnhub)
   - News (Finnhub)
   - Historical financials (FMP)
   - AI insights (OpenAI)

---

## 🔧 Troubleshooting

### "Cannot find module '@supabase/supabase-js'"

```bash
cd frontend
npm install
```

### "Invalid API key" errors

Check `.env.local` has correct keys and restart dev server:

```bash
npm run dev
```

### Google OAuth not working

1. Verify redirect URL in Google Cloud Console
2. Check Supabase > Authentication > Providers > Google is enabled
3. Ensure callback route exists: `/app/auth/callback/route.ts`

### Supabase RLS blocking queries

Run this in Supabase SQL Editor to check policies:

```sql
SELECT * FROM pg_policies WHERE schemaname = 'public';
```

---

## 📝 Next Steps

1. **Deploy Frontend**: Vercel (auto-detects Next.js)
2. **Production URLs**: Update redirect URLs in Supabase and Google OAuth
3. **Rate Limits**: Monitor API usage for Finnhub, FMP, OpenAI
4. **Caching**: Add Redis for frequently accessed data
5. **Analytics**: Add Supabase analytics or PostHog

---

## 🎯 Architecture Summary

**InvestSight = 4-Source Intelligence System**

| Layer | Purpose |
|-------|---------|
| **OpenAI** | AI-generated narratives, insights, rationale |
| **FMP** | Deep financial data (10 years, statements, ratios) |
| **Finnhub** | Real-time prices, news, company profiles |
| **Supabase** | Auth, database, file storage, RLS |

**Data Flow:**

```
User → Next.js Frontend → Next.js API Routes → External APIs → Database
                    ↓
                Supabase (Auth + Data)
```

---

## 📧 Support

If you encounter issues:
1. Check console logs (browser and terminal)
2. Verify all environment variables are set
3. Ensure Supabase schema ran successfully
4. Check API key quotas haven't been exceeded

---

**You're all set! 🎉**

Run `npm run dev` and start building Goldman Sachs-grade deal execution tools.
