-- Naples Estate Jewelry - PayPal disputes (owner, 2026-12-27, dispute mockup 1).
-- Safe to re-run. Run ALL of it in the Supabase SQL Editor.
-- How it works: project-docs/features/paypal-disputes.md
--
-- 1. paypal_disputes: one row per PayPal case, with its history.
-- 2. record_paypal_dispute: called by the PayPal webhook. Writes ONE dated note
--    on the order when a case is new, and never touches payment_response.
-- 3. A guard on orders: no Cancel, Delete or Delete Forever while a case is open.
-- 4. Copies the cases PayPal already told us about. It only READS orders; no
--    order is changed.

create table if not exists public.paypal_disputes (
  dispute_id    text primary key,
  order_id      uuid references public.orders(id) on delete set null,
  capture_id    text,
  status        text not null,
  stage         text,
  channel       text,
  reason        text,
  outcome       text,
  amount        numeric(12,2),
  currency      text,
  money_held    boolean not null default false,
  respond_by    timestamptz,
  opened_at     timestamptz,
  paypal_at     timestamptz not null,           -- PayPal's own time of the newest update
  history       jsonb not null default '[]'::jsonb,
  alerts        jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now()
);
create index if not exists paypal_disputes_order_idx on public.paypal_disputes (order_id);

alter table public.paypal_disputes enable row level security;
revoke all on public.paypal_disputes from anon, authenticated;
grant select on public.paypal_disputes to authenticated;
grant select, insert, update on public.paypal_disputes to service_role;
drop policy if exists "Admins read paypal disputes" on public.paypal_disputes;
create policy "Admins read paypal disputes"
  on public.paypal_disputes for select to authenticated
  using (public.is_admin_user(auth.uid()));

-- p_note false = the copy in step 4: no order is written to.
create or replace function public.record_paypal_dispute(
  p_order_id uuid,
  p_event_id text,
  p_dispute jsonb,
  p_note boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id text := p_dispute->>'dispute_id';
  v_at timestamptz := (p_dispute->>'paypal_at')::timestamptz;
  v_opened timestamptz := coalesce((p_dispute->>'opened_at')::timestamptz, v_at);
  v_entry jsonb := jsonb_build_object('event', p_event_id, 'at', v_at, 'status', p_dispute->>'status', 'outcome', p_dispute->>'outcome');
  v_new boolean := false;
  r public.paypal_disputes%rowtype;
begin
  if v_id is null or v_at is null or p_dispute->>'status' is null then
    raise exception 'Dispute id, status and time are required.';
  end if;

  insert into public.paypal_disputes (dispute_id, order_id, status, opened_at, paypal_at)
  values (v_id, p_order_id, p_dispute->>'status', v_opened, '-infinity')
  on conflict (dispute_id) do nothing;
  v_new := found;

  select * into r from public.paypal_disputes where dispute_id = v_id for update;

  -- The same update delivered twice changes nothing.
  if not exists (select 1 from jsonb_array_elements(r.history) h where h->>'event' = p_event_id) then
    update public.paypal_disputes d set
      history = (select jsonb_agg(h order by (h->>'at')::timestamptz) from jsonb_array_elements(d.history || jsonb_build_array(v_entry)) h),
      order_id = coalesce(d.order_id, p_order_id)
    where d.dispute_id = v_id;
    -- PayPal can deliver out of order: an older update joins the history only.
    if v_at >= r.paypal_at then
      update public.paypal_disputes d set
        status = p_dispute->>'status',
        stage = p_dispute->>'stage',
        channel = p_dispute->>'channel',
        reason = coalesce(p_dispute->>'reason', d.reason),
        outcome = p_dispute->>'outcome',
        capture_id = coalesce(p_dispute->>'capture_id', d.capture_id),
        amount = coalesce((p_dispute->>'amount')::numeric, d.amount),
        currency = coalesce(p_dispute->>'currency', d.currency),
        money_held = coalesce((p_dispute->>'money_held')::boolean, false),
        respond_by = (p_dispute->>'respond_by')::timestamptz,
        paypal_at = v_at
      where d.dispute_id = v_id;
    end if;
  end if;

  if v_new and p_note and p_order_id is not null then
    update public.orders
       set internal_notes = coalesce(nullif(internal_notes, '') || ' | ', '')
         || 'PayPal dispute opened ' || to_char(v_opened at time zone 'America/New_York', 'Mon FMDD, YYYY') || '.'
     where id = p_order_id;
  end if;

  select * into r from public.paypal_disputes where dispute_id = v_id;
  return to_jsonb(r);
end;
$$;
revoke execute on function public.record_paypal_dispute(uuid, text, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.record_paypal_dispute(uuid, text, jsonb, boolean) to service_role;

-- True once per key, so two deliveries at the same moment send one alert.
create or replace function public.claim_paypal_dispute_alert(p_dispute_id text, p_key text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.paypal_disputes
     set alerts = alerts || jsonb_build_object(p_key, now())
   where dispute_id = p_dispute_id and not (alerts ? p_key);
  return found;
end;
$$;
revoke execute on function public.claim_paypal_dispute_alert(text, text) from public, anon, authenticated;
grant execute on function public.claim_paypal_dispute_alert(text, text) to service_role;

create or replace function public.release_paypal_dispute_alert(p_dispute_id text, p_key text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.paypal_disputes set alerts = alerts - p_key where dispute_id = p_dispute_id;
$$;
revoke execute on function public.release_paypal_dispute_alert(text, text) from public, anon, authenticated;
grant execute on function public.release_paypal_dispute_alert(text, text) to service_role;

-- The guard. Only these three changes are stopped; refunds PayPal makes,
-- shipping, notes and Restore from the Recycle Bin still go through.
create or replace function public.guard_disputed_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and not (
    (new.deleted_at is not null and old.deleted_at is null)
    or (new.order_status = 'cancelled' and old.order_status is distinct from 'cancelled')
    or (new.fulfillment_status = 'cancelled' and old.fulfillment_status is distinct from 'cancelled')
  ) then
    return new;
  end if;
  if exists (select 1 from public.paypal_disputes d where d.order_id = old.id and d.status <> 'RESOLVED') then
    raise exception 'Order % has an open PayPal dispute, so it can''t be cancelled or deleted until the dispute closes.', old.order_number
      using errcode = 'P0001';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
revoke execute on function public.guard_disputed_order() from public, anon, authenticated;

drop trigger if exists guard_disputed_order on public.orders;
create trigger guard_disputed_order
  before update of deleted_at, order_status, fulfillment_status or delete on public.orders
  for each row execute function public.guard_disputed_order();

-- 4. Cases PayPal already sent. No note, no alert, no order changed.
do $$
declare
  e record;
  x jsonb;
begin
  for e in
    select event_id, order_id, payload->'resource' as res
      from public.webhook_events
     where provider = 'paypal' and event_type like 'CUSTOMER.DISPUTE%' and payload->'resource'->>'dispute_id' is not null
     order by created_at
  loop
    x := e.res;
    perform public.record_paypal_dispute(e.order_id, e.event_id, jsonb_build_object(
      'dispute_id', x->>'dispute_id',
      'status', coalesce(x->>'status', 'OTHER'),
      'stage', x->>'dispute_life_cycle_stage',
      'channel', x->>'dispute_channel',
      'reason', x->>'reason',
      'outcome', x->'dispute_outcome'->>'outcome_code',
      'capture_id', x->'disputed_transactions'->0->>'seller_transaction_id',
      'amount', x->'dispute_amount'->>'value',
      'currency', x->'dispute_amount'->>'currency_code',
      'money_held', coalesce(x->'fund_movements' @> '[{"reason":"HOLD_PLACED","party":"SELLER"}]'::jsonb, false),
      'respond_by', x->>'seller_response_due_date',
      'opened_at', x->>'create_time',
      'paypal_at', coalesce(x->>'update_time', x->>'create_time')
    ), false);
  end loop;
  -- Old cases must not text you after the push.
  update public.paypal_disputes set alerts = alerts || jsonb_build_object('opened', 'not sent') where not (alerts ? 'opened');
end;
$$;

notify pgrst, 'reload schema';

-- Check: ready = true, and one row per case PayPal has sent.
select to_regprocedure('public.record_paypal_dispute(uuid,text,jsonb,boolean)') is not null
   and exists (select 1 from pg_trigger where tgname = 'guard_disputed_order' and not tgisinternal) as ready,
  (select count(*) from public.paypal_disputes) as disputes,
  (select count(*) from public.paypal_disputes where status <> 'RESOLVED') as still_open;
