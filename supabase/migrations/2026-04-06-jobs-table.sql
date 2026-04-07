-- EHSCN Jobs Board — Sprint 2A
-- Creates the jobs table, enums, RLS policies, and updated_at trigger

-- Enums
do $$ begin
  create type job_status as enum (
    'pending',
    'approved',
    'in_progress',
    'completed',
    'closed',
    'rejected',
    'deleted'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type job_scope as enum (
    'audit',
    'compliance_assessment',
    'inspection',
    'training',
    'policy_development',
    'consulting',
    'other'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type job_visibility as enum (
    'global',
    'private'
  );
exception when duplicate_object then null; end $$;

-- Table
create table if not exists public.jobs (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.profiles(id) on delete cascade not null,

  -- Basics
  title text not null,
  description text not null,
  scope job_scope not null,
  scope_other text,

  -- Location
  location_city text not null,
  location_state text not null,

  -- Timeline
  start_date date,
  proposal_deadline date,
  estimated_duration text,

  -- Budget
  budget_min numeric(10,2),
  budget_max numeric(10,2),
  budget_type text check (budget_type in ('hourly', 'fixed', 'range')),

  -- Lifecycle
  status job_status not null default 'pending',
  visibility job_visibility not null default 'global',
  rejection_reason text,

  -- Metadata
  view_count integer not null default 0,
  proposals_count integer not null default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Indexes
create index if not exists jobs_client_id_idx on public.jobs(client_id);
create index if not exists jobs_status_idx on public.jobs(status);
create index if not exists jobs_created_at_idx on public.jobs(created_at desc);

-- Updated_at trigger function (reusable)
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists jobs_updated_at on public.jobs;
create trigger jobs_updated_at
  before update on public.jobs
  for each row execute function public.handle_updated_at();

-- RLS
alter table public.jobs enable row level security;

-- Drop existing policies to make migration idempotent
drop policy if exists "Clients view own jobs" on public.jobs;
drop policy if exists "Consultants view approved global jobs" on public.jobs;
drop policy if exists "Admins view all jobs" on public.jobs;
drop policy if exists "Clients insert own jobs" on public.jobs;
drop policy if exists "Clients update own jobs" on public.jobs;
drop policy if exists "Admins update any job" on public.jobs;

-- Clients see their own jobs (any status)
create policy "Clients view own jobs"
  on public.jobs for select
  using (auth.uid() = client_id);

-- Consultants see approved + global jobs only
create policy "Consultants view approved global jobs"
  on public.jobs for select
  using (
    status = 'approved'
    and visibility = 'global'
    and (auth.jwt() -> 'user_metadata' ->> 'role') = 'consultant'
  );

-- Admins see everything
create policy "Admins view all jobs"
  on public.jobs for select
  using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Clients insert their own jobs
create policy "Clients insert own jobs"
  on public.jobs for insert
  with check (
    auth.uid() = client_id
    and (auth.jwt() -> 'user_metadata' ->> 'role') = 'client'
  );

-- Clients update their own jobs (but not completed/deleted)
create policy "Clients update own jobs"
  on public.jobs for update
  using (
    auth.uid() = client_id
    and status not in ('completed', 'deleted')
  );

-- Admins can update any job (for approval/rejection)
create policy "Admins update any job"
  on public.jobs for update
  using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Grants for authenticated role
grant all on public.jobs to authenticated;
