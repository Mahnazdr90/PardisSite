import { MaskedText } from '@/components/ui/MaskedText';

const SERVICES = [
  {
    title: 'Resizing, on us',
    body: 'Fingers change. Your first resize is free, for as long as you own the ring.',
  },
  {
    title: 'Insured delivery',
    body: 'Sent by courier and insured in full, in a walnut case worth keeping.',
  },
  {
    title: 'Repairs for life',
    body: 'Send it back whenever it needs us. We re-polish, re-tip and restring at cost.',
  },
];

export function CareSection() {
  return (
    <section id="care" aria-labelledby="care-title" className="bg-stone">
      <div className="mx-auto max-w-[1440px] px-5 pt-14 pb-24 md:px-10 md:pt-16 md:pb-32">
        <MaskedText as="h2" id="care-title" lines={['After it is yours']} className="type-section" inView />
        <dl className="mt-12 grid border-t border-line-strong md:mt-16 md:grid-cols-3">
          {SERVICES.map((service) => (
            <div
              key={service.title}
              className="border-b border-line-strong py-8 md:border-b-0 md:border-l md:py-10 md:pr-8 md:pl-8 md:first:border-l-0 md:first:pl-0"
            >
              <dt className="font-display text-[1.625rem] leading-tight font-medium tracking-[-0.01em]">
                {service.title}
              </dt>
              <dd className="mt-3 max-w-[22rem] text-taupe">{service.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
