import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = {
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.17 },
  membrane: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.78, metallic: 0.09 },
  tiers: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  sport: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const white = ['d0d3cc', 'c5cec9', 'b7c4c6', 'd3d6d0'].map(rgb);
const concrete = rgb('aeaa9e');
const silver = rgb('adbbb4');
const track = rgb('ad6958');
const turf = rgb('718f62');
const lines = rgb('c9c3b0');
const seats = ['d8b871', 'bd6654', '55729a'].map(rgb);
function stadium(out, detail) {
  const n = detail === 'master' ? 72 : detail === 'district' ? 32 : 14;
  const stairs = detail === 'master' ? 11 : detail === 'district' ? 5 : 2;
  const p = ([x, z, y], i) => [
    x *
      Math.cos((i * 2 * Math.PI) / n) *
      (x <= 124
        ? 1 + 0.26 * Math.min(1, (124 - x) / 63) * Math.sin((i * 2 * Math.PI) / n) ** 2
        : 1),
    y,
    z * Math.sin((i * 2 * Math.PI) / n),
  ];
  function annular(slot, a, b, colors) {
    for (let i = 0; i < n; i++) {
      const shade = colors[Math.min(colors.length - 1, Math.floor((colors.length * i) / n))];
      if (b[0] === 0) tri(out, slot, p(a, i), p(b, i), p(a, i + 1), shade);
      else quad4(out, slot, p(a, i), p(b, i), p(b, i + 1), p(a, i + 1), shade);
    }
  }
  annular('footing', [136, 151, -5], [61, 88, -5], [concrete]);
  annular('footing', [136, 151, -5], [136, 151, 1.12], [concrete]);
  annular('footing', [136, 151, 1.12], [0, 0, 1.12], [concrete]);
  annular('sport', [60, 88, 1.2], [44, 72.6, 1.2], [track]);
  annular('sport', [44, 72.6, 1.23], [0, 0, 1.23], [turf]);
  if (detail !== 'skyline') {
    for (const x of [-33.5, 33.5])
      abox(out, 'sport', [x - 0.08, 1.232, -51], [x + 0.08, 1.25, 51], lines);
    for (const z of [-51, 0, 51])
      abox(out, 'sport', [-33.48, 1.231, z - 0.08], [33.48, 1.249, z + 0.08], lines);
  }
  if (detail === 'master')
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      annular(
        'footing',
        [44 + 16 * t, 72.6 + 15.4 * t, 1.218],
        [43.91 + 16 * t, 72.51 + 15.4 * t, 1.218],
        [lines],
      );
    }
  for (let i = 0; i < stairs; i++) {
    const a = i / stairs,
      b = (i + 1) / stairs;
    const [x, z, y] = [61 + 63 * a, 89 + 55 * a, 1.3 + 22 * a];
    const [X, Z, Y] = [61 + 63 * b, 89 + 55 * b, 1.3 + 22 * b];
    annular(
      'tiers',
      [X, Z, Y - 0.4],
      [x, z, y],
      [seats[Math.min(2, Math.floor(3 * (a + b) * 0.5))]],
    );
    annular('tiers', [X, Z, Y], [X, Z, Y - 0.4], [concrete]);
  }
  annular('tiers', [124, 144, 23.3], [129, 145, 9.14], [silver]);
  annular('tiers', [135, 149, 1.08], [134, 148, 8.65], [concrete]);
  annular('tiers', [134, 148, 8.65], [129, 145, 9.14], [silver]);
}
// Rounded offsets from the eastern roof on way 631235848. The western
// sweep on 631235849 runs the opposite way across the arena.
const ribs = [
  [-216, 65, 74, 60],
  [-174, 48, 85, 48],
  [-128, 47, 109, 40],
  [-80, 53, 131, 40],
  [-42, 60, 142, 45],
  [0, 62, 147, 49],
  [45, 60, 144, 48],
  [94, 53, 128, 43],
  [143, 39, 96, 39],
  [181, 18, 53, 44],
  [215, 7, 11, 59],
];
function canopy(out, detail) {
  const high = detail === 'master',
    mid = detail === 'district',
    steps = high ? 40 : mid ? 20 : 10,
    depth = high ? 6 : mid ? 3 : 1;
  for (const sign of [-1, 1]) {
    const shell = (k, t, dy = 0) => {
      const f = (10 * k) / steps,
        i = Math.min(9, Math.floor(f)),
        [z, inner, outer, h] = ribs[i].map((u, j) => u + (ribs[i + 1][j] - u) * (f - i));
      return [
        sign * (inner + (outer - inner) * t),
        h + 3 * t + 4 * Math.sin(t * Math.PI) + dy,
        sign * z,
      ];
    };
    for (let i = 0; i < steps; i++)
      for (let j = 0; j < depth; j++) {
        const u = j / depth,
          v = (j + 1) / depth;
        const a = shell(i, u),
          b = shell(i + 1, u),
          c = shell(i + 1, v),
          d = shell(i, v);
        const A = shell(i, u, -2),
          B = shell(i + 1, u, -2),
          C = shell(i + 1, v, -2),
          D = shell(i, v, -2);
        quad4(out, 'membrane', a, b, c, d, white[(i + j) % 4]);
        quad4(out, 'steel', A, D, C, B, silver);
        if (!j) quad4(out, 'steel', b, a, A, B, white[0]);
        if (j === depth - 1) quad4(out, 'steel', d, c, C, D, white[0]);
        if (!i) quad4(out, 'steel', a, d, D, A, silver);
        if (i === steps - 1) quad4(out, 'steel', c, b, B, C, silver);
      }
    for (const [u, x, z] of [
      [0.1, 63, -158],
      [0.3, 100, -72],
      [0.5, 122, 0],
      [0.7, 93, 79],
      [0.9, 46, 156],
    ]) {
      const bottom = [x * sign, -2.5, z * sign];
      // The skyline roof spans the two edges with a single chord.
      const tip = shell(steps * u, 0.68, depth === 1 ? -4.9 : -1.48);
      const size = u === 0.1 || u === 0.9 ? 8 : 3.6;
      if (size > 5)
        abox(
          out,
          'footing',
          [bottom[0] - 5, -5, bottom[2] - 5],
          [bottom[0] + 5, 0, bottom[2] + 5],
          concrete,
        );
      beam(out, 'tiers', bottom, tip, size, size, concrete);
      if (detail !== 'skyline') {
        const fork = bottom.map((v, i) => v + 0.53 * (tip[i] - v));
        beam(out, 'steel', fork, shell(steps * (u - 0.052), 0.55, -1.04), 1.6, 1.6, silver);
        beam(out, 'steel', fork, shell(steps * (u + 0.052), 0.55, -1.04), 1.6, 1.6, silver);
      }
    }
    if (high)
      for (let j = 2; j < steps - 1; j += 2) {
        let inner = shell(j, 0.02, -1.6),
          outer = shell(j, 0.98, -1.6),
          mid = shell(j, 0.5, -7.8);
        beam(out, 'steel', inner, mid, 0.55, 0.52, silver);
        beam(out, 'steel', outer, mid, 0.55, 0.52, silver);
      }
    // The smaller circular covers at the ends are separate OSM roof parts.
    const n = high ? 32 : mid ? 16 : 8;
    const edge = (i, y) => [
      46 * Math.cos((2 * Math.PI * i) / n),
      y,
      sign * 129 + 31 * Math.sin((2 * Math.PI * i) / n),
    ];
    for (let i = 0; i < n; i++) {
      tri(out, 'membrane', [0, 39, sign * 129], edge(i + 1, 35), edge(i, 35), white[1]);
      tri(out, 'steel', [0, 37, sign * 129], edge(i, 33), edge(i + 1, 33), silver);
      quad4(out, 'steel', edge(i, 33), edge(i, 35), edge(i + 1, 35), edge(i + 1, 33), white[0]);
    }
    for (const x of [-36, 36])
      beam(out, 'tiers', [x, 3, 137 * sign], [x, 35, 137 * sign], 2, 2, concrete);
  }
}
function build(out, detail) {
  stadium(out, detail);
  canopy(out, detail);
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
