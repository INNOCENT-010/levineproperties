import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PropertyDetail } from '@/components/property-detail';
import { getProperty } from '@/lib/properties';
import { coverImage } from '@/lib/types';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const property = await getProperty(id, 'sale');
  if (!property) return { title: 'Property not found' };
  const description = `${property.location} · ${property.bedrooms} bedrooms. Request a viewing with Levine Properties.`;
  return { title: property.title, description, alternates: { canonical: `/buy/${property.id}` }, openGraph: { title: property.title, description, url: `/buy/${property.id}`, images: coverImage(property) ? [{ url: coverImage(property)! }] : [] } };
}

export default async function BuyDetailPage({ params }: Props) {
  const { id } = await params;
  const property = await getProperty(id, 'sale');
  if (!property) notFound();
  return <PropertyDetail property={property} />;
}
