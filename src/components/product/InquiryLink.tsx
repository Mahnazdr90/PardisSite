import { ArrowLeftIcon } from '@/components/ui/icons';
import { contactLink } from '@/data/brand';
import { describeSelection } from '@/data/shop';
import type { Product, Selection } from '@/data/types';
import { cn } from '@/lib/cn';

interface InquiryLinkProps {
  product: Product;
  selection: Selection;
  className?: string;
}

/**
 * Where the shop had "Add to Bag": a message to the company about this piece,
 * with the chosen metal and sizes already in the subject line.
 */
export function InquiryLink({ product, selection, className }: InquiryLinkProps) {
  return (
    <a
      href={contactLink(`استعلام: ${product.name}، ${describeSelection(product, selection)}`)}
      className={cn(
        'flex h-14 items-center justify-between rounded-full bg-crimson px-7 text-[0.9375rem] font-medium text-petal transition-colors duration-300 hover:bg-ink',
        className,
      )}
    >
      استعلام این قطعه
      {/* Forward points the way Persian reads: to the left. */}
      <ArrowLeftIcon className="ltr:-scale-x-100" />
    </a>
  );
}
