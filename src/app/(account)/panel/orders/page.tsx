import type { Metadata } from 'next';
import { AdminOrders } from '@/components/account/AdminOrders';
import { OrderShop } from '@/components/account/OrderShop';
import { PHOTO_PRODUCTS } from '@/data/photo-products';
import { listCartItems } from '@/server/core/cart';
import { cartRevisionOrderId, listMessagesForUser, listOrdersForAdmin, listOrdersForUser } from '@/server/core/orders';
import { requireUser } from '@/server/session';

export const metadata: Metadata = { title: 'سفارش محصولات' };

export default async function CustomerOrdersPage() {
  const user = await requireUser();
  if (user.role === 'admin') return <AdminOrders orders={listOrdersForAdmin()} />;

  const cart = listCartItems(user.id);
  const orders = listOrdersForUser(user.id);
  const messages = listMessagesForUser(user.id);
  const revisionOrderId = cartRevisionOrderId(user.id);
  return <OrderShop products={PHOTO_PRODUCTS} initialCart={cart} orders={orders} messages={messages} revisionOrderId={revisionOrderId} />;
}
