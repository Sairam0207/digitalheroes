-- Full PRD-aligned schema (use with Supabase Postgres).
-- Wire Flask or Edge Functions to these tables for production persistence.

create table if not exists profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists subscriptions (
  id bigserial primary key,
  user_id uuid not null references profiles (user_id),
  plan text not null check (plan in ('monthly', 'yearly')),
  status text not null check (status in ('active', 'past_due', 'canceled', 'lapsed')),
  renewal_date date,
  stripe_customer_id text,
  stripe_subscription_id text,
  updated_at timestamptz not null default now()
);

create table if not exists scores (
  id bigserial primary key,
  user_id uuid not null references profiles (user_id),
  score int not null check (score between 1 and 45),
  played_at date not null,
  created_at timestamptz not null default now()
);

create index if not exists scores_user_played on scores (user_id, played_at desc);

create table if not exists charities (
  id bigserial primary key,
  name text not null,
  description text,
  image_url text,
  featured boolean not null default false,
  active boolean not null default true,
  events jsonb default '[]'::jsonb
);

create table if not exists user_charity (
  user_id uuid primary key references profiles (user_id),
  charity_id bigint references charities (id),
  contribution_percent int not null check (contribution_percent between 10 and 100)
);

create table if not exists donations (
  id bigserial primary key,
  user_id uuid references profiles (user_id),
  charity_id bigint references charities (id),
  amount_cents int not null check (amount_cents >= 100),
  created_at timestamptz not null default now()
);

create table if not exists draws (
  id bigserial primary key,
  month_key text not null,
  mode text not null check (mode in ('random', 'algorithmic')),
  state text not null check (state in ('simulation', 'published')),
  numbers_json jsonb not null,
  pool_split_json jsonb not null,
  winner_stats_json jsonb not null,
  jackpot_carry_in numeric default 0,
  base_pool numeric not null,
  created_at timestamptz not null default now()
);

create table if not exists winner_proofs (
  id bigserial primary key,
  user_id uuid not null references profiles (user_id),
  draw_id bigint references draws (id),
  month_key text not null,
  storage_path text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists email_outbox (
  id bigserial primary key,
  to_addr text not null,
  subject text not null,
  body text not null,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
