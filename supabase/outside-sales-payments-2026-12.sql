-- Naples Estate Jewelry - Admin > Reports > Refinery and dealers: how they paid (owner, 2026-12-31).
-- Safe to re-run, and safe to run before the site is pushed. Needs reports-year-end-2026-12.sql first.
-- Sales already saved are kept as they are; their payments start empty.

alter table public.outside_sales
  add column if not exists payments jsonb not null default '[]'::jsonb  -- [{ method, reference, amount }]
    check (jsonb_typeof(payments) = 'array');

notify pgrst, 'reload schema';

-- Should say 1:
select count(*) as new_columns
  from information_schema.columns
 where table_schema = 'public' and table_name = 'outside_sales' and column_name = 'payments';
