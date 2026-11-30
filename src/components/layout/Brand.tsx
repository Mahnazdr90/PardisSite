import logo from '@/assets/pardis-logo.png';
import { BRAND } from '@/data/brand';
import { cn } from '@/lib/cn';

interface BrandProps {
  className?: string;
}

/**
 * The company's logo with its name beside it. The logo's own lettering is
 * small at header size, so the name is also set as text: readable at a
 * glance and read out by screen readers (the image itself stays silent).
 * The logo file is the company's artwork recoloured to the site's ink.
 */
export function Brand({ className }: BrandProps) {
  return (
    <span className={cn('flex items-center gap-2.5 md:gap-3', className)}>
      <img src={logo.src} alt="" width={256} height={256} decoding="async" className="size-11 shrink-0 md:size-14" />
      <span className="font-display text-[1.25rem] leading-none font-medium whitespace-nowrap md:text-[1.375rem]">
        {BRAND.name}
      </span>
    </span>
  );
}
