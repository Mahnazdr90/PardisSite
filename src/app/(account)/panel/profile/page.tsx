import type { Metadata } from 'next';
import { ChangePasswordForm, ProfileForm } from '@/components/account/AccountForms';
import { Card } from '@/components/account/ui';
import { requireUser } from '@/server/session';

export const metadata: Metadata = { title: 'پروفایل' };

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <div className="mx-auto max-w-[46rem] space-y-6">
      <h1 className="text-[1.75rem] font-semibold">پروفایل</h1>
      <Card title="اطلاعات شما">
        <ProfileForm user={user} />
      </Card>
      <Card title="رمز عبور" description="پس از تغییر، دستگاه‌های دیگرتان از حساب خارج می‌شوند.">
        <ChangePasswordForm />
      </Card>
    </div>
  );
}
