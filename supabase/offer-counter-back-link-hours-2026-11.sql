-- Naples Estate Jewelry - buyers counter back + Buy-link deadlines in whole hours (2026-11-29).
-- Safe to re-run. Run ALL of it in the Supabase SQL Editor BEFORE the push.
-- (The site keeps working if the push goes first: counters, Buy links and remote
-- sales still send - only the buyer's "Make a counter-offer" box stays hidden and
-- Remote Sale keeps its old 3 / 7 / 14-day resend period until this runs.)
--
-- What it adds (owner, 2026-11-29, mockup 1):
--   * product_offers.parent_offer_id - a buyer's counter-back points at the offer
--     whose counter it answered, so Admin -> Offers can show the back-and-forth
--     ("Mary $1,200 -> You $1,450 -> Mary $1,325").
--   * product_offers.round - 1 for a first offer, 2.. for each counter-back
--     (at most 3 counter-backs: round 4).
--   * status 'counter_answered' - the owner's counter the buyer answered with a
--     counter-back; its Buy-now link stops working.
--   * remote_sale_invoices.link_hours - the Pay online link's length in whole
--     hours (1-720). link_days stays as it was for older rows.

-- 1. The back-and-forth ------------------------------------------------------
alter table public.product_offers
  add column if not exists parent_offer_id uuid references public.product_offers(id) on delete set null;
alter table public.product_offers
  add column if not exists round smallint not null default 1;
alter table public.product_offers drop constraint if exists product_offers_round_check;
alter table public.product_offers
  add constraint product_offers_round_check check (round between 1 and 10);
create index if not exists product_offers_parent_idx on public.product_offers (parent_offer_id) where parent_offer_id is not null;

comment on column public.product_offers.parent_offer_id is
  'A buyer counter-back: the offer whose counter-offer it answered (Admin -> Offers shows the back-and-forth).';
comment on column public.product_offers.round is
  '1 = the buyer''s first offer; 2, 3, 4 = their counter-backs (the site allows 3).';

-- 2. The new status ----------------------------------------------------------
alter table public.product_offers drop constraint if exists product_offers_status_check;
alter table public.product_offers
  add constraint product_offers_status_check
  check (status in ('pending', 'open', 'accepted', 'declined', 'expired', 'countered',
                    'counter_bought', 'counter_expired', 'counter_answered', 'item_sold', 'failed', 'abandoned'));

-- 3. Remote Sale: the link's length in hours ---------------------------------
alter table public.remote_sale_invoices
  add column if not exists link_hours smallint;
alter table public.remote_sale_invoices drop constraint if exists remote_sale_invoices_link_hours_check;
alter table public.remote_sale_invoices
  add constraint remote_sale_invoices_link_hours_check check (link_hours is null or link_hours between 1 and 720);
comment on column public.remote_sale_invoices.link_hours is
  'How long the Pay online link works, in whole hours (1-720); Resend email starts that many hours again. Null on invoices made before 2026-11-29 (link_days applies).';

notify pgrst, 'reload schema';

-- 4. Verify ------------------------------------------------------------------
-- The editor shows the LAST result: one row, every value true.
select
  exists (select 1 from information_schema.columns
           where table_schema = 'public' and table_name = 'product_offers' and column_name = 'parent_offer_id') as offers_parent,
  exists (select 1 from information_schema.columns
           where table_schema = 'public' and table_name = 'product_offers' and column_name = 'round')           as offers_round,
  exists (select 1 from pg_constraint
           where conname = 'product_offers_status_check'
             and pg_get_constraintdef(oid) like '%counter_answered%')                                          as status_allows_counter_answered,
  exists (select 1 from information_schema.columns
           where table_schema = 'public' and table_name = 'remote_sale_invoices' and column_name = 'link_hours') as remote_link_hours,
  not has_table_privilege('anon', 'public.product_offers', 'select')                                           as offers_still_private;
