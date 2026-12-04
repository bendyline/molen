/** Guindy hospital campus front, with pale wings and a red framed glazed entrance. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.12 },
  red: {
    slot: 'wall',
    localRef: 'palette:#a0594e',
    name: 'warm brick-red fascia',
    roughness: 0.84,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#719193',
    name: 'recessed hospital glazing',
    roughness: 0.31,
    metallic: 0.14,
  },
  planting: {
    slot: 'foundation',
    localRef: 'palette:#738458',
    name: 'forecourt plantings',
    roughness: 0.97,
    metallic: 0,
  },
};
const cream = [0.75, 0.72, 0.61];
const pale = [0.66, 0.64, 0.55];
const gray = [0.55, 0.55, 0.52];
const accent = [0.54, 0.24, 0.19];
const dark = [0.25, 0.35, 0.37];
const blues = [
  [0.25, 0.35, 0.36],
  [0.29, 0.39, 0.39],
  [0.34, 0.42, 0.41],
];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function pavilion(out, detail) {
  box(out, 'base', [-80.2, 0, -51.4], [78.7, 0.56, 45.1], gray);
  box(out, 'base', [-34, 0.53, 22.1], [32.7, 0.81, 37.2], pale);
  for (const x of [-58.4, 33]) {
    box(out, 'wall', [x, 0.54, 32.4], [x + 25.1, 1.02, 40.2], pale);
    box(out, 'planting', [x + 0.49, 1.01, 32.8], [x + 24.62, 1.05, 39.75], [0.32, 0.4, 0.28]);
  }
  if (detail === 'skyline') return;
  for (let i = 0; i < 4; i++) {
    box(out, 'base', [-14.1, 0.57, 34.3 - i * 0.68], [14, 0.67 + i * 0.099, 37.8 - i * 0.68], gray);
  }
}

function wing(out, x0, x1, z0, z1, top, detail) {
  box(out, 'wall', [x0, 0.55, z0], [x1, top, z1], cream);
  box(out, 'roof', [x0 - 0.28, top - 0.065, z0 - 0.25], [x1 + 0.28, top + 0.57, z1 + 0.26], gray);
  const n = detail === 'master' ? 12 : detail === 'district' ? 7 : 4;
  const rowCount = detail === 'skyline' ? 3 : 7;
  for (const direction of [-1, 1]) {
    const z = direction > 0 ? z1 + 0.049 : z0 - 0.049;
    const span = x1 - x0;
    for (let j = 0; j < n; j++) {
      const x = x0 + 0.79 + (j * (span - 1.21)) / n;
      const w = (span - 1.21) / n - 0.63;
      for (let k = 0; k < rowCount; k++) {
        const y = 1.9 + (k * (top - 3.7)) / rowCount;
        const h = detail === 'skyline' ? 2.5 : 1.99;
        const p = [
          [x, y, z],
          [x + w, y, z],
          [x + w, y + h, z],
          [x, y + h, z],
        ];
        face(out, 'glass', direction > 0 ? p : p.reverse(), blues[(j + k) % blues.length]);
      }
      if (j % 3 !== 1) continue;
      const d = direction > 0 ? z1 : z0 - 0.15;
      const rx = x + w + 0.18;
      box(out, 'red', [rx, 4.49, d], [rx + 0.38, top - 0.98, d + 0.15], accent);
    }
  }
  const sides = detail === 'master' ? 6 : 3;
  for (const x of [x0 - 0.06, x1 + 0.06])
    for (let i = 0; i < sides; i++) {
      const z = z0 + 1.2 + (i * (z1 - z0 - 2.4)) / sides;
      const w = (z1 - z0 - 2.4) / sides - 0.53;
      for (let k = 0; k < rowCount; k++) {
        const y = 2 + (k * (top - 3.65)) / rowCount;
        const p = [
          [x, y, z],
          [x, y, z + w],
          [x, y + 2.02, z + w],
          [x, y + 2.02, z],
        ];
        face(out, 'glass', x < x0 ? p : p.reverse(), blues[(i + k) % blues.length]);
      }
    }
}

function mainEntry(out, detail) {
  box(out, 'wall', [-19.7, 0.54, -43.6], [20.4, 34.35, 17.63], pale);
  box(out, 'roof', [-20.2, 34.3, -44.11], [20.8, 35.02, 17.88], gray);
  box(out, 'red', [-21.9, 0.56, 17.59], [-11.9, 33.9, 21.01], accent);
  box(out, 'red', [11.9, 0.56, 17.59], [21.9, 33.9, 21.01], accent);
  box(out, 'red', [-12.1, 29.87, 17.61], [12.1, 34.21, 20.79], accent);
  box(out, 'glass', [-11.87, 0.79, 17.65], [11.87, 29.88, 19.18], dark);
  box(out, 'wall', [-19.3, 4.86, 19.08], [19.3, 5.46, 32.87], cream);
  box(out, 'roof', [-19.5, 5.45, 19.06], [19.5, 5.63, 33.13], gray);
  for (const x of [-17.1, -10.74, 10.74, 17.1])
    box(out, 'wall', [x - 0.31, 0.55, 31.51], [x + 0.31, 4.91, 32.18], pale);
  const mullions = detail === 'master' ? 10 : detail === 'district' ? 5 : 3;
  for (let i = 0; i < mullions; i++) {
    const x = -11.45 + (i * 23.3) / (mullions - 1);
    box(out, 'trim', [x - 0.054, 0.71, 19.14], [x + 0.054, 29.82, 19.27], gray);
  }
  if (detail === 'skyline') return;
  for (let i = 0; i < 7; i++) {
    const y = 4.21 + i * 3.59;
    box(out, 'trim', [-11.76, y, 19.18], [11.77, y + 0.078, 19.22], gray);
  }
  box(out, 'roof', [-13.7, 35, -40], [-2.8, 36.7, -18], gray);
  box(out, 'roof', [3, 34.98, -38], [13.04, 36.44, -21], gray);
}

function hospital(out, detail) {
  pavilion(out, detail);
  wing(out, -72.8, -18.5, -37.9, 16.51, 31.8, detail);
  wing(out, 18.8, 72.9, -38, 15.4, 31.82, detail);
  mainEntry(out, detail);
}
export const buildModel = (out) => hospital(out, 'master');
export const buildDistrict = (out) => hospital(out, 'district');
export const buildSkyline = (out) => hospital(out, 'skyline');
