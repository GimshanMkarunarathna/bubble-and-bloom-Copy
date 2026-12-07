import { requireCustomer } from '@/lib/auth';
import { ProfileForm } from '@/components/account/ProfileForm';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const customer = await requireCustomer();
  return (
    <div>
      <div className="border-b border-line pb-4">
        <h2 className="font-serif text-3xl">Profile</h2>
        <p className="mt-1 text-[12px] text-muted">Keep your contact details up to date for smooth deliveries.</p>
      </div>
      <div className="mt-6">
        <ProfileForm
          initial={{
            name: customer.name,
            email: customer.email,
            phone: customer.phone,
            whatsapp: customer.whatsapp,
          }}
        />
      </div>
    </div>
  );
}
