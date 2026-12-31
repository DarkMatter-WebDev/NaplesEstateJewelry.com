-- Naples Estate Jewelry - Admin > Reports, Taxes due (owner, 2026-12-31).
-- Safe to re-run. Run ALL of it in the Supabase SQL Editor.
-- How it works: project-docs/features/reports.md
--
-- 1. sales_tax_returns: "Mark as filed" - the date, amount, confirmation number
--    and a copy of the figures, one row per return.
-- 2. order_refunds: the DATE of every refund, written by itself whenever an
--    order's refund amount changes (PayPal or by hand).
-- 3. Copies the dates PayPal already gave us. No order is changed.

create table if not exists public.sales_tax_returns (
  period        text primary key check (period ~ '^20[0-9]{2}-(Q[1-4]|0[1-9]|1[0-2])$'),
  filed_on      date not null,
  amount_sent   numeric(12,2) not null check (amount_sent >= 0),
  confirmation  text,
  figures       jsonb not null,
  saved_by      uuid references auth.users(id) on delete set null,
  saved_at      timestamptz not null default now()
);
alter table public.sales_tax_returns enable row level security;
revoke all on public.sales_tax_returns from anon, authenticated;
grant select, insert, update, delete on public.sales_tax_returns to authenticated;
drop policy if exists "Admins manage sales tax returns" on public.sales_tax_returns;
create policy "Admins manage sales tax returns"
  on public.sales_tax_returns for all to authenticated
  using (public.is_admin_user(auth.uid())) with check (public.is_admin_user(auth.uid()));

create table if not exists public.order_refunds (
  id           bigint generated always as identity primary key,
  order_id     uuid not null references public.orders(id) on delete cascade,
  amount       numeric(12,2) not null,          -- below zero = a refund was corrected
  refunded_at  timestamptz not null default now()
);
create index if not exists order_refunds_order_idx on public.order_refunds (order_id);
alter table public.order_refunds enable row level security;
revoke all on public.order_refunds from anon, authenticated;
grant select on public.order_refunds to authenticated;
drop policy if exists "Admins read order refunds" on public.order_refunds;
create policy "Admins read order refunds"
  on public.order_refunds for select to authenticated
  using (public.is_admin_user(auth.uid()));

create or replace function public.log_order_refund()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_before numeric := case when old.payment_status = 'refunded' then coalesce(nullif(old.refund_amount, 0), old.total) else coalesce(old.refund_amount, 0) end;
  v_after  numeric := case when new.payment_status = 'refunded' then coalesce(nullif(new.refund_amount, 0), new.total) else coalesce(new.refund_amount, 0) end;
begin
  if v_after is distinct from v_before then
    insert into public.order_refunds (order_id, amount) values (new.id, v_after - v_before);
  end if;
  return new;
exception when others then
  -- A date that cannot be saved must never stop a refund.
  raise warning 'log_order_refund: %', sqlerrm;
  return new;
end;
$$;
revoke all on function public.log_order_refund() from public, anon, authenticated;

drop trigger if exists orders_log_refund on public.orders;
create trigger orders_log_refund
  after update of refund_amount, payment_status on public.orders
  for each row execute function public.log_order_refund();

insert into public.order_refunds (order_id, amount, refunded_at)
select r.order_id, r.amount, r.applied_at
  from public.paypal_refunds r
 where r.status = 'COMPLETED' and r.applied_at is not null
   and not exists (select 1 from public.order_refunds l where l.order_id = r.order_id);

notify pgrst, 'reload schema';

-- Should show both tables, and one row for each past PayPal refund:
select (select count(*) from public.sales_tax_returns) as returns_filed,
       (select count(*) from public.order_refunds) as refunds_with_a_date;
