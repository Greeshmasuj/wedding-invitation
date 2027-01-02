-- ==============================================================
-- supabase.sql — run this once in Supabase:
-- Dashboard → SQL Editor → New query → paste all → Run
-- It creates the table for blessings and the security rules.
-- ==============================================================

-- 1. The table that stores blessings (the guestbook)
create table if not exists public.wishes (
 id uuid primary key default gen_random_uuid(),
 name text not null check (char_length(name) between 2 and 60),
 relation text check (relation is null or char_length(relation) <= 60),
 location text check (location is null or char_length(location) <= 60),
 presence text not null check (char_length(presence) <= 60),
 message text not null check (char_length(message) between 5 and 500),
 created_at timestamptz not null default now()
);

-- 2. Security: anyone can read and add blessings; nobody on the website can edit or delete
alter table public.wishes enable row level security;

drop policy if exists "Anyone can read blessings" on public.wishes;
create policy "Anyone can read blessings"
 on public.wishes for select
 to anon, authenticated
 using (true);

drop policy if exists "Anyone can add a blessing" on public.wishes;
create policy "Anyone can add a blessing"
 on public.wishes for insert
 to anon, authenticated
 with check (true);

-- 3. Table permissions: the website's public key needs these too (RLS alone is not enough).
-- Only reading and adding are granted. Update and delete are NOT granted.
grant select, insert on table public.wishes to anon, authenticated;

-- There is deliberately NO update or delete policy.
-- To remove spam, open Table Editor → wishes and delete the row there.