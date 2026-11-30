'use client';

import { AnimatePresence, MotionConfig } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CollectionPage } from '@/components/collection/CollectionPage';
import { NewArrivalsSection } from '@/components/collection/NewArrivalsSection';
import { HeroSection } from '@/components/hero/HeroSection';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { SearchDialog } from '@/components/layout/SearchDialog';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { ProductDetail } from '@/components/product/ProductDetail';
import { ArtSection } from '@/components/sections/ArtSection';
import { CollectionsCarousel } from '@/components/sections/CollectionsCarousel';
import { ContactSection } from '@/components/sections/ContactSection';
import { StatementSection } from '@/components/sections/StatementSection';
import { StorySection } from '@/components/sections/StorySection';
import { findCollection } from '@/data/collections';
import { findProduct } from '@/data/products';
import { navigate, useRoute } from '@/lib/route';
import { collectionTitle, fullTitle } from '@/lib/titles';
import { CollectionNavContext, type CollectionNav } from '@/state/CollectionNav';
import { PieceNavContext, type Origin, type PieceNav } from '@/state/PieceNav';
import { ShopProvider, useShop } from '@/state/ShopProvider';
import type { Pose } from '@/studio/types';
import { TIMING } from '@/theme/motion';

/**
 * The whole site, rendered by the root layout on every page. The address
 * decides which pages lie open over the homepage, so moving between them never
 * rebuilds what is underneath. Each address is also built ahead of time with
 * its pages already open, for visitors and search engines arriving on it.
 */
export function Storefront() {
  return (
    // "user" hands the reduced-motion decision to the operating system setting.
    <MotionConfig reducedMotion="user" transition={TIMING.enter}>
      <ShopProvider>
        <Pages />
      </ShopProvider>
    </MotionConfig>
  );
}

/**
 * The homepage, in the order of the Pardis design. Collection pages, piece
 * pages and search open over it; a piece opened from a collection opens over
 * the collection's page.
 */
function Pages() {
  const { collectionId, productId } = useRoute();
  const { notice } = useShop();
  const [entry, setEntry] = useState<{ id: string | null; origin: Origin; pose: Pose | null }>({
    id: null,
    origin: 'grid',
    pose: null,
  });
  const [opened, setOpened] = useState<{ id: string | null; fromCard: boolean }>({ id: null, fromCard: false });
  const [searching, setSearching] = useState(false);

  const collection = findCollection(collectionId);
  const product = findProduct(productId);
  const activeId = product?.id ?? null;
  const openCollectionId = collection?.id ?? null;

  // A piece reached by a link rather than a click belongs to the collection it is listed under, if any.
  const picked = product !== undefined && entry.id === product.id;
  const origin: Origin = picked ? entry.origin : collection ? 'collection' : 'grid';

  const pieceNav = useMemo<PieceNav>(
    () => ({
      activeId,
      open(id, from, pose) {
        setEntry({ id, origin: from, pose: pose ?? null });
        navigate.openPiece(id);
      },
      close: navigate.close,
    }),
    [activeId],
  );

  const collectionNav = useMemo<CollectionNav>(
    () => ({
      activeId: openCollectionId,
      open(id, fromCard = false) {
        setOpened({ id, fromCard });
        navigate.openCollection(id);
      },
      close: navigate.close,
    }),
    [openCollectionId],
  );

  // Pages built ahead of time carry their own titles; pages opened in place update the tab to match.
  useEffect(() => {
    document.title = fullTitle(product?.name ?? (collection ? collectionTitle(collection) : undefined));
  }, [collection, product]);

  const openSearch = useCallback(() => setSearching(true), []);
  const closeSearch = useCallback(() => setSearching(false), []);
  const overlaid = Boolean(collection || product) || searching;

  return (
    <PieceNavContext value={pieceNav}>
      <CollectionNavContext value={collectionNav}>
        <SmoothScroll locked={overlaid}>
          <div inert={overlaid}>
            <a
              href="#new"
              className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-crimson focus:px-5 focus:py-3 focus:text-petal"
            >
              رفتن به تازه‌ها
            </a>
            <Header onSearch={openSearch} />
            <main>
              <HeroSection />
              <StatementSection />
              <CollectionsCarousel />
              <ArtSection />
              <NewArrivalsSection />
              <StorySection />
              <ContactSection />
            </main>
            <Footer />
          </div>

          {/* A collection's page comes first, so a piece opened from it lies on top. */}
          <AnimatePresence>
            {collection && (
              <CollectionPage
                key={collection.id}
                collection={collection}
                grows={opened.id === collection.id && opened.fromCard}
                covered={Boolean(product)}
                onClose={navigate.close}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {product && (
              <ProductDetail
                key={product.id}
                product={product}
                origin={origin}
                startPose={picked ? entry.pose : null}
                onClose={navigate.close}
              />
            )}
          </AnimatePresence>

          <SearchDialog open={searching} onClose={closeSearch} />

          <p className="sr-only" role="status" aria-live="polite">
            {notice}
          </p>
        </SmoothScroll>
      </CollectionNavContext>
    </PieceNavContext>
  );
}
