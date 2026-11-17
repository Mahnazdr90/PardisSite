import { AnimatePresence, MotionConfig } from 'motion/react';
import { useMemo, useState } from 'react';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { CollectionSection } from '@/components/collection/CollectionSection';
import { HeroSection } from '@/components/hero/HeroSection';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { ProductDetail } from '@/components/product/ProductDetail';
import { AtelierSection } from '@/components/sections/AtelierSection';
import { CareSection } from '@/components/sections/CareSection';
import { findProduct } from '@/data/products';
import { navigate, useRoute } from '@/lib/route';
import { PieceNavContext, type Origin, type PieceNav } from '@/state/PieceNav';
import { ShopProvider, useShop } from '@/state/ShopProvider';
import type { Pose } from '@/studio/types';
import { TIMING } from '@/theme/motion';

export default function App() {
  return (
    // "user" hands the reduced-motion decision to the operating system setting.
    <MotionConfig reducedMotion="user" transition={TIMING.enter}>
      <ShopProvider>
        <Storefront />
      </ShopProvider>
    </MotionConfig>
  );
}

function Storefront() {
  const { productId } = useRoute();
  const { bagOpen, notice } = useShop();
  const [entry, setEntry] = useState<{ origin: Origin; pose: Pose | null }>({ origin: 'grid', pose: null });

  const product = findProduct(productId);
  const activeId = product?.id ?? null;

  const nav = useMemo<PieceNav>(
    () => ({
      activeId,
      open(id, origin, pose) {
        setEntry({ origin, pose: pose ?? null });
        navigate.open(id);
      },
      close: navigate.close,
    }),
    [activeId],
  );

  const overlaid = Boolean(product) || bagOpen;

  return (
    <PieceNavContext value={nav}>
      <SmoothScroll locked={overlaid}>
        <div inert={overlaid}>
          <a
            href="#collection"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-ivory"
          >
            Skip to the collection
          </a>
          <Header />
          <main>
            <HeroSection />
            <CollectionSection />
            <AtelierSection />
            <CareSection />
          </main>
          <div className="bg-stone">
            <Footer />
          </div>
        </div>

        <AnimatePresence>
          {product && (
            <ProductDetail
              key={product.id}
              product={product}
              origin={entry.origin}
              startPose={entry.pose}
              onClose={nav.close}
              covered={bagOpen}
            />
          )}
        </AnimatePresence>

        <CartDrawer />

        <p className="sr-only" role="status" aria-live="polite">
          {notice}
        </p>
      </SmoothScroll>
    </PieceNavContext>
  );
}
