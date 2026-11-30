import type { MouseEvent } from 'react';
import logoLight from '@/assets/pardis-logo-light.png';
import { useScrollTo } from '@/components/layout/SmoothScroll';
import { BRAND, SECTIONS } from '@/data/brand';

/** The design's footer: the four sections after a short rule, and the logo at the end side. */
export function Footer() {
  const scrollTo = useScrollTo();
  const go = (selector: string) => (event: MouseEvent) => {
    event.preventDefault();
    scrollTo(selector);
  };

  return (
    <footer className="on-dark border-t border-petal/15 bg-crimson text-petal">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center gap-8 px-6 py-10 md:flex-row md:justify-between md:px-12 md:py-12 lg:px-24">
        <nav aria-label="بخش‌ها" className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 md:gap-x-10">
          <span aria-hidden className="hidden h-8 w-px bg-petal/30 md:block" />
          {SECTIONS.map((link) => (
            <a key={link.href} href={link.href} onClick={go(link.href)} className="link-underline text-[0.9375rem] text-petal/85">
              {link.label}
            </a>
          ))}
        </nav>
        <a href="#top" onClick={go('#top')} className="rounded-lg">
          <img src={logoLight.src} alt={BRAND.name} width={400} height={317} loading="lazy" className="h-16 w-auto md:h-20" />
        </a>
      </div>
    </footer>
  );
}
