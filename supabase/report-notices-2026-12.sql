-- Naples Estate Jewelry - Admin > Reports, notifications you can clear (owner, 2026-12-31).
-- Safe to re-run. Run ALL of it in the Supabase SQL Editor, before the push.
-- How it works: project-docs/features/reports.md
--
-- One row per cleared notification. "Put back" deletes the row. No order or
-- figure is changed. The key holds the order's amounts, so a notification comes
-- back by itself when they change.

create table if not exists public.report_notices_cleared (
  key         text primary key check (char_length(key) between 3 and 400),
  cleared_at  timestamptz not null default now(),
  cleared_by  uuid references auth.users(id) on delete set null
);
alter table public.report_notices_cleared enable row level security;
revoke all on public.report_notices_cleared from anon, authenticated;
grant select, insert, update, delete on public.report_notices_cleared to authenticated;
drop policy if exists "Admins manage cleared report notices" on public.report_notices_cleared;
create policy "Admins manage cleared report notices"
  on public.report_notices_cleared for all to authenticated
  using (public.is_admin_user(auth.uid())) with check (public.is_admin_user(auth.uid()));

notify pgrst, 'reload schema';

-- Should answer 0 the first time:
select count(*) as notifications_cleared from public.report_notices_cleared;
