'use server';

import { revalidatePath } from 'next/cache';
import type { FormState } from '@/lib/forms';
import { ORDER_STATUS_LABELS, type AdminOrderStatus } from '@/lib/order-status';
import { cleanText } from '@/server/core/text';
import { startOrderRevision, submitCartAsOrder, transitionOrder } from '@/server/core/orders';
import { requireUser } from '@/server/session';

const ADMIN_STATUSES: readonly AdminOrderStatus[] = [
  'changes_requested',
  'approved',
  'preparing',
  'shipped',
  'delivered',
  'rejected',
  'cancelled',
];

function orderIdValue(value: FormDataEntryValue | null): number | null {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function placeOrder(_: FormState, _form: FormData): Promise<FormState> {
  const user = await requireUser('wholesale', 'subclient');
  const result = submitCartAsOrder(user.id, user.fullName);
  if ('problem' in result) {
    if (result.problem === 'revision-stale') {
      revalidatePath('/panel/orders/');
      return { error: 'سفارش برای اصلاح دیگر باز نیست. اقلام در سبد باقی مانده‌اند؛ برای ثبت، دوباره اقدام کنید.' };
    }
    return { error: 'سبد خرید شما خالی است.' };
  }

  revalidatePath('/panel/orders/');
  revalidatePath('/panel/');
  return { notice: `سفارش شمارهٔ ${result.orderId} برای بررسی مدیر ثبت شد.` };
}

export async function startOrderRevisionAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser('wholesale', 'subclient');
  const orderId = orderIdValue(form.get('orderId'));
  if (!orderId) return { error: 'شمارهٔ سفارش معتبر نیست.' };

  const result = startOrderRevision(user.id, orderId);
  if (result === 'not-editable') return { error: 'این سفارش دیگر برای اصلاح باز نیست.' };
  if (result === 'cart-not-empty') return { error: 'برای شروع اصلاح، ابتدا اقلام سبد فعلی را حذف یا ثبت کنید.' };

  revalidatePath('/panel/orders/');
  return { notice: `اقلام سفارش شمارهٔ ${orderId} برای اصلاح در سبد قرار گرفت.` };
}

export async function changeOrderStatusAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireUser('admin');
  const orderId = orderIdValue(form.get('orderId'));
  const status = String(form.get('status') ?? '') as AdminOrderStatus;
  const note = cleanText(form.get('note'), 1000);
  if (!orderId) return { error: 'شمارهٔ سفارش معتبر نیست.' };
  if (!ADMIN_STATUSES.includes(status)) return { error: 'وضعیت انتخاب‌شده معتبر نیست.' };

  const noteRequired = status === 'changes_requested' || status === 'rejected' || status === 'cancelled' || status === 'shipped';
  if (noteRequired && note.length < 3) {
    const message = status === 'shipped' ? 'کد رهگیری یا توضیح ارسال را بنویسید.' : 'برای این تغییر، توضیحی برای مشتری بنویسید.';
    return { error: message };
  }

  if (!transitionOrder(orderId, status, { id: admin.id, name: admin.fullName }, note)) {
    return { error: 'این تغییر وضعیت برای سفارش فعلی مجاز نیست یا سفارش وجود ندارد.' };
  }

  revalidatePath('/panel/orders/');
  revalidatePath('/panel/');
  return { notice: `وضعیت سفارش شمارهٔ ${orderId} به «${ORDER_STATUS_LABELS[status]}» تغییر کرد و پیام برای مشتری ثبت شد.` };
}
