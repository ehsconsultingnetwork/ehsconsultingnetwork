-- EHSCN Bidding System — Sprint 2B
-- Creates the bids table, enum, RLS policies, and related triggers

-- Bid status enum
do $$ begin
  create type bid_status as enum (
    'pending',    -- Submitted, awaiting client decision
    'accepted',   -- Client accepted this bid (job moves to in_progress)
    'rejected',   -- Client rejected (or auto-rejected when another bid wins)
    'withdrawn'   -- Consultant withdrew their own bid
  );
exception when duplicate_object then null; end $$;

-- Bids table
create table if not exists public.bids (
  id uuid default gen_random_uuid() primary key,
  job_id uuid references public.jobs(id) on delete cascade not null,
  consultant_id uuid references public.profiles(id) on delete cascade not null,

  -- Bid terms
  amount numeric(10, 2) not null check (amount > 0),
  proposed_start_date date,
  proposed_completion_date date,
  cover_message text not null,

  -- Lifecycle
  status bid_status not null default 'pending',
  rejection_reason text,

  -- Timestamps
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  accepted_at timestamptz,
  rejected_at timestamptz,
  withdrawn_at timestamptz,

  -- One active bid per consultant per job
  unique (job_id, consultant_id)
);

-- Indexes
create index if not exists bids_job_id_idx on public.bids(job_id);
create index if not exists bids_consultant_id_idx on public.bids(consultant_id);
create index if not exists bids_status_idx on public.bids(status);
create index if not exists bids_created_at_idx on public.bids(created_at desc);

-- updated_at trigger (reuses existing function)
drop trigger if exists bids_updated_at on public.bids;
create trigger bids_updated_at
  before update on public.bids
  for each row execute function public.handle_updated_at();

-- Increment proposals_count on job when a new bid is created
create or replace function public.handle_bid_created()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.jobs
  set proposals_count = proposals_count + 1
  where id = new.job_id;
  return new;
end;
$$;

drop trigger if exists bid_created_bump_count on public.bids;
create trigger bid_created_bump_count
  after insert on public.bids
  for each row execute function public.handle_bid_created();

-- RLS
alter table public.bids enable row level security;

drop policy if exists "Consultants view own bids" on public.bids;
drop policy if exists "Clients view bids on own jobs" on public.bids;
drop policy if exists "Admins view all bids" on public.bids;
drop policy if exists "Consultants insert own bids" on public.bids;
drop policy if exists "Consultants update own pending bids" on public.bids;
drop policy if exists "Clients update bids on own jobs" on public.bids;
drop policy if exists "Admins update any bid" on public.bids;

-- Consultants see their own bids
create policy "Consultants view own bids"
  on public.bids for select
  using (auth.uid() = consultant_id);

-- Clients see bids on their own jobs
create policy "Clients view bids on own jobs"
  on public.bids for select
  using (
    exists (
      select 1 from public.jobs
      where jobs.id = bids.job_id and jobs.client_id = auth.uid()
    )
  );

-- Admins see all bids
create policy "Admins view all bids"
  on public.bids for select
  using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Consultants insert their own bids (only on approved + global jobs)
create policy "Consultants insert own bids"
  on public.bids for insert
  with check (
    auth.uid() = consultant_id
    and (auth.jwt() -> 'user_metadata' ->> 'role') = 'consultant'
    and exists (
      select 1 from public.jobs
      where jobs.id = job_id
        and jobs.status = 'approved'
        and jobs.visibility = 'global'
    )
  );

-- Consultants can withdraw their own pending bids
create policy "Consultants update own pending bids"
  on public.bids for update
  using (
    auth.uid() = consultant_id
    and status = 'pending'
  );

-- Clients can accept/reject bids on their own jobs
create policy "Clients update bids on own jobs"
  on public.bids for update
  using (
    exists (
      select 1 from public.jobs
      where jobs.id = bids.job_id and jobs.client_id = auth.uid()
    )
  );

-- Admins can update any bid
create policy "Admins update any bid"
  on public.bids for update
  using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Grants
grant all on public.bids to authenticated;
