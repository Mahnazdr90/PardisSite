import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { findProduct, PRODUCTS } from '@/data/products';
import { pageMetadata } from '@/lib/metadata';

interface Props {
  params: Promise<{ id: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ id: product.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = findProduct((await params).id);
  if (!product) return {};
  return pageMetadata({
    title: product.name,
    description: `${product.name}، ${product.summary}.`,
    path: `/pieces/${product.id}/`,
  });
}

/** A piece's page. The storefront in the root layout opens it over the homepage. */
export default async function PieceRoute({ params }: Props) {
  if (!findProduct((await params).id)) notFound();
  return null;
}
