-- Fix: clients cannot mark jobs as completed (RLS 42501)
--
-- Root cause: "Clients update own jobs" had no WITH CHECK clause.
-- Postgres implicitly uses the USING clause as the WITH CHECK, which meant
-- the new row state was also checked against `status not in ('completed', 'deleted')`.
-- When the client tried to set status='completed', the WITH CHECK failed.
--
-- Fix: add an explicit WITH CHECK that only verifies ownership, not status.
-- The USING clause still prevents clients from touching already-completed rows.

drop policy if exists "Clients update own jobs" on public.jobs;

create policy "Clients update own jobs"
  on public.jobs for update
  using (
    auth.uid() = client_id
    and status not in ('completed', 'deleted')
  )
  with check (
    auth.uid() = client_id
  );
