/** Deep brick reading hall apertures, canopy bridges and ceremonial steps. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.93 },
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.15 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Recessed reading-hall glazing',
    roughness: 0.4,
    metallic: 0.17,
  },
};
const brick = ['9a553c', 'a45d41', 'a15a3a', 'aa6647', '935039'].map(rgb);
const shadow = rgb('613f34'),
  terra = rgb('9b5c46'),
  dark = rgb('465d5d'),
  glass = rgb('637471');
const deck = rgb('a59d8a'),
  mortar = rgb('b4a093');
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
function circularBay(out, x, y, z, w, h, r, detail, side = 0) {
  const loc = ([u, v, d]) => (side === 0 ? [u, v, d] : [d, v, -u]);
  const n = [16, 24, 32, 40][detail];
  const point = (a) => {
    const c = Math.cos(a),
      s = Math.sin(a),
      norm = Math.max(Math.abs(c), Math.abs(s));
    return [
      loc([x + (w * c) / norm, y + (h * s) / norm, z]),
      loc([x + r * c, y + r * s, z]),
      loc([x + (r - 0.06) * c, y + (r - 0.06) * s, z - 1.65]),
    ];
  };
  for (let i = 0; i < n; i++) {
    const [a, c, e] = point((2 * Math.PI * i) / n),
      [b, d, f] = point((2 * Math.PI * (i + 1)) / n);
    quad(out, 'brick', a, b, d, c, brick[Math.floor((5 * i) / n)]);
    quad(out, 'brick', c, d, f, e, shadow);
    if (detail === 3 && i % 2 === 0) beam(out, 'brick', c, e, 0.048, 0.05, mortar);
  }
  if (detail) {
    for (let i = -1; i <= 1; i++)
      beam(
        out,
        'frame',
        loc([x + i * 1.2, y - r * 0.89, z - 1.71]),
        loc([x + i * 1.2, y + r * 0.89, z - 1.71]),
        0.14,
        0.16,
        shadow,
      );
    beam(
      out,
      'frame',
      loc([x - r * 0.94, y, z - 1.74]),
      loc([x + r * 0.94, y, z - 1.74]),
      0.14,
      0.15,
      shadow,
    );
  }
}
function arch(out, x, y, z, w, h, detail) {
  const n = [8, 14, 18, 22][detail];
  for (let i = 0; i < n; i++) {
    const t = (Math.PI * i) / n,
      u = (Math.PI * (i + 1)) / n;
    const start = [x + (w + 0.38) * Math.cos(t), y + (h + 0.38) * Math.sin(t), z];
    const end = [x + (w + 0.38) * Math.cos(u), y + (h + 0.38) * Math.sin(u), z];
    const a = [x + w * Math.cos(t), y + h * Math.sin(t), z],
      b = [x + w * Math.cos(u), y + h * Math.sin(u), z];
    quad(out, 'brick', start, end, b, a, brick[i % 5]);
    quad(out, 'brick', a, b, [b[0], b[1], z - 1.12], [a[0], a[1], z - 1.12], shadow);
  }
  for (const s of [-1, 1]) {
    const v = x + s * w;
    box(out, 'brick', [v - 0.28, 3.1, z - 1.15], [v + 0.28, y + 0.07, z + 0.04], terra);
  }
}
function wings(out, detail) {
  box(out, 'brick', [-31.1, 0.3, -17.9], [-4.4, 21.12, 14.8], brick[1]);
  box(out, 'brick', [4.45, 0.3, -18.9], [31.4, 22.3, 14.8], brick[2]);
  box(out, 'glass', [-29.1, 9.5, 14.65], [-6.1, 19.5, 15.15], dark);
  box(out, 'glass', [5.6, 8.6, 14.65], [29.8, 21.65, 15.15], dark);
  box(out, 'glass', [31.32, 10.7, -14.32], [31.53, 21.2, 12.8], dark);
  circularBay(out, -16.9, 15.72, 17.15, 12.03, 5.4, 4.65, detail);
  circularBay(out, 17.71, 15.9, 17.2, 12.4, 6.42, 5.22, detail);
  circularBay(out, -0.31, 15.3, 33.37, 14.27, 6.7, 5.19, detail, 1);
  box(out, 'brick', [30.11, 7.71, 14.28], [33.43, 23, 17.38], brick[2]);
  box(out, 'brick', [30.93, 8.58, -16.01], [33.43, 22.05, -13.93], brick[1]);
  box(out, 'brick', [31.21, 21.94, -15.03], [33.44, 23, 15.38], brick[3]);
  for (const [lo, hi, top] of [
    [-31.28, -4.42, 21.65],
    [4.43, 31.62, 23],
  ]) {
    box(out, 'brick', [lo, top - 1.8, 14.79], [hi, top, 17.45], brick[2]);
    box(out, 'brick', [lo, 0.2, 14.79], [hi, 1.95, 17.2], terra);
    const cols = [4, 6, 8, 9][detail];
    for (let i = 0; i <= cols; i++) {
      const x = lo + ((hi - lo) * i) / cols;
      box(out, 'brick', [x - 0.39, 1.93, 15.04], [x + 0.39, 9.08, 17.15], brick[i % 5]);
      if (detail >= 2 && i < cols)
        box(
          out,
          'glass',
          [x + 0.41, 2.12, 17.02],
          [x + (hi - lo) / cols - 0.42, 6.38, 17.13],
          dark,
        );
    }
    box(out, 'brick', [lo, 7.52, 14.96], [hi, 8.51, 17.2], brick[2]);
    box(out, 'roof', [lo + 1.1, top - 0.61, -16.18], [hi - 0.54, top - 0.34, 14.65], deck);
  }
  box(out, 'brick', [-29.85, 18.45, -18.55], [-13.2, 22.29, -8.4], brick[3]);
  box(out, 'brick', [22.5, 19.4, -18.86], [31.69, 22.95, -8.43], brick[4]);
}
function entrance(out, detail) {
  box(out, 'stone', [-34.5, -0.43, -21], [34.5, 0.27, 31.85], deck);
  box(out, 'brick', [-5.3, 0.25, -16.38], [5.4, 16.2, 13.57], brick[3]);
  box(out, 'brick', [-5.9, 5.17, 12.82], [5.83, 6.13, 19.82], brick[2]);
  box(out, 'glass', [-4.18, 5.8, 13.48], [4.34, 10.59, 14.8], glass);
  arch(out, 0.13, 8.5, 16.23, 3.85, 3.32, detail);
  const stairs = [7, 11, 15, 19][detail];
  for (let i = 0; i < stairs; i++) {
    const u = i / stairs,
      z = 33.4 - (14.4 * i) / stairs;
    box(
      out,
      'brick',
      [-7.75, 0.2, z - 14.4 / stairs],
      [7.85, 0.31 + 5.15 * u, z],
      i % 2 ? terra : brick[4],
    );
  }
  for (const s of [-1, 1]) {
    beam(out, 'brick', [s * 7.88, 0.52, 32.95], [s * 7.88, 6.0, 18.23], 0.61, 0.81, terra);
    box(out, 'brick', [s * 5.51 - 0.85, 0.23, 13.92], [s * 5.51 + 0.85, 12.37, 18.94], brick[3]);
  }
}
function library(out, detail) {
  entrance(out, detail);
  wings(out, detail);
}
export const buildSkyline = (out) => library(out, 0);
export const buildDistrict = (out) => library(out, 1);
export const buildStreet = (out) => library(out, 2);
export const buildCloseup = (out) => library(out, 3);
