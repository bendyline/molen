/** Wirt Rowland's orange brick I-plan towers and colored ornamental panels. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'wall', roughness: 0.83, metallic: 0 },
  granite: { graph: 'stone_granite', slot: 'foundation', roughness: 0.82, metallic: 0 },
  tile: { graph: 'brick_glazed', slot: 'trim', roughness: 0.61, metallic: 0.04 },
  metal: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.59, metallic: 0.2 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.83, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'bronze-framed glazing',
    slot: 'window',
    doubleSided: true,
    roughness: 0.3,
    metallic: 0.06,
  },
};
const orange = [0.71, 0.405, 0.258];
const warm = [0.75, 0.43, 0.28];
const cap = [0.5, 0.36, 0.301];
const stone = [0.52, 0.456, 0.393];
const turquoise = [0.28, 0.52, 0.47];
const cream = [0.77, 0.67, 0.49];
const bronze = [0.55, 0.41, 0.239];
const dark = [0.205, 0.247, 0.254];
const ref = 'palette:#ffffff';

function slab(out, slot, x0, z0, x1, z1, y0, y1, c) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], c);
}
function face(out, slot, p, c) {
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), c);
}
function triangle(out, slot, p, c) {
  out.addTriangle(
    slot,
    ref,
    p,
    normalFor(...p),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    c,
  );
}
function window(out, point, base, top) {
  const a = point(0),
    b = point(1);
  face(
    out,
    'glass',
    [
      [a[0], base, a[1]],
      [b[0], base, b[1]],
      [b[0], top, b[1]],
      [a[0], top, a[1]],
    ],
    dark,
  );
}
function tower(out, level, rect, lo, hi, floors, bays) {
  const [x0, z0, x1, z1] = rect;
  slab(out, 'brick', x0, z0, x1, z1, lo, hi, orange);
  const outline = [
    [x0 - 0.018, z0 - 0.018],
    [x1 + 0.018, z0 - 0.018],
    [x1 + 0.018, z1 + 0.018],
    [x0 - 0.018, z1 + 0.018],
  ];
  const rowCount =
    level === 'master'
      ? floors
      : level === 'district'
        ? Math.ceil(floors * 0.6)
        : Math.ceil(floors * 0.2);
  const colCount =
    level === 'master'
      ? bays
      : level === 'district'
        ? Math.ceil(bays * 0.56)
        : Math.ceil(bays * 0.25);
  for (let side = 0; side < 4; side++) {
    const a = outline[side],
      b = outline[(side + 1) % 4];
    for (let row = 0; row < rowCount; row++) {
      const y = lo + ((hi - lo) * row) / rowCount;
      const dy = (hi - lo) / rowCount;
      for (let col = 0; col < colCount; col++) {
        const point = (t) => {
          const u = (col + 0.23 + t * 0.53) / colCount;
          return [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])];
        };
        window(out, (t) => point(1 - t), y + dy * 0.16, y + dy * 0.83);
      }
    }
  }
  slab(out, 'brick', x0 - 0.22, z0 - 0.22, x1 + 0.22, z1 + 0.22, hi - 0.33, hi + 0.12, warm);
  if (level === 'master' && hi - lo > 29)
    for (let i = 1; i < 5; i++) {
      const x = x0 + ((x1 - x0) * i) / 5;
      for (const z of [z0, z1])
        slab(out, 'brick', x - 0.104, z - 0.13, x + 0.104, z + 0.13, lo + 0.15, hi - 0.27, warm);
    }
}
function base(out, level) {
  slab(out, 'granite', -24.1, -40.1, 24.18, 40.1, 0, 7.4, stone);
  slab(out, 'brick', -23.85, -39.8, 24, 39.85, 7.3, 22.9, orange);
  slab(out, 'granite', -24.2, -40.15, 24.25, 40.16, 18.6, 20.4, stone);
  const count = level === 'skyline' ? 4 : 9;
  for (const side of [-1, 1])
    for (let i = 0; i < count; i++) {
      const z = -32.8 + (65.6 / count) * i;
      const w = (65.6 / count) * 0.7;
      const faceX = side * (side > 0 ? 24.04 : 23.89);
      const x0 = Math.min(faceX, faceX + side * 0.125),
        x1 = Math.max(faceX, faceX + side * 0.125);
      slab(out, 'tile', x0, z, x1, z + w, 2.0, 16.1, i % 3 === 0 ? turquoise : cream);
      window(
        out,
        (t) => [faceX + side * 0.141, z + 0.23 + (side > 0 ? 1 - t : t) * (w - 0.46)],
        2.5,
        15.63,
      );
      if (level !== 'skyline')
        for (let f = 0; f < (level === 'master' ? 5 : 2); f++) {
          const y = 3.95 + f * (level === 'master' ? 2.27 : 4.1);
          slab(out, 'metal', x0, z + 0.15, x1, z + w - 0.15, y, y + 0.1, bronze);
        }
    }
  slab(out, 'granite', 19.5, -7.8, 25.35, 7.1, 0, 1.12, stone);
  slab(out, 'granite', 23.85, -7.9, 24.86, 7.4, 0.9, 17.38, stone);
  const x = 24.887;
  for (let i = 0; i < 3; i++) {
    const z = -6.8 + i * 4.52;
    window(out, (t) => [x, z + (1 - t) * 3.65], 1.28, 14.1);
    const k = level === 'master' ? 11 : 5;
    const at = (t) => [x, 14.1 + 1.45 * Math.sin(t), z + 1.825 + 1.825 * Math.cos(t)];
    for (let j = 0; j < k; j++)
      triangle(
        out,
        'glass',
        [[x, 14.1, z + 1.825], at((Math.PI * j) / k), at((Math.PI * (j + 1)) / k)],
        dark,
      );
  }
}
function ornament(out, level, x0, x1, z, y) {
  const groups = level === 'skyline' ? 3 : level === 'district' ? 6 : 10;
  for (let i = 0; i < groups; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / groups;
    const step = ((x1 - x0) * 0.36) / groups;
    const points = [
      [x - step, y, z],
      [x, y + 2.4, z],
      [x + step, y, z],
      [x, y - 2.4, z],
    ];
    face(out, 'tile', points, i % 2 === 0 ? turquoise : cream);
  }
}
function guardian(out, level) {
  base(out, level);
  tower(out, level, [-21.95, -39.0, 22.2, -13.7], 22.8, 119.2, 24, 13);
  tower(out, level, [-22.0, 13.7, 22.2, 38.7], 22.8, 108.8, 22, 13);
  tower(out, level, [-13.5, -13.8, 14.05, 13.8], 22.8, 107.8, 21, 8);
  tower(out, level, [-19.3, -36.9, 19.76, -15.17], 119.14, 130.55, 3, 9);
  tower(out, level, [-16.6, -34.0, 17.05, -18.25], 130.44, 142.2, 2, 8);
  tower(out, level, [-11.7, -31.15, 12.25, -20.9], 142.08, 148.95, 1, 6);
  tower(out, level, [-18.32, 16.2, 18.72, 36.0], 108.76, 119.25, 3, 10);
  tower(out, level, [-14.65, 19.0, 15.13, 33.2], 119.17, 127.95, 2, 8);
  ornament(out, level, -16.27, 16.7, -34.033, 138.3);
  ornament(out, level, -14.36, 14.78, 33.232, 124.15);
  slab(out, 'roof', -11.93, -31.35, 12.49, -20.73, 148.95, 150.97, cap);
  slab(out, 'roof', -14.75, 18.87, 15.3, 33.35, 127.94, 128.3, cap);
  if (level !== 'skyline') {
    for (const x of [-10.34, -7.42, 7.6, 10.54])
      slab(out, 'tile', x - 0.29, -31.5, x + 0.29, -30.95, 145.4, 150.9, cream);
  }
}
export const buildMaster = (out) => guardian(out, 'master');
export const buildDistrict = (out) => guardian(out, 'district');
export const buildSkyline = (out) => guardian(out, 'skyline');
