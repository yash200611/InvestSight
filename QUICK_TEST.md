# ⚡ Quick 5-Minute Test

Copy-paste these commands to test InvestSight end-to-end:

---

## 🚀 Step 1: Start Server (Terminal 1)

```bash
cd /Users/king_yasho/Documents/InvestSight/frontend
npm install
npm run dev
```

**Wait for:** `Ready - started server on 0.0.0.0:3000`

---

## 🧪 Step 2: Test API Routes (Terminal 2)

### Test Company Search (Finnhub)
```bash
curl "http://localhost:3000/api/companies/search?q=AAPL"
```

**✅ Expected:** JSON array with Apple Inc

---

### Test Comps Generation (Finnhub + FMP)
```bash
curl -X POST http://localhost:3000/api/comps/generate \
  -H "Content-Type: application/json" \
  -d '{"ticker":"AAPL"}'
```

**✅ Expected:** JSON with peers array and summary (takes 3-5 seconds)

---

### Test Valuation Engine
```bash
curl -X POST http://localhost:3000/api/valuation/implied \
  -H "Content-Type: application/json" \
  -d '{
    "financials": {"revenue": 100000000, "ebitda": 25000000},
    "multiples": {"ev_ebitda": 12, "ev_revenue": 3}
  }'
```

**✅ Expected:** JSON with valuation_range and sensitivity_table

---

### Test Pitch Generation (OpenAI)
```bash
curl -X POST http://localhost:3000/api/pitch/generate \
  -H "Content-Type: application/json" \
  -d '{"ticker":"AAPL","deck_type":"M&A"}'
```

**✅ Expected:** JSON with slides array (takes 5-10 seconds)

---

## 🌐 Step 3: Test in Browser

### Open Pages:

1. **Dashboard:**
   ```
   http://localhost:3000/dashboard
   ```
   **✅ See:** Sidebar + Topbar

2. **Comps:**
   ```
   http://localhost:3000/comps
   ```
   **✅ Do:** 
   - Type "AAPL" in search
   - Click "Generate Comps"
   - See table with peers

3. **Valuation:**
   ```
   http://localhost:3000/valuation
   ```
   **✅ Do:**
   - Enter: Revenue: 100, EBITDA: 25
   - Enter: EV/EBITDA: 12, EV/Revenue: 3
   - Click "Run Valuation"
   - See: $300M valuation

4. **Deals:**
   ```
   http://localhost:3000/deals
   ```
   **✅ Do:**
   - Click "+ New Deal"
   - Create a test deal
   - See card in Kanban

5. **Pitch:**
   ```
   http://localhost:3000/pitch
   ```
   **✅ Do:**
   - Click "+ Generate Deck"
   - Enter: AAPL, M&A
   - Wait 5-10 seconds
   - See AI-generated slides

---

## ✅ Success Checklist

Run through this quickly:

```
□ Server starts without errors
□ curl commands return JSON (not errors)
□ Comps search returns companies
□ Comps generation shows peer table
□ Valuation returns numbers
□ Deals Kanban displays
□ Pitch generates slides with AI
```

---

## 🐛 If Something Fails

### API Returns Error?
```bash
# Check environment variables
cat /Users/king_yasho/Documents/InvestSight/frontend/.env.local

# Should show all API keys
```

### Module Not Found?
```bash
cd frontend
npm install
```

### Still Broken?
Check browser console (F12) for detailed error messages.

---

## 📊 Visual Verification

### What You Should See:

**Sidebar:**
- Dark navy background (#0A1128)
- Gold icons (#C9A86A) on hover
- Navigation links

**Topbar:**
- Light gray background
- Search bar with 🔍
- Notification bell
- User avatar

**Comps Table:**
- Navy header
- White rows
- Sortable columns
- Realistic numbers (8-20x multiples)

**Valuation:**
- Three-column layout
- Large value card
- Colorful football field chart
- Sensitivity table grid

**Deals Kanban:**
- 5 columns
- Colored stage badges
- Hover effects on cards

**Pitch Deck:**
- Left: Slide list (280px width)
- Right: Editor panel
- Numbered slides

---

**Total Time: ~5 minutes** ⏱️

If all checks pass, your app is production-ready! 🎉
