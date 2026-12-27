import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** Low hibiscus-petal canopy on the east peninsula of Yinggui Lake. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.58, metallic: 0.18 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.64, metallic: 0.11 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.85, metallic: 0 },
  soffit: {
    slot: 'trim',
    localRef: 'palette:#50545a',
    name: 'dark curved soffits',
    roughness: 0.77,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#465460',
    name: 'blue-green gallery glass',
    roughness: 0.27,
    metallic: 0.16,
  },
};
const light = [0.73, 0.74, 0.71];
const plaster = [0.57, 0.57, 0.51];
const bronze = [0.25, 0.27, 0.31];
const paving = [0.53, 0.55, 0.51];

const silk = [
  [0.66, 0.69, 0.67],
  [0.68, 0.71, 0.69],
  [0.71, 0.73, 0.71],
  [0.73, 0.75, 0.72],
];
const glazings = [
  [0.26, 0.38, 0.4],
  [0.29, 0.43, 0.45],
  [0.31, 0.44, 0.45],
  [0.24, 0.36, 0.41],
];
// OSM ways 1006680024 and 1252323707 in 96 directions, rounded to meters.
const radii = [
  74, 69, 37, 35, 37, 38, 40, 41, 44, 48, 51, 52, 52, 52, 52, 53, 53, 54, 53, 48, 40, 32, 21, 21,
  21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 51, 53, 55, 57, 60, 63, 65, 65, 61, 57, 54,
  50, 48, 46, 44, 42, 41, 40, 42, 42, 77, 81, 86, 85, 79, 74, 69, 66, 60, 54, 28, 26, 24, 22, 21,
  21, 21, 23, 25, 71, 84, 99, 103, 101, 100, 100, 96, 69, 64, 63, 64, 65, 67, 70, 73, 77, 81, 85,
  80,
];
function radius(a) {
  const f = ((-a / (Math.PI * 2)) * radii.length + radii.length) % radii.length;
  const k = Math.floor(f);
  return radii[k] + (radii[(k + 1) % radii.length] - radii[k]) * (f - k);
}

function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function petalAt(a, t) {
  const span = radius(a);
  const x = (15.4 + (span - 15.4) * t) * Math.cos(a);
  const z = (11.5 + (span - 11.5) * t) * Math.sin(a);
  const y = 15 + 3.8 * Math.sin(Math.PI * t) + 4.6 * Math.sin(a * 5 + 0.4) * t * t - 1.7 * t;
  return [x, y, z];
}
function canopy(out, detail) {
  const count = { master: 96, district: 48, skyline: 24 }[detail];
  const bands =
    detail === 'master'
      ? [0, 0.15, 0.3, 0.46, 0.62, 0.77, 0.89, 1]
      : detail === 'district'
        ? [0, 0.25, 0.49, 0.72, 0.9, 1]
        : [0, 0.37, 0.67, 1];
  const shape = bands.map((t) =>
    Array.from({ length: count }, (_, i) => petalAt((-2 * Math.PI * i) / count, t)),
  );
  const soffit = (p, t) => [p[0], p[1] - 1.62 + 0.83 * t, p[2]];
  for (let j = 1; j < shape.length; j++) {
    const a = shape[j - 1],
      b = shape[j];
    for (let i = 0; i < count; i++) {
      const k = (i + 1) % count;
      face(out, 'roof', [a[i], b[i], b[k], a[k]], silk[(i + Math.floor(j / 2)) % silk.length]);
      face(
        out,
        'soffit',
        [
          soffit(a[i], bands[j - 1]),
          soffit(a[k], bands[j - 1]),
          soffit(b[k], bands[j]),
          soffit(b[i], bands[j]),
        ],
        bronze,
      );
    }
  }
  const perimeter = shape.at(-1);
  for (let i = 0; i < count; i++) {
    const k = (i + 1) % count;
    face(
      out,
      'edge',
      [soffit(perimeter[i], 1), soffit(perimeter[k], 1), perimeter[k], perimeter[i]],
      light,
    );
  }
}
function hall(out, detail) {
  const count = { master: 96, district: 48, skyline: 24 }[detail];
  const level = (y, scale) =>
    Array.from({ length: count }, (_, i) => {
      const a = (-2 * Math.PI * i) / count;
      const [x, , z] = petalAt(a, scale);
      return [x, y, z];
    });
  const terrace = level(2.11, 0.83);
  loft(out, 'foundation', [level(-3.5, 0.82), terrace], paving, { cap: false });
  const court = radialRing(2.11, 15.2, 11.3, count);
  const courtBase = radialRing(-3.5, 15.2, 11.3, count);
  loft(out, 'foundation', [courtBase, radialRing(1.16, 15.1, 11.2, count)], paving);
  const foot = level(2.08, 0.65),
    mid = level(6.08, 0.67);
  for (let i = 0; i < count; i++) {
    const k = (i + 1) % count;
    const a = (-2 * Math.PI * i) / count,
      b = (-2 * Math.PI * k) / count;
    const [x0, y0, z0] = petalAt(a, 0.68),
      [x1, y1, z1] = petalAt(b, 0.68);
    const hip = [x0, y0 - 0.69, z0],
      hipNext = [x1, y1 - 0.69, z1];
    face(out, 'foundation', [court[i], terrace[i], terrace[k], court[k]], paving);
    face(out, 'wall', [courtBase[k], courtBase[i], court[i], court[k]], plaster);
    const tone = glazings[i % glazings.length];
    face(out, 'glass', [foot[i], foot[k], mid[k], mid[i]], tone);
    face(out, 'glass', [mid[i], mid[k], hipNext, hip], glazings[(i + 2) % glazings.length]);
    if (detail === 'skyline') continue;
    const offset = (p, dy) => [p[0] * 1.004, p[1] + dy, p[2] * 1.004];
    face(
      out,
      'edge',
      [offset(mid[i], -0.18), offset(mid[k], -0.18), offset(mid[k], 0.15), offset(mid[i], 0.15)],
      light,
    );
  }
  const inner = radialRing(14.65, 15.1, 11.3, count);
  for (let i = 0; i < count; i++) {
    const k = (i + 1) % count;
    face(out, 'glass', [court[k], court[i], inner[i], inner[k]], glazings[i % glazings.length]);
  }
}

function build(out, detail) {
  hall(out, detail);
  canopy(out, detail);
}
export const buildModel = outward((out) => build(out, 'master'), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
