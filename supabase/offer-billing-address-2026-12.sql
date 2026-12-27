-- Naples Estate Jewelry - billing address on Make an Offer card holds (2026-12-27).
-- Safe to re-run. Run ALL of it in the Supabase SQL Editor.
--
-- Orders already have a billing_address column. An offer becomes an order only
-- when it is accepted, so the address waits on the offer until then.
--
-- Until this runs everything still works; an accepted offer's order just says
-- "Not recorded" under Billing address.

alter table public.product_offers add column if not exists billing_address jsonb;

comment on column public.product_offers.billing_address is
  'Card billing address sent to PayPal with the hold, plus its source. Copied to the order on accept.';

notify pgrst, 'reload schema';

-- Check: one row reading true.
select exists (
  select 1 from information_schema.columns
  where table_schema = 'public' and table_name = 'product_offers' and column_name = 'billing_address'
) as offer_billing_ready;
