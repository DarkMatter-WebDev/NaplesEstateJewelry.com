-- Naples Estate Jewelry - Buy receipts: correct a past date (owner, 2026-12-31).
-- Safe to re-run, and safe to run before or after the site is pushed. Changes no receipt.
--
-- A receipt from before this system can be typed in with its own date. That date
-- is saved as exactly 12:00 noon in Naples (the day is known, the time is not).
-- This lets such a date, or a draft's, be corrected later. A receipt saved with
-- the real clock still keeps its date for good, and so does a void one. The rest
-- of this function is word for word the one in buy-receipts-2026-09.sql.
create or replace function public.guard_buy_receipt_update()
returns trigger
language plpgsql
as $$
begin
  if new.seq is distinct from old.seq
     or (new.created_at is distinct from old.created_at
         and not (new.created_at <= now()
                  and (old.status = 'draft'
                       or (old.status = 'recorded' and (old.created_at at time zone 'America/New_York')::time = time '12:00:00'))))
     or new.created_by is distinct from old.created_by then
    raise exception 'A buy receipt''s number and creation details cannot be changed';
  end if;

  if old.status = 'void' then
    if new.status is distinct from old.status
       or new.seller_name is distinct from old.seller_name
       or new.seller_phone is distinct from old.seller_phone
       or new.seller_email is distinct from old.seller_email
       or new.seller_street is distinct from old.seller_street
       or new.seller_city is distinct from old.seller_city
       or new.seller_state is distinct from old.seller_state
       or new.seller_zip is distinct from old.seller_zip
       or new.seller_id_type is distinct from old.seller_id_type
       or new.seller_id_last4 is distinct from old.seller_id_last4
       or new.seller_dob is distinct from old.seller_dob
       or new.seller_id_photo_path is distinct from old.seller_id_photo_path
       or new.items is distinct from old.items
       or new.total is distinct from old.total
       or new.payments is distinct from old.payments
       or new.notes is distinct from old.notes then
      raise exception 'Void receipts cannot be edited — duplicate it instead';
    end if;
  elsif new.status = 'void' and coalesce(btrim(new.void_reason), '') = '' then
    raise exception 'A void needs a reason';
  end if;

  return new;
end;
$$;

-- Should say true:
select pg_get_functiondef('public.guard_buy_receipt_update()'::regprocedure) like '%12:00:00%' as ready;
