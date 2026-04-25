-- Role-based access control for admin features.
-- Replaces the hardcoded admin@canadiancheck.com email check.

create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

alter table public.user_roles enable row level security;

-- SECURITY DEFINER so the function can read user_roles under RLS.
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  );
$$;

-- Users may read their own roles; only admins may read all or write.
create policy "users read own roles"
  on public.user_roles for select
  to authenticated
  using (user_id = auth.uid());

create policy "admins read all roles"
  on public.user_roles for select
  to authenticated
  using (public.has_role(auth.uid(), 'admin'));

create policy "admins manage roles"
  on public.user_roles for all
  to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- Seed the initial admin by email. Safe to re-run; does nothing if user doesn't exist yet.
insert into public.user_roles (user_id, role)
select id, 'admin'::public.app_role from auth.users where email = 'admin@canadiancheck.com'
on conflict (user_id, role) do nothing;
