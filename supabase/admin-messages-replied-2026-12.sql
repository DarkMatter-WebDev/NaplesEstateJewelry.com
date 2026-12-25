-- =====================================================================
--  "Replied" on Admin -> Messages (owner, 2026-12-25).
--  Run this ENTIRE script once in the Supabase SQL Editor.
--  Safe to run again.
--
--  Before it runs, Messages works as before, without the button.
--  To reverse: drop function public.mark_admin_notifications_replied(uuid[], boolean);
--              alter table public.admin_notifications drop column replied_at;
-- =====================================================================

alter table public.admin_notifications
  add column if not exists replied_at timestamptz;

-- Marking replied also marks the message read. Undo clears only the date.
create or replace function public.mark_admin_notifications_replied(p_ids uuid[], p_replied boolean)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare affected integer;
begin
  if not public.is_admin_user(auth.uid()) then
    raise exception 'Not authorized';
  end if;

  update public.admin_notifications
  set replied_at = case when p_replied then now() else null end,
      is_read = is_read or p_replied
  where id = any(p_ids);

  get diagnostics affected = row_count;
  return affected;
end;
$$;

revoke all on function public.mark_admin_notifications_replied(uuid[], boolean) from public, anon;
grant execute on function public.mark_admin_notifications_replied(uuid[], boolean) to authenticated;

notify pgrst, 'reload schema';

-- Verify ---------------------------------------------------------------------
-- The editor shows the LAST result: one row, every value true.
select
  exists (select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'admin_notifications' and column_name = 'replied_at')        as column_added,
  has_function_privilege('authenticated', 'public.mark_admin_notifications_replied(uuid[], boolean)', 'execute') as admin_can_mark,
  not has_function_privilege('anon', 'public.mark_admin_notifications_replied(uuid[], boolean)', 'execute')      as public_cannot;
