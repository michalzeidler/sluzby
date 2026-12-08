-- Spustit jednou v Supabase SQL Editoru projektu "rozcestnik".
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text not null default 'student' check (role in ('teacher', 'student')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user_profile();

create table if not exists public.skupiny_data (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete cascade,
  nazev text not null,
  obsah text
);

create table if not exists public.classroom_data (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete cascade,
  nazev text not null,
  obsah text
);

create table if not exists public.sluzby_data (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete cascade,
  nazev text not null,
  obsah text
);

alter table public.profiles enable row level security;
alter table public.skupiny_data enable row level security;
alter table public.classroom_data enable row level security;
alter table public.sluzby_data enable row level security;

drop policy if exists "Users can read their profile" on public.profiles;
create policy "Users can read their profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "Users can insert their profile" on public.profiles;
create policy "Users can insert their profile" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
drop policy if exists "Users can update their profile" on public.profiles;
create policy "Users can update their profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Authenticated users can read skupiny data" on public.skupiny_data;
create policy "Authenticated users can read skupiny data" on public.skupiny_data
  for select to authenticated using (true);
drop policy if exists "Users can insert own skupiny data" on public.skupiny_data;
create policy "Users can insert own skupiny data" on public.skupiny_data
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update own skupiny data" on public.skupiny_data;
create policy "Users can update own skupiny data" on public.skupiny_data
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "Users can delete own skupiny data" on public.skupiny_data;
create policy "Users can delete own skupiny data" on public.skupiny_data
  for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Authenticated users can read classroom data" on public.classroom_data;
create policy "Authenticated users can read classroom data" on public.classroom_data
  for select to authenticated using (true);
drop policy if exists "Users can insert own classroom data" on public.classroom_data;
create policy "Users can insert own classroom data" on public.classroom_data
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update own classroom data" on public.classroom_data;
create policy "Users can update own classroom data" on public.classroom_data
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "Users can delete own classroom data" on public.classroom_data;
create policy "Users can delete own classroom data" on public.classroom_data
  for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Authenticated users can read sluzby data" on public.sluzby_data;
create policy "Authenticated users can read sluzby data" on public.sluzby_data
  for select to authenticated using (true);
drop policy if exists "Users can insert own sluzby data" on public.sluzby_data;
create policy "Users can insert own sluzby data" on public.sluzby_data
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update own sluzby data" on public.sluzby_data;
create policy "Users can update own sluzby data" on public.sluzby_data
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "Users can delete own sluzby data" on public.sluzby_data;
create policy "Users can delete own sluzby data" on public.sluzby_data
  for delete to authenticated using ((select auth.uid()) = user_id);

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles,
  public.skupiny_data, public.classroom_data, public.sluzby_data to authenticated;

insert into public.skupiny_data (id, nazev, obsah)
values ('10000000-0000-4000-8000-000000000001', 'Test Skupiny', 'Tento záznam patří pouze aplikaci Skupiny.')
on conflict (id) do nothing;
insert into public.classroom_data (id, nazev, obsah)
values ('20000000-0000-4000-8000-000000000002', 'Test Classroom', 'Tento záznam patří pouze aplikaci Classroom.')
on conflict (id) do nothing;
insert into public.sluzby_data (id, nazev, obsah)
values ('30000000-0000-4000-8000-000000000003', 'Test Třídní služby', 'Tento záznam patří pouze aplikaci Třídní služby.')
on conflict (id) do nothing;
