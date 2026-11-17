import type { ModelId, ModelParams, Pose } from '@/studio/types';

export type Category = 'rings' | 'necklaces' | 'earrings' | 'bracelets';

/** The pastel a card warms to on hover, and the colour of the piece's stage. */
export type Tint = 'blush' | 'sage' | 'cream';

export interface OptionValue {
  id: string;
  label: string;
  /** Added to the base price when chosen. */
  priceDelta: number;
  /** One plain fact about this choice, shown beside the selector. */
  detail: string;
  /** Geometry this choice changes on the rendered piece. */
  params?: ModelParams;
}

export interface OptionGroup {
  /** `metal` is special: it recolours the piece. Every other group is free-form. */
  id: string;
  label: string;
  values: OptionValue[];
}

/** Chosen value id for each option group, keyed by group id. */
export type Selection = Readonly<Record<string, string>>;

export interface View extends Pose {
  id: string;
  label: string;
}

export interface SpecRow {
  label: string;
  value: string;
}

export interface SpecSection {
  id: 'materials' | 'dimensions' | 'care';
  title: string;
  rows: SpecRow[];
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  /** One line, shown on cards. */
  summary: string;
  description: string;
  basePrice: number;
  tint: Tint;
  model: ModelId;
  options: OptionGroup[];
  defaults: Selection;
  views: View[];
  /** Weight in grams when made in 18k yellow gold. */
  grams: number;
  /** Rows that do not depend on the chosen options. */
  stones: SpecRow[];
  dimensions: SpecRow[];
  /** Working days from order to dispatch. */
  leadTime: string;
}
