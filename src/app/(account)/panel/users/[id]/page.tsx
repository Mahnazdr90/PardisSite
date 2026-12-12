import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EditAccountForm, ResetPasswordForm } from '@/components/account/AccountForms';
import { ConfirmSubmit, CopyButton, RegisterLink } from '@/components/account/Controls';
import { Card, Code, FormMessage, Phone, RoleBadge, secondaryButton, StatusBadge } from '@/components/account/ui';
import { cn } from '@/lib/cn';
import { formatDate, formatNumber } from '@/lib/locale';
import { getUser, listUsers, listWholesale } from '@/server/core/accounts';
import { issueNewCode, toggleActive } from '@/server/actions/users';
import { requireUser } from '@/server/session';

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}

export const metadata: Metadata = { title: 'جزئیات کاربر' };

/** One account, for an administrator: its details, its code or referrer, its password and whether it is on. */
export default async function UserPage({ params, searchParams }: Props) {
  const admin = await requireUser('admin');
  const user = getUser(Number((await params).id));
  if (!user) notFound();
  const { created } = await searchParams;
  const referrers = listWholesale().map((client) => ({ id: client.id, label: client.shopName ?? client.fullName, active: client.active }));
  const subclients = user.role === 'wholesale' ? listUsers({ role: 'subclient', referrerId: user.id, limit: 1, offset: 0 }).total : 0;
  const self = user.id === admin.id;

  return (
    <div className="mx-auto max-w-[46rem] space-y-6">
      <div>
        <Link href="/panel/" className="text-[0.9375rem] text-crimson underline-offset-4 hover:underline">
          کاربران
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-[1.75rem] font-semibold">{user.shopName ?? user.fullName}</h1>
          <RoleBadge role={user.role} />
          <StatusBadge active={user.active} />
        </div>
        <p className="mt-1 text-taupe">
          <Phone mobile={user.mobile} />، عضو از {formatDate(user.createdAt)}
        </p>
      </div>

      {created && <FormMessage notice="حساب ساخته شد. شمارهٔ همراه و رمز عبور اولیه را به خود کاربر بدهید." />}

      {user.role === 'wholesale' && user.referralCode && (
        <Card title="کد معرف" description="زیرمجموعه‌های این مشتری عمده هنگام ثبت‌نام این کد را وارد می‌کنند.">
          <div className="flex flex-wrap items-center gap-4">
            <Code code={user.referralCode} className="text-[2rem] text-crimson" />
            <CopyButton text={user.referralCode} label="کپی کد" />
          </div>
          <div className="mt-5">
            <RegisterLink code={user.referralCode} />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-5">
            <Link href={`/panel/?referrer=${user.id}`} className={secondaryButton}>
              زیرمجموعه‌ها ({formatNumber(subclients)})
            </Link>
            <form action={issueNewCode}>
              <input type="hidden" name="id" value={user.id} />
              <ConfirmSubmit
                question="کد کنونی دیگر پذیرفته نمی‌شود و این مشتری عمده باید کد تازه را به زیرمجموعه‌هایش بدهد. زیرمجموعه‌های فعلی سر جایشان می‌مانند. ادامه می‌دهید؟"
                className={secondaryButton}
              >
                صدور کد تازه
              </ConfirmSubmit>
            </form>
          </div>
        </Card>
      )}

      {user.role === 'subclient' && (
        <Card title="معرف">
          <Link href={`/panel/users/${user.referrerId}/`} className="text-[1.125rem] font-semibold text-crimson underline-offset-4 hover:underline">
            {user.referrerName}
          </Link>
          <p className="mt-1 text-[0.9375rem] text-taupe">برای انتقال به مشتری عمدهٔ دیگر، معرف را در فرم زیر عوض کنید.</p>
        </Card>
      )}

      <Card title="اطلاعات">
        <EditAccountForm user={user} referrers={referrers} />
      </Card>

      <Card title="رمز عبور" description="رمز تازه جای رمز کنونی را می‌گیرد و کاربر از همهٔ دستگاه‌هایش خارج می‌شود.">
        <ResetPasswordForm userId={user.id} />
      </Card>

      <Card title="وضعیت حساب">
        {self ? (
          <p className="text-taupe">حساب خودتان را نمی‌توانید غیرفعال کنید.</p>
        ) : (
          <form action={toggleActive} className="flex flex-wrap items-center justify-between gap-4">
            <input type="hidden" name="id" value={user.id} />
            <p className="max-w-[28rem] text-[0.9375rem] text-taupe">
              {user.active
                ? 'حساب غیرفعال نمی‌تواند وارد شود و از همهٔ دستگاه‌ها خارج می‌شود.' +
                  (user.role === 'wholesale' ? ' کد معرف آن هم تا فعال شدن دوباره پذیرفته نمی‌شود.' : '')
                : 'این حساب غیرفعال است و نمی‌تواند وارد شود.'}
            </p>
            <ConfirmSubmit
              question={user.active ? 'این حساب غیرفعال شود؟' : 'این حساب دوباره فعال شود؟'}
              className={cn(secondaryButton, user.active && 'border-rust/40 text-rust hover:bg-rust/5')}
            >
              {user.active ? 'غیرفعال کردن' : 'فعال کردن'}
            </ConfirmSubmit>
          </form>
        )}
      </Card>
    </div>
  );
}
