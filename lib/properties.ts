import { demoProperties } from '@/lib/demo-data';
import type { Property, PropertyKind, PropertyMedia } from '@/lib/types';

type PropertyRow = {
  id: string; reference: string; kind: PropertyKind; title: string; location: string;
  area: string; price_ngn: number; bedrooms: number; bathrooms: number;
  max_guests: number; description: string; amenities: string[];
  status: Property['status']; featured: boolean; whatsapp_number: string | null;
  property_media: Array<{ id: string; url: string; kind: PropertyMedia['kind']; sort_order: number; alt: string | null }>;
};

const fields = 'id,reference,kind,title,location,area,price_ngn,bedrooms,bathrooms,max_guests,description,amenities,status,featured,whatsapp_number,property_media(id,url,kind,sort_order,alt)';
const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const hasSupabase = Boolean(baseUrl && publishableKey);
export const usingDemoData = !hasSupabase && process.env.NODE_ENV !== 'production';

function mapRow(row: PropertyRow): Property {
  return {
    id: row.id, reference: row.reference, kind: row.kind, title: row.title,
    location: row.location, area: row.area, priceNgn: Number(row.price_ngn),
    bedrooms: row.bedrooms, bathrooms: row.bathrooms, maxGuests: row.max_guests,
    description: row.description, amenities: row.amenities ?? [], status: row.status,
    featured: row.featured, whatsappNumber: row.whatsapp_number,
    media: (row.property_media ?? []).map((media) => ({
      id: media.id, url: media.url, kind: media.kind, sortOrder: media.sort_order, alt: media.alt,
    })).sort((a, b) => a.sortOrder - b.sortOrder),
  };
}

async function queryProperties(filters: { kind?: PropertyKind; id?: string }): Promise<Property[]> {
  if (!hasSupabase) throw new Error('Supabase is not configured. Set the project URL and publishable key.');
  const url = new URL('/rest/v1/properties', baseUrl!);
  url.searchParams.set('select', fields);
  url.searchParams.set('publication_status', 'eq.published');
  if (filters.kind) url.searchParams.set('kind', `eq.${filters.kind}`);
  if (filters.id) url.searchParams.set('id', `eq.${filters.id}`);
  url.searchParams.set('order', 'featured.desc,created_at.desc');
  const response = await fetch(url, { headers: { apikey: publishableKey!, Accept: 'application/json' }, cache: 'no-store' });
  if (!response.ok) throw new Error(`Unable to load properties (HTTP ${response.status}).`);
  return ((await response.json()) as PropertyRow[]).map(mapRow);
}

export async function getProperties(kind?: PropertyKind): Promise<Property[]> {
  if (usingDemoData) return demoProperties.filter((property) => !kind || property.kind === kind);
  return queryProperties({ kind });
}

export async function getProperty(id: string, kind: PropertyKind): Promise<Property | null> {
  if (usingDemoData) return demoProperties.find((property) => property.id === id && property.kind === kind) ?? null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  return (await queryProperties({ id, kind }))[0] ?? null;
}
