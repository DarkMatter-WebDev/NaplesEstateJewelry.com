-- Naples Estate Jewelry - Remote sale: Wire transfer + "Customer sends label"
-- (owner, mockup 1 approved 2026-12-11). Safe to re-run. Run ALL of it in the
-- Supabase SQL Editor. Until it runs the site works exactly as before: the
-- Remote sale form refuses the "Wire transfer" tick and the "Customer sends
-- label" shipping chip with a message naming this file, and Admin → Settings →
-- Wire transfer details says so on Save. Nothing else changes.
--
-- What it adds:
--   1. remote_sale_invoices.pay_wire / wire_instructions - the invoice offers
--      a wire, and the bank lines printed on THAT invoice (prefilled from
--      Settings, editable per invoice).
--   2. orders.customer_sends_label - the customer emails a prepaid shipping
--      label; nothing is charged for shipping (In-store and Remote sale).
--   3. shop_settings.wire_instructions - the one place the bank details live
--      (jsonb: bankName, accountName, routingNumber, accountNumber,
--      bankAddress, note). Admin → Settings → Wire transfer details.
--
-- "Mark paid by wire" needs no column: it records the sale the way Zelle /
-- check already do (payment_method remote_wire, the date + memo in
-- payment_response.wire and in payment_reference).

-- 1. The invoice offers a wire + the bank lines printed on it --------------------
alter table public.remote_sale_invoices
  add column if not exists pay_wire boolean not null default false;
alter table public.remote_sale_invoices
  add column if not exists wire_instructions text;
alter table public.remote_sale_invoices
  drop constraint if exists remote_sale_invoices_wire_instructions_len;
alter table public.remote_sale_invoices
  add constraint remote_sale_invoices_wire_instructions_len
  check (wire_instructions is null or length(wire_instructions) <= 1200);

comment on column public.remote_sale_invoices.pay_wire is
  'Remote sale: the invoice offers payment by wire transfer (owner, 2026-12-11).';
comment on column public.remote_sale_invoices.wire_instructions is
  'The bank lines printed on this invoice ("Bank: ...", one per line), prefilled from shop_settings.wire_instructions and editable per invoice.';

-- 2. The customer emails a prepaid shipping label ------------------------------
alter table public.orders
  add column if not exists customer_sends_label boolean not null default false;

comment on column public.orders.customer_sends_label is
  'Instant Sale "Customer sends label" (2026-12-11): the customer emails a prepaid shipping label; nothing charged for shipping. The order page and the invoice say so.';

-- 3. The bank details, in one place ----------------------------------------------
alter table public.shop_settings
  add column if not exists wire_instructions jsonb;

comment on column public.shop_settings.wire_instructions is
  'Admin → Settings → Wire transfer details (2026-12-11): { bankName, accountName, routingNumber, accountNumber, bankAddress?, note? }. Printed on Remote sale invoices that offer a wire. null = nothing saved yet.';

notify pgrst, 'reload schema';

-- Check: three rows, every column present.
select table_name, column_name, data_type
from information_schema.columns
where (table_name = 'remote_sale_invoices' and column_name in ('pay_wire', 'wire_instructions'))
   or (table_name = 'orders' and column_name = 'customer_sends_label')
   or (table_name = 'shop_settings' and column_name = 'wire_instructions')
order by table_name, column_name;
