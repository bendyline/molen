/** Original East Hall geometry and characteristic rising-tide platform canopy segments. */
import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.53, metallic: 0.34 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.83 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue curtain-wall glazing',
    roughness: 0.36,
    metallic: 0.24,
  },
};
const pale = rgb('d6d9d3');
const bright = rgb('e6e5dd');
const gray = rgb('abaea7');
const light = rgb('c4c9c4');
const dark = rgb('586e72');
const blue = ['62808a', '78939b', '57737e', '819b9e'].map(rgb);

function panel(out, slot, points, tint) {
  for (const [i, j, k] of [
    [0, 1, 2],
    [0, 2, 3],
  ]) {
    const pts = [points[i], points[j], points[k]];
    out.addTriangle(
      slot,
      'palette:#ffffff',
      pts,
      normalFor(...pts),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      tint,
    );
  }
}

const profile = (x, z) => {
  const u = x / 96;
  return 23.0 + 4.1 * (1 - u * u) - (0.48 * Math.abs(z)) / 44;
};

function hall(out, detail) {
  box(out, 'wall', [-91, -0.63, -44], [91, 1.1, 52.32], gray);
  box(out, 'wall', [-88.47, 0.9, -43.3], [88.42, 20.1, 24], light);
  const n = [8, 14, 22, 29][detail];
  for (let i = 0; i < n; i++) {
    const a = -96 + (192 * i) / n,
      b = -96 + (192 * (i + 1)) / n;
    const lo = -45.62,
      hi = 48.2;
    const A = [a, profile(a, 0), hi],
      B = [b, profile(b, 0), hi];
    const C = [b, profile(b, lo), lo],
      D = [a, profile(a, lo), lo];
    panel(out, 'roof', [A, B, C, D], i % 4 === 0 ? gray : light);
    for (const [p, q] of [
      [B, A],
      [D, C],
    ])
      panel(out, 'frame', [[p[0], p[1] - 1.34, p[2]], [q[0], q[1] - 1.34, q[2]], q, p], pale);
    if (detail >= 2 && i % 3 === 0)
      beam(
        out,
        'frame',
        [a, profile(a, 0) + 0.02, hi - 1.29],
        [a, profile(a, lo) + 0.02, lo + 1.28],
        0.14,
        0.12,
        bright,
      );
  }
  const glass = [8, 14, 23, 30][detail];
  for (let i = 0; i < glass; i++) {
    const x = -84.8 + (169.6 * i) / glass;
    const w = 169.6 / glass;
    box(out, 'glass', [x + 0.046, 1.34, 32.63], [x + w - 0.046, 21.91, 33.11], blue[i % 4]);
    if (detail >= 2) beam(out, 'frame', [x, 1.36, 33.16], [x, 21.85, 33.16], 0.18, 0.21, gray);
  }
  if (detail)
    for (const y of [6.39, 12.42, 18.65])
      beam(out, 'frame', [-84.7, y, 33.19], [84.6, y, 33.19], 0.17, 0.22, gray);
  for (const s of [-1, 1]) {
    const count = detail ? 11 : 6;
    for (let i = 0; i < count; i++) {
      const x = -85 + (170 * i) / (count - 1);
      const q = 36.78 + 2.93 * Math.cos((Math.PI * x) / 182);
      const z = s * q;
      const roofY = profile(x, s * 44) - 0.72;
      beamPath(
        out,
        'wall',
        [
          [x, 0.97, z],
          [x, 8.83, z + s * 0.46],
          [x, 15.85, z + s * 1.22],
          [x + 0.3, roofY, s * (q + 4.69)],
        ],
        detail ? 2.42 : 2.62,
        1.91,
        pale,
      );
      if (detail === 3)
        for (const shift of [-0.76, 0, 0.76])
          beam(
            out,
            'frame',
            [x + shift, 3.77, z + s * 0.72],
            [x + 0.17 + shift, 19.2, z + s * 2.9],
            0.1,
            0.09,
            gray,
          );
    }
  }
  const count = [3, 5, 7, 10][detail];
  for (let i = 0; i < count; i++)
    box(
      out,
      'wall',
      [-75.5 + i * 0.3, -0.43, 44.2],
      [75.5 - i * 0.3, (1.13 * (i + 1)) / count, 58.34 - i * 0.58],
      i % 3 ? light : gray,
    );
}

function shelters(out, detail) {
  const positions = [-122, -104, -85, -66, -48, -30, -13, 5, 24, 43];
  const sections = [3, 5, 8, 10][detail];
  for (const sign of [-1, 1]) {
    for (let k = 0; k < positions.length; k++) {
      const z = positions[k];
      const width = 7.3 + ((k * 3) % 7) * 0.52;
      const halfstart = 88;
      const halfend = 149.52 - (k % 4) * 3.14;
      const point = (i, u) => {
        const factor = (2 * i) / sections - 1;
        return [sign * u, 9.87 + 3.05 * (1 - factor * factor), z + width * factor];
      };
      for (let i = 0; i < sections; i++) {
        const a = point(i, halfstart),
          b = point(i + 1, halfstart),
          c = point(i + 1, halfend),
          d = point(i, halfend);
        panel(out, 'roof', sign > 0 ? [a, b, c, d] : [a, d, c, b], k % 3 === 0 ? bright : pale);
      }
      for (const x of detail ? [halfstart + 4, halfend - 5] : [halfend - 5]) {
        const p = point(0, x),
          q = point(sections, x);
        beam(out, 'wall', [p[0], 0, p[2] + 1.7], [p[0], 10.3, p[2] + 1.7], 0.68, 0.71, light);
        if (detail)
          beam(out, 'wall', [q[0], 0, q[2] - 1.7], [q[0], 10.3, q[2] - 1.7], 0.68, 0.71, light);
      }
    }
  }
  box(out, 'wall', [-128.5, -0.32, -119], [129.5, 0.24, 38], gray);
}

function buildStation(out, detail) {
  hall(out, detail);
  shelters(out, detail);
}
export const buildSkyline = (out) => buildStation(out, 0);
export const buildDistrict = (out) => buildStation(out, 1);
export const buildStreet = (out) => buildStation(out, 2);
export const buildCloseup = (out) => buildStation(out, 3);
