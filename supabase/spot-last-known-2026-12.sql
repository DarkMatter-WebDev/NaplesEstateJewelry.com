-- Last known metal prices (2026-12-20, owner: "fall back to the last known gold
-- or silver price site-wide" instead of a fixed number).
--
-- One row per metal, overwritten as newer quotes come in. The site reads it
-- ONLY when the live price feed cannot answer for that metal.
--
-- Before this runs nothing breaks: with the feed down, pages show a dash /
-- "Call for price" and checkout refuses spot-priced items.
--
-- Reads: public (a market price, nothing private). Writes: the server only,
-- through remember_spot_prices(), which never lets an older quote replace a
-- newer one.
--
-- Run in the Supabase SQL Editor. Safe to re-run (idempotent).

create table if not exists public.spot_last_known (
  metal     text primary key check (metal in ('gold', 'silver', 'platinum', 'palladium')),
  price     numeric(12, 4) not null check (price > 0),
  quoted_at timestamptz not null
);

comment on table public.spot_last_known is
  'Latest real USD/troy-oz quote per metal; the site''s backup when the live feed is down.';

alter table public.spot_last_known enable row level security;

drop policy if exists "Public reads last known spot" on public.spot_last_known;
create policy "Public reads last known spot"
  on public.spot_last_known for select
  to anon, authenticated
  using (true);

revoke all on public.spot_last_known from anon, authenticated;
grant select on public.spot_last_known to anon, authenticated;
grant select, insert, update on public.spot_last_known to service_role;

-- p_quotes: [{ "metal": "gold", "price": 3678.37, "quoted_at": "2026-12-20T16:13:31Z" }, …]
create or replace function public.remember_spot_prices(p_quotes jsonb)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.spot_last_known as saved (metal, price, quoted_at)
  select q.metal, q.price, q.quoted_at
  from jsonb_to_recordset(p_quotes) as q(metal text, price numeric, quoted_at timestamptz)
  where q.quoted_at <= now() + interval '10 minutes'
  on conflict (metal) do update
    set price = excluded.price, quoted_at = excluded.quoted_at
    where excluded.quoted_at > saved.quoted_at;
$$;

revoke all on function public.remember_spot_prices(jsonb) from public, anon, authenticated;
grant execute on function public.remember_spot_prices(jsonb) to service_role;

notify pgrst, 'reload schema';

-- Check: one row reading true | true | false.
select
  to_regclass('public.spot_last_known') is not null as table_ready,
  has_function_privilege('service_role', 'public.remember_spot_prices(jsonb)', 'execute') as server_can_save,
  has_function_privilege('anon', 'public.remember_spot_prices(jsonb)', 'execute') as public_can_save;
