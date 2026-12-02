-- Naples Estate Jewelry - TEMPORARY "Print test (No. 1)" on the desktop printer (2026-12-02).
-- Safe to re-run. Run it in the Supabase SQL Editor. Until it runs, only the
-- temporary "Print test (No. 1)" button fails (it says this file needs running);
-- everything else - buy receipts, sale receipts, the Print Station - is unchanged.
--
-- Why (owner, 2026-12-02: "adjust so that the test prints on the desktop
-- printer through the print station like the regular receipts do"): the Print
-- Station only prints what it finds in Supabase. The test print must not save a
-- buy receipt (no row, no BUY number), so it goes in as ONE print request in
-- sale_print_requests with NO order - its paper carries the receipt
-- (next-app/src/lib/buy-receipt-test-print.ts). That table required an order,
-- so this lets order_id be empty. Real sale requests always still have one.

alter table public.sale_print_requests alter column order_id drop not null;

-- Verify: one row, is_nullable = YES.
select column_name, is_nullable
from information_schema.columns
where table_schema = 'public' and table_name = 'sale_print_requests' and column_name = 'order_id';

-- ---------------------------------------------------------------------------
-- WHEN THE TEMPORARY BUTTON IS REMOVED (not now), put the rule back:
--   delete from public.sale_print_requests where order_id is null;
--   alter table public.sale_print_requests alter column order_id set not null;
