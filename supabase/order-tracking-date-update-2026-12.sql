-- Naples Estate Jewelry - "delivery date updated" email (2026-12-13).
-- Safe to re-run. Run ALL of it in the Supabase SQL Editor.
--
-- What it adds (owner, 2026-12-13, mockup 1 approved: "1. Keep it. The rest
-- of the answers are ok. Go"):
--   After the one-time "expected delivery date" email, if the carrier moves the
--   date to a DIFFERENT day (earlier or later) while the package is still in
--   transit, the customer gets a "Your Delivery Date Has Changed" email with the
--   new date on top and the previous date struck through. At most TWO of these
--   per order; never after the out-for-delivery / delivered email; never twice
--   for the same date.
--
-- Order does not matter: until this runs, the site simply does not send the
-- new email (every other delivery email keeps working). After it runs, the
-- next tracking update (webhook or the sweep) can send it.
--
-- expected_emailed_date = the day the customer was LAST told ("YYYY-MM-DD",
-- text like est_delivery_date - no time-zone shift). The claim that guards the
-- email is a conditional update "where expected_emailed_date = <the day we
-- compared against>", so two sweeps racing on the same change can never both
-- send, and a date that comes back to a day already emailed is still a change.

-- Also (same day, the USPS Tracking-API fallback): est_delivery_source = who
-- first gave the order its day, 'easypost' or 'usps'. An order keeps that
-- source, so a switch between the two can never read as a carrier change.

alter table public.order_tracking
  add column if not exists expected_emailed_date text,                    -- the day last emailed, "2026-12-16"
  add column if not exists expected_update_count integer not null default 0, -- how many "date updated" emails went (cap 2)
  add column if not exists expected_update_email_at timestamptz,           -- when the last one went (claimed before sending)
  add column if not exists est_delivery_source text;                       -- 'easypost' | 'usps' — who first gave the day

comment on column public.order_tracking.est_delivery_source is
  'Who first gave this order its expected day: easypost (tracker) or usps (Tracking API fallback). Kept for the order''s life.';

-- Every day stored before this ran came from EasyPost.
update public.order_tracking
   set est_delivery_source = 'easypost'
 where est_delivery_date is not null
   and est_delivery_source is null;

comment on column public.order_tracking.expected_emailed_date is
  'The carrier day the customer was last emailed (expected-date or date-updated email), YYYY-MM-DD text. The date-updated claim matches on it.';
comment on column public.order_tracking.expected_update_count is
  'How many "delivery date updated" emails this order got (capped at 2 in code).';
comment on column public.order_tracking.expected_update_email_at is
  'When the last "delivery date updated" email went (claimed before sending, released on a failed send).';

-- Orders whose expected-date email went before this ran: the day they were
-- told is the day stored at the time, so a later change can be noticed.
update public.order_tracking
   set expected_emailed_date = est_delivery_date
 where expected_email_at is not null
   and expected_emailed_date is null
   and est_delivery_date is not null;

notify pgrst, 'reload schema';

-- Verify ---------------------------------------------------------------------
-- The editor shows the LAST result: one row, every value true.
select
  exists (select 1 from information_schema.columns
           where table_schema = 'public' and table_name = 'order_tracking' and column_name = 'expected_emailed_date')    as emailed_date_column,
  exists (select 1 from information_schema.columns
           where table_schema = 'public' and table_name = 'order_tracking' and column_name = 'expected_update_count')    as count_column,
  exists (select 1 from information_schema.columns
           where table_schema = 'public' and table_name = 'order_tracking' and column_name = 'expected_update_email_at') as update_email_column,
  exists (select 1 from information_schema.columns
           where table_schema = 'public' and table_name = 'order_tracking' and column_name = 'est_delivery_source')      as source_column,
  not exists (select 1 from public.order_tracking
               where expected_email_at is not null and est_delivery_date is not null and expected_emailed_date is null) as backfilled,
  not has_table_privilege('anon', 'public.order_tracking', 'select')                                                     as hidden_from_public,
  has_table_privilege('service_role', 'public.order_tracking', 'update')                                                 as server_can_write;
