-- Add unique constraint on (consultant_id, name) so the onboarding upsert
-- can use ON CONFLICT (consultant_id, name) without creating duplicate rows.
alter table public.consultant_certifications
  add constraint consultant_certifications_consultant_id_name_key
  unique (consultant_id, name);
