import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PropertyDetail } from '@/components/property-detail';
import { getProperty } from '@/lib/properties';
import { coverImage } from '@/lib/types';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const property = await getProperty(id, 'stay');
  if (!property) return { title: 'Property not found' };
  const description = `${property.location} · ${property.bedrooms} bedrooms · ${property.maxGuests} guests. Enquire with Levine Properties.`;
  return { title: property.title, description, alternates: { canonical: `/stays/${property.id}` }, openGraph: { title: property.title, description, url: `/stays/${property.id}`, images: coverImage(property) ? [{ url: coverImage(property)! }] : [] } };
}

export default async function StayDetailPage({ params }: Props) {
  const { id } = await params;
  const property = await getProperty(id, 'stay');
  if (!property) notFound();
  return <PropertyDetail property={property} />;
}
