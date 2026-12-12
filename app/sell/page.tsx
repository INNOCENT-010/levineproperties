import type { Metadata } from 'next';
import Link from 'next/link';
import { SellForm } from '@/components/sell-form';
import { getHero } from '@/lib/site-media';
import { SiteMediaView } from '@/components/site-media-view';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'List your property',
  description: 'Partner with Levine Properties to sell or list your Lagos property.',
};

export default async function SellPage() {
  const [hero, left, right, feature] = await Promise.all([getHero('sell_hero'), getHero('sell_editorial_left'), getHero('sell_editorial_right'), getHero('sell_feature')]);
  return <main className="sell-page">
    <div className="sell-hero-wrap">
      <section className="sell-hero" aria-labelledby="sell-title">
        <SiteMediaView media={hero} className="sell-hero-image" />
        <div className="sell-hero-overlay" />
        <div className="sell-hero-copy">
          <span className="eyebrow">PARTNER WITH LEVINE / LAGOS</span>
          <h1 id="sell-title">A better stage<br />for <em>your property.</em></h1>
          <p>We bring the right people to remarkable spaces. Tell us about yours, and we’ll take it from there.</p>
          <a href="#consultation" className="button button-light">List your property <span aria-hidden="true">↗</span></a>
        </div>
        <span className="sell-hero-index">01 / THE INTRODUCTION</span>
      </section>
    </div>
    <section className="sell-editorial" aria-labelledby="sell-editorial-title">
      <div className="sell-editorial-image sell-editorial-left"><SiteMediaView media={left} /></div>
      <div className="sell-editorial-copy">
        <span className="sell-asterisk" aria-hidden="true">✦</span>
        <span className="eyebrow dark">THOUGHTFULLY PRESENTED</span>
        <h2 id="sell-editorial-title">Every space has<br /><em>its own story.</em></h2>
        <p>From a home ready for its next owner to a stay worth discovering, we make the details feel as considered as the space itself.</p>
        <a href="#consultation" className="editorial-link">Start a conversation <span aria-hidden="true">↗</span></a>
      </div>
      <div className="sell-editorial-image sell-editorial-right"><SiteMediaView media={right} /></div>
    </section>
    <section className="sell-feature" aria-labelledby="sell-feature-title">
      <div className="sell-feature-image"><SiteMediaView media={feature} /></div>
      <div className="sell-feature-shade" />
      <div className="sell-feature-copy"><span className="eyebrow">THE LEVINE APPROACH</span><h2 id="sell-feature-title">Presented with care.<br /><em>Shared with purpose.</em></h2><p>Clear imagery, considered details and a direct conversation with people who are ready to move.</p><Link href="/buy" className="button button-light">Explore the collection <span aria-hidden="true">↗</span></Link></div>
    </section>
    <section className="consultation" id="consultation">
      <div className="consultation-intro"><span className="eyebrow dark">LET’S TALK / 02</span><h2>Your property.<br /><em>Our attention.</em></h2><p>Tell us a little about your space in Lagos. We’ll open a WhatsApp conversation with your details already added.</p><div className="consultation-rule"><span>SELL A HOME</span><span>LIST A SHORT LET</span></div></div>
      <SellForm />
    </section>
  </main>;
}
