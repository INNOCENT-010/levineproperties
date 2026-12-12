export type HeroSlot = 'home_hero' | 'sell_hero';

export const heroDefaults: Record<HeroSlot, { url: string; alt: string }> = {
  home_hero: { url: '/images/home-hero.png', alt: 'Contemporary Lagos residence at dusk' },
  sell_hero: { url: '/images/sell-hero.png', alt: 'Modern residence at blue hour' },
};

export async function getHero(slot: HeroSlot) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key) return heroDefaults[slot];

  const url = new URL('/rest/v1/site_media', base);
  url.searchParams.set('select', 'url,alt');
  url.searchParams.set('slot', `eq.${slot}`);
  url.searchParams.set('limit', '1');
  try {
    const response = await fetch(url, { headers: { apikey: key }, cache: 'no-store' });
    if (!response.ok) return heroDefaults[slot];
    const rows = await response.json() as Array<{ url: string; alt: string | null }>;
    const image = rows[0];
    return image?.url ? { url: image.url, alt: image.alt || heroDefaults[slot].alt } : heroDefaults[slot];
  } catch {
    return heroDefaults[slot];
  }
}
