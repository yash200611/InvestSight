# 🎯 InvestSight

**AI-Powered Deal Execution Platform for Investment Banking**

InvestSight is a professional-grade, full-stack investment banking platform that streamlines the entire M&A workflow—from deal sourcing and comparable company analysis to pitch deck generation and valuation modeling. Built with modern technologies and designed for Goldman Sachs-level standards.

![InvestSight Banner](https://img.shields.io/badge/Investment%20Banking-AI%20Powered-blue?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)
![Node.js](https://img.shields.io/badge/Node.js-20-green?style=for-the-badge&logo=node.js)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Configuration](#-configuration)
- [Development](#-development)
- [Deployment](#-deployment)
- [License](#-license)

---

## ✨ Features

### 🔍 **Intelligence Module**
- **Company Strategic Snapshots**: AI-generated investment highlights, risks, and market opportunities
- **Real-time Market Data**: Live quotes, financial metrics, and news from Finnhub API
- **Peer Analysis**: Automatic identification of comparable companies
- **Graceful Fallback**: Mock data support for offline/demo mode

### 📊 **Comps Analysis**
- **Interactive Peer Selection**: Click to toggle recommended peers in/out of analysis
- **Dynamic Metrics**: Real-time calculation of Median EV/EBITDA, P/E, EV/Revenue
- **Mean & Median Statistics**: Automated summary rows with proper null handling
- **Company Snapshot Cards**: Professional display of key financials

### 💰 **Valuation Tools**
- **Football Field Charts**: Visual valuation range comparison
- **Sensitivity Tables**: Multi-dimensional valuation scenarios
- **Implied Price Calculation**: Equity value and per-share pricing
- **Auto-populate**: Fetch company data automatically by ticker

### 🎯 **Deal Pipeline**
- **Kanban Board**: 5-stage pipeline (Sourcing → Pitch → Mandate → Execution → Closed)
- **Professional Deal Cards**: Deal type, sector, value, and timeline tracking
- **In-memory Persistence**: Session-based deal storage (Supabase-ready)
- **Create Deal Modal**: Comprehensive form with validation

### 📑 **Pitch Deck Generation**
- **AI-Powered Slides**: OpenAI GPT-4 generates M&A-specific content
- **Slide Editor**: Edit slide titles and bullet points inline
- **Export Functionality**: Download decks (future: PPTX export)
- **Deal-Specific**: Supports acquirer/target scenarios

### 🎨 **Professional UI/UX**
- **Design System**: CSS variables for consistent theming (navy + gold palette)
- **Responsive Layout**: Sidebar navigation with topbar
- **Error Handling**: Graceful degradation and user-friendly error messages
- **Loading States**: Skeleton loaders and progress indicators

---

## 🛠️ Tech Stack

### **Frontend**
- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Language**: TypeScript
- **Styling**: Vanilla CSS with design tokens
- **State Management**: React hooks + in-memory stores
- **Data Fetching**: Native `fetch` with custom API client

### **Backend (Future)**
- **Runtime**: Node.js 20
- **Framework**: NestJS (modular architecture)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth (demo mode supported)

### **External APIs**
- **Market Data**: [Finnhub Stock API](https://finnhub.io/)
- **AI Insights**: [OpenAI GPT-4](https://openai.com/)
- **Database**: [Supabase](https://supabase.com/) (optional)

### **Development Tools**
- **Package Manager**: npm
- **Linting**: ESLint
- **Type Checking**: TypeScript strict mode
- **Version Control**: Git + GitHub

---

## 🚀 Getting Started

### **Prerequisites**
- Node.js 20+ and npm
- API Keys (optional for core features):
  - Finnhub API Key (free tier: [finnhub.io](https://finnhub.io/))
  - OpenAI API Key ([platform.openai.com](https://platform.openai.com/))
  - Supabase Project (optional: [supabase.com](https://supabase.com/))

### **Installation**

1. **Clone the repository**
   ```bash
   git clone https://github.com/yash200611/InvestSight.git
   cd InvestSight
   ```

2. **Install dependencies**
   ```bash
   # Frontend
   cd frontend
   npm install

   # Backend (optional)
   cd ../backend
   npm install
   ```

3. **Configure environment variables**

   Create `frontend/.env.local`:
   ```env
   # Optional - API keys (app works without them using mock data)
   FINNHUB_API_KEY=your_finnhub_key_here
   OPENAI_API_KEY=your_openai_key_here
   
   # Optional - Supabase (not required for core features)
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_KEY=your_supabase_service_key
   ```

   **Note**: The app includes intelligent fallbacks:
   - **No Finnhub key?** → Uses mock company data
   - **No OpenAI key?** → Returns placeholder insights
   - **No Supabase?** → In-memory storage for deals

4. **Run the development server**
   ```bash
   cd frontend
   npm run dev
   ```

5. **Open your browser**
   ```
   http://localhost:3000
   ```

---

## 📁 Project Structure

```
InvestSight/
├── frontend/
│   ├── app/
│   │   ├── api/                    # Next.js API routes
│   │   │   ├── intelligence/       # Company intelligence endpoint
│   │   │   ├── comps/              # Comparable company analysis
│   │   │   ├── valuation/          # Valuation calculator
│   │   │   ├── deals/              # Deal CRUD operations
│   │   │   └── pitchdeck/          # Pitch deck generation
│   │   ├── comps/                  # Comps analysis page
│   │   ├── deals/                  # Deal pipeline page
│   │   ├── intelligence/           # Intelligence page
│   │   ├── pitch/                  # Pitch deck page
│   │   ├── valuation/              # Valuation page
│   │   ├── layout.tsx              # Root layout
│   │   └── globals.css             # Global styles
│   ├── components/
│   │   ├── comps/                  # Comps components
│   │   ├── deals/                  # Deal pipeline components
│   │   ├── pitch/                  # Pitch deck components
│   │   ├── shell/                  # Sidebar, Topbar
│   │   └── valuation/              # Valuation charts
│   ├── lib/
│   │   ├── api.ts                  # API client functions
│   │   ├── services/               # External API services
│   │   ├── stores/                 # In-memory data stores
│   │   └── mock/                   # Mock data providers
│   ├── styles/
│   │   └── design-tokens.css       # CSS variables
│   └── package.json
├── backend/                        # NestJS backend (optional)
│   ├── src/
│   │   └── modules/
│   │       ├── companies/
│   │       ├── pitch/
│   │       └── auth/
│   └── package.json
└── README.md
```

---

## 📡 API Documentation

### **Core Endpoints**

#### **GET /api/intelligence?symbol={TICKER}**
Returns comprehensive company intelligence with AI insights.

**Response:**
```json
{
  "profile": { "name": "Apple Inc.", "ticker": "AAPL", "sector": "Technology" },
  "quote": { "current": 185.92, "change": 2.15, "changePercent": 1.17 },
  "financials": { "latest": { "revenue": 383000000000, "ebitda": 120000000000 } },
  "valuation": { "peRatio": 29.5, "evToEbitda": 22.3 },
  "peers": ["MSFT", "GOOGL", "META"],
  "news": [...],
  "aiInsights": "Investment highlights..."
}
```

#### **POST /api/comps/run**
Generates comparable company analysis.

**Request:**
```json
{
  "symbol": "AAPL",
  "peers": ["MSFT", "GOOGL"]  // optional custom peers
}
```

**Response:**
```json
{
  "target": { "symbol": "AAPL", "name": "Apple Inc.", ... },
  "peers": [...],
  "multiplesTable": [...],
  "summary": {
    "medianEvEbitda": 15.2,
    "medianPE": 25.3,
    "medianEvRevenue": 4.1
  }
}
```

#### **POST /api/valuation/run**
Calculates implied enterprise value and equity value.

**Request:**
```json
{
  "revenue": 50000,        // in millions
  "ebitda": 12000,
  "evEbitdaMultiple": 12.5,
  "evRevenueMultiple": 3.2
}
```

**Response:**
```json
{
  "valuationLow": 120000,
  "valuationMid": 150000,
  "valuationHigh": 160000,
  "valuation_range": { "low": 120000, "high": 160000 },
  "sensitivityTable": [...],
  "footballField": [...]
}
```

#### **GET /api/deals/list**
Returns all deals from in-memory store.

**Response:**
```json
[
  {
    "id": "1",
    "name": "Project Atlas - Tech Unicorn IPO",
    "stage": "mandate",
    "deal_value": 15000000000,
    "deal_type": "IPO",
    "sector": "Technology",
    "created_at": "2024-01-15T10:00:00Z"
  }
]
```

#### **POST /api/deals/create**
Creates a new deal.

**Request:**
```json
{
  "name": "Project Zeus - AI Startup Acquisition",
  "stage": "sourcing",
  "deal_value": 5000000000,
  "company_ticker": "ZEUS",
  "deal_type": "M&A",
  "sector": "Technology"
}
```

---

## ⚙️ Configuration

### **API Keys Setup**

1. **Finnhub (Free Tier)**
   - Sign up at [finnhub.io](https://finnhub.io/)
   - Get your API key from the dashboard
   - Add to `.env.local` as `FINNHUB_API_KEY`
   - **Rate Limit**: 60 calls/minute

2. **OpenAI (Paid)**
   - Create account at [platform.openai.com](https://platform.openai.com/)
   - Generate API key from API keys section
   - Add to `.env.local` as `OPENAI_API_KEY`
   - **Model Used**: GPT-4 (for pitch decks and intelligence)

3. **Supabase (Optional)**
   - Create project at [supabase.com](https://supabase.com/)
   - Get URL and keys from project settings
   - Add all three keys to `.env.local`
   - **Used For**: Deal persistence (future: user auth)

### **Running Without API Keys**

The app is designed to work fully without ANY API keys:
- **Intelligence**: Returns mock company data
- **Comps**: Uses Finnhub free tier or mock peers
- **Valuation**: Works entirely client-side (no API needed)
- **Deals**: Uses in-memory storage (persists during session)
- **Pitch**: Returns sample slides

---

## 🔧 Development

### **Available Scripts**

```bash
# Frontend
npm run dev          # Start development server (port 3000)
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint

# Backend (optional)
npm run dev          # Start NestJS dev server (port 4000)
npm run build        # Build backend
npm run start:prod   # Start production server
```

### **Code Quality**

- **TypeScript Strict Mode**: Enabled for type safety
- **ESLint**: Configured with Next.js recommended rules
- **Null Safety**: Optional chaining (`?.`) used throughout
- **Error Boundaries**: Graceful fallbacks for API failures

### **Development Tips**

1. **Clear Next.js Cache**
   ```bash
   rm -rf .next && npm run dev
   ```

2. **Check API Routes**
   - API routes log to terminal console
   - Use browser DevTools Network tab
   - Check `console.log` statements in API routes

3. **Mock Data Testing**
   - Temporarily remove API keys from `.env.local`
   - Verify all pages still render correctly
   - Check fallback UI states

---

## 🚀 Deployment

### **Vercel (Recommended)**

1. Push code to GitHub
2. Import project in [Vercel Dashboard](https://vercel.com/)
3. Add environment variables in Vercel project settings
4. Deploy

### **Environment Variables for Production**

```env
FINNHUB_API_KEY=xxxxx
OPENAI_API_KEY=xxxxx
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxx
SUPABASE_SERVICE_KEY=xxxxx
NODE_ENV=production
```

### **Build Optimization**

- Next.js automatic code splitting
- Image optimization enabled
- CSS minification in production
- TypeScript type checking pre-build

---

## 📊 Features Roadmap

### ✅ **Completed**
- [x] Company Intelligence with AI insights
- [x] Interactive Comps Analysis
- [x] Valuation Calculator with Football Field
- [x] Deal Pipeline Kanban Board
- [x] Pitch Deck Generation
- [x] Mock data fallbacks
- [x] Professional UI/UX

### 🚧 **In Progress**
- [ ] Drag-and-drop deal cards between stages
- [ ] Export pitch decks to PPTX
- [ ] Historical financial data charts
- [ ] User authentication with Supabase
- [ ] Deal notes and file uploads

### 🔮 **Planned**
- [ ] AI-powered deal matching
- [ ] Real-time collaboration
- [ ] Mobile app (React Native)
- [ ] Integration with Bloomberg Terminal
- [ ] Advanced DCF modeling
- [ ] Email notifications for deal updates

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Finnhub** for providing comprehensive market data API
- **OpenAI** for GPT-4 AI capabilities
- **Next.js** team for the amazing framework
- **Supabase** for backend infrastructure
- **Goldman Sachs** for design inspiration

---

## 📧 Contact

**Project Maintainer**: Yash  
**GitHub**: [@yash200611](https://github.com/yash200611)  
**Repository**: [InvestSight](https://github.com/yash200611/InvestSight)

---

<div align="center">
  <p>Built with ❤️ for Investment Bankers</p>
  <p>
    <a href="https://github.com/yash200611/InvestSight/issues">Report Bug</a>
    ·
    <a href="https://github.com/yash200611/InvestSight/issues">Request Feature</a>
  </p>
</div>
