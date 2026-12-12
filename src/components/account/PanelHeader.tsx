'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Brand } from '@/components/layout/Brand';
import { ROLE_LABELS } from '@/components/account/ui';
import { cn } from '@/lib/cn';
import { signOut } from '@/server/actions/auth';
import type { Role } from '@/server/core/accounts';

const NAV: Record<Role, Array<{ href: string; label: string }>> = {
  admin: [
    { href: '/panel/', label: 'کاربران' },
    { href: '/panel/orders/', label: 'سفارش‌ها' },
    { href: '/panel/users/new/', label: 'افزودن کاربر' },
    { href: '/panel/profile/', label: 'پروفایل' },
  ],
  wholesale: [
    { href: '/panel/', label: 'زیرمجموعه‌ها' },
    { href: '/panel/orders/', label: 'سفارش محصولات' },
    { href: '/panel/profile/', label: 'پروفایل' },
  ],
  subclient: [
    { href: '/panel/', label: 'خانه' },
    { href: '/panel/orders/', label: 'سفارش محصولات' },
    { href: '/panel/profile/', label: 'پروفایل' },
  ],
};

/** The panel's bar: the company's mark, the pages this level may use, and who is signed in. */
export function PanelHeader({ name, role }: { name: string; role: Role }) {
  const current = usePathname();
  const pathname = current.endsWith('/') ? current : `${current}/`;
  // A user's own page counts as the users list, which it is reached from.
  const isCurrent = (href: string) =>
    href === '/panel/'
      ? pathname === '/panel/' || (pathname.startsWith('/panel/users/') && !pathname.startsWith('/panel/users/new/'))
      : pathname.startsWith(href);

  return (
    <header className="border-b border-line bg-ivory">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-8 gap-y-3 px-5 py-3 md:px-8">
        <Link href="/" className="rounded-lg" aria-label="صفحهٔ اصلی سایت">
          <Brand className="[&_img]:size-10 [&_span]:text-[1.125rem]" />
        </Link>

        <nav aria-label="بخش‌های پنل" className="order-last -mx-1 flex w-full gap-1 overflow-x-auto md:order-none md:w-auto">
          {NAV[role].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(item.href) ? 'page' : undefined}
              className={cn(
                'rounded-full px-4 py-2 text-[0.9375rem] whitespace-nowrap transition-colors duration-200',
                isCurrent(item.href) ? 'bg-crimson text-petal' : 'text-ink hover:bg-stone',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-3">
          <span className="hidden text-end leading-tight sm:block">
            <span className="block text-[0.9375rem] font-medium">{name}</span>
            <span className="block text-[0.8125rem] text-taupe">{ROLE_LABELS[role]}</span>
          </span>
          <form action={signOut}>
            <button type="submit" className="h-10 rounded-full border border-line-strong px-4 text-[0.875rem] transition-colors duration-200 hover:bg-white">
              خروج
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
