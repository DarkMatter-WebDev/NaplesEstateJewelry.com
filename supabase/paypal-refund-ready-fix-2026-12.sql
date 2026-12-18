-- PayPal refund button readiness fix (2026-12-17).
--
-- Why: paypal-refund-ledger-2026-08-13.sql replaced apply_paypal_refund with a
-- 9-argument version (added p_cumulative_refunded) and DROPPED the 8-argument
-- one. paypal_refund_hardening_ready() still looked for the 8-argument
-- signature, so it has returned FALSE since 2026-08-13 and Admin → order →
-- "Refund in PayPal" refused every refund ("unavailable until
-- paypal-checkout-hardening-2026-07.sql is applied"). Refunds made on PayPal's
-- own site kept syncing through the webhook, which does not use this check.
--
-- This only changes the readiness check to look for the CURRENT signature.
-- Safe to run more than once. Nothing else changes.

create or replace function public.paypal_refund_hardening_ready()
returns boolean
language sql
security definer
set search_path = public
as $$
  select
    to_regclass('public.paypal_refunds') is not null
    and exists (
      select 1
        from information_schema.columns
       where table_schema = 'public'
         and table_name = 'orders'
         and column_name = 'refund_amount'
    )
    and to_regprocedure(
      'public.apply_paypal_refund(uuid,text,text,numeric,text,text,text,jsonb,numeric)'
    ) is not null
    and to_regprocedure('public.capture_paypal_order(uuid,text,jsonb)') is not null;
$$;

revoke execute on function public.paypal_refund_hardening_ready() from public, anon, authenticated;
grant execute on function public.paypal_refund_hardening_ready() to service_role;

notify pgrst, 'reload schema';

-- Expect: true
select public.paypal_refund_hardening_ready() as refund_button_ready;
