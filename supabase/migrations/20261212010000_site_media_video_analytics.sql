-- Four independent seller media positions and silent video previews.
alter table public.site_media drop constraint if exists site_media_slot_check;
alter table public.site_media add constraint site_media_slot_check
  check (slot in ('home_hero','sell_hero','sell_editorial_left','sell_editorial_right','sell_feature'));
alter table public.site_media add column if not exists kind text not null default 'image'
  check (kind in ('image','video'));
update storage.buckets set file_size_limit = 26214400,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','video/mp4']
where id = 'site-assets';

-- Counts represent page views and clicks to open WhatsApp, not confirmed bookings.
create table if not exists public.site_events (
  id bigint generated always as identity primary key,
  event_type text not null check (event_type in ('page_view','enquiry_click')),
  page_path text not null check (length(page_path) between 1 and 200),
  created_at timestamptz not null default now()
);
create index if not exists site_events_type_date_idx on public.site_events(event_type, created_at desc);
alter table public.site_events enable row level security;
grant insert on public.site_events to anon, authenticated;
grant select on public.site_events to authenticated;
create policy "Record site interactions" on public.site_events for insert to anon, authenticated
  with check (event_type in ('page_view','enquiry_click') and page_path like '/%');
create policy "Admins view site counts" on public.site_events for select to authenticated
  using (public.is_property_admin());
