import { AdminHome, SubclientHome, WholesaleHome, type UserFilters } from '@/components/account/Homes';
import { requireUser } from '@/server/session';

interface Props {
  searchParams: Promise<UserFilters>;
}

/** The panel's first page, which differs by level. */
export default async function PanelHome({ searchParams }: Props) {
  const user = await requireUser();
  if (user.role === 'admin') return <AdminHome filters={await searchParams} />;
  if (user.role === 'wholesale') return <WholesaleHome user={user} requestedPage={(await searchParams).page} />;
  return <SubclientHome user={user} />;
}
