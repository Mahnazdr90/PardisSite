import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/locale';

interface HallmarkProps {
  /** Parts per thousand: 750 for 18k gold, 950 for platinum. */
  fineness: string;
  className?: string;
}

const lettering = { fontFamily: 'var(--font-display)' };

/**
 * The fineness mark struck into every piece, drawn the way it appears under a
 * loupe: the digits stay Latin, as they are on the metal; the spoken label is
 * Persian. A maker's mark can sit beside it once the company's own is supplied.
 */
export function Hallmark({ fineness, className }: HallmarkProps) {
  return (
    <span
      role="img"
      aria-label={`انگ عیار ${formatNumber(Number(fineness))}`}
      className={cn('inline-flex items-center', className)}
    >
      <svg viewBox="0 0 38 24" className="h-6 w-auto" aria-hidden>
        <rect x="1.5" y="4" width="35" height="16" rx="8" fill="none" stroke="currentColor" strokeWidth="1.1" />
        <text x="19" y="15.2" textAnchor="middle" fontSize="8.2" fontWeight="600" letterSpacing="0.6" fill="currentColor" style={lettering}>
          {fineness}
        </text>
      </svg>
    </span>
  );
}
