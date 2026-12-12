'use server';

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { redirect } from 'next/navigation';
import { adminRequest, requireAdmin, supabaseConfig } from '@/lib/admin';

type MediaRow = { id: string; property_id: string; url: string; kind: string };
const allowedTypes: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

async function imageBytes(source: string): Promise<{ bytes: Uint8Array; type: string } | null> {
  if (source.startsWith('/')) {
    // Only packaged public images can be read from disk. Never resolve arbitrary paths.
    if (!/^\/(images|media)\/[a-zA-Z0-9_./-]+\.(png|jpe?g|webp)$/.test(source) || source.includes('..')) return null;
    const type = source.endsWith('.png') ? 'image/png' : source.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
    try { return { bytes: await readFile(join(process.cwd(), 'public', source.slice(1))), type }; }
    catch { return null; }
  }
  let url: URL;
  try { url = new URL(source); } catch { return null; }
  if (/^\/media\/sample-[1-9]\.jpg$/.test(url.pathname)) return imageBytes(url.pathname);
  // Import the illustrative Unsplash URLs only. Other external hosts must be reuploaded by an admin.
  if (url.protocol !== 'https:' || url.hostname !== 'images.unsplash.com') return null;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(12000), cache: 'no-store' });
    const type = response.headers.get('content-type')?.split(';')[0] || '';
    if (!response.ok || !allowedTypes[type] || Number(response.headers.get('content-length') || 0) > 8 * 1024 * 1024) return null;
    const bytes = new Uint8Array(await response.arrayBuffer());
    return bytes.length <= 8 * 1024 * 1024 ? { bytes, type } : null;
  } catch { return null; }
}

export async function importSiteImages() {
  const session = await requireAdmin();
  const { url: base } = supabaseConfig();
  let imported = 0;
  let skipped = 0;

  async function upload(source: string, bucket: string, folder: string) {
    const image = await imageBytes(source);
    if (!image) return null;
    const path = `${folder}/${crypto.randomUUID()}.${allowedTypes[image.type]}`;
    const response = await adminRequest(session, `/storage/v1/object/${bucket}/${path}`, {
      method: 'POST', headers: { 'Content-Type': image.type, 'x-upsert': 'false' },
      body: new Blob([new Uint8Array(image.bytes)], { type: image.type }),
    });
    return response.ok ? `${base}/storage/v1/object/public/${bucket}/${path}` : null;
  }

  // A repeated click is safe: once the database points to Storage, it will not upload that slot again.
  const heroRows = await adminRequest(session, '/rest/v1/site_media?select=slot,url');
  if (!heroRows.ok) redirect('/admin?import_error=setup');
  const existing = await heroRows.json() as Array<{ slot: string; url: string }>;
  for (const slot of ['home_hero', 'sell_hero'] as const) {
    if (existing.some((row) => row.slot === slot && row.url.includes('/storage/v1/object/public/site-assets/'))) continue;
    const stored = await upload(`/images/${slot === 'home_hero' ? 'home' : 'sell'}-hero.png`, 'site-assets', slot);
    if (!stored) { skipped++; continue; }
    const saved = await adminRequest(session, '/rest/v1/site_media?on_conflict=slot', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ slot, url: stored, alt: slot === 'home_hero' ? 'Levine Properties featured residence' : 'Levine Properties seller feature' }),
    });
    if (saved.ok) imported++; else skipped++;
  }

  // Process a small batch per request so this works on serverless deployments.
  const mediaResponse = await adminRequest(session, '/rest/v1/property_media?select=id,property_id,url,kind&kind=eq.image&limit=1000');
  if (!mediaResponse.ok) redirect('/admin?import_error=setup');
  const media = await mediaResponse.json() as MediaRow[];
  const pending = media.filter((row) => !row.url.includes('/storage/v1/object/public/property-media/'));
  for (const row of pending.slice(0, 6)) {
    const stored = await upload(row.url, 'property-media', row.property_id);
    if (!stored) { skipped++; continue; }
    const saved = await adminRequest(session, `/rest/v1/property_media?id=eq.${row.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: stored }),
    });
    if (saved.ok) imported++; else skipped++;
  }
  redirect(`/admin?imported=${imported}&remaining=${Math.max(0, pending.length - 6)}&skipped=${skipped}`);
}
