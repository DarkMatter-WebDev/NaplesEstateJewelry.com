-- Naples Estate Jewelry - closures & special hours (2026-12-31 (17)).
-- Run ALL of it in the Supabase SQL Editor BEFORE pushing the site. Safe to
-- re-run. Until it runs the site works as before and the new box in Admin >
-- Settings asks for this file.
--
-- It makes:
--   1. store_closures: the list. NOT part of shop_settings, which anyone can
--      read: this table holds private notes and dates customers should not see
--      yet, so only the server reads it.
--   2. store_closures_state: what the site last showed, for the hourly check.
--   3. The hourly check that makes a notice appear and change on the right day.
--   4. The first entry: Friday, January 1, 2027, New Year's Day, closed. Added
--      only while the list is empty and that day is not over.

-- 1. The list ------------------------------------------------------------------
create table if not exists public.store_closures (
  id uuid primary key default gen_random_uuid(),
  start_date date not null,
  end_date date not null,
  kind text not null default 'closed' check (kind in ('closed', 'custom')),
  opens text check (opens ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  closes text check (closes ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  label_en text check (char_length(label_en) <= 40),
  label_es text check (char_length(label_es) <= 40),
  private_note text check (char_length(private_note) <= 300),
  notice_days integer not null default 7 check (notice_days between 0 and 90),
  shipping_paused boolean not null default false,
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint store_closures_dates check (end_date >= start_date),
  constraint store_closures_times check (kind = 'closed' or (opens is not null and closes is not null and closes > opens))
);
create index if not exists store_closures_end_date_idx on public.store_closures (end_date);

-- 2. What the site last showed ---------------------------------------------------
create table if not exists public.store_closures_state (
  id boolean primary key default true check (id),
  published text not null,
  published_at timestamptz not null default now()
);

alter table public.store_closures enable row level security;
alter table public.store_closures_state enable row level security;
revoke all on public.store_closures, public.store_closures_state from anon, authenticated;
grant select, insert, update, delete on public.store_closures, public.store_closures_state to service_role;

-- 3. The hourly check, five minutes past -----------------------------------------
-- Uses the TEXT_ALERTS_CRON_SECRET already in Vault; no new secret. Until the
-- site is deployed the address answers 404 and nothing happens.
select cron.schedule(
  'nej-store-closures',
  '5 * * * *',
  $$
  select net.http_post(
    url := 'https://naplesestatejewelry.com/api/admin/store-closures/refresh',
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'TEXT_ALERTS_CRON_SECRET')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $$
);

-- 4. The first entry -------------------------------------------------------------
insert into public.store_closures (start_date, end_date, kind, label_en, label_es)
select date '2027-01-01', date '2027-01-01', 'closed', 'New Year''s Day', 'Año Nuevo'
where not exists (select 1 from public.store_closures)
  and (now() at time zone 'America/New_York')::date <= date '2027-01-01';

notify pgrst, 'reload schema';

-- 5. Verify: one row, every value true --------------------------------------------
select
  to_regclass('public.store_closures') is not null as closures_table,
  not has_table_privilege('anon', 'public.store_closures', 'select') as private_from_visitors,
  not has_table_privilege('authenticated', 'public.store_closures', 'select') as private_from_customers,
  exists (select 1 from cron.job where jobname = 'nej-store-closures') as hourly_check,
  exists (select 1 from public.store_closures where start_date = date '2027-01-01') as new_years_day_added;
