-- Naples Estate Jewelry - ID photo and fingerprint kept when a buy receipt is
-- deleted (2026-12-25). Safe to re-run. Run ALL of it in the Supabase SQL Editor.
--
-- Until it runs everything else works: the ID box, the search tag and the
-- order page read the receipts themselves. Only "Keep the ID photo and
-- fingerprint on file" in the Delete window needs this table, and it says so.
--
-- One row per deleted receipt whose pictures were kept. The pictures are PATHS
-- in the existing PRIVATE bucket buy-receipt-ids (admin-only policies, created
-- by buy-receipts-2026-09.sql), under kept/<row id>/. Never a URL.
-- No service_role grant on purpose, like buy_receipts: this is ID data.

create table if not exists public.customer_id_files (
  id               uuid primary key,
  name             text not null check (char_length(name) between 1 and 200),
  first_name       text,
  last_name        text,
  phone            text,
  email            text,
  id_photo_path    text,
  thumbprint_path  text,
  -- The deleted receipt they came from, and its date.
  receipt_number   text not null,
  taken_at         timestamptz not null,
  kept_by_email    text,
  created_at       timestamptz not null default now(),
  constraint customer_id_files_has_picture check (id_photo_path is not null or thumbprint_path is not null)
);

comment on table public.customer_id_files is
  'ID photo / fingerprint kept from a DELETED buy receipt (2026-12-25), so the person can still be looked up. Admin only. Paths in the private bucket buy-receipt-ids, never URLs.';

alter table public.customer_id_files enable row level security;

drop policy if exists "Admins manage customer id files" on public.customer_id_files;
create policy "Admins manage customer id files"
  on public.customer_id_files for all
  using (public.is_admin_user(auth.uid()))
  with check (public.is_admin_user(auth.uid()));

revoke all on public.customer_id_files from anon;
revoke all on public.customer_id_files from service_role;
grant select, insert, update, delete on public.customer_id_files to authenticated;

notify pgrst, 'reload schema';

-- Verify ---------------------------------------------------------------------
-- The editor shows the LAST result: one row, every value true.
select
  exists (select 1 from information_schema.tables
           where table_schema = 'public' and table_name = 'customer_id_files')                   as table_exists,
  (select relrowsecurity from pg_class where oid = 'public.customer_id_files'::regclass)         as rls_on,
  exists (select 1 from pg_policies
           where schemaname = 'public' and tablename = 'customer_id_files')                      as admin_policy,
  not has_table_privilege('anon', 'public.customer_id_files', 'select')                          as hidden_from_public,
  has_table_privilege('authenticated', 'public.customer_id_files', 'insert')                     as admin_can_write,
  exists (select 1 from storage.buckets where id = 'buy-receipt-ids' and public = false)         as private_bucket_ready;
