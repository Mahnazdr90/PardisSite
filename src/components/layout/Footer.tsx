import type { MouseEvent } from 'react';
import { useScrollTo } from '@/components/layout/SmoothScroll';

const LINKS = [
  { href: '#collection', label: 'Collection' },
  { href: '#atelier', label: 'Atelier' },
  { href: '#care', label: 'Care' },
];

export function Footer() {
  const scrollTo = useScrollTo();
  const go = (selector: string) => (event: MouseEvent) => {
    event.preventDefault();
    scrollTo(selector);
  };

  return (
    <footer className="on-dark rounded-t-panel bg-ink text-ivory">
      <div className="mx-auto max-w-[1440px] px-5 pt-20 pb-10 md:px-10 md:pt-28">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="type-section">Maison Aurèle</p>
            <p className="mt-6 max-w-[22rem] text-ivory/70">
              Fine jewelry made to order in Lyon, in recycled gold and stones we can trace.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-sans text-sm font-medium tracking-normal text-ivory/55">Visit</h2>
            <address className="mt-4 text-[0.9375rem] leading-relaxed not-italic">
              12 rue des Capucins
              <br />
              69001 Lyon, France
              <br />
              By appointment, Tuesday to Saturday
            </address>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-sans text-sm font-medium tracking-normal text-ivory/55">Explore</h2>
            <ul className="mt-4 space-y-2 text-[0.9375rem]">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} onClick={go(link.href)} className="link-underline">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[0.9375rem] text-ivory/70">atelier@maison-aurele.example</p>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-2 border-t border-line-light pt-6 text-sm text-ivory/55 md:flex-row md:justify-between">
          <p>© 2026 Maison Aurèle</p>
          <p>A concept storefront. Pieces, prices and people are sample data.</p>
        </div>
      </div>
    </footer>
  );
}
