import { MaskedText } from '@/components/ui/MaskedText';

/**
 * The cream band under the hero: the house's line, with the name in spaced
 * Latin capitals between two rules. Tracking suits the Latin capitals; the
 * Persian line is never spaced out.
 */
export function StatementSection() {
  return (
    <section
      id="statement"
      aria-labelledby="statement-title"
      className="bg-parchment px-6 py-20 text-center text-crimson md:py-28"
    >
      <MaskedText
        as="h2"
        id="statement-title"
        lines={['میراث هنر پارسی،', 'بازآفریده برای امروز.']}
        className="type-statement"
        inView
      />
      <div aria-hidden className="mt-8 flex items-center justify-center gap-5 md:mt-10 md:gap-8">
        <span className="h-px w-16 bg-bronze/35 sm:w-28 md:w-44" />
        <span dir="ltr" className="text-[0.6875rem] font-medium tracking-[0.5em] whitespace-nowrap text-bronze md:text-[0.75rem]">
          PARDIS JAVAHERIAN
        </span>
        <span className="h-px w-16 bg-bronze/35 sm:w-28 md:w-44" />
      </div>
    </section>
  );
}
