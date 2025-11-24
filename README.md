# InvestSight

**Goldman Sachs-Grade Investment Banking Platform**

AI-powered deal execution platform for investment banking professionals.

---

## 🎯 Features

- **Comps Analysis** - Automated comparable company analysis with AI-suggested peers
- **Valuation Engine** - DCF and multiples-based valuation with sensitivity analysis
- **Deal Pipeline** - Kanban-style deal tracking with stage management
- **Pitch Deck Generator** - AI-powered pitch deck creation with GPT-4
- **Company Intelligence** - Comprehensive company insights with real-time data

---

## 🏗️ Tech Stack

**Frontend:**
- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS + shadcn/ui
- Lucide React (icons)

**Backend APIs:**
- Finnhub (real-time market data, company profiles)
- Financial Modeling Prep (detailed financials, ratios)
- OpenAI GPT-4 (AI-powered insights and content generation)
- Supabase (database, authentication, file storage)

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Environment Variables

Create `.env.local` in `/frontend`:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://vbrnnspaadryomweqguo.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_KEY=your_service_key

# External APIs
FMP_API_KEY=your_fmp_key
FINNHUB_API_KEY=your_finnhub_key
OPENAI_API_KEY=your_openai_key
```

### 3. Database Setup

Run the Supabase schema:

```bash
# In Supabase SQL Editor, run:
supabase_schema.sql
```

### 4. Start Development Server

```bash
npm run dev
```

Visit **http://localhost:3000**

---

## 📁 Project Structure

```
InvestSight/
├── frontend/
│   ├── app/
│   │   ├── dashboard/          # Dashboard with stats
│   │   ├── comps/              # Comps analysis
│   │   ├── valuation/          # Valuation engine
│   │   ├── deals/              # Deal pipeline
│   │   ├── pitch/              # Pitch deck generator
│   │   ├── intelligence/       # Company intelligence
│   │   └── api/                # Next.js API routes
│   ├── components/             # React components
│   ├── lib/
│   │   ├── api.ts             # Frontend API client
│   │   ├── supabase.ts        # Supabase client
│   │   └── services/          # Business logic
│   └── ...
├── supabase_schema.sql        # Database schema
└── README.md
```

---

## 🎨 UI Components

### Dashboard (`/dashboard`)
- Real-time deal statistics
- Quick action buttons
- Pipeline overview
- Trend indicators

### Comps Page (`/comps`)
- Auto-search with dropdown
- Company snapshot card
- Peer selection
- Multiples table
- Summary statistics

### Valuation Page (`/valuation`)
- Auto-populate from ticker
- Revenue/EBITDA inputs
- Multiple selection
- Sensitivity table
- Football field chart

### Deals Page (`/deals`)
- Kanban board (5 stages)
- Drag-and-drop cards
- Create deal modal
- Deal detail view

### Pitch Deck (`/pitch`)
- AI-powered generation
- Slide editor
- Export to PowerPoint
- Multiple deck types

---

## 🔌 API Routes

### Company Search
```bash
GET /api/search?q=AAPL
```

### Company Details (Comps)
```bash
GET /api/comps/AAPL
```

### Run Comps Analysis
```bash
POST /api/comps/run
Body: { symbol: "AAPL", peers: ["MSFT", "GOOGL"] }
```

### Valuation Auto-Fetch
```bash
GET /api/valuation/AAPL
```

### Run Valuation
```bash
POST /api/valuation/run
Body: { revenue, ebitda, evEbitdaMultiple, evRevenueMultiple }
```

### Deals CRUD
```bash
GET /api/deals/list
POST /api/deals/create
POST /api/deals/update-stage
```

### Generate Pitch Deck
```bash
POST /api/pitchdeck/generate
Body: { symbol: "AAPL", deckType: "M&A" }
```

### Company Intelligence
```bash
GET /api/intelligence?symbol=AAPL
```

---

## 🧪 Testing

### Test API Endpoints

```bash
# Search
curl "http://localhost:3000/api/search?q=AAPL"

# Company details
curl "http://localhost:3000/api/comps/AAPL"

# Valuation
curl -X POST http://localhost:3000/api/valuation/run \
  -H "Content-Type: application/json" \
  -d '{"revenue":100000000000,"ebitda":25000000000,"evEbitdaMultiple":12,"evRevenueMultiple":3}'

# Deals
curl "http://localhost:3000/api/deals/list"
```

### Test UI

1. **Dashboard**: Navigate to `/dashboard` - should show stats and quick actions
2. **Comps**: Type "AAPL" in search, select from dropdown, click "Generate Comps"
3. **Valuation**: Search "AAPL", fields auto-populate, click "Run Valuation"
4. **Deals**: Create new deal, drag between stages
5. **Pitch**: Generate deck for any ticker

---

## 🎨 Design System

### Colors

- **Midnight Navy**: `#0A1128` (sidebar background)
- **GS Gold**: `#C9A86A` (primary actions, highlights)
- **Slate Gray**: `#6B7280` (secondary text)
- **Light Gray**: `#F9FAFB` (background)
- **Success**: `#10B981` (positive metrics)
- **Error**: `#EF4444` (negative metrics)

### Typography

- **Font**: System UI (Inter, SF Pro, Segoe UI)
- **Headings**: 700 weight
- **Body**: 400-500 weight
- **Labels**: 11-13px, uppercase

### Spacing

- **Card padding**: 1.5rem
- **Gap**: 1-1.5rem
- **Border radius**: 8-12px

---

## 📊 Data Flow

### Comps Workflow
```
User → Search "AAPL" → /api/search
     → Select → /api/comps/AAPL
     → Generate → /api/comps/run → Display table
```

### Valuation Workflow
```
User → Search "AAPL" → /api/valuation/AAPL → Auto-populate fields
     → Run Valuation → /api/valuation/run → Display results
```

### Deals Workflow
```
User → Load page → /api/deals/list → Display Kanban
     → Create deal → /api/deals/create → Update UI
     → Drag card → /api/deals/update-stage → Update UI
```

---

## 🔐 Security

- API keys stored server-side only (never exposed to browser)
- Supabase RLS (Row Level Security) enabled
- Authentication via Supabase Auth
- CORS configured for production domains

---

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel
```

### Environment Variables

Set in Vercel dashboard:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_KEY`
- `FMP_API_KEY`
- `FINNHUB_API_KEY`
- `OPENAI_API_KEY`

---

## 📝 License

Proprietary - All Rights Reserved

---

## 👥 Support

For issues or questions, contact the development team.

---

**Built with ❤️ for Investment Banking Professionals**
