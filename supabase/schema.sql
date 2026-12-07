-- InvestSight database schema (Supabase / Postgres)
-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run.
-- Users are managed by Supabase Auth (auth.users); every table below is
-- scoped to its owner with row-level security.

-- ---------------------------------------------------------------------------
-- Deals pipeline
-- ---------------------------------------------------------------------------
create table if not exists public.deals (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name           text not null check (char_length(name) between 1 and 200),
  stage          text not null default 'sourcing'
                 check (stage in ('sourcing', 'pitch', 'mandate', 'execution', 'closed')),
  company_ticker text check (company_ticker is null or char_length(company_ticker) <= 12),
  deal_value     numeric check (deal_value is null or deal_value >= 0),
  deal_type      text,
  sector         text,
  notes          text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists deals_user_id_idx on public.deals (user_id, updated_at desc);

-- ---------------------------------------------------------------------------
-- Saved pitch decks
-- ---------------------------------------------------------------------------
create table if not exists public.pitch_decks (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  ticker        text not null,
  target_ticker text,
  deck_type     text not null,
  slides        jsonb not null,
  ai_generated  boolean not null default false,
  created_at    timestamptz not null default now()
);

create index if not exists pitch_decks_user_id_idx on public.pitch_decks (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists deals_set_updated_at on public.deals;
create trigger deals_set_updated_at before update on public.deals
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row-level security: each user can only see and change their own rows
-- ---------------------------------------------------------------------------
alter table public.deals       enable row level security;
alter table public.pitch_decks enable row level security;

drop policy if exists "deals: owner access" on public.deals;
create policy "deals: owner access" on public.deals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "pitch_decks: owner access" on public.pitch_decks;
create policy "pitch_decks: owner access" on public.pitch_decks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
