-- Run once in Supabase: SQL Editor, New query, paste, Run.
-- One row per person. Row level security means people can only reach their own row.
create table if not exists public.progress (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb not null check (pg_column_size(data) < 200000),
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;
revoke all on public.progress from anon;
grant select, insert, update, delete on public.progress to authenticated;

drop policy if exists "own row: read"   on public.progress;
drop policy if exists "own row: add"    on public.progress;
drop policy if exists "own row: change" on public.progress;
drop policy if exists "own row: delete" on public.progress;
create policy "own row: read"   on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "own row: add"    on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own row: change" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own row: delete" on public.progress for delete to authenticated using ((select auth.uid()) = user_id);
