import type { MetalId } from './types';

export interface Metal {
  label: string;
  /** How the alloy is written in a spec sheet. */
  alloy: string;
  /** Parts per thousand, as struck in the hallmark (in Western digits, as on the metal itself). */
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
    label: 'طلای زرد',
    alloy: 'طلای زرد ۱۸ عیار، بازیافتی',
    fineness: '750',
    swatch: '#DDB871',
    render: '#F8D58C',
    roughness: 0.08,
    density: 1,
  },
  rose: {
    label: 'طلای رز',
    alloy: 'طلای رز ۱۸ عیار، بازیافتی',
    fineness: '750',
    swatch: '#DFA98F',
    render: '#F7CFC0',
    roughness: 0.08,
    density: 0.97,
  },
  platinum: {
    label: 'پلاتین',
    alloy: 'پلاتین با عیار ۹۵۰',
    fineness: '950',
    swatch: '#D3D0CB',
    render: '#E2E5E9',
    roughness: 0.07,
    density: 1.34,
  },
};
