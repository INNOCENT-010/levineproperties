import Link from 'next/link';
import type { Property } from '@/lib/types';
import { coverImage, formatNaira, propertyHref } from '@/lib/types';

export function PropertyCard({ property, large = false }: { property: Property; large?: boolean }) {
  const href = propertyHref(property);
  const leadVideo = property.media[0]?.kind === 'video' ? property.media[0] : null;
  return <article className={`property-card ${large ? 'large' : ''}`}>
    <Link href={href} className="card-image" aria-label={`View ${property.title}`}>
      {leadVideo ? <video src={leadVideo.url} autoPlay muted loop playsInline preload="metadata" aria-label={leadVideo.alt || property.title} /> : coverImage(property) ? <img src={coverImage(property)!} alt={property.media.find((item) => item.kind === 'image')?.alt || property.title} loading="lazy" /> : <span className="image-placeholder">LEVINE PROPERTIES</span>}
      <span className="card-kind">{property.kind === 'stay' ? 'STAY' : 'FOR SALE'}</span>
      {property.status !== 'available' && <span className="card-status">{property.status}</span>}
    </Link>
    <div className="card-content"><div><span className="card-location">{property.location}</span><h3><Link href={href}>{property.title}</Link></h3><p>{property.bedrooms} bedrooms · {property.bathrooms} baths</p></div><strong>{formatNaira(property.priceNgn)}{property.kind === 'stay' && <small> / night</small>}</strong></div>
  </article>;
}
