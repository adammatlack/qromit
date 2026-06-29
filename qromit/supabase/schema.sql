-- ============================================================
-- QROMIT — Supabase Schema
-- Run this in your Supabase SQL editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- PROFILES
-- Auto-created when a user signs up via auth trigger
-- ============================================================
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text,
  tier text not null default 'free' check (tier in ('free', 'pro', 'unlimited')),
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  subscription_status text default 'inactive',
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- QR CODES
-- ============================================================
create table public.qr_codes (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  slug text not null unique,          -- short code used in redirect URL e.g. abc123
  destination_url text not null,      -- where the QR redirects to
  scan_count integer default 0,
  fg_color text default '#000000',
  bg_color text default '#ffffff',
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.qr_codes enable row level security;

create policy "Users can manage own QR codes"
  on public.qr_codes for all
  using (auth.uid() = user_id);

-- Public read for redirect (no auth needed for scan)
create policy "Anyone can read active QR codes for redirect"
  on public.qr_codes for select
  using (is_active = true);

-- Index for fast slug lookups (critical for redirect speed)
create index qr_codes_slug_idx on public.qr_codes(slug);
create index qr_codes_user_idx on public.qr_codes(user_id);

-- ============================================================
-- SCAN EVENTS
-- Individual scan records for analytics
-- ============================================================
create table public.scan_events (
  id uuid default uuid_generate_v4() primary key,
  qr_code_id uuid references public.qr_codes(id) on delete cascade not null,
  scanned_at timestamptz default now(),
  country text,
  city text,
  device_type text,       -- mobile | desktop | tablet
  referrer text
);

alter table public.scan_events enable row level security;

-- Users can only see scans for their own codes
create policy "Users can view own scan events"
  on public.scan_events for select
  using (
    exists (
      select 1 from public.qr_codes
      where qr_codes.id = scan_events.qr_code_id
      and qr_codes.user_id = auth.uid()
    )
  );

-- Service role can insert scans (from redirect API)
create policy "Service role can insert scans"
  on public.scan_events for insert
  with check (true);

-- Index for analytics queries
create index scan_events_qr_idx on public.scan_events(qr_code_id);
create index scan_events_time_idx on public.scan_events(scanned_at);

-- ============================================================
-- Function to increment scan count atomically
-- ============================================================
create or replace function increment_scan_count(code_slug text)
returns void as $$
begin
  update public.qr_codes
  set scan_count = scan_count + 1,
      updated_at = now()
  where slug = code_slug;
end;
$$ language plpgsql security definer;
