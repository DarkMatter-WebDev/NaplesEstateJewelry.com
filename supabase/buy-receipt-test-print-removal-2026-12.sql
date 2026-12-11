-- Naples Estate Jewelry - TEMPORARY "Print test (No. 1)" REMOVED (2026-12-11).
-- Run it in the Supabase SQL Editor AFTER the removal is pushed + deployed
-- (until then the live button could still insert a row with no order, and the
-- second statement would then fail). Safe to re-run.
--
-- Puts back the rule that buy-receipt-test-print-2026-12.sql relaxed on
-- 2026-12-02: every sale_print_requests row must belong to an order. The test
-- prints were the only rows without one; they are deleted first.

delete from public.sale_print_requests where order_id is null;

alter table public.sale_print_requests alter column order_id set not null;

-- Verify: one row, is_nullable = NO.
select column_name, is_nullable
from information_schema.columns
where table_schema = 'public' and table_name = 'sale_print_requests' and column_name = 'order_id';
