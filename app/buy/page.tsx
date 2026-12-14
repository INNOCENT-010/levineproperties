import type { Metadata } from 'next';
import { ListingGrid } from '@/components/listing-grid';
import { getProperties, usingDemoData } from '@/lib/properties';
import { getHero } from '@/lib/site-media';
import { SiteMediaView } from '@/components/site-media-view';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Homes for sale', description: 'Discover the Levine collection of homes for sale in Lagos.' };

export default async function BuyPage() {
  const properties = await getProperties('sale');
  const banner = await getHero('buy_banner');
  return <main className="catalog-page"><section className="catalog-intro catalog-hero"><SiteMediaView media={banner} className="catalog-hero-media" /><div className="catalog-hero-shade" /><div className="catalog-hero-copy"><span className="eyebrow">THE LEVINE COLLECTION</span><h1>A place to call <em>your own.</em></h1><p>Considered homes in the places you love.</p>{usingDemoData && <small className="demo-label">DEVELOPMENT PREVIEW · SAMPLE LISTINGS</small>}</div></section><ListingGrid properties={properties} kind="sale" /></main>;
}
