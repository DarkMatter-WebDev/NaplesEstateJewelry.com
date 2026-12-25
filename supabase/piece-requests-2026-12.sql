-- Naples Estate Jewelry - "Tell me when one like this comes in" on sold pieces
-- (2026-12-25). Safe to re-run. Run ALL of it in the Supabase SQL Editor.
--
-- Until it runs, the window on a sold piece says it could not save and gives
-- the phone number; the rest of the site is not affected.
--
-- Names, emails and phone numbers: only the server reads or writes these two
-- tables (service_role). No browser role can see them, not even an admin's.

create table if not exists public.piece_requests (
  id                      uuid primary key default gen_random_uuid(),
  email                   text not null check (char_length(email) between 3 and 320),
  full_name               text,
  phone                   text,
  locale                  text not null default 'en' check (locale in ('en', 'es')),
  scope                   text not null check (scope in ('close', 'any')),
  -- What they want (lib/piece-requests.ts). No type = any piece in this metal.
  want_metal              text not null,
  want_type               text,
  want_brand              text,
  want_link               text,
  want_key                text not null,
  -- The sold piece they asked from.
  source_product_id       text references public.products (id) on update cascade on delete set null,
  source_title            text not null,
  status                  text not null default 'waiting' check (status in ('waiting', 'stopped')),
  stop_token              uuid not null default gen_random_uuid() unique,
  asked_at                timestamptz not null default now(),
  stopped_at              timestamptz,
  created_at              timestamptz not null default now(),
  -- Asking again for the same thing updates the row.
  constraint piece_requests_one_per_want unique (email, want_key)
);

-- One row per person and new piece: emailed, or marked "Not a match".
-- The unique pair is what stops the same piece being emailed twice.
create table if not exists public.piece_request_answers (
  request_id   uuid not null references public.piece_requests (id) on delete cascade,
  product_id   text not null references public.products (id) on update cascade on delete cascade,
  answer       text not null check (answer in ('sending', 'emailed', 'not_match')),
  answered_at  timestamptz not null default now(),
  primary key (request_id, product_id)
);

create index if not exists piece_requests_waiting_idx on public.piece_requests (asked_at desc) where status = 'waiting';
create index if not exists piece_request_answers_product_idx on public.piece_request_answers (product_id);

alter table public.piece_requests enable row level security;
alter table public.piece_request_answers enable row level security;
revoke all on public.piece_requests, public.piece_request_answers from anon, authenticated;
grant select, insert, update, delete on public.piece_requests, public.piece_request_answers to service_role;

notify pgrst, 'reload schema';

-- Verify ---------------------------------------------------------------------
-- The editor shows the LAST result: one row, every value true.
select
  (select count(*) = 2 from information_schema.tables
    where table_schema = 'public' and table_name in ('piece_requests', 'piece_request_answers'))  as both_tables,
  (select bool_and(relrowsecurity) from pg_class
    where oid in ('public.piece_requests'::regclass, 'public.piece_request_answers'::regclass))   as rls_on,
  not has_table_privilege('anon', 'public.piece_requests', 'select')                              as hidden_from_public,
  not has_table_privilege('authenticated', 'public.piece_requests', 'select')                     as hidden_from_accounts,
  has_table_privilege('service_role', 'public.piece_requests', 'insert')                          as server_can_write;
