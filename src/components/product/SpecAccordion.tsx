import { AnimatePresence, motion } from 'motion/react';
import { useId, useState } from 'react';
import type { SpecSection } from '@/data/types';
import { cn } from '@/lib/cn';
import { EASE, TIMING } from '@/theme/motion';

interface SpecAccordionProps {
  sections: SpecSection[];
}

/**
 * Materials, dimensions, care and origin. One section is open at a time; rows
 * whose value depends on the chosen options re-enter when that value changes.
 */
export function SpecAccordion({ sections }: SpecAccordionProps) {
  const baseId = useId();
  const [open, setOpen] = useState<string | null>(sections[0]?.id ?? null);

  return (
    <div className="border-t border-line-strong">
      {sections.map((section) => {
        const expanded = open === section.id;
        const buttonId = `${baseId}-${section.id}-button`;
        const panelId = `${baseId}-${section.id}-panel`;
        return (
          <div key={section.id} className="border-b border-line-strong">
            <h2 className="font-sans tracking-normal">
              <button
                id={buttonId}
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? null : section.id)}
                className="flex h-16 w-full items-center justify-between text-left text-[0.9375rem] font-medium"
              >
                {section.title}
                <span aria-hidden className="relative block size-4">
                  <span className="absolute top-1/2 left-0 h-px w-full bg-ink" />
                  <span
                    className={cn(
                      'absolute top-1/2 left-0 h-px w-full bg-ink transition-transform duration-500 ease-lux',
                      expanded ? 'rotate-0' : 'rotate-90',
                    )}
                  />
                </span>
              </button>
            </h2>
            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="overflow-hidden"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.55, ease: EASE }}
                >
                  <dl className="grid grid-cols-[7.5rem_1fr] gap-x-4 gap-y-3 pb-7 text-[0.9375rem]">
                    {section.rows.map((row) => (
                      <div key={row.label} className="contents">
                        <dt className="text-taupe">{row.label}</dt>
                        <motion.dd
                          key={row.value}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={TIMING.quick}
                        >
                          {row.value}
                        </motion.dd>
                      </div>
                    ))}
                  </dl>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
