/** Limestone museum frontage with green stone piers and a recessed central porch. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.51, metallic: 0.12 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.61, metallic: 0.28 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Muted window and dark door glazing',
    roughness: 0.42,
    metallic: 0.21,
  },
};
const linen = rgb('c8bc9f'),
  stone = rgb('bdad8d'),
  pale = rgb('d7c9ac'),
  shadow = rgb('a49c85');
const green = ['658278', '718f81', '789487'].map(rgb),
  dark = rgb('53625f'),
  sash = rgb('ada997');
const panes = ['637577', '687b78', '739084', '5c7271'].map(rgb);
function tri(out, slot, a, b, c, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}
function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
function windows(out, x0, x1, y0, y1, z, n, detail) {
  box(out, 'wall', [x0 - 0.24, y0 - 0.18, z - 0.03], [x1 + 0.23, y1 + 0.18, z + 0.17], pale);
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * i) / n,
      u = x0 + ((x1 - x0) * (i + 1)) / n;
    box(out, 'glass', [x + 0.042, y0, z + 0.16], [u - 0.041, y1, z + 0.25], panes[i % 4]);
    if (detail >= 1)
      beam(out, 'trim', [x + 0.011, y0, z + 0.27], [x + 0.011, y1, z + 0.27], 0.055, 0.07, sash);
  }
  if (detail >= 1)
    beam(
      out,
      'trim',
      [x0, y0 + (y1 - y0) * 0.47, z + 0.27],
      [x1, y0 + (y1 - y0) * 0.47, z + 0.27],
      0.07,
      0.08,
      sash,
    );
}
function portal(out, detail) {
  box(out, 'wall', [-33.7, 0.51, 12.42], [33.7, 5.84, 18.61], stone);
  box(out, 'glass', [-18.75, 1.24, 18.65], [18.67, 5.17, 18.94], dark);
  const step = [3, 5, 7, 9][detail];
  for (let i = 0; i < step; i++) {
    const z = 27.69 - (6.6 * i) / step;
    box(
      out,
      'wall',
      [-22.61, 0.36, z - 6.6 / step],
      [22.57, 0.59 + (0.88 * i) / step, z],
      i % 2 ? linen : pale,
    );
  }
  const piers = detail ? [-19.9, -11.85, -3.97, 3.97, 11.85, 19.9] : [-19.9, -6.67, 6.67, 19.9];
  for (const [i, x] of piers.entries()) {
    box(out, 'marble', [x - 0.5, 1.02, 20.11], [x + 0.51, 6.14, 21.24], green[i % 3]);
    box(out, 'wall', [x - 0.63, 0.96, 20.02], [x + 0.64, 1.25, 21.34], shadow);
    if (detail) box(out, 'wall', [x - 0.57, 5.58, 20.06], [x + 0.58, 5.79, 21.3], pale);
  }
  box(out, 'wall', [-21.24, 5.7, 18.76], [21.23, 6.45, 22.58], pale);
  const bays = [8, 12, 16, 22][detail];
  for (let i = 0; i < bays; i++) {
    const x = -18.64 + (37.27 * i) / (bays - 1);
    if (detail || i % 2 === 0)
      beam(out, 'trim', [x, 1.52, 18.99], [x, 5.07, 18.99], 0.07, 0.09, sash);
  }
  const rx = 5.6,
    ry = 2.93,
    z = 19.06;
  for (let i = 0; i < [8, 12, 16, 20][detail]; i++) {
    const n = [8, 12, 16, 20][detail];
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    const p = (r, t) => [(rx + r) * Math.cos(t), 2.18 + (ry + r) * Math.sin(t), z];
    quad(out, 'marble', p(0.15, a), p(0.15, b), p(0, b), p(0, a), green[0]);
  }
}
function museum(out, detail) {
  box(out, 'wall', [-43.2, -0.41, -27.18], [43.21, 0.56, 24.34], shadow);
  box(out, 'wall', [-36.1, 0.5, -20.85], [36.1, 13.99, 18.38], linen);
  box(out, 'wall', [-36.35, 6.04, 17.67], [36.36, 14.41, 20.12], pale);
  box(out, 'wall', [-36.42, 14.28, -21.09], [36.43, 15, 20.38], linen);
  box(out, 'roof', [-35.79, 14.21, -20.47], [35.77, 14.45, 19.64], shadow);
  portal(out, detail);
  windows(out, -30.35, -20.58, 8.45, 11.73, 20.13, [4, 6, 8, 11][detail], detail);
  windows(out, -16.52, 16.54, 8.34, 12.11, 20.14, [9, 14, 20, 26][detail], detail);
  windows(out, 20.62, 30.38, 8.45, 11.73, 20.14, [4, 6, 8, 11][detail], detail);
  box(out, 'wall', [-34.94, 6.58, 20.15], [34.94, 6.92, 20.51], stone);
  for (const sign of [-1, 1]) {
    const bounds = [sign * 31.7, sign * 45.1],
      l = Math.min(...bounds),
      r = Math.max(...bounds);
    box(out, 'wall', [l, 0.5, -29.81], [r, 10.92, 9.63], stone);
    box(out, 'wall', [l - 0.29, 10.72, -29.96], [r + 0.3, 11.54, 9.88], linen);
    if (detail) {
      const m = [0, 6, 10, 13][detail];
      for (let i = 0; i < m; i++) {
        const z = -27.6 + (34.77 * i) / (m - 1),
          x = sign * 45.12;
        box(out, 'glass', [x - 0.086, 4.9, z - 0.91], [x + 0.084, 7.54, z + 0.91], panes[i % 4]);
      }
    }
  }
}
export const buildSkyline = (out) => museum(out, 0);
export const buildDistrict = (out) => museum(out, 1);
export const buildStreet = (out) => museum(out, 2);
export const buildCloseup = (out) => museum(out, 3);
