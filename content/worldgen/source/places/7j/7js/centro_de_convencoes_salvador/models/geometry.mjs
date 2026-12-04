import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  shell: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.84, metallic: 0 },
  panel: { graph: 'metal_painted', slot: 'trim', roughness: 0.73, metallic: 0.18 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.74, metallic: 0.16 },
  apron: { graph: 'concrete_boardformed', slot: 'foundation', roughness: 0.92, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.26, metallic: 0.12 },
};
const concrete = [0.68, 0.68, 0.64];
const pale = [0.72, 0.74, 0.7];
const dark = [0.23, 0.28, 0.29];
const silver = [0.52, 0.55, 0.55];
const glass = [0.25, 0.39, 0.46];
const darker = [0.18, 0.26, 0.29];
const folds = [
  [0.29, 0.35, 0.32],
  [0.3, 0.37, 0.4],
  [0.35, 0.34, 0.31],
  [0.28, 0.32, 0.36],
  [0.37, 0.39, 0.34],
  [0.25, 0.31, 0.35],
];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function triangular(out, slot, points, color) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}

function foldFacade(out, a, b, detail, phase) {
  const count = detail === 0 ? 4 : 8;
  for (let j = 0; j < count; j++) {
    const x0 = a + ((b - a) * j) / count;
    const x1 = a + ((b - a) * (j + 1)) / count;
    const xMid = x0 + (x1 - x0) * (j % 2 === 0 ? 0.56 : 0.38);
    const lo = 4.03;
    const hi = 16.36;
    const foldZ = j % 2 === 0 ? 38.36 : 36.74;
    const plain = folds[(j + phase) % folds.length];
    const shaded = plain.map((v) => 0.83 * v);
    const left0 = [x0, lo, 35.87];
    const right0 = [x1, lo, 35.87];
    const left1 = [x0, hi, 35.82];
    const right1 = [x1, hi, 35.82];
    const crest0 = [xMid, lo, foldZ];
    const crest1 = [xMid, hi, 36.34];
    triangular(out, 'panel', [left0, crest0, left1], shaded);
    triangular(out, 'panel', [crest0, crest1, left1], plain);
    triangular(out, 'panel', [crest0, right0, right1], plain);
    triangular(out, 'panel', [crest0, right1, crest1], shaded);
    triangular(out, 'panel', [left1, crest1, right1], dark);
    triangular(out, 'panel', [right0, crest0, left0], dark);
    if (detail === 2) {
      beam(out, 'panel', crest0, crest1, 0.05, 0.04, silver);
    }
  }
}

function rearFoyer(out, a, b, z, detail) {
  box(out, 'glass', [a, 0.7, z - 0.2], [b, 4.92, z + 0.23], glass);
  box(out, 'shell', [a - 0.45, 4.82, z - 0.59], [b + 0.45, 5.49, z + 0.31], concrete);
  box(out, 'glass', [a, 12.2, z - 0.35], [b, 16.63, z + 0.24], glass);
  box(out, 'roof', [a - 0.7, 16.57, z - 1.28], [b + 0.7, 17.12, z + 0.39], pale);
  const count = detail === 0 ? 5 : detail === 1 ? 13 : 22;
  for (let i = 0; i <= count; i++) {
    const x = a + ((b - a) * i) / count;
    box(out, 'panel', [x - 0.07, 0.68, z - 0.26], [x + 0.07, 5.01, z + 0.08], dark);
    if (detail) {
      box(out, 'panel', [x - 0.072, 12.12, z - 0.41], [x + 0.072, 16.66, z + 0.1], dark);
    }
  }
}

function foyer(out, detail) {
  const left = -19.5;
  const right = 19.5;
  const front = (x) => 43.7 + (3.4 * (x + 19.5)) / 39;
  const lower = (x) => [x, 0.74, front(x)];
  const upper = (x) => [x, 17.41, front(x) + 0.6];
  const count = detail === 0 ? 5 : detail === 1 ? 10 : 16;
  for (let i = 0; i < count; i++) {
    const x = left + ((right - left) * i) / count;
    const next = left + ((right - left) * (i + 1)) / count;
    face(
      out,
      'glass',
      [lower(x), lower(next), upper(next), upper(x)],
      i % 4 === 0 ? darker : glass,
    );
    beam(out, 'panel', lower(x), upper(x), 0.12, 0.16, dark);
  }
  beam(out, 'panel', lower(right), upper(right), 0.14, 0.16, dark);
  const wing = (x, rear) => [x, 17.52 + (x + 19.5) * 0.055, rear ? 25 : front(x) + 1.0];
  face(
    out,
    'roof',
    [wing(left, true), wing(left, false), wing(right, false), wing(right, true)],
    silver,
  );
  for (const x of [left, right]) {
    const t = x > 0 ? -1 : 1;
    const pts = [[x, 0.74, 33], lower(x), upper(x), [x, 17.41, 33]];
    face(out, 'glass', t > 0 ? pts : pts.reverse(), darker);
  }
  box(out, 'roof', [-23.2, 8.75, 40.1], [23.2, 9.46, 54.7], silver);
  box(out, 'panel', [-23.4, 8.75, 54.6], [23.4, 9.47, 54.76], dark);
  for (const x of [-20.4, -6.8, 6.8, 20.4]) {
    box(out, 'panel', [x - 0.25, 0.63, 51.66], [x + 0.25, 8.79, 52.15], dark);
  }
  if (detail) {
    for (const y of [4.68, 8.9, 13.19]) {
      beam(
        out,
        'panel',
        [left, y, front(left) + 0.32],
        [right, y, front(right) + 0.32],
        0.14,
        0.13,
        dark,
      );
    }
    for (let i = 0; i < (detail === 2 ? 12 : 6); i++) {
      const x = -21.9 + (43.7 * i) / (detail === 2 ? 11 : 5);
      box(out, 'panel', [x - 0.045, 8.64, 40.3], [x + 0.045, 8.82, 54.56], dark);
    }
  }
}

function center(out, detail) {
  box(out, 'apron', [-106.5, 0, -42.1], [106.5, 0.69, 39.1], [0.61, 0.62, 0.59]);
  box(out, 'apron', [-23.7, 0.04, 36.9], [23.7, 0.7, 55.27], concrete);
  box(out, 'shell', [-22.4, 0.66, -39.5], [22.4, 16.87, 34.2], concrete);
  foyer(out, detail);
  for (const sign of [-1, 1]) {
    const [a, b] = sign === -1 ? [-104.72, -19.3] : [19.3, 104.72];
    box(out, 'shell', [a, 0.67, -37.62], [b, 16.11, 35.91], concrete);
    box(out, 'roof', [a - 0.38, 16.09, -37.97], [b + 0.38, 17.01, 36.13], pale);
    box(out, 'panel', [a - 0.17, 16.38, 35.96], [b + 0.17, 17.04, 36.26], dark);
    foldFacade(out, a, b, detail, sign === -1 ? 0 : 3);
    rearFoyer(out, a + 2.0, b - 1.9, -38.26, detail);
    box(out, 'shell', [a + 2.14, 17.0, -31.83], [b - 8, 19.53, -19.85], concrete);
    box(out, 'roof', [a + 1.86, 19.49, -32.1], [b - 7.7, 19.92, -19.57], silver);
    const end = sign < 0 ? a : b;
    box(out, 'panel', [end - 0.16, 4.6, -36.13], [end + 0.16, 16.23, 35.79], dark);
    const separators = detail === 0 ? 4 : 9;
    for (let i = 0; i < separators; i++) {
      const z = -33.8 + (66.8 * i) / (separators - 1);
      box(out, 'panel', [end - 0.23, 4.64, z - 0.061], [end + 0.22, 16.22, z + 0.061], silver);
    }
    if (detail) {
      for (let i = 0; i < detail * 8; i++) {
        const x = a + 2.1 + ((b - a - 4.2) * (i + 0.5)) / (detail * 8);
        box(out, 'panel', [x - 0.15, 0.7, 35.86], [x + 0.15, 4.12, 36.06], silver);
      }
      for (const z of [-16.1, 15.1]) {
        box(out, 'roof', [a + 1.4, 17.0, z - 0.38], [b - 1.5, 17.24, z + 0.38], silver);
      }
    }
  }
  rearFoyer(out, -19.4, 19.4, -40.2, detail);
  box(out, 'panel', [-18.65, 0.64, 31.91], [18.65, 4.98, 33.39], darker);
}

export const buildSkyline = (out) => center(out, 0);
export const buildDistrict = (out) => center(out, 1);
export const buildMaster = (out) => center(out, 2);
