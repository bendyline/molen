/** Square glazed library, shaped white textile shade and roof lanterns. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  cloth: { slot: 'roof', graph: 'membrane', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.47, metallic: 0.36 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue-grey shadow glazing behind textile',
    roughness: 0.39,
    metallic: 0.31,
  },
};
const stone = rgb('bab5a7'),
  pale = rgb('d6d2c0'),
  steel = rgb('aaa99d'),
  dark = rgb('4e656b'),
  glass = rgb('688088'),
  roof = rgb('babbb0');
const whites = ['e1ded3', 'd6d5c8', 'e5e0d4', 'dcd9cd', 'cdcfc7'].map(rgb);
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
function mix(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}
function elevation(side, p) {
  const [x, y, z] = p;
  return [
    [x, y, z],
    [z, y, -x],
    [-x, y, -z],
    [-z, y, x],
  ][side];
}
function textile(out, detail) {
  const cells = [8, 13, 19, 22][detail],
    rows = [2, 3, 3, 4][detail],
    spacing = 117 / cells;
  for (let side = 0; side < 4; side++) {
    const loc = (p) => elevation(side, p);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cells; col++) {
        const x = -58.5 + spacing * (col + 0.5);
        if (side === 0 && row === 0 && Math.abs(x) < 15.4) continue;
        const y = 4.83 + ((20.82 - 4.83) * (row + 0.32)) / rows;
        const h = 8.7 / rows,
          w = spacing * 0.47;
        const a = loc([x, y + h, 60.26]),
          b = loc([x - w, y, 61.13]),
          c = loc([x, y - h, 60.3]),
          d = loc([x + w, y, 60.79]);
        const p = loc([x + w * 0.14, y + h * 0.19, 62.84]);
        for (const [i, l, r] of [
          [0, a, b],
          [1, b, c],
          [2, c, d],
          [3, d, a],
        ]) {
          if (detail < 2) tri(out, 'cloth', l, r, p, whites[(i + row) % 5]);
          else {
            const bent = mix(l, r, 0.51).map((v, k) => v + (p[k] - v) * 0.095);
            tri(out, 'cloth', l, bent, p, whites[(i + row) % 5]);
            tri(out, 'cloth', bent, r, p, whites[(i + row + 1) % 5]);
          }
        }
        if (detail >= 1 && (detail >= 2 || col % 2 === 0)) {
          const before = loc([x - 0.51 * spacing, y + h * 0.93, 60.02]),
            after = loc([x + 0.51 * spacing, y - h * 0.93, 60.02]);
          beam(out, 'trim', before, after, 0.075, 0.085, steel);
          if (detail === 3) beam(out, 'trim', b, d, 0.056, 0.06, steel);
        }
      }
    }
    if (detail) {
      const posts = [0, 7, 12, 16][detail];
      for (let i = 0; i < posts; i++) {
        const x = -58.4 + (116.8 * i) / (posts - 1);
        beam(out, 'trim', loc([x, 1.8, 60.22]), loc([x, 23.1, 60.28]), 0.15, 0.15, steel);
      }
    }
  }
}
function roofline(out, detail) {
  box(out, 'wall', [-59.86, 20.6, -59.84], [59.86, 22.75, 59.85], roof);
  const bays = [4, 7, 9, 11][detail];
  for (let i = 0; i < bays; i++) {
    const x = -46 + (92 * i) / (bays - 1);
    if (Math.abs(x) < 9) continue;
    box(out, 'glass', [x - 1.3, 22.74, -42.7], [x + 1.3, 23.49, 42.4], glass);
    if (detail >= 2)
      for (const z of [-37, -19, 2, 21, 38])
        beam(out, 'trim', [x - 1.4, 23.46, z], [x + 1.4, 23.46, z], 0.12, 0.13, steel);
  }
  for (const [x, z] of [
    [-17, -10],
    [16, 7],
  ]) {
    const a = [x - 5.3, 22.76, z - 9],
      b = [x + 5.3, 22.76, z - 9],
      c = [x + 5.3, 22.76, z + 9],
      d = [x - 5.3, 22.76, z + 9];
    const p = [x - 1.4, 26, z - 7.5],
      q = [x - 1.4, 26, z + 7.5];
    quad(out, 'glass', a, d, q, p, glass);
    quad(out, 'glass', c, b, p, q, dark);
    tri(out, 'trim', a, p, b, steel);
    tri(out, 'trim', c, q, d, steel);
  }
}
function library(out, detail) {
  box(out, 'wall', [-63.5, -0.42, -64.3], [63.7, 0.64, 70], stone);
  box(out, 'glass', [-59.78, 0.61, -59.78], [59.78, 21.15, 59.78], dark);
  box(out, 'wall', [-59.88, 9.28, -59.88], [59.88, 9.72, 59.88], steel);
  box(out, 'wall', [-59.9, 15.12, -59.9], [59.9, 15.53, 59.9], steel);
  for (const side of [0, 1, 2, 3]) {
    const n = [4, 7, 11, 16][detail];
    for (let i = 0; i < n; i++) {
      const x = -57.8 + (115.6 * i) / (n - 1);
      beam(
        out,
        'trim',
        elevation(side, [x, 0.65, 60]),
        elevation(side, [x, 21.4, 60]),
        0.15,
        0.17,
        steel,
      );
    }
  }
  textile(out, detail);
  roofline(out, detail);
  box(out, 'trim', [-20.5, 3.6, 59.6], [20.5, 4.22, 65.8], pale);
  box(out, 'glass', [-13.3, 0.66, 59.82], [13.3, 3.79, 60.29], glass);
  for (let i = 0; i < (detail >= 2 ? 11 : 5); i++) {
    const n = detail >= 2 ? 11 : 5;
    const x = -12.8 + (25.6 * i) / (n - 1);
    beam(out, 'trim', [x, 0.63, 60.36], [x, 3.8, 60.36], 0.12, 0.13, steel);
  }
  for (let i = 0; i < 4; i++)
    box(
      out,
      'wall',
      [-17.55, 0.12, 69.86 - 1.2 * i],
      [17.55, 0.21 + 0.16 * i, 71.2 - 1.2 * i],
      pale,
    );
}
export const buildSkyline = (out) => library(out, 0);
export const buildDistrict = (out) => library(out, 1);
export const buildStreet = (out) => library(out, 2);
export const buildCloseup = (out) => library(out, 3);
