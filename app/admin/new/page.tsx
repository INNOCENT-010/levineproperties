import { requireAdmin } from '@/lib/admin';
import { AdminPropertyForm } from '@/components/admin-property-form';

export default async function NewProperty({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  return <AdminPropertyForm error={error} />;
}
