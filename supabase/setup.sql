-- Sultanzada Tower customer portal: database setup.
-- Run this ONCE in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- Safe to run again: it only creates what is missing and replaces the rules.

-- 1. Tables -------------------------------------------------------------------

-- Public site content: key 'branding' (names, pictures, map, contacts) and
-- key 'catalog' (projects, buildings, floors, apartments, construction updates).
create table if not exists public.app_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

-- One row per customer: their details, contract and payments.
-- "email" is the address the customer signs in with.
create table if not exists public.customer_records (
  customer_id text primary key,
  email       text,
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);
create index if not exists customer_records_email_idx on public.customer_records (lower(email));

-- Who may edit everything.
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 2. Helper functions ---------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- The signed-in user's email, but only once they have confirmed it, so nobody
-- can read a customer's record by signing up with that customer's address.
create or replace function public.my_confirmed_email()
returns text
language sql stable security definer set search_path = public, auth
as $$
  select lower(email) from auth.users
  where id = auth.uid() and email_confirmed_at is not null;
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.my_confirmed_email() from public;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.my_confirmed_email() to authenticated;

-- 3. Access rules (row level security) ----------------------------------------

alter table public.app_settings     enable row level security;
alter table public.customer_records enable row level security;
alter table public.admins           enable row level security;

drop policy if exists "settings: anyone reads"   on public.app_settings;
drop policy if exists "settings: admins write"   on public.app_settings;
create policy "settings: anyone reads" on public.app_settings
  for select using (true);
create policy "settings: admins write" on public.app_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "customers: admins all"     on public.customer_records;
drop policy if exists "customers: read own record" on public.customer_records;
create policy "customers: admins all" on public.customer_records
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "customers: read own record" on public.customer_records
  for select to authenticated
  using (email is not null and lower(email) = public.my_confirmed_email());

drop policy if exists "admins: see self" on public.admins;
create policy "admins: see self" on public.admins
  for select to authenticated using (user_id = auth.uid());
-- No insert/update/delete policy on admins: admins are added only from this
-- SQL editor (see step 5), never from the website.

grant select on public.app_settings to anon, authenticated;
grant select, insert, update, delete on public.app_settings to authenticated;
grant select, insert, update, delete on public.customer_records to authenticated;
grant select on public.admins to authenticated;

-- 4. Picture storage ----------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg','image/png','image/webp','image/gif','image/svg+xml'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media: anyone reads"    on storage.objects;
drop policy if exists "media: admins upload"   on storage.objects;
drop policy if exists "media: admins change"   on storage.objects;
drop policy if exists "media: admins delete"   on storage.objects;
create policy "media: anyone reads" on storage.objects
  for select using (bucket_id = 'media');
create policy "media: admins upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy "media: admins change" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_admin());
create policy "media: admins delete" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- 5. Make yourself an admin ---------------------------------------------------
-- First create your account on the website (Create account), confirm the
-- email, then replace the address below with YOUR sign-in email and run only
-- this statement:
--
-- insert into public.admins (user_id)
-- select id from auth.users where lower(email) = lower('YOUR-EMAIL@example.com')
-- on conflict do nothing;
