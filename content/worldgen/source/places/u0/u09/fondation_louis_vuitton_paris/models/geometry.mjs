/** Twelve double-curved sails over irregular white gallery volumes. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.45, roughness: 0.41 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.74 },
  glass: {
    slot: 'window',
    localRef: 'palette:#adc8d5',
    name: 'Curved blue-silver glazing',
    alphaMode: 'BLEND',
    baseColorFactor: [0.86, 0.97, 1, 0.84],
    roughness: 0.32,
    metallic: 0.22,
    doubleSided: true,
  },
  window: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Recessed gallery entry glazing',
    roughness: 0.45,
    metallic: 0.2,
  },
};
const base = rgb('9fa69b');
const concrete = rgb('d1d1c6');
const cream = rgb('d9d9cf');
const metal = rgb('bbc3c0');
const ramp = rgb('aeb5a9');
const dark = rgb('4e6874');
const wood = rgb('b79f76');
const glass = ['a5b8bd', 'acc1c8', '8faebc', 'c2cdd0', 'bcc6c5'].map(rgb);

function tri(out, slot, a, b, c, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}
function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
function gallery(out, points, baseY, offset, shade) {
  const middle = points.reduce((p, q) => p.map((v, i) => v + q[i] / points.length), [0, 0, 0]);
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    const lower = (v) => [v[0] + offset[0], baseY, v[2] + offset[1]];
    quad(out, 'wall', lower(a), a, b, lower(b), shade);
    tri(out, 'wall', middle, b, a, i % 3 === 0 ? cream : shade);
  }
}
const sails = [
  [-42, 20, 0.18, 43, 10, 30, 14],
  [-17, 28, -0.25, 52, 12, 39, 18],
  [19, 28, 0.12, 49, 11, 35, 17],
  [43, 21, 0.76, 44, 8, 31, 15],
  [55, 3, -1.11, 43, 13, 37, 14],
  [37, -9, -0.43, 47, 17, 42, 20],
  [6, -2, 0.17, 61, 21, 46, 26],
  [-31, -5, -0.38, 51, 18, 40, 23],
  [-50, -10, 1.08, 39, 10, 33, 16],
  [-37, -24, -0.71, 45, 11, 32, 14],
  [-5, -28, 0.36, 53, 13, 37, 19],
  [28, -27, -0.33, 47, 10, 32, 17],
];
function sail(out, detail, sailInfo, index) {
  const [ox, oz, angle, span, baseY, crest, sweep] = sailInfo;
  const sin = Math.sin(angle),
    cos = Math.cos(angle);
  function point(u, v) {
    const across = 2 * u - 1;
    const crown = Math.cos((Math.PI * across) / 2);
    const w = (span / 2) * across * (0.72 + 0.28 * Math.sin((Math.PI * v) / 2));
    const z =
      sweep * (0.17 * v + 0.71 * v * v) * (0.48 + crown * 0.52) + 5.4 * across * across * (1 - v);
    const y = baseY + (crest - baseY) * v - (1 - crown) * (2.2 + 8.5 * v);
    return [ox + cos * w + sin * z, y, oz - sin * w + cos * z];
  }
  const n = [5, 8, 13, 17][detail],
    m = [3, 5, 8, 10][detail];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      const a = point(i / n, j / m),
        b = point((i + 1) / n, j / m),
        c = point((i + 1) / n, (j + 1) / m),
        d = point(i / n, (j + 1) / m);
      quad(out, 'glass', a, b, c, d, glass[(i + 2 * j + index) % 5]);
      if (detail >= 2 && j % 3 === 0) beam(out, 'metal', a, b, 0.12, 0.12, metal);
    }
  }
  const ribs = [0, 2, 4, 6][detail];
  for (let k = 0; k < ribs; k++) {
    const u = (k + 0.5) / ribs;
    let last = point(u, 0);
    for (let j = 1; j <= m; j++) {
      const current = point(u, j / m);
      beam(out, 'timber', last, current, [0, 0.39, 0.29, 0.23][detail], 0.27, wood);
      last = current;
    }
  }
  for (const u of [0.25, 0.77]) {
    const join = point(u, 0.62);
    const anchor = [ox + 0.43 * (join[0] - ox), Math.max(1.05, baseY - 8), oz * 0.7];
    beam(out, 'timber', anchor, join, 0.62, 0.68, wood);
  }
}
function museum(out, detail) {
  box(out, 'wall', [-64.7, -0.38, -39], [65.3, 0.48, 47.1], base);
  gallery(
    out,
    [
      [-46, 21, -18],
      [-23, 28, -31],
      [12, 24, -30],
      [32, 21, -13],
      [18, 18, 13],
      [-30, 18, 15],
    ],
    0.43,
    [6, 1],
    concrete,
  );
  gallery(
    out,
    [
      [-13, 26, -12],
      [11, 31, -29],
      [43, 24, -18],
      [51, 16, 1],
      [37, 19, 20],
      [5, 20, 19],
    ],
    0.41,
    [-3, 2],
    cream,
  );
  gallery(
    out,
    [
      [-53, 17, -10],
      [-31, 24, -8],
      [-18, 16, 6],
      [-26, 13, 25],
      [-45, 13, 18],
      [-61, 10, 8],
    ],
    0.47,
    [4, 1],
    cream,
  );
  gallery(
    out,
    [
      [24, 16, 11],
      [53, 21, 4],
      [60, 17, 18],
      [51, 14, 30],
      [33, 14, 34],
      [15, 11, 25],
    ],
    0.42,
    [-1, -3],
    concrete,
  );
  gallery(
    out,
    [
      [-29, 12, 3],
      [-12, 16, 4],
      [3, 15, 11],
      [6, 11, 30],
      [-15, 12, 32],
      [-29, 13, 20],
    ],
    0.41,
    [3, -1],
    cream,
  );
  box(out, 'window', [-15.8, 0.51, 18.7], [21.5, 7.6, 28.75], dark);
  box(out, 'wall', [-17.2, 7.59, 17.5], [22.99, 8.4, 29.15], cream);
  box(out, 'wall', [-19.9, 0.41, 27.37], [25.18, 1.4, 42.3], ramp);
  for (let i = 0; i < [3, 6, 10, 14][detail]; i++) {
    const n = [3, 6, 10, 14][detail];
    const x = -14.2 + (35 * i) / (n - 1);
    beam(out, 'metal', [x, 0.68, 28.77], [x, 7.3, 28.77], 0.15, 0.18, metal);
  }
  for (let i = 0; i < sails.length; i++) sail(out, detail, sails[i], i);
}
export const buildSkyline = (out) => museum(out, 0);
export const buildDistrict = (out) => museum(out, 1);
export const buildStreet = (out) => museum(out, 2);
export const buildCloseup = (out) => museum(out, 3);
