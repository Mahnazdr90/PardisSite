import { METALS } from '@/studio/metals';
import type { FloorId, MetalId, ModelParams, Pose, Shot } from '@/studio/types';
import type { Category, OptionValue, Product, Selection, SpecSection } from './types';

/** Pure helpers that turn a product and a selection into prices, labels, specs and studio shots. */

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export const formatPrice = (amount: number) => usd.format(amount);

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

/** "Rose gold, size 7" */
export function describeSelection(product: Product, selection: Selection): string {
  return product.options
    .map((group) => {
      const label = chosen(product, selection, group.id)?.label ?? '';
      return group.id === 'size' && product.category === 'rings' ? `size ${label}` : label;
    })
    .join(', ');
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

/** "Solène Solitaire in rose gold, three-quarter view" */
export function pictureLabel(product: Product, selection: Selection, viewLabel?: string): string {
  const metal = METALS[metalOf(selection)].label.toLowerCase();
  return `${product.name} in ${metal}${viewLabel ? `, ${viewLabel.toLowerCase()} view` : ''}`;
}

const CARE: Record<Category, { care: string; service: string }> = {
  rings: {
    care: 'Warm water, a drop of soap and a soft brush. Take it off for the gym and the garden.',
    service: 'Your first resize is free, for as long as you own the ring.',
  },
  necklaces: {
    care: 'Fasten the clasp before you put it away so the chain cannot knot.',
    service: 'Chain repairs and re-polishing at cost, for life.',
  },
  earrings: {
    care: 'Wipe with a soft cloth after wearing, and keep the pair together.',
    service: 'Lost a back? We send a replacement free.',
  },
  bracelets: {
    care: 'Put it on last and take it off first. Store it flat, away from other pieces.',
    service: 'Clasp checks and re-polishing at cost, for life.',
  },
};

export function specsOf(product: Product, selection: Selection): SpecSection[] {
  const metal = METALS[metalOf(selection)];
  const sized = product.options
    .filter((group) => group.id !== 'metal')
    .map((group) => {
      const value = chosen(product, selection, group.id);
      return { label: group.label, value: value ? `${value.label}, ${value.detail.toLowerCase()}` : '' };
    });
  const care = CARE[product.category];

  return [
    {
      id: 'materials',
      title: 'Materials',
      rows: [
        { label: 'Metal', value: metal.alloy },
        ...product.stones,
        { label: 'Hallmark', value: `${metal.fineness}, beside our maker's mark` },
      ],
    },
    {
      id: 'dimensions',
      title: 'Dimensions',
      rows: [
        ...sized,
        ...product.dimensions,
        { label: 'Weight', value: `${(product.grams * metal.density).toFixed(1)} g` },
      ],
    },
    {
      id: 'care',
      title: 'Care and origin',
      rows: [
        { label: 'Made', value: `To order in our Lyon atelier, ready in ${product.leadTime}` },
        { label: 'Delivery', value: 'Insured courier, signed for on arrival' },
        { label: 'Care', value: care.care },
        { label: 'Service', value: care.service },
      ],
    },
  ];
}
