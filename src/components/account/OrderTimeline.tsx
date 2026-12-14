import type { Order } from '@/server/core/orders';
import { ORDER_STATUS_LABELS, type OrderStatus } from '@/lib/order-status';
import { formatDateTime } from '@/lib/locale';

const statusColor: Record<OrderStatus, string> = {
  pending: 'bg-bronze/15 text-bronze',
  changes_requested: 'bg-bronze/15 text-bronze',
  approved: 'bg-sage/70 text-ink',
  preparing: 'bg-sage/70 text-ink',
  shipped: 'bg-sage/70 text-ink',
  delivered: 'bg-sage/70 text-ink',
  rejected: 'bg-rust/10 text-rust',
  cancelled: 'bg-stone text-taupe',
  superseded: 'bg-stone text-taupe',
};

export function OrderTimeline({ order }: { order: Pick<Order, 'id' | 'status' | 'history'> }) {
  return (
    <section className="rounded-xl border border-line bg-white p-4" aria-label={`روند سفارش شمارهٔ ${order.id}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">روند سفارش</h3>
        <span className={`rounded-full px-3 py-1 text-[0.8125rem] font-medium ${statusColor[order.status]}`}>
          {ORDER_STATUS_LABELS[order.status]}
        </span>
      </div>

      {order.history.length === 0 ? (
        <p className="mt-3 text-[0.875rem] text-taupe">هنوز سابقه‌ای برای این سفارش ثبت نشده است.</p>
      ) : (
        <ol className="ms-2 mt-5 border-s border-line">
          {order.history.map((change) => (
            <li key={change.id} className="relative pb-5 ps-5 last:pb-0">
              <span
                aria-hidden="true"
                className="absolute top-1 size-3 rounded-full border-2 border-ivory bg-crimson"
                style={{ insetInlineStart: '-0.4rem' }}
              />
              <p className="font-medium">{ORDER_STATUS_LABELS[change.status]}</p>
              {change.note && <p className="mt-1 whitespace-pre-wrap text-[0.875rem] text-taupe">{change.note}</p>}
              <p className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-[0.8125rem] text-taupe">
                <span>{change.actorName}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={change.createdAt}>{formatDateTime(change.createdAt)}</time>
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
