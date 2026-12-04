/** A 42 m tilted shield, stepped granite approach and shallow chamber recess. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.84 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  roof: {
    slot: 'trim',
    localRef: 'palette:#ad9684',
    name: 'Weathered copper shield',
    roughness: 0.52,
    metallic: 0.36,
  },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.34 },
};
const stone = rgb('b3a58e'),
  sand = rgb('c5b9a0'),
  red = rgb('a46f59'),
  dark = rgb('66554a'),
  shade = rgb('514c45');
const copper = ['9d806e', 'a3836d', 'af937f', '9a7b69', 'b29986'].map(rgb);
const soffit = ['b8afa2', '877f72', 'a68672', 'a89986'].map(rgb);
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
function ring(a, r, y, rz = r) {
  return [r * Math.cos(a), y, rz * Math.sin(a)];
}
function terraces(out, detail) {
  const n = [21, 46, 64, 96][detail];
  const heights = [
    [125, 0.04],
    [121, 0.17],
    [111, 1.18],
    [87, 2.6],
    [68, 4.27],
    [63.2, 4.44],
    [58.4, 4.66],
    [52, 4.9],
    [37, 5.09],
    [22, 5.38],
  ];
  for (let j = 0; j < heights.length - 1; j++) {
    const [radius, lo] = heights[j],
      [next, hi] = heights[j + 1];
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n,
        b = (2 * Math.PI * (i + 1)) / n;
      quad(
        out,
        'stone',
        ring(a, radius, lo),
        ring(a, next, hi),
        ring(b, next, hi),
        ring(b, radius, lo),
        j > 3 ? (j % 2 ? red : stone) : i % 4 === 0 ? stone : sand,
      );
    }
  }
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    tri(out, 'stone', [0, 5.38, 0], ring(b, 22, 5.38), ring(a, 22, 5.38), stone);
  }
  const step = [5, 9, 12, 16][detail];
  for (let i = 0; i < step; i++) {
    const z = 40.42 - (28.87 * i) / step,
      y = 5.18 + 0.14 * i;
    box(out, 'stone', [-13.3, 4.7, z - 28.87 / step], [13.3, y, z], i % 2 ? red : stone);
  }
  if (detail) {
    const ribs = [0, 18, 28, 44][detail];
    for (let i = 0; i < ribs; i++) {
      const a = (2 * Math.PI * i) / ribs;
      beam(out, 'wall', ring(a, 119, 0.5), ring(a, 93, 2.11), 0.24, 0.34, sand);
    }
  }
}
function shield(out, detail) {
  const n = [24, 40, 58, 80][detail];
  const sin = Math.sin(Math.PI / 15),
    cos = Math.cos(Math.PI / 15);
  function pt(a, r, y) {
    const u = r * Math.sin(a);
    return [r * Math.cos(a), 13.63 + y * cos - u * sin, u * cos + y * sin - 0.76];
  }
  const rings = [
    [21, 0],
    [17.9, 0.72],
    [11.8, 1.77],
    [6.6, 2.1],
  ];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    for (let j = 0; j < rings.length - 1; j++) {
      const [r, h] = rings[j],
        [w, k] = rings[j + 1];
      quad(
        out,
        'roof',
        pt(a, r, h),
        pt(a, w, k),
        pt(b, w, k),
        pt(b, r, h),
        copper[(Math.floor(i / 4) + j) % 5],
      );
    }
    tri(out, 'roof', pt(0, 0, 2.25), pt(b, 6.6, 2.1), pt(a, 6.6, 2.1), copper[2]);
    quad(out, 'trim', pt(a, 21, -0.91), pt(a, 21, 0), pt(b, 21, 0), pt(b, 21, -0.91), dark);
    const levels = detail ? [21, 16.5, 10.4, 4.5] : [21, 10.4, 4.5];
    for (let j = 0; j < levels.length - 1; j++) {
      const outer = levels[j],
        inner = levels[j + 1],
        h = -1.04 + (21 - outer) * 0.03,
        k = -1.04 + (21 - inner) * 0.03;
      const p = pt(a, outer, h),
        q = pt(b, outer, h),
        r = pt(b, inner, k),
        s = pt(a, inner, k);
      if (detail >= 2) {
        const v = pt((a + b) / 2, (outer + inner) / 2, (h + k) / 2 - 0.28);
        tri(out, 'trim', p, q, v, soffit[(i + j) % 4]);
        tri(out, 'trim', q, r, v, soffit[(i + j + 1) % 4]);
        tri(out, 'trim', r, s, v, soffit[(i + j + 2) % 4]);
        tri(out, 'trim', s, p, v, soffit[(i + j + 3) % 4]);
      } else quad(out, 'trim', p, q, r, s, soffit[(i + j) % 4]);
    }
    tri(out, 'trim', pt(0, 0, -0.4), pt(a, 4.5, -0.545), pt(b, 4.5, -0.545), soffit[1]);
  }
}
function chamber(out, detail) {
  box(out, 'stone', [-14.5, -0.35, -19.64], [14.5, 5.55, -6.6], stone);
  box(out, 'wall', [-11.82, 5.43, -14.56], [11.83, 11.08, -11.44], shade);
  for (const s of [-1, 1]) {
    beam(out, 'wall', [s * 10.5, 5.4, -11.24], [s * 7.83, 14.72, -8.54], 3.32, 4.1, stone);
    box(out, 'wall', [s * 12.22 - 1.16, 5.42, -13.93], [s * 12.22 + 1.17, 8.53, -1.07], sand);
  }
  for (let i = 0; i < 7; i++) {
    const y = 5.61 + 0.48 * i,
      w = 2.57 - 0.06 * i;
    box(out, 'stone', [-w, y, 0.44 - w], [w, y + 0.46, w + 0.44], i % 2 ? dark : red);
  }
  if (detail) {
    const n = [0, 12, 19, 27][detail];
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (Math.PI * i) / n,
        b = Math.PI + (Math.PI * (i + 1)) / n;
      quad(
        out,
        'roof',
        ring(a, 24.01, 7.62),
        ring(a, 17.5, 7.78),
        ring(b, 17.5, 7.78),
        ring(b, 24.01, 7.62),
        copper[i % 5],
      );
      if (i % 2 === 0)
        beam(out, 'trim', ring(a, 22.4, 5.31), ring(a, 19.4, 7.66), 0.18, 0.21, shade);
    }
  }
}
function monument(out, detail) {
  terraces(out, detail);
  chamber(out, detail);
  shield(out, detail);
}
export const buildSkyline = (out) => monument(out, 0);
export const buildDistrict = (out) => monument(out, 1);
export const buildStreet = (out) => monument(out, 2);
export const buildCloseup = (out) => monument(out, 3);
