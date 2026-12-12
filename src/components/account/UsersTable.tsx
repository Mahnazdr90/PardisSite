import Link from 'next/link';
import { Code, Phone, RoleBadge, StatusBadge } from '@/components/account/ui';
import { formatDate } from '@/lib/locale';
import type { User } from '@/server/core/accounts';

/**
 * Accounts in a table. Administrators see every column and open each account;
 * a wholesale client sees their own sub-clients, read only.
 */
export function UsersTable({ users, forAdmin }: { users: User[]; forAdmin: boolean }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-ivory shadow-ambient">
      <table className="w-full min-w-[44rem] text-start text-[0.9375rem]">
        <thead>
          <tr className="border-b border-line text-[0.8125rem] text-taupe">
            <th className="px-4 py-3 text-start font-medium">نام</th>
            <th className="px-4 py-3 text-start font-medium">شمارهٔ همراه</th>
            {forAdmin && <th className="px-4 py-3 text-start font-medium">سطح</th>}
            {forAdmin && <th className="px-4 py-3 text-start font-medium">کد معرف / معرف</th>}
            <th className="px-4 py-3 text-start font-medium">شهر</th>
            <th className="px-4 py-3 text-start font-medium">عضویت</th>
            <th className="px-4 py-3 text-start font-medium">وضعیت</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-t border-line first:border-t-0 hover:bg-white/60">
              <td className="px-4 py-3">
                {forAdmin ? (
                  <Link href={`/panel/users/${user.id}/`} className="font-medium text-crimson underline-offset-4 hover:underline">
                    {user.shopName ?? user.fullName}
                  </Link>
                ) : (
                  <span className="font-medium">{user.fullName}</span>
                )}
                {forAdmin && user.shopName && <span className="block text-[0.8125rem] text-taupe">{user.fullName}</span>}
              </td>
              <td className="px-4 py-3">
                <Phone mobile={user.mobile} />
              </td>
              {forAdmin && (
                <td className="px-4 py-3">
                  <RoleBadge role={user.role} />
                </td>
              )}
              {forAdmin && (
                <td className="px-4 py-3">
                  {user.referralCode ? (
                    <Code code={user.referralCode} />
                  ) : user.referrerId ? (
                    <Link href={`/panel/users/${user.referrerId}/`} className="underline-offset-4 hover:underline">
                      {user.referrerName}
                    </Link>
                  ) : (
                    <span className="text-taupe">—</span>
                  )}
                </td>
              )}
              <td className="px-4 py-3">{user.city ?? <span className="text-taupe">—</span>}</td>
              <td className="px-4 py-3 whitespace-nowrap">{formatDate(user.createdAt)}</td>
              <td className="px-4 py-3">
                <StatusBadge active={user.active} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
