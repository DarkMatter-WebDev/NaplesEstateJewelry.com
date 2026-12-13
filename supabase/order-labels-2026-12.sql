-- Naples Estate Jewelry - USPS labels bought from the order page (2026-12-13).
-- Safe to re-run. Run ALL of it in the Supabase SQL Editor.
--
-- What it is for (owner, 2026-12-13, mockup 1 approved: "yes, build it"):
--   Admin -> Orders -> a paid shipping order gets a "USPS label" block. The
--   address comes from the order, the package and signature are preset from
--   the shipping method the customer paid for, "Get USPS rates" asks EasyPost
--   for the live USPS prices on the owner's account, and "Buy label" buys it:
--   the order is marked Shipped with the carrier + tracking number filled in,
--   the package is registered for the delivery emails, and the label PDF opens
--   for printing. "Void this label" asks EasyPost/USPS for the refund and
--   un-ships the order.
--
-- Order does not matter: until this runs, the order page simply does not show
-- the block (Mark Shipped + a pasted number keep working exactly as before).
--
-- One row per label bought. A voided label keeps its row (status 'voided') so
-- the charge and the refund request stay on record; the order's live label is
-- the newest row with status 'bought'.

-- 1. The table -----------------------------------------------------------------
create table if not exists public.order_labels (
  id                    uuid primary key default gen_random_uuid(),
  order_id              uuid not null references public.orders(id) on delete cascade,
  status                text not null default 'bought',  -- 'bought' | 'voided'
  mode                  text,                             -- EasyPost key mode: 'test' | 'production'
  easypost_shipment_id  text not null,                    -- shp_...
  easypost_rate_id      text,                             -- rate_...
  carrier               text,                             -- "USPS"
  service               text,                             -- EasyPost service key: Express, Priority, GroundAdvantage
  service_label         text,                             -- what the order page shows: "Priority Mail Express"
  tracking_number       text,
  label_url             text,                             -- the label file EasyPost hosts (PDF)
  label_file_type       text,
  postage               numeric(10,2),                    -- the rate paid
  insurance_value       numeric(10,2),                    -- declared value insured with EasyPost (0 = none)
  insurance_fee         numeric(10,2),                    -- what the insurance cost
  signature             text,                             -- 'adult' | 'signature' | 'none'
  package_key           text,                             -- 'padded_envelope' | 'small_box' | 'own_box'
  predefined_package    text,                             -- EasyPost's name, null for an own box
  weight_oz             numeric(8,2),
  length_in             numeric(6,2),
  width_in              numeric(6,2),
  height_in             numeric(6,2),
  ship_date             date,
  to_address            jsonb,                            -- the address as sent to USPS (after verification)
  bought_at             timestamptz not null default now(),
  bought_by             uuid references auth.users(id) on delete set null,
  voided_at             timestamptz,
  refund_status         text,                             -- EasyPost: submitted | refunded | rejected
  refund_error          text,
  created_at            timestamptz not null default now()
);

create index if not exists order_labels_order_idx on public.order_labels (order_id, bought_at desc);

comment on table public.order_labels is
  'USPS labels bought from Admin -> Orders through EasyPost (2026-12-13). One row per label; a voided label keeps its row with status voided. Written only by the server (service role).';

-- 2. Access: the owner reads it on the order page; only the server writes ------
alter table public.order_labels enable row level security;

drop policy if exists "Admins read order labels" on public.order_labels;
create policy "Admins read order labels"
  on public.order_labels for select
  using (public.is_admin_user(auth.uid()));

revoke all on public.order_labels from anon;
revoke insert, update, delete on public.order_labels from authenticated;
grant select on public.order_labels to authenticated;
grant select, insert, update, delete on public.order_labels to service_role;

notify pgrst, 'reload schema';

-- Verify ---------------------------------------------------------------------
-- The editor shows the LAST result: one row, every value true.
select
  exists (select 1 from information_schema.tables
           where table_schema = 'public' and table_name = 'order_labels')          as table_exists,
  not has_table_privilege('anon', 'public.order_labels', 'select')                 as hidden_from_public,
  not has_table_privilege('authenticated', 'public.order_labels', 'insert')        as browser_cannot_write,
  has_table_privilege('service_role', 'public.order_labels', 'update')             as server_can_write,
  exists (select 1 from pg_policies
           where schemaname = 'public' and tablename = 'order_labels'
             and policyname = 'Admins read order labels')                          as admin_read_policy;
