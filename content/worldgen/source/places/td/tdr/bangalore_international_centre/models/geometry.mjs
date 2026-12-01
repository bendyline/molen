/** Original Domlur public-centre exterior, including the open portal and solar terrace. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.78 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.83 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.54, metallic: 0.25 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque blue-gray architectural glazing',
    roughness: 0.39,
  },
};
const concrete = rgb('c8c7c1');
const bright = rgb('dbd9d0');
const gray = rgb('93938b');
const roof = rgb('797e7a');
const blue = rgb('637e8a');
const dark = rgb('3b4b50');
const warm = rgb('a57460');
const tile = rgb('9c644f');
const glass = ['557884', '6e8a92', '57717c', '829b9d', '426371'].map(rgb);

function curtain(out, lo, hi, zMin, zMax, divisions, detail) {
  const [x0, y0] = lo,
    [x1, y1] = hi;
  const dx = (x1 - x0) / divisions;
  for (let i = 0; i < divisions; i++) {
    const x = x0 + i * dx;
    box(out, 'glass', [x + 0.03, y0, zMin], [x + dx - 0.03, y1, zMax], glass[i % glass.length]);
    if (detail) beam(out, 'metal', [x, y0, zMax + 0.015], [x, y1, zMax + 0.015], 0.11, 0.096, gray);
  }
  if (detail >= 2)
    for (const g of [0.37, 0.71]) {
      const y = y0 + (y1 - y0) * g;
      beam(out, 'metal', [x0, y, zMax + 0.06], [x1, y, zMax + 0.06], 0.08, 0.07, gray);
    }
}

function screen(out, detail) {
  if (!detail) {
    box(out, 'brick', [-15.26, 0.43, 14.04], [-7.01, 4.6, 14.43], warm);
    return;
  }
  const columns = [0, 6, 10, 15][detail];
  const rows = [0, 5, 7, 9][detail];
  const left = -15.25,
    right = -7.0,
    bottom = 0.48,
    top = 4.62;
  const dx = (right - left) / columns;
  const dy = (top - bottom) / rows;
  box(out, 'glass', [left, bottom, 12.93], [right, top, 13.09], dark);
  for (let i = 0; i < rows; i++) {
    const y = bottom + i * dy;
    box(out, 'brick', [left, y, 14.06], [right, y + dy * 0.45, 14.39], tile);
    for (let j = 0; j < columns; j++) {
      const x = left + j * dx + (i % 2) * dx * 0.12;
      box(
        out,
        'brick',
        [x, y + dy * 0.448, 14.06],
        [Math.min(x + dx * 0.58, right), y + dy, 14.39],
        warm,
      );
    }
  }
}

function frame(out) {
  for (const z of [4.9, 13.95]) {
    box(out, 'concrete', [-15.98, -0.18, z - 1.02], [-14.23, 16.62, z + 1.17], bright);
    box(out, 'concrete', [14.02, -0.18, z - 1.02], [15.97, 16.62, z + 1.15], bright);
    box(out, 'concrete', [-15.98, 15.19, z - 1.05], [15.97, 17.2, z + 1.21], bright);
  }
  for (const x of [-14.79, 14.83])
    box(out, 'concrete', [x - 0.58, 15.25, 5], [x + 0.58, 17.17, 14.55], concrete);
}

function solar(out, detail) {
  box(out, 'roof', [-12.2, 18.35, -16.6], [12.67, 18.7, 4.7], roof);
  const columns = detail ? 7 : 4;
  for (let i = 0; i < columns; i++) {
    const x = -11.5 + (i * 22.5) / (columns - 1);
    box(out, 'glass', [x - 1.31, 18.7, -15.91], [x + 1.31, 19.6, 3.63], i % 2 ? dark : blue);
    if (detail) beam(out, 'metal', [x, 18.6, -16.35], [x, 19.01, 3.9], 0.14, 0.15, gray);
  }
  for (const [x, z] of [
    [-11.1, 3.55],
    [11.15, 3.55],
    [-11.1, -15.3],
    [11.15, -15.3],
  ])
    beam(out, 'metal', [x, 16.62, z], [x, 18.46, z], 0.24, 0.26, gray);
}

function buildBic(out, detail) {
  box(out, 'concrete', [-16.4, -0.48, -23.45], [16.4, 0.36, 17.8], gray);
  box(out, 'concrete', [-15.3, 0.35, -22.65], [15.1, 5.02, 11.1], concrete);
  box(out, 'concrete', [-15.3, 4.75, -22.6], [5.53, 15.96, 10.6], concrete);
  box(out, 'concrete', [6.3, 4.72, -21.4], [14.96, 15.96, 3.65], concrete);
  box(out, 'brick', [-14.96, 5.1, -12.47], [-8.37, 14.1, 7.35], warm);
  box(out, 'roof', [-14.91, 15.88, -22.53], [14.97, 16.55, 12.09], roof);
  frame(out);
  screen(out, detail);
  curtain(out, [-6.95, 0.55], [14.3, 5.18], 13.44, 13.58, detail ? 9 : 5, detail);
  curtain(out, [-13.55, 10.75], [10.05, 15.41], 11.35, 11.54, detail ? 8 : 5, detail);
  curtain(out, [4.1, 6.44], [13.84, 10.38], 4.76, 4.97, detail ? 5 : 3, detail);
  curtain(out, [-7.48, 6.44], [2.55, 10.33], 8.38, 8.58, detail ? 5 : 3, detail);
  box(out, 'concrete', [-14.25, 5.03, 6.35], [14.65, 5.56, 13.7], bright);
  box(out, 'concrete', [-11.5, 10.28, 6.35], [13.91, 10.85, 12.93], bright);
  box(out, 'concrete', [-14.09, 15.42, 9.5], [14.7, 16.04, 13.44], concrete);
  box(out, 'glass', [-13.9, 5.57, 13.76], [13.45, 6.51, 13.89], blue);
  box(out, 'glass', [-11.3, 10.87, 12.98], [13.78, 11.75, 13.08], blue);
  for (const [y, z, a, b] of [
    [6.5, 13.92, -13.9, 13.49],
    [11.75, 13.11, -11.3, 13.79],
  ])
    beam(out, 'metal', [a, y, z], [b, y, z], 0.085, 0.083, gray);
  for (const z of [-17.2, -11.1, -4.99, 1.12]) {
    box(out, 'glass', [15.04, 1.8, z - 2.01], [15.2, 4.17, z + 2.05], dark);
    if (detail) box(out, 'glass', [15.05, 7.72, z - 0.93], [15.2, 10.84, z + 1.0], blue);
  }
  if (detail >= 2)
    for (const x of [-12, -8, -4, 0, 4, 8, 12]) {
      beam(out, 'metal', [x, 5.58, 13.87], [x, 6.5, 13.87], 0.085, 0.08, gray);
      if (x >= -8) beam(out, 'metal', [x, 10.88, 13.08], [x, 11.75, 13.08], 0.084, 0.08, gray);
    }
  solar(out, detail);
}

export const buildSkyline = (out) => buildBic(out, 0);
export const buildDistrict = (out) => buildBic(out, 1);
export const buildStreet = (out) => buildBic(out, 2);
export const buildCloseup = (out) => buildBic(out, 3);
