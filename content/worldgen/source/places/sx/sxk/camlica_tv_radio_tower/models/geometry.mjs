/** Original geometry of the Çamlıca observation tower and broadcast mast. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.72 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.81 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.33, roughness: 0.54 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque tinted tower glazing',
    roughness: 0.37,
    metallic: 0.26,
  },
};
const light = rgb('d5d4c9');
const pale = rgb('e0ded4');
const white = rgb('c5c5bb');
const red = rgb('9b5e53');
const rail = rgb('a5aaa7');
const canopy = rgb('878d83');
const recess = rgb('45626e');
const blue = ['53717c', '5b7b87', '62818a', '486877'].map(rgb);
const tau = Math.PI * 2;

function ring([y, x, z, rx, rz, yaw], n) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  return radialRing(y, rx, rz, n).map(([u, h, v]) => [x + u * c + v * s, h, z - u * s + v * c]);
}
const shaft = [
  [-0.64, 0, 0, 9.2, 8.1, 0],
  [10, 0, 0, 8.8, 7.6, 0.02],
  [39, -0.84, 0.68, 6.88, 6.73, 0.09],
  [82, -2.8, 1.25, 5.69, 5.68, 0.19],
  [113, -3.13, 1.45, 5.99, 5.85, 0.28],
  [131, -1.1, 1.88, 8.15, 6.67, 0.44],
  [143, 2.55, 2.6, 12.5, 8.85, 0.59],
  [149, 3.4, 2.75, 14.05, 10.76, 0.67],
  [154.5, 3.12, 2.63, 14.15, 11.43, 0.75],
  [160.1, 2.18, 2.47, 13.44, 11.34, 0.89],
  [168.9, 0.5, 2.16, 12.9, 10.85, 0.97],
  [175.25, -0.6, 1.62, 13.17, 10.4, 1.08],
  [180.28, -1.74, 1.25, 12.73, 10.02, 1.13],
  [187.09, -2.8, 0.97, 10.34, 9.16, 1.22],
  [194.8, -2.82, 0.8, 7.12, 7.18, 1.29],
  [203.5, -2.52, 0.7, 3.15, 3.08, 1.3],
];

function body(out, detail, n) {
  loft(
    out,
    'concrete',
    shaft.map((p) => ring(p, n)),
    light,
  );
  for (const [level, next, r0, r1] of [
    [7, 8, 0.04, 0.97],
    [11, 12, 0.05, 0.95],
  ]) {
    const a = shaft[level],
      b = shaft[next];
    const p = (t) => a.map((v, k) => (1 - t) * v + t * b[k] + (k === 3 || k === 4 ? 0.18 : 0));
    const low = ring(p(r0), n),
      high = ring(p(r1), n);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      if (i % 7 === 6) continue;
      const quad = [low[i], low[j], high[j], high[i]];
      const tint = blue[detail ? i % 4 : 2];
      for (const indices of [
        [0, 1, 2],
        [0, 2, 3],
      ]) {
        const points = indices.map((k) => quad[k]);
        out.addTriangle(
          'glass',
          'palette:#ffffff',
          points,
          normalFor(...points),
          [
            [0, 0],
            [1, 0],
            [1, 1],
          ],
          tint,
        );
      }
      if (detail >= 2 && i % 2 === 0) beam(out, 'metal', low[i], high[i], 0.07, 0.06, rail);
    }
  }
  if (detail >= 2) {
    for (const side of [-1, 1]) {
      const start = [side * 6.2, 14, 5.18];
      const middle = [side * 4.9 - 2, 107, 4.53];
      const high = [side * 2.78 - 0.7, 141.9, 7.06];
      beam(out, 'glass', start, middle, 0.96, 0.16, recess);
      beam(out, 'glass', middle, high, 0.96, 0.16, recess);
    }
  }
}

function mast(out, detail) {
  const n = detail ? 10 : 7;
  const profile = [
    [203.4, 2.95],
    [223.1, 2.42],
    [253.9, 1.98],
    [282.3, 1.49],
    [309.5, 1.16],
    [331.8, 0.93],
    [355.53, 0.67],
    [369, 0.28],
  ];
  const geometry = (y, w) => radialRing(y, w, w, n, [-2.52, 0.7]);
  loft(
    out,
    'metal',
    profile.map(([y, w]) => geometry(y, w)),
    white,
  );
  for (const [y, r] of [
    [244.8, 2.23],
    [278.0, 1.68],
    [312.35, 1.27],
    [341.5, 0.97],
    [359.2, 0.74],
  ]) {
    loft(
      out,
      'metal',
      [geometry(y, r), geometry(y + (detail ? 2.8 : 1.35), r - 0.04)],
      y > 300 ? red : rail,
      { cap: false },
    );
  }
}

function pavilion(out, detail) {
  const n = detail ? 14 : 8;
  const arc = (y, r1, r2) => radialRing(y, r1, r2, n, [0, 0]);
  loft(
    out,
    'concrete',
    [arc(-0.49, 23.6, 18), arc(2.07, 23.9, 18.2), arc(3.22, 21.8, 16.65)],
    white,
  );
  loft(out, 'glass', [arc(2.86, 20.7, 15.12), arc(6.33, 21.1, 15.27)], recess);
  loft(
    out,
    'roof',
    [arc(6.25, 21.9, 16.12), arc(7.34, 21.84, 16.04), arc(8.18, 15.0, 12.05)],
    canopy,
  );
  box(out, 'concrete', [-10.4, -0.42, 13.47], [10.4, 0.54, 32.69], white);
  box(out, 'metal', [-10.1, 5.87, 14.2], [10.1, 6.29, 26.31], pale);
  for (const x of detail ? [-9.3, -5.5, -2, 2, 5.5, 9.3] : [-8.2, 0, 8.2])
    beam(out, 'metal', [x, 0.5, 23.89], [x, 5.91, 23.89], 0.25, 0.27, rail);
}

function buildTower(out, detail) {
  const n = [9, 16, 24, 32][detail];
  body(out, detail, n);
  mast(out, detail);
  pavilion(out, detail);
}
export const buildSkyline = (out) => buildTower(out, 0);
export const buildDistrict = (out) => buildTower(out, 1);
export const buildStreet = (out) => buildTower(out, 2);
export const buildCloseup = (out) => buildTower(out, 3);
