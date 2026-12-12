import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { COLLECTIONS, findCollection } from '@/data/collections';
import { findProduct, PRODUCTS } from '@/data/products';
import { pageMetadata } from '@/lib/metadata';

interface Props {
  params: Promise<{ id: string; pieceId: string }>;
}

export const dynamicParams = false;

/** Each piece, opened over each collection it belongs to. */
export function generateStaticParams() {
  return COLLECTIONS.flatMap((collection) =>
    PRODUCTS.filter((product) => product.category === collection.category).map((product) => ({
      id: collection.id,
      pieceId: product.id,
    })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, pieceId } = await params;
  const product = findProduct(pieceId);
  if (!product || !findCollection(id)) return {};
  // The piece's own page is the one search engines should list.
  return pageMetadata({
    title: product.name,
    description: `${product.name}، ${product.summary}.`,
    path: `/pieces/${product.id}/`,
  });
}

/** A piece opened over its collection. The storefront in the root layout draws both. */
export default async function CollectionPieceRoute({ params }: Props) {
  const { id, pieceId } = await params;
  if (!findProduct(pieceId) || !findCollection(id)) notFound();
  return null;
}
