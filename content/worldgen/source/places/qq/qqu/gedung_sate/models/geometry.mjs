/** White wing arcades, clay hipped roofs and a tiered central skewer tower. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  base: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.49, metallic: 0.23 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark recessed arcade and sash glazing',
    roughness: 0.41,
  },
};
const ivory = rgb('dedbca'),
  cream = rgb('c8c4b0'),
  shadow = rgb('8f907d'),
  stone = rgb('a3a298');
const tile = ['694c43', '765849', '72564a', '674b41'].map(rgb);
const blue = rgb('63726f'),
  dark = rgb('4f5c57'),
  gold = rgb('a68951'),
  white = rgb('e5e1d3');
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
function hip(out, x0, x1, z0, z1, y, peak, inset, detail) {
  const a = [x0, y, z1],
    b = [x1, y, z1],
    c = [x1, y, z0],
    d = [x0, y, z0];
  const ridgeZ = (z0 + z1) / 2;
  const e = [x0 + inset, peak, ridgeZ],
    f = [x1 - inset, peak, ridgeZ];
  quad(out, 'tile', a, b, f, e, tile[0]);
  quad(out, 'tile', d, e, f, c, tile[1]);
  tri(out, 'tile', b, c, f, tile[2]);
  tri(out, 'tile', d, a, e, tile[3]);
  if (detail) {
    beam(out, 'tile', e, f, 0.43, 0.35, tile[0]);
    for (const [p, q] of [
      [a, e],
      [b, f],
      [c, f],
      [d, e],
    ])
      beam(out, 'tile', p, q, 0.3, 0.33, tile[0]);
  }
}
function arch(out, x, width, start, depth, wallHeight, detail) {
  const r = width * 0.5;
  const rise = Math.min(r * 0.82, wallHeight - start - 0.29);
  const samples = [4, 7, 10, 13][detail];
  for (let j = 0; j < samples; j++) {
    const a = (Math.PI * j) / samples,
      b = (Math.PI * (j + 1)) / samples;
    const p = [x + r * Math.cos(a), start + rise * Math.sin(a), depth];
    const q = [x + r * Math.cos(b), start + rise * Math.sin(b), depth];
    quad(
      out,
      'wall',
      p,
      [p[0], wallHeight, depth],
      [q[0], wallHeight, depth],
      q,
      j % 3 ? white : ivory,
    );
    if (detail)
      quad(out, 'wall', p, q, [q[0], q[1], depth - 0.57], [p[0], p[1], depth - 0.57], cream);
  }
}
function wing(out, sign, detail) {
  const bounds = [sign * 15.5, sign * 70.8],
    x0 = Math.min(...bounds),
    x1 = Math.max(...bounds);
  const xCentre = (x0 + x1) / 2;
  box(out, 'wall', [x0, 0.32, -20.3], [x1, 14.1, 18.16], ivory);
  box(out, 'base', [x0 - 0.52, 0.2, 17.9], [x1 + 0.52, 1.26, 23.79], stone);
  box(out, 'wall', [x0 - 0.51, 7.8, 18.1], [x1 + 0.51, 13.5, 22.1], ivory);
  box(out, 'wall', [x0 - 0.9, 13.35, -20.65], [x1 + 0.9, 14.33, 23.28], ivory);
  hip(out, x0 - 1.21, x1 + 1.21, -22.35, 24.35, 14.26, 20.4, 11.7, detail);
  box(out, 'glass', [x0 + 0.35, 2.12, 18.13], [x1 - 0.35, 7.55, 18.61], dark);
  const bays = [5, 7, 9, 11][detail],
    span = (x1 - x0 - 0.3) / bays;
  for (let i = 0; i < bays; i++) {
    const x = x0 + 0.15 + span * (i + 0.5);
    arch(out, x, span - 0.95, 5.12, 22.7, 8.08, detail);
    const edge = x - span / 2;
    box(out, 'wall', [edge - 0.4, 1.01, 18.5], [edge + 0.43, 8.01, 22.78], ivory);
    if (detail) {
      box(out, 'trim', [x - 0.21, 2.65, 18.56], [x + 0.21, 7.21, 18.79], shadow);
      box(out, 'glass', [x - span * 0.31, 9.48, 22.02], [x + span * 0.31, 12.4, 22.22], blue);
      if (detail >= 2) beam(out, 'wall', [x, 9.45, 22.24], [x, 12.45, 22.24], 0.19, 0.17, white);
    }
  }
  box(out, 'wall', [x1 - 0.64, 1.01, 18.37], [x1 + 0.1, 8.18, 22.83], ivory);
  const rear = [sign * 42.4, sign * 63.1],
    a = Math.min(...rear),
    b = Math.max(...rear);
  box(out, 'wall', [a, 0.25, -40.7], [b, 13.25, -20.12], cream);
  hip(out, a - 0.85, b + 0.85, -41.2, -18.9, 13.22, 17.7, 5.1, detail);
  if (detail) {
    for (let i = 0; i < 6; i++) {
      const x = xCentre - 22.2 + 8.8 * i;
      box(out, 'glass', [x - 1.27, 7.83, -20.41], [x + 1.27, 11.23, -20.24], blue);
    }
  }
}
function turret(out, detail) {
  box(out, 'base', [-17.8, -0.44, -20.44], [17.8, 0.42, 33.25], stone);
  box(out, 'wall', [-16.23, 0.36, -19.4], [16.23, 17.82, 25.52], ivory);
  box(out, 'glass', [-14.92, 1.05, 25.47], [14.92, 8.5, 26.02], dark);
  for (let i = 0; i < 3; i++) {
    const x = -9.1 + 9.1 * i;
    arch(out, x, 7.16, 5.62, 27.96, 9.14, detail);
    box(out, 'wall', [x - 4.52, 0.55, 25.39], [x - 3.56, 9.37, 28.06], white);
  }
  box(out, 'wall', [12.61, 0.55, 25.33], [14.2, 9.33, 28.09], white);
  box(out, 'wall', [-17, 9.02, 21.88], [17, 10.16, 28.31], white);
  if (detail) {
    for (const x of [-9.1, 0, 9.1]) {
      box(out, 'wall', [x - 2.18, 11.68, 25.38], [x + 2.18, 15.81, 25.67], white);
      box(out, 'glass', [x - 1.71, 12.22, 25.66], [x + 1.71, 15.46, 25.85], blue);
      beam(out, 'wall', [x, 12.26, 25.87], [x, 15.44, 25.87], 0.14, 0.14, ivory);
    }
    box(out, 'wall', [-16.09, 16.19, 25.47], [16.09, 16.61, 25.74], white);
  }
  box(out, 'wall', [-14.97, 15.96, -9.43], [14.97, 19.7, 23.7], cream);
  hip(out, -16.87, 16.87, -11.24, 25.38, 19.6, 22.8, 8.2, detail);
  box(out, 'wall', [-6.44, 20.65, -2.66], [6.44, 24.22, 11.03], ivory);
  box(out, 'glass', [-4.37, 21.22, 10.95], [4.37, 23.45, 11.13], dark);
  hip(out, -7.32, 7.32, -3.9, 12.26, 24.16, 26.38, 6.28, detail);
  box(out, 'wall', [-4.18, 25.7, 0.36], [4.18, 27.41, 8.06], ivory);
  hip(out, -4.93, 4.93, -0.44, 8.88, 27.35, 29.15, 4.23, detail);
  box(out, 'wall', [-1.18, 28.87, 3.18], [1.18, 29.7, 5.27], shadow);
  tube(out, 'trim', [0, 29.67, 4.22], [0, 33, 4.22], 0.078, gold, 6);
  for (let i = 0; i < 6; i++) {
    const y = 29.88 + 0.46 * i;
    const r = 0.42 - 0.038 * i;
    tube(out, 'trim', [0, y, 4.22], [0, y + 0.16, 4.22], r, gold, detail ? 8 : 5);
  }
  for (let i = 0; i < 4; i++)
    box(
      out,
      'base',
      [-12.3, 0.04, 28.04 + i * 0.76],
      [12.3, 0.83 - 0.19 * i, 29.05 + i * 0.76],
      stone,
    );
}
function hall(out, detail) {
  wing(out, -1, detail);
  wing(out, 1, detail);
  turret(out, detail);
}
export const buildSkyline = (out) => hall(out, 0);
export const buildDistrict = (out) => hall(out, 1);
export const buildStreet = (out) => hall(out, 2);
export const buildCloseup = (out) => hall(out, 3);
