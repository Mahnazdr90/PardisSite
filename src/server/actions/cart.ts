'use server';

import { revalidatePath } from 'next/cache';
import type { FormState } from '@/lib/forms';
import { PHOTO_PRODUCTS } from '@/data/photo-products';
import { addCartItem, removeCartItem, updateCartItem } from '@/server/core/cart';
import { cleanText } from '@/server/core/text';
import { requireUser } from '@/server/session';

function quantityValue(value: FormDataEntryValue | null): number | null {
  const quantity = Number(value);
  return Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= 99 ? quantity : null;
}

export async function updateCart(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser('wholesale', 'subclient');
  const intent = String(form.get('intent') ?? '');

  if (intent === 'add') {
    const productId = String(form.get('productId') ?? '').slice(0, 240);
    const product = PHOTO_PRODUCTS.find((entry) => entry.id === productId);
    const quantity = quantityValue(form.get('quantity'));
    const description = cleanText(form.get('description'), 500);
    if (!product) return { error: 'این کالا در مجموعه‌ها پیدا نشد.', values: { intent } };
    if (!quantity) return { error: 'تعداد را بین ۱ تا ۹۹ وارد کنید.', values: { intent, productId } };

    addCartItem(user.id, product, quantity, description);
    revalidatePath('/panel/orders/');
    return { notice: 'کالا به سبد خرید اضافه شد.', values: { intent, productId } };
  }

  const itemId = Number(form.get('itemId'));
  if (!Number.isSafeInteger(itemId) || itemId < 1) return { error: 'کالای انتخاب‌شده معتبر نیست.' };

  if (intent === 'save') {
    const quantity = quantityValue(form.get('quantity'));
    const description = cleanText(form.get('description'), 500);
    if (!quantity) return { error: 'تعداد را بین ۱ تا ۹۹ وارد کنید.' };
    if (!updateCartItem(user.id, itemId, quantity, description)) return { error: 'این کالا در سبد خرید شما نیست.' };
    revalidatePath('/panel/orders/');
    return { notice: 'تغییرات کالا ذخیره شد.' };
  }

  if (intent === 'remove') {
    if (!removeCartItem(user.id, itemId)) return { error: 'این کالا در سبد خرید شما نیست.' };
    revalidatePath('/panel/orders/');
    return { notice: 'کالا از سبد خرید حذف شد.' };
  }

  return { error: 'درخواست سبد خرید معتبر نیست.' };
}
