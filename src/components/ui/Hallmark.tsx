import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/locale';

interface HallmarkProps {
  /** Parts per thousand: 750 for 18k gold, 950 for platinum. */
  fineness: string;
  className?: string;
}

const lettering = { fontFamily: 'var(--font-display)' };

/**
 * The two marks struck into every piece: the maker's lozenge and the fineness
 * of the metal. Drawn the way they appear under a loupe, so the stamped letters
 * and digits stay Latin, as they are on the metal; the spoken label is Persian.
 */
export function Hallmark({ fineness, className }: HallmarkProps) {
  return (
    <span
      role="img"
      aria-label={`انگ‌ها: نشان سازنده MA و عیار ${formatNumber(Number(fineness))}`}
      className={cn('inline-flex items-center gap-1.5', className)}
    >
      <svg viewBox="0 0 38 24" className="h-6 w-auto" aria-hidden>
        <path d="M19 1.5 36.5 12 19 22.5 1.5 12Z" fill="none" stroke="currentColor" strokeWidth="1.1" />
        <text x="19" y="15.2" textAnchor="middle" fontSize="7.6" fontWeight="600" letterSpacing="0.8" fill="currentColor" style={lettering}>
          MA
        </text>
      </svg>
      <svg viewBox="0 0 38 24" className="h-6 w-auto" aria-hidden>
        <rect x="1.5" y="4" width="35" height="16" rx="8" fill="none" stroke="currentColor" strokeWidth="1.1" />
        <text x="19" y="15.2" textAnchor="middle" fontSize="8.2" fontWeight="600" letterSpacing="0.6" fill="currentColor" style={lettering}>
          {fineness}
        </text>
      </svg>
    </span>
  );
}
