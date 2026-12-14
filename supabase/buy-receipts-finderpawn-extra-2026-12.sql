-- Buy receipts: three more customer boxes from the sheriff's FinderPawn
-- Create Ticket form — Apt, Work phone, Marks/scars/tattoos (2026-12-13).
-- Run in the Supabase SQL editor AFTER buy-receipts-finderpawn-2026-12.sql and
-- BEFORE deploying this batch. ⛔ The app reads these columns on every receipt
-- page, in the Log and in the print station (they are in BUY_RECEIPT_COLUMNS),
-- so a deploy without them shows "could not be loaded" and the station prints
-- nothing until it is run. Safe to re-run.
--
-- Owner, mockup 1 ("Yes, build it"):
-- - seller_apt: prints on both copies as part of the address ("…, Apt 4B");
-- - seller_work_phone and seller_marks: kept internally, ⛔ never printed or
--   emailed (like seller_employer).
-- All three are optional on FinderPawn and never required here. Every existing
-- receipt keeps NULL in each and prints as before.

-- 1. The columns --------------------------------------------------------------
alter table public.buy_receipts
  add column if not exists seller_apt        text,
  add column if not exists seller_work_phone text,
  add column if not exists seller_marks      text;

alter table public.buy_receipts drop constraint if exists buy_receipts_finderpawn_extra_check;
alter table public.buy_receipts
  add constraint buy_receipts_finderpawn_extra_check check (
        (seller_apt is null or char_length(seller_apt) <= 20)
    and (seller_work_phone is null or char_length(seller_work_phone) <= 30)
    and (seller_marks is null or char_length(seller_marks) <= 120)
  );

comment on column public.buy_receipts.seller_apt is 'Apartment / suite / unit, printed with the street on both copies; FinderPawn "Apt".';
comment on column public.buy_receipts.seller_work_phone is 'Seller work phone for the FinderPawn ticket. Never printed or emailed.';
comment on column public.buy_receipts.seller_marks is 'Marks / scars / tattoos for the FinderPawn ticket. Never printed or emailed.';

-- 2. Guard: a VOID receipt keeps its seller details ---------------------------
-- The same FinderPawn guard as buy-receipts-finderpawn-2026-12.sql, now also
-- freezing the three new columns. Re-defined whole so the two files cannot
-- disagree; the trigger itself is unchanged.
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
    or new.seller_apt is distinct from old.seller_apt
    or new.seller_work_phone is distinct from old.seller_work_phone
    or new.seller_marks is distinct from old.seller_marks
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
-- 3 rows: seller_apt, seller_marks, seller_work_phone.
select column_name, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'buy_receipts'
  and column_name in ('seller_apt', 'seller_work_phone', 'seller_marks')
order by column_name;

-- One row each: the check and the trigger.
select conname from pg_constraint
where conrelid = 'public.buy_receipts'::regclass and conname = 'buy_receipts_finderpawn_extra_check';
select tgname from pg_trigger
where tgrelid = 'public.buy_receipts'::regclass and tgname = 'buy_receipts_finderpawn_guard';
