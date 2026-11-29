-- ============================================================================
-- 001_initial_schema.sql
-- Paradis Editorial Elegance (Eren & Mikasa Digital Wedding Invitation)
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Table: public.rsvps
-- ----------------------------------------------------------------------------
create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  guest_name varchar(80) not null check (char_length(trim(guest_name)) >= 2),
  attendance_status varchar(20) not null check (
    attendance_status in ('attending', 'not_attending', 'tentative')
  ),
  pax_count smallint not null check (pax_count >= 0 and pax_count <= 4),
  session_choice varchar(20) not null check (
    session_choice in ('akad', 'resepsi', 'both')
  ),
  ip_hash varchar(64) not null,
  created_at timestamptz not null default now(),
  constraint chk_rsvps_pax_consistency check (
    (attendance_status = 'not_attending' and pax_count = 0)
    or (attendance_status <> 'not_attending' and pax_count >= 1)
  )
);

-- ----------------------------------------------------------------------------
-- Table: public.wishes
-- ----------------------------------------------------------------------------
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  rsvp_id uuid references public.rsvps(id) on delete set null,
  guest_name varchar(80) not null check (char_length(trim(guest_name)) >= 2),
  message text not null check (char_length(trim(message)) between 3 and 500),
  attendance_badge varchar(20) not null default 'guest' check (
    attendance_badge in ('attending', 'not_attending', 'tentative', 'guest')
  ),
  is_visible boolean not null default true,
  client_mutation_id varchar(64) unique,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Performance & Rate-Limit Indexes
-- ----------------------------------------------------------------------------
create index if not exists idx_rsvps_created_at
  on public.rsvps (created_at desc);

create index if not exists idx_rsvps_ip_hash_created
  on public.rsvps (ip_hash, created_at desc);

create index if not exists idx_wishes_visible_created
  on public.wishes (is_visible, created_at desc);

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- Public (`anon` / `authenticated`) may ONLY SELECT visible wishes.
-- All writes (INSERT/UPDATE/DELETE) and RSVP reads are strictly restricted
-- to Next.js server Route Handlers using SUPABASE_SERVICE_ROLE_KEY.
-- ----------------------------------------------------------------------------
alter table public.rsvps enable row level security;
alter table public.wishes enable row level security;

drop policy if exists "Public can read visible wishes" on public.wishes;
create policy "Public can read visible wishes"
  on public.wishes
  for select
  to anon, authenticated
  using (is_visible = true);

-- ----------------------------------------------------------------------------
-- Supabase Realtime Publication
-- ----------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'wishes'
  ) then
    alter publication supabase_realtime add table public.wishes;
  end if;
end $$;
