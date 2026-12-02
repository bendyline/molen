import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  graphite: { graph: 'metal_painted', slot: 'wall', metallic: 0.17, roughness: 0.68 },
  apron: { graph: 'stone_limestone', slot: 'foundation', metallic: 0, roughness: 0.91 },
  white: { graph: 'concrete_plain', slot: 'trim', metallic: 0, roughness: 0.84 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', metallic: 0.23, roughness: 0.64 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue terminal glazing',
    slot: 'window',
    metallic: 0.17,
    roughness: 0.29,
  },
};
const coal = [0.22, 0.27, 0.3],
  dark = [0.17, 0.23, 0.25],
  blue = [0.19, 0.35, 0.44],
  pale = [0.79, 0.8, 0.77],
  sand = [0.57, 0.51, 0.42];
const font = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  D: [28, 18, 17, 17, 17, 18, 28],
  E: [31, 16, 16, 30, 16, 16, 31],
  I: [31, 4, 4, 4, 4, 4, 31],
  L: [16, 16, 16, 16, 16, 16, 31],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  R: [30, 17, 17, 30, 20, 18, 17],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
};

function panel(out, slot, x0, x1, y0, y1, z, color) {
  const p = [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
    ],
    facing = Math.sign(z);
  quad(out, slot, facing > 0 ? p : p.toReversed(), [0, 0, facing], color);
}

function sign(out) {
  const label = 'ADEN ABDULLE AIRPORT',
    advance = 1.43,
    unit = 0.2;
  for (let i = 0; i < label.length; i++) {
    const rows = font[label[i]];
    if (!rows) continue;
    const x0 = (i - label.length * 0.5) * advance;
    for (let y = 0; y < rows.length; y++)
      for (let x = 0; x < 5; x++)
        if (rows[y] & (1 << (4 - x))) {
          const start = x0 + unit * x,
            base = 11.1 + unit * (6 - y);
          panel(out, 'white', start, start + unit * 0.99, base, base + unit * 0.99, 38.69, pale);
        }
  }
}

function terminal(out, detail) {
  box(out, 'apron', [-84.8, 0, -35.2], [84.8, 0.36, 39.6], sand);
  box(out, 'graphite', [-82.9, 0.36, -35], [82.9, 11.9, 33.4], coal);
  box(out, 'graphite', [-84, 10.77, -35.8], [84, 12.05, 34.13], dark);
  box(out, 'roof', [-82.6, 11.92, -35.08], [82.6, 12.32, 33.66], pale);
  box(out, 'graphite', [-54.2, 11.8, -27.6], [52.4, 15.9, 29.4], coal);
  box(out, 'roof', [-56.2, 15.5, -30.3], [54, 16.31, 31.04], pale);
  box(out, 'graphite', [-24.6, 0.36, 32.8], [24.6, 11.9, 38.32], dark);
  box(out, 'graphite', [-28, 10.66, 33.4], [28, 13.05, 38.66], coal);
  box(out, 'roof', [-28.3, 13.03, 33.21], [28.3, 13.43, 39.19], pale);
  for (const z of [-35.02, 33.44]) {
    for (const [left, right] of [
      [-80.8, -25.12],
      [25.12, 80.8],
    ]) {
      panel(out, 'glass', left, right, 2.48, 10.05, z, blue);
      if (detail)
        for (let n = 0; n <= 18; n += detail === 1 ? 3 : 1) {
          const x = left + ((right - left) * n) / 18;
          panel(out, 'white', x - 0.043, x + 0.043, 2.36, 10.09, z + Math.sign(z) * 0.017, pale);
        }
    }
    if (detail) panel(out, 'graphite', -81, 81, 5.74, 5.92, z + Math.sign(z) * 0.023, dark);
  }
  for (const [lo, hi] of [
    [-23.37, -4.22],
    [-3.63, 3.63],
    [4.22, 23.37],
  ])
    panel(out, 'glass', lo, hi, 0.92, 10.55, 38.37, blue);
  if (detail)
    for (let i = -6; i <= 6; i++) {
      const x = i * 3.65;
      box(out, 'white', [x - 0.052, 0.68, 38.38], [x + 0.052, 10.89, 38.49], pale);
    }
  box(out, 'white', [-24.1, 5.59, 38.41], [24.1, 5.77, 38.52], pale);
  box(out, 'glass', [-53.55, 12.31, 29.43], [51.72, 15.01, 29.63], blue);
  if (detail > 1) sign(out);
}

export const buildSkyline = (out) => terminal(out, 0);
export const buildDistrict = (out) => terminal(out, 1);
export const buildMaster = (out) => terminal(out, 2);
