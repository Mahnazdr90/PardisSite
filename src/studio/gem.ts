import * as THREE from 'three';
import type { StoneId } from './types';

/**
 * Faceted stones.
 *
 * A cut is described as a set of half-spaces (one plane per facet). The mesh is
 * the intersection of those half-spaces, and the same planes are handed to the
 * fragment shader, which follows each view ray into the stone, bounces it off
 * the inside of the facets until it escapes, and looks up what it sees in a
 * small procedural light tent. That is what makes a brilliant look like a
 * brilliant: a mosaic of light and dark that shifts as the stone turns.
 */

const DEG = Math.PI / 180;
const MAX_PLANES = 64;

export type Cut = 'brilliant' | 'single';

interface Plane {
  n: THREE.Vector3;
  w: number;
}

const TABLE = 0.56;
const CROWN_ANGLE = 34.5;
const PAVILION_ANGLE = 40.9;

/** Crown height and pavilion depth of the brilliant, for a girdle radius of 1. */
export const CROWN = (1 - TABLE) * Math.tan(CROWN_ANGLE * DEG);
export const PAVILION = Math.tan(PAVILION_ANGLE * DEG);

/** A ring of `count` facets tilted `tilt` degrees off the axis, passing through the point (r, y). */
function tier(count: number, azimuth: number, tilt: number, side: 1 | -1, r: number, y: number): Plane[] {
  const s = Math.sin(tilt * DEG);
  const c = Math.cos(tilt * DEG);
  const planes: Plane[] = [];
  for (let i = 0; i < count; i++) {
    const a = (azimuth + (360 / count) * i) * DEG;
    planes.push({ n: new THREE.Vector3(Math.cos(a) * s, side * c, Math.sin(a) * s), w: s * r + side * c * y });
  }
  return planes;
}

const CUTS: Record<Cut, () => Plane[]> = {
  /** The 57-facet round brilliant: table, 8 bezels, 8 stars, 16 upper girdles, 8 mains, 16 lower girdles. */
  brilliant() {
    const chord = Math.cos(11.25 * DEG);
    return [
      { n: new THREE.Vector3(0, 1, 0), w: CROWN },
      ...tier(8, 0, CROWN_ANGLE, 1, 1, 0),
      ...tier(8, 22.5, 22, 1, TABLE * Math.cos(22.5 * DEG), CROWN),
      ...tier(16, 11.25, 41.5, 1, chord, 0),
      ...tier(8, 0, PAVILION_ANGLE, -1, 1, 0),
      ...tier(16, 11.25, 42.4, -1, chord, 0),
    ];
  },
  /** The 17-facet single cut used for small accent stones. */
  single() {
    const girdle = 0.96;
    return [
      { n: new THREE.Vector3(0, 1, 0), w: (girdle - 0.58) * Math.tan(33 * DEG) },
      ...tier(8, 0, 33, 1, girdle, 0),
      ...tier(8, 0, 41, -1, girdle, 0),
    ];
  },
};

/** Clips a polygon to the inside of a plane (Sutherland–Hodgman). */
function clip(polygon: THREE.Vector3[], plane: Plane): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  const epsilon = 1e-7;
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const da = plane.n.dot(a) - plane.w;
    const db = plane.n.dot(b) - plane.w;
    if (da <= epsilon) out.push(a);
    if ((da < -epsilon && db > epsilon) || (da > epsilon && db < -epsilon)) {
      out.push(a.clone().lerp(b, da / (da - db)));
    }
  }
  return out;
}

/** Builds the flat-shaded convex solid bounded by `planes`. */
function solid(planes: Plane[]): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const reach = 6;

  planes.forEach((plane, index) => {
    const n = plane.n;
    const helper = Math.abs(n.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const u = new THREE.Vector3().crossVectors(helper, n).normalize();
    const v = new THREE.Vector3().crossVectors(n, u);
    const origin = n.clone().multiplyScalar(plane.w);

    let facet = [
      [-reach, -reach],
      [reach, -reach],
      [reach, reach],
      [-reach, reach],
    ].map(([a, b]) => origin.clone().addScaledVector(u, a).addScaledVector(v, b));

    for (let other = 0; other < planes.length && facet.length >= 3; other++) {
      if (other !== index) facet = clip(facet, planes[other]);
    }
    if (facet.length < 3) return;

    for (let i = 1; i < facet.length - 1; i++) {
      for (const point of [facet[0], facet[i], facet[i + 1]]) {
        positions.push(point.x, point.y, point.z);
        normals.push(n.x, n.y, n.z);
      }
    }
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.computeBoundingSphere();
  return geometry;
}

const planeCache = new Map<Cut, Plane[]>();
const geometryCache = new Map<Cut, THREE.BufferGeometry>();
const materialCache = new Map<string, THREE.ShaderMaterial>();

function planesOf(cut: Cut): Plane[] {
  let planes = planeCache.get(cut);
  if (!planes) planeCache.set(cut, (planes = CUTS[cut]()));
  return planes;
}

/** Unit-radius stone geometry. Shared by every piece; never disposed per piece. */
export function gemGeometry(cut: Cut): THREE.BufferGeometry {
  let geometry = geometryCache.get(cut);
  if (!geometry) geometryCache.set(cut, (geometry = solid(planesOf(cut))));
  return geometry;
}

/** Light shared by every stone; the studio updates it before each picture. */
export const gemLight = {
  uFloor: { value: new THREE.Color('#b9aa98') },
  uGlint: { value: new THREE.Vector3(0, 0.5, 0.86) },
};

interface Look {
  ior: number;
  dispersion: number;
  /** Absorption per unit of path length, per channel. */
  absorb: [number, number, number];
  gain: number;
  /** Strength of the surface reflection. Coloured stones keep it low so the body colour reads. */
  mirror: number;
}

const LOOKS: Record<StoneId, Look> = {
  diamond: { ior: 2.417, dispersion: 0.05, absorb: [0, 0.004, 0.012], gain: 1, mirror: 1 },
  garnet: { ior: 1.77, dispersion: 0.02, absorb: [0.2, 3.6, 2.9], gain: 1.45, mirror: 0.4 },
  emerald: { ior: 1.58, dispersion: 0.012, absorb: [4.6, 0.95, 2.3], gain: 1.15, mirror: 0.4 },
};

const vertexShader = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vCam;
  varying mat3 vRot;

  void main() {
    mat4 model = modelMatrix;
    #ifdef USE_INSTANCING
      model = modelMatrix * instanceMatrix;
    #endif

    vPos = position;
    vNormal = normal;
    vCam = (inverse(model) * vec4(cameraPosition, 1.0)).xyz;

    mat3 basis = mat3(model);
    vRot = mat3(normalize(basis[0]), normalize(basis[1]), normalize(basis[2]));

    gl_Position = projectionMatrix * viewMatrix * model * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  #define MAX_PLANES ${MAX_PLANES}

  uniform vec4 uPlanes[MAX_PLANES];
  uniform int uPlaneCount;
  uniform float uIor;
  uniform float uDispersion;
  uniform vec3 uAbsorb;
  uniform float uGain;
  uniform float uMirror;
  uniform vec3 uFloor;
  uniform vec3 uGlint;

  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vCam;
  varying mat3 vRot;

  // A rectangular light card centred on direction c, with soft edges.
  float card(vec3 d, vec3 c, float halfWidth, float halfHeight) {
    float facing = dot(d, c);
    if (facing <= 0.0) return 0.0;
    vec3 across = normalize(cross(vec3(0.0, 1.0, 0.0), c));
    vec3 up = cross(c, across);
    float x = abs(dot(d, across) / facing);
    float y = abs(dot(d, up) / facing);
    return (1.0 - smoothstep(halfWidth * 0.8, halfWidth, x)) * (1.0 - smoothstep(halfHeight * 0.8, halfHeight, y));
  }

  float pin(vec3 d, vec3 c) {
    return pow(max(dot(d, normalize(c)), 0.0), 3000.0);
  }

  // The light tent, as seen from inside a stone. It mirrors environment.ts but
  // keeps hard edges and adds pin lights, which is where the fire comes from.
  vec3 tent(vec3 d) {
    vec3 col = mix(uFloor, vec3(0.2, 0.18, 0.155), smoothstep(-0.32, 0.04, d.y));
    col = mix(col, vec3(2.7, 2.55, 2.3), smoothstep(0.6, 0.9, d.y));
    col += vec3(1.3, 1.25, 1.15) * card(d, normalize(vec3(0.0, 0.16, 0.99)), 0.75, 0.38);
    col += vec3(10.0, 9.2, 8.0) * card(d, normalize(vec3(-0.62, 0.48, 0.62)), 0.44, 0.62);
    col += vec3(2.6, 2.7, 3.0) * card(d, normalize(vec3(0.78, 0.08, 0.62)), 0.3, 0.62);
    col += vec3(14.0, 13.0, 12.0) * card(d, normalize(vec3(0.55, 0.5, -0.67)), 0.09, 0.8);
    col += vec3(4.0, 3.5, 3.0) * card(d, normalize(vec3(0.0, -0.24, 0.97)), 0.7, 0.07);
    col *= 1.0 - 0.92 * card(d, normalize(vec3(-0.94, 0.0, -0.33)), 0.55, 0.95);
    col *= 1.0 - 0.92 * card(d, normalize(vec3(0.26, -0.1, -0.96)), 0.5, 0.45);
    // The viewer blocks the light coming from where they stand. That shadow is
    // what draws the dark star in a brilliant seen face up.
    col *= 1.0 - 0.88 * smoothstep(0.9, 0.975, d.z);
    col += vec3(240.0) * (pin(d, vec3(-0.2, 0.8, 0.56)) + pin(d, vec3(0.5, 0.62, 0.6)) + pin(d, vec3(-0.7, 0.2, 0.68)));
    col += vec3(26.0, 24.0, 21.0) * pow(max(dot(d, uGlint), 0.0), 700.0);
    return col;
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 view = normalize(vPos - vCam);

    float cosIn = max(dot(-view, n), 0.0);
    float f0 = pow((uIor - 1.0) / (uIor + 1.0), 2.0);
    float fresnel = f0 + (1.0 - f0) * pow(1.0 - cosIn, 5.0);
    vec3 mirrored = tent(vRot * reflect(view, n));

    // Follow the ray inside the stone until it finds a facet it can leave through.
    vec3 dir = refract(view, n, 1.0 / uIor);
    vec3 pos = vPos;
    vec3 exitDir = dir;
    float travelled = 0.0;
    bool escaped = false;

    for (int bounce = 0; bounce < 7; bounce++) {
      float nearest = 1.0e9;
      vec3 facet = n;
      for (int i = 0; i < MAX_PLANES; i++) {
        if (i >= uPlaneCount) break;
        vec4 plane = uPlanes[i];
        float toward = dot(dir, plane.xyz);
        if (toward > 1.0e-4) {
          float t = (plane.w - dot(pos, plane.xyz)) / toward;
          if (t < nearest) {
            nearest = t;
            facet = plane.xyz;
          }
        }
      }
      nearest = max(nearest, 0.0);
      pos += dir * nearest;
      travelled += nearest;

      vec3 leaving = refract(dir, -facet, uIor);
      if (dot(leaving, leaving) > 0.0) {
        exitDir = leaving;
        escaped = true;
        break;
      }
      dir = reflect(dir, facet);
    }

    vec3 inner;
    if (escaped) {
      // Cheap dispersion: red bends a little less than green, blue a little more.
      vec3 red = normalize(mix(exitDir, dir, uDispersion));
      vec3 blue = normalize(mix(exitDir, dir, -uDispersion));
      inner = vec3(tent(vRot * red).r, tent(vRot * exitDir).g, tent(vRot * blue).b);
    } else {
      inner = tent(vRot * dir) * 0.5;
    }
    inner *= exp(-uAbsorb * travelled);

    gl_FragColor = vec4(inner * (1.0 - fresnel) * uGain + mirrored * fresnel * uMirror, 1.0);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** One material per stone and cut, shared across pieces. */
export function gemMaterial(stone: StoneId, cut: Cut): THREE.ShaderMaterial {
  const key = `${stone}:${cut}`;
  let material = materialCache.get(key);
  if (material) return material;

  const planes = planesOf(cut);
  if (planes.length > MAX_PLANES) throw new Error(`Cut "${cut}" has more than ${MAX_PLANES} facets.`);

  const packed = Array.from({ length: MAX_PLANES }, (_, i) => {
    const plane = planes[i];
    return plane ? new THREE.Vector4(plane.n.x, plane.n.y, plane.n.z, plane.w) : new THREE.Vector4();
  });
  const look = LOOKS[stone];

  material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uPlanes: { value: packed },
      uPlaneCount: { value: planes.length },
      uIor: { value: look.ior },
      uDispersion: { value: look.dispersion },
      uAbsorb: { value: new THREE.Vector3(...look.absorb) },
      uGain: { value: look.gain },
      uMirror: { value: look.mirror },
      uFloor: gemLight.uFloor,
      uGlint: gemLight.uGlint,
    },
  });
  materialCache.set(key, material);
  return material;
}
