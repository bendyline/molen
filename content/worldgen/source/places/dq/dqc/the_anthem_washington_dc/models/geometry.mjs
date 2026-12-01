/** Four-pylon lobby and deep black marquee on Washington's Southwest Waterfront. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  pylons: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.86, metallic: 0 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.89, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.54, metallic: 0.18 },
  glass: {
    slot: 'window',
    localRef: 'palette:#526c76',
    name: 'tall lobby glazing',
    roughness: 0.28,
    metallic: 0.15,
  },
  sign: {
    slot: 'trim',
    localRef: 'palette:#e9dcbd',
    name: 'ivory marquee sign',
    roughness: 0.65,
    metallic: 0.1,
  },
};
const pavement = [0.54, 0.53, 0.49];
const cement = [0.58, 0.56, 0.5];
const brick = [0.38, 0.24, 0.18];
const charcoal = [0.21, 0.22, 0.21];
const trim = [0.39, 0.42, 0.42];
const panes = [
  [0.22, 0.36, 0.42],
  [0.25, 0.39, 0.43],
  [0.28, 0.42, 0.46],
  [0.3, 0.41, 0.43],
];
const warm = [0.52, 0.45, 0.31];

function face(out, s, q, color) {
  quad(out, s, q, normalFor(...q.slice(0, 3)), color);
}

function hall(out, detail) {
  box(out, 'foundation', [-40, 0, -48], [39, 0.45, 33], pavement);
  box(out, 'brick', [-25.2, 0.43, -45.6], [25, 20.2, 12.0], brick);
  box(out, 'roof', [-25.5, 19.85, -45.9], [25.2, 20.85, 13.6], charcoal);
  box(out, 'pylons', [-12, 19.9, -21.8], [12.7, 23.8, -4.0], cement);
  for (const [x0, x1, h] of [
    [-37.5, -24.4, 31.8],
    [24.3, 37.7, 35.5],
  ]) {
    box(out, 'brick', [x0, 0.42, -40], [x1, 6.6, 28.4], brick);
    box(out, 'pylons', [x0, 6.53, -40], [x1, h - 0.41, 25.4], cement);
    box(out, 'roof', [x0 - 0.25, h - 0.41, -40.2], [x1 + 0.22, h, 25.58], charcoal);
    const cols = detail === 'master' ? 6 : detail === 'district' ? 4 : 2;
    const storeys = detail === 'skyline' ? 3 : 7;
    for (let j = 0; j < storeys; j++) {
      const low = 7.1 + ((h - 8.3) * j) / storeys;
      const high = 7.1 + ((h - 8.3) * (j + 1)) / storeys - 0.8;
      for (let i = 0; i < cols; i++) {
        const a = x0 + ((x1 - x0) * (i + 0.13)) / cols;
        const b = x0 + ((x1 - x0) * (i + 0.88)) / cols;
        face(
          out,
          'glass',
          [
            [a, low, 25.43],
            [b, low, 25.43],
            [b, high, 25.43],
            [a, high, 25.43],
          ],
          panes[(i + j) % panes.length],
        );
      }
    }
  }
}

function facade(out, detail) {
  box(out, 'glass', [-24.2, 0.48, 12], [24.4, 17.9, 27.1], panes[1]);
  for (const x of [-22.7, -7.5, 7.5, 22.7]) {
    box(out, 'pylons', [x - 0.79, 0.45, 26.12], [x + 0.79, 18.738, 29.0], cement);
    if (detail === 'skyline') continue;
    for (const y of [2.7, 5.1, 10.4, 15.05])
      box(out, 'pylons', [x - 0.81, y, 28.97], [x + 0.81, y + 0.055, 29.07], pavement);
  }
  box(out, 'metal', [-24.3, 17.12, 12], [24.4, 18.1, 27.7], charcoal);
  box(out, 'metal', [-21.2, 6.64, 25], [21.5, 8.45, 32.6], charcoal);
  box(out, 'metal', [-21.3, 8.34, 25], [21.6, 8.64, 32.73], trim);
  box(out, 'sign', [-19.6, 6.57, 31.9], [19.6, 6.71, 32.67], warm);
  const spans = detail === 'master' ? 21 : detail === 'district' ? 13 : 6;
  for (let i = 0; i < spans; i++) {
    const a = -22.4 + (44.8 * i) / spans,
      b = a + 44.8 / spans - 0.17;
    const z = 27.21;
    face(
      out,
      'glass',
      [
        [a, 8.65, z],
        [b, 8.65, z],
        [b, 16.64, z],
        [a, 16.64, z],
      ],
      panes[(i + 2) % panes.length],
    );
    face(
      out,
      'glass',
      [
        [a, 0.52, z],
        [b, 0.52, z],
        [b, 6.51, z],
        [a, 6.51, z],
      ],
      panes[i % panes.length],
    );
    if (detail === 'skyline') continue;
    box(out, 'metal', [a - 0.06, 0.55, z], [a + 0.06, 16.63, z + 0.11], trim);
  }
  if (detail === 'skyline') return;
  for (const y of [3.65, 11.2, 14.3])
    box(out, 'metal', [-23, y, 27.06], [23, y + 0.1, 27.38], trim);
}

const letters = [
  [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.22, 0.42, 0.78, 0.42],
  ],
  [
    [0, 0, 0, 1],
    [0, 1, 1, 0],
    [1, 0, 1, 1],
  ],
  [
    [0, 1, 1, 1],
    [0.5, 1, 0.5, 0],
  ],
  [
    [0, 0, 0, 1],
    [1, 0, 1, 1],
    [0, 0.48, 1, 0.48],
  ],
  [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.76, 0.5],
    [0, 0, 1, 0],
  ],
  [
    [0, 0, 0, 1],
    [0, 1, 0.5, 0.47],
    [0.5, 0.47, 1, 1],
    [1, 1, 1, 0],
  ],
];
function lettering(out) {
  for (const [index, paths] of letters.entries()) {
    for (const [x, y, u, v] of paths) {
      const left = -9.1 + 3.19 * index;
      beam(
        out,
        'sign',
        [left + x * 1.91, 7.1 + y * 0.94, 32.67],
        [left + u * 1.91, 7.1 + v * 0.94, 32.67],
        0.11,
        0.12,
        [0.78, 0.7, 0.53],
      );
    }
  }
}

function build(out, detail) {
  hall(out, detail);
  facade(out, detail);
  if (detail !== 'skyline') lettering(out);
}
export const buildModel = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
