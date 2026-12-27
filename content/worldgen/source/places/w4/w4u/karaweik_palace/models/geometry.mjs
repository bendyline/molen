/** The parallel hulls and rise of the prows follow the restaurant outline on Kandawgyi Lake. */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.82, metallic: 0 },
  roof: { graph: 'tile_glazed', slot: 'roof', roughness: 0.72, metallic: 0.05 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.45, metallic: 0.27 },
  shade: {
    localRef: 'palette:#ffffff',
    name: 'Shadowed palace galleries',
    slot: 'window',
    roughness: 0.73,
    metallic: 0,
  },
  hull: { graph: 'metal_painted', slot: 'foundation', roughness: 0.7, metallic: 0 },
};
const gold = [0.86, 0.59, 0.145],
  light = [0.97, 0.78, 0.29],
  red = [0.34, 0.035, 0.025],
  deep = [0.044, 0.044, 0.039],
  roof = [0.035, 0.163, 0.108],
  cream = [0.88, 0.81, 0.67];
// Rectangular frusta permit the aft hull and roof to taper independently along both axes.
function loft(out, slot, color, levels) {
  const ring = ([x, y, z, a, b]) => [
    [x - a, y, z - b],
    [x + a, y, z - b],
    [x + a, y, z + b],
    [x - a, y, z + b],
  ];
  let q = ring(levels[0]);
  quad(out, slot, q, [0, -1, 0], color);
  for (const level of levels.slice(1)) {
    const r = ring(level);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4,
        p = [q[i], r[i], r[j], q[j]];
      quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
    }
    q = r;
  }
  quad(out, slot, q.toReversed(), [0, 1, 0], color);
}
function flame(out, x, y, z, w, h) {
  loft(out, 'trim', light, [
    [x, y, z, w, w],
    [x, y + h, z, 0.05, 0.05],
  ]);
}
function tier(out, x, y, z, a, b, h, t) {
  box(out, 'trim', [x - a, y, z - b], [x + a, y + 0.34, z + b], gold);
  loft(out, 'roof', roof, [
    [x, y + 0.29, z, a - 0.05, b - 0.05],
    [x, y + h, z, a * 0.64, b * 0.8],
  ]);
  if (t)
    for (const s of [-1, 1])
      for (const k of [-1, 1])
        flame(
          out,
          x + s * (a - 0.21),
          y + 0.28,
          z + k * (b - 0.21),
          Math.min(0.35, a * 0.19),
          Math.min(2.25, h),
        );
}
function bird(out, x, t) {
  const n = t > 1 ? 18 : t ? 10 : 6;
  // The breast rises directly out of the water into a swept, crested head.
  profile(
    out,
    [
      [-1.75, 4.7, 3.3],
      [0.35, 5.94, 4.62, 'trim', gold],
      [3.24, 6.46, 5.31, 'trim', gold],
      [7.5, 5.47, 4.77, 'trim', gold],
      [11, 3.21, 3.35, 'trim', gold],
      [13.34, 2.78, 2.7, 'trim', gold],
      [14.05, 3.35, 3.38, 'trim', light],
      [15.14, 3.02, 3.14, 'trim', gold],
      [16.71, 2.31, 2.42, 'trim', gold],
      [17.03, 0.9, 1.12, 'trim', light],
    ],
    n,
    [x, 32.15],
  );
  loft(out, 'trim', light, [
    [x, 12.91, 35.9, 1.38, 3.81],
    [x, 13.33, 36.22, 1.52, 4.58],
    [x, 14.11, 34.65, 1.15, 2.99],
  ]);
  if (!t) return;
  for (let j = 0; j < 3; j++) {
    loft(out, 'trim', light, [
      [x, 15.59, 31.8 - j, 1.09, 0.84],
      [x, 17.93 - 0.29 * j, 30.45 - j, 0.15, 0.1],
    ]);
    profile(
      out,
      [
        [10.46 + j * 1.06, 3.36, 3.4],
        [10.94 + j * 1.06, 3.96, 3.96, 'trim', light],
        [11.26 + j * 1.06, 3.18, 3.22, 'trim', gold],
      ],
      n,
      [x, 31.5],
    );
  }
  for (const s of [-1, 1]) {
    profile(
      out,
      [
        [14.54, 0.32, 0.28],
        [14.98, 0.56, 0.52, 'shade', deep],
        [15.45, 0.2, 0.28, 'shade', deep],
      ],
      8,
      [x + s * 2.78, 32.93],
    );
    profile(
      out,
      [
        [0.8, 1.11, 9.06],
        [3.55, 1.75, 10.35, 'trim', gold],
        [6.44, 0.67, 5.55, 'trim', light],
      ],
      n,
      [x + s * 7, 19.54],
    );
  }
}
function palace(out, t) {
  for (const x of [-13, 13]) {
    const edge = [6.8, 8.61];
    loft(out, 'hull', red, [
      [x, -1.84, -1, edge[0], 30],
      [x, 4.76, -0.73, edge[1], 31.7],
    ]);
    loft(out, 'trim', gold, [
      [x, -1.82, 16, 6.91, 15.2],
      [x, 4.81, 17.1, 8.69, 15.58],
    ]);
    box(out, 'trim', [x - 8.9, 4.72, -32.7], [x + 8.9, 5.35, 30.2], gold);
    const tail = [
      [x, 1.3, -28.72, 6.53, 2.4],
      [x, 5.16, -31.27, 5.45, 3.02],
      [x, 8.01, -34.04, 4.65, 2.81],
      [x, 12.31, -36.54, 3.25, 2.18],
      [x, 17, -38.65, 2.05, 1.51],
    ];
    loft(out, 'hull', red, tail);
    if (t)
      for (const k of [-1, 1])
        loft(
          out,
          'trim',
          gold,
          tail.map(([m, y, z, w, r]) => [m + k * w, y, z, 0.3, r + 0.05]),
        );
    if (t) for (const k of [-1, 0, 1]) flame(out, x + 1.77 * k, 16.95, -38.64, 0.27, 1.46);
    bird(out, x, t);
  }
  box(out, 'trim', [-19.4, 4.43, -19.15], [19.4, 5.45, 17.22], gold);
  box(out, 'shade', [-18, 5.42, -26.12], [18, 10.23, 23.72], deep);
  for (const s of [-1, 1]) {
    const bays = t ? 13 : 6;
    for (let i = 0; i <= bays; i++) {
      const z = -26.09 + (49.72 * i) / bays;
      box(
        out,
        'trim',
        [s * 18.07 - 0.24, 5.36, z - 0.25],
        [s * 18.07 + 0.24, 10.18, z + 0.25],
        gold,
      );
      if (t) flame(out, s * 21.3, 5.24, z, 0.22, 1.24);
    }
    if (t) box(out, 'trim', [s * 21.3 - 0.15, 6, -26.17], [s * 21.3 + 0.15, 6.21, 23.78], light);
  }
  tier(out, 0, 10.07, -1, 19.67, 26.6, 3.12, t);
  box(out, 'wall', [-12.44, 13.09, -21.99], [12.44, 15.14, 19.99], cream);
  tier(out, 0, 15.09, -1, 14.22, 22.77, 3.38, t);
  if (t)
    for (const s of [-1, 1])
      for (let j = -2; j <= 2; j++) {
        const z = j * 9 - 1;
        tier(out, s * 15.71, 10.63, z, 4.95, 2.86, 2.52, t > 1 ? 1 : 0);
        if (t > 1)
          for (const a of [-1, 1]) {
            const f = s * 12.47;
            profile(
              out,
              [
                [13.78, 0.09, 0.18],
                [14.32, 0.17, 0.52, 'trim', gold],
                [14.83, 0.09, 0.18, 'trim', gold],
              ],
              7,
              [f, z + a * 1.2],
            );
          }
      }
  box(out, 'wall', [-6, 18.41, -8], [6, 20.36, 6], cream);
  for (let i = 0; i < 7; i++) {
    const w = 7.43 - i * 1.06;
    tier(out, 0, 20.27 + i * 2.19, -1, w, w + 1, 2.38, t);
  }
  flame(out, 0, 35.71, -1, 0.73, 4.91);
}
export const buildSkyline = outward((out) => palace(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => palace(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => palace(out, 2), { maxTriangles: 16000 });
export const buildCloseup = buildStreet;
