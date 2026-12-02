/** The Cocoa House concrete office slab, window grids and entrance volume. */
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  grid: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.88 },
  glass: {
    slot: 'window',
    localRef: 'palette:#4b5350',
    name: 'Dark office window strips',
    roughness: 0.44,
  },
};
const cocoa = rgb('815746'),
  coffee = rgb('6c4f42'),
  deep = rgb('624a3e');
const lintel = rgb('95806d'),
  concrete = rgb('aa9a81'),
  roof = rgb('756a5d');
const glass = rgb('4d5753'),
  dark = rgb('4b4d47'),
  stone = rgb('a08e77');

function B(out, slot, x0, x1, z0, z1, y0, y1, color) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], color);
}

function slat(out, face, x, z, u0, u1, y0, y1, d, col, slot = 'grid') {
  const lo = face % 2 === 0 ? [u0, y0, face === 0 ? z : z - d] : [face === 1 ? x : x - d, y0, u0];
  const hi = face % 2 === 0 ? [u1, y1, face === 0 ? z + d : z] : [face === 1 ? x + d : x, y1, u1];
  box(out, slot, lo, hi, col);
}

function tower(out, detail) {
  B(out, 'concrete', -15.15, 15.15, -12.1, 12.1, 4.18, 98.75, cocoa);
  const periods = [9, 13, 25, 25][detail];
  const floorsHeight = 89.0;
  const floorHeight = floorsHeight / periods;
  for (let face = 0; face < 4; face++) {
    const width = face % 2 === 0 ? 15.15 : 12.1;
    const side = face < 2 ? 1 : -1;
    const x = side * 15.15,
      z = side * 12.1;
    const w = width - (face % 2 === 0 ? 1.05 : 1.88);
    for (let i = 0; i < periods; i++) {
      const low = 7.1 + i * floorHeight;
      const recess = face % 2 === 0 ? 0.28 : 0.37;
      slat(out, face, x, z, -w, w, low, low + floorHeight * 0.56, recess, glass, 'glass');
      if (detail > 0)
        slat(out, face, x, z, -w - 0.14, w + 0.14, low - 0.13, low + 0.21, 0.57, lintel);
    }
    if (detail > 0) {
      const count = (face % 2 === 0 ? [0, 6, 9, 12] : [0, 4, 8, 9])[detail];
      for (let i = 1; i < count; i++) {
        const u = -w + (2 * w * i) / count;
        slat(out, face, x, z, u - 0.13, u + 0.13, 6.98, 96.42, 0.53, i % 3 === 0 ? lintel : deep);
      }
    }
    for (const u of [-w, w]) slat(out, face, x, z, u - 0.32, u + 0.32, 5.96, 97.87, 0.5, deep);
  }
  B(out, 'grid', -15.58, 15.58, -12.51, 12.51, 97.02, 97.82, coffee);
  B(out, 'concrete', -15.32, 15.32, -12.23, 12.23, 98.65, 100.6, coffee);
  B(out, 'roof', -15.37, 15.37, -12.26, 12.26, 100.58, 101.15, roof);
  B(out, 'concrete', -8.05, 10.2, -8.18, 5.09, 101.14, 104.58, cocoa);
  B(out, 'grid', -8.22, 10.37, -8.32, 5.24, 104.48, 104.9, roof);
  if (detail > 0)
    for (const x of [-6, -3, 0, 3, 6, 9])
      B(out, 'glass', x - 0.32, x + 0.32, 5.083, 5.137, 101.9, 103.75, dark);
}

function base(out, detail) {
  B(out, 'foundation', -18.3, 18.3, -14.16, 17.2, -0.53, 0.61, stone);
  B(out, 'concrete', -17.65, 17.65, -13.8, 13.4, 0.47, 5.38, cocoa);
  B(out, 'foundation', -18.02, 18.02, -14.05, 13.63, 5.13, 5.65, stone);
  B(out, 'glass', -12.7, 12.7, 13.385, 13.54, 1.03, 4.77, glass);
  B(out, 'grid', -13.1, 13.1, 13.44, 16.73, 4.73, 5.17, coffee);
  for (let i = 0; i < 4; i++) {
    const z = 14.36 + i * 0.51;
    B(
      out,
      'foundation',
      -8.3 - i * 0.32,
      8.3 + i * 0.32,
      z,
      z + 0.52,
      -0.08,
      0.68 - i * 0.15,
      stone,
    );
  }
  for (const x of [-10.7, -6.6, 6.6, 10.7])
    B(out, 'concrete', x - 0.32, x + 0.32, 15.84, 16.5, 0.52, 4.75, concrete);
  if (detail > 0)
    for (const x of [-10.95, -8.2, -5.47, -2.73, 0, 2.73, 5.47, 8.2, 10.95])
      B(out, 'grid', x - 0.089, x + 0.089, 13.515, 13.65, 1.12, 4.72, lintel);
}

function build(out, detail) {
  base(out, detail);
  tower(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
