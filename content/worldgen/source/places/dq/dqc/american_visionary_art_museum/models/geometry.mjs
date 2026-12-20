/** Industrial brick wing and curved glass-and-mosaic lobby on Key Highway. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.86, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.57, metallic: 0.17 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.63, metallic: 0.14 },
  glass: {
    slot: 'window',
    localRef: 'palette:#3a5b74',
    name: 'cobalt gallery glass',
    roughness: 0.29,
    metallic: 0.13,
  },
  mosaic: {
    slot: 'wall',
    localRef: 'palette:#67878d',
    name: 'reflective tile field',
    roughness: 0.54,
    metallic: 0.19,
  },
};
const brick = [0.45, 0.28, 0.21];
const oldBrick = [0.38, 0.25, 0.19];
const mortar = [0.56, 0.52, 0.45];
const cement = [0.55, 0.55, 0.5];
const charcoal = [0.28, 0.31, 0.3];
const copper = [0.5, 0.62, 0.59];
const blue = [0.21, 0.37, 0.46];
const mix = [
  [0.25, 0.37, 0.44],
  [0.38, 0.57, 0.64],
  [0.31, 0.48, 0.54],
  [0.61, 0.68, 0.64],
  [0.68, 0.61, 0.45],
  [0.64, 0.65, 0.61],
  [0.31, 0.45, 0.39],
  [0.47, 0.53, 0.5],
];

function face(out, s, p, color) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), color);
}
function masonry(out, detail) {
  box(out, 'base', [-22.8, 0, -18.1], [24.8, 0.44, 20.9], cement);
  box(out, 'brick', [-21.8, 0.43, -17], [6.1, 12.91, 9.4], oldBrick);
  box(out, 'brick', [-18.2, 0.43, 8.1], [3.6, 12.18, 10.4], brick);
  box(out, 'brick', [-21.9, 12.3, -17.1], [6.1, 13.4, 8.9], brick);
  const eaves = [
    [-22.25, 13.4, -17.4],
    [-22.25, 13.4, 9.7],
    [6.4, 13.4, 9.7],
    [6.4, 13.4, -17.4],
  ];
  const ridge = [
    [-21.9, 15.27, -6.38],
    [-21.9, 15.27, -3.11],
    [6.0, 15.27, -3.11],
    [6.0, 15.27, -6.38],
  ];
  loft(out, 'roof', [eaves, ridge], charcoal);
  box(out, 'trim', [-22.23, 11.91, -17.29], [6.19, 12.17, 9.54], mortar);
  const openings = detail === 'skyline' ? 4 : 9;
  for (let i = 0; i < openings; i++) {
    const a = -16.62 + (25.6 * i) / openings,
      b = a + (25.6 / openings) * 0.62;
    for (const y of [1.6, 6.88]) {
      face(
        out,
        'glass',
        [
          [-21.87, y, a],
          [-21.87, y, b],
          [-21.87, y + 3.5, b],
          [-21.87, y + 3.5, a],
        ],
        blue,
      );
      if (detail === 'skyline') continue;
      box(out, 'trim', [-22.0, y - 0.12, a - 0.14], [-21.76, y + 0.15, b + 0.14], mortar);
      box(
        out,
        'trim',
        [-22.02, y, (a + b) / 2 - 0.035],
        [-21.76, y + 3.5, (a + b) / 2 + 0.035],
        charcoal,
      );
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = -20.8 + 3.72 * i,
      b = a + 2.48;
    box(out, 'glass', [a, 6.4, 10.38], [b, 10.8, 10.49], blue);
    if (detail !== 'skyline') {
      box(out, 'trim', [a - 0.1, 6.24, 10.46], [b + 0.1, 6.47, 10.62], mortar);
      box(out, 'trim', [a - 0.1, 10.6, 10.46], [b + 0.1, 10.83, 10.62], mortar);
    }
  }
}

function entrance(out, detail) {
  const count = { master: 56, district: 28, skyline: 16 }[detail];
  const center = [8.9, 3.0];
  const base = (y, dx) => radialRing(y, 14.8 + dx, 12.2 + dx, count, center);
  loft(out, 'mosaic', [base(0.43, 0), base(9.66, 0)], mix[3]);
  const lower = base(9.59, 0.01),
    upper = base(12.75, -0.4);
  for (let i = 0; i < count; i++) {
    const k = (i + 1) % count;
    face(out, 'glass', [lower[i], lower[k], upper[k], upper[i]], blue);
  }
  const cap = base(13.35, 2.3).map(([x, y, z]) => [x, y + 0.052 * (x - 8.9) + 0.038 * z, z]);
  const edge = cap.map(([x, y, z]) => [x, y + 0.48, z]);
  loft(out, 'roof', [cap, edge], copper);
  if (detail !== 'skyline') {
    for (let i = 0; i < count; i += Math.max(1, Math.floor(count / 12))) {
      const [x, y, z] = cap[i];
      beam(
        out,
        'trim',
        [center[0] + (x - center[0]) * 0.67, y - 0.7, center[1] + (z - center[1]) * 0.67],
        [x, y - 0.05, z],
        0.12,
        0.16,
        charcoal,
      );
    }
  }
  mosaic(out, detail);
  box(out, 'glass', [5.35, 0.44, 14.91], [13.05, 3.55, 15.49], blue);
  box(out, 'trim', [4.73, 3.52, 14.72], [13.59, 3.98, 15.7], charcoal);
  for (const x of [5.4, 8, 10.56, 13.02])
    box(out, 'trim', [x - 0.06, 0.44, 15.4], [x + 0.06, 3.6, 15.53], charcoal);
}

function mosaic(out, detail) {
  const cols = { master: 90, district: 45, skyline: 18 }[detail];
  const rows = { master: 18, district: 10, skyline: 4 }[detail];
  const point = (a, y) => [8.9 + 14.87 * Math.cos(a), y, 3 + 12.26 * Math.sin(a)];
  for (let i = 0; i < cols; i++) {
    const a = 3.12 - (3.68 * i) / cols,
      b = 3.12 - (3.68 * (i + 0.94)) / cols;
    for (let j = 0; j < rows; j++) {
      const low = 0.48 + (9.11 * j) / rows,
        high = 0.48 + (9.11 * (j + 0.95)) / rows;
      if (a > 1.25 && a < 1.82 && low < 3.63) continue;
      const wave = Math.sin(a * 7.4 - (j / rows) * 7.2) + 0.6 * Math.sin(a * 3.1 + j * 0.21);
      const tone = (Math.floor((wave + 1.6) * 1.75) + ((i * 13 + j * 7) % 4)) % mix.length;
      face(
        out,
        'mosaic',
        [point(a, low), point(b, low + 0.025), point(b, high), point(a, high + 0.016)],
        mix[tone],
      );
    }
  }
}

function build(out, detail) {
  masonry(out, detail);
  entrance(out, detail);
}
export const buildModel = layered(outward((out) => build(out, 'master')));
export const buildDistrict = layered(outward((out) => build(out, 'district')));
export const buildSkyline = layered(outward((out) => build(out, 'skyline')));
