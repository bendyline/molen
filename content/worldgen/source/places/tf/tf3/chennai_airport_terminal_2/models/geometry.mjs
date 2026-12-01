/** Chennai's integrated terminal with the gilded columns and continuous glazed canopy edge. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  shell: { slot: 'wall', graph: 'concrete_panel', roughness: 0.81, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.54, metallic: 0.26 },
  frame: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.49, metallic: 0.18 },
  gold: {
    slot: 'trim',
    localRef: 'palette:#b89a4e',
    name: 'pale gold public canopy supports',
    roughness: 0.54,
    metallic: 0.09,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#789ca0',
    name: 'continuous terminal glazing',
    roughness: 0.26,
    metallic: 0.19,
  },
  rooflight: {
    slot: 'roof',
    localRef: 'palette:#b0c8bc',
    name: 'diffuse upper rooflight bands',
    roughness: 0.35,
    metallic: 0.13,
  },
};
const concrete = [0.57, 0.57, 0.52];
const cream = [0.73, 0.72, 0.64];
const silver = [0.64, 0.67, 0.65];
const gold = [0.65, 0.49, 0.23];
const shade = [0.27, 0.37, 0.39];
const tint = [
  [0.3, 0.43, 0.44],
  [0.32, 0.46, 0.46],
  [0.36, 0.49, 0.47],
];

function face(out, slot, p, c, reverse = false) {
  const q = reverse ? [...p].reverse() : p;
  quad(out, slot, q, normalFor(...q.slice(0, 3)), c);
}

function crown(x, z) {
  const t = (x + 161) / 322;
  const sweep = 2.22 * Math.sin(t * 3 * Math.PI - 0.32) + 1.75 * Math.sin(t * Math.PI);
  const depth = 1 - Math.abs(z - 1) / 90;
  return 25.85 + sweep * (0.43 + 0.57 * depth) + 2.8 * depth;
}

function roof(out, detail) {
  const n = { master: 84, district: 44, skyline: 21 }[detail];
  const span = 322 / n;
  const rows = detail === 'master' ? 7 : detail === 'district' ? 5 : 3;
  const edge = (x, z) => [x, crown(x, z), z];
  const down = ([x, y, z]) => [x, y - 0.64, z];
  for (let i = 0; i < n; i++) {
    const x0 = -161 + span * i,
      x1 = x0 + span;
    for (let j = 0; j < rows; j++) {
      const z0 = -53 + (j * 115) / rows,
        z1 = -53 + ((j + 1) * 115) / rows;
      const q = [edge(x0, z0), edge(x0, z1), edge(x1, z1), edge(x1, z0)];
      const lit = detail !== 'skyline' && j === 2 && (i % 20 === 4 || i % 20 === 5 || i % 20 === 6);
      face(out, lit ? 'rooflight' : 'roof', q, lit ? [0.53, 0.63, 0.6] : silver);
      if (j === rows - 1) face(out, 'shell', q.map(down), cream, true);
    }
    const p = edge(x0, 62),
      q = edge(x1, 62);
    face(out, 'frame', [down(p), down(q), q, p], silver);
    const a = edge(x0, -53),
      b = edge(x1, -53);
    face(out, 'frame', [down(b), down(a), a, b], silver);
  }
  for (const x of [-161, 161]) {
    const front = edge(x, 62),
      back = edge(x, -53);
    face(out, 'frame', [down(front), down(back), back, front], silver, x < 0);
  }
}

function concourse(out, detail) {
  box(out, 'base', [-165, 0, -55.2], [165, 0.49, 65], concrete);
  box(out, 'shell', [-155, 0.47, -49], [155, 7.2, 42.2], cream);
  box(out, 'glass', [-156, 7.18, -46.9], [156, 24.6, 46.01], shade);
  box(out, 'shell', [-156.6, 23.9, -48.2], [156.6, 25.6, 46.4], cream);
  box(out, 'shell', [-142.4, 0.49, 42.15], [141.8, 7.64, 60.1], cream);
  box(out, 'base', [-155.2, 7.58, 42.19], [155.2, 8.03, 62.5], concrete);
  const n = { master: 66, district: 32, skyline: 12 }[detail];
  for (const sign of [-1, 1]) {
    const z = sign > 0 ? 46.14 : -47.08;
    for (let i = 0; i < n; i++) {
      const x = -155.9 + (i * 311.8) / n,
        x1 = x + 311.8 / n - 0.116;
      const high = Math.min(25.1, crown(x, z) - 1.01);
      const q = [
        [x, 8.05, z],
        [x1, 8.05, z],
        [x1, high, z],
        [x, high, z],
      ];
      face(out, 'glass', q, tint[i % tint.length], sign < 0);
      if (detail === 'skyline') continue;
      box(out, 'frame', [x - 0.071, 7.9, z - 0.042], [x + 0.055, high, z + 0.085], silver);
      for (const y of [13.3, 19.16]) {
        const fz = z + sign * 0.09;
        face(
          out,
          'frame',
          [
            [x, y, fz],
            [x1, y, fz],
            [x1, y + 0.079, fz],
            [x, y + 0.079, fz],
          ],
          silver,
          sign < 0,
        );
      }
    }
  }
  if (detail === 'skyline') return;
  const gates = detail === 'master' ? 31 : 14;
  for (let i = 0; i < gates; i++) {
    const x = -141.2 + (i * 281) / gates,
      x1 = x + 281 / gates - 0.65;
    face(
      out,
      'glass',
      [
        [x, 0.56, 60.17],
        [x1, 0.56, 60.17],
        [x1, 5.52, 60.17],
        [x, 5.52, 60.17],
      ],
      shade,
    );
  }
  for (const x of [-157, 157]) {
    for (let i = 0; i < 9; i++) {
      const z = -44.7 + (i * 89.8) / 9;
      const q = [
        [x, 8.18, z],
        [x, 8.18, z + 8.15],
        [x, 22.8, z + 8.15],
        [x, 22.8, z],
      ];
      face(out, 'glass', q, shade, x > 0);
    }
  }
}

function canopyColumns(out, detail) {
  const n = { master: 17, district: 11, skyline: 7 }[detail];
  for (let i = 0; i < n; i++) {
    const x = -152.5 + (i * 305) / (n - 1);
    const top = crown(x, 58.8) - 0.49;
    const pivot = [x, 19.6, 55.9];
    beam(out, 'gold', [x, 7.92, 55.9], pivot, 0.85, 0.81, gold);
    for (const t of [-1, 1]) {
      beam(out, 'gold', pivot, [x + t * 2.65, top, 57.6], 0.53, 0.64, gold);
    }
    if (detail !== 'skyline')
      box(out, 'base', [x - 0.58, 7.94, 55.28], [x + 0.59, 8.31, 56.49], concrete);
  }
}

function terminal(out, detail) {
  concourse(out, detail);
  canopyColumns(out, detail);
  roof(out, detail);
}
export const buildModel = (out) => terminal(out, 'master');
export const buildDistrict = (out) => terminal(out, 'district');
export const buildSkyline = (out) => terminal(out, 'skyline');
