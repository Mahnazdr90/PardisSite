/**
 * Shared vocabulary between the storefront and the studio renderer.
 * Nothing here imports three.js, so UI code can use these types without
 * pulling the renderer into the main bundle.
 */

export type MetalId = 'yellow' | 'rose' | 'platinum';

export type StoneId = 'diamond' | 'garnet' | 'emerald';

/**
 * What the piece stands over; it tints the reflections from below. Each floor
 * costs a baked environment at start-up, so only the one in use is defined.
 */
export type FloorId = 'light';

export type ModelId =
  | 'solitaire'
  | 'bezelRing'
  | 'eternity'
  | 'band'
  | 'pearlPendant'
  | 'medallion'
  | 'bezelPendant'
  | 'hoops'
  | 'pearlDrops'
  | 'studs'
  | 'cuff'
  | 'tennis';

/** Geometry-affecting options (stone radius, band width …), in millimetres. */
export type ModelParams = Readonly<Record<string, number>>;

/** Where the piece sits on the turntable. Angles are in degrees. */
export interface Pose {
  yaw: number;
  pitch: number;
  /** 1 frames the whole piece. */
  zoom: number;
  /** Vertical framing offset, in piece radii. */
  panY: number;
}

/** Everything the studio needs to take one picture. */
export interface Shot extends Pose {
  model: ModelId;
  params: ModelParams;
  metal: MetalId;
  /** While a metal change animates: the metal being left, and progress 0..1 toward `metal`. */
  metalFrom?: MetalId;
  metalMix?: number;
  floor: FloorId;
  /** Pointer-driven key light, each axis -1..1. */
  glintX: number;
  glintY: number;
}
