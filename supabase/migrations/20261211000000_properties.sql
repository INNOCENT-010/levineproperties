-- Levine Properties public inventory. Run with Supabase CLI migrations or SQL Editor.
create extension if not exists pgcrypto;

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

create or replace function public.is_property_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$ select exists(select 1 from public.admin_users where user_id = (select auth.uid())) $$;
grant execute on function public.is_property_admin() to anon, authenticated;

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  kind text not null check (kind in ('stay','sale')),
  title text not null check (length(trim(title)) between 2 and 120),
  location text not null,
  area text not null,
  price_ngn bigint not null check (price_ngn > 0),
  bedrooms integer not null default 0 check (bedrooms >= 0),
  bathrooms integer not null default 0 check (bathrooms >= 0),
  max_guests integer not null default 0 check (max_guests >= 0),
  description text not null default '',
  amenities text[] not null default '{}',
  status text not null default 'available' check (status in ('available','reserved','booked','sold')),
  publication_status text not null default 'draft' check (publication_status in ('draft','published','archived')),
  featured boolean not null default false,
  whatsapp_number text check (whatsapp_number is null or whatsapp_number ~ '^[0-9]{10,15}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.property_media (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  kind text not null check (kind in ('image','video')),
  url text not null,
  alt text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index properties_public_list_idx on public.properties(kind, publication_status, featured desc, created_at desc);
create index property_media_order_idx on public.property_media(property_id, sort_order);

create or replace function public.touch_property_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;
create trigger properties_updated_at before update on public.properties
for each row execute function public.touch_property_updated_at();

alter table public.properties enable row level security;
alter table public.property_media enable row level security;
revoke all on public.properties, public.property_media from anon, authenticated;
grant select on public.properties, public.property_media to anon, authenticated;
grant insert, update, delete on public.properties, public.property_media to authenticated;

create policy "Visitors read published properties" on public.properties
for select to anon, authenticated using (publication_status = 'published');
create policy "Admins read all properties" on public.properties
for select to authenticated using (public.is_property_admin());
create policy "Admins insert properties" on public.properties
for insert to authenticated with check (public.is_property_admin());
create policy "Admins update properties" on public.properties
for update to authenticated using (public.is_property_admin()) with check (public.is_property_admin());
create policy "Admins delete properties" on public.properties
for delete to authenticated using (public.is_property_admin());

create policy "Visitors read published property media" on public.property_media
for select to anon, authenticated using (
  exists(select 1 from public.properties p where p.id = property_id and p.publication_status = 'published')
);
create policy "Admins read all property media" on public.property_media
for select to authenticated using (public.is_property_admin());
create policy "Admins insert property media" on public.property_media
for insert to authenticated with check (public.is_property_admin());
create policy "Admins update property media" on public.property_media
for update to authenticated using (public.is_property_admin()) with check (public.is_property_admin());
create policy "Admins delete property media" on public.property_media
for delete to authenticated using (public.is_property_admin());

-- Public listing photos require public URLs for stable social previews.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('property-media', 'property-media', true, 15728640, array['image/jpeg','image/png','image/webp','video/mp4'])
on conflict (id) do nothing;

create policy "Admins upload property media" on storage.objects
for insert to authenticated with check (bucket_id = 'property-media' and public.is_property_admin());
create policy "Admins update property media files" on storage.objects
for update to authenticated using (bucket_id = 'property-media' and public.is_property_admin())
with check (bucket_id = 'property-media' and public.is_property_admin());
create policy "Admins delete property media files" on storage.objects
for delete to authenticated using (bucket_id = 'property-media' and public.is_property_admin());
