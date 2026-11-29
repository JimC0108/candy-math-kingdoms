-- Candy Math Kingdoms leaderboard
-- Run this once in the Supabase SQL editor on a free project.
-- Then enable Authentication → Providers → Anonymous sign-ins.

create table if not exists public.leaderboard (
  user_id uuid primary key references auth.users (id) on delete cascade,
  player_name text not null check (char_length(btrim(player_name)) between 1 and 16),
  rank_title text not null check (char_length(rank_title) between 1 and 40),
  stars integer not null default 0 check (stars >= 0 and stars <= 200),
  gems integer not null default 0 check (gems >= 0 and gems <= 100000),
  world1_stars integer not null default 0 check (world1_stars >= 0 and world1_stars <= 200),
  world2_stars integer not null default 0 check (world2_stars >= 0 and world2_stars <= 200),
  week_id text not null default '',
  week_stars integer not null default 0 check (week_stars >= 0 and week_stars <= 200),
  updated_at timestamptz not null default now()
);

alter table public.leaderboard enable row level security;

drop policy if exists "leaderboard read" on public.leaderboard;
create policy "leaderboard read"
  on public.leaderboard
  for select
  to anon, authenticated
  using (true);

drop policy if exists "leaderboard insert own" on public.leaderboard;
create policy "leaderboard insert own"
  on public.leaderboard
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "leaderboard update own" on public.leaderboard;
create policy "leaderboard update own"
  on public.leaderboard
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
