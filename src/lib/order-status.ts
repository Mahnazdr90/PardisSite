export const ORDER_STATUS_LABELS = {
  pending: 'در انتظار بررسی',
  changes_requested: 'نیازمند اصلاح',
  approved: 'تأییدشده',
  preparing: 'در حال آماده‌سازی',
  shipped: 'ارسال‌شده',
  delivered: 'تحویل‌شده',
  rejected: 'ردشده',
  cancelled: 'لغوشده',
  superseded: 'جایگزین‌شده با نسخهٔ اصلاحی',
} as const;

export type OrderStatus = keyof typeof ORDER_STATUS_LABELS;
export type AdminOrderStatus = Exclude<OrderStatus, 'pending' | 'superseded'>;
