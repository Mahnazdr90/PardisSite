import type { MetalId } from './types';

export interface Metal {
  label: string;
  /** How the alloy is written in a spec sheet. */
  alloy: string;
  /** Parts per thousand, as struck in the hallmark. */
  fineness: string;
  /** Flat colour for UI swatches. */
  swatch: string;
  /** Reflectance colour for the renderer. */
  render: string;
  roughness: number;
  /** Mass relative to 18k yellow gold. */
  density: number;
}

export const METALS: Record<MetalId, Metal> = {
  yellow: {
    label: 'Yellow gold',
    alloy: '18k yellow gold, recycled',
    fineness: '750',
    swatch: '#DDB871',
    render: '#F8D58C',
    roughness: 0.08,
    density: 1,
  },
  rose: {
    label: 'Rose gold',
    alloy: '18k rose gold, recycled',
    fineness: '750',
    swatch: '#DFA98F',
    render: '#F7CFC0',
    roughness: 0.08,
    density: 0.97,
  },
  platinum: {
    label: 'Platinum',
    alloy: '950 platinum',
    fineness: '950',
    swatch: '#D3D0CB',
    render: '#E2E5E9',
    roughness: 0.07,
    density: 1.34,
  },
};
