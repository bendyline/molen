import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.89, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.87, metallic: 0 },
  stone: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.88, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.69, metallic: 0.12 },
  window: {
    localRef: 'palette:#ffffff',
    name: 'bronze-framed exterior glazing',
    slot: 'window',
    roughness: 0.4,
    metallic: 0.08,
  },
  pool: {
    localRef: 'palette:#94aeae',
    name: 'shallow reflecting basin surface',
    slot: 'foundation',
    roughness: 0.23,
    metallic: 0.24,
  },
  sky: {
    localRef: 'palette:#d7dce0',
    name: 'glazed gallery roof caps',
    slot: 'roof',
    roughness: 0.32,
    metallic: 0.13,
  },
};
const yellow = [0.75, 0.62, 0.42],
  honey = [0.79, 0.68, 0.48],
  cast = [0.58, 0.56, 0.48],
  cap = [0.42, 0.43, 0.35];
const bronze = [0.38, 0.36, 0.28],
  glass = [0.39, 0.48, 0.47],
  bond = [0.63, 0.57, 0.43],
  pool = [0.47, 0.56, 0.53];
function q(out, slot, points, c) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), c);
}
function ring(x, z, w, d, y) {
  return [
    [x - w / 2, y, z + d / 2],
    [x + w / 2, y, z + d / 2],
    [x + w / 2, y, z - d / 2],
    [x - w / 2, y, z - d / 2],
  ];
}
function hall(out, x, z, w, d, h) {
  box(out, 'brick', [x - w / 2, 0.41, z - d / 2], [x + w / 2, h, z + d / 2], yellow);
  box(
    out,
    'trim',
    [x - w / 2 - 0.16, h - 0.29, z - d / 2 - 0.15],
    [x + w / 2 + 0.16, h + 0.05, z + d / 2 + 0.15],
    cap,
  );
  box(
    out,
    'roof',
    [x - w / 2 + 0.2, h, z - d / 2 + 0.2],
    [x + w / 2 - 0.2, h + 0.13, z + d / 2 - 0.2],
    cast,
  );
}
function windowRow(out, center, width, z, y, h, detail, n) {
  const space = width / n;
  for (let i = 0; i < n; i++) {
    const x = center - width / 2 + space * (i + 0.5);
    const w = space * 0.71;
    box(
      out,
      'trim',
      [x - w / 2 - 0.17, y - 0.15, z - 0.1],
      [x + w / 2 + 0.17, y + h + 0.16, z + 0.09],
      bronze,
    );
    const points = [
      [x - w / 2, y, z + 0.113],
      [x + w / 2, y, z + 0.113],
      [x + w / 2, y + h, z + 0.113],
      [x - w / 2, y + h, z + 0.113],
    ];
    q(out, 'window', points, glass);
    if (detail === 2)
      for (const dx of [-0.19, 0.19])
        box(
          out,
          'trim',
          [x + w * dx - 0.036, y, z + 0.12],
          [x + w * dx + 0.036, y + h, z + 0.17],
          bronze,
        );
  }
}
function lantern(out, x, z, w, d, y, detail) {
  const levels = [
    ring(x, z, w, d, y),
    ring(x, z, w * 0.89, d * 0.44, y + 2.28),
    ring(x, z, w * 0.89, d * 0.39, y + 2.37),
  ];
  loft(out, 'sky', levels, glass);
  if (detail) {
    for (const side of [-1, 1]) {
      const cols = detail === 2 ? 13 : 6;
      for (let j = 1; j < cols; j++) {
        const xx = x + w * (j / cols - 0.5);
        tube(
          out,
          'trim',
          [xx, y + 0.06, z + side * d * 0.496],
          [x + 0.89 * (xx - x), y + 2.35, z + side * d * 0.205],
          0.047,
          cap,
          4,
        );
      }
    }
  }
}
function museum(out, detail) {
  box(out, 'stone', [-57.6, 0, -44], [61.1, 0.43, 47.8], bond);
  hall(out, 0, -4.5, 58, 57, 16.48);
  hall(out, -43.3, -9.15, 30, 48, 13.2);
  hall(out, 44.8, -11.0, 31.5, 52, 13.94);
  hall(out, -9, -33, 34, 21.7, 19.45);
  hall(out, 23, -34.5, 25, 18, 17.1);
  hall(out, -32, 23.5, 29, 13.7, 10.65);
  hall(out, 31.4, 23.9, 31, 13.5, 11.7);
  box(out, 'brick', [-10.5, 0.43, 22.4], [10.7, 12.46, 29.05], honey);
  box(out, 'trim', [-10.77, 12.22, 22.2], [11, 12.54, 29.33], cap);
  lantern(out, -45.0, -9.8, 23.4, 34.6, 13.24, detail);
  lantern(out, 46.0, -11.8, 24.7, 36.7, 13.98, detail);
  lantern(out, 4.17, -8.8, 30.5, 28.6, 16.59, detail);
  for (const side of [-1, 1]) {
    const x = side * 15.9;
    box(out, 'stone', [x - 11.3, 0, 31.45], [x + 11.3, 1.02, 67.1], bond);
    box(out, 'pool', [x - 10.85, 1.025, 31.82], [x + 10.85, 1.063, 66.77], pool);
  }
  box(out, 'stone', [-4.2, 0, 29.0], [4.2, 0.91, 68.0], cast);
  box(out, 'brick', [-3.95, 5.1, 29.02], [3.95, 6.52, 65.94], honey);
  box(out, 'roof', [-4.16, 6.41, 28.83], [4.16, 6.7, 66.15], cast);
  const columns = detail === 2 ? 11 : detail === 1 ? 8 : 4;
  for (const x of [-3.5, 3.5])
    for (let i = 0; i < columns; i++) {
      const z = 29.5 + (35 * i) / (columns - 1);
      box(out, 'brick', [x - 0.34, 0.9, z - 0.34], [x + 0.34, 5.12, z + 0.34], yellow);
    }
  if (detail) {
    windowRow(out, 0, 17.3, 29.07, 2.11, 7.5, detail, 5);
    windowRow(out, -32.0, 24.0, 30.37, 5.24, 3.28, detail, 7);
    windowRow(out, 31.4, 25.4, 30.68, 5.55, 3.38, detail, 8);
    windowRow(out, -42.6, 23.2, 14.89, 3.23, 5.1, detail, 6);
    windowRow(out, 44.6, 23.8, 15.05, 3.17, 5.05, detail, 6);
    if (detail === 2) {
      for (const x of [-26.75, 26.75]) {
        box(out, 'brick', [x - 0.34, 1.05, 39.4], [x + 0.34, 2.2, 40.1], honey);
        box(out, 'brick', [x - 0.34, 1.05, 56.9], [x + 0.34, 2.2, 57.6], honey);
      }
    }
  }
}
export function buildMaster(out) {
  museum(out, 2);
}
export function buildDistrict(out) {
  museum(out, 1);
}
export function buildSkyline(out) {
  museum(out, 0);
}
