/** Faceted prayer dome, four minarets and the compact stepped reservoir platform. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  roof: {
    slot: 'roof',
    localRef: 'palette:#b7d3d2',
    name: 'Faceted turquoise and gray roof panels',
    roughness: 0.47,
    metallic: 0.19,
  },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.44, metallic: 0.27 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Shaded mosque glazing and doors',
    roughness: 0.41,
    metallic: 0.23,
  },
};
const white = rgb('d9dacb'),
  pale = rgb('c7c6b3'),
  gray = rgb('a6ada2'),
  sand = rgb('b9b9aa');
const dark = rgb('506d71'),
  blue = rgb('789591'),
  gold = rgb('b19b62');
const mosaic = ['7a9c9e', '91a9a8', 'a0b5b2', '72969a', '8da7a7', 'b9c4bb'].map(rgb);
const mast = ['d0d6c4', 'bdcdbd', 'adbcad', 'b7cab9'].map(rgb);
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
function mix(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}
function ring(a, half, y, cut) {
  const s = Math.sin(a),
    c = Math.cos(a);
  const square = Math.max(Math.abs(s), Math.abs(c));
  const oct = 1 - cut + cut / square;
  return [half * oct * c, y, half * oct * s];
}
function roof(out, detail) {
  const n = [16, 32, 44, 64][detail];
  const bands = [
    [47.8, 14.5, 0.87],
    [45.1, 20.2, 0.8],
    [37.9, 25.8, 0.725],
    [30.5, 30.15, 0.66],
    [31.9, 32.23, 0.61],
    [22.8, 41.3, 0.58],
    [17.8, 43.3, 0.53],
    [12.6, 49.2, 0.43],
    [7.2, 54.45, 0.27],
    [2.15, 56.6, 0.1],
  ];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    for (let j = 0; j < bands.length - 1; j++) {
      const [w, y, c] = bands[j],
        [v, h, d] = bands[j + 1];
      const p = ring(a, w, y, c),
        q = ring(b, w, y, c),
        r = ring(b, v, h, d),
        s = ring(a, v, h, d);
      const tint = j === 3 || j === 5 ? pale : mosaic[(i + 2 * j) % 6];
      if (detail >= 2) {
        const loose = mix(mix(p, r, 0.5), mix(q, s, 0.5), 0.5);
        tri(out, 'roof', p, s, loose, tint);
        tri(out, 'roof', s, r, loose, mosaic[(i + j + 3) % 6]);
        tri(out, 'roof', r, q, loose, tint);
        tri(out, 'roof', q, p, loose, mosaic[(i + 2 * j + 4) % 6]);
      } else quad(out, 'roof', p, s, r, q, tint);
      if (detail >= 1 && j % 3 === 0 && i % 2 === 0) beam(out, 'trim', p, s, 0.15, 0.17, white);
    }
    tri(out, 'roof', [0, 58, 0], ring(b, 2.15, 56.6, 0.1), ring(a, 2.15, 56.6, 0.1), mosaic[4]);
  }
}
function minaret(out, x, z, detail) {
  const levels = [
    [0.56, 3.06],
    [6.45, 2.95],
    [43.1, 2.02],
    [69.5, 1.64],
    [87.2, 1.24],
    [94.2, 0.86],
    [97.8, 0.45],
  ];
  const n = detail ? 8 : 6;
  const point = (theta, r, y) => [x + r * Math.cos(theta), y, z + r * Math.sin(theta)];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    for (let j = 0; j < levels.length - 1; j++) {
      const [y, r] = levels[j],
        [h, w] = levels[j + 1];
      const p = point(a, r, y),
        q = point(b, r, y),
        s = point(a, w, h),
        t = point(b, w, h);
      quad(out, 'wall', p, s, t, q, mast[(i + j) % 4]);
      if (detail >= 2 && j > 0 && i % 2 === 0)
        beam(out, 'trim', mix(p, s, 0.08), mix(p, s, 0.96), 0.12, 0.19, j > 3 ? gray : blue);
    }
    tri(out, 'trim', [x, 99, z], point(b, 0.45, 97.8), point(a, 0.45, 97.8), gold);
  }
  if (detail) {
    for (const [y, r] of [
      [6.21, 3.07],
      [43.0, 2.14],
      [69.47, 1.81],
      [87.15, 1.38],
      [94.15, 0.95],
    ])
      tube(out, 'trim', [x, y - 0.18, z], [x, y + 0.18, z], r, white, n);
  }
}
function hall(out, detail) {
  box(out, 'wall', [-58.5, -0.4, -58.5], [58.5, 0.62, 62], sand);
  box(out, 'wall', [-50.15, 0.48, -50.15], [50.15, 2.23, 50.15], pale);
  box(out, 'wall', [-49.5, 2.18, -49.5], [49.5, 7.9, 49.5], white);
  box(out, 'glass', [-46.39, 7.61, -46.8], [46.5, 14.75, 46.68], dark);
  for (const s of [-1, 1]) {
    box(out, 'wall', [-49.6, 6.9, s * 48.25 - 0.92], [49.6, 7.76, s * 48.25 + 0.92], white);
    box(out, 'wall', [s * 48.46 - 0.78, 6.9, -49.4], [s * 48.46 + 0.78, 7.76, 49.4], white);
  }
  const n = [5, 9, 13, 16][detail];
  for (let i = 0; i < n; i++) {
    const v = -46.12 + (92.24 * i) / (n - 1);
    for (const s of [-1, 1]) {
      box(
        out,
        'wall',
        [v - 0.33, 6.84, s * 47.42 - 0.72],
        [v + 0.34, 15.73, s * 47.42 + 0.72],
        white,
      );
      if (detail)
        box(
          out,
          'wall',
          [s * 47.54 - 0.65, 6.85, v - 0.37],
          [s * 47.54 + 0.65, 15.71, v + 0.37],
          white,
        );
    }
  }
  box(out, 'glass', [-18.54, 2.2, 49.44], [18.64, 7.3, 50.43], dark);
  box(out, 'trim', [-20.1, 6.8, 47.29], [20.1, 7.55, 54.4], white);
  for (let i = 0; i < (detail >= 1 ? 9 : 4); i++) {
    const m = detail >= 1 ? 9 : 4;
    const x = -17.2 + (34.4 * i) / (m - 1);
    beam(out, 'trim', [x, 2.21, 50.47], [x, 7.26, 50.47], 0.19, 0.2, gold);
  }
  const steps = [4, 7, 10, 13][detail];
  for (let i = 0; i < steps; i++) {
    const z = 69.3 - (15.7 * i) / steps;
    box(
      out,
      'wall',
      [-26.21, 0.43, z - 15.7 / steps],
      [26.21, 0.49 + (1.65 * i) / steps, z],
      i % 2 ? white : pale,
    );
  }
  for (const x of [-54.8, 54.8]) for (const z of [-53, 53]) minaret(out, x, z, detail);
}
function mosque(out, detail) {
  hall(out, detail);
  roof(out, detail);
}
export const buildSkyline = (out) => mosque(out, 0);
export const buildDistrict = (out) => mosque(out, 1);
export const buildStreet = (out) => mosque(out, 2);
export const buildCloseup = (out) => mosque(out, 3);
