-- Fix infinite RLS recursion between jobs and bids tables.
--
-- Root cause: jobs SELECT policy queries bids, and bids SELECT policy queries jobs.
-- When any user touches either table, Postgres evaluates ALL policies including
-- cross-table EXISTS checks, causing infinite recursion.
--
-- Fix: replace cross-table EXISTS checks with SECURITY DEFINER functions,
-- which run as the function owner and bypass RLS entirely, breaking the cycle.

-- ── Helper: is the current user the owner of a given job? ──────────────────
create or replace function public.is_job_owner(p_job_id uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.jobs
    where id = p_job_id and client_id = auth.uid()
  );
$$;
grant execute on function public.is_job_owner(uuid) to authenticated;

-- ── Helper: is a given job approved and globally visible? ──────────────────
create or replace function public.is_approved_global_job(p_job_id uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.jobs
    where id = p_job_id
      and status = 'approved'
      and visibility = 'global'
  );
$$;
grant execute on function public.is_approved_global_job(uuid) to authenticated;

-- ── Helper: has the current consultant placed a bid on a given job? ────────
create or replace function public.consultant_has_bid_on_job(p_job_id uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.bids
    where job_id = p_job_id and consultant_id = auth.uid()
  );
$$;
grant execute on function public.consultant_has_bid_on_job(uuid) to authenticated;

-- ── Recreate jobs SELECT policy using the bids helper ────────────────────
drop policy if exists "Consultants view approved global jobs" on public.jobs;
create policy "Consultants view approved global jobs"
  on public.jobs for select
  using (
    (
      status = 'approved'
      and visibility = 'global'
      and (auth.jwt() -> 'user_metadata' ->> 'role') = 'consultant'
    )
    or public.consultant_has_bid_on_job(id)
  );

-- ── Recreate bids policies using the jobs helpers ─────────────────────────
drop policy if exists "Clients view bids on own jobs" on public.bids;
create policy "Clients view bids on own jobs"
  on public.bids for select
  using (public.is_job_owner(job_id));

drop policy if exists "Clients update bids on own jobs" on public.bids;
create policy "Clients update bids on own jobs"
  on public.bids for update
  using (public.is_job_owner(job_id));

drop policy if exists "Consultants insert own bids" on public.bids;
create policy "Consultants insert own bids"
  on public.bids for insert
  with check (
    auth.uid() = consultant_id
    and (auth.jwt() -> 'user_metadata' ->> 'role') = 'consultant'
    and public.is_approved_global_job(job_id)
  );
