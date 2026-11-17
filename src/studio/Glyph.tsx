import type { ModelId } from './types';

type Family = 'ring' | 'necklace' | 'earrings' | 'bracelet';

const FAMILY: Record<ModelId, Family> = {
  solitaire: 'ring',
  bezelRing: 'ring',
  eternity: 'ring',
  band: 'ring',
  pearlPendant: 'necklace',
  medallion: 'necklace',
  bezelPendant: 'necklace',
  hoops: 'earrings',
  pearlDrops: 'earrings',
  studs: 'earrings',
  cuff: 'bracelet',
  tennis: 'bracelet',
};

const PATHS: Record<Family, string> = {
  ring: 'M50 38a22 22 0 1 0 0 44a22 22 0 0 0 0-44Zm-9-14h18l6 8l-15 12l-15-12Z',
  necklace: 'M22 16c4 30 16 42 28 46c12-4 24-16 28-46M50 62v6m0 0a8 8 0 1 0 0 16a8 8 0 0 0 0-16Z',
  earrings: 'M33 30a15 15 0 1 0 0 30a15 15 0 0 0 0-30Zm34 0a15 15 0 1 0 0 30a15 15 0 0 0 0-30Z',
  bracelet: 'M50 30c-19 0-32 9-32 20s13 20 32 20s32-9 32-20s-13-20-32-20Zm0 9c-14 0-23 5-23 11s9 11 23 11s23-5 23-11s-9-11-23-11Z',
};

/** Line art shown in place of a rendered piece when WebGL is unavailable. */
export function Glyph({ model }: { model: ModelId }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 size-full p-[18%] text-camel">
      <path d={PATHS[FAMILY[model]]} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
