import * as THREE from 'three';
import { buildEnvironment } from './environment';
import { gemLight } from './gem';
import { METALS } from './metals';
import { buildPiece, type Piece } from './models';
import type { FloorId, ModelId, ModelParams, Shot } from './types';

/**
 * The studio: one WebGL context that photographs any piece, in any metal, from
 * any angle, and copies the picture into an ordinary 2D canvas.
 *
 * Every product image on the page is one of those canvases. They are plain DOM
 * elements, so they stack, transform and take part in layout animations like
 * an <img> would, and the page never holds more than one WebGL context.
 */

export type Quality = 'draft' | 'final';

const FIELD_OF_VIEW = 20;
/** A piece of radius 1 fills this share of the frame's height. */
const FILL = 0.8;
const DISTANCE = 1 / FILL / Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
const MAX_BUFFER = 2048;
const MAX_PIECES = 28;
const FRAME_BUDGET_MS = 7;

const FLOORS: Record<FloorId, { color: string; gain: number }> = {
  light: { color: '#c9b9a6', gain: 0.8 },
  burgundy: { color: '#6b1c25', gain: 1.15 },
};

interface Job {
  shot: Shot;
  done?: () => void;
}

const radians = (degrees: number) => (degrees * Math.PI) / 180;

export class Studio {
  private readonly gl = document.createElement('canvas');
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 60);
  private readonly turntable = new THREE.Group();
  private readonly key = new THREE.DirectionalLight('#fff3e2', 2.2);
  private readonly pieces = new Map<string, Piece>();
  private readonly queue = new Map<HTMLCanvasElement, Job>();
  private readonly listeners = new Set<() => void>();
  private readonly metal = new THREE.Color();
  private readonly metalFrom = new THREE.Color();
  private readonly floors = {} as Record<FloorId, THREE.Color>;
  private envs = {} as Record<FloorId, THREE.Texture>;
  private mounted: Piece | null = null;
  private width = 0;
  private height = 0;
  private frame = 0;
  private lost = false;

  /** Resolves once the shaders are compiled, so the first picture does not stall the page. */
  static async create(): Promise<Studio> {
    const studio = new Studio();
    await studio.warmUp();
    return studio;
  }

  private constructor() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.gl,
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(1);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.02;

    this.camera.position.set(0, 0, DISTANCE);
    this.scene.add(this.turntable, this.key);

    for (const id of Object.keys(FLOORS) as FloorId[]) {
      this.floors[id] = new THREE.Color(FLOORS[id].color).multiplyScalar(FLOORS[id].gain);
    }
    this.bake();

    this.gl.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      this.lost = true;
    });
    this.gl.addEventListener('webglcontextrestored', () => {
      this.lost = false;
      this.width = this.height = 0;
      this.bake();
      this.listeners.forEach((listener) => listener());
    });
  }

  /** Renders the light tent into one prefiltered environment map per floor. */
  private bake() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    for (const id of Object.keys(FLOORS) as FloorId[]) {
      const tent = buildEnvironment(FLOORS[id].color, FLOORS[id].gain);
      this.envs[id]?.dispose();
      this.envs[id] = pmrem.fromScene(tent.scene, 0.03).texture;
      tent.dispose();
    }
    pmrem.dispose();
  }

  private async warmUp() {
    // One piece of each material family: plain metal, stones, instanced stones, pearl, engraving.
    const samples: ModelId[] = ['solitaire', 'eternity', 'pearlPendant', 'medallion'];
    const bench = new THREE.Group();
    for (const model of samples) bench.add(this.piece(model, {}).root);
    this.scene.add(bench);
    this.scene.environment = this.envs.light;
    try {
      await this.renderer.compileAsync(this.scene, this.camera);
    } catch {
      // Programs that could not be prepared ahead of time compile on first use.
    }
    this.scene.remove(bench);
  }

  private piece(model: ModelId, params: ModelParams): Piece {
    const key = `${model}:${JSON.stringify(params)}`;
    let piece = this.pieces.get(key);
    if (piece) {
      this.pieces.delete(key);
    } else {
      piece = buildPiece(model, params);
    }
    this.pieces.set(key, piece);

    if (this.pieces.size > MAX_PIECES) {
      for (const [oldKey, old] of this.pieces) {
        if (old === this.mounted || old === piece) continue;
        old.root.removeFromParent();
        old.dispose();
        this.pieces.delete(oldKey);
        break;
      }
    }
    return piece;
  }

  /** Takes the picture now. Returns false if there was nothing to draw into. */
  draw(target: HTMLCanvasElement, shot: Shot, quality: Quality): boolean {
    const targetWidth = target.width;
    const targetHeight = target.height;
    if (this.lost || targetWidth < 2 || targetHeight < 2) return false;
    const ctx = target.getContext('2d');
    if (!ctx) return false;

    // Pictures are rendered larger than the target and scaled down, which smooths the facets inside
    // stones: twice the size for a final picture, and half as much again while a piece is moving on
    // a standard-density screen (dense screens already have the pixels to spare).
    const wanted = quality === 'final' ? 2 : window.devicePixelRatio < 1.5 ? 1.5 : 1;
    const oversample = Math.max(1, Math.min(wanted, MAX_BUFFER / Math.max(targetWidth, targetHeight)));
    const width = Math.max(2, Math.round(targetWidth * oversample));
    const height = Math.max(2, Math.round(targetHeight * oversample));
    if (width !== this.width || height !== this.height) {
      this.renderer.setSize(width, height, false);
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.width = width;
      this.height = height;
    }

    const piece = this.piece(shot.model, shot.params);
    if (piece !== this.mounted) {
      this.mounted?.root.removeFromParent();
      this.turntable.add(piece.root);
      this.mounted = piece;
    }

    const to = METALS[shot.metal];
    this.metal.set(to.render);
    let roughness = to.roughness;
    if (shot.metalFrom && shot.metalMix !== undefined && shot.metalMix < 1) {
      const from = METALS[shot.metalFrom];
      this.metal.copy(this.metalFrom.set(from.render).lerp(this.metal, shot.metalMix));
      roughness = from.roughness + (to.roughness - from.roughness) * shot.metalMix;
    }
    piece.setMetal(this.metal, roughness);

    // Narrow frames fit the piece to their width instead of their height.
    const fit = Math.min(1, this.camera.aspect);
    this.turntable.rotation.set(radians(shot.pitch), radians(shot.yaw), 0, 'XYZ');
    this.turntable.scale.setScalar(shot.zoom * fit);
    this.turntable.position.set(0, shot.panY * fit, 0);

    this.scene.environment = this.envs[shot.floor];
    this.key.position.set(shot.glintX * 5 - 3.2, 4.6 + shot.glintY * 3, 5.5);
    gemLight.uGlint.value.copy(this.key.position).normalize();
    gemLight.uFloor.value.copy(this.floors[shot.floor]);

    this.renderer.render(this.scene, this.camera);

    ctx.clearRect(0, 0, targetWidth, targetHeight);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(this.gl, 0, 0, width, height, 0, 0, targetWidth, targetHeight);
    return true;
  }

  /** Queues a final-quality picture. Several can be pending; a few are taken per frame. */
  request(target: HTMLCanvasElement, shot: Shot, done?: () => void) {
    this.queue.set(target, { shot, done });
    if (!this.frame) this.frame = requestAnimationFrame(this.flush);
  }

  cancel(target: HTMLCanvasElement) {
    this.queue.delete(target);
  }

  private flush = () => {
    this.frame = 0;
    const started = performance.now();
    for (const [target, job] of this.queue) {
      this.queue.delete(target);
      if (this.draw(target, job.shot, 'final')) job.done?.();
      if (performance.now() - started > FRAME_BUDGET_MS) break;
    }
    if (this.queue.size) this.frame = requestAnimationFrame(this.flush);
  };

  /** Calls back when every picture needs retaking (after the GPU context is restored). */
  onInvalidate(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.queue.clear();
    this.listeners.clear();
    this.pieces.forEach((piece) => piece.dispose());
    this.pieces.clear();
    for (const env of Object.values(this.envs)) env.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
