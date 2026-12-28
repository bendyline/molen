import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  limestone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.87, metallic: 0 },
  redstone: { graph: 'brick_longformat', slot: 'wall', roughness: 0.89, metallic: 0 },
  trim: { graph: 'stone_limestone_weathered', slot: 'trim', roughness: 0.87, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.92, metallic: 0 },
  aluminum: { graph: 'metal_stainless_beadblasted', slot: 'roof', roughness: 0.59, metallic: 0.3 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'turquoise hotel curtain wall',
    slot: 'window',
    roughness: 0.34,
    metallic: 0.15,
  },
};

const limestone = [0.82, 0.76, 0.64];
const sandstone = [0.79, 0.69, 0.56];
const brick = [0.67, 0.47, 0.36];
const brow = [0.6, 0.54, 0.47];
const gray = [0.54, 0.55, 0.51];
const glass = [0.21, 0.39, 0.43];
const turquoise = [0.31, 0.42, 0.45];
const shade = [0.19, 0.28, 0.3];

function face(out, x0, x1, y0, y1, z, slot, tint, side = 1) {
  const vertices = [
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ];
  const order = side > 0 ? vertices : vertices.toReversed();
  quad(out, slot, order, [0, 0, side], tint);
}

// +X points north, +Z east. The ridges are simplified from the HD outline
// and broad roof patches on Sentinel-2. The north annex stays native.
function building(out, detail) {
  const modules = [
    [-74.8, -45.9, -25.3, 0.43, 5],
    [-46.6, -24.2, -1.21, 18.25, 7],
    [-24.44, -12.1, -5.86, 20.52, 8],
    [-12.32, 12.38, -10.65, 20.81, 9],
    [12.06, 26.2, -16.82, 13.81, 8],
    [25.89, 46.71, 1.33, 19.07, 7],
    [46.42, 67.6, 3.18, 14.32, 6],
    [67.52, 82.24, 5.21, 12.57, 4],
  ];
  for (const [i, [a, b, u, v, n]] of modules.entries()) {
    const y = i === 0 ? 7.35 : i === 1 ? 5.97 : i === 2 ? 4.12 : 3.15,
      h = y + 3.58 * n + 0.92;
    const [slot, color] =
      i % 3 === 0 ? ['redstone', brick] : ['limestone', i % 2 ? sandstone : limestone];
    box(out, 'base', [a, 0, u], [b, y + 0.19, v], brow);
    box(out, slot, [a + 0.01, y + 0.11, u + 0.01], [b - 0.01, h, v - 0.01], color);
    box(out, 'trim', [a - 0.15, h - 0.62, u - 0.18], [b + 0.15, h + 0.33, v + 0.18], limestone);
    for (let k = 0; k < n; k++) {
      const lo = y + 0.95 + 3.58 * k,
        nb = detail === 0 ? 1 : Math.round((b - a) / (detail > 1 ? 3.9 : 5.6)),
        w = (b - a) / nb;
      for (let j = 0; j < nb; j++) {
        const x = a + w * (j + 0.5),
          r = w * (detail ? 0.29 : 0.41);
        if (i !== 3) face(out, x - r, x + r, lo, lo + 1.95, v + 0.07, 'glazing', glass);
        face(out, x - r, x + r, lo, lo + 1.95, u - 0.07, 'glazing', shade, -1);
        if (detail === 2 && i !== 3)
          face(out, x - r - 0.17, x + r + 0.17, lo - 0.19, lo - 0.01, v + 0.12, 'trim', limestone);
      }
      if (detail && i !== 3)
        face(out, a + 0.1, b - 0.1, lo + 2.3, lo + 2.6, v + 0.12, 'trim', limestone);
    }
    if (detail && [0, 1, 5, 7].includes(i)) {
      const x = i < 2 ? a : b;
      for (let k = 0; k < n; k++)
        for (let z = u + 1.88; z < v - 1; z += 4) {
          const lo = y + 0.95 + 3.58 * k;
          box(out, 'glazing', [x - 0.06, lo, z - 0.92], [x + 0.06, lo + 1.95, z + 0.92], glass);
        }
    }
  }
  // Nine guest levels on the taller central range and a generic sheltered approach.
  box(out, 'aluminum', [-9.88, 36.64, -6.18], [9.83, 38.74, 16.2], gray);
  box(out, 'glazing', [-9.89, 3.27, 20.71], [9.91, 34.82, 21.12], turquoise);
  for (let k = 0; k <= 9; k++) {
    const y = 3.29 + 3.45 * k;
    face(out, -9.84, 9.85, y, y + 0.19, 21.17, 'trim', limestone);
  }
  for (let x = -8; x <= 8; x += detail ? 2 : 4)
    face(out, x - 0.09, x + 0.09, 3.32, 34.82, 21.21, 'aluminum', gray);
  for (const [a, b] of [
    [-18.3, -11.5],
    [-1.1, 11.62],
  ]) {
    box(out, 'base', [a, 0, 20.22], [b, 3.33, 30.21], brow);
    box(out, 'limestone', [a + 0.11, 3.29, 20.25], [b - 0.13, 10.86, 30.16], sandstone);
    box(out, 'trim', [a - 0.11, 10.65, 20.34], [b + 0.12, 11.44, 30.35], limestone);
    for (const y of [5.07, 7.83])
      face(out, a + 0.56, b - 0.52, y, y + 2.18, 30.21, 'glazing', glass);
  }
  box(out, 'base', [-11.71, 0, 20.31], [-0.9, 4.35, 30.32], brow);
  box(out, 'aluminum', [-11.52, 7.55, 20.43], [-1.07, 8.09, 30.47], gray);
  for (const x of [-10, -2.6])
    box(out, 'trim', [x - 0.28, 3.22, 29.06], [x + 0.28, 7.62, 29.58], limestone);
  for (let i = 0; i < 2; i++)
    box(
      out,
      'base',
      [-10.46, 2.37, 30.25 + i * 0.36],
      [-4.86, 4.17 - i * 0.18, 30.66 + i * 0.36],
      brow,
    );
}
export const buildSkyline = (out) => building(out, 0);
export const buildDistrict = (out) => building(out, 1);
export const buildMaster = (out) => building(out, 2);
