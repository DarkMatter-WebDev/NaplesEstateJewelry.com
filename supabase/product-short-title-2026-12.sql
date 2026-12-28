-- Naples Estate Jewelry - "Short title" on an item (2026-12-28).
-- Safe to re-run. Run ALL of it in the Supabase SQL Editor BEFORE pushing the
-- deploy. If the deploy goes first nothing breaks: the shop cards show the
-- automatic short title, and only a hand-typed one cannot be saved yet.
--
-- products.short_title / short_title_es = the small one-line title on a shop
-- card on phones and tablets. Empty = the site works one out from the full
-- title (src/lib/short-title.ts), so nothing needs filling in here.

alter table public.products
  add column if not exists short_title text,
  add column if not exists short_title_es text;

comment on column public.products.short_title is
  'Owner-typed short title for the shop card (English). Null = worked out from title.';
comment on column public.products.short_title_es is
  'Owner-typed short title for the shop card (Spanish). Null = worked out from title_es.';

-- The shop is read by visitors (anon) and signed-in buyers (authenticated)
-- through column grants, so new columns need their own.
grant select (short_title, short_title_es) on public.products to anon, authenticated;

-- PostgREST must see the new columns now, not on its next restart.
notify pgrst, 'reload schema';

-- Verify: one row, every value true.
select
  (select count(*) = 2 from information_schema.columns
    where table_schema = 'public' and table_name = 'products'
      and column_name in ('short_title', 'short_title_es'))                          as columns_added,
  has_column_privilege('anon', 'public.products', 'short_title', 'select')
    and has_column_privilege('anon', 'public.products', 'short_title_es', 'select') as shoppers_can_read,
  has_column_privilege('authenticated', 'public.products', 'short_title', 'update')
    and has_column_privilege('authenticated', 'public.products', 'short_title_es', 'update') as admin_can_save;
