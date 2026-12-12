'use server';

import { revalidatePath } from 'next/cache';
import type { FormState } from '@/lib/forms';
import { approveOrder, submitCartAsOrder } from '@/server/core/orders';
import { requireUser } from '@/server/session';

export async function placeOrder(_: FormState, _form: FormData): Promise<FormState> {
  const user = await requireUser('wholesale', 'subclient');
  const orderId = submitCartAsOrder(user.id);
  if (!orderId) return { error: 'سبد خرید شما خالی است.' };

  revalidatePath('/panel/orders/');
  return { notice: `سفارش شمارهٔ ${orderId} برای بررسی مدیر ثبت شد.` };
}

export async function approveOrderAction(_: FormState, form: FormData): Promise<FormState> {
  await requireUser('admin');
  const orderId = Number(form.get('orderId'));
  if (!Number.isSafeInteger(orderId) || orderId < 1) return { error: 'شمارهٔ سفارش معتبر نیست.' };
  if (!approveOrder(orderId)) return { error: 'این سفارش در انتظار تأیید نیست یا وجود ندارد.' };

  revalidatePath('/panel/orders/');
  revalidatePath('/panel/');
  return { notice: `سفارش شمارهٔ ${orderId} تأیید شد و پیام آن در پنل مشتری ثبت شد.` };
}
