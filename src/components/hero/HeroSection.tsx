import { motion } from 'motion/react';
import type { MouseEvent } from 'react';
import heroImage from '@/assets/placeholders/hero.jpg';
import { useScrollTo } from '@/components/layout/SmoothScroll';
import { ArrowDownIcon, ArrowLeftIcon } from '@/components/ui/icons';
import { MaskedText } from '@/components/ui/MaskedText';
import { findCollection, HERO_COLLECTION } from '@/data/collections';
import { collectionHref } from '@/lib/route';
import { useCollectionNav } from '@/state/CollectionNav';
import { EASE, TIMING } from '@/theme/motion';

const featured = findCollection(HERO_COLLECTION);

const enter = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { ...TIMING.enter, delay },
});

/**
 * HeroSection, after the design: the first screen in crimson, the words on the
 * start side and the photograph on the end side, fading into the crimson
 * behind the words. On phones the photograph fills the screen and the words
 * sit over its lower half.
 *
 * The photograph is a placeholder: a still from the atelier film, standing in
 * until the design's own hero photograph arrives (src/assets/placeholders).
 * The line above the headline names the collection it shows
 * (HERO_COLLECTION), and "مشاهده مجموعه" opens that collection's page.
 */
export function HeroSection() {
  const scrollTo = useScrollTo();
  const collections = useCollectionNav();

  const go = (selector: string) => (event: MouseEvent) => {
    event.preventDefault();
    scrollTo(selector);
  };

  const openFeatured = (event: MouseEvent<HTMLAnchorElement>) => {
    // A click that asks for a new tab or window keeps the link's own behaviour.
    if (!featured || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    collections.open(featured.id);
  };

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="on-dark relative isolate flex min-h-[100svh] items-end overflow-hidden bg-crimson text-petal md:items-center"
    >
      <motion.div
        aria-hidden
        className="absolute inset-0 md:start-auto md:w-[64%]"
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.6, ease: EASE }}
      >
        <img src={heroImage.src} alt="" className="size-full object-cover" />
        <div className="absolute inset-0 hidden from-crimson via-crimson/45 via-25% to-transparent to-60% md:block ltr:bg-linear-to-r rtl:bg-linear-to-l" />
        <div className="absolute inset-0 bg-linear-to-t from-crimson via-crimson/75 via-45% to-crimson/10 md:hidden" />
      </motion.div>

      <div className="relative mx-auto w-full max-w-[1440px] px-6 pt-32 pb-24 md:px-12 md:pb-20 lg:px-24">
        <div className="max-w-[30rem]">
          {featured && (
            <motion.p {...enter(0.25)} className="text-[1.0625rem] text-petal/70 md:text-[1.25rem]">
              مجموعهٔ {featured.name}
            </motion.p>
          )}
          <MaskedText
            as="h1"
            id="hero-title"
            lines={['در امتدادِ', 'درخشش']}
            className="type-hero mt-2 md:mt-4"
            delay={0.35}
          />
          <motion.p {...enter(0.8)} className="mt-6 text-[1.0625rem] leading-[1.95] text-petal/85 md:mt-8 md:text-[1.1875rem]">
            فرم‌های روان و جزئیات ظریف،
            <br />
            در مجموعه‌ای از طلای ۱۸ عیار.
          </motion.p>
          <motion.a
            {...enter(0.95)}
            href={featured ? collectionHref(featured.id) : '#collections'}
            onClick={featured ? openFeatured : go('#collections')}
            className="group mt-10 inline-flex items-center gap-3 text-[1.0625rem] font-medium md:mt-14"
          >
            <span className="link-underline">مشاهده مجموعه</span>
            {/* Forward points the way the line reads: left in Persian. */}
            <ArrowLeftIcon className="transition-transform duration-500 ease-lux group-hover:-translate-x-1 ltr:-scale-x-100 ltr:group-hover:translate-x-1" />
          </motion.a>
        </div>
      </div>

      <motion.a
        href="#statement"
        onClick={go('#statement')}
        aria-label="رفتن به بخش بعد"
        className="absolute bottom-4 left-1/2 grid size-11 -translate-x-1/2 place-items-center rounded-full text-petal/80 transition-colors duration-300 hover:text-petal md:bottom-6"
        {...enter(1.3)}
      >
        <ArrowDownIcon />
      </motion.a>
    </section>
  );
}
