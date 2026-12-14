import Link from 'next/link';
import { PropertyCard } from '@/components/property-card';
import { getProperties } from '@/lib/properties';
import { getHero } from '@/lib/site-media';
import { SiteMediaView } from '@/components/site-media-view';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const properties = await getProperties();
  const stays = properties.filter((property) => property.kind === 'stay').slice(0, 3);
  const homes = properties.filter((property) => property.kind === 'sale').slice(0, 2);
  const [hero, statementMedia] = await Promise.all([getHero('home_hero'), getHero('home_statement')]);
  return <main>
    <section className="home-hero"><SiteMediaView media={hero} className="hero-image" /><div className="hero-shade" /><div className="hero-content"><span className="eyebrow">LAGOS · SPACES WORTH DISCOVERING</span><h1>Find somewhere<br /><em>extraordinary.</em></h1><p>Thoughtfully selected stays and homes in Lagos.</p><div className="hero-actions"><Link href="/stays" className="button button-light">Explore stays </Link><Link href="/buy" className="hero-text-link">Discover homes </Link></div></div><div className="hero-bottom"><span>01 / 03</span><span>SCROLL TO EXPLORE </span></div></section>
    <section className="home-section"><div className="section-heading"><div><span className="eyebrow dark">01 / STAY A WHILE</span><h2>Places to stay.</h2></div><Link href="/stays">View all stays </Link></div><div className="property-grid">{stays.map((property) => <PropertyCard key={property.id} property={property} />)}</div>{!stays.length && <p className="empty-inline">New stays are coming soon.</p>}</section>
    <section className="statement"><SiteMediaView media={statementMedia} className="statement-media" /><div className="statement-shade" /><div className="statement-content"><span className="eyebrow">THE LEVINE EXPERIENCE</span><p>Space to pause.<br /><em>Space to belong.</em></p><Link href="/stays">Explore the collection</Link></div></section>
    <section className="home-section home-sales"><div className="section-heading"><div><span className="eyebrow dark">02 / THE COLLECTION</span><h2>Homes with a point of view.</h2></div><Link href="/buy">Explore all homes </Link></div><div className="property-grid two-columns">{homes.map((property) => <PropertyCard key={property.id} property={property} large />)}</div>{!homes.length && <p className="empty-inline">Our next collection is on its way.</p>}</section>
    <section className="sell-callout"><div><span className="eyebrow dark">03 / WORK WITH US</span><h2>Have a property<br />worth sharing?</h2><p>Let’s find the right audience for your space.</p><Link href="/sell" className="button button-dark">List with Levine </Link></div></section>
  </main>;
}
