import type { Metadata } from 'next';
import { ListingGrid } from '@/components/listing-grid';
import { getProperties, usingDemoData } from '@/lib/properties';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Homes for sale', description: 'Discover the Levine collection of homes for sale in Lagos.' };

export default async function BuyPage() {
  const properties = await getProperties('sale');
  return <main className="catalog-page"><div className="catalog-intro"><span className="eyebrow dark">THE LEVINE COLLECTION</span><h1>A place to call <em>your own.</em></h1><p>Considered homes in the places you love.</p>{usingDemoData && <small className="demo-label">DEVELOPMENT PREVIEW · SAMPLE LISTINGS</small>}</div><ListingGrid properties={properties} kind="sale" /></main>;
}
