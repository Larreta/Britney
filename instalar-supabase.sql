-- Ejecutar en SQL Editor de tu proyecto Supabase, no en el navegador público.
begin;
create table if not exists public.britney_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.britney_state (
  id smallint primary key check (id = 1),
  version bigint not null default 0,
  initialized boolean not null default false,
  demo boolean not null default true
);
insert into public.britney_state(id) values (1) on conflict (id) do nothing;
create table if not exists public.britney_products (
  sku text primary key check (sku ~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$'),
  position bigint not null unique,
  data jsonb not null check (jsonb_typeof(data) = 'object' and data->>'id' = sku)
);
alter table public.britney_admins enable row level security;
alter table public.britney_state enable row level security;
alter table public.britney_products enable row level security;
revoke all on public.britney_admins, public.britney_state, public.britney_products from public, anon, authenticated;
grant select on public.britney_admins to authenticated;
grant select on public.britney_state, public.britney_products to anon, authenticated;
drop policy if exists britney_read_own_admin on public.britney_admins;
create policy britney_read_own_admin on public.britney_admins for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists britney_read_state on public.britney_state;
create policy britney_read_state on public.britney_state for select to anon, authenticated using (true);
drop policy if exists britney_read_catalog on public.britney_products;
create policy britney_read_catalog on public.britney_products for select to anon, authenticated using (true);
-- The only browser-callable write path: verify administrator, lock/version check,
-- then replace the catalog atomically. Direct writes are not granted to clients.
create or replace function public.britney_publish(expected_version bigint, new_products jsonb, is_demo boolean)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v bigint;
begin
  if auth.uid() is null or not exists(select 1 from public.britney_admins where user_id=auth.uid()) then
    raise exception 'No autorizado' using errcode='42501';
  end if;
  if new_products is null or jsonb_typeof(new_products) <> 'array' or is_demo is null then
    raise exception 'Catalogo invalido' using errcode='22023';
  end if;
  update public.britney_state set version=version+1, initialized=true, demo=is_demo
    where id=1 and version=expected_version returning version into v;
  if v is null then
    raise exception 'El catalogo cambio en otra sesion' using errcode='40001';
  end if;
  delete from public.britney_products;
  insert into public.britney_products(sku,position,data)
    select elem->>'id', ord, elem from jsonb_array_elements(new_products) with ordinality as t(elem,ord);
  return v;
end;
$$;
revoke all on function public.britney_publish(bigint,jsonb,boolean) from public, anon, authenticated;
grant execute on function public.britney_publish(bigint,jsonb,boolean) to authenticated;
commit;
-- Finalmente autoriza TU usuario (creado previamente en Authentication > Users):
-- Copia su UUID real y ejecuta esta sentencia SIN el comentario:
-- insert into public.britney_admins(user_id) values ('UUID-DE-TU-USUARIO') on conflict do nothing;
