import { currentUser } from '@/server/session';
import { latestMessageIdForUser, listMessagesAfterForUser } from '@/server/core/orders';

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  const user = await currentUser();
  if (!user || (user.role !== 'wholesale' && user.role !== 'subclient')) {
    return Response.json({ error: 'unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  }

  const requested = Number(new URL(request.url).searchParams.get('after'));
  const afterId = Number.isSafeInteger(requested) && requested > 0 ? requested : 0;
  const messages = listMessagesAfterForUser(user.id, afterId);
  const latestId = messages.length > 0 ? messages[messages.length - 1].id : Math.max(afterId, latestMessageIdForUser(user.id));
  return Response.json({ messages, latestId }, { headers: { 'Cache-Control': 'no-store' } });
}
