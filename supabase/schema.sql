-- =========================================================
-- PropNest — Supabase schema
-- Supabase Dashboard → SQL Editor e puro file ta paste kore RUN korun
-- =========================================================

-- 1) PROFILES (builder / customer)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'customer' check (role in ('builder','customer')),
  company_name text,
  phone text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles readable by all" on public.profiles;
create policy "profiles readable by all" on public.profiles for select using (true);

drop policy if exists "users update own profile" on public.profiles;
create policy "users update own profile" on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select p.role from public.profiles p where p.id = auth.uid()));

-- Signup hole automatic profile toiri hobe
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role, company_name, phone)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    case when new.raw_user_meta_data->>'role' = 'builder' then 'builder' else 'customer' end,
    new.raw_user_meta_data->>'company_name',
    new.raw_user_meta_data->>'phone'
  );
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2) PROJECTS
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  builder_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  city text not null,
  locality text,
  address text,
  property_type text not null check (property_type in ('Apartment','Villa','Plot','Commercial')),
  bhk text,                       -- e.g. "2, 3 BHK"
  min_price numeric not null,     -- rupees
  max_price numeric,
  area_min integer,               -- sq.ft
  area_max integer,
  status text not null default 'Under Construction'
    check (status in ('Upcoming','Under Construction','Ready to Move')),
  rera_id text,
  possession_date date,
  amenities text[] default '{}',
  images text[] default '{}',
  created_at timestamptz default now()
);

create index if not exists projects_city_idx on public.projects (city);
create index if not exists projects_builder_idx on public.projects (builder_id);

alter table public.projects enable row level security;

drop policy if exists "projects public read" on public.projects;
create policy "projects public read" on public.projects for select using (true);

drop policy if exists "builders insert own" on public.projects;
create policy "builders insert own" on public.projects for insert
  with check (
    auth.uid() = builder_id
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'builder')
  );

drop policy if exists "builders update own" on public.projects;
create policy "builders update own" on public.projects for update
  using (auth.uid() = builder_id) with check (auth.uid() = builder_id);

drop policy if exists "builders delete own" on public.projects;
create policy "builders delete own" on public.projects for delete
  using (auth.uid() = builder_id);

-- 3) ENQUIRIES (customer → builder)
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  builder_id uuid references public.profiles(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  phone text not null,
  email text,
  message text,
  created_at timestamptz default now()
);

-- builder_id always project theke set hobe (spoof kora jabe na)
create or replace function public.set_enquiry_builder()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  select builder_id into new.builder_id from public.projects where id = new.project_id;
  new.user_id := auth.uid();
  return new;
end; $$;

drop trigger if exists enquiry_set_builder on public.enquiries;
create trigger enquiry_set_builder before insert on public.enquiries
  for each row execute function public.set_enquiry_builder();

alter table public.enquiries enable row level security;

drop policy if exists "anyone can enquire" on public.enquiries;
create policy "anyone can enquire" on public.enquiries for insert with check (true);

drop policy if exists "builder or sender reads" on public.enquiries;
create policy "builder or sender reads" on public.enquiries for select
  using (auth.uid() = builder_id or auth.uid() = user_id);

-- 4) STORAGE — project images (public bucket)
insert into storage.buckets (id, name, public)
values ('project-images', 'project-images', true)
on conflict (id) do nothing;

drop policy if exists "public read images" on storage.objects;
create policy "public read images" on storage.objects for select
  using (bucket_id = 'project-images');

drop policy if exists "users upload to own folder" on storage.objects;
create policy "users upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'project-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "users delete own images" on storage.objects;
create policy "users delete own images" on storage.objects for delete to authenticated
  using (bucket_id = 'project-images' and (storage.foldername(name))[1] = auth.uid()::text);
