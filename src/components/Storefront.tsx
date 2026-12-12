'use client';

import { AnimatePresence, MotionConfig } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { CollectionPage } from '@/components/collection/CollectionPage';
import { HeroSection } from '@/components/hero/HeroSection';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { ArtSection } from '@/components/sections/ArtSection';
import { CollectionsCarousel } from '@/components/sections/CollectionsCarousel';
import { ContactSection } from '@/components/sections/ContactSection';
import { FeaturedProductsSection } from '@/components/sections/FeaturedProductsSection';
import { StatementSection } from '@/components/sections/StatementSection';
import { StorySection } from '@/components/sections/StorySection';
import { findCollection } from '@/data/collections';
import { navigate, useRoute } from '@/lib/route';
import { collectionTitle, fullTitle } from '@/lib/titles';
import { CollectionNavContext, type CollectionNav } from '@/state/CollectionNav';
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
      <Pages />
    </MotionConfig>
  );
}

/**
 * The homepage, in the order of the Pardis design. Collection pages open over
 * it and keep their own address in the browser.
 */
function Pages() {
  const { collectionId } = useRoute();
  const [opened, setOpened] = useState<{ id: string | null; fromCard: boolean }>({ id: null, fromCard: false });

  const collection = findCollection(collectionId);
  const openCollectionId = collection?.id ?? null;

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

  // Collection pages carry their own titles; pages opened in place update the tab to match.
  useEffect(() => {
    document.title = fullTitle(collection ? collectionTitle(collection) : undefined);
  }, [collection]);

  const overlaid = Boolean(collection);

  return (
    <CollectionNavContext value={collectionNav}>
      <SmoothScroll locked={overlaid}>
        <div inert={overlaid}>
          <a
            href="#collections"
            className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-crimson focus:px-5 focus:py-3 focus:text-petal"
          >
            رفتن به مجموعه‌ها
          </a>
          <Header />
          <main>
            <HeroSection />
            <StatementSection />
            <CollectionsCarousel />
            <ArtSection />
            <FeaturedProductsSection />
            <StorySection />
            <ContactSection />
          </main>
          <Footer />
        </div>

        <AnimatePresence>
          {collection && (
            <CollectionPage
              key={collection.id}
              collection={collection}
              grows={opened.id === collection.id && opened.fromCard}
              onClose={navigate.close}
            />
          )}
        </AnimatePresence>
      </SmoothScroll>
    </CollectionNavContext>
  );
}
