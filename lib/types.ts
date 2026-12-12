export type PropertyKind = 'stay' | 'sale';
export type ListingStatus = 'available' | 'reserved' | 'booked' | 'sold';

export interface PropertyMedia {
  id: string;
  url: string;
  kind: 'image' | 'video';
  sortOrder: number;
  alt: string | null;
}

export interface Property {
  id: string;
  reference: string;
  kind: PropertyKind;
  title: string;
  location: string;
  area: string;
  priceNgn: number;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  description: string;
  amenities: string[];
  status: ListingStatus;
  featured: boolean;
  whatsappNumber: string | null;
  media: PropertyMedia[];
}

export const propertyHref = (property: Property) =>
  `/${property.kind === 'stay' ? 'stays' : 'buy'}/${encodeURIComponent(property.id)}`;

export const formatNaira = (value: number) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value);

export const coverImage = (property: Property) => property.media.find((item) => item.kind === 'image')?.url ?? null;
