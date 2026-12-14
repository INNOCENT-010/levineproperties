'use server';

import { redirect } from 'next/navigation';
import { adminRequest, isAdmin, readSession, requireAdmin, supabaseConfig, writeSession, type AdminSession } from '@/lib/admin';

const errorUrl = (message: string, id?: string) => `/admin/${id ? `properties/${id}` : 'new'}?error=${encodeURIComponent(message)}`;
const string = (data: FormData, name: string) => String(data.get(name) ?? '').trim();

export async function signIn(data: FormData) {
  const email = string(data, 'email');
  const password = string(data, 'password');
  if (!email || !password) redirect('/admin/login?error=credentials');
  const { url, key } = supabaseConfig();
  let response: Response;
  try {
    response = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }), cache: 'no-store',
    });
  } catch { redirect('/admin/login?error=network'); }
  if (!response.ok) redirect('/admin/login?error=credentials');
  const result = await response.json() as { access_token: string; refresh_token: string; expires_in: number };
  const session: AdminSession = {
    access_token: result.access_token, refresh_token: result.refresh_token,
    expires_at: Date.now() + result.expires_in * 1000,
  };
  if (!(await isAdmin(session))) redirect('/admin/login?error=access');
  await writeSession(session);
  redirect('/admin');
}

export async function signOut() {
  const session = await readSession();
  if (session) {
    try { await adminRequest(session, '/auth/v1/logout', { method: 'POST' }); } catch { /* local cookie still cleared */ }
  }
  await writeSession(null);
  redirect('/admin/login');
}

export async function saveHeroImage(data: FormData) {
  const session = await requireAdmin();
  const slot = string(data, 'slot');
  if (!['home_hero', 'home_statement', 'stays_banner', 'buy_banner', 'sell_hero', 'sell_editorial_left', 'sell_editorial_right', 'sell_feature'].includes(slot)) redirect('/admin?image_error=slot');
  const image = data.get('image');
  if (!(image instanceof File) || image.size === 0 ||
      !['image/jpeg', 'image/png', 'image/webp', 'video/mp4'].includes(image.type) ||
      image.size > (image.type === 'video/mp4' ? 25 : 8) * 1024 * 1024) redirect('/admin?image_error=file');

  const extension = image.type === 'image/jpeg' ? 'jpg' : image.type === 'image/png' ? 'png' : image.type === 'video/mp4' ? 'mp4' : 'webp';
  const path = `${slot}/${crypto.randomUUID()}.${extension}`;
  let upload: Response;
  try {
    upload = await adminRequest(session, `/storage/v1/object/site-assets/${path}`, {
      method: 'POST', headers: { 'Content-Type': image.type, 'x-upsert': 'false' }, body: image,
    });
  } catch { redirect('/admin?image_error=upload'); }
  if (!upload.ok) redirect('/admin?image_error=upload');

  const { url } = supabaseConfig();
  const publicUrl = `${url}/storage/v1/object/public/site-assets/${path}`;
  let saved: Response;
  try {
    saved = await adminRequest(session, '/rest/v1/site_media?on_conflict=slot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ slot, url: publicUrl, kind: image.type === 'video/mp4' ? 'video' : 'image',
        alt: slot === 'home_hero' ? 'Levine Properties featured residence' : 'Levine Properties seller feature',
        updated_at: new Date().toISOString() }),
    });
  } catch { redirect('/admin?image_error=save'); }
  if (!saved.ok) redirect('/admin?image_error=save');
  redirect(`/admin?image_saved=${slot}`);
}

export async function setPropertyVisibility(data: FormData) {
  const session = await requireAdmin();
  const id = string(data, 'id');
  const visibility = string(data, 'visibility');
  if (!/^[0-9a-f-]{36}$/i.test(id) || !['draft', 'published'].includes(visibility)) redirect('/admin?visibility_error=invalid');
  try {
    const response = await adminRequest(session, `/rest/v1/properties?id=eq.${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify({ publication_status: visibility }),
    });
    if (!response.ok || (await response.json() as Array<{ id: string }>).length !== 1) redirect('/admin?visibility_error=save');
  } catch { redirect('/admin?visibility_error=save'); }
  redirect('/admin?visibility_saved=1');
}

export async function saveProperty(data: FormData) {
  const session = await requireAdmin();
  const id = string(data, 'id');
  if (id && !/^[0-9a-f-]{36}$/i.test(id)) redirect('/admin');
  const kind = string(data, 'kind');
  const price = Number(string(data, 'price_ngn'));
  const title = string(data, 'title');
  const whatsapp = string(data, 'whatsapp_number').replace(/\D/g, '');
  const status = string(data, 'status');
  const publication = string(data, 'publication_status');
  const integer = (name: string) => Number(string(data, name) || 0);
  const bedrooms = integer('bedrooms'), bathrooms = integer('bathrooms'), max_guests = integer('max_guests');
  if (!['stay', 'sale'].includes(kind) || title.length < 2 || title.length > 120 ||
      !string(data, 'location') || !string(data, 'area') || !Number.isSafeInteger(price) || price <= 0 ||
      ![bedrooms, bathrooms, max_guests].every((n) => Number.isSafeInteger(n) && n >= 0) ||
      !['available', 'reserved', 'booked', 'sold'].includes(status) ||
      !['draft', 'published', 'archived'].includes(publication) ||
      (whatsapp && !/^\d{10,15}$/.test(whatsapp))) {
    redirect(errorUrl('Please complete all required fields with valid values.', id));
  }
  const payload = {
    kind, title, location: string(data, 'location'), area: string(data, 'area'),
    price_ngn: price, bedrooms, bathrooms, max_guests,
    description: string(data, 'description'),
    amenities: string(data, 'amenities').split(',').map((item) => item.trim()).filter(Boolean),
    status, publication_status: publication, featured: data.get('featured') === 'on',
    whatsapp_number: whatsapp || null,
  };
  let response: Response;
  try {
    response = await adminRequest(session, id ? `/rest/v1/properties?id=eq.${id}` : '/rest/v1/properties', {
      method: id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify(payload),
    });
  } catch { redirect(errorUrl('Could not reach Supabase. Try again.', id)); }
  if (!response.ok) {
    const message = await response.json().catch(() => ({})) as { code?: string };
    redirect(errorUrl(message.code === '23502' ? 'Apply the automatic LP reference migration in Supabase before adding a property.' : 'Could not save the property. Check the database setup and your admin access.', id));
  }
  const rows = await response.json() as Array<{ id: string }>;
  const propertyId = rows[0]?.id;
  if (!propertyId) redirect(errorUrl('The property was not returned after saving.', id));

  const removed = data.getAll('remove_media').map(String).filter((value) => /^[0-9a-f-]{36}$/i.test(value));
  if (removed.length && id) {
    const deleteResponse = await adminRequest(session, `/rest/v1/property_media?property_id=eq.${propertyId}&id=in.(${removed.join(',')})`, { method: 'DELETE' });
    if (!deleteResponse.ok) redirect(errorUrl('Property saved, but selected photos could not be removed.', propertyId));
  }

  const files = data.getAll('photos').filter((file): file is File => file instanceof File && file.size > 0);
  if (files.length > 4) redirect(errorUrl('Property saved. Please upload up to 4 files at once.', propertyId));
  const allowed = new Set(['image/jpeg', 'image/png', 'image/webp', 'video/mp4']);
  if (files.some((file) => !allowed.has(file.type) || file.size > 15 * 1024 * 1024))
    redirect(errorUrl('Property saved. Files must be JPG, PNG, WebP, or MP4, each under 15 MB.', propertyId));
  const { url } = supabaseConfig();
  for (const [index, file] of files.entries()) {
    const ext = file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'mp4';
    const path = `${propertyId}/${crypto.randomUUID()}.${ext}`;
    const upload = await adminRequest(session, `/storage/v1/object/property-media/${path}`, {
      method: 'POST', headers: { 'Content-Type': file.type, 'x-upsert': 'false' }, body: file,
    });
    if (!upload.ok) redirect(errorUrl('Property saved, but an upload failed. Retry that file.', propertyId));
    const media = await adminRequest(session, '/rest/v1/property_media', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ property_id: propertyId, kind: file.type === 'video/mp4' ? 'video' : 'image',
        url: `${url}/storage/v1/object/public/property-media/${path}`, alt: title, sort_order: Date.now() + index }),
    });
    if (!media.ok) redirect(errorUrl('Property saved, but a photo record failed. Please retry.', propertyId));
  }
  redirect(`/admin/properties/${propertyId}?saved=1`);
}
