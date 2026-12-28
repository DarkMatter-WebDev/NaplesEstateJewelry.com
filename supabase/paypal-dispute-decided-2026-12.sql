-- Naples Estate Jewelry - PayPal decided, but still says "under review" (2026-12-28).
-- Safe to re-run. Run ALL of it in the Supabase SQL Editor AFTER the push is live.
-- How it works: project-docs/features/paypal-disputes.md
--
-- Corrects saved disputes whose newest PayPal message already held the decision.
-- It changes only public.paypal_disputes. It READS webhook_events.
-- No order is read or changed, and no text or email is sent.
-- Same rule as takenForCustomer() in next-app/src/lib/paypal-disputes.ts.

with newest as (
  select d.dispute_id, d.history->-1->>'event' as event_id, w.payload->'resource' as res
    from public.paypal_disputes d
    join public.webhook_events w on w.provider = 'paypal' and w.event_id = d.history->-1->>'event'
   where d.status <> 'RESOLVED' and d.outcome is null
), decided as (
  select n.dispute_id, n.event_id, m.taken, m.held
    from newest n
    cross join lateral (
      select
        coalesce(sum(case when f->>'type' = 'CREDIT' then -1 else 1 end * (f->'amount'->>'value')::numeric)
          filter (where f->>'reason' = 'DISPUTE_SETTLEMENT'), 0) as taken,
        coalesce(sum(case when f->>'type' = 'CREDIT' then -1 else 1 end * (f->'amount'->>'value')::numeric)
          filter (where f->>'reason' in ('HOLD_PLACED', 'HOLD_RELEASED')), 0) as held
      from jsonb_array_elements(coalesce(n.res->'fund_movements', '[]'::jsonb)) f
      where f->>'party' = 'SELLER'
    ) m
   where m.taken > 0
     and (select a->>'type' from jsonb_array_elements(coalesce(n.res->'adjudications', '[]'::jsonb)) a
           order by (a->>'adjudication_time')::timestamptz desc nulls last limit 1) = 'RECOVER_FROM_SELLER'
)
update public.paypal_disputes d set
  outcome = 'DECIDED_FOR_CUSTOMER',
  amount = x.taken,
  money_held = x.held > 0,
  history = (select jsonb_agg(case when h->>'event' = x.event_id then h || '{"outcome":"DECIDED_FOR_CUSTOMER"}'::jsonb else h end order by i)
               from jsonb_array_elements(d.history) with ordinality t(h, i)),
  -- Already known, so no late text about it. The closing alert still goes out.
  alerts = d.alerts || case when d.alerts ? 'decided' then '{}'::jsonb else '{"decided":"not sent"}'::jsonb end
from decided x
where d.dispute_id = x.dispute_id;

-- Check: the open case shows outcome DECIDED_FOR_CUSTOMER and money_held false.
select dispute_id, status, outcome, amount, money_held, alerts from public.paypal_disputes order by opened_at desc;
