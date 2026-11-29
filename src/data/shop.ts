import { formatNumber } from '@/lib/locale';
import { METALS } from '@/studio/metals';
import type { FloorId, MetalId, ModelParams, Pose, Shot } from '@/studio/types';
import type { Category, OptionValue, Product, Selection, SpecSection } from './types';

/** Pure helpers that turn a product and a selection into prices, labels, specs and studio shots. */

/** Prices stay in US dollars, written the Persian way: the amount, then the currency. */
export const CURRENCY = 'دلار';

/** 1850 → "۱٬۸۵۰ دلار" */
export const formatPrice = (amount: number) => `${formatNumber(amount)} ${CURRENCY}`;

/** Persian list separator. */
const LIST = '، ';

export function chosen(product: Product, selection: Selection, groupId: string): OptionValue | undefined {
  const group = product.options.find((candidate) => candidate.id === groupId);
  return group?.values.find((value) => value.id === selection[groupId]) ?? group?.values[0];
}

export function metalOf(selection: Selection): MetalId {
  const id = selection.metal;
  return id === 'rose' || id === 'platinum' ? id : 'yellow';
}

export function priceOf(product: Product, selection: Selection): number {
  return product.options.reduce(
    (sum, group) => sum + (chosen(product, selection, group.id)?.priceDelta ?? 0),
    product.basePrice,
  );
}

/** True when some combination of options costs more than the base price. */
export function hasPriceRange(product: Product): boolean {
  return product.options.some((group) => group.values.some((value) => value.priceDelta !== 0));
}

export function paramsOf(product: Product, selection: Selection): ModelParams {
  const params: Record<string, number> = {};
  for (const group of product.options) Object.assign(params, chosen(product, selection, group.id)?.params);
  return params;
}

/** Identifies one configured piece, for bag lines. */
export function selectionKey(product: Product, selection: Selection): string {
  return [product.id, ...product.options.map((group) => chosen(product, selection, group.id)?.id)].join('|');
}

/** A ring size is a bare number, so it is named: "طلای رز، سایز ۷" */
export function describeSelection(product: Product, selection: Selection): string {
  return product.options
    .map((group) => {
      const label = chosen(product, selection, group.id)?.label ?? '';
      return group.id === 'size' && product.category === 'rings' ? `سایز ${label}` : label;
    })
    .join(LIST);
}

export function shotFor(product: Product, selection: Selection, pose: Pose, floor: FloorId = 'light'): Shot {
  return {
    model: product.model,
    params: paramsOf(product, selection),
    metal: metalOf(selection),
    floor,
    yaw: pose.yaw,
    pitch: pose.pitch,
    zoom: pose.zoom,
    panY: pose.panY,
    glintX: 0,
    glintY: 0,
  };
}

/** "انگشتر تک‌نگین آفتاب از طلای رز، نمای سه‌رخ" */
export function pictureLabel(product: Product, selection: Selection, viewLabel?: string): string {
  const metal = METALS[metalOf(selection)].label;
  return `${product.name} از ${metal}${viewLabel ? `${LIST}نمای ${viewLabel}` : ''}`;
}

const CARE: Record<Category, { care: string; service: string }> = {
  rings: {
    care: 'آب ولرم، یک قطره صابون و یک برس نرم. برای ورزش و باغبانی درش بیاورید.',
    service: 'اولین تغییر سایز، تا هر وقت که انگشتر را داشته باشید، رایگان است.',
  },
  necklaces: {
    care: 'پیش از کنار گذاشتن، قفل را ببندید تا زنجیر گره نخورد.',
    service: 'تعمیر زنجیر و پرداخت دوباره، به قیمت تمام‌شده و مادام‌العمر.',
  },
  earrings: {
    care: 'پس از هر بار استفاده با پارچه‌ای نرم پاکشان کنید و جفت را کنار هم نگه دارید.',
    service: 'پشت‌گوشی را گم کرده‌اید؟ یکی دیگر رایگان برایتان می‌فرستیم.',
  },
  bracelets: {
    care: 'آخر از همه ببندیدش و اول از همه باز کنید. صاف و دور از قطعه‌های دیگر نگهش دارید.',
    service: 'بازبینی قفل و پرداخت دوباره، به قیمت تمام‌شده و مادام‌العمر.',
  },
};

export function specsOf(product: Product, selection: Selection): SpecSection[] {
  const metal = METALS[metalOf(selection)];
  const sized = product.options
    .filter((group) => group.id !== 'metal')
    .map((group) => {
      const value = chosen(product, selection, group.id);
      // A ring size's detail already names the size ("سایز ۷ آمریکایی، …"), so it stands alone.
      const ringSize = group.id === 'size' && product.category === 'rings';
      return {
        label: group.label,
        value: value ? (ringSize ? value.detail : `${value.label}${LIST}${value.detail}`) : '',
      };
    });
  const care = CARE[product.category];

  return [
    {
      id: 'materials',
      title: 'جنس',
      rows: [
        { label: 'فلز', value: metal.alloy },
        ...product.stones,
        { label: 'انگ', value: `عیار ${formatNumber(Number(metal.fineness))}، کنار نشان سازنده ما` },
      ],
    },
    {
      id: 'dimensions',
      title: 'ابعاد',
      rows: [
        ...sized,
        ...product.dimensions,
        { label: 'وزن', value: `${formatNumber(product.grams * metal.density, 1)} گرم` },
      ],
    },
    {
      id: 'care',
      title: 'ساخت و نگهداری',
      rows: [
        { label: 'ساخت', value: `پس از سفارش، در کارگاه ما در لیون؛ آماده در ${product.leadTime}` },
        { label: 'ارسال', value: 'با پیک بیمه‌شده، تحویل با امضا' },
        { label: 'نگهداری', value: care.care },
        { label: 'خدمات', value: care.service },
      ],
    },
  ];
}
