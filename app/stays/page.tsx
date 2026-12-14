import type { Metadata } from 'next';
import { ListingGrid } from '@/components/listing-grid';
import { getProperties, usingDemoData } from '@/lib/properties';
import { getHero } from '@/lib/site-media';
import { SiteMediaView } from '@/components/site-media-view';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Short let apartments', description: 'Explore selected short let apartments in Lagos.' };

export default async function StaysPage() {
  const properties = await getProperties('stay');
  const banner = await getHero('stays_banner');
  return <main className="catalog-page"><section className="catalog-intro catalog-hero"><SiteMediaView media={banner} className="catalog-hero-media" /><div className="catalog-hero-shade" /><div className="catalog-hero-copy"><span className="eyebrow">SHORT LETS / LAGOS</span><h1>Discover your next <em>stay.</em></h1><p>Explore spaces made for the way you live.</p>{usingDemoData && <small className="demo-label">DEVELOPMENT PREVIEW · SAMPLE LISTINGS</small>}</div></section><ListingGrid properties={properties} kind="stay" /></main>;
}
