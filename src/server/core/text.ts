/**
 * Cleaning what people type. Persian keyboards produce Persian or Arabic
 * digits, Arabic yeh and kaf, and stray half-spaces; everything is stored in
 * one form so the same number, code or name always matches itself.
 */

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

export function toLatinDigits(text: string): string {
  return text.replace(/[۰-۹٠-٩]/g, (digit) => {
    const persian = PERSIAN_DIGITS.indexOf(digit);
    return String(persian >= 0 ? persian : ARABIC_DIGITS.indexOf(digit));
  });
}

export function toPersianDigits(text: string): string {
  return text.replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

/**
 * An Iranian mobile number in the form 09xxxxxxxxx, from any of the ways it is
 * usually written (+98 912 …, 0098…, 912…, with spaces or dashes), or null.
 */
export function normalizeMobile(input: string): string | null {
  const compact = toLatinDigits(input).replace(/[\s\-().]/g, '');
  const match = /^(?:\+98|0098|98|0)?(9\d{9})$/.exec(compact);
  return match ? `0${match[1]}` : null;
}

/** A name or note: Persian letter forms, single spaces, and at most `max` characters. */
export function cleanText(input: unknown, max: number): string {
  return String(input ?? '')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\t\r ]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .trim()
    .slice(0, max);
}

/** A referral code as stored: Latin capitals and digits, without spaces or dashes. */
export function normalizeCode(input: unknown): string {
  return toLatinDigits(String(input ?? ''))
    .toUpperCase()
    .replace(/[\s-]/g, '');
}

/** A password as compared: digits typed on a Persian keyboard count the same as Latin ones. */
export function normalizePassword(input: unknown): string {
  return toLatinDigits(String(input ?? '')).normalize('NFKC');
}
