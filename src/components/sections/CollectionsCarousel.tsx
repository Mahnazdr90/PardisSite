import { motion, useReducedMotion } from 'motion/react';
import { useCallback, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowLeftIcon, ChevronLeftIcon } from '@/components/ui/icons';
import { COLLECTIONS, FEATURED_COLLECTION, type Collection } from '@/data/collections';
import { cn } from '@/lib/cn';
import { clamp } from '@/lib/hooks';
import { collectionHref } from '@/lib/route';
import { coverId, useCollectionNav } from '@/state/CollectionNav';
import { SPRING, TIMING } from '@/theme/motion';

const LAST = COLLECTIONS.length - 1;

/** Starts fetching a collection's page-size photograph while the visitor is still reaching for its card. */
function prefetch(collection: Collection) {
  new Image().src = collection.imageLarge;
}

/**
 * "مجموعه‌های پردیس": a row of tall cards that swipes sideways and snaps each
 * card to the middle. The card in the middle is drawn larger and outlined.
 * Every card opens its collection's page, and its photograph travels there.
 * Round buttons step through the row and a rule beneath shows how far along it is.
 */
export function CollectionsCarousel() {
  const track = useRef<HTMLUListElement>(null);
  const settle = useRef(0);
  const [active, setActive] = useState(FEATURED_COLLECTION);
  const reduced = useReducedMotion();
  // Reading the open collection re-renders the row when one opens, which is when Motion
  // measures the card the photograph leaves from.
  const nav = useCollectionNav();

  /** Scrolls the row so card `index` sits in the middle. */
  const center = useCallback(
    (index: number, smooth: boolean) => {
      const list = track.current;
      const card = list?.children[index] as HTMLElement | undefined;
      if (!list || !card) return;
      const listBox = list.getBoundingClientRect();
      const cardBox = card.getBoundingClientRect();
      const offset = cardBox.left + cardBox.width / 2 - (listBox.left + listBox.width / 2);
      list.scrollBy({ left: offset, behavior: smooth && !reduced ? 'smooth' : 'instant' });
    },
    [reduced],
  );

  useLayoutEffect(() => center(FEATURED_COLLECTION, false), [center]);

  // Whichever card is nearest the middle is the active one.
  const onScroll = () => {
    cancelAnimationFrame(settle.current);
    settle.current = requestAnimationFrame(() => {
      const list = track.current;
      if (!list) return;
      const middle = list.getBoundingClientRect().left + list.clientWidth / 2;
      let nearest = active;
      let distance = Infinity;
      Array.from(list.children).forEach((child, index) => {
        const box = child.getBoundingClientRect();
        const gap = Math.abs(box.left + box.width / 2 - middle);
        if (gap < distance) {
          distance = gap;
          nearest = index;
        }
      });
      setActive(nearest);
    });
  };

  const go = (index: number) => center(clamp(index, 0, LAST), true);

  const open = (event: MouseEvent<HTMLAnchorElement>, collection: Collection) => {
    // A click that asks for a new tab or window keeps the link's own behaviour.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    nav.open(collection.id, true);
  };

  return (
    <section id="collections" aria-labelledby="collections-title" className="bg-parchment py-14 text-crimson md:py-20">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-24">
        <h2 id="collections-title" className="type-section">
          مجموعه‌های پردیس
        </h2>
      </div>

      {/*
        No `layoutScroll` on this row, on purpose: with it, Motion measures the cards as if the row were
        not swiped, and a photograph flying back from a collection's page aims for the wrong card.
      */}
      <ul
        ref={track}
        onScroll={onScroll}
        className="no-scrollbar mt-6 flex snap-x snap-mandatory items-center gap-4 overflow-x-auto px-[calc(50%-var(--card)/2)] py-8 [--card:clamp(13rem,21vw,17.5rem)] md:mt-8 md:gap-6"
      >
        {COLLECTIONS.map((collection, index) => {
          const isActive = index === active;
          return (
            <li key={collection.id} className="w-(--card) shrink-0 snap-center">
              <motion.a
                href={collectionHref(collection.id)}
                onClick={(event) => open(event, collection)}
                onPointerEnter={() => prefetch(collection)}
                onFocus={() => prefetch(collection)}
                aria-label={`مجموعهٔ ${collection.name}`}
                aria-current={nav.activeId === collection.id ? 'page' : undefined}
                animate={{ scale: isActive ? 1.07 : 1 }}
                transition={reduced ? { duration: 0 } : SPRING.pill}
                className={cn(
                  'group relative block aspect-[5/7] overflow-hidden rounded-[4px] border text-petal transition-colors duration-500',
                  isActive ? 'border-bronze/70 shadow-float' : 'border-bronze/20 hover:border-bronze/60',
                )}
              >
                {/* The photograph is the shared element: it grows into the collection's page and comes back. */}
                <motion.div
                  layoutId={coverId(collection.id)}
                  transition={TIMING.layout}
                  className="absolute inset-0 overflow-hidden"
                  style={{ borderRadius: 3 }}
                >
                  <img
                    src={collection.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                    style={{ objectPosition: collection.focus }}
                  />
                </motion.div>
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-black/75 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 px-4 pb-5 text-center">
                  <h3 className="text-[1.25rem] font-semibold md:text-[1.375rem]">{collection.name}</h3>
                  {/* Always laid out, so the name never shifts: shown on the middle card, and on any card pointed at. */}
                  <span
                    aria-hidden
                    className={cn(
                      'mx-auto mt-1 flex w-fit items-center gap-2 text-[0.875rem] text-petal/90 transition-[opacity,translate] duration-500 ease-lux',
                      isActive
                        ? 'translate-y-0 opacity-100'
                        : 'translate-y-1.5 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100',
                    )}
                  >
                    کشف مجموعه
                    <ArrowLeftIcon
                      width={16}
                      height={16}
                      className="transition-transform duration-500 ease-lux group-hover:-translate-x-1 ltr:-scale-x-100 ltr:group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </motion.a>
            </li>
          );
        })}
      </ul>

      {/* The row reads from the start side, so "previous" sits at the start (the right, in Persian) and points there. */}
      <div className="mx-auto mt-4 flex max-w-[1440px] items-center gap-5 px-6 md:px-12 lg:px-24">
        <button
          type="button"
          onClick={() => go(active - 1)}
          disabled={active === 0}
          aria-label="مجموعه قبلی"
          className="grid size-11 shrink-0 place-items-center rounded-full border border-bronze/45 transition-colors duration-300 hover:bg-crimson/10 disabled:opacity-35"
        >
          <ChevronLeftIcon className="rtl:-scale-x-100" />
        </button>
        <div className="relative h-px flex-1 bg-bronze/30" aria-hidden>
          <span
            className="absolute top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-crimson transition-[inset-inline-start] duration-500 ease-lux"
            style={{
              width: `${100 / COLLECTIONS.length}%`,
              insetInlineStart: `${(active / LAST) * (100 - 100 / COLLECTIONS.length)}%`,
            }}
          />
        </div>
        <button
          type="button"
          onClick={() => go(active + 1)}
          disabled={active === LAST}
          aria-label="مجموعه بعدی"
          className="grid size-11 shrink-0 place-items-center rounded-full border border-bronze/45 transition-colors duration-300 hover:bg-crimson/10 disabled:opacity-35"
        >
          <ChevronLeftIcon className="ltr:-scale-x-100" />
        </button>
      </div>
    </section>
  );
}
