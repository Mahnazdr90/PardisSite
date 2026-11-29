import { ArrowLeftIcon } from '@/components/ui/icons';
import { MaskedText } from '@/components/ui/MaskedText';
import { BRAND, contactLink } from '@/data/brand';

/** The closing band on crimson velvet: an invitation to work together, and a way to write. */
export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="on-dark velvet flex flex-col items-center px-6 py-20 text-center text-petal md:py-28"
    >
      <MaskedText
        as="h2"
        id="contact-title"
        lines={['آغاز یک همکاری ماندگار']}
        className="type-statement font-medium"
        inView
      />
      <a href={contactLink(`همکاری با ${BRAND.name}`)} className="group mt-8 inline-flex items-center gap-3 text-[1.0625rem] font-medium">
        <span className="link-underline">ارتباط با پردیس</span>
        <ArrowLeftIcon className="transition-transform duration-500 ease-lux group-hover:-translate-x-1 ltr:-scale-x-100 ltr:group-hover:translate-x-1" />
      </a>
    </section>
  );
}
