import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PanelHeader } from '@/components/account/PanelHeader';
import { OrderApprovalNotifications } from '@/components/account/OrderApprovalNotifications';
import { latestMessageIdForUser } from '@/server/core/orders';
import { requireUser } from '@/server/session';

export const metadata: Metadata = { title: 'پنل کاربری' };

// Every panel page depends on who is signed in, so none is built ahead of time.
export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const latestMessageId = user.role === 'wholesale' || user.role === 'subclient' ? latestMessageIdForUser(user.id) : 0;
  return (
    <>
      <PanelHeader name={user.fullName} role={user.role} />
      {(user.role === 'wholesale' || user.role === 'subclient') && <OrderApprovalNotifications initialLatestId={latestMessageId} />}
      <main className="mx-auto max-w-[1200px] px-5 py-8 md:px-8 md:py-10">{children}</main>
    </>
  );
}
