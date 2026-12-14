'use client';

import Image from 'next/image';
import { useActionState, useEffect, useState } from 'react';
import type { PhotoProduct } from '@/data/photo-products';
import { COLLECTIONS } from '@/data/collections';
import { Card, FormMessage, inputClass, secondaryButton, textareaClass } from '@/components/account/ui';
import { SubmitButton } from '@/components/account/SubmitButton';
import { OrderTimeline } from '@/components/account/OrderTimeline';
import { EMPTY_FORM } from '@/lib/forms';
import { formatDate, formatNumber } from '@/lib/locale';
import { ORDER_STATUS_LABELS } from '@/lib/order-status';
import { BASE_PATH } from '@/lib/route';
import { updateCart } from '@/server/actions/cart';
import { placeOrder, startOrderRevisionAction } from '@/server/actions/orders';
import type { CartItem } from '@/server/core/cart';
import type { Order, UserMessage } from '@/server/core/orders';

const PAGE_SIZE = 24;

function searchDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const fa = '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit);
    return String(fa >= 0 ? fa : '٠١٢٣٤٥٦٧٨٩'.indexOf(digit));
  });
}

function productTitle(product: Pick<PhotoProduct, 'code' | 'version'>): string {
  return `${product.code}${product.version ? `-${product.version}` : ''}`;
}

export function OrderShop({
  products,
  initialCart,
  orders,
  messages,
  revisionOrderId,
}: {
  products: readonly PhotoProduct[];
  initialCart: CartItem[];
  orders: Order[];
  messages: UserMessage[];
  revisionOrderId: number | null;
}) {
  const [state, action] = useActionState(updateCart, EMPTY_FORM);
  const [placeState, placeAction] = useActionState(placeOrder, EMPTY_FORM);
  const [revisionState, revisionAction] = useActionState(startOrderRevisionAction, EMPTY_FORM);
  const [search, setSearch] = useState('');
  const [collectionId, setCollectionId] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<PhotoProduct | null>(null);
  const query = searchDigits(search.trim()).toLocaleLowerCase();

  const filtered = products.filter((product) => {
    if (collectionId && product.collectionId !== collectionId) return false;
    if (!query) return true;
    const collectionName = COLLECTIONS.find((collection) => collection.id === product.collectionId)?.name ?? '';
    const text = `${product.code} ${product.version ?? ''} ${product.subcategory ?? ''} ${collectionName}`.toLocaleLowerCase();
    return text.includes(query);
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleProducts = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const quantityInCart = initialCart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    setPage(1);
  }, [query, collectionId]);

  useEffect(() => {
    if (state.notice && state.values?.intent === 'add') setSelected(null);
  }, [state]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[1.75rem] font-semibold">سفارش محصولات</h1>
        <p className="mt-1 text-taupe">کالاها را جستجو و به سبد شخصی خود اضافه کنید؛ سپس سفارش را برای بررسی مدیر بفرستید.</p>
      </div>

      <FormMessage error={state.error} notice={state.notice} />
      <FormMessage error={placeState.error} notice={placeState.notice} />
      <FormMessage error={revisionState.error} notice={revisionState.notice} />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(19rem,0.8fr)]">
        <section className="min-w-0 space-y-4" aria-label="فهرست محصولات">
          <Card title="مجموعه‌ها" description={`${formatNumber(products.length)} محصول برای انتخاب`}>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,0.45fr)]">
              <label>
                <span className="mb-1.5 block text-[0.875rem] text-taupe">جستجو بر اساس کد یا مجموعه</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="مثلاً N9899 یا دستبند تمیمه"
                  className={inputClass}
                />
              </label>
              <label>
                <span className="mb-1.5 block text-[0.875rem] text-taupe">مجموعه</span>
                <select value={collectionId} onChange={(event) => setCollectionId(event.target.value)} className={inputClass}>
                  <option value="">همهٔ مجموعه‌ها</option>
                  {COLLECTIONS.map((collection) => (
                    <option key={collection.id} value={collection.id}>{collection.name}</option>
                  ))}
                </select>
              </label>
            </div>
          </Card>

          {visibleProducts.length ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {visibleProducts.map((product) => (
                <li key={product.id} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelected(product)}
                    className="group h-full w-full rounded-2xl border border-line bg-ivory p-3 text-center shadow-ambient transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
                    aria-label={`انتخاب ${productTitle(product)}، وزن ${formatNumber(product.weightGrams, 2)} گرم`}
                  >
                    <span className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-white">
                      <Image
                        src={BASE_PATH + product.image}
                        alt={`محصول ${productTitle(product)}`}
                        width={product.width}
                        height={product.height}
                        sizes="(min-width: 1280px) 17vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                        loading="lazy"
                        unoptimized
                        className="absolute inset-0 size-full object-contain p-2"
                      />
                    </span>
                    <span className="mt-3 block text-[0.875rem]">
                      <bdi dir="ltr" className="font-semibold text-crimson">{productTitle(product)}</bdi>
                      <span className="mt-1 block text-taupe">وزن {formatNumber(product.weightGrams, 2)} گرم</span>
                    </span>
                    <span className="mt-3 inline-flex rounded-full border border-line-strong px-3 py-1.5 text-[0.8125rem] font-medium text-ink group-hover:border-crimson">انتخاب کالا</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <Card><p className="text-center text-taupe">محصولی با این مشخصات پیدا نشد.</p></Card>
          )}

          {pageCount > 1 && (
            <nav aria-label="صفحه‌های محصولات" className="flex items-center justify-between gap-3">
              <button type="button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} className={secondaryButton}>صفحهٔ قبل</button>
              <p className="text-[0.875rem] text-taupe">صفحهٔ {formatNumber(currentPage)} از {formatNumber(pageCount)}</p>
              <button type="button" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)} className={secondaryButton}>صفحهٔ بعد</button>
            </nav>
          )}
        </section>

        <section id="order-cart" className="min-w-0" aria-label="سبد خرید">
          <Card title={`سبد خرید (${formatNumber(quantityInCart)})`} description="برای دیدن یا ویرایش جزئیات هر کالا، روی ردیف آن بزنید.">
            {revisionOrderId !== null && (
              <p className="mb-4 rounded-xl border border-bronze/30 bg-bronze/10 px-4 py-3 text-[0.875rem] text-ink">
                در حال اصلاح سفارش شمارهٔ {formatNumber(revisionOrderId)} هستید. با ثبت، نسخهٔ اصلاح‌شده برای بررسی مدیر فرستاده و سفارش قبلی بسته می‌شود.
              </p>
            )}
            {initialCart.length === 0 ? (
              <p className="rounded-xl bg-white px-4 py-5 text-center text-[0.9375rem] text-taupe">سبد خرید شما هنوز خالی است.</p>
            ) : (
              <ul className="space-y-3">
                {initialCart.map((item) => (
                  <li key={item.id}>
                    <details className="overflow-hidden rounded-xl border border-line bg-white">
                      <summary className="flex cursor-pointer list-none items-center gap-3 p-3 focus-visible:outline-2 focus-visible:outline-crimson">
                        <Image
                          src={BASE_PATH + item.image}
                          alt={`محصول ${productTitle(item)}`}
                          width={54}
                          height={68}
                          unoptimized
                          className="size-14 rounded-lg bg-ivory object-contain"
                        />
                        <span className="min-w-0 flex-1">
                          <bdi dir="ltr" className="block font-semibold text-crimson">{productTitle(item)}</bdi>
                          <span className="mt-1 block text-[0.8125rem] text-taupe">{formatNumber(item.quantity)} عدد · {formatNumber(item.weightGrams, 2)} گرم</span>
                        </span>
                        <span aria-hidden className="text-taupe">⌄</span>
                      </summary>
                      <form action={action} className="space-y-4 border-t border-line p-4">
                        <input type="hidden" name="itemId" value={item.id} />
                        <label className="block">
                          <span className="mb-1.5 block text-[0.875rem] font-medium text-ink">تعداد</span>
                          <input id={`quantity-${item.id}`} name="quantity" type="number" min={1} max={99} required defaultValue={item.quantity} className={inputClass} />
                        </label>
                        <label className="block">
                          <span className="mb-1.5 block text-[0.875rem] font-medium text-ink">توضیحات این کالا</span>
                          <textarea id={`description-${item.id}`} name="description" maxLength={500} rows={3} defaultValue={item.description} className={textareaClass} />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button type="submit" name="intent" value="save" className={secondaryButton}>ذخیرهٔ تغییرات</button>
                          <button type="submit" name="intent" value="remove" className="h-11 rounded-full border border-rust/40 px-4 text-[0.875rem] text-rust hover:bg-rust/5">حذف کالا</button>
                        </div>
                      </form>
                    </details>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          {initialCart.length > 0 && (
            <div className="mt-4 space-y-2">
              <form action={placeAction}>
                <SubmitButton pending="در حال ثبت سفارش…" className="w-full">
                  {revisionOrderId !== null ? 'ثبت نسخهٔ اصلاح‌شده برای بررسی مجدد' : 'ثبت سفارش برای بررسی مدیر'}
                </SubmitButton>
              </form>
              <p className="text-center text-[0.8125rem] text-taupe">
                {revisionOrderId !== null ? 'با ثبت، سفارش اصلاح‌شده در فهرست مدیر قرار می‌گیرد.' : 'با ثبت سفارش، کالاها به فهرست سفارش‌های در انتظار بررسی منتقل می‌شوند.'}
              </p>
            </div>
          )}
        </section>
      </div>

      <section className="space-y-4" aria-label="سفارش‌های من">
        <div>
          <h2 className="text-[1.375rem] font-semibold">سفارش‌های من</h2>
          <p className="mt-1 text-[0.875rem] text-taupe">وضعیت و جزئیات سفارش‌های ثبت‌شده را اینجا ببینید.</p>
        </div>
        {orders.length === 0 ? (
          <Card><p className="text-center text-taupe">هنوز سفارشی ثبت نکرده‌اید.</p></Card>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <details key={order.id} className="overflow-hidden rounded-2xl border border-line bg-ivory shadow-ambient">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-2 p-4 focus-visible:outline-2 focus-visible:outline-crimson md:p-5">
                  <span className="font-semibold text-crimson">سفارش #{formatNumber(order.id)}</span>
                  <span className="text-[0.875rem] text-taupe">{formatDate(order.createdAt)}</span>
                  <span className={`ms-auto rounded-full px-3 py-1 text-[0.8125rem] font-medium ${
                    order.status === 'pending' || order.status === 'changes_requested'
                      ? 'bg-bronze/15 text-bronze'
                      : order.status === 'rejected'
                        ? 'bg-rust/10 text-rust'
                        : 'bg-sage/70 text-ink'
                  }`}>
                    {order.status === 'approved' && '✓ '}{ORDER_STATUS_LABELS[order.status]}
                  </span>
                  <span aria-hidden className="text-taupe">⌄</span>
                </summary>
                <ul className="grid gap-3 border-t border-line p-4 md:grid-cols-2 md:p-5">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex gap-3 rounded-xl border border-line bg-white p-3">
                      <Image
                        src={BASE_PATH + item.image}
                        alt={`محصول ${productTitle(item)}`}
                        width={72}
                        height={88}
                        unoptimized
                        className="size-16 shrink-0 rounded-lg bg-ivory object-contain"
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
                <div className="border-t border-line p-4 md:p-5">
                  <OrderTimeline order={order} />
                  {order.replacesOrderId !== null && (
                    <p className="mt-3 text-[0.875rem] text-taupe">این سفارش، نسخهٔ اصلاح‌شدهٔ سفارش شمارهٔ {formatNumber(order.replacesOrderId)} است.</p>
                  )}
                  {order.status === 'changes_requested' && (
                    <form action={revisionAction} className="mt-4 rounded-xl border border-bronze/30 bg-bronze/10 p-4">
                      <input type="hidden" name="orderId" value={order.id} />
                      <p className="mb-3 text-[0.875rem] text-ink">مدیر برای این سفارش اصلاح خواسته است. اقلام قبلی را در سبد باز کنید، تغییر دهید و برای بررسی دوباره بفرستید.</p>
                      <SubmitButton pending="در حال آماده‌سازی سبد…" className={secondaryButton}>آماده‌کردن سبد برای اصلاح سفارش</SubmitButton>
                    </form>
                  )}
                </div>
              </details>
            ))}
          </div>
        )}
      </section>

      {messages.length > 0 && (
        <Card title="پیام‌های مدیر">
          <ul className="space-y-3">
            {messages.map((message) => (
              <li key={message.id} className="rounded-xl border border-line bg-white p-4">
                <p>{message.body}</p>
                <p className="mt-2 text-[0.8125rem] text-taupe">{formatDate(message.createdAt)} · سفارش #{formatNumber(message.orderId)}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" onClick={() => setSelected(null)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="selected-product-title"
            className="max-h-[90svh] w-full max-w-[36rem] overflow-y-auto rounded-2xl border border-line bg-ivory p-5 shadow-float md:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="selected-product-title" className="text-[1.25rem] font-semibold">افزودن کالا به سبد</h2>
                <p className="mt-1 text-[0.9375rem] text-taupe"><bdi dir="ltr" className="text-crimson">{productTitle(selected)}</bdi> · وزن {formatNumber(selected.weightGrams, 2)} گرم</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label="بستن" className="grid size-10 shrink-0 place-items-center rounded-full border border-line-strong text-xl text-ink hover:bg-white">×</button>
            </div>
            <form action={action} className="mt-5 space-y-4">
              <input type="hidden" name="productId" value={selected.id} />
              <label className="block">
                <span className="mb-1.5 block text-[0.875rem] font-medium text-ink">تعداد</span>
                <input name="quantity" type="number" min={1} max={99} defaultValue={1} required className={inputClass} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[0.875rem] font-medium text-ink">توضیحات برای این کالا</span>
                <textarea name="description" maxLength={500} rows={4} placeholder="اندازه، تغییر دلخواه یا نکته‌ای دربارهٔ این کالا…" className={textareaClass} />
              </label>
              {state.error && <FormMessage error={state.error} />}
              <div className="flex flex-wrap justify-end gap-3">
                <button type="button" onClick={() => setSelected(null)} className={secondaryButton}>انصراف</button>
                <SubmitButton name="intent" value="add" pending="در حال افزودن…">افزودن به سبد</SubmitButton>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
