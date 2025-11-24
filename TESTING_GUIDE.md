# 🧪 InvestSight Testing Guide

## Prerequisites

Before testing, ensure:
1. ✅ Dependencies installed: `cd frontend && npm install`
2. ✅ `.env.local` has your Supabase anon key
3. ✅ Supabase schema has been run
4. ✅ Google OAuth is enabled in Supabase
5. ✅ Dev server is running: `npm run dev`

---

## 🚀 Start Testing

### 1. Start the Development Server

```bash
cd frontend
npm run dev
```

Visit: **http://localhost:3000**

You should see the app shell with:
- **Left**: Dark navy sidebar with navigation
- **Top**: Search bar and user controls
- **Center**: Page content

---

## 📄 Test Each Page Step-by-Step

### ✅ TEST 1: Authentication

#### **Action:**
1. Look for "Login with Google" button in the topbar (or create a login page)
2. Click "Login with Google"

#### **Expected Result:**
- Redirects to Google OAuth
- Shows Google account selector
- After selecting account, redirects back to app
- You should see your name/avatar in the sidebar user block

#### **Verify in Supabase:**
1. Go to https://vbrnnspaadryomweqguo.supabase.co
2. Navigate to **Authentication → Users**
3. You should see your Google account listed

#### **Common Issues:**
- **"Redirect URL mismatch"**: Check Google OAuth settings
- **"Invalid credentials"**: Verify Supabase Google provider is enabled

---

### ✅ TEST 2: Comps Tool (`/comps`)

#### **Action 1: Search for a Company**
1. Navigate to **http://localhost:3000/comps**
2. Type "AAPL" in the search box
3. Wait for dropdown results

#### **Expected Result:**
- Dropdown appears with company suggestions
- Should show "Apple Inc" with ticker AAPL

#### **What's Happening Behind the Scenes:**
```
Frontend → /api/companies/search?q=AAPL → Finnhub API → Returns results
```

#### **Verify in Browser Console:**
```
Network tab → Look for:
- Request to: /api/companies/search?q=AAPL
- Status: 200
- Response: Array of companies
```

---

#### **Action 2: Select Company**
1. Click on "Apple Inc (AAPL)" from dropdown
2. Look at the left panel

#### **Expected Result:**
- Company snapshot card appears showing:
  - Ticker: AAPL
  - Sector
  - Market Cap
  - Revenue
  - EBITDA

---

#### **Action 3: Generate Comps**
1. Click **"Generate Comps"** button
2. Wait 2-5 seconds

#### **Expected Result:**
- Loading spinner appears
- Peer chips appear (e.g., MSFT, GOOGL, META, etc.)
- Table populates with columns:
  - Ticker
  - EV/EBITDA
  - EV/Revenue
  - P/E
  - EBITDA Margin
- Summary cards show:
  - Median EV/EBITDA (e.g., 12.5x)
  - Median P/E (e.g., 18.2x)

#### **What's Happening Behind the Scenes:**
```
Frontend → /api/comps/generate
         → Finnhub: Get peer list
         → FMP: Get financials for each peer
         → Calculate medians
         → Return JSON
```

#### **Verify Data Quality:**
- Numbers should be realistic (EV/EBITDA: 8-20x, P/E: 10-30x)
- At least 3-5 peers should appear
- No "NaN" or "undefined" in table

#### **Browser Console Check:**
```javascript
// Open console and check:
Network → /api/comps/generate
Response should have:
{
  "ticker": "AAPL",
  "peers": [ ... array of peer objects ... ],
  "summary": {
    "median_ev_ebitda": 12.5,
    "median_pe": 18.2
  }
}
```

---

### ✅ TEST 3: Valuation Engine (`/valuation`)

#### **Action 1: Enter Financials**
1. Navigate to **http://localhost:3000/valuation**
2. Enter in **Financials** panel:
   - Revenue: `100` (this means $100M)
   - EBITDA: `25` (this means $25M)

#### **Action 2: Enter Multiples**
1. Enter in **Multiples** panel:
   - EV/EBITDA: `12`
   - EV/Revenue: `3`

#### **Action 3: Run Valuation**
1. Click **"Run Valuation"** button

#### **Expected Result:**
- Large card appears showing:
  - **Implied Enterprise Value Range**
  - Low: $300M (Revenue × EV/Revenue = 100 × 3)
  - High: $300M (EBITDA × EV/EBITDA = 25 × 12)

- **Football Field Chart** appears with colored bars

- **Sensitivity Table** appears:
  ```
  EBITDA \ Multiple | 10.0x | 12.0x | 14.0x | 16.0x
  $22.5M           | 225   | 270   | 315   | 360
  $25.0M           | 250   | 300   | 350   | 400
  $27.5M           | 275   | 330   | 385   | 440
  ```

#### **What's Happening Behind the Scenes:**
```
Frontend → /api/valuation/implied
         → Calculations done server-side
         → Returns valuation range + sensitivity table
```

#### **Verify Math:**
- EV/EBITDA method: 25 × 12 = 300
- EV/Revenue method: 100 × 3 = 300
- Sensitivity values should be: EBITDA × Multiple

#### **Test Edge Cases:**
1. Try with only Revenue (no EBITDA)
2. Try with only EBITDA (no Revenue)
3. Both should still work

---

### ✅ TEST 4: Deal Pipeline (`/deals`)

#### **Action 1: View Kanban Board**
1. Navigate to **http://localhost:3000/deals**
2. You should see 5 columns:
   - Sourcing
   - Pitch
   - Mandate
   - Execution
   - Closed

#### **Expected Result:**
- Empty Kanban board (no deals yet)
- Each column has a header with count (0)

---

#### **Action 2: Create a Deal**
1. Click **"+ New Deal"** button
2. Modal appears
3. Fill in form:
   - Name: `"Acme Corp Acquisition"`
   - Stage: `"Pitch"`
   - Company Ticker: `"ACME"`
   - Deal Value: `500` (means $500M)
4. Click **"Create"**

#### **Expected Result:**
- Modal closes
- Deal card appears in "Pitch" column
- Card shows:
  - Name: "Acme Corp Acquisition"
  - Ticker: ACME
  - Value: $500.0M
  - Stage badge (yellow for "Pitch")
  - Last updated timestamp

#### **What's Happening Behind the Scenes:**
```
Frontend → /api/deals (POST)
         → Supabase: Insert into deals table
         → RLS checks user is authenticated
         → Returns created deal
```

#### **Verify in Supabase:**
1. Go to Supabase Table Editor
2. Open `deals` table
3. You should see your new deal row

---

#### **Action 3: Click Deal Card**
1. Click on the deal card you just created

#### **Expected Result:**
- Modal opens showing deal details
- Shows all deal information
- (Currently placeholder - you can enhance this)

---

### ✅ TEST 5: Pitch Deck Generator (`/pitch`)

#### **Action 1: Generate a Deck**
1. Navigate to **http://localhost:3000/pitch**
2. Click **"+ Generate Deck"** button
3. Modal appears
4. Fill in:
   - Ticker: `"AAPL"`
   - Deal Type: `"M&A"`
5. Click **"Generate"**

#### **Expected Result:**
- Modal closes
- Loading spinner for 3-10 seconds (OpenAI is thinking)
- Left panel populates with slides:
  - Slide 1: Cover Page
  - Slide 2: Executive Summary
  - Slide 3: Financial Snapshot
  - Slide 4: Valuation
  - Slide 5: Strategic Rationale
- Right panel shows slide editor for Slide 1

#### **What's Happening Behind the Scenes:**
```
Frontend → /api/pitch/generate
         → Finnhub: Get company profile
         → FMP: Get key metrics
         → OpenAI GPT-4: Generate slide content
         → Returns structured JSON with slides
```

#### **Verify AI Quality:**
- Slide titles should be professional
- Content should reference the company (AAPL/Apple)
- Should have 4-6 slides minimum

#### **Browser Console Check:**
```javascript
Network → /api/pitch/generate
Response:
{
  "pitch_id": "pitch_1234567890",
  "ticker": "AAPL",
  "deck_type": "M&A",
  "slides": [ ... array of slide objects ... ]
}
```

---

#### **Action 2: Select Different Slides**
1. Click on "Slide 2" in left panel
2. Click on "Slide 3"

#### **Expected Result:**
- Right panel updates to show selected slide's content
- Selected slide in left panel has blue highlight

---

#### **Action 3: Edit Slide**
1. Select a slide
2. Change the title in the text input
3. Type new title

#### **Expected Result:**
- Title updates in real-time in the editor
- (Note: Currently updates local state, not saved to Supabase yet)

---

### ✅ TEST 6: Intelligence Dashboard (NEW PAGE)

Currently not implemented, but here's how it WOULD work:

#### **Action:**
1. Navigate to **http://localhost:3000/intelligence**
2. Enter ticker: `"TSLA"`
3. Click "Analyze"

#### **Expected Result (when built):**
- **Company Profile** (Finnhub): Name, sector, market cap
- **Real-Time Quote** (Finnhub): Current price, change, % change
- **News Feed** (Finnhub): Recent headlines
- **5-Year Financials** (FMP): Revenue/EBITDA chart
- **AI Strategic Insights** (OpenAI): 
  - Investment highlights
  - Key risks
  - Market opportunities
  - Competitive positioning

---

## 🔍 Advanced Testing

### Test API Routes Directly

You can test API routes using `curl` or Postman:

#### Test Company Search
```bash
curl http://localhost:3000/api/companies/search?q=AAPL
```

Expected: JSON array of companies

#### Test Comps Generation
```bash
curl -X POST http://localhost:3000/api/comps/generate \
  -H "Content-Type: application/json" \
  -d '{"ticker":"AAPL","custom_peers":["MSFT","GOOGL"]}'
```

Expected: JSON with peers and summary

#### Test Valuation
```bash
curl -X POST http://localhost:3000/api/valuation/implied \
  -H "Content-Type: application/json" \
  -d '{
    "financials": {"revenue": 100000000, "ebitda": 25000000},
    "multiples": {"ev_ebitda": 12, "ev_revenue": 3}
  }'
```

Expected: JSON with valuation range

---

## 🐛 Common Issues & Fixes

### Issue 1: "Network Error" or "Failed to fetch"

**Cause:** API keys not set or incorrect

**Fix:**
1. Check `frontend/.env.local` has all keys
2. Restart dev server: `npm run dev`
3. Check browser console for specific error

---

### Issue 2: Empty Results from Comps/Valuation

**Cause:** API rate limits or invalid ticker

**Fix:**
1. Try a different ticker (AAPL, MSFT, GOOGL)
2. Check Finnhub API quota: https://finnhub.io/dashboard
3. Check FMP API quota: https://financialmodelingprep.com/developer/docs/pricing

---

### Issue 3: OpenAI Pitch Generation Fails

**Cause:** Invalid OpenAI key or rate limit

**Fix:**
1. Verify OpenAI key in `.env.local`
2. Check OpenAI usage: https://platform.openai.com/usage
3. Fallback: The code has built-in fallback slides if OpenAI fails

---

### Issue 4: Supabase Auth Not Working

**Cause:** Google OAuth not configured

**Fix:**
1. Supabase → Authentication → Providers → Google
2. Enable Google provider
3. Add Client ID + Secret from Google Cloud Console
4. Add redirect URL: `https://vbrnnspaadryomweqguo.supabase.co/auth/v1/callback`

---

### Issue 5: "Cannot find module" errors

**Cause:** Dependencies not installed

**Fix:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

---

## ✅ Full Test Checklist

Use this checklist to verify everything works:

- [ ] **Dev server starts without errors**
- [ ] **Sidebar displays with navy background**
- [ ] **Topbar displays with search bar**
- [ ] **Login with Google works**
- [ ] **Comps: Search returns results**
- [ ] **Comps: Generate creates peer table**
- [ ] **Comps: Table shows realistic multiples**
- [ ] **Comps: Summary cards display medians**
- [ ] **Valuation: Inputs accept numbers**
- [ ] **Valuation: Run returns valuation range**
- [ ] **Valuation: Sensitivity table renders**
- [ ] **Valuation: Football field chart shows bars**
- [ ] **Deals: Kanban board displays**
- [ ] **Deals: New Deal form opens**
- [ ] **Deals: Create deal adds card to board**
- [ ] **Deals: Card shows in correct column**
- [ ] **Pitch: Generate modal opens**
- [ ] **Pitch: Generate creates slides (may take 10s)**
- [ ] **Pitch: Slide list populates**
- [ ] **Pitch: Click slide updates editor**
- [ ] **Pitch: Edit title works**

---

## 🎯 Success Criteria

**Your app is working correctly if:**

1. ✅ All pages load without errors
2. ✅ Comps generates realistic peer data
3. ✅ Valuation calculations are correct
4. ✅ Deals can be created and displayed
5. ✅ Pitch deck generates AI content
6. ✅ No console errors (except for missing features)
7. ✅ Data looks professional and realistic

---

## 📊 Monitoring Tips

### Browser Console

Always have the browser console open (F12 or Cmd+Option+I):

**Watch for:**
- ✅ Green 200 status codes (success)
- ⚠️ Yellow warnings (non-critical)
- ❌ Red errors (need to fix)

### Network Tab

Monitor API calls:
- Check request payloads
- Verify response data
- Measure response times

### Supabase Dashboard

Monitor in real-time:
1. **Authentication → Users**: See who's logged in
2. **Table Editor**: See data being created
3. **Logs → API Logs**: See database queries
4. **Auth → Logs**: See login attempts

---

## 🚀 Next Steps After Testing

Once everything works:

1. **Deploy to Vercel**
   ```bash
   vercel
   ```

2. **Update Production URLs**
   - Supabase redirect URLs
   - Google OAuth authorized origins

3. **Add More Features**
   - Save comps to Supabase
   - Save valuations to Supabase
   - Drag-and-drop Kanban
   - Export to Excel/PPTX

4. **Add Error Boundaries**
   - Catch and display errors gracefully
   - Add Sentry for error tracking

---

**You're ready to test! 🎉**

Start with the basics (auth, search) and work your way up to advanced features (AI generation).
