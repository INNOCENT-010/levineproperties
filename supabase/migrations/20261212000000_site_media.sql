-- Editable public hero images. Apply after the properties migration.
create table public.site_media (
  slot text primary key check (slot in ('home_hero', 'sell_hero')),
  url text not null,
  alt text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.site_media enable row level security;
grant select on public.site_media to anon, authenticated;
grant insert, update on public.site_media to authenticated;

create policy "Visitors read site images" on public.site_media
for select to anon, authenticated using (true);
create policy "Admins add site images" on public.site_media
for insert to authenticated with check (public.is_property_admin());
create policy "Admins update site images" on public.site_media
for update to authenticated using (public.is_property_admin())
with check (public.is_property_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-assets', 'site-assets', true, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

create policy "Admins upload site images" on storage.objects
for insert to authenticated with check (bucket_id = 'site-assets' and public.is_property_admin());
