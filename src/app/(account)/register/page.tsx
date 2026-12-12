import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { RegisterForm } from '@/components/account/AuthForms';
import { AuthShell } from '@/components/account/AuthShell';
import { currentUser } from '@/server/session';

export const metadata: Metadata = { title: 'ثبت‌نام' };

interface Props {
  /** A wholesale client's registration link carries their code: /register/?code=ABC234 */
  searchParams: Promise<{ code?: string }>;
}

export default async function RegisterPage({ searchParams }: Props) {
  if (await currentUser()) redirect('/panel/');
  const { code } = await searchParams;
  return (
    <AuthShell title="ثبت‌نام" description="برای ثبت‌نام، کد معرفی را که مشتری عمدهٔ شما داده است وارد کنید.">
      <RegisterForm initialCode={typeof code === 'string' ? code.slice(0, 12) : undefined} />
    </AuthShell>
  );
}
