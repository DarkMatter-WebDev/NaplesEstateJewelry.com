-- ============================================================
--  Turn homepage Slideshow 2 / Slideshow 3 on or off.
--  Run once in the Supabase SQL editor (safe to run again).
--
--  Both default to TRUE, so running this changes nothing on the homepage until
--  a "Show on homepage" box is unticked in Admin -> Settings -> Store Carousel
--  Hero and saved. Slideshow 1 is always shown and has no column.
--
--  The existing grants and policies on carousel_settings cover new columns.
-- ============================================================

alter table public.carousel_settings
  add column if not exists show_slideshow_alt boolean not null default true;
alter table public.carousel_settings
  add column if not exists show_slideshow_third boolean not null default true;

-- Reload the PostgREST schema cache so the new columns are visible.
notify pgrst, 'reload schema';
