import Form from 'next/form';
import Link from 'next/link';
import { CopyButton, RegisterLink } from '@/components/account/Controls';
import { Card, Code, inputClass, primaryButton, ROLE_LABELS, secondaryButton } from '@/components/account/ui';
import { UsersTable } from '@/components/account/UsersTable';
import { formatNumber } from '@/lib/locale';
import { countUsers, listUsers, listWholesale, ROLES, type Role, type User } from '@/server/core/accounts';

/** What each level sees first in the panel. */

const PAGE_SIZE = 50;

export interface UserFilters {
  q?: string;
  role?: string;
  referrer?: string;
  page?: string;
}

function pageNumber(value?: string): number {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

function hrefWith(filters: UserFilters, page: number): string {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.role) params.set('role', filters.role);
  if (filters.referrer) params.set('referrer', filters.referrer);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return `/panel/${query ? `?${query}` : ''}`;
}

/** Administrators: every account, searchable and filterable, with the counts at each level. */
export function AdminHome({ filters }: { filters: UserFilters }) {
  const role = ROLES.includes(filters.role as Role) ? (filters.role as Role) : undefined;
  const referrerId = Number(filters.referrer) || undefined;
  const page = Math.max(1, Number(filters.page) || 1);
  const { users, total } = listUsers({ role, referrerId, search: filters.q, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE });
  const counts = countUsers();
  const wholesale = listWholesale();
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(role || referrerId || filters.q);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] font-semibold">کاربران</h1>
          <p className="mt-1 text-taupe">همهٔ حساب‌ها در هر سه سطح.</p>
        </div>
        <Link href="/panel/users/new/" className={primaryButton}>
          افزودن کاربر
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {ROLES.map((level) => (
          <Link
            key={level}
            href={hrefWith({ role: level }, 1)}
            className="rounded-2xl border border-line bg-ivory px-4 py-4 shadow-ambient transition-colors duration-200 hover:bg-white md:px-5"
          >
            <span className="block text-[1.75rem] leading-none font-semibold text-crimson tabular-nums">{formatNumber(counts[level])}</span>
            <span className="mt-2 block text-[0.875rem] text-taupe">{ROLE_LABELS[level]}</span>
          </Link>
        ))}
      </div>

      <Form action="/panel/" className="flex flex-wrap items-end gap-3 rounded-2xl border border-line bg-ivory p-4 shadow-ambient">
        <label className="min-w-[12rem] flex-[2]">
          <span className="mb-1.5 block text-[0.875rem] text-taupe">جستجو</span>
          <input name="q" defaultValue={filters.q} placeholder="نام، فروشگاه، شماره یا کد" className={inputClass} />
        </label>
        <label className="min-w-[9rem] flex-1">
          <span className="mb-1.5 block text-[0.875rem] text-taupe">سطح</span>
          <select name="role" defaultValue={role ?? ''} className={inputClass}>
            <option value="">همه</option>
            {ROLES.map((level) => (
              <option key={level} value={level}>
                {ROLE_LABELS[level]}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-[11rem] flex-1">
          <span className="mb-1.5 block text-[0.875rem] text-taupe">زیرمجموعه‌های</span>
          <select name="referrer" defaultValue={referrerId ? String(referrerId) : ''} className={inputClass}>
            <option value="">همهٔ مشتریان عمده</option>
            {wholesale.map((client) => (
              <option key={client.id} value={client.id}>
                {client.shopName ?? client.fullName}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className={secondaryButton}>
          نمایش
        </button>
        {filtered && (
          <Link href="/panel/" className="h-11 content-center px-2 text-[0.9375rem] text-crimson underline-offset-4 hover:underline">
            پاک کردن
          </Link>
        )}
      </Form>

      <p className="text-[0.875rem] text-taupe" role="status">
        {formatNumber(total)} حساب{pages > 1 ? `، صفحهٔ ${formatNumber(page)} از ${formatNumber(pages)}` : ''}
      </p>

      {users.length > 0 ? (
        <UsersTable users={users} forAdmin />
      ) : (
        <Card>
          <p className="text-center text-taupe">{filtered ? 'حسابی با این مشخصات پیدا نشد.' : 'هنوز حسابی ساخته نشده است.'}</p>
        </Card>
      )}

      {pages > 1 && (
        <nav aria-label="صفحه‌ها" className="flex justify-between">
          {page > 1 ? (
            <Link href={hrefWith(filters, page - 1)} className={secondaryButton}>
              صفحهٔ قبل
            </Link>
          ) : (
            <span />
          )}
          {page < pages && (
            <Link href={hrefWith(filters, page + 1)} className={secondaryButton}>
              صفحهٔ بعد
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}

/** Wholesale clients: their referral code to share, and everyone who registered with it. */
export function WholesaleHome({ user, requestedPage }: { user: User; requestedPage?: string }) {
  const firstPage = listUsers({ role: 'subclient', referrerId: user.id, limit: PAGE_SIZE, offset: 0 });
  const { total } = firstPage;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(pageNumber(requestedPage), pages);
  const { users } =
    currentPage === 1
      ? firstPage
      : listUsers({
          role: 'subclient',
          referrerId: user.id,
          limit: PAGE_SIZE,
          offset: (currentPage - 1) * PAGE_SIZE,
        });
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] font-semibold">{user.shopName ?? user.fullName}</h1>
          <p className="mt-1 text-taupe">زیرمجموعه‌های شما و کد معرفتان.</p>
        </div>
        <Link href="/panel/orders/" className={primaryButton}>سفارش محصولات</Link>
      </div>

      <Card title="کد معرف شما" description="زیرمجموعه‌های شما هنگام ثبت‌نام این کد را وارد می‌کنند، یا با پیوند زیر ثبت‌نام می‌کنند که کد را از پیش دارد.">
        <div className="flex flex-wrap items-center gap-4">
          <Code code={user.referralCode ?? ''} className="text-[2rem] text-crimson" />
          <CopyButton text={user.referralCode ?? ''} label="کپی کد" />
        </div>
        <div className="mt-5">
          <RegisterLink code={user.referralCode ?? ''} />
        </div>
      </Card>

      <div>
        <h2 className="text-[1.1875rem] font-semibold">
          زیرمجموعه‌ها <span className="text-taupe tabular-nums">({formatNumber(total)})</span>
        </h2>
        <p className="mt-1 text-[0.875rem] text-taupe" role="status">
          {pages > 1 ? `صفحهٔ ${formatNumber(currentPage)} از ${formatNumber(pages)}` : `${formatNumber(total)} زیرمجموعه`}
        </p>
        <div className="mt-4">
          {users.length > 0 ? (
            <UsersTable users={users} forAdmin={false} />
          ) : (
            <Card>
              <p className="text-center text-taupe">هنوز کسی با کد شما ثبت‌نام نکرده است. کد یا پیوند بالا را برای زیرمجموعه‌هایتان بفرستید.</p>
            </Card>
          )}
        </div>
        {pages > 1 && (
          <nav aria-label="صفحه‌های زیرمجموعه‌ها" className="mt-5 flex justify-between">
            {currentPage > 1 ? (
              <Link href={hrefWith({}, currentPage - 1)} className={secondaryButton}>
                صفحهٔ قبل
              </Link>
            ) : (
              <span />
            )}
            {currentPage < pages && (
              <Link href={hrefWith({}, currentPage + 1)} className={secondaryButton}>
                صفحهٔ بعد
              </Link>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}

/** Sub-clients: a welcome, and the wholesale client they belong to. */
export function SubclientHome({ user }: { user: User }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[1.75rem] font-semibold">خوش آمدید، {user.fullName}</h1>
        <p className="mt-1 text-taupe">حساب شما در پردیس جواهریان فعال است.</p>
      </div>
      <Card title="معرف شما">
        <p className="text-[1.25rem] font-semibold text-crimson">{user.referrerName}</p>
        <p className="mt-1 text-[0.9375rem] text-taupe">شما با کد معرف این مشتری عمده ثبت‌نام کرده‌اید.</p>
      </Card>
      <Link href="/panel/orders/" className={primaryButton}>جستجو و سفارش محصولات</Link>
      <Link href="/panel/profile/" className={secondaryButton}>
        ویرایش اطلاعات و رمز عبور
      </Link>
    </div>
  );
}
