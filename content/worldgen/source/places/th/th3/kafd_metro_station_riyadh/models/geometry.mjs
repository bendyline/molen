/** Elevated metro shell with continuous waves and open lozenge-shaped shade slots. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  shell: { slot: 'roof', graph: 'membrane', roughness: 0.76 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.49, metallic: 0.28 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue-gray glazing through frame openings',
    roughness: 0.39,
    metallic: 0.23,
  },
};
const cream = rgb('d8d5c6'),
  warm = rgb('c8c5b5'),
  pale = rgb('dfded0');
const dark = rgb('455f66'),
  stone = rgb('a49f8e'),
  glaze = rgb('6e888b'),
  truss = rgb('a5aaa0');
const tones = ['d1cebd', 'd7d2c1', 'd7d4c5', 'c6c4b5'].map(rgb);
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
function wave(u, v) {
  return Math.sin(5 * Math.PI * u + 1.38 * v);
}
function flank(u, v, side, inset = 0) {
  const width = 17.2 + 3.8 * Math.sin(Math.PI * u);
  const peak = 32 - 10 * (2 * u - 1) * (2 * u - 1);
  const edge = peak - 4.2;
  const y = 6.2 + (edge - 6.2) * v + 2.4 * Math.sin(Math.PI * v) * wave(u, v);
  const bulge = 1 - 0.18 * Math.pow(2 * v - 1, 2);
  return [side * (width * bulge - inset), y, -116 + 232 * u];
}
function panel(out, side, u, v, c, d, detail, index) {
  const f = (i, j) => flank(u + (c - u) * i, v + (d - v) * j, side);
  const put = (a, b, c, d, tint) => {
    if (side > 0) quad(out, 'shell', a, d, c, b, tint);
    else quad(out, 'shell', a, b, c, d, tint);
  };
  const a = f(0, 0),
    b = f(1, 0),
    q = f(1, 1),
    r = f(0, 1);
  const tint = tones[index % 4];
  if (detail === 0 || index % 12 === 11) {
    put(a, b, q, r, tint);
    return;
  }
  const vl = 0.17 + 0.09 * (index % 3),
    vh = 0.77 + 0.04 * (index % 2);
  const x0 = f(0.08, vl + 0.1),
    x1 = f(0.25, vl),
    x2 = f(0.81, vl + 0.09),
    x3 = f(0.94, 0.51);
  const x4 = f(0.81, vh),
    x5 = f(0.22, vh),
    x6 = f(0.08, 0.61);
  put(a, b, x2, x1, tint);
  put(b, q, x4, x3, tint);
  put(q, r, x5, x4, tint);
  put(r, a, x0, x6, tint);
  if (side > 0) {
    tri(out, 'shell', a, x1, x0, tint);
    tri(out, 'shell', b, x3, x2, tint);
    tri(out, 'shell', r, x6, x5, tint);
  } else {
    tri(out, 'shell', a, x0, x1, tint);
    tri(out, 'shell', b, x2, x3, tint);
    tri(out, 'shell', r, x5, x6, tint);
  }
  if (detail >= 2 && index % 2 === 0) {
    beam(out, 'trim', x1, x2, 0.14, 0.17, cream);
    beam(out, 'trim', x5, x4, 0.14, 0.17, pale);
  }
}
function lattice(out, detail) {
  const n = [15, 20, 38, 56][detail],
    bands = [3, 3, 4, 4][detail];
  for (const sign of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      for (let row = 0; row < bands; row++)
        panel(out, sign, i / n, row / bands, (i + 1) / n, (row + 1) / bands, detail, i + 3 * row);
      if (detail) {
        for (let row = 0; row <= bands; row += detail === 1 ? 3 : 1) {
          const h = row / bands;
          const a = flank(i / n, h, sign, -0.11),
            b = flank((i + 1) / n, h, sign, -0.11);
          beam(out, 'trim', a, b, 0.18, 0.22, row % 2 === 0 ? pale : warm);
        }
      }
      const p = flank(i / n, 0, sign, 0.88),
        a = flank((i + 1) / n, 0, sign, 0.88);
      const b = flank((i + 1) / n, 1, sign, 0.88),
        q = flank(i / n, 1, sign, 0.88);
      if (sign > 0) quad(out, 'glass', p, q, b, a, i % 3 === 0 ? dark : glaze);
      else quad(out, 'glass', p, a, b, q, i % 3 === 0 ? dark : glaze);
    }
  }
}
function roof(out, detail) {
  const n = [15, 20, 38, 56][detail],
    m = [6, 10, 14, 18][detail];
  function pt(u, v) {
    const left = flank(u, 1, -1),
      right = flank(u, 1, 1);
    return [left[0] + (right[0] - left[0]) * v, left[1] + 4.2 * Math.sin(Math.PI * v), left[2]];
  }
  for (let i = 0; i < n; i++) {
    for (let q = 0; q < m; q++) {
      const a = pt(i / n, q / m),
        b = pt(i / n, (q + 1) / m),
        c = pt((i + 1) / n, (q + 1) / m),
        d = pt((i + 1) / n, q / m);
      quad(out, 'shell', a, d, c, b, q > m * 0.34 && q < m * 0.62 ? cream : pale);
    }
  }
  for (const side of [0, 1]) {
    const z = -116 + 232 * side;
    for (let j = 0; j < m; j++) {
      const a = pt(side, j / m),
        b = pt(side, (j + 1) / m);
      const l = [a[0], 6.1, z],
        r = [b[0], 6.1, z];
      if (side > 0) quad(out, 'glass', l, r, b, a, j % 3 === 0 ? dark : glaze);
      else quad(out, 'glass', l, a, b, r, j % 3 === 0 ? dark : glaze);
      if (detail) beam(out, 'trim', l, a, 0.19, 0.25, truss);
      beam(out, 'trim', a, b, 0.31, 0.37, pale);
    }
    if (detail) {
      const a = pt(side, 0),
        b = pt(side, 1);
      for (const y of [9.2, 15.6, 19.3])
        beam(out, 'trim', [a[0], y, z], [b[0], y, z], 0.21, 0.28, truss);
    }
  }
}
function base(out, detail) {
  box(out, 'wall', [-16.55, 5.18, -115.92], [16.55, 6.25, 115.92], stone);
  for (const s of [-1, 1]) {
    const n = [5, 7, 8, 10][detail];
    for (let i = 0; i < n; i++) {
      const z = -96 + (192 * i) / (n - 1);
      beam(out, 'wall', [s * 8.3, 0.12, z + 1.4], [s * 14.6, 5.89, z], 1.72, 1.46, stone);
      box(out, 'wall', [s * 8.3 - 1.39, -0.32, z - 0.13], [s * 8.3 + 1.39, 0.24, z + 2.97], truss);
    }
  }
  box(out, 'wall', [-16.6, -0.16, 86.04], [16.55, 0.47, 115.27], stone);
  box(out, 'glass', [-12.75, 0.41, 81.1], [12.72, 5.37, 111.23], dark);
  box(out, 'trim', [-14.32, 4.81, 109.39], [14.29, 5.46, 115.78], cream);
  for (let i = 0; i < [4, 6, 10, 14][detail]; i++) {
    const n = [4, 6, 10, 14][detail];
    const x = -12.3 + (24.6 * i) / (n - 1);
    beam(out, 'trim', [x, 0.42, 111.38], [x, 5.21, 111.38], 0.15, 0.24, truss);
  }
}
function station(out, detail) {
  base(out, detail);
  lattice(out, detail);
  roof(out, detail);
}
export const buildSkyline = outward((out) => station(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => station(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => station(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => station(out, 3));
