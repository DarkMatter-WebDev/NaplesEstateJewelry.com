-- Naples Estate Jewelry - bank check and device on Make an Offer (2026-12-27).
-- Safe to re-run. Run ALL of it in the Supabase SQL Editor.
--
-- Orders already have both columns. An offer becomes an order only when it is
-- accepted, so its card check and device wait on the offer until then.
--
-- Until this runs everything still works; Admin -> Offers just shows no
-- "Bank verified" box.

alter table public.product_offers add column if not exists payment_checks jsonb;
alter table public.product_offers add column if not exists checkout_context jsonb;

comment on column public.product_offers.payment_checks is
  'What PayPal reported about the card when the hold was made (3-D Secure, AVS, CVV, last 4). Never a full card number or security code.';
comment on column public.product_offers.checkout_context is
  'IP, approximate place and device the offer was paid on. Copied to the order on accept.';

notify pgrst, 'reload schema';

-- Check: one row reading true.
select count(*) = 2 as offer_bank_check_ready
  from information_schema.columns
 where table_schema = 'public' and table_name = 'product_offers'
   and column_name in ('payment_checks', 'checkout_context');
