import * as THREE from 'three';
import { CROWN, PAVILION, gemGeometry, gemMaterial, type Cut } from './gem';
import type { ModelId, ModelParams, StoneId } from './types';

/**
 * The pieces themselves, modelled from a handful of jeweller's parts: bands,
 * claws, bezels, stones, pearls and chain. Dimensions are in millimetres; each
 * builder also says how to frame the piece, and `buildPiece` normalises it so
 * the studio can treat every piece as a unit sphere on a turntable.
 */

const TAU = Math.PI * 2;
const UP = new THREE.Vector3(0, 1, 0);
const RING_INNER = 8.3;

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export interface Piece {
  readonly root: THREE.Group;
  setMetal(color: THREE.Color, roughness: number): void;
  dispose(): void;
}

interface Draft {
  group: THREE.Group;
  /** The point to frame, and how far the piece reaches from it. */
  center: THREE.Vector3;
  radius: number;
}

interface Disposable {
  dispose(): void;
}

let pearlMaterial: THREE.MeshPhysicalMaterial | null = null;

function pearl(): THREE.MeshPhysicalMaterial {
  pearlMaterial ??= new THREE.MeshPhysicalMaterial({
    // A touch darker than a pearl looks, so the highlights have somewhere to go.
    color: '#eadfcf',
    roughness: 0.17,
    metalness: 0,
    // Nacre is far glossier than a plain dielectric; a high index gives it that luster.
    ior: 2.3,
    // A sharp coat over a softer body: the small bright highlight inside the broad one.
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    sheen: 0.5,
    sheenColor: '#ffe1d8',
    sheenRoughness: 0.4,
    iridescence: 0.35,
    iridescenceIOR: 1.5,
    envMapIntensity: 1.15,
  });
  return pearlMaterial;
}

/** One piece's toolbox. It owns what it hands out, so a piece is disposed as a unit. */
class Bench {
  readonly metal = new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: 0.15 });
  readonly metals: THREE.MeshStandardMaterial[] = [this.metal];
  private readonly owned: Disposable[] = [this.metal];
  private sphere: THREE.SphereGeometry | null = null;

  own<T extends Disposable>(resource: T): T {
    this.owned.push(resource);
    return resource;
  }

  mesh(geometry: THREE.BufferGeometry, material: THREE.Material = this.metal): THREE.Mesh {
    return new THREE.Mesh(this.own(geometry), material);
  }

  private unitSphere(): THREE.SphereGeometry {
    this.sphere ??= this.own(new THREE.SphereGeometry(1, 24, 16));
    return this.sphere;
  }

  ball(at: THREE.Vector3, radius: number, squash = 1): THREE.Mesh {
    const mesh = new THREE.Mesh(this.unitSphere(), this.metal);
    mesh.position.copy(at);
    mesh.scale.set(radius, radius * squash, radius);
    return mesh;
  }

  private instanced(geometry: THREE.BufferGeometry, material: THREE.Material, matrices: THREE.Matrix4[]) {
    const mesh = this.own(new THREE.InstancedMesh(geometry, material, matrices.length));
    matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  }

  instances(geometry: THREE.BufferGeometry, matrices: THREE.Matrix4[]): THREE.InstancedMesh {
    return this.instanced(this.own(geometry), this.metal, matrices);
  }

  beads(matrices: THREE.Matrix4[]): THREE.InstancedMesh {
    return this.instanced(this.unitSphere(), this.metal, matrices);
  }

  stone(kind: StoneId, cut: Cut, radius: number): THREE.Mesh {
    const mesh = new THREE.Mesh(gemGeometry(cut), gemMaterial(kind, cut));
    mesh.scale.setScalar(radius);
    return mesh;
  }

  stones(kind: StoneId, cut: Cut, matrices: THREE.Matrix4[]): THREE.InstancedMesh {
    return this.instanced(gemGeometry(cut), gemMaterial(kind, cut), matrices);
  }

  /** A second metal that carries an engraving. It follows the piece's metal colour. */
  engraved(bump: THREE.Texture, depth: number): THREE.MeshStandardMaterial {
    const material = this.own(
      new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: 0.2, bumpMap: this.own(bump), bumpScale: depth }),
    );
    this.metals.push(material);
    return material;
  }

  dispose() {
    this.owned.forEach((resource) => resource.dispose());
  }
}

// ── Parts ────────────────────────────────────────────────────────────────────

interface BandSpec {
  inner: number;
  thickness: number;
  width: number;
  /** 2 is a round court profile; higher values square the section off. */
  power?: number;
  segments?: number;
  start?: number;
  arc?: number;
}

/** A band whose hole runs along Z. Angle 0 is the bottom of the band, PI the top. */
function bandGeometry({ inner, thickness, width, power = 2.2, segments = 128, start = 0, arc = TAU }: BandSpec) {
  const section: THREE.Vector2[] = [];
  const steps = 40;
  const middle = inner + thickness / 2;
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI + (i / steps) * TAU;
    const c = Math.cos(a);
    const s = Math.sin(a);
    section.push(
      new THREE.Vector2(
        middle + (thickness / 2) * Math.sign(c) * Math.abs(c) ** (2 / power),
        (width / 2) * Math.sign(s) * Math.abs(s) ** (2 / power),
      ),
    );
  }
  const geometry = new THREE.LatheGeometry(section, segments, start, arc);
  geometry.rotateX(Math.PI / 2);
  return geometry;
}

/** A closed cup that holds a stone of radius `g`. It opens along +Y; the rim is at `height`. */
function bezelGeometry(g: number, height: number, base: number) {
  const outer = g + 0.55;
  const section = [
    [0.001, 0],
    [base, 0],
    [outer, height - 0.55],
    [outer, height - 0.14],
    [outer - 0.12, height],
    [g - 0.1, height],
    [g - 0.24, height - 0.14],
    [g - 0.24, height - 0.42],
    [0.001, height - 0.42],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(section, 72);
}

function rod(b: Bench, from: THREE.Vector3, to: THREE.Vector3, r0: number, r1: number): THREE.Mesh {
  const axis = to.clone().sub(from);
  const length = axis.length();
  const mesh = b.mesh(new THREE.CylinderGeometry(r1, r0, length, 16, 1, true));
  mesh.position.copy(from).addScaledVector(axis, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, axis.normalize());
  return mesh;
}

/** A torus whose hole runs along the given axis. */
function loop(b: Bench, radius: number, wire: number, axis: 'x' | 'y' | 'z', segments = 64): THREE.Mesh {
  const mesh = b.mesh(new THREE.TorusGeometry(radius, wire, 14, segments));
  if (axis === 'x') mesh.rotation.y = Math.PI / 2;
  if (axis === 'y') mesh.rotation.x = Math.PI / 2;
  return mesh;
}

interface ClawSpec {
  claws: number;
  footRadius: number;
  footY: number;
  rail?: boolean;
}

/** Claws for a stone whose girdle sits at y = 0: up from the foot, then folded over the crown. */
function clawSetting(b: Bench, g: number, { claws, footRadius, footY, rail = false }: ClawSpec): THREE.Group {
  const group = new THREE.Group();
  const kneeRadius = g * 1.04;
  const kneeY = -0.08 * g;
  for (let i = 0; i < claws; i++) {
    const a = ((i + 0.5) / claws) * TAU;
    const out = v(Math.cos(a), 0, Math.sin(a));
    const foot = out.clone().multiplyScalar(footRadius).setY(footY);
    const knee = out.clone().multiplyScalar(kneeRadius).setY(kneeY);
    const tip = out.clone().multiplyScalar(g * 0.87).setY(0.21 * g);
    group.add(rod(b, foot, knee, 0.3, 0.26), b.ball(knee, 0.26), rod(b, knee, tip, 0.26, 0.21), b.ball(tip, 0.25, 0.8));
  }
  if (rail) {
    const at = 0.56;
    const ring = loop(b, footRadius + (kneeRadius - footRadius) * at, 0.16, 'y');
    ring.position.y = footY + (kneeY - footY) * at;
    group.add(ring);
  }
  return group;
}

/** Cable chain along a path: oval links, each turned a quarter against the last. */
function chain(b: Bench, path: THREE.Vector3[], link = 0.72, wire = 0.165): THREE.InstancedMesh {
  const long = link * 1.32;
  const pitch = 2 * (long - wire) - 0.12;

  const lengths = [0];
  for (let i = 1; i < path.length; i++) lengths.push(lengths[i - 1] + path[i].distanceTo(path[i - 1]));
  const total = lengths[lengths.length - 1];

  const geometry = new THREE.TorusGeometry(link, wire, 8, 20);
  geometry.scale(1.32, 1, 1);

  const matrices: THREE.Matrix4[] = [];
  const toViewer = v(0, 0, 1);
  let segment = 1;
  for (let i = 0; (i + 0.5) * pitch < total; i++) {
    const at = (i + 0.5) * pitch;
    while (lengths[segment] < at) segment++;
    const a = path[segment - 1];
    const c = path[segment];
    const t = (at - lengths[segment - 1]) / (lengths[segment] - lengths[segment - 1]);
    const along = c.clone().sub(a).normalize();
    const face = toViewer.clone().addScaledVector(along, -toViewer.dot(along)).normalize();
    const side = new THREE.Vector3().crossVectors(face, along);
    const basis = new THREE.Matrix4();
    if (i % 2 === 0) basis.makeBasis(along, side, face);
    else basis.makeBasis(along, face, side.negate());
    basis.setPosition(a.clone().lerp(c, t));
    matrices.push(basis);
  }
  return b.instances(geometry, matrices);
}

/** One side of a necklace, rising from the pendant and out of frame. */
function strand(side: 1 | -1): THREE.Vector3[] {
  const points: THREE.Vector3[] = [];
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    points.push(v(side * 40 * (0.8 * t + 0.2 * t * t), 0.2 + 62 * t ** 1.08, -7 * t * t));
  }
  return points;
}

/** Hangs `pendant` (which reaches `drop` below the origin) on a chain and frames it. */
function necklace(b: Bench, pendant: THREE.Object3D, drop: number): Draft {
  const group = new THREE.Group();
  group.add(pendant, chain(b, strand(-1)), chain(b, strand(1)));
  const radius = 17;
  return { group, center: v(0, -drop + radius * 0.62, 0), radius };
}

/** A bail the chain runs through, with its top at the origin. */
function bail(b: Bench): THREE.Mesh {
  const mesh = loop(b, 1.25, 0.3, 'x', 40);
  mesh.position.y = -1.3;
  return mesh;
}

function coinGeometry(radius: number, thickness: number) {
  const section: THREE.Vector2[] = [];
  const steps = 14;
  const half = thickness / 2;
  const face = radius - 0.9;
  for (let i = 0; i <= steps; i++) section.push(new THREE.Vector2(Math.max(0.001, face * (i / steps)), -half + 0.12));
  section.push(
    new THREE.Vector2(radius - 0.55, -half),
    new THREE.Vector2(radius - 0.12, -half + 0.1),
    new THREE.Vector2(radius, 0),
    new THREE.Vector2(radius - 0.12, half - 0.1),
    new THREE.Vector2(radius - 0.55, half),
  );
  for (let i = steps; i >= 0; i--) section.push(new THREE.Vector2(Math.max(0.001, face * (i / steps)), half - 0.12));
  return new THREE.LatheGeometry(section, 120);
}

/** Height map for the medallion: fine rays on both faces, clear of the centre and the rim. */
function sunburst(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const rays = 72;
  const step = canvas.width / rays;
  for (const [top, bottom] of [
    [10, 50],
    [78, 118],
  ]) {
    for (let i = 0; i < rays; i++) {
      const ray = ctx.createLinearGradient(i * step, 0, (i + 1) * step, 0);
      ray.addColorStop(0, '#3a3a3a');
      ray.addColorStop(0.5, '#d2d2d2');
      ray.addColorStop(1, '#3a3a3a');
      ctx.fillStyle = ray;
      ctx.fillRect(i * step, top, step, bottom - top);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

// ── Rings ────────────────────────────────────────────────────────────────────

function solitaire(b: Bench, p: ModelParams): Draft {
  const g = p.gem ?? 2.85;
  const top = RING_INNER + 1.5;
  const girdle = top + 0.35 + PAVILION * g;
  const crown = girdle + CROWN * g;

  const head = clawSetting(b, g, { claws: 6, footRadius: 0.8, footY: -(PAVILION * g + 0.45), rail: true });
  head.position.y = girdle;
  const stone = b.stone('diamond', 'brilliant', g);
  stone.position.y = girdle;

  const group = new THREE.Group();
  group.add(
    b.mesh(bandGeometry({ inner: RING_INNER, thickness: 1.5, width: 1.9, power: 2.2 })),
    b.ball(v(0, top - 0.15, 0), 1.05, 0.5),
    head,
    stone,
  );
  return { group, center: v(0, (crown - top) / 2, 0), radius: (crown + top) / 2 + 0.7 };
}

function bezelRing(b: Bench): Draft {
  const g = 3.05;
  const top = RING_INNER + 1.7;
  const base = top - 0.35;
  const height = PAVILION * g + 0.5;
  const girdle = base + height - 0.3;
  const crown = girdle + CROWN * g;

  const cup = b.mesh(bezelGeometry(g, height, g * 0.62));
  cup.position.y = base;
  const stone = b.stone('garnet', 'brilliant', g);
  stone.position.y = girdle;

  const group = new THREE.Group();
  group.add(b.mesh(bandGeometry({ inner: RING_INNER, thickness: 1.7, width: 3.3, power: 2.3 })), cup, stone);
  return { group, center: v(0, (crown - top) / 2, 0), radius: (crown + top) / 2 + 0.7 };
}

function eternity(b: Bench): Draft {
  const top = RING_INNER + 1.5;
  const size = 0.92;
  const count = 11;
  const pitch = (2 * size * 1.06) / (top + 0.2);
  const turn = new THREE.Quaternion();
  const still = new THREE.Quaternion();

  const stones: THREE.Matrix4[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i - (count - 1) / 2) * pitch;
    const out = v(Math.sin(a), Math.cos(a), 0);
    turn.setFromUnitVectors(UP, out);
    stones.push(new THREE.Matrix4().compose(out.multiplyScalar(top + 0.22), turn, v(size, size, size)));
  }

  const beads: THREE.Matrix4[] = [];
  for (let i = 0; i <= count; i++) {
    const a = (i - count / 2) * pitch;
    for (const side of [-1, 1]) {
      const at = v(Math.sin(a), Math.cos(a), 0).multiplyScalar(top + 0.4).setZ(side * 0.78);
      beads.push(new THREE.Matrix4().compose(at, still, v(0.27, 0.27, 0.27)));
    }
  }

  const group = new THREE.Group();
  group.add(
    b.mesh(bandGeometry({ inner: RING_INNER, thickness: 1.5, width: 2.3, power: 3 })),
    b.stones('diamond', 'single', stones),
    b.beads(beads),
  );
  return { group, center: v(0, 0.3, 0), radius: top + 1.3 };
}

function band(b: Bench, p: ModelParams): Draft {
  const group = new THREE.Group();
  group.add(b.mesh(bandGeometry({ inner: RING_INNER, thickness: 1.75, width: p.width ?? 3, power: 2 })));
  return { group, center: v(), radius: RING_INNER + 1.75 + 1 };
}

// ── Necklaces ────────────────────────────────────────────────────────────────

function pearlPendant(b: Bench, p: ModelParams): Draft {
  const r = p.pearl ?? 4;
  const y = -3.2 - r;

  const cap = b.mesh(new THREE.SphereGeometry(r + 0.14, 40, 8, 0, TAU, 0, 0.5));
  cap.position.y = y;
  const bead = new THREE.Mesh(b.own(new THREE.SphereGeometry(r, 64, 40)), pearl());
  bead.position.y = y;

  const pendant = new THREE.Group();
  pendant.add(bail(b), rod(b, v(0, -2.5, 0), v(0, -3.3, 0), 0.34, 0.52), cap, bead);
  return necklace(b, pendant, 3.2 + 2 * r);
}

function medallion(b: Bench): Draft {
  const radius = 7.2;
  const thickness = 1.15;
  const y = -3 - radius;

  const coin = b.mesh(coinGeometry(radius, thickness), b.engraved(sunburst(), 1.4));
  coin.rotation.x = Math.PI / 2;
  coin.position.y = y;

  const stone = b.stone('diamond', 'single', 0.85);
  stone.rotation.x = Math.PI / 2;
  stone.position.set(0, y, thickness / 2 - 0.3);
  const collar = loop(b, 1, 0.15, 'z', 40);
  collar.position.set(0, y, thickness / 2 - 0.1);

  const eye = loop(b, 0.75, 0.2, 'z', 28);
  eye.position.y = -2.75;

  const pendant = new THREE.Group();
  pendant.add(bail(b), eye, coin, stone, collar);
  return necklace(b, pendant, 3 + 2 * radius);
}

function bezelPendant(b: Bench): Draft {
  const g = 2.7;
  const height = PAVILION * g + 0.45;
  const y = -2.9 - (g + 0.55);

  const stone = b.stone('emerald', 'brilliant', g);
  stone.position.y = height - 0.3;
  const setting = new THREE.Group();
  setting.add(b.mesh(bezelGeometry(g, height, g * 0.5)), stone);
  setting.rotation.x = Math.PI / 2;
  setting.position.set(0, y, -height / 2);

  const eye = loop(b, 0.7, 0.2, 'z', 28);
  eye.position.y = -2.7;

  const pendant = new THREE.Group();
  pendant.add(bail(b), eye, setting);
  return necklace(b, pendant, 2.9 + 2 * (g + 0.55));
}

// ── Earrings ─────────────────────────────────────────────────────────────────

function hoops(b: Bench, p: ModelParams): Draft {
  const r = p.r ?? 10;
  const wire = 0.95;
  const group = new THREE.Group();

  const left = b.mesh(new THREE.TorusGeometry(r, wire, 20, 128));
  left.rotation.y = 0.35;
  left.position.x = -(0.94 * r + 0.7);
  const right = b.mesh(new THREE.TorusGeometry(r, wire, 20, 128));
  right.rotation.y = -0.8;
  right.position.x = 0.7 * r + 0.7;
  group.add(left, right);

  return { group, center: v(-0.24 * r, 0, 0), radius: 1.64 * r + 1.8 };
}

function pearlDrops(b: Bench, p: ModelParams): Draft {
  const r = p.pearl ?? 3.6;
  const hug = 4.1;
  const wire = 0.78;
  const pearlY = -hug - wire - 2.2 - r;
  const sphere = b.own(new THREE.SphereGeometry(r, 56, 36));
  const group = new THREE.Group();

  for (const side of [-1, 1]) {
    const eye = loop(b, 0.85, 0.2, 'x', 28);
    eye.position.y = -hug - wire - 0.55;
    const cap = b.mesh(new THREE.SphereGeometry(r + 0.13, 36, 8, 0, TAU, 0, 0.52));
    cap.position.y = pearlY;
    const bead = new THREE.Mesh(sphere, pearl());
    bead.position.y = pearlY;

    const ear = new THREE.Group();
    ear.add(
      b.mesh(new THREE.TorusGeometry(hug, wire, 16, 80)),
      eye,
      rod(b, v(0, pearlY + r + 0.8, 0), v(0, pearlY + r - 0.1, 0), 0.28, 0.44),
      cap,
      bead,
    );
    ear.position.x = side * (hug + 2.6);
    ear.rotation.y = side * -0.45;
    group.add(ear);
  }

  const top = hug + wire;
  const bottom = pearlY - r;
  return { group, center: v(0, (top + bottom) / 2, 0), radius: Math.max(2 * hug + 4, (top - bottom) / 2 + 0.9) };
}

function studs(b: Bench, p: ModelParams): Draft {
  const g = p.gem ?? 2.05;
  const depth = PAVILION * g + 0.5;
  const group = new THREE.Group();

  for (const { x, yaw } of [
    { x: -(g + 0.8), yaw: 0.24 },
    { x: g + 0.8, yaw: -0.24 },
  ]) {
    // Built with the table looking up, then turned to face the viewer.
    const stud = new THREE.Group();
    stud.add(
      clawSetting(b, g, { claws: 4, footRadius: 0.55, footY: -depth }),
      b.stone('diamond', 'brilliant', g),
      b.ball(v(0, -depth, 0), 0.78, 0.5),
      rod(b, v(0, -depth, 0), v(0, -depth - 5.5, 0), 0.4, 0.4),
      b.ball(v(0, -depth - 5.5, 0), 0.4),
    );
    stud.rotation.x = Math.PI / 2;

    const ear = new THREE.Group();
    ear.add(stud);
    ear.position.x = x;
    ear.rotation.y = yaw;
    group.add(ear);
  }

  return { group, center: v(0, 0, -2), radius: 2 * g + 2.4 };
}

// ── Bracelets ────────────────────────────────────────────────────────────────

/**
 * Bracelets are modelled like rings (hole along Z) and then laid flat, so the
 * turntable spins them the way they would turn on a table. The bottom of the
 * ring shape (angle 0) ends up nearest the viewer.
 */
function laidFlat(shape: THREE.Group, radius: number): Draft {
  shape.rotation.x = -Math.PI / 2;
  const group = new THREE.Group();
  group.add(shape);
  return { group, center: v(), radius };
}

function cuff(b: Bench): Draft {
  const inner = 27;
  const thickness = 2.4;
  const gap = 0.9;
  const middle = inner + thickness / 2;

  const shape = new THREE.Group();
  shape.add(
    b.mesh(
      bandGeometry({ inner, thickness, width: 3.6, power: 2.4, segments: 180, start: gap / 2, arc: TAU - gap }),
    ),
  );
  for (const side of [-1, 1]) {
    const a = (side * gap) / 2;
    shape.add(b.ball(v(Math.sin(a) * middle, -Math.cos(a) * middle, 0), 2.4));
  }
  shape.scale.set(1.1, 0.9, 1);
  return laidFlat(shape, (inner + thickness) * 1.1 + 1.6);
}

function tennis(b: Bench): Draft {
  const radius = 27;
  const count = 46;
  const size = 1.5;
  const turn = new THREE.Quaternion();
  const still = new THREE.Quaternion();

  const stones: THREE.Matrix4[] = [];
  const seats: THREE.Matrix4[] = [];
  const claws: THREE.Matrix4[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU;
    const out = v(Math.sin(a), Math.cos(a), 0);
    const along = v(Math.cos(a), -Math.sin(a), 0);
    turn.setFromUnitVectors(UP, out);
    stones.push(new THREE.Matrix4().compose(out.clone().multiplyScalar(radius + 1.2), turn, v(size, size, size)));
    seats.push(new THREE.Matrix4().compose(out.clone().multiplyScalar(radius + 0.5), turn, v(1, 1, 1)));
    for (const i2 of [-1, 1]) {
      for (const k of [-1, 1]) {
        const at = out
          .clone()
          .multiplyScalar(radius + 1.48)
          .addScaledVector(along, i2 * 1.02)
          .setZ(k * 1.02);
        claws.push(new THREE.Matrix4().compose(at, still, v(0.34, 0.34, 0.34)));
      }
    }
  }

  const shape = new THREE.Group();
  shape.add(
    b.mesh(bandGeometry({ inner: radius - 1, thickness: 1, width: 2.7, power: 3.2, segments: 180 })),
    b.instances(new THREE.CylinderGeometry(1.72, 1.4, 1.4, 8), seats),
    b.stones('diamond', 'single', stones),
    b.beads(claws),
  );
  shape.scale.set(1.08, 0.94, 1);
  return laidFlat(shape, (radius + 2.2) * 1.08 + 1.2);
}

// ── Registry ─────────────────────────────────────────────────────────────────

const BUILDERS: Record<ModelId, (bench: Bench, params: ModelParams) => Draft> = {
  solitaire,
  bezelRing,
  eternity,
  band,
  pearlPendant,
  medallion,
  bezelPendant,
  hoops,
  pearlDrops,
  studs,
  cuff,
  tennis,
};

export function buildPiece(model: ModelId, params: ModelParams): Piece {
  const bench = new Bench();
  const draft = BUILDERS[model](bench, params);

  draft.group.position.copy(draft.center).negate();
  const root = new THREE.Group();
  root.add(draft.group);
  root.scale.setScalar(1 / draft.radius);

  return {
    root,
    setMetal(color, roughness) {
      for (const material of bench.metals) {
        material.color.copy(color);
        material.roughness = roughness;
      }
    },
    dispose() {
      bench.dispose();
    },
  };
}
