import {
  chamferedRectangle,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.82 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.83 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.43, metallic: 0.1 },
  trim: { slot: 'trim', graph: 'metal_stainless', roughness: 0.56, metallic: 0.2 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84 },
};
const stone = rgb('d2c5b3');
const pale = rgb('d5ccba');
const roof = rgb('a5a699');
const glass = rgb('526b6c');
const frame = rgb('727a73');
const plankColors = ['9c683e', 'ad7547', 'a66e41', 'b47d4d', 'a57145', 'a3683d'].map(rgb);
const chest = [
  [5.52, -12.6, 7.8, 26.5, 20.6, 4.6],
  [7.0, -13.6, 8.12, 34.3, 26.5, 5.8],
  [9.56, -15.6, 8.6, 41.9, 28.4, 5.1],
  [13.77, -17.1, 9.36, 47.2, 30.5, 4.7],
  [18.23, -17.3, 8.9, 48.0, 29.2, 4.5],
  [20.49, -16.9, 8.2, 47.4, 26.9, 3.8],
  [21.02, -16.57, 7.8, 46.4, 26.19, 3.7],
];
function chestRing(y) {
  const i = Math.max(
    1,
    chest.findIndex((ring) => ring[0] >= y),
  );
  const a = chest[i - 1];
  const b = chest[i];
  const t = (y - a[0]) / (b[0] - a[0]);
  const values = a.map((value, j) => value + (b[j] - value) * t);
  return chamferedRectangle(values[1], y, values[2], values[3], values[4], values[5]);
}
function woodShell(out, detail) {
  const ys = chest.map(([y]) => y);
  if (detail) {
    const inset = detail === 2 ? 7 : 4;
    for (let i = 1; i < chest.length; i++) {
      const from = chest[i - 1][0];
      const to = chest[i][0];
      for (let j = 1; j < inset; j++) ys.push(from + ((to - from) * j) / inset);
    }
    ys.sort((a, b) => a - b);
  }
  for (let i = 1; i < ys.length; i++) {
    const a = chestRing(ys[i - 1]);
    const b = chestRing(ys[i]);
    for (let k = 0; k < a.length; k++) {
      const j = (k + 1) % a.length;
      const face = [a[k], a[j], b[j], b[k]];
      quad(
        out,
        'wood',
        face,
        normalFor(...face),
        plankColors[(i * 5 + Math.floor(k / 2)) % plankColors.length],
      );
    }
  }
  for (const [y, reverse] of [
    [chest[0][0], true],
    [chest.at(-1)[0], false],
  ]) {
    const cap = chestRing(y);
    if (reverse) cap.reverse();
    out.addConvexPolygon(
      'wood',
      'palette:#ffffff',
      cap,
      normalFor(...cap),
      (p) => [p[0], p[2]],
      plankColors[0],
    );
  }
}
function emit(out, detail) {
  B(out, 'stone', 0, -0.22, -1.21, 74.8, 0.45, 48.98, pale);
  B(out, 'stone', -6.71, 0.02, -5.93, 57.48, 5.9, 34.97, stone);
  B(out, 'stone', -7.9, 5.51, -5.88, 57.1, 0.6, 35.16, pale);
  B(out, 'stone', 21.4, -0.12, 13.48, 19.52, 0.54, 19.68, pale);
  B(out, 'glass', 11.8, 4.79, 1.1, 43.5, 18.79, 28.14, glass);
  B(out, 'roof', 11.69, 23.2, 1.04, 43.96, 0.67, 28.43, roof);
  B(out, 'stone', 29.31, 0.04, 0.23, 8.3, 22.99, 30.54, pale);
  B(out, 'roof', 11.69, 23.79, -10.16, 29.9, 0.37, 6.07, frame);
  B(out, 'glass', -7.41, 0.36, 11.61, 44.8, 4.54, 0.21, glass);
  B(out, 'glass', 17.06, 0.26, 15.22, 17.83, 4.67, 0.31, glass);
  woodShell(out, detail);

  for (const y of [5.88, 10.43, 14.88, 19.35, 22.9]) {
    if (!detail && ![5.88, 22.9].includes(y)) continue;
    for (const z of [-13.12, 15.22]) B(out, 'trim', 11.8, y, z, 43.7, 0.15, 0.22, frame);
  }
  if (detail) {
    const cells = detail === 2 ? 17 : 9;
    for (let i = 0; i < cells; i++) {
      const x = -7.7 + (39.1 * i) / (cells - 1);
      for (const z of [-13.15, 15.25]) B(out, 'trim', x, 4.8, z, 0.16, 18.16, 0.29, frame);
    }
    for (const x of [-29.1, -24.3, -19.5, -14.7, -9.9, -5.1, 18.1, 23.05])
      B(out, 'trim', x, 0.11, x < 0 ? 11.73 : 15.41, 0.27, 4.9, 0.32, frame);
    B(out, 'trim', 11.53, 23.84, -13.32, 42.83, 1.12, 0.16, frame);
    B(out, 'trim', -9.79, 23.84, -8.81, 0.16, 1.12, 9.16, frame);
  }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
