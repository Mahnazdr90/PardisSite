import { motion, useIsPresent, useReducedMotion, type Variants } from 'motion/react';
import { useMemo, useRef, useState, type UIEvent } from 'react';
import logoLight from '@/assets/pardis-logo-light.png';
import { PhotoProductsGrid } from '@/components/collection/PhotoProductsGrid';
import { PhotoProductSubcollections } from '@/components/collection/PhotoProductSubcollections';
import { ArrowDownIcon, ArrowLeftIcon } from '@/components/ui/icons';
import { contactLink } from '@/data/brand';
import type { Collection } from '@/data/collections';
import { PHOTO_PRODUCTS, type PhotoProduct } from '@/data/photo-products';
import { cn } from '@/lib/cn';
import { useEscape, useOverlayFocus } from '@/lib/hooks';
import { formatNumber } from '@/lib/locale';
import { coverId } from '@/state/CollectionNav';
import { EASE, MASKED_LINE, STAGGER, TIMING } from '@/theme/motion';

interface CollectionPageProps {
  collection: Collection;
  /** True when opened from the collection's card: the card's photograph grows into the page and returns to it. */
  grows: boolean;
  onClose(): void;
}

const backdrop: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.5, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.45, ease: EASE, delay: 0.12 } },
};

const bar: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.6, delay: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

/** The words arrive one after another once the photograph is most of the way in. */
const copy: Variants = {
  hidden: { opacity: 1 },
  show: { opacity: 1, transition: { delayChildren: 0.4, staggerChildren: STAGGER } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: TIMING.enter },
};

/** For a page opened by a link rather than its card: the photograph rises into place with the page. */
const photo: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE, delay: 0.1 } },
  exit: { opacity: 0, transition: { duration: 0.3 } },
};

const sheet: Variants = {
  hidden: { opacity: 0, y: 44 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay: 0.55 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

/**
 * CollectionPage: one collection, opened over the storefront. Opened from its
 * card, the card's photograph grows into the page while the crimson velvet
 * fades in behind it; Back (or Escape) sends it home. Collections with
 * photographic samples list them below; bracelet samples open through their
 * three subcollections.
 */
export function CollectionPage({ collection, grows, onClose }: CollectionPageProps) {
  const present = useIsPresent();
  const reduced = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLElement>(null);
  /** True once content has scrolled up under the top bar, which then needs a backing. */
  const [raised, setRaised] = useState(false);
  /** True once the page-size photograph has loaded over the card-size one it arrived as. */
  const [sharp, setSharp] = useState(false);

  const photoProducts = useMemo(
    () => PHOTO_PRODUCTS.filter((product) => product.collectionId === collection.id),
    [collection.id],
  );
  const subcollections = useMemo(() => {
    const groups = new Map<string, PhotoProduct[]>();
    for (const product of photoProducts) {
      if (!product.subcategory) continue;
      const group = groups.get(product.subcategory) ?? [];
      group.push(product);
      groups.set(product.subcategory, group);
    }
    return [...groups].map(([name, products]) => ({ name, products }));
  }, [photoProducts]);
  const [selectedSubcollection, setSelectedSubcollection] = useState<string | null>(null);
  const selectedGroup = subcollections.find((group) => group.name === selectedSubcollection) ?? null;
  const productCount = photoProducts.length;

  useOverlayFocus(panel, true);
  useEscape(onClose, present);

  const showPieces = () => {
    const target = list.current;
    if (target) panel.current?.scrollTo({ top: target.offsetTop - 64, behavior: reduced ? 'instant' : 'smooth' });
  };

  return (
    // No `layoutScroll` here: the photograph and the card it came from must be measured together.
    <motion.div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="collection-title"
      tabIndex={-1}
      data-lenis-prevent
      onScroll={(event: UIEvent<HTMLDivElement>) => setRaised(event.currentTarget.scrollTop > 8)}
      className={cn(
        'no-scrollbar fixed inset-0 z-50 overflow-x-clip overflow-y-auto overscroll-contain outline-none',
        !present && 'pointer-events-none',
      )}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      <motion.div aria-hidden className="velvet fixed inset-0" variants={backdrop} />

      <motion.header variants={bar} className="on-dark pointer-events-none sticky top-0 z-30 text-petal">
        <span
          aria-hidden
          className={cn(
            'absolute inset-0 border-b border-petal/15 bg-crimson/90 backdrop-blur-xl transition-opacity duration-300',
            raised ? 'opacity-100' : 'opacity-0',
          )}
        />
        <div className="relative mx-auto flex h-16 max-w-[1440px] items-center justify-between px-3 md:h-20 lg:px-10">
          <button
            type="button"
            onClick={onClose}
            className="pointer-events-auto flex h-11 items-center gap-2 rounded-full border border-petal/30 bg-crimson/40 ps-3.5 pe-5 text-[0.9375rem] font-medium backdrop-blur-md transition-colors duration-300 hover:bg-petal/10"
          >
            {/* Back points the way the page came from: left in English, right in Persian. */}
            <ArrowLeftIcon className="rtl:-scale-x-100" />
            بازگشت
          </button>
          <img
            src={logoLight.src}
            alt=""
            width={400}
            height={317}
            className="absolute left-1/2 h-10 w-auto -translate-x-1/2 md:h-12"
          />
        </div>
      </motion.header>

      {/* Phones: the photograph, then the words. From laptops up: the words at the start side, the photograph at the end. */}
      <section className="on-dark relative mx-auto grid max-w-[1440px] gap-8 px-6 pt-2 pb-16 text-petal md:px-12 md:pb-20 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-2 lg:items-end lg:gap-16 lg:px-24 lg:pb-16">
        <motion.div variants={copy} className="lg:pb-2">
          <h1 id="collection-title" className="type-hero flex flex-col">
            <span className="line-mask">
              <motion.span className="block" variants={MASKED_LINE}>
                {collection.name}
              </motion.span>
            </span>
          </h1>

          <motion.p variants={rise} className="mt-4 max-w-[30rem] text-[1.125rem] text-petal/85 md:text-[1.25rem]">
            {productCount > 0
              ? formatNumber(productCount) + ' محصول در این مجموعه'
              : 'قطعه‌های این مجموعه به‌زودی این‌جا می‌آیند. برای دیدن و سفارش، با ما در تماس باشید.'}
          </motion.p>

          <motion.span variants={rise} aria-hidden className="mt-8 block h-px w-full max-w-[26rem] bg-petal/55" />

          <motion.div variants={rise} className="mt-8">
            {productCount > 0 ? (
              <button
                type="button"
                onClick={showPieces}
                className="group inline-flex h-14 items-center gap-3 rounded-full bg-petal px-7 text-[0.9375rem] font-semibold text-crimson transition-colors duration-300 hover:bg-parchment"
              >
                دیدن محصولات
                <ArrowDownIcon width={18} height={18} className="transition-transform duration-500 ease-lux group-hover:translate-y-0.5" />
              </button>
            ) : (
              <a
                href={contactLink(`استعلام: مجموعهٔ ${collection.name}`)}
                className="group inline-flex h-14 items-center gap-3 rounded-full bg-petal px-7 text-[0.9375rem] font-semibold text-crimson transition-colors duration-300 hover:bg-parchment"
              >
                استعلام مجموعهٔ {collection.name}
                {/* Forward points the way Persian reads: to the left. */}
                <ArrowLeftIcon
                  width={18}
                  height={18}
                  className="transition-transform duration-500 ease-lux group-hover:-translate-x-1 ltr:-scale-x-100 ltr:group-hover:translate-x-1"
                />
              </a>
            )}
          </motion.div>
        </motion.div>

        <div className="order-first mx-auto w-full max-w-[25rem] lg:order-none lg:mx-0 lg:h-[min(calc(100svh-11rem),52rem)] lg:w-auto lg:max-w-none lg:justify-self-end">
          {/*
            Opened from its card, the card's photograph arrives here and returns from here. Card and page frame
            it at the same 5:7, so it only grows on the way, never stretches. It arrives as the card's own image,
            already loaded, and the larger copy fades in over it once it has loaded. Opened any other way, the
            card may be out of sight, so the photograph rises in with the page instead of flying from it.
          */}
          <motion.div
            {...(grows ? { layoutId: coverId(collection.id), transition: TIMING.layout } : { variants: photo })}
            className="relative aspect-[5/7] w-full overflow-hidden bg-ink/40 shadow-float lg:h-full lg:w-auto"
            style={{ borderRadius: 6 }}
          >
            <img
              src={collection.image}
              alt=""
              className="absolute inset-0 size-full object-cover"
              style={{ objectPosition: collection.focus }}
            />
            <img
              src={collection.imageLarge}
              alt={collection.alt}
              decoding="async"
              fetchPriority="high"
              onLoad={() => setSharp(true)}
              className={cn(
                'absolute inset-0 size-full object-cover transition-opacity duration-700',
                sharp ? 'opacity-100' : 'opacity-0',
              )}
              style={{ objectPosition: collection.focus }}
            />
          </motion.div>
        </div>
      </section>

      {productCount > 0 && (
        <motion.section
          ref={list}
          variants={sheet}
          aria-labelledby="collection-products-title"
          className="relative bg-parchment text-crimson"
        >
          <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-12 md:py-20 lg:px-24">
            <h2 id="collection-products-title" className="type-section">
              محصولات این مجموعه
            </h2>
            {subcollections.length > 0 && selectedSubcollection === null ? (
              <div className="mt-8">
                <h3 className="text-[1.125rem] font-semibold">زیرمجموعه‌های {collection.name}</h3>
                <div className="mt-6">
                  <PhotoProductSubcollections groups={subcollections} onSelect={setSelectedSubcollection} />
                </div>
              </div>
            ) : (
              <div className="mt-8">
                {selectedGroup && (
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <h3 className="text-[1.125rem] font-semibold">نمونه‌های {selectedGroup.name}</h3>
                    <button
                      type="button"
                      onClick={() => setSelectedSubcollection(null)}
                      className="inline-flex h-11 items-center gap-2 rounded-full border border-crimson/25 px-5 text-[0.875rem] font-medium transition-colors duration-300 hover:bg-crimson hover:text-petal"
                    >
                      <ArrowLeftIcon width={16} height={16} className="rtl:-scale-x-100" />
                      بازگشت به زیرمجموعه‌ها
                    </button>
                  </div>
                )}
                {!selectedGroup && <h3 className="text-[1.125rem] font-semibold">نمونه محصولات</h3>}
                <div className={selectedGroup ? '' : 'mt-6'}>
                  <PhotoProductsGrid products={selectedGroup?.products ?? photoProducts} />
                </div>
              </div>
            )}
          </div>
        </motion.section>
      )}
    </motion.div>
  );
}
