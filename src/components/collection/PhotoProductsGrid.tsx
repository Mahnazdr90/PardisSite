import Image from 'next/image';
import { BASE_PATH } from '@/lib/route';
import { formatNumber } from '@/lib/locale';
import type { PhotoProduct } from '@/data/photo-products';

export function PhotoProductsGrid({ products }: { products: readonly PhotoProduct[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
      {products.map((product) => (
        <li key={product.id} className="min-w-0">
          <article className="h-full rounded-2xl border border-line bg-ivory p-3 shadow-ambient">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-white">
              <Image
                src={BASE_PATH + product.image}
                alt={'محصول ' + product.code + (product.version ? '، نسخهٔ ' + product.version : '')}
                width={product.width}
                height={product.height}
                sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
                loading="lazy"
                unoptimized
                className="absolute inset-0 size-full object-contain p-2"
              />
            </div>
            <div className="mt-3 space-y-1.5 text-center text-[0.875rem]">
              <p>
                <span className="text-taupe">کد </span>
                <bdi dir="ltr" className="font-semibold tabular-nums text-crimson">
                  {product.code}{product.version ? '-' + product.version : ''}
                </bdi>
              </p>
              <p className="text-ink">وزن {formatNumber(product.weightGrams)} گرم</p>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}

