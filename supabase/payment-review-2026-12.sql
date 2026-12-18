-- ============================================================================
-- Payment review: hold the payment, the owner approves it (2026-12-17).
-- Run in the Supabase SQL Editor. ADDITIVE and safe to re-run.
-- ============================================================================
--
-- What this adds (features/payment-review.md has the whole flow):
--
--   * Every online payment is now a PayPal AUTHORIZATION (a hold), not a
--     capture. `hold_paypal_order` records the hold and takes the pieces off
--     sale: one-of-one items show as Sold (owner's choice, 2026-12-17) with
--     `reserved_order_id` naming the held order, quantity drops by the held
--     amount, so the existing eBay/Etsy hooks take the listings down.
--   * The owner presses Approve & capture (capture_paypal_order now finishes
--     a held order) or Reject & release (`release_held_paypal_order` puts the
--     pieces back on sale). No decision in 72 h = the sweep releases it.
--   * `payment_events`  - the audit trail of every money / review step.
--   * `flagged_customers` - email / phone / address the owner flagged.
--   * `payment_review_settings` - the Payment security panel (one private row;
--     NOT in shop_settings, which the public can read: fraud thresholds must
--     never be visible to a shopper).
--
-- ⛔ Backward compatible on purpose. The code running in production BEFORE the
-- matching deploy keeps working: capture_paypal_order behaves exactly as before
-- for every order that is not `payment_status = 'authorized'`, and nothing old
-- ever writes that value. Historical orders are untouched.
-- ============================================================================

-- 1. Order columns ------------------------------------------------------------
alter table public.orders add column if not exists paypal_authorization_id text;
alter table public.orders add column if not exists authorization_status text;
alter table public.orders add column if not exists authorized_amount numeric(12,2);
alter table public.orders add column if not exists authorized_at timestamptz;
alter table public.orders add column if not exists hold_expires_at timestamptz;
alter table public.orders add column if not exists captured_at timestamptz;
-- pending | approved | rejected | expired  (null = an order from before review)
alter table public.orders add column if not exists review_status text;
alter table public.orders add column if not exists reviewed_at timestamptz;
alter table public.orders add column if not exists reviewed_by uuid;
alter table public.orders add column if not exists review_note text;
-- low | moderate | high, the points, and the reasons (admin-only; never shown to the buyer)
alter table public.orders add column if not exists risk_level text;
alter table public.orders add column if not exists risk_score integer;
alter table public.orders add column if not exists risk_signals jsonb;
-- What PayPal reported: 3-D Secure, AVS/CVV, card brand + last 4, seller protection.
-- ⛔ Never a full card number or a security code — PayPal never sends them.
alter table public.orders add column if not exists payment_checks jsonb;
-- Where the checkout came from: IP + Netlify's geo lookup (country / region / city).
alter table public.orders add column if not exists checkout_context jsonb;
-- How many hold reminders went out (24 h, 48 h).
alter table public.orders add column if not exists hold_reminders_sent integer not null default 0;

create index if not exists orders_review_pending_idx
  on public.orders (hold_expires_at)
  where payment_status = 'authorized';
create unique index if not exists orders_paypal_authorization_id_key
  on public.orders (paypal_authorization_id)
  where paypal_authorization_id is not null;

-- How many of each line the hold took off sale (put back on release).
alter table public.order_items add column if not exists held_quantity integer not null default 0;

-- 2. Audit trail ----------------------------------------------------------------
create table if not exists public.payment_events (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  created_at  timestamptz not null default now(),
  -- authorized | risk_scored | captured | capture_failed | released | expired |
  -- reminder | note | email | flagged | address_changed | webhook | marked_paid | ...
  kind        text not null,
  actor_id    uuid,
  actor_label text,
  detail      jsonb
);
create index if not exists payment_events_order_idx on public.payment_events (order_id, created_at);
alter table public.payment_events enable row level security;
revoke all on public.payment_events from anon, authenticated;
grant select, insert, update, delete on public.payment_events to service_role;

-- 3. Flagged customers ----------------------------------------------------------
create table if not exists public.flagged_customers (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('email', 'phone', 'address')),
  value       text not null,
  order_id    uuid references public.orders(id) on delete set null,
  note        text,
  created_at  timestamptz not null default now(),
  created_by  uuid
);
create unique index if not exists flagged_customers_kind_value_key on public.flagged_customers (kind, value);
alter table public.flagged_customers enable row level security;
revoke all on public.flagged_customers from anon, authenticated;
grant select, insert, update, delete on public.flagged_customers to service_role;

-- 4. Payment security settings (one private row) --------------------------------
create table if not exists public.payment_review_settings (
  id                   boolean primary key default true check (id),
  -- true = every online payment waits for Approve (the default).
  review_all           boolean not null default true,
  -- With review_all off: Low-risk orders under this are captured automatically.
  auto_capture_under   numeric(12,2),
  -- Orders above this add a warning sign (+1).
  review_line          numeric(12,2) not null default 2500,
  -- Largest online card / PayPal order. Above it checkout asks for a bank wire. null = no limit.
  max_online_order     numeric(12,2) default 10000,
  moderate_from        integer not null default 3,
  high_from            integer not null default 6,
  -- Ask the card's bank to verify every card-form payment (3-D Secure SCA_ALWAYS).
  sca_always           boolean not null default true,
  -- Hours before an undecided hold is released. Max 72 (PayPal's honor period).
  hold_hours           integer not null default 72 check (hold_hours between 1 and 72),
  -- Email + text the owner for High risk, or any order above alert_over.
  alert_high           boolean not null default true,
  alert_over           numeric(12,2) default 2500,
  -- Labels pre-select signature on delivery at or above this order value.
  signature_from       numeric(12,2) default 500,
  -- Invisible Cloudflare Turnstile before a payment can start.
  bot_check            boolean not null default true,
  updated_at           timestamptz not null default now(),
  updated_by           uuid
);
insert into public.payment_review_settings (id) values (true) on conflict (id) do nothing;
alter table public.payment_review_settings enable row level security;
revoke all on public.payment_review_settings from anon, authenticated;
grant select, insert, update on public.payment_review_settings to service_role;

-- 5. hold_paypal_order ----------------------------------------------------------
-- Called right after PayPal confirms the authorization. Locks the order, then
-- the product rows (deterministic order, same as capture), and either takes the
-- pieces off sale for this order or reports item_conflict - the caller then
-- VOIDS the authorization, so the losing buyer is never charged.
create or replace function public.hold_paypal_order(
  p_order_id uuid,
  p_authorization_id text,
  p_amount numeric,
  p_payment_response jsonb,
  p_hold_until timestamptz
)
returns table(order_id uuid, order_number text, already_held boolean, item_conflict boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  existing record;
  conflicted_titles text;
begin
  select o.id, o.order_number, o.payment_status, o.paypal_authorization_id
    into existing
    from public.orders o
   where o.id = p_order_id
   for update;

  if not found then
    raise exception 'Order % not found.', p_order_id using errcode = 'P0002';
  end if;

  if existing.payment_status in ('authorized', 'paid', 'partially_refunded', 'refunded') then
    return query select existing.id, existing.order_number, true, false;
    return;
  end if;

  perform 1
    from public.products p
    join public.order_items oi on oi.product_id = p.id
   where oi.order_id = p_order_id and oi.product_id is not null
   order by p.id
   for update of p;

  select string_agg(p.title, ', ')
    into conflicted_titles
    from public.products p
    join public.order_items oi on oi.product_id = p.id
   where oi.order_id = p_order_id
     and oi.product_id is not null
     and (
       lower(replace(coalesce(p.status, ''), ' ', '_')) <> 'available'
       or coalesce(p.quantity, 1) < coalesce(oi.quantity, 1)
     );

  if conflicted_titles is not null then
    update public.orders o
       set payment_status = 'failed',
           paypal_authorization_id = p_authorization_id,
           authorization_status = 'CREATED',
           payment_response = p_payment_response,
           internal_notes = coalesce(o.internal_notes || ' | ', '') ||
             'Payment authorized but item(s) already sold: ' || conflicted_titles ||
             '. The hold is released automatically (never charged).'
     where o.id = p_order_id;
    insert into public.payment_events (order_id, kind, actor_label, detail)
    values (p_order_id, 'item_conflict', 'Checkout',
            jsonb_build_object('authorization_id', p_authorization_id, 'items', conflicted_titles));
    return query select existing.id, existing.order_number, false, true;
    return;
  end if;

  update public.order_items oi
     set held_quantity = greatest(coalesce(oi.quantity, 1), 1)
   where oi.order_id = p_order_id and oi.product_id is not null;

  -- Off sale for this order. A line that empties the product shows Sold
  -- (owner's choice) with reserved_order_id = the held order; the exact line
  -- price is written so the sold-price trigger keeps it.
  update public.products p
     set quantity = greatest(coalesce(p.quantity, 1) - coalesce(oi.quantity, 1), 0),
         status = case when coalesce(p.quantity, 1) - coalesce(oi.quantity, 1) <= 0 then 'sold' else p.status end,
         sold_price = case when coalesce(p.quantity, 1) - coalesce(oi.quantity, 1) <= 0 then oi.price_snapshot else p.sold_price end,
         reserved_order_id = case when coalesce(p.quantity, 1) - coalesce(oi.quantity, 1) <= 0 then p_order_id else p.reserved_order_id end,
         reserved_until = case when coalesce(p.quantity, 1) - coalesce(oi.quantity, 1) <= 0 then p_hold_until else p.reserved_until end
    from public.order_items oi
   where oi.order_id = p_order_id
     and oi.product_id is not null
     and oi.product_id = p.id;

  update public.orders o
     set payment_status = 'authorized',
         order_status = 'open',
         fulfillment_status = case when o.fulfillment_status = 'cancelled' then 'pending' else o.fulfillment_status end,
         payment_method = case when o.payment_method in ('paypal', 'invoice') or o.payment_method is null then 'paypal' else o.payment_method end,
         paypal_authorization_id = p_authorization_id,
         authorization_status = 'CREATED',
         authorized_amount = p_amount,
         authorized_at = coalesce(o.authorized_at, now()),
         hold_expires_at = p_hold_until,
         review_status = 'pending',
         payment_response = p_payment_response
   where o.id = p_order_id;

  insert into public.payment_events (order_id, kind, actor_label, detail)
  values (p_order_id, 'authorized', 'Checkout',
          jsonb_build_object('authorization_id', p_authorization_id, 'amount', p_amount, 'hold_until', p_hold_until));

  return query select existing.id, existing.order_number, false, false;
end;
$$;

-- 6. release_held_paypal_order --------------------------------------------------
-- After PayPal confirmed the void (or reported the authorization expired /
-- voided). Puts every held piece back: quantity restored; a piece this order
-- marked Sold goes back to Available (which clears its sold price and lets the
-- eBay/Etsy hooks relist an automatic delist). p_reason: rejected | expired | voided | denied.
create or replace function public.release_held_paypal_order(
  p_order_id uuid,
  p_reason text,
  p_actor_id uuid,
  p_actor_label text,
  p_authorization_status text
)
returns table(released boolean, product_ids text[])
language plpgsql
security definer
set search_path = public
as $$
declare
  existing record;
  ids text[];
begin
  select o.id, o.payment_status
    into existing
    from public.orders o
   where o.id = p_order_id
   for update;

  if not found or existing.payment_status <> 'authorized' then
    return query select false, array[]::text[];
    return;
  end if;

  perform 1
    from public.products p
    join public.order_items oi on oi.product_id = p.id
   where oi.order_id = p_order_id and oi.product_id is not null
   order by p.id
   for update of p;

  select coalesce(array_agg(distinct oi.product_id::text), array[]::text[])
    into ids
    from public.order_items oi
   where oi.order_id = p_order_id and oi.product_id is not null and oi.held_quantity > 0;

  update public.products p
     set quantity = coalesce(p.quantity, 0) + oi.held_quantity,
         status = case
                    when p.reserved_order_id = p_order_id and lower(coalesce(p.status, '')) = 'sold' then 'available'
                    else p.status
                  end,
         reserved_order_id = case when p.reserved_order_id = p_order_id then null else p.reserved_order_id end,
         reserved_until = case when p.reserved_order_id = p_order_id then null else p.reserved_until end
    from public.order_items oi
   where oi.order_id = p_order_id
     and oi.product_id is not null
     and oi.product_id = p.id
     and oi.held_quantity > 0;

  update public.order_items oi set held_quantity = 0 where oi.order_id = p_order_id;

  update public.orders o
     set payment_status = 'voided',
         order_status = 'cancelled',
         fulfillment_status = 'cancelled',
         authorization_status = coalesce(p_authorization_status, 'VOIDED'),
         review_status = case when p_reason = 'expired' then 'expired' else 'rejected' end,
         reviewed_at = coalesce(o.reviewed_at, now()),
         reviewed_by = coalesce(p_actor_id, o.reviewed_by)
   where o.id = p_order_id;

  insert into public.payment_events (order_id, kind, actor_id, actor_label, detail)
  values (p_order_id, case when p_reason = 'expired' then 'expired' else 'released' end,
          p_actor_id, p_actor_label,
          jsonb_build_object('reason', p_reason, 'authorization_status', p_authorization_status, 'products', ids));

  return query select true, ids;
end;
$$;

-- 7. capture_paypal_order: also finishes a HELD order ---------------------------
-- Identical to discount-codes-2026-08.sql for every order that is not
-- 'authorized'. For a held order the pieces are already off sale for it, so the
-- capture only turns the hold into the sale: order Paid, held pieces Sold for
-- good (reserved_* cleared), discount redeemed.
create or replace function public.capture_paypal_order(
  p_order_id uuid,
  p_capture_id text,
  p_payment_response jsonb
)
returns table(order_id uuid, order_number text, already_paid boolean, item_conflict boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  existing record;
  conflicted_titles text;
  order_row record;
  redeemed_code_id uuid;
begin
  select id, orders.order_number, payment_status
  into existing
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order % not found.', p_order_id using errcode = 'P0002';
  end if;

  if existing.payment_status in ('paid', 'partially_refunded', 'refunded') then
    return query select existing.id, existing.order_number, true, false;
    return;
  end if;

  if existing.payment_status = 'authorized' then
    -- ---- Held order (payment review). Pieces are already reserved for it.
    perform 1
      from public.products p
      join public.order_items oi on oi.product_id = p.id
     where oi.order_id = p_order_id and oi.product_id is not null
     order by p.id
     for update of p;

    update public.orders
    set payment_status    = 'paid',
        order_status      = 'completed',
        payment_reference = p_capture_id,
        paypal_capture_id = p_capture_id,
        payment_response  = p_payment_response,
        paid_at           = now(),
        captured_at       = now(),
        authorization_status = 'CAPTURED',
        review_status     = 'approved',
        reviewed_at       = coalesce(reviewed_at, now()),
        reserved_until    = null
    where id = p_order_id;

    update public.products p
    set reserved_order_id = null,
        reserved_until    = null
    where p.reserved_order_id = p_order_id;

    update public.order_items oi set held_quantity = 0 where oi.order_id = p_order_id;

    insert into public.payment_events (order_id, kind, actor_label, detail)
    values (p_order_id, 'captured', 'PayPal', jsonb_build_object('capture_id', p_capture_id));
  else
    -- ---- Unchanged path (offers, in-store, Instant Sale, legacy captures).
    perform 1
      from public.products p
      join public.order_items oi on oi.product_id = p.id
     where oi.order_id = p_order_id and oi.product_id is not null
     order by p.id
     for update;

    select string_agg(p.title, ', ')
    into conflicted_titles
    from public.products p
    join public.order_items oi on oi.product_id = p.id
    where oi.order_id = p_order_id
      and oi.product_id is not null
      and (
        lower(replace(coalesce(p.status, ''), ' ', '_')) <> 'available'
        or coalesce(p.quantity, 1) < coalesce(oi.quantity, 1)
      );

    if conflicted_titles is not null then
      update public.orders
      set payment_status  = 'failed',
          payment_reference = p_capture_id,
          paypal_capture_id = p_capture_id,
          internal_notes  = coalesce(internal_notes || ' | ', '') ||
                            'Payment captured but item(s) no longer in sufficient stock: ' ||
                            conflicted_titles || '. PayPal refund required.',
          payment_response = p_payment_response,
          paid_at = coalesce(paid_at, now())
      where id = p_order_id;

      return query select existing.id, existing.order_number, false, true;
      return;
    end if;

    update public.orders
    set payment_status    = 'paid',
        order_status      = 'completed',
        payment_method    = 'paypal',
        payment_reference = p_capture_id,
        paypal_capture_id = p_capture_id,
        payment_response  = p_payment_response,
        paid_at           = now(),
        reserved_until    = null
    where id = p_order_id;

    update public.products p
    set quantity          = greatest(coalesce(p.quantity, 1) - coalesce(oi.quantity, 1), 0),
        status            = case
                              when coalesce(p.quantity, 1) - coalesce(oi.quantity, 1) <= 0 then 'sold'
                              else p.status
                            end,
        sold_price        = case
                              when coalesce(p.quantity, 1) - coalesce(oi.quantity, 1) <= 0 then oi.price_snapshot
                              else p.sold_price
                            end,
        reserved_until    = null,
        reserved_order_id = null
    from public.order_items oi
    where oi.order_id = p_order_id
      and oi.product_id is not null
      and oi.product_id = p.id;
  end if;

  -- ---- Discount redemption (atomic) - both paths.
  select discount_code, discount, customer_email
  into order_row
  from public.orders
  where id = p_order_id;

  if order_row.discount_code is not null and coalesce(order_row.discount, 0) > 0 then
    update public.discount_codes
    set times_used = times_used + 1,
        updated_at = now()
    where code = upper(order_row.discount_code)
      and (max_redemptions is null or times_used < max_redemptions)
    returning id into redeemed_code_id;

    if redeemed_code_id is not null then
      insert into public.discount_code_redemptions (
        discount_code_id, order_id, customer_email, discount_amount
      )
      values (
        redeemed_code_id,
        p_order_id,
        lower(trim(coalesce(order_row.customer_email, ''))),
        order_row.discount
      );
    else
      update public.orders
      set internal_notes = coalesce(internal_notes || ' | ', '') ||
                           'Discount code ' || order_row.discount_code ||
                           ' was applied but could not be redeemed (inactive, deleted, or redemption limit reached). ' ||
                           'The discount was honored on this order.'
      where id = p_order_id;
    end if;
  end if;

  return query select existing.id, existing.order_number, false, false;
end;
$$;

revoke execute on function public.hold_paypal_order(uuid, text, numeric, jsonb, timestamptz) from public, anon, authenticated;
revoke execute on function public.release_held_paypal_order(uuid, text, uuid, text, text) from public, anon, authenticated;
revoke execute on function public.capture_paypal_order(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.hold_paypal_order(uuid, text, numeric, jsonb, timestamptz) to service_role;
grant execute on function public.release_held_paypal_order(uuid, text, uuid, text, text) to service_role;
grant execute on function public.capture_paypal_order(uuid, text, jsonb) to service_role;

create or replace function public.payment_review_ready()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select to_regprocedure('public.hold_paypal_order(uuid, text, numeric, jsonb, timestamptz)') is not null
     and to_regprocedure('public.release_held_paypal_order(uuid, text, uuid, text, text)') is not null
     and to_regclass('public.payment_events') is not null
     and to_regclass('public.payment_review_settings') is not null
     and exists (select 1 from information_schema.columns
                  where table_schema = 'public' and table_name = 'order_items' and column_name = 'held_quantity');
$$;
revoke execute on function public.payment_review_ready() from public, anon, authenticated;
grant execute on function public.payment_review_ready() to service_role;

-- 7b. Nothing skips the review ----------------------------------------------------
-- The admin screens write orders with the signed-in admin's own session (role
-- `authenticated`). While an order is HELD, that session may not mark it paid /
-- unpaid / cancelled, ship it, mark it picked up, change its address or delete
-- it — only Approve & capture / Reject & release (server routes on the service
-- role, through the functions above) move it. Notes and other fields stay
-- editable. The functions above run as their owner, and the service role is
-- not `authenticated`, so neither is affected.
create or replace function public.guard_held_order()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user <> 'authenticated' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if tg_op = 'DELETE' then
    if old.payment_status = 'authorized' then
      raise exception 'This order''s payment is held for review. Approve or reject it first.' using errcode = 'P0001';
    end if;
    return old;
  end if;
  if old.payment_status = 'authorized' then
    if new.payment_status is distinct from old.payment_status
       or new.order_status is distinct from old.order_status
       or new.paypal_authorization_id is distinct from old.paypal_authorization_id
       or new.paypal_capture_id is distinct from old.paypal_capture_id
       or new.total is distinct from old.total
       or new.shipping_address is distinct from old.shipping_address
       or (new.fulfillment_status is distinct from old.fulfillment_status
           and lower(coalesce(new.fulfillment_status, '')) not in ('pending', 'processing')) then
      raise exception 'This order''s payment is held for review. Approve & capture it (or reject it) on the order page first.' using errcode = 'P0001';
    end if;
  end if;
  -- An admin session can never write the new review states itself.
  if new.payment_status in ('authorized', 'voided') and new.payment_status is distinct from old.payment_status then
    raise exception 'Payment review states are set by the server only.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists orders_guard_held on public.orders;
create trigger orders_guard_held
  before update or delete on public.orders
  for each row execute function public.guard_held_order();

-- A held piece cannot be put back on sale (or re-sold) from the admin screens
-- while its order is held — that is what Reject & release is for.
create or replace function public.guard_held_product()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user <> 'authenticated' or old.reserved_order_id is null then
    return new;
  end if;
  if (new.status is distinct from old.status or new.quantity is distinct from old.quantity
      or new.reserved_order_id is distinct from old.reserved_order_id)
     and exists (select 1 from public.orders o
                  where o.id = old.reserved_order_id and o.payment_status = 'authorized') then
    raise exception 'This piece is held for an order waiting for payment review. Approve or reject that order first.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists products_guard_held on public.products;
create trigger products_guard_held
  before update on public.products
  for each row execute function public.guard_held_product();

-- 8. The 15-minute hold sweep (reminders at 24 h / 48 h, release at the end) ----
-- Same Vault secret as every other sweep. Until the code is deployed the URL
-- answers 404 and nothing happens.
select cron.schedule(
  'nej-payment-review-sweep',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := 'https://naplesestatejewelry.com/api/admin/payment-review/sweep',
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'TEXT_ALERTS_CRON_SECRET')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $$
);

notify pgrst, 'reload schema';

-- 9. Verify: one row, every value true ------------------------------------------
select
  public.payment_review_ready() as payment_review_ready,
  exists (select 1 from public.payment_review_settings) as settings_row,
  not has_table_privilege('anon', 'public.payment_review_settings', 'select') as settings_private,
  not has_table_privilege('anon', 'public.payment_events', 'select') as events_private,
  exists (select 1 from cron.job where jobname = 'nej-payment-review-sweep') as sweep_scheduled;
