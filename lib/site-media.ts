export type HeroSlot = 'home_hero' | 'home_statement' | 'stays_banner' | 'buy_banner' | 'sell_hero' | 'sell_editorial_left' | 'sell_editorial_right' | 'sell_feature';
export type SiteMedia = { url: string; alt: string; kind: 'image' | 'video' };

export const heroDefaults: Record<HeroSlot, SiteMedia> = {
  home_hero: { url: '/images/home-hero.png', alt: 'Contemporary Lagos residence at dusk', kind: 'image' },
  home_statement: { url: '/images/sell-hero.png', alt: 'A contemporary residence at dusk', kind: 'image' },
  stays_banner: { url: '/images/home-hero.png', alt: 'Inviting Lagos residence for a memorable stay', kind: 'image' },
  buy_banner: { url: '/images/sell-hero.png', alt: 'Distinctive modern home in Lagos', kind: 'image' },
  sell_hero: { url: '/images/sell-hero.png', alt: 'Modern residence at blue hour', kind: 'image' },
  sell_editorial_left: { url: '/images/home-hero.png', alt: 'Contemporary home and landscaped grounds', kind: 'image' },
  sell_editorial_right: { url: '/images/sell-hero.png', alt: 'Modern residence', kind: 'image' },
  sell_feature: { url: '/images/home-hero.png', alt: 'Warmly lit modern residence', kind: 'image' },
};

export async function getHero(slot: HeroSlot) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key) return heroDefaults[slot];

  const url = new URL('/rest/v1/site_media', base);
  url.searchParams.set('select', 'url,alt,kind');
  url.searchParams.set('slot', `eq.${slot}`);
  url.searchParams.set('limit', '1');
  try {
    const response = await fetch(url, { headers: { apikey: key }, cache: 'no-store' });
    if (!response.ok) return heroDefaults[slot];
    const rows = await response.json() as Array<{ url: string; alt: string | null; kind: 'image' | 'video' }>;
    const image = rows[0];
    return image?.url ? { url: image.url, alt: image.alt || heroDefaults[slot].alt, kind: image.kind || 'image' } : heroDefaults[slot];
  } catch {
    return heroDefaults[slot];
  }
}
