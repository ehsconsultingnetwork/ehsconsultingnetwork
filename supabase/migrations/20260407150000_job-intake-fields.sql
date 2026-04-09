-- Adds four new fields captured during job intake to match old platform feature parity:
--   insurance_requirements  — array of required insurance types (GL, PL, Workers Comp, etc.)
--   payment_terms           — how the client intends to pay (30/45/60 days or other)
--   contractor_exclusions   — free-text list of firms the client cannot work with
--   budget_commitment       — whether the budget is firm ('committed') or soft ('exploratory')

alter table public.jobs
  add column if not exists insurance_requirements text[] default '{}',
  add column if not exists payment_terms          text check (payment_terms in ('30_days', '45_days', '60_days', 'other')),
  add column if not exists contractor_exclusions  text,
  add column if not exists budget_commitment      text check (budget_commitment in ('committed', 'exploratory'));
