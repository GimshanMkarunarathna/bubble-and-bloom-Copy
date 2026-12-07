import { requireCustomer } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AddressManager } from '@/components/account/AddressManager';

export const dynamic = 'force-dynamic';

export default async function AddressesPage() {
  const customer = await requireCustomer();
  const addresses = await prisma.address.findMany({
    where: { userId: customer.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
  });
  return <AddressManager initial={addresses} />;
}
