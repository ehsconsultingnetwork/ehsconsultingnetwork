-- Dashboard and workflow hardening
-- 1) Consultants can view jobs they have bid on so awarded work remains accessible.
-- 2) Bid acceptance is handled in a single database transaction.

drop policy if exists "Consultants view approved global jobs" on public.jobs;

create policy "Consultants view approved global jobs"
  on public.jobs for select
  using (
    (
      status = 'approved'
      and visibility = 'global'
      and (auth.jwt() -> 'user_metadata' ->> 'role') = 'consultant'
    )
    or exists (
      select 1
      from public.bids
      where bids.job_id = jobs.id
        and bids.consultant_id = auth.uid()
    )
  );

create or replace function public.accept_bid(p_bid_id uuid)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_job_id uuid;
  v_bid_status public.bid_status;
  v_job_status public.job_status;
begin
  select b.job_id, b.status, j.status
  into v_job_id, v_bid_status, v_job_status
  from public.bids b
  join public.jobs j on j.id = b.job_id
  where b.id = p_bid_id
  for update of b, j;

  if not found then
    raise exception 'Bid not found';
  end if;

  if v_bid_status <> 'pending' then
    raise exception 'Only pending bids can be accepted';
  end if;

  if v_job_status <> 'approved' then
    raise exception 'This job is no longer open for bid acceptance';
  end if;

  update public.bids
  set
    status = 'accepted',
    accepted_at = now(),
    rejected_at = null,
    rejection_reason = null,
    withdrawn_at = null
  where id = p_bid_id;

  update public.bids
  set
    status = 'rejected',
    rejected_at = now(),
    rejection_reason = 'Another bid was accepted for this job.'
  where job_id = v_job_id
    and status = 'pending'
    and id <> p_bid_id;

  update public.jobs
  set status = 'in_progress'
  where id = v_job_id;

  return v_job_id;
end;
$$;

grant execute on function public.accept_bid(uuid) to authenticated;
