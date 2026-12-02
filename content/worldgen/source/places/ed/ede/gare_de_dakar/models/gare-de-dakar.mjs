import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  pale: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.93 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.89 },
  plinth: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.94 },
  glass: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.46 },
};
const cream = rgb('e2c9a6'),
  beige = rgb('d2b594'),
  pale = rgb('f0d9b9');
const terracotta = rgb('ab694e'),
  dust = rgb('ae9d8a'),
  deep = rgb('66685b');
const red = rgb('ad8c6c'),
  dark = rgb('66564b');
const footing = -1.95;
const rearNotch = -1.4;

function hip(out, x, z, r, s, y, h, topRatio, tier) {
  const A = [x - r, y, z - s],
    B = [x + r, y, z - s],
    C = [x + r, y, z + s],
    D = [x - r, y, z + s];
  const p = [x - r * topRatio, y + h, z],
    q = [x + r * topRatio, y + h, z];
  quad4(out, 'tile', A, p, q, B, terracotta);
  quad4(out, 'tile', D, C, q, p, terracotta);
  tri(out, 'tile', A, D, p, terracotta);
  tri(out, 'tile', C, B, q, terracotta);
  box(out, 'stone', [x - r, y - 0.16, z - s], [x + r, y, z + s], pale);
  if (tier === 3)
    box(
      out,
      'tile',
      [p[0] - 0.075, p[1] - 0.05, z - 0.09],
      [q[0] + 0.075, q[1] + 0.09, z + 0.09],
      terracotta,
    );
}

function arch(out, x, y, z, w, h, steps, band) {
  const center = y + 0.61 * h;
  quad4(out, 'glass', [x - w, y, z], [x + w, y, z], [x + w, center, z], [x - w, center, z], deep);
  for (let i = 0; i < steps; i++) {
    const a = (Math.PI * i) / steps,
      b = (Math.PI * (i + 1)) / steps;
    const f = (t, outer, z1) => [
      x + (w + outer) * Math.cos(t),
      center + (h * 0.39 + outer) * Math.sin(t),
      z1,
    ];
    tri(out, 'glass', [x, center, z], f(a, 0, z), f(b, 0, z), deep);
    if (band > 0)
      quad4(
        out,
        'stone',
        f(a, 0, z + 0.016),
        f(a, band, z + 0.016),
        f(b, band, z + 0.016),
        f(b, 0, z + 0.016),
        pale,
      );
  }
  if (band > 0)
    for (const s of [-1, 1]) {
      const p = x + s * (w + band / 2);
      box(out, 'stone', [p - band / 2, y, z - 0.009], [p + band / 2, center, z + 0.065], pale);
    }
}

function circle(out, x, y, z, r, n, clock) {
  const at = (a, d) => [x + d * Math.cos(a), y + d * Math.sin(a), z];
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    tri(out, clock ? 'stone' : 'glass', [x, y, z], at(a, r), at(b, r), clock ? pale : deep);
    quad4(out, 'stone', at(a, r), at(a, r + 0.11), at(b, r + 0.11), at(b, r), red);
  }
  if (clock) {
    box(out, 'glass', [x - 0.043, y, z - 0.031], [x + 0.043, y + r * 0.81, z + 0.043], dark);
    box(out, 'glass', [x, y - 0.028, z - 0.029], [x + r * 0.57, y + 0.028, z + 0.044], dark);
  }
}

function build(out, tier) {
  // The historic station's two wings enclose an open rail-side recess.
  box(out, 'plinth', [-24.35, footing, rearNotch], [24.35, 0.52, 14.12], dust);
  box(out, 'pale', [-24.17, 0.52, rearNotch], [24.17, 7.39, 13.42], cream);
  box(out, 'pale', [-12.15, 0.53, 12.8], [12.15, 8.58, 14.07], beige);
  box(out, 'stone', [-12.32, 7.91, 13.82], [12.32, 8.59, 14.3], pale);
  box(out, 'pale', [-12.25, 7.39, rearNotch], [12.25, 9.43, 11.9], cream);
  hip(out, 0, 5.27, 12.42, 6.92, 9.43, 3.2, 0.72, tier);
  for (const s of [-1, 1]) {
    const x = s * 18.27;
    box(out, 'plinth', [x - 6.08, footing, -13.8], [x + 6.08, 0.52, rearNotch], dust);
    box(out, 'pale', [x - 5.91, 0.52, -13.6], [x + 5.91, 7.39, rearNotch], cream);
    hip(out, x, -0.04, 6.19, 13.84, 7.39, 2.82, 0.44, tier);
  }

  const timeZ = 14.07;
  box(out, 'pale', [-3.91, 8.56, 10.1], [3.91, 16.23, timeZ], cream);
  box(out, 'stone', [-4.18, 11.16, 10.08], [4.18, 11.43, 14.16], pale);
  box(out, 'stone', [-3.61, 16.17, 9.94], [3.61, 16.51, 14.24], pale);
  hip(out, 0, 12.08, 3.63, 2.17, 16.51, 2.32, 0.36, tier);
  const n = [5, 8, 11, 14][tier];
  for (const x of [-7.74, 0, 7.74]) {
    arch(out, x, 0.74, 14.089, x === 0 ? 2.08 : 1.67, x === 0 ? 6.39 : 5.65, n, tier ? 0.27 : 0);
    if (tier) circle(out, x, 7.3, 14.12, x === 0 ? 0.42 : 0.65, n, false);
  }
  if (tier) circle(out, 0, 13.73, 14.103, 1.09, n, true);
  const count = [3, 4, 5, 6][tier];
  for (let i = 0; i < count; i++) {
    const z = 13.83 + 2.53 * (1 - i / count);
    box(out, 'plinth', [-12.9, -0.5, 13.77], [12.9, (0.51 * (i + 1)) / count, z], dust);
  }
  if (!tier) return;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = side * (14.27 + i * 3.71);
      arch(out, x, 1.78, 13.442, 0.87, 3.54, n, tier >= 2 ? 0.16 : 0);
      if (tier === 3) {
        box(out, 'stone', [x - 0.97, 1.62, 13.32], [x + 0.97, 1.85, 13.55], red);
        box(out, 'stone', [x - 0.061, 1.82, 13.48], [x + 0.061, 5.09, 13.541], pale);
      }
    }
  }
  if (tier === 3) {
    for (let i = 0; i < 14; i++) {
      const x = (i - 6.5) * 3.24;
      box(out, 'stone', [x - 0.14, 6.85, 13.33], [x + 0.14, 7.19, 13.62], pale);
    }
  }
}
export const buildMaster = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
