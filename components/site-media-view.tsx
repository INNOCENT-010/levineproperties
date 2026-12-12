import type { SiteMedia } from '@/lib/site-media';

export function SiteMediaView({ media, className = '' }: { media: SiteMedia; className?: string }) {
  return media.kind === 'video'
    ? <video className={className} src={media.url} aria-label={media.alt} autoPlay muted loop playsInline preload="metadata" />
    : <img className={className} src={media.url} alt={media.alt} />;
}
