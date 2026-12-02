/** Albert Kahn's L-shaped stone office complex and green tile crown. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_marble', slot: 'wall', roughness: 0.79, metallic: 0 },
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.86, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.8, metallic: 0 },
  roof: { graph: 'clay_fired', slot: 'roof', roughness: 0.72, metallic: 0 },
  gold: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.51, metallic: 0.19 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed office glazing',
    slot: 'window',
    doubleSided: true,
    roughness: 0.31,
    metallic: 0.03,
  },
};
const ivory = [0.68, 0.65, 0.57];
const pale = [0.77, 0.73, 0.64];
const stone = [0.53, 0.514, 0.47];
const glass = [0.22, 0.27, 0.275];
const green = [0.34, 0.47, 0.415];
const gold = [0.73, 0.57, 0.25];
const ref = 'palette:#ffffff';

function quadFace(out, slot, points, tint) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), tint);
}
function triangle(out, slot, points, tint) {
  out.addTriangle(
    slot,
    ref,
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    tint,
  );
}
function slab(out, slot, west, north, east, south, bottom, top, tint) {
  box(out, slot, [west, bottom, north], [east, top, south], tint);
}
function front(out, a, b, low, high) {
  quadFace(
    out,
    'glass',
    [
      [a[0], low, a[1]],
      [b[0], low, b[1]],
      [b[0], high, b[1]],
      [a[0], high, a[1]],
    ],
    glass,
  );
}
function block(out, level, bounds, bottom, top, floors, exactBays, trimEdge) {
  const [west, north, east, south] = bounds;
  slab(out, 'stone', west, north, east, south, bottom, top, ivory);
  const rows =
    level === 'master'
      ? floors
      : level === 'district'
        ? Math.ceil(floors * 0.76)
        : Math.ceil(floors * 0.3);
  const count =
    level === 'master'
      ? exactBays
      : level === 'district'
        ? Math.ceil(exactBays * 0.65)
        : Math.ceil(exactBays * 0.32);
  const ring = [
    [west - 0.02, north - 0.02],
    [east + 0.02, north - 0.02],
    [east + 0.02, south + 0.02],
    [west - 0.02, south + 0.02],
  ];
  for (let side = 0; side < 4; side++) {
    const a = ring[side],
      b = ring[(side + 1) % 4];
    const point = (t) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
    for (let floor = 0; floor < rows; floor++) {
      const height = (top - bottom) / rows;
      const lo = bottom + (floor + 0.21) * height;
      const hi = bottom + (floor + 0.83) * height;
      for (let bay = 0; bay < count; bay++)
        front(out, point((bay + 0.72) / count), point((bay + 0.23) / count), lo, hi);
    }
  }
  if (trimEdge)
    slab(
      out,
      'trim',
      west - 0.27,
      north - 0.27,
      east + 0.27,
      south + 0.27,
      top - 0.6,
      top + 0.18,
      pale,
    );
}
function entrance(out, level) {
  slab(out, 'base', -70.2, -15.5, 30.25, 34.22, 0, 2.75, stone);
  slab(out, 'base', -24.2, -70.25, 30.25, -15.5, 0, 2.75, stone);
  slab(out, 'trim', -9.2, 34.07, 19.48, 34.55, 1.21, 13.3, pale);
  slab(out, 'base', -10.01, 34.05, 20.11, 35.28, 0, 0.64, stone);
  const bays = level === 'skyline' ? 3 : 5;
  for (let i = 0; i < bays; i++) {
    const x = -8.2 + (i * 26.5) / bays,
      w = (26.5 / bays) * 0.77;
    front(out, [x, 34.567], [x + w, 34.567], 1.35, 9.8);
    if (level !== 'skyline')
      slab(out, 'gold', x + w * 0.49, 34.57, x + w * 0.49 + 0.085, 34.62, 1.43, 9.77, gold);
    const cap = [x + w / 2, 9.8, 34.567];
    const n = level === 'master' ? 10 : 5;
    for (let j = 0; j < n; j++) {
      const point = (t) => [
        x + w / 2 + (w / 2) * Math.cos(t),
        9.8 + w * 0.36 * Math.sin(t),
        34.567,
      ];
      triangle(
        out,
        'glass',
        [cap, point((Math.PI * j) / n), point((Math.PI * (j + 1)) / n)],
        glass,
      );
    }
  }
}
function crown(out, level) {
  slab(out, 'trim', -7.15, -5.15, 16.15, 18.65, 112.05, 113.3, pale);
  const corners = [
    [-7, -5],
    [16, -5],
    [16, 18.5],
    [-7, 18.5],
  ];
  const k = level === 'master' ? 8 : level === 'district' ? 4 : 1;
  for (let side = 0; side < 4; side++) {
    const a = corners[side],
      b = corners[(side + 1) % 4];
    const shape = (u, v) => {
      const t = 1 - 0.93 * v;
      return [
        4.5 + t * (a[0] + (b[0] - a[0]) * u - 4.5),
        113.25 + 20.15 * v,
        6.75 + t * (a[1] + (b[1] - a[1]) * u - 6.75),
      ];
    };
    for (let v = 0; v < k; v++) {
      const tone = 0.94 + (v % 3) * 0.035;
      quadFace(
        out,
        'roof',
        [shape(1, v / k), shape(0, v / k), shape(0, (v + 1) / k), shape(1, (v + 1) / k)],
        green.map((x) => x * tone),
      );
    }
  }
  slab(out, 'gold', 3.61, 5.86, 5.39, 7.64, 133.25, 134.15, gold);
  slab(out, 'gold', 4.34, 6.59, 4.66, 6.91, 134.12, 134.72, gold);
}
function fisher(out, level) {
  entrance(out, level);
  block(out, level, [-69.8, -15.0, -23.75, 34.0], 2.71, 38.9, 11, 10, true);
  block(out, level, [-23.75, -69.7, 30.0, -15.0], 2.71, 38.9, 11, 10, true);
  block(out, level, [-23.75, -15.0, 30.0, 34.0], 2.71, 43.2, 11, 10, true);
  block(out, level, [-17, -12, 26.5, 28.6], 43.08, 55.1, 3, 8, true);
  block(out, level, [-12.9, -10.4, 22.2, 25.2], 55.02, 95.0, 11, 8, true);
  block(out, level, [-10.65, -8.0, 19.8, 21.7], 94.96, 107.9, 4, 7, true);
  block(out, level, [-7.0, -5.0, 16.0, 18.5], 107.88, 112.2, 1, 6, true);
  crown(out, level);
}
export const buildMaster = (out) => fisher(out, 'master');
export const buildDistrict = (out) => fisher(out, 'district');
export const buildSkyline = (out) => fisher(out, 'skyline');
