import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthShell } from '@/components/account/AuthShell';
import { PasswordResetForm } from '@/components/account/PasswordResetForm';
import { hasActivePasswordResetGrant } from '@/server/core/password-reset';
import { currentUser } from '@/server/session';

export const metadata: Metadata = { title: 'بازیابی رمز عبور' };

export default async function ForgotPasswordPage() {
  if (await currentUser()) redirect('/panel/');
  const token = (await cookies()).get('pardis_password_reset')?.value ?? '';
  const initialPhase = hasActivePasswordResetGrant(token) ? 'password' : 'mobile';

  return (
    <AuthShell title="بازیابی رمز عبور" description="شمارهٔ همراه حساب خود را وارد کنید تا کد بازیابی را دریافت کنید.">
      <PasswordResetForm initialPhase={initialPhase} />
    </AuthShell>
  );
}
