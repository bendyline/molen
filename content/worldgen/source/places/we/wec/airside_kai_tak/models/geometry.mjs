/** Folded office wings and planted retail terraces above Kai Tak MTR. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.85, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.55, metallic: 0.21 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.87, metallic: 0 },
  terrace: {
    slot: 'roof',
    localRef: 'palette:#6e8054',
    name: 'planted roof terraces',
    roughness: 0.93,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#557683',
    name: 'folded glazing',
    roughness: 0.27,
    metallic: 0.18,
  },
};
const stone = [0.57, 0.56, 0.51];
const metal = [0.58, 0.62, 0.63];
const zinc = [0.47, 0.5, 0.49];
const foliage = [0.34, 0.43, 0.26];
const cyan = [
  [0.25, 0.37, 0.43],
  [0.27, 0.41, 0.48],
  [0.31, 0.44, 0.48],
  [0.33, 0.45, 0.48],
  [0.29, 0.41, 0.44],
];
const chamfers = [
  [-1, -0.39],
  [-0.93, 0.38],
  [-0.68, 0.88],
  [-0.15, 1],
  [0.49, 0.86],
  [0.83, 0.46],
  [1, -0.24],
  [0.68, -0.81],
  [0.14, -1],
  [-0.56, -0.93],
];
const volumes = [
  [
    [-11, 1.0, 0, 75, 35],
    [-11, 11.4, 0, 76, 36],
    [-12, 13.2, 0, 70, 33],
  ],
  [
    [-11, 12.5, 3, 67, 33],
    [-12, 27, 2, 62, 32],
    [-14, 29, 2, 59, 31],
  ],
  [
    [-3, 27, 2, 57, 31],
    [0, 44, 0, 54, 29],
    [0, 45.7, 0, 52, 29],
  ],
  [
    [-13, 43.7, -4, 36, 25],
    [-16, 88, -5, 30, 23],
    [-16, 112, -2, 28, 24],
    [-11, 141, -4, 24, 20],
    [-11, 144, -4, 21, 19],
  ],
  [
    [22, 43.9, -4, 29, 25],
    [29, 90, -6, 31, 25],
    [30, 129, -4, 29, 25],
    [27, 159, -1, 28, 24],
    [23, 188, -4, 27, 25],
    [18, 210, -5, 25, 21],
    [17, 213, -5, 21, 18],
  ],
];
function points(level, gap = 0) {
  const [x, y, z, w, d] = level;
  return chamfers.map(([u, v]) => [x + u * (w + gap), y, z + v * (d + gap)]);
}
function mix(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}
function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function veil(out, levels, detail) {
  const rows = { master: 6, district: 2, skyline: 1 }[detail];
  const columns = { master: 6, district: 3, skyline: 1 }[detail];
  const sections = levels.map((level) => points(level));
  const cap = sections.at(-1);
  out.addConvexPolygon(
    'roof',
    'palette:#fff',
    cap,
    normalFor(...cap.slice(0, 3)),
    (p) => [p[0], p[2]],
    zinc,
  );
  for (let j = 1; j < sections.length; j++) {
    const [lo, hi] = [sections[j - 1], sections[j]];
    for (let i = 0; i < chamfers.length; i++) {
      const k = (i + 1) % chamfers.length;
      const normal = normalFor(lo[i], lo[k], hi[k]);
      const p = (u, v, offset = 0) =>
        mix(mix(lo[i], lo[k], u), mix(hi[i], hi[k], u), v).map(
          (val, l) => val + normal[l] * offset,
        );
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
          const l = col / columns,
            r = (col + 1) / columns;
          const t = row / rows,
            b = (row + 1) / rows;
          const shade = (i * 2 + j + (col % 3) + (row % 2)) % cyan.length;
          face(out, 'glass', [p(l, t), p(r, t), p(r, b), p(l, b)], cyan[shade]);
        }
      }
      if (detail === 'skyline') continue;
      const offset = 0.2;
      for (let col = 0; col < columns; col++) {
        const l = col / columns,
          r = l + 0.012;
        face(
          out,
          'trim',
          [p(l, 0, offset), p(r, 0, offset), p(r, 1, offset), p(l, 1, offset)],
          metal,
        );
      }
      face(
        out,
        'trim',
        [p(0, 0.965, offset), p(1, 0.965, offset), p(1, 0.986, offset), p(0, 0.986, offset)],
        metal,
      );
    }
  }
}
function podium(out, detail) {
  const slab = [
    [-86, 0.01, -32],
    [-83, 0.01, 29],
    [-45, 0.01, 39],
    [56, 0.01, 41],
    [67, 0.01, 16],
    [62, 0.01, -33],
    [-26, 0.01, -39],
  ];
  loft(
    out,
    'base',
    [slab.map(([x, , z]) => [x, 0, z]), slab.map(([x, , z]) => [x, 0.62, z])],
    stone,
  );
  const gardens = [
    { p: [-67, 13.42, 22], w: 11, d: 10 },
    { p: [-53, 29.14, 18], w: 10, d: 12 },
    { p: [-33, 45.82, 21], w: 11, d: 8 },
    { p: [-25, 144.13, -3], w: 8, d: 8 },
  ];
  const sides = detail === 'skyline' ? 8 : 16;
  for (const {
    p: [x, y, z],
    w,
    d,
  } of gardens)
    loft(
      out,
      'terrace',
      [radialRing(y - 0.3, w, d, sides, [x, z]), radialRing(y, w, d, sides, [x, z])],
      foliage,
    );
  box(out, 'glass', [-22, 0.68, 28.0], [17.1, 10.44, 35.32], cyan[0]);
  box(out, 'trim', [-23, 10.2, 29], [17.8, 11.42, 38.5], metal);
  box(out, 'wall', [10, 0.63, 32.5], [15.4, 10.1, 35.6], stone);
  const columns = detail === 'skyline' ? 4 : 11;
  for (let i = 0; i < columns; i++) {
    const x = -20 + (34 * i) / columns;
    box(out, 'trim', [x, 0.6, 35.3], [x + 0.14, 10.69, 35.5], metal);
  }
}
function build(out, detail) {
  podium(out, detail);
  for (const v of volumes) veil(out, v, detail);
}
export const buildModel = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
