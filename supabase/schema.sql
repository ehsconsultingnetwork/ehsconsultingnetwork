-- profiles table
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  role text check (role in ('client', 'consultant', 'admin')) not null default 'client',
  full_name text,
  company text,
  phone text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
-- Authenticated users can view any profile (needed so clients can see consultant
-- names on bids, consultants can see client names on jobs, etc.)
create policy "Authenticated users can view all profiles"
  on public.profiles for select
  to authenticated
  using (true);
-- Use auth.jwt() to check role from JWT metadata — avoids infinite recursion
create policy "Admins can view all profiles" on public.profiles for select using (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
);

-- contact_submissions table
create table if not exists public.contact_submissions (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  email text not null,
  company text,
  message text not null,
  created_at timestamptz default now()
);

alter table public.contact_submissions enable row level security;

create policy "Anyone can submit contact form" on public.contact_submissions for insert with check (true);
create policy "Admins can view contact submissions" on public.contact_submissions for select using (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
);

-- Grant permissions for anon and authenticated roles
grant insert on public.contact_submissions to anon;
grant select on public.contact_submissions to anon;
grant all on public.contact_submissions to authenticated;
grant all on public.profiles to authenticated;

-- Auto-create profile on signup trigger
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role, company)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'role', 'client'),
    coalesce(new.raw_user_meta_data ->> 'company', '')
  );
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
