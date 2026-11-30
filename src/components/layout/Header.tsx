import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useState, type MouseEvent } from 'react';
import logoLight from '@/assets/pardis-logo-light.png';
import { useScrollTo } from '@/components/layout/SmoothScroll';
import { HeartIcon, SearchIcon } from '@/components/ui/icons';
import { BRAND, SECTIONS } from '@/data/brand';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/locale';
import { useShop } from '@/state/ShopProvider';
import { SPRING } from '@/theme/motion';

function Count({ value }: { value: number }) {
  return (
    <motion.span
      key={value}
      aria-hidden
      initial={{ scale: 0.4 }}
      animate={{ scale: 1 }}
      transition={SPRING.pop}
      className="grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-petal px-1 text-[0.6875rem] leading-none font-bold text-crimson tabular-nums"
    >
      {formatNumber(value)}
    </motion.span>
  );
}

interface HeaderProps {
  onSearch(): void;
}

/**
 * The design's header: a thin outlined bar floating over the hero, with the
 * logo at the start, the four sections in the middle, and search at the end.
 * Once the page moves, the bar fills with crimson so it stays readable over
 * the cream bands. The heart (saved pieces) stands where the design shows a
 * language switch; the site is Persian only for now.
 */
export function Header({ onSearch }: HeaderProps) {
  const { saved, setFilter, setShowAll } = useShop();
  const scrollTo = useScrollTo();
  const { scrollY } = useScroll();
  const [raised, setRaised] = useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => setRaised(latest > 24));

  const go = (selector: string) => (event: MouseEvent) => {
    event.preventDefault();
    scrollTo(selector);
  };

  const showSaved = () => {
    setFilter('saved');
    setShowAll(true);
    scrollTo('#new');
  };

  return (
    <header className="on-dark fixed inset-x-0 top-0 z-40 px-3 pt-3 text-petal md:px-6 md:pt-5 lg:px-10">
      <div
        className={cn(
          'relative mx-auto flex h-16 max-w-[1360px] items-center justify-between rounded-2xl border ps-3 pe-2 transition-[background-color,border-color,box-shadow] duration-500 md:h-[4.75rem] md:ps-5 md:pe-3',
          raised ? 'border-petal/15 bg-crimson/95 shadow-float backdrop-blur-xl' : 'border-petal/35 bg-crimson/0',
        )}
      >
        <a href="#top" onClick={go('#top')} aria-label={BRAND.name} className="rounded-lg">
          <img src={logoLight.src} alt="" width={400} height={317} className="h-11 w-auto md:h-14" />
        </a>

        <nav aria-label="بخش‌ها" className="absolute left-1/2 hidden -translate-x-1/2 gap-9 text-[0.9375rem] md:flex lg:gap-12">
          {SECTIONS.map((link) => (
            <a key={link.href} href={link.href} onClick={go(link.href)} className="link-underline whitespace-nowrap">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center">
          <button
            type="button"
            onClick={onSearch}
            aria-label="جستجو در قطعه‌ها"
            className="grid size-11 place-items-center rounded-full transition-colors duration-300 hover:bg-petal/10"
          >
            <SearchIcon />
          </button>
          <span aria-hidden className="mx-1 h-6 w-px bg-petal/35" />
          <button
            type="button"
            onClick={showSaved}
            aria-label={`نمایش پسندیده‌ها (${formatNumber(saved.size)})`}
            className="flex h-11 items-center gap-1.5 rounded-full px-3 transition-colors duration-300 hover:bg-petal/10"
          >
            <HeartIcon />
            {saved.size > 0 && <Count value={saved.size} />}
          </button>
        </div>
      </div>
    </header>
  );
}
