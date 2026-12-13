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

const dates = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium' });
const dateTimes = new Intl.DateTimeFormat(LOCALE, {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Tehran',
});

/** An ISO date as Persians read it, in the Solar Hijri calendar: "۹ آذر ۱۴۰۵". */
export const formatDate = (iso: string) => dates.format(new Date(iso));

/** An ISO timestamp as Persians read it, with Tehran local time. */
export const formatDateTime = (iso: string) => dateTimes.format(new Date(iso));

/** Digits written in Persian, everything else kept: "09121234567" → "۰۹۱۲۱۲۳۴۵۶۷". */
export const persianDigits = (text: string) => text.replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);

/**
 * True when the page runs right to left (set by `dir` on <html>). Layout follows
 * `dir` on its own through logical properties; this is for the few motions that
 * travel sideways, such as the bag sliding in from the page's end edge.
 */
export const RTL = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';

/** +1 toward the page's end edge (right in English, left in Persian), for sideways motion. */
export const TOWARD_END = RTL ? -1 : 1;
