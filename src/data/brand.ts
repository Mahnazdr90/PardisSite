/** The company, as it is named across the site, and how to reach it. */
export const BRAND = {
  /** Pardis Javaherian, in the order of the logo: پردیس above, جواهریان below. */
  name: 'پردیس جواهریان',
  /** Sample address kept from the concept store until the real one is supplied. */
  email: 'atelier@maison-aurele.example',
};

/** The homepage's sections, in the design's order, for the header and footer. */
export const SECTIONS = [
  { href: '#collections', label: 'مجموعه‌ها' },
  { href: '#featured', label: 'محصولات برگزیده' },
  { href: '#story', label: 'روایت پردیس' },
  { href: '#contact', label: 'ارتباط با ما' },
];

/** A mail link to the company, with an optional subject line. */
export function contactLink(subject?: string): string {
  return `mailto:${BRAND.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
}
