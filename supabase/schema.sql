create table public.snapshots (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  version bigint not null default 1,
  updated_at timestamptz not null default now(),
  constraint snapshots_size check (octet_length(data::text) < 10000000)
);

alter table public.snapshots enable row level security;

revoke all on public.snapshots from anon;
grant select, insert, update, delete on public.snapshots to authenticated;

create policy "ler a propria linha" on public.snapshots
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "criar a propria linha" on public.snapshots
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "alterar a propria linha" on public.snapshots
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "apagar a propria linha" on public.snapshots
  for delete to authenticated using ((select auth.uid()) = user_id);
