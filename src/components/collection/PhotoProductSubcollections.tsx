import Image from 'next/image';
import { ArrowLeftIcon } from '@/components/ui/icons';
import { BASE_PATH } from '@/lib/route';
import { formatNumber } from '@/lib/locale';
import type { PhotoProduct } from '@/data/photo-products';

export interface PhotoProductSubcollection {
  name: string;
  products: readonly PhotoProduct[];
}

export function PhotoProductSubcollections({
  groups,
  onSelect,
}: {
  groups: readonly PhotoProductSubcollection[];
  onSelect(name: string): void;
}) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
      {groups.map((group) => {
        const cover = group.products[0];
        return (
          <li key={group.name}>
            <button
              type="button"
              onClick={() => onSelect(group.name)}
              aria-label={`نمایش ${group.name}، ${formatNumber(group.products.length)} محصول`}
              className="group w-full rounded-2xl border border-line bg-ivory p-3 text-start shadow-ambient transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-crimson"
            >
              <span className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-white">
                <Image
                  src={BASE_PATH + cover.image}
                  alt=""
                  width={cover.width}
                  height={cover.height}
                  sizes="(min-width: 768px) 33vw, 50vw"
                  loading="lazy"
                  unoptimized
                  className="absolute inset-0 size-full object-contain p-2 transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </span>
              <span className="mt-3 flex items-center justify-between gap-2 text-[0.9375rem] font-semibold text-crimson">
                <span>{group.name}</span>
                <ArrowLeftIcon width={16} height={16} className="shrink-0 rtl:-scale-x-100" />
              </span>
              <span className="mt-1 block text-[0.8125rem] text-taupe">
                {formatNumber(group.products.length)} محصول
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
