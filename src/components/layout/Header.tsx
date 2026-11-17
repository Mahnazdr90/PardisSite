import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useState, type MouseEvent } from 'react';
import { useScrollTo } from '@/components/layout/SmoothScroll';
import { BagIcon, HeartIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import { useShop } from '@/state/ShopProvider';
import { SPRING } from '@/theme/motion';

const LINKS = [
  { href: '#collection', label: 'Collection' },
  { href: '#atelier', label: 'Atelier' },
  { href: '#care', label: 'Care' },
];

function Count({ value }: { value: number }) {
  return (
    <motion.span
      key={value}
      aria-hidden
      initial={{ scale: 0.4 }}
      animate={{ scale: 1 }}
      transition={SPRING.pop}
      className="grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-burgundy px-1 text-[0.6875rem] leading-none font-semibold text-ivory tabular-nums"
    >
      {value}
    </motion.span>
  );
}

export function Header() {
  const { count, saved, openBag, setFilter } = useShop();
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
    scrollTo('#collection');
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div
        aria-hidden
        className={cn(
          'absolute inset-0 border-b border-line bg-ivory/80 backdrop-blur-xl transition-opacity duration-500',
          raised ? 'opacity-100' : 'opacity-0',
        )}
      />
      <div className="relative mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:h-20 md:px-10">
        <a href="#top" onClick={go('#top')} className="font-display text-[1.375rem] font-medium tracking-[-0.01em]">
          Maison Aurèle
        </a>

        <nav aria-label="Sections" className="absolute left-1/2 hidden -translate-x-1/2 gap-10 text-[0.9375rem] md:flex">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} onClick={go(link.href)} className="link-underline">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="-mr-2 flex items-center">
          <button
            type="button"
            onClick={showSaved}
            aria-label={`Show saved pieces (${saved.size})`}
            className="relative flex h-11 items-center gap-1.5 rounded-full px-3 transition-colors duration-300 hover:bg-ink/5"
          >
            <HeartIcon />
            {saved.size > 0 && <Count value={saved.size} />}
          </button>
          <button
            type="button"
            onClick={openBag}
            aria-label={`Open your bag (${count})`}
            className="relative flex h-11 items-center gap-1.5 rounded-full px-3 transition-colors duration-300 hover:bg-ink/5"
          >
            <BagIcon />
            <span aria-hidden className="hidden text-[0.9375rem] sm:inline">
              Bag
            </span>
            {count > 0 && <Count value={count} />}
          </button>
        </div>
      </div>
    </header>
  );
}
