import { motion, useReducedMotion, useScroll } from 'motion/react';
import { useRef } from 'react';
import { Wave } from '@/components/layout/Wave';
import { Hallmark } from '@/components/ui/Hallmark';
import { MaskedText } from '@/components/ui/MaskedText';

/** How a piece is made. It is a real sequence, so the steps are numbered. */
const STEPS = [
  { title: 'Carved', body: 'Every design starts as a wax model, cut at the bench to a tenth of a millimeter.' },
  { title: 'Cast', body: 'We pour recycled 18k gold or platinum in small batches, six pieces at a time.' },
  { title: 'Set', body: 'Stones are seated under a loupe, claw by claw, by one setter from start to finish.' },
  { title: 'Marked', body: 'After polishing, each piece is assayed and struck with its fineness and our lozenge.' },
];

export function AtelierSection() {
  const steps = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();
  // A thread that runs down beside the steps as they are read.
  const { scrollYProgress } = useScroll({ target: steps, offset: ['start 78%', 'end 58%'] });

  return (
    <>
      <Wave className="bg-ivory text-burgundy" />
      <section id="atelier" aria-labelledby="atelier-title" className="on-dark bg-burgundy text-ivory">
        <div className="mx-auto grid max-w-[1440px] gap-y-14 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-5">
            <MaskedText
              as="h2"
              id="atelier-title"
              lines={['Four pairs', 'of hands,', 'one small mark.']}
              className="type-section"
              inView
            />
            <p className="mt-8 max-w-[26rem] text-ivory/75">
              Nothing here is made ahead of time. When you order, your piece goes onto a bench in Lyon and stays with
              the same four people until it is finished.
            </p>
            <div className="mt-10 flex items-center gap-4 text-camel">
              <Hallmark fineness="750" className="shrink-0" />
              <p className="max-w-[17rem] text-sm text-ivory/65">
                Our lozenge and the fineness of the metal, struck inside every piece.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <ol ref={steps} className="relative">
              <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-ivory/15" />
              <motion.span
                aria-hidden
                className="absolute inset-y-0 left-0 w-px origin-top bg-camel"
                style={{ scaleY: reduced ? 1 : scrollYProgress }}
              />
              {STEPS.map((step, index) => (
                <li
                  key={step.title}
                  className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-line-light py-8 pl-6 first:pt-0 last:border-b-0 last:pb-0 md:grid-cols-[5rem_1fr] md:pl-10"
                >
                  <span className="font-display text-[2.5rem] leading-none font-light text-camel md:text-[3.25rem]">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-[1.625rem] md:text-[2rem]">{step.title}</h3>
                    <p className="mt-2 max-w-[28rem] text-ivory/75">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <Wave className="bg-stone text-burgundy" flip />
    </>
  );
}
