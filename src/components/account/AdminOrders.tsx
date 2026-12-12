'use client';

import Image from 'next/image';
import { useActionState } from 'react';
import { Card, FormMessage, ROLE_LABELS, primaryButton } from '@/components/account/ui';
import { SubmitButton } from '@/components/account/SubmitButton';
import { COLLECTIONS } from '@/data/collections';
import { EMPTY_FORM } from '@/lib/forms';
import { formatDate, formatNumber } from '@/lib/locale';
import { BASE_PATH } from '@/lib/route';
import { approveOrderAction } from '@/server/actions/orders';
import type { Order, OrderItem } from '@/server/core/orders';

function productTitle(item: Pick<OrderItem, 'code' | 'version'>): string {
  return `${item.code}${item.version ? `-${item.version}` : ''}`;
}

export function AdminOrders({ orders }: { orders: Order[] }) {
  const [state, action] = useActionState(approveOrderAction, EMPTY_FORM);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[1.75rem] font-semibold">سفارش‌های مشتریان</h1>
        <p className="mt-1 text-taupe">جزئیات کالاها را ببینید و سفارش‌های در انتظار را تأیید کنید.</p>
      </div>
      <FormMessage error={state.error} notice={state.notice} />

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
                {order.status === 'approved' ? (
                  <span className="rounded-full bg-sage/70 px-3 py-1 text-[0.8125rem] font-medium text-ink">✓ تأیید شده</span>
                ) : (
                  <span className="rounded-full bg-bronze/15 px-3 py-1 text-[0.8125rem] font-medium text-bronze">در انتظار بررسی</span>
                )}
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

                {order.status === 'pending' ? (
                  <form action={action}>
                    <input type="hidden" name="orderId" value={order.id} />
                    <SubmitButton name="intent" value="approve" pending="در حال تأیید…" className={primaryButton}>
                      تأیید سفارش و ارسال پیام به مشتری
                    </SubmitButton>
                  </form>
                ) : (
                  <p className="text-[0.875rem] text-ink">
                    سفارش در {order.approvedAt ? formatDate(order.approvedAt) : formatDate(order.createdAt)} تأیید شده است.
                    {' '}پیام تأیید در پنل مشتری ثبت شده است.
                  </p>
                )}
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
