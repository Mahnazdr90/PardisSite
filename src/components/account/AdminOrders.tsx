'use client';

import Image from 'next/image';
import { useActionState } from 'react';
import { OrderTimeline } from '@/components/account/OrderTimeline';
import { Card, FormMessage, ROLE_LABELS, primaryButton, secondaryButton, textareaClass } from '@/components/account/ui';
import { SubmitButton } from '@/components/account/SubmitButton';
import { COLLECTIONS } from '@/data/collections';
import { EMPTY_FORM } from '@/lib/forms';
import { formatDate, formatNumber } from '@/lib/locale';
import { ORDER_STATUS_LABELS, type AdminOrderStatus, type OrderStatus } from '@/lib/order-status';
import { BASE_PATH } from '@/lib/route';
import { changeOrderStatusAction } from '@/server/actions/orders';
import type { Order, OrderItem } from '@/server/core/orders';

function productTitle(item: Pick<OrderItem, 'code' | 'version'>): string {
  return `${item.code}${item.version ? `-${item.version}` : ''}`;
}

const ACTIONS: Partial<Record<OrderStatus, Array<{ status: AdminOrderStatus; label: string; pending: string; style: string }>>> = {
  pending: [
    { status: 'approved', label: 'تأیید سفارش', pending: 'در حال تأیید…', style: primaryButton },
    { status: 'changes_requested', label: 'درخواست اصلاح از مشتری', pending: 'در حال ارسال درخواست…', style: secondaryButton },
    { status: 'rejected', label: 'رد سفارش', pending: 'در حال ثبت…', style: 'inline-flex h-11 items-center justify-center rounded-full border border-rust/40 px-5 text-[0.875rem] text-rust hover:bg-rust/5 disabled:opacity-60' },
  ],
  changes_requested: [
    { status: 'rejected', label: 'رد سفارش', pending: 'در حال ثبت…', style: 'inline-flex h-11 items-center justify-center rounded-full border border-rust/40 px-5 text-[0.875rem] text-rust hover:bg-rust/5 disabled:opacity-60' },
    { status: 'cancelled', label: 'بستن و لغو سفارش', pending: 'در حال ثبت…', style: secondaryButton },
  ],
  approved: [
    { status: 'preparing', label: 'شروع آماده‌سازی', pending: 'در حال ثبت…', style: primaryButton },
    { status: 'cancelled', label: 'لغو سفارش', pending: 'در حال ثبت…', style: secondaryButton },
  ],
  preparing: [
    { status: 'shipped', label: 'ثبت ارسال', pending: 'در حال ثبت…', style: primaryButton },
    { status: 'cancelled', label: 'لغو سفارش', pending: 'در حال ثبت…', style: secondaryButton },
  ],
  shipped: [{ status: 'delivered', label: 'ثبت تحویل', pending: 'در حال ثبت…', style: primaryButton }],
};

function AdminOrderControls({ order }: { order: Order }) {
  const [state, action] = useActionState(changeOrderStatusAction, EMPTY_FORM);
  const actions = ACTIONS[order.status] ?? [];
  if (actions.length === 0) return null;

  return (
    <div className="space-y-3 rounded-xl border border-line bg-white p-4">
      <h3 className="font-semibold">به‌روزرسانی سفارش</h3>
      <p className="text-[0.875rem] text-taupe">توضیح این تغییر برای مشتری فرستاده می‌شود. برای درخواست اصلاح، رد یا لغو، علت را بنویسید؛ هنگام ثبت ارسال، کد رهگیری را وارد کنید.</p>
      <form action={action} className="space-y-3">
        <input type="hidden" name="orderId" value={order.id} />
        <label className="block">
          <span className="mb-1.5 block text-[0.875rem] font-medium">توضیح برای مشتری</span>
          <textarea name="note" maxLength={1000} rows={3} className={textareaClass} placeholder="علت اصلاح، توضیح وضعیت یا کد رهگیری…" />
        </label>
        <FormMessage error={state.error} notice={state.notice} />
        <div className="flex flex-wrap gap-2">
          {actions.map((entry) => (
            <SubmitButton key={entry.status} name="status" value={entry.status} pending={entry.pending} className={entry.style}>
              {entry.label}
            </SubmitButton>
          ))}
        </div>
      </form>
    </div>
  );
}

export function AdminOrders({ orders }: { orders: Order[] }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[1.75rem] font-semibold">سفارش‌های مشتریان</h1>
        <p className="mt-1 text-taupe">وضعیت سفارش را تغییر دهید؛ توضیحات برای مشتری ارسال و در تاریخچه ثبت می‌شود.</p>
      </div>

      {orders.length === 0 ? (
        <Card><p className="text-center text-taupe">هنوز سفارشی برای بررسی ثبت نشده است.</p></Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <details key={order.id} className="group overflow-hidden rounded-2xl border border-line bg-ivory shadow-ambient">
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-2 p-4 focus-visible:outline-2 focus-visible:outline-crimson md:p-5">
                <span className="min-w-[5rem] font-semibold text-crimson">سفارش #{formatNumber(order.id)}</span>
                <span className="min-w-[10rem] flex-1 font-medium">{order.customerName}</span>
                <span className="text-[0.875rem] text-taupe">{ROLE_LABELS[order.role ?? 'subclient']}</span>
                <bdi dir="ltr" className="text-[0.875rem] tabular-nums text-taupe">{order.mobile}</bdi>
                <span className="text-[0.875rem] text-taupe">{formatDate(order.createdAt)}</span>
                <span className="rounded-full bg-white px-3 py-1 text-[0.8125rem] font-medium text-ink">
                  {ORDER_STATUS_LABELS[order.status]}
                </span>
                <span aria-hidden className="text-taupe">⌄</span>
              </summary>

              <div className="space-y-4 border-t border-line p-4 md:p-5">
                <ul className="grid gap-3 md:grid-cols-2">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex gap-3 rounded-xl border border-line bg-white p-3">
                      <Image
                        src={BASE_PATH + item.image}
                        alt={`محصول ${productTitle(item)}`}
                        width={76}
                        height={92}
                        unoptimized
                        className="size-20 shrink-0 rounded-lg bg-ivory object-contain"
                      />
                      <div className="min-w-0 text-[0.875rem]">
                        <bdi dir="ltr" className="font-semibold text-crimson">{productTitle(item)}</bdi>
                        <p className="mt-1 text-taupe">{COLLECTIONS.find((collection) => collection.id === item.collectionId)?.name ?? item.collectionId}</p>
                        <p className="mt-1 text-taupe">{formatNumber(item.quantity)} عدد · {formatNumber(item.weightGrams, 2)} گرم</p>
                        {item.subcategory && <p className="mt-1 text-taupe">{item.subcategory}</p>}
                        {item.description && <p className="mt-2 whitespace-pre-wrap text-ink">{item.description}</p>}
                      </div>
                    </li>
                  ))}
                </ul>

                {order.replacesOrderId !== null && (
                  <p className="text-[0.875rem] text-taupe">این سفارش، نسخهٔ اصلاح‌شدهٔ سفارش شمارهٔ {formatNumber(order.replacesOrderId)} است.</p>
                )}
                <OrderTimeline order={order} />
                <AdminOrderControls order={order} />
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
