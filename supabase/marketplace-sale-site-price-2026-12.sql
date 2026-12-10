-- Marketplace sales keep the SITE price beside the sale price (2026-12-09).
--
-- Found 2026-12-09: eBay order 14-15535-93891 (item #41) sold at $1,981.45 =
-- the $1,723 site price + the 15% eBay markup. apply_marketplace_sale then
-- wrote $1,981.45 into products.sold_price ("what the buyer paid", the
-- owner's 2026-09-12 rule), and because a sold item's price IS its locked
-- sold_price everywhere, every admin screen showed the item at $1,981.45 —
-- which looked exactly like "the markup never applied". The eBay preview even
-- marked that figure up a second time ($2,278.67).
--
-- This keeps the owner's rule (sold_price stays what the buyer paid) and ALSO
-- records, at the moment of the sale, what the piece was offered for on
-- naplesestatejewelry.com, plus which marketplace sold it:
--   marketplace_sale_events.site_price   — the Orders row shows "site price $X"
--   products.sold_site_price             — the product shows "Sold on eBay · site $X"
--   products.sold_channel                — 'ebay' / 'etsy' (null for a site/in-store sale)
-- Both product columns clear when the item returns to Available (same trigger
-- that clears sold_price).
--
-- Safe to re-run. Run in the Supabase SQL editor as the project owner.
-- Safe before OR after the site deploy: the sweep retries the old 6-argument
-- call when this function is missing, and the Orders page reads without the
-- new column when it is missing.

-- 1. The columns.
alter table public.marketplace_sale_events
  add column if not exists site_price numeric(12,2);   -- the site's own price when the marketplace sale was applied

alter table public.products
  add column if not exists sold_site_price numeric(12,2),
  add column if not exists sold_channel    text;

alter table public.products drop constraint if exists products_sold_channel_check;
alter table public.products
  add constraint products_sold_channel_check check (sold_channel is null or sold_channel in ('ebay', 'etsy'));

-- 2. apply_marketplace_sale gains p_site_price (default null). The old
--    6-argument function is dropped so PostgREST never sees two candidates.
drop function if exists public.apply_marketplace_sale(text, text, text, text, integer, numeric);

create or replace function public.apply_marketplace_sale(
  p_channel            text,
  p_external_order_id  text,
  p_external_line_id   text,
  p_product_id         text,
  p_quantity           integer,
  p_sale_price         numeric,
  p_site_price         numeric default null
)
returns table (outcome text, status text, quantity integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inserted   boolean := false;
  v_status     text;
  v_quantity   integer;
  v_remaining  integer;
  v_outcome    text;
  v_qty        integer := greatest(coalesce(p_quantity, 1), 1);
begin
  -- Once-only guard. A duplicate line must not touch the product again.
  insert into public.marketplace_sale_events (channel, external_order_id, external_line_id, product_id, quantity, sale_price, site_price, outcome)
  values (p_channel, p_external_order_id, p_external_line_id, p_product_id, v_qty, p_sale_price, p_site_price, 'pending')
  on conflict (channel, external_order_id, external_line_id) do nothing;
  get diagnostics v_inserted = row_count;
  if not v_inserted then
    return query
      select 'duplicate'::text, p.status::text, coalesce(p.quantity, 1)
      from public.products p where p.id = p_product_id
      union all select 'duplicate'::text, null::text, null::integer
      limit 1;
    return;
  end if;

  select p.status, coalesce(p.quantity, 1)
    into v_status, v_quantity
  from public.products p
  where p.id = p_product_id
  for update;

  if not found then
    update public.marketplace_sale_events e set outcome = 'missing_product'
      where e.channel = p_channel and e.external_order_id = p_external_order_id and e.external_line_id = p_external_line_id;
    return query select 'missing_product'::text, null::text, null::integer;
    return;
  end if;

  if lower(coalesce(v_status, '')) <> 'available' then
    update public.marketplace_sale_events e set outcome = 'not_available', detail = jsonb_build_object('status', v_status)
      where e.channel = p_channel and e.external_order_id = p_external_order_id and e.external_line_id = p_external_line_id;
    return query select 'not_available'::text, v_status, v_quantity;
    return;
  end if;

  v_remaining := greatest(v_quantity - v_qty, 0);
  v_outcome := case when v_remaining = 0 then 'sold' else 'decremented' end;

  update public.products p
  set quantity        = v_remaining,
      status          = case when v_remaining = 0 then 'sold' else p.status end,
      -- Same rule as checkout: the sale price is locked in only when the item is gone.
      sold_price      = case when v_remaining = 0 and p_sale_price is not null then p_sale_price else p.sold_price end,
      -- What the site itself asked for the piece, and who sold it (2026-12-09).
      sold_site_price = case when v_remaining = 0 then p_site_price else p.sold_site_price end,
      sold_channel    = case when v_remaining = 0 then p_channel else p.sold_channel end
  where p.id = p_product_id;

  update public.marketplace_sale_events e set outcome = v_outcome
    where e.channel = p_channel and e.external_order_id = p_external_order_id and e.external_line_id = p_external_line_id;

  return query select v_outcome, case when v_remaining = 0 then 'sold' else v_status end, v_remaining;
end;
$$;

revoke all on function public.apply_marketplace_sale(text, text, text, text, integer, numeric, numeric) from public;
grant execute on function public.apply_marketplace_sale(text, text, text, text, integer, numeric, numeric) to service_role;

-- 3. Back to Available clears the marketplace columns too (extends the
--    sold-price trigger from paypal-checkout-hardening-2026-07.sql; the
--    paid-order fallback below is unchanged).
create or replace function public.apply_product_sold_price_lock()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if lower(coalesce(new.status, '')) = 'available' then
    new.sold_price := null;
    new.sold_site_price := null;
    new.sold_channel := null;
    return new;
  end if;

  if lower(coalesce(new.status, '')) = 'sold'
     and new.sold_price is null
     and (tg_op = 'INSERT' or lower(coalesce(old.status, '')) <> 'sold') then
    select oi.price_snapshot
      into new.sold_price
      from public.order_items oi
      join public.orders o on o.id = oi.order_id
     where oi.product_id = new.id
       and o.payment_status = 'paid'
     order by oi.created_at desc
     limit 1;
  end if;

  return new;
end;
$$;

-- 4. Fill in the one sale this was found on (item #41, eBay, 2026-12-09):
--    site price $1,723 = $1,981.45 ÷ 1.15 (the eBay markup was 15%; whole-dollar
--    site prices make this exact). No other marketplace sale is back-filled —
--    older sales' site prices are not knowable from the stored figures alone.
update public.marketplace_sale_events
   set site_price = 1723
 where channel = 'ebay' and external_order_id = '14-15535-93891' and site_price is null
   and product_id = 'antique-english-18k-yellow-gold-hand-carved-lapis-lazuli-signet-ring-with-mythological-beast-intaglio-41';

update public.products
   set sold_site_price = 1723, sold_channel = 'ebay'
 where id = 'antique-english-18k-yellow-gold-hand-carved-lapis-lazuli-signet-ring-with-mythological-beast-intaglio-41'
   and status = 'sold' and sold_price = 1981.45 and sold_site_price is null;

-- 5. Check: ONE row, every value true.
select
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'marketplace_sale_events' and column_name = 'site_price') as event_site_price,
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'products' and column_name = 'sold_site_price')
    and exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'products' and column_name = 'sold_channel') as product_columns,
  (select count(*) = 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = 'apply_marketplace_sale') as one_apply_function,
  (select pg_get_function_identity_arguments(p.oid) like '%p_site_price%' from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = 'apply_marketplace_sale' limit 1) as apply_takes_site_price,
  (select sold_site_price = 1723 and sold_channel = 'ebay' from public.products
     where id = 'antique-english-18k-yellow-gold-hand-carved-lapis-lazuli-signet-ring-with-mythological-beast-intaglio-41') as item_41_filled;
