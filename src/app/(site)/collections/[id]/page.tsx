import type { Metadata } from 'next';
import { BRAND } from '@/data/brand';
import { COLLECTIONS, findCollection } from '@/data/collections';
import { pageMetadata } from '@/lib/metadata';
import { collectionTitle } from '@/lib/titles';

interface Props {
  params: Promise<{ id: string }>;
}

/** Every collection is built ahead of time; any other address is a missing page. */
export const dynamicParams = false;

export function generateStaticParams() {
  return COLLECTIONS.map((collection) => ({ id: collection.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = findCollection((await params).id);
  if (!collection) return {};
  return pageMetadata({
    title: collectionTitle(collection),
    description: `${collectionTitle(collection)} ${BRAND.name}: ${collection.alt}.`,
    path: `/collections/${collection.id}/`,
    image: collection.imageLarge,
  });
}

/** A collection's page. The storefront in the root layout opens it over the homepage. */
export default function CollectionRoute() {
  return null;
}
