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

// Fit the original facade modules to the narrow measured tower slab.
const towerWidthScale = 1.19;
const towerDepthScale = 0.54;
function towerBox(out, slot, lo, hi, color) {
  const fit = ([x, y, z]) => [x * towerWidthScale, y, z * towerDepthScale];
  box(out, slot, fit(lo), fit(hi), color);
}

function T(out, slot, x0, x1, z0, z1, y0, y1, color) {
  towerBox(out, slot, [x0, y0, z0], [x1, y1, z1], color);
}

function slat(out, face, x, z, u0, u1, y0, y1, d, col, slot = 'grid') {
  const lo = face % 2 === 0 ? [u0, y0, face === 0 ? z : z - d] : [face === 1 ? x : x - d, y0, u0];
  const hi = face % 2 === 0 ? [u1, y1, face === 0 ? z + d : z] : [face === 1 ? x + d : x, y1, u1];
  towerBox(out, slot, lo, hi, col);
}

function tower(out, detail) {
  T(out, 'concrete', -15.15, 15.15, -12.1, 12.1, 4.18, 98.75, cocoa);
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
  T(out, 'grid', -15.58, 15.58, -12.51, 12.51, 97.02, 97.82, coffee);
  T(out, 'concrete', -15.32, 15.32, -12.23, 12.23, 98.65, 100.6, coffee);
  T(out, 'roof', -15.37, 15.37, -12.26, 12.26, 100.58, 101.15, roof);
  T(out, 'concrete', -8.05, 10.2, -8.18, 5.09, 101.14, 104.58, cocoa);
  T(out, 'grid', -8.22, 10.37, -8.32, 5.24, 104.48, 104.9, roof);
  if (detail > 0)
    for (const x of [-6, -3, 0, 3, 6, 9])
      T(out, 'glass', x - 0.32, x + 0.32, 5.083, 5.137, 101.9, 103.75, dark);
}

function base(out, detail) {
  B(out, 'foundation', -18.93, 19.06, -7.12, 7.30, -2.12, 0.56, stone);
  B(out, 'concrete', -18.69, 18.85, -6.98, 7.04, 0.48, 5.38, cocoa);
  B(out, 'foundation', -18.86, 18.99, -7.04, 7.17, 5.13, 5.65, stone);
  B(out, 'glass', -16.8, 17.4, 7.025, 7.13, 0.83, 4.29, glass);
  B(out, 'foundation', 18.76, 25.01, 0.68, 7.34, -2.12, 0.08, stone);
  B(out, 'foundation', 18.7, 24.85, 0.77, 6.34, 0.06, 0.52, stone);
  B(out, 'concrete', 18.70, 24.85, 0.77, 6.20, 0.48, 4.49, coffee);
  B(out, 'roof', 18.64, 24.97, 0.67, 6.97, 4.39, 4.71, roof);
  B(out, 'glass', 19.5, 24.14, 6.18, 6.32, 0.70, 3.98, glass);
  B(out, 'grid', 18.89, 24.9, 6.12, 7.40, 3.95, 4.26, coffee);
  B(out, 'concrete', 19.16, 19.68, 6.79, 7.19, 0.36, 4.02, concrete);
  B(out, 'concrete', 24.12, 24.58, 6.79, 7.19, 0.36, 4.02, concrete);
  B(out, 'foundation', 19.7, 24.1, 6.8, 7.40, -0.03, 0.18, stone);
  B(out, 'foundation', 19.7, 24.1, 6.34, 6.84, 0.01, 0.36, stone);
  if (detail > 0) {
    for (let x = -16; x < 17; x += 2.65) {
      B(out, 'grid', x - 0.075, x + 0.075, 7.10, 7.21, 0.76, 4.36, lintel);
    }
    for (const x of [20.69, 21.86, 23.03]) {
      B(out, 'grid', x - 0.056, x + 0.056, 6.27, 6.36, 0.69, 4.02, lintel);
    }
  }
}

function build(out, detail) {
  base(out, detail);
  tower(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
