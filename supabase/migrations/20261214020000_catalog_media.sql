-- Independent editable media for Stays and Buy page banners.
alter table public.site_media drop constraint if exists site_media_slot_check;
alter table public.site_media add constraint site_media_slot_check
  check (slot in ('home_hero','home_statement','stays_banner','buy_banner','sell_hero','sell_editorial_left','sell_editorial_right','sell_feature'));
