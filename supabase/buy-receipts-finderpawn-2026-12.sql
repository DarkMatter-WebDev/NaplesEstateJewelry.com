-- Buy receipts: the seller details the Collier County Sheriff's FinderPawn
-- ticket asks for, and a "Done in FinderPawn" mark (2026-12-04). Run in the
-- Supabase SQL editor AFTER buy-receipts-2026-09.sql and BEFORE deploying the
-- FinderPawn batch. ⛔ The app reads these columns on every receipt page, in the
-- Log and in the print station (they are in BUY_RECEIPT_COLUMNS), so a deploy
-- without them shows "could not be loaded" and the station prints nothing until
-- it is run. Safe to re-run.
--
-- What this adds (owner, mockup 2, "Yes, build it"):
-- - the seller's name in parts (last / first / middle). seller_name stays and
--   is still what prints: the app writes "First Middle Last" into it on save;
-- - the FULL ID number, where it was issued, and the seller's country;
-- - gender, race, height (inches), weight (pounds), hair, eyes, employer —
--   stored as the sheriff's own NCIC codes (M/F/U, W/B/H/I/A/U, BRO, HAZ …)
--   so FinderPawn gets exactly what its lists hold;
-- - finderpawn_entered_at / _by: the owner ticked "Done in FinderPawn".
--
-- ⛔ None of the new seller columns is ever printed or emailed. They are kept
-- internally, behind the same admin-only RLS policy as the rest of the row
-- (the full ID number included — the paper keeps printing only the last 4).
-- Every existing receipt keeps NULL in each new column and prints as before.

-- 1. The columns --------------------------------------------------------------
alter table public.buy_receipts
  add column if not exists seller_last_name     text,
  add column if not exists seller_first_name    text,
  add column if not exists seller_middle_name   text,
  add column if not exists seller_id_number     text,
  add column if not exists seller_id_issued_by  text,
  add column if not exists seller_country       text,
  add column if not exists seller_gender        text,
  add column if not exists seller_race          text,
  add column if not exists seller_height_in     smallint,
  add column if not exists seller_weight_lb     smallint,
  add column if not exists seller_hair          text,
  add column if not exists seller_eyes          text,
  add column if not exists seller_employer      text,
  add column if not exists finderpawn_entered_at timestamptz,
  add column if not exists finderpawn_entered_by text;

alter table public.buy_receipts drop constraint if exists buy_receipts_finderpawn_seller_check;
alter table public.buy_receipts
  add constraint buy_receipts_finderpawn_seller_check check (
        (seller_id_number is null or (char_length(seller_id_number) between 5 and 30 and seller_id_number ~ '^[A-Za-z0-9 -]+$'))
    and (seller_id_issued_by is null or seller_id_issued_by ~ '^[A-Z]{2}$')
    and (seller_country is null or seller_country ~ '^[A-Z]{2}$')
    and (seller_gender is null or seller_gender in ('M', 'F', 'U'))
    and (seller_race is null or seller_race in ('W', 'B', 'H', 'I', 'A', 'U'))
    and (seller_height_in is null or seller_height_in between 36 and 107)
    and (seller_weight_lb is null or seller_weight_lb between 1 and 500)
    and (seller_hair is null or seller_hair ~ '^[A-Z]{3}$')
    and (seller_eyes is null or seller_eyes ~ '^[A-Z]{3}$')
    and (seller_employer is null or char_length(seller_employer) <= 80)
  );

comment on column public.buy_receipts.seller_id_number is
  'The seller''s FULL ID number, for the sheriff''s FinderPawn ticket. Never printed or emailed (the paper prints seller_id_last4).';
comment on column public.buy_receipts.seller_height_in is 'Seller height in inches (FinderPawn code = feet*100 + inches).';
comment on column public.buy_receipts.finderpawn_entered_at is 'When the owner ticked "Done in FinderPawn" for this receipt.';

-- 2. Guard: a VOID receipt keeps its seller details ---------------------------
-- The main guard (guard_buy_receipt_update, buy-receipts-2026-09.sql) freezes a
-- void receipt column by column and does not know these. Its own small trigger,
-- as buy-receipts-thumbprint-2026-10.sql did, so re-running the main file can
-- never quietly drop the rule. The "Done in FinderPawn" mark is NOT frozen: a
-- receipt voided after it was entered may still be marked either way.
create or replace function public.guard_buy_receipt_finderpawn()
returns trigger
language plpgsql
as $$
begin
  if old.status = 'void' and (
       new.seller_last_name is distinct from old.seller_last_name
    or new.seller_first_name is distinct from old.seller_first_name
    or new.seller_middle_name is distinct from old.seller_middle_name
    or new.seller_id_number is distinct from old.seller_id_number
    or new.seller_id_issued_by is distinct from old.seller_id_issued_by
    or new.seller_country is distinct from old.seller_country
    or new.seller_gender is distinct from old.seller_gender
    or new.seller_race is distinct from old.seller_race
    or new.seller_height_in is distinct from old.seller_height_in
    or new.seller_weight_lb is distinct from old.seller_weight_lb
    or new.seller_hair is distinct from old.seller_hair
    or new.seller_eyes is distinct from old.seller_eyes
    or new.seller_employer is distinct from old.seller_employer
  ) then
    raise exception 'Void receipts cannot be edited — duplicate it instead';
  end if;
  return new;
end;
$$;

drop trigger if exists buy_receipts_finderpawn_guard on public.buy_receipts;
create trigger buy_receipts_finderpawn_guard
  before update on public.buy_receipts
  for each row execute function public.guard_buy_receipt_finderpawn();

-- 3. Verify -------------------------------------------------------------------
-- 15 rows: the new columns.
select column_name, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'buy_receipts'
  and (column_name like 'seller\_%' escape '\' or column_name like 'finderpawn\_%' escape '\')
  and column_name in ('seller_last_name', 'seller_first_name', 'seller_middle_name', 'seller_id_number', 'seller_id_issued_by',
                      'seller_country', 'seller_gender', 'seller_race', 'seller_height_in', 'seller_weight_lb', 'seller_hair',
                      'seller_eyes', 'seller_employer', 'finderpawn_entered_at', 'finderpawn_entered_by')
order by column_name;

-- One row each: the check and the trigger.
select conname from pg_constraint
where conrelid = 'public.buy_receipts'::regclass and conname = 'buy_receipts_finderpawn_seller_check';
select tgname from pg_trigger
where tgrelid = 'public.buy_receipts'::regclass and tgname = 'buy_receipts_finderpawn_guard';
