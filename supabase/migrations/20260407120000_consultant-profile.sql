-- Enum for approval status
create type public.consultant_approval_status as enum (
  'not_submitted', 'pending', 'approved', 'rejected'
);

-- Main consultant profile table
create table public.consultant_profiles (
  id                          uuid primary key references public.profiles(id) on delete cascade,
  approval_status             public.consultant_approval_status not null default 'not_submitted',
  rejection_reason            text,
  admin_notes                 text,
  submitted_at                timestamptz,
  approved_at                 timestamptz,
  rejected_at                 timestamptz,
  years_of_experience         int,
  education                   text,
  bio                         text,
  willing_to_travel           boolean not null default false,
  travel_distance_miles       int,
  languages                   text[] not null default '{}',
  industries_served           text[] not null default '{}',
  service_locations           text[] not null default '{}',
  profile_photo_url           text,
  exp_osha_1910               boolean not null default false,
  exp_osha_1926               boolean not null default false,
  exp_osha_1917               boolean not null default false,
  exp_iso_14001               boolean not null default false,
  exp_iso_45001               boolean not null default false,
  exp_psm                     boolean not null default false,
  exp_industrial_hygiene      boolean not null default false,
  exp_ergonomics              boolean not null default false,
  exp_fire_protection         boolean not null default false,
  exp_hazmat                  boolean not null default false,
  exp_environmental_permitting boolean not null default false,
  exp_contractor_safety       boolean not null default false,
  exp_training                boolean not null default false,
  exp_incident_investigation  boolean not null default false,
  exp_compliance_assessment   boolean not null default false,
  exp_auditing                boolean not null default false,
  expertise_other             text[] not null default '{}',
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

-- Certifications (many per consultant)
create table public.consultant_certifications (
  id                uuid primary key default gen_random_uuid(),
  consultant_id     uuid not null references public.consultant_profiles(id) on delete cascade,
  name              text not null,
  issuing_authority text,
  issue_date        date,
  expiry_date       date,
  file_url          text,
  file_name         text,
  created_at        timestamptz not null default now()
);

-- Insurance (one row per consultant)
create table public.consultant_insurance (
  consultant_id             uuid primary key references public.consultant_profiles(id) on delete cascade,
  has_professional_liability boolean not null default false,
  pl_provider               text,
  pl_policy_number          text,
  pl_coverage_amount        int,
  pl_certificate_url        text,
  pl_certificate_name       text,
  has_general_liability     boolean not null default false,
  gl_provider               text,
  gl_policy_number          text,
  gl_coverage_amount        int,
  gl_certificate_url        text,
  gl_certificate_name       text,
  has_workers_comp          boolean not null default false,
  updated_at                timestamptz not null default now()
);

-- Auto-update updated_at on consultant_profiles
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger consultant_profiles_updated_at
  before update on public.consultant_profiles
  for each row execute function public.set_updated_at();

create trigger consultant_insurance_updated_at
  before update on public.consultant_insurance
  for each row execute function public.set_updated_at();

-- Enable RLS
alter table public.consultant_profiles enable row level security;
alter table public.consultant_certifications enable row level security;
alter table public.consultant_insurance enable row level security;

-- RLS: consultant_profiles
create policy "Consultants read own profile"
  on public.consultant_profiles for select
  using (id = auth.uid());

create policy "Admins read all consultant profiles"
  on public.consultant_profiles for select
  using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

create policy "Consultants insert own profile"
  on public.consultant_profiles for insert
  with check (id = auth.uid());

create policy "Consultants update own non-approval fields"
  on public.consultant_profiles for update
  using (id = auth.uid());

create policy "Admins update any consultant profile"
  on public.consultant_profiles for update
  using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- RLS: consultant_certifications
create policy "Consultants manage own certifications"
  on public.consultant_certifications for all
  using (consultant_id = auth.uid());

create policy "Admins read all certifications"
  on public.consultant_certifications for select
  using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- RLS: consultant_insurance
create policy "Consultants manage own insurance"
  on public.consultant_insurance for all
  using (consultant_id = auth.uid());

create policy "Admins read all insurance"
  on public.consultant_insurance for select
  using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Storage bucket and policies (run these manually in Supabase SQL editor if bucket creation fails)
insert into storage.buckets (id, name, public)
values ('consultant-files', 'consultant-files', false)
on conflict do nothing;

create policy "Consultants upload own files"
  on storage.objects for insert
  with check (
    bucket_id = 'consultant-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Consultants read own files"
  on storage.objects for select
  using (
    bucket_id = 'consultant-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Admins read all consultant files"
  on storage.objects for select
  using (
    bucket_id = 'consultant-files'
    and (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );
