-- Metals market closed (2026-12-25, owner: show "market closed, price updates
-- paused" instead of a countdown when gold and silver are not moving).
--
-- Adds ONE column: when each metal's price last CHANGED. The price feed keeps
-- giving a new time even while the market is closed, so the time of the quote
-- cannot tell us; a price that stopped changing can.
--
-- Before this runs nothing breaks: weekends and the 5 to 6 PM break still show
-- as closed, but holidays do not.
--
-- Run in the Supabase SQL Editor. Safe to re-run (idempotent).

alter table public.spot_last_known add column if not exists changed_at timestamptz;

update public.spot_last_known set changed_at = quoted_at where changed_at is null;

comment on column public.spot_last_known.changed_at is
  'When the price last changed. Gold and silver both unchanged for 10 minutes = market closed.';

-- Same as before (an older quote never replaces a newer one), plus changed_at:
-- kept while the price is the same, moved when it changes.
create or replace function public.remember_spot_prices(p_quotes jsonb)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.spot_last_known as saved (metal, price, quoted_at, changed_at)
  select q.metal, q.price, q.quoted_at, q.quoted_at
  from jsonb_to_recordset(p_quotes) as q(metal text, price numeric, quoted_at timestamptz)
  where q.quoted_at <= now() + interval '10 minutes'
  on conflict (metal) do update
    set price = excluded.price,
        quoted_at = excluded.quoted_at,
        changed_at = case
          when excluded.price is distinct from saved.price or saved.changed_at is null then excluded.quoted_at
          else saved.changed_at
        end
    where excluded.quoted_at > saved.quoted_at;
$$;

revoke all on function public.remember_spot_prices(jsonb) from public, anon, authenticated;
grant execute on function public.remember_spot_prices(jsonb) to service_role;

notify pgrst, 'reload schema';

-- Check: one row reading 4 | true | false.
select
  (select count(*) from public.spot_last_known where changed_at is not null) as metals_ready,
  has_function_privilege('service_role', 'public.remember_spot_prices(jsonb)', 'execute') as server_can_save,
  has_function_privilege('anon', 'public.remember_spot_prices(jsonb)', 'execute') as public_can_save;
