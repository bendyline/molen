/** Salmona's low, concentric brick library, stepped roof walks and reflecting pools. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.89, metallic: 0 },
  paving: { slot: 'foundation', graph: 'brick', roughness: 0.91, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.11 },
  grass: {
    slot: 'foundation',
    localRef: 'palette:#78885d',
    name: 'planted landscape berms',
    roughness: 0.98,
    metallic: 0,
  },
  water: {
    slot: 'foundation',
    localRef: 'palette:#68918e',
    name: 'reflecting basin surfaces',
    roughness: 0.2,
    metallic: 0.12,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#728f8c',
    name: 'curved reading room windows',
    roughness: 0.29,
    metallic: 0.14,
  },
};
const brick = [0.59, 0.36, 0.23];
const pale = [0.64, 0.43, 0.31];
const clay = [0.54, 0.38, 0.28];
const sand = [0.66, 0.55, 0.43];
const dark = [0.34, 0.32, 0.27];
const planted = [0.33, 0.42, 0.27];
const water = [0.28, 0.43, 0.41];
const glass = [
  [0.29, 0.39, 0.38],
  [0.33, 0.43, 0.41],
  [0.35, 0.4, 0.39],
];

function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}
function position(center, a, r, y) {
  return [center[0] + r * Math.cos(a), y, center[1] + r * Math.sin(a)];
}

function band(
  out,
  center,
  inside,
  outside,
  a0,
  a1,
  count,
  y0,
  top,
  wallSurface,
  topSurface,
  sideColor,
  topColor,
) {
  for (let i = 0; i < count; i++) {
    const p = i / count,
      q = (i + 1) / count;
    const a = a0 + (a1 - a0) * p,
      b = a0 + (a1 - a0) * q;
    const y = typeof top === 'function' ? top(p) : top,
      z = typeof top === 'function' ? top(q) : top;
    const innerA = position(center, a, inside, y),
      innerB = position(center, b, inside, z);
    const outerA = position(center, a, outside, y),
      outerB = position(center, b, outside, z);
    face(out, topSurface, [innerA, innerB, outerB, outerA], topColor);
    const floor = (v) => [v[0], y0, v[2]];
    face(out, wallSurface, [floor(outerB), floor(outerA), outerA, outerB], sideColor);
    face(out, wallSurface, [floor(innerA), floor(innerB), innerB, innerA], sideColor);
    if (i === 0) face(out, wallSurface, [floor(outerA), floor(innerA), innerA, outerA], sideColor);
    if (i === count - 1)
      face(out, wallSurface, [floor(innerB), floor(outerB), outerB, innerB], sideColor);
  }
}

function curvedWindows(out, center, r, start, end, y0, y1, detail) {
  const count = detail === 'master' ? 41 : detail === 'district' ? 21 : 9;
  for (let i = 0; i < count; i++) {
    const angle = start + ((end - start) * i) / count;
    const next = start + ((end - start) * (i + 0.94)) / count;
    const p = [
      position(center, next, r, y0),
      position(center, angle, r, y0),
      position(center, angle, r, y1),
      position(center, next, r, y1),
    ];
    face(out, 'glass', p, glass[i % glass.length]);
  }
}

function landscape(out, detail) {
  box(out, 'base', [-76, 0, -68], [78, 0.34, 77], dark);
  box(out, 'paving', [-68, 0.32, -59], [73, 0.47, 67], sand);
  const count = detail === 'master' ? 45 : detail === 'district' ? 28 : 11;
  band(out, [0, -1], 61.2, 70.1, 0.02, 3.2, count, 0.35, 0.68, 'paving', 'paving', pale, sand);
  band(out, [0, -1], 63.05, 68.99, 0.12, 3.09, count, 0.67, 0.73, 'water', 'water', water, water);
  band(out, [0, -1], 71.0, 72.7, -0.21, 3.34, count, 0.43, 0.96, 'brick', 'paving', brick, clay);
  band(out, [4, -3], 54.19, 58.6, 0.55, 2.82, count, 0.47, 0.57, 'water', 'water', water, water);
  if (detail === 'skyline') return;
  box(out, 'grass', [-71, 0.45, -56], [-62, 1.21, 48], planted);
  box(out, 'grass', [67, 0.38, -53], [74, 1.35, 52], planted);
  band(out, [0, 0], 70.5, 73.8, -2.91, -0.32, 20, 0.36, 1.01, 'brick', 'grass', brick, planted);
}

function readingRooms(out, detail) {
  const n = detail === 'master' ? 53 : detail === 'district' ? 32 : 13;
  const center = [3, -4];
  band(out, center, 23, 52.3, -0.59, 3.2, n, 0.44, 7.94, 'brick', 'paving', brick, clay);
  curvedWindows(out, center, 52.36, -0.56, 3.15, 1.64, 6.95, detail);
  band(out, center, 26.1, 51.4, -0.58, 3.21, n, 7.85, 8.8, 'brick', 'paving', pale, sand);
  band(out, center, 30.7, 43.7, 0.04, 2.82, n, 8.55, 9.63, 'brick', 'paving', brick, clay);
  band(out, center, 33.15, 40.45, 0.38, 2.49, n, 9.55, 10.52, 'brick', 'paving', pale, sand);
  band(
    out,
    center,
    49.1,
    52.93,
    -0.54,
    2.99,
    n,
    0.52,
    (t) => 1.36 + 6.89 * t,
    'brick',
    'paving',
    brick,
    pale,
  );
  band(
    out,
    center,
    52.95,
    53.77,
    -0.52,
    2.99,
    n,
    0.55,
    (t) => 1.73 + 6.88 * t,
    'brick',
    'paving',
    pale,
    brick,
  );
  const annex = [-29, -27];
  band(
    out,
    annex,
    2.3,
    22.8,
    -2.55,
    0.61,
    detail === 'master' ? 40 : 18,
    0.45,
    6.44,
    'brick',
    'paving',
    brick,
    pale,
  );
  curvedWindows(out, annex, 22.86, -2.09, 0.58, 1.38, 5.62, detail);
  box(out, 'brick', [-42.5, 0.43, -56.9], [44.6, 6.9, -15.1], brick);
  box(out, 'paving', [-43, 6.89, -57.31], [45.2, 7.64, -14.8], clay);
  if (detail === 'skyline') return;
  for (let i = 0; i < (detail === 'master' ? 20 : 10); i++) {
    const x = -40 + i * (detail === 'master' ? 4.02 : 8.06),
      w = detail === 'master' ? 3.46 : 7.22;
    face(
      out,
      'glass',
      [
        [x + w, 1.18, -56.97],
        [x, 1.18, -56.97],
        [x, 5.68, -56.97],
        [x + w, 5.68, -56.97],
      ],
      glass[i % glass.length],
    );
  }
  for (let j = 0; j < 4; j++) {
    box(
      out,
      'paving',
      [-14.8 + j * 0.7, 0.44, 10 + j * 2.1],
      [14.8 - j * 0.7, 0.89 + j * 0.37, 22 - j * 0.6],
      clay,
    );
  }
}

function building(out, detail) {
  landscape(out, detail);
  readingRooms(out, detail);
}
export const buildModel = (out) => building(out, 'master');
export const buildDistrict = (out) => building(out, 'district');
export const buildSkyline = (out) => building(out, 'skyline');
