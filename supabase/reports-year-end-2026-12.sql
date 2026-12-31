-- Naples Estate Jewelry - Admin > Reports: Year-end, Stock, Refinery and dealers (owner, 2026-12-31).
-- Safe to re-run. Run ALL of it in the Supabase SQL Editor, today if you can:
-- running it on December 31 saves this year's stock list at once.
-- How it works: project-docs/features/reports.md
--
-- 1. stock_lists: the pieces for sale at the end of each year, saved by itself
--    every December 31 at 11:30 PM (Naples). Later sales never change a saved list.
-- 2. year_end_numbers: the numbers you type on the Year-end tab.
-- 3. outside_sales: your refinery and dealer sales, with a private folder for their sheets.
-- Only READS products; no product or order is changed.

create table if not exists public.stock_lists (
  day       date primary key,
  pieces    jsonb not null,          -- [{ id, number, title, metal, quantity, cost }]
  saved_at  timestamptz not null default now()
);
alter table public.stock_lists enable row level security;
revoke all on public.stock_lists from anon, authenticated;
grant select on public.stock_lists to authenticated;
drop policy if exists "Admins read stock lists" on public.stock_lists;
create policy "Admins read stock lists"
  on public.stock_lists for select to authenticated
  using (public.is_admin_user(auth.uid()));

create table if not exists public.year_end_numbers (
  year      integer primary key check (year between 2000 and 2099),
  numbers   jsonb not null default '{}'::jsonb,
  saved_by  uuid references auth.users(id) on delete set null,
  saved_at  timestamptz not null default now()
);
alter table public.year_end_numbers enable row level security;
revoke all on public.year_end_numbers from anon, authenticated;
grant select, insert, update on public.year_end_numbers to authenticated;
drop policy if exists "Admins manage year end numbers" on public.year_end_numbers;
create policy "Admins manage year end numbers"
  on public.year_end_numbers for all to authenticated
  using (public.is_admin_user(auth.uid())) with check (public.is_admin_user(auth.uid()));

-- Does nothing on any day but December 31. On that day a later run replaces an
-- earlier one, so the list ends up as it was at the close of the day.
create or replace function public.save_year_end_stock_list()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_day date := (now() at time zone 'America/New_York')::date;
begin
  if to_char(v_day, 'MM-DD') <> '12-31' then return; end if;
  insert into public.stock_lists (day, pieces)
  select v_day, coalesce(jsonb_agg(jsonb_build_object(
           'id', p.id, 'number', p.inventory_number, 'title', p.title, 'metal', p.category,
           'quantity', coalesce(p.quantity, 1), 'cost', p.cost_basis) order by p.inventory_number), '[]'::jsonb)
    from public.products p
   where p.status in ('available', 'pending_payment')
  on conflict (day) do update set pieces = excluded.pieces, saved_at = now();
end;
$$;
revoke all on function public.save_year_end_stock_list() from public, anon, authenticated;

-- 04:30 UTC on January 1 is 11:30 PM on December 31 in Naples.
select cron.schedule('nej-year-end-stock-list', '30 4 1 1 *', $$select public.save_year_end_stock_list()$$);
select public.save_year_end_stock_list();

create table if not exists public.outside_sales (
  id          uuid primary key,
  sold_on     date not null,
  company     text not null check (char_length(company) between 1 and 80),
  amount      numeric(12,2) not null check (amount > 0),
  sheet_path  text,                  -- file in the private 'sale-sheets' folder
  saved_by    uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists outside_sales_sold_on on public.outside_sales (sold_on desc);
alter table public.outside_sales enable row level security;
revoke all on public.outside_sales from anon, authenticated;
grant select, insert, update, delete on public.outside_sales to authenticated;
drop policy if exists "Admins manage outside sales" on public.outside_sales;
create policy "Admins manage outside sales"
  on public.outside_sales for all to authenticated
  using (public.is_admin_user(auth.uid())) with check (public.is_admin_user(auth.uid()));

-- Private: a sheet opens only through a short-lived link made for an admin.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sale-sheets', 'sale-sheets', false, 10485760, array['image/webp', 'image/jpeg', 'application/pdf'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "Admins manage sale sheets" on storage.objects;
create policy "Admins manage sale sheets"
  on storage.objects for all to authenticated
  using (bucket_id = 'sale-sheets' and public.is_admin_user(auth.uid()))
  with check (bucket_id = 'sale-sheets' and public.is_admin_user(auth.uid()));

notify pgrst, 'reload schema';

-- One row: 1 job, this year's list if today is December 31, and true for the sheets folder:
select (select count(*) from cron.job where jobname = 'nej-year-end-stock-list') as yearly_job,
       (select max(day) from public.stock_lists) as newest_list,
       (select jsonb_array_length(pieces) from public.stock_lists order by day desc limit 1) as pieces_in_it,
       exists (select 1 from storage.buckets where id = 'sale-sheets' and public = false) as sheets_folder;
