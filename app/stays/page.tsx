import type { Metadata } from 'next';
import { ListingGrid } from '@/components/listing-grid';
import { getProperties, usingDemoData } from '@/lib/properties';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Short let apartments', description: 'Explore selected short let apartments in Lagos.' };

export default async function StaysPage() {
  const properties = await getProperties('stay');
  return <main className="catalog-page"><div className="catalog-intro"><span className="eyebrow dark">SHORT LETS / LAGOS</span><h1>Discover your next <em>stay.</em></h1><p>Explore spaces made for the way you live.</p>{usingDemoData && <small className="demo-label">DEVELOPMENT PREVIEW · SAMPLE LISTINGS</small>}</div><ListingGrid properties={properties} kind="stay" /></main>;
}
