create table public.invoices (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  order_id text not null,
  data jsonb,
  saved_at bigint not null,
  removed boolean not null default false,
  primary key (user_id, order_id),
  constraint invoices_content check (removed = (data is null)),
  constraint invoices_size check (octet_length(data::text) < 1000000)
);

alter table public.invoices enable row level security;

revoke all on public.invoices from anon;
grant select, insert, update, delete on public.invoices to authenticated;

create policy "ler as proprias notas" on public.invoices
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "criar as proprias notas" on public.invoices
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "alterar as proprias notas" on public.invoices
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "apagar as proprias notas" on public.invoices
  for delete to authenticated using ((select auth.uid()) = user_id);
