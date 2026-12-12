import type { Metadata } from 'next';
import Link from 'next/link';
import { CreateAccountForm } from '@/components/account/AccountForms';
import { Card } from '@/components/account/ui';
import { listWholesale, ROLES, type Role } from '@/server/core/accounts';
import { requireUser } from '@/server/session';

export const metadata: Metadata = { title: 'افزودن کاربر' };

interface Props {
  searchParams: Promise<{ role?: string }>;
}

export default async function NewUserPage({ searchParams }: Props) {
  await requireUser('admin');
  const { role } = await searchParams;
  const referrers = listWholesale().map((client) => ({ id: client.id, label: client.shopName ?? client.fullName, active: client.active }));
  return (
    <div className="mx-auto max-w-[46rem] space-y-6">
      <div>
        <Link href="/panel/" className="text-[0.9375rem] text-crimson underline-offset-4 hover:underline">
          کاربران
        </Link>
        <h1 className="mt-2 text-[1.75rem] font-semibold">افزودن کاربر</h1>
        <p className="mt-1 text-taupe">مشتری عمده پس از ساخته شدن حساب، کد معرف خود را خودکار می‌گیرد.</p>
      </div>
      <Card>
        <CreateAccountForm initialRole={ROLES.includes(role as Role) ? (role as Role) : 'wholesale'} referrers={referrers} />
      </Card>
    </div>
  );
}
