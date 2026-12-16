import heritageImage from '@/assets/placeholders/heritage.jpg';
import standardImage from '@/assets/placeholders/standard.jpg';
import { MaskedText } from '@/components/ui/MaskedText';

/**
 * "روایت پردیس": the two bands that tell the house's story, as the design
 * lays them out. A photograph on the start side and the words on the end
 * side; on phones the photograph comes first. The photographs are
 * placeholders cut from the design image.
 */
export function StorySection() {
  return (
    <div id="story">
      <section aria-labelledby="standard-title" className="on-dark grid bg-crimson text-petal md:grid-cols-2">
        <div className="relative min-h-[17rem] md:min-h-[32rem]">
          <img src={standardImage.src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover [mask-image:linear-gradient(to_bottom,black_55%,transparent)] md:ltr:[mask-image:linear-gradient(to_left,transparent,black_40%)] md:rtl:[mask-image:linear-gradient(to_right,transparent,black_40%)]" />
        </div>
        <div className="flex flex-col justify-center px-6 py-14 md:px-14 md:py-20 lg:px-20">
          <MaskedText
            as="h2"
            id="standard-title"
            lines={['نخستین دارنده', 'نشان استاندارد', 'در شرق کشور']}
            className="type-statement"
            inView
          />
          <p className="mt-6 text-[1.125rem] text-petal/85 md:text-[1.25rem]">کیفیت، بخشی از هویت ماست.</p>
          <span aria-hidden className="mt-10 block h-px w-full max-w-[26rem] bg-petal/55" />
        </div>
      </section>

      <section aria-labelledby="heritage-title" className="grid bg-parchment-light text-crimson md:grid-cols-2">
        <div className="relative min-h-[15rem] md:min-h-[26rem]">
          {/* The photograph melts into the cream toward the words: downward on phones, sideways from tablets up. */}
          <img
            src={heritageImage.src}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover [mask-image:linear-gradient(to_bottom,black_55%,transparent)] md:ltr:[mask-image:linear-gradient(to_left,transparent,black_40%)] md:rtl:[mask-image:linear-gradient(to_right,transparent,black_40%)]"
          />
        </div>
        <div className="flex items-center px-6 pt-4 pb-16 md:px-14 md:py-20 lg:px-20">
          <MaskedText
            as="h2"
            id="heritage-title"
            lines={['از نسلی به نسل دیگر،', 'با نگاهی به امروز.']}
            className="type-statement font-bold"
            inView
          />
        </div>
      </section>
    </div>
  );
}
