import raw from '@/prototype/data/listings.json';
import type { Property, ListingStatus } from '@/lib/types';

export const demoProperties: Property[] = raw
  .filter((item) => item.status !== 'Archived')
  .map((item) => ({
    id: item.id,
    reference: item.id,
    kind: item.type as 'stay' | 'sale',
    title: item.name,
    location: item.location,
    area: item.area,
    priceNgn: item.price,
    bedrooms: item.beds,
    bathrooms: item.baths,
    maxGuests: item.guests,
    description: item.description,
    amenities: item.amenities,
    status: item.status.toLowerCase() as ListingStatus,
    featured: item.featured,
    whatsappNumber: null,
    media: item.images.map((url, index) => ({
      id: `${item.id}-${index}`,
      url,
      kind: 'image' as const,
      sortOrder: index,
      alt: `${item.name} photograph ${index + 1}`,
    })),
  }));
