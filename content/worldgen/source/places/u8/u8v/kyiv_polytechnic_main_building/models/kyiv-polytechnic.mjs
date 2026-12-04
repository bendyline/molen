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
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.85, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.77, metallic: 0 },
  roof: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.85, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.08 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'inset gothic window glazing',
    slot: 'window',
    roughness: 0.46,
    metallic: 0.06,
  },
};
const brick = [0.52, 0.31, 0.23],
  deep = [0.42, 0.27, 0.22],
  pale = [0.75, 0.68, 0.55],
  grey = [0.58, 0.53, 0.47],
  slate = [0.28, 0.31, 0.29],
  glass = [0.25, 0.28, 0.26];
function rectangular(x, z, y, width, depth) {
  return [
    [x - width / 2, y, z + depth / 2],
    [x + width / 2, y, z + depth / 2],
    [x + width / 2, y, z - depth / 2],
    [x - width / 2, y, z - depth / 2],
  ];
}
function hipped(out, x, z, w, d, y, top) {
  loft(
    out,
    'roof',
    [rectangular(x, z, y, w, d), rectangular(x, z, top, Math.max(w * 0.14, w - d * 0.66), 0.62)],
    slate,
  );
}
function face(out, slot, p, c) {
  const n = normalFor(...p.slice(0, 3));
  if (p.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      n,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      c,
    );
  else quad(out, slot, p, n, c);
}
function lancet(out, x, y, z, w, h, detail) {
  const r = w / 2,
    spring = y + h * 0.68;
  const n = detail === 2 ? 8 : 4;
  const arch = (i, rad, d) => [
    x + Math.cos((Math.PI * i) / n) * rad,
    spring + ((h * 0.32) / r) * rad * Math.sin((Math.PI * i) / n),
    z + d,
  ];
  face(
    out,
    'glass',
    [
      [x - r, y, z],
      [x + r, y, z],
      [x + r, spring, z],
      [x - r, spring, z],
    ],
    glass,
  );
  for (let i = 0; i < n; i++) {
    face(out, 'glass', [[x, spring, z], arch(i, r, 0), arch(i + 1, r, 0)], glass);
    face(
      out,
      'stone',
      [
        arch(i, r, 0.035),
        arch(i, r + 0.14, 0.066),
        arch(i + 1, r + 0.14, 0.066),
        arch(i + 1, r, 0.035),
      ],
      pale,
    );
  }
  box(out, 'stone', [x - r - 0.14, y - 0.11, z - 0.08], [x + r + 0.14, y + 0.065, z + 0.11], pale);
  if (detail === 2)
    box(out, 'iron', [x - 0.037, y, z + 0.02], [x + 0.037, spring + 0.44, z + 0.093], glass);
}
function build(out, detail) {
  box(out, 'base', [-65.2, 0, -21.5], [65.2, 1.12, 22.9], grey);
  box(out, 'brick', [-64.3, 1.1, -20.3], [64.3, 16.7, 15.34], brick);
  hipped(out, 0, -2.5, 129.9, 36.7, 16.69, 25.2);
  box(out, 'brick', [-18.4, 1.1, 13.77], [18.4, 20.64, 19.27], deep);
  hipped(out, 0, 6.85, 36.9, 25.3, 20.55, 27.72);
  for (const x of [-48.34, 48.34]) {
    box(out, 'brick', [x - 8.88, 1.1, -8.8], [x + 8.88, 26.11, 17.82], brick);
    box(out, 'stone', [x - 9.12, 25.43, -9.05], [x + 9.12, 26.32, 18.15], pale);
    hipped(out, x, 4.48, 18.25, 27.4, 26.26, 37.2);
    if (detail) {
      for (const u of [-5.39, 0, 5.39]) {
        lancet(out, x + u, 5.13, 17.87, 2.1, 4.56, detail);
        lancet(out, x + u, 13.48, 17.87, 2.0, 4.62, detail);
      }
      lancet(out, x, 20.32, 17.88, 2.35, 4.51, detail);
    }
  }
  const base = [
    [-13.6, 20.61, 19.28],
    [13.6, 20.61, 19.28],
    [0, 26.69, 19.28],
  ];
  face(out, 'brick', base, brick);
  for (const x of [-10.39, 0, 10.39]) {
    box(out, 'stone', [x - 0.43, 18.97, 19.1], [x + 0.43, 21.45, 19.69], pale);
  }
  box(out, 'stone', [-63.4, 11.02, 15.31], [63.4, 11.38, 15.51], pale);
  box(out, 'stone', [-18.56, 19.93, 19.2], [18.56, 20.71, 19.7], pale);
  box(out, 'base', [-16.06, 0, 22.85], [16.06, 0.71, 27.75], grey);
  if (!detail) return;
  for (const x of [-12.3, -6.2, 0, 6.2, 12.3]) {
    lancet(out, x, 1.14, 19.33, x === 0 ? 3.48 : 2.42, 6.08, detail);
    lancet(out, x, 12.16, 19.33, 2.34, 5.43, detail);
  }
  const columns = detail === 2 ? 7 : 4;
  for (const side of [-1, 1])
    for (let i = 0; i < columns; i++) {
      const xx = side * (20.1 + (i * 18.5) / columns);
      lancet(out, xx, 3.98, 15.4, 1.45, 4.5, detail);
      lancet(out, xx, 12.01, 15.4, 1.42, 3.87, detail);
    }
}
export function buildMaster(out) {
  build(out, 2);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildSkyline(out) {
  build(out, 0);
}
