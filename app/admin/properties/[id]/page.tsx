import { notFound } from 'next/navigation';
import { adminRequest, requireAdmin } from '@/lib/admin';
import { AdminPropertyForm, type EditableProperty } from '@/components/admin-property-form';

export default async function EditProperty({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const session = await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const response = await adminRequest(session, `/rest/v1/properties?select=*,property_media(id,url,kind,sort_order)&id=eq.${id}`);
  if (!response.ok) throw new Error('Unable to load this property.');
  const property = (await response.json() as EditableProperty[])[0];
  if (!property) notFound();
  property.property_media?.sort((a, b) => a.sort_order - b.sort_order);
  const { error, saved } = await searchParams;
  return <AdminPropertyForm property={property} error={error} saved={saved === '1'} />;
}
