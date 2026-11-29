/**
 * The storefront is written in Persian and laid out right to left. Numbers are
 * shown in Persian digits with Persian separators (۱٬۸۵۰ and ۲٫۵).
 */

export const LOCALE = 'fa-IR';

const formatters = new Map<number, Intl.NumberFormat>();

/** 1850 → "۱٬۸۵۰"; with `fractionDigits`, 2.6 → "۲٫۶". */
export function formatNumber(value: number, fractionDigits = 0): string {
  let formatter = formatters.get(fractionDigits);
  if (!formatter) {
    formatter = new Intl.NumberFormat(LOCALE, {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });
    formatters.set(fractionDigits, formatter);
  }
  return formatter.format(value);
}

/** The current year in the Persian (Solar Hijri) calendar, in Persian digits. */
export const currentYear = () => new Intl.DateTimeFormat(LOCALE, { year: 'numeric' }).format(new Date());

/**
 * True when the page runs right to left (set by `dir` on <html>). Layout follows
 * `dir` on its own through logical properties; this is for the few motions that
 * travel sideways, such as the bag sliding in from the page's end edge.
 */
export const RTL = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';

/** +1 toward the page's end edge (right in English, left in Persian), for sideways motion. */
export const TOWARD_END = RTL ? -1 : 1;
