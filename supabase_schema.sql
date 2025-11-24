-- InvestSight Database Schema for Supabase
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'analyst',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Organizations table
CREATE TABLE public.organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User-Organization mapping (many-to-many)
CREATE TABLE public.user_org_map (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, org_id)
);

-- Companies (cache for frequently accessed companies)
CREATE TABLE public.companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticker TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  sector TEXT,
  industry TEXT,
  market_cap BIGINT,
  exchange TEXT,
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Saved Comps Analysis
CREATE TABLE public.saved_comps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  org_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  ticker TEXT NOT NULL,
  name TEXT,
  peers JSONB, -- array of peer tickers
  multiples JSONB, -- comps table data
  summary JSONB, -- median multiples
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Saved Valuations
CREATE TABLE public.saved_valuations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  org_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  ticker TEXT NOT NULL,
  name TEXT,
  financials JSONB, -- revenue, ebitda, etc
  multiples JSONB, -- EV/EBITDA, EV/Revenue
  valuation_range JSONB, -- low, high
  sensitivity_table JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Deals
CREATE TABLE public.deals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  company_ticker TEXT,
  stage TEXT NOT NULL, -- sourcing, pitch, mandate, execution, closed
  deal_type TEXT, -- M&A, Capital Raise, Restructuring
  deal_value BIGINT,
  target_close_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Deal Notes
CREATE TABLE public.deal_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pitch Decks
CREATE TABLE public.pitch_decks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES public.deals(id) ON DELETE SET NULL,
  ticker TEXT,
  deal_type TEXT,
  slides JSONB, -- array of slide objects
  status TEXT DEFAULT 'draft', -- draft, final, archived
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Documents (for file uploads)
CREATE TABLE public.documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  file_path TEXT NOT NULL, -- Supabase Storage path
  file_type TEXT,
  file_size BIGINT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activity Log
CREATE TABLE public.activity_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  org_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  action TEXT NOT NULL, -- "created_comp", "ran_valuation", "updated_deal"
  entity_type TEXT, -- "comp", "valuation", "deal", "pitch"
  entity_id UUID,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Favorite Companies
CREATE TABLE public.favorite_companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  ticker TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, ticker)
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS)
-- ==========================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_org_map ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_comps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_valuations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deal_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pitch_decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorite_companies ENABLE ROW LEVEL SECURITY;

-- Users: users can read/update their own profile
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Companies: everyone can read (public data)
CREATE POLICY "Companies are viewable by everyone" ON public.companies
  FOR SELECT USING (true);

-- Saved Comps: users can only see their own or their org's
CREATE POLICY "Users can view own comps" ON public.saved_comps
  FOR SELECT USING (
    auth.uid() = user_id OR
    org_id IN (SELECT org_id FROM public.user_org_map WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can create own comps" ON public.saved_comps
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comps" ON public.saved_comps
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own comps" ON public.saved_comps
  FOR DELETE USING (auth.uid() = user_id);

-- Saved Valuations: same as comps
CREATE POLICY "Users can view own valuations" ON public.saved_valuations
  FOR SELECT USING (
    auth.uid() = user_id OR
    org_id IN (SELECT org_id FROM public.user_org_map WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can create own valuations" ON public.saved_valuations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own valuations" ON public.saved_valuations
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own valuations" ON public.saved_valuations
  FOR DELETE USING (auth.uid() = user_id);

-- Deals: org-level access
CREATE POLICY "Users can view org deals" ON public.deals
  FOR SELECT USING (
    org_id IN (SELECT org_id FROM public.user_org_map WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can create deals in their org" ON public.deals
  FOR INSERT WITH CHECK (
    org_id IN (SELECT org_id FROM public.user_org_map WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can update org deals" ON public.deals
  FOR UPDATE USING (
    org_id IN (SELECT org_id FROM public.user_org_map WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can delete org deals" ON public.deals
  FOR DELETE USING (
    org_id IN (SELECT org_id FROM public.user_org_map WHERE user_id = auth.uid())
  );

-- Deal Notes: can view notes on deals user has access to
CREATE POLICY "Users can view notes on accessible deals" ON public.deal_notes
  FOR SELECT USING (
    deal_id IN (
      SELECT id FROM public.deals WHERE org_id IN (
        SELECT org_id FROM public.user_org_map WHERE user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create notes on accessible deals" ON public.deal_notes
  FOR INSERT WITH CHECK (
    deal_id IN (
      SELECT id FROM public.deals WHERE org_id IN (
        SELECT org_id FROM public.user_org_map WHERE user_id = auth.uid()
      )
    )
  );

-- Pitch Decks: org-level access
CREATE POLICY "Users can view org pitch decks" ON public.pitch_decks
  FOR SELECT USING (
    auth.uid() = user_id OR
    org_id IN (SELECT org_id FROM public.user_org_map WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can create pitch decks" ON public.pitch_decks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own pitch decks" ON public.pitch_decks
  FOR UPDATE USING (auth.uid() = user_id);

-- Documents: deal-level access
CREATE POLICY "Users can view docs on accessible deals" ON public.documents
  FOR SELECT USING (
    deal_id IN (
      SELECT id FROM public.deals WHERE org_id IN (
        SELECT org_id FROM public.user_org_map WHERE user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can upload docs to accessible deals" ON public.documents
  FOR INSERT WITH CHECK (
    deal_id IN (
      SELECT id FROM public.deals WHERE org_id IN (
        SELECT org_id FROM public.user_org_map WHERE user_id = auth.uid()
      )
    )
  );

-- Activity Log: org-level read
CREATE POLICY "Users can view org activity" ON public.activity_log
  FOR SELECT USING (
    org_id IN (SELECT org_id FROM public.user_org_map WHERE user_id = auth.uid())
  );

-- Favorite Companies: own only
CREATE POLICY "Users can manage own favorites" ON public.favorite_companies
  FOR ALL USING (auth.uid() = user_id);

-- ==========================================
-- INDEXES FOR PERFORMANCE
-- ==========================================

CREATE INDEX idx_saved_comps_user_id ON public.saved_comps(user_id);
CREATE INDEX idx_saved_comps_ticker ON public.saved_comps(ticker);
CREATE INDEX idx_saved_valuations_user_id ON public.saved_valuations(user_id);
CREATE INDEX idx_deals_org_id ON public.deals(org_id);
CREATE INDEX idx_deals_stage ON public.deals(stage);
CREATE INDEX idx_pitch_decks_user_id ON public.pitch_decks(user_id);
CREATE INDEX idx_activity_log_user_id ON public.activity_log(user_id);
CREATE INDEX idx_activity_log_created_at ON public.activity_log(created_at DESC);

-- ==========================================
-- FUNCTIONS & TRIGGERS
-- ==========================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON public.organizations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_saved_comps_updated_at BEFORE UPDATE ON public.saved_comps
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_saved_valuations_updated_at BEFORE UPDATE ON public.saved_valuations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deals_updated_at BEFORE UPDATE ON public.deals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pitch_decks_updated_at BEFORE UPDATE ON public.pitch_decks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
