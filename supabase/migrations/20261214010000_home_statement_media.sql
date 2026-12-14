-- Allow a dedicated image or video behind the homepage statement section.
alter table public.site_media drop constraint if exists site_media_slot_check;
alter table public.site_media add constraint site_media_slot_check
  check (slot in ('home_hero','home_statement','sell_hero','sell_editorial_left','sell_editorial_right','sell_feature'));
