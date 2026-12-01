/** Broad covered amusement hall and its framed retail-linked entrance. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.77 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.49, metallic: 0.27 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Recessed entertainment portal glazing',
    roughness: 0.41,
    metallic: 0.22,
  },
};
const light = rgb('bbb9ad'),
  stone = rgb('a5a699'),
  shadow = rgb('697173'),
  dark = rgb('495b62');
const red = rgb('a44843'),
  edge = rgb('bb6252'),
  trim = rgb('d0cec0'),
  deep = rgb('714944');
const skin = ['9aaca7', 'a8b5ad', 'a4ada4', 'a0ada7', 'b0b7aa'].map(rgb);
const roof = ['c8c7b7', 'bfc3b7', 'cac7ba', 'b8beb4'].map(rgb);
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
function structuralBays(out, detail) {
  box(out, 'wall', [-72.1, -0.39, -60.8], [71.8, 0.66, 59.9], stone);
  box(out, 'wall', [-71.8, 0.63, -60.5], [71.6, 7.48, 59.56], light);
  box(out, 'wall', [-71.4, 7.46, -60.2], [71.3, 23.36, 59.27], skin[0]);
  const span = 24;
  const levels = [22.42, 22.8, 23.45, 24.0, 23.56, 22.91];
  for (let i = 0; i < levels.length; i++) {
    const x = -72 + i * span,
      y = levels[i];
    const a = [x, y, 60.2],
      b = [x + span, y, 60.2],
      c = [x + span, y, -60.8],
      d = [x, y, -60.8];
    const mid = ([x, y, z]) => [x + span * 0.5, i === 3 ? 28 : y + 3.6, z];
    const e = mid(a),
      f = mid(d);
    quad(out, 'roof', a, e, f, d, roof[i % 4]);
    quad(out, 'roof', e, b, c, f, roof[(i + 1) % 4]);
    tri(out, 'wall', a, b, e, skin[i % 5]);
    quad(out, 'wall', [x, 22.08, 60.2], [x + span, 22.08, 60.2], b, a, skin[i % 5]);
    quad(out, 'wall', [x + span, 22.08, -60.8], [x, 22.08, -60.8], d, c, skin[(i + 1) % 5]);
    tri(out, 'wall', d, f, c, skin[(i + 1) % 5]);
    if (detail) beam(out, 'trim', e, f, 0.23, 0.22, trim);
    if (detail >= 2) {
      const n = [0, 0, 5, 9][detail];
      for (let j = 0; j < n; j++) {
        const z = -55.3 + (110 * j) / (n - 1);
        beam(
          out,
          'trim',
          [x + 0.15, y + 0.06, z],
          [e[0], e[1] + 0.06, z],
          0.11,
          0.1,
          roof[(i + 2) % 4],
        );
        beam(
          out,
          'trim',
          [e[0], e[1] + 0.06, z],
          [x + span - 0.15, y + 0.06, z],
          0.11,
          0.1,
          roof[(i + 1) % 4],
        );
      }
    }
  }
  const bays = [8, 12, 16, 21][detail];
  for (let i = 0; i < bays; i++) {
    const x = -69.8 + (139.6 * i) / bays,
      w = 139.6 / bays;
    box(out, 'wall', [x + 0.14, 8.49, 59.33], [x + w - 0.13, 22.17, 60.05], skin[i % 5]);
    box(out, 'trim', [x + 0.11, 7.5, 59.85], [x + 0.39, 20.97, 60.28], trim);
    if (detail) {
      for (const z of [-60.69, 60.13])
        box(out, 'glass', [x + 0.7, 4.1, z - 0.14], [x + w - 0.72, 5.96, z], shadow);
      if (i % 3 === 0)
        box(out, 'trim', [x + w * 0.22, 16.3, 60.11], [x + w * 0.72, 17.57, 60.35], shadow);
    }
  }
  if (detail)
    for (const s of [-1, 1]) {
      for (let i = 0; i < (detail === 3 ? 16 : 10); i++) {
        const n = detail === 3 ? 16 : 10,
          z = -57 + (114 * i) / (n - 1);
        beam(out, 'trim', [s * 71.47, 6.2, z], [s * 71.47, 22.98, z], 0.22, 0.22, trim);
      }
    }
}
function ticketFront(out, detail) {
  box(out, 'wall', [-34.25, -0.22, 57.25], [35.93, 0.79, 69.34], stone);
  box(out, 'wall', [-33.1, 0.77, 57.79], [34.7, 4.34, 64.8], shadow);
  box(out, 'glass', [-27.3, 4.23, 59.37], [27.6, 13.35, 63.41], dark);
  box(out, 'trim', [-30.6, 14.01, 59.31], [29.96, 17.84, 64.28], red);
  box(out, 'trim', [-31.77, 4.32, 60.03], [-27.66, 17.81, 66.07], red);
  box(out, 'trim', [27.11, 4.3, 60.03], [31.48, 17.81, 66.07], red);
  box(out, 'trim', [-31.71, 11.67, 63.11], [31.59, 12.89, 70.53], edge);
  box(out, 'trim', [-25.14, 14.49, 64.09], [25.43, 16.93, 64.46], deep);
  for (const x of [-23.2, -11.7, 0.2, 12.2, 24]) {
    beam(out, 'trim', [x, 4.31, 63.6], [x, 11.69, 63.6], 0.23, 0.24, trim);
    if (detail) beam(out, 'trim', [x, 13.09, 64.51], [x, 16.73, 64.51], 0.17, 0.22, edge);
  }
  if (detail)
    for (const [x, s] of [
      [-27.54, 1],
      [26.83, -1],
    ]) {
      for (let i = 0; i < 5; i++) {
        const y = 5.13 + 1.06 * i;
        beam(out, 'trim', [x, y, 66.15], [x + s * 1.1, y + 0.53, 66.16], 0.15, 0.17, edge);
      }
    }
  const n = [4, 6, 8, 10][detail];
  for (let i = 0; i < n; i++) {
    const z = 70.2 - (8.15 * i) / n;
    box(
      out,
      'wall',
      [-14.92, 0.55, z - 8.15 / n],
      [15.36, 0.63 + (3.56 * i) / n, z],
      i % 2 ? light : stone,
    );
  }
}
function park(out, detail) {
  structuralBays(out, detail);
  ticketFront(out, detail);
}
export const buildSkyline = (out) => park(out, 0);
export const buildDistrict = (out) => park(out, 1);
export const buildStreet = (out) => park(out, 2);
export const buildCloseup = (out) => park(out, 3);
