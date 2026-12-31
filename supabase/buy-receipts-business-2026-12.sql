-- Buy receipts: buying from a business (2026-12-31).
-- Run in the Supabase SQL editor BEFORE deploying this batch. ⛔ The app reads
-- these columns on every receipt page, in the Log and in the print station
-- (they are in BUY_RECEIPT_COLUMNS), and the thank-you emails read the contact's
-- name, so a deploy without them shows "could not be loaded" and the station
-- prints nothing until it is run. Safe to re-run.
--
-- Owner, mockup 2 ("Build it"): a Business box on the buy receipt opens a short
-- form. For a business, seller_name holds the BUSINESS name (the paper, the Log
-- and the search read it) and seller_first_name / seller_last_name hold the
-- person who came in. Every existing receipt keeps NULL in each: a person.

-- 1. The columns --------------------------------------------------------------
alter table public.buy_receipts
  add column if not exists seller_business_kind   text,
  add column if not exists seller_business_name   text,
  add column if not exists seller_business_number text;

alter table public.buy_receipts drop constraint if exists buy_receipts_business_check;
alter table public.buy_receipts
  add constraint buy_receipts_business_check check (
        (seller_business_kind is null
          or seller_business_kind in ('dealer', 'auction', 'charity', 'estate', 'other'))
    and ((seller_business_kind is null) = (seller_business_name is null))
    and (seller_business_name is null or char_length(seller_business_name) between 1 and 120)
    and (seller_business_number is null or char_length(seller_business_number) <= 40)
  );

comment on column public.buy_receipts.seller_business_kind is 'NULL = bought from a person. dealer / auction / charity / estate = no sheriff ticket; other = still on the ticket list.';
comment on column public.buy_receipts.seller_business_name is 'The business bought from (also in seller_name).';
comment on column public.buy_receipts.seller_business_number is 'Dealer or resale certificate number. Shop copy only, never emailed.';

-- 2. Guard: a VOID receipt keeps its business details -------------------------
create or replace function public.guard_buy_receipt_business()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status = 'void' and (
       new.seller_business_kind is distinct from old.seller_business_kind
    or new.seller_business_name is distinct from old.seller_business_name
    or new.seller_business_number is distinct from old.seller_business_number
  ) then
    raise exception 'Void receipts cannot be edited — duplicate it instead';
  end if;
  return new;
end;
$$;

drop trigger if exists buy_receipts_business_guard on public.buy_receipts;
create trigger buy_receipts_business_guard
  before update on public.buy_receipts
  for each row execute function public.guard_buy_receipt_business();

-- 3. The thank-you emails greet the person, not the business ------------------
-- The email job reads only the columns granted to it. These three are names.
grant select (seller_business_name, seller_first_name, seller_last_name) on public.buy_receipts to service_role;

notify pgrst, 'reload schema';

-- 4. Verify: one row, every value true ----------------------------------------
select
  (select count(*) = 3 from information_schema.columns
    where table_schema = 'public' and table_name = 'buy_receipts'
      and column_name in ('seller_business_kind', 'seller_business_name', 'seller_business_number')) as columns_added,
  exists (select 1 from pg_constraint
    where conrelid = 'public.buy_receipts'::regclass and conname = 'buy_receipts_business_check') as check_added,
  exists (select 1 from pg_trigger
    where tgrelid = 'public.buy_receipts'::regclass and tgname = 'buy_receipts_business_guard') as guard_added,
  has_column_privilege('service_role', 'public.buy_receipts', 'seller_business_name', 'select') as emails_can_read;
