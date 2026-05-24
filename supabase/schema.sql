-- HireX Supabase Schema

-- Candidate profiles derived from resumes
create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  skills text[] not null default '{}',
  experience_years numeric,
  education text[],
  projects text[],
  preferred_roles text[],
  keywords text[],
  summary text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Raw resume files (stored in Supabase Storage, ref here)
create table if not exists resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  file_name text not null,
  storage_path text not null,
  profile_id uuid references profiles(id),
  created_at timestamptz default now()
);

-- Application tracker
create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  job jsonb not null,
  status text not null default 'saved'
    check (status in ('saved','applied','interview','rejected','offer')),
  match_score int,
  cover_letter text,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Job cache (avoid re-fetching the same listings)
create table if not exists jobs_cache (
  id uuid primary key default gen_random_uuid(),
  external_id text,
  title text not null,
  company text not null,
  location text,
  description text,
  url text,
  source text,
  salary_range text,
  is_remote boolean default false,
  posted_at text,
  fetched_at timestamptz default now()
);

-- Row-level security
alter table profiles enable row level security;
alter table resumes enable row level security;
alter table applications enable row level security;

create policy "Users see own profiles" on profiles
  for all using (auth.uid() = user_id);

create policy "Users see own resumes" on resumes
  for all using (auth.uid() = user_id);

create policy "Users see own applications" on applications
  for all using (auth.uid() = user_id::uuid);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on profiles
  for each row execute procedure update_updated_at();

create trigger applications_updated_at before update on applications
  for each row execute procedure update_updated_at();
