/** Tapered clipped-corner office shaft with a folded, clear crystal crown. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.81 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.46, metallic: 0.33 },
  shaft: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Deep blue office curtain wall',
    roughness: 0.42,
    metallic: 0.26,
  },
  crown: {
    slot: 'window',
    localRef: 'palette:#b8d9e6',
    name: 'Folded clear glazing at the architectural crown',
    baseColorFactor: [0.9, 0.96, 1, 0.83],
    alphaMode: 'BLEND',
    doubleSided: true,
    roughness: 0.28,
    metallic: 0.32,
  },
};
const blue = ['527485', '5c8396', '688c9c', '648498', '7394a2', '4c6e7e'].map(rgb);
const ice = ['aac1c8', '9ab4c8', 'c6d9d9', '7d9cac', 'bfd1d3', 'a6c3cf'].map(rgb);
const stone = rgb('b9bab0'),
  metal = rgb('c0c8c4'),
  shadow = rgb('3e5a68'),
  dark = rgb('798486');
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
function lerp(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}
function octagon(w, clip, y) {
  return [
    [-w + clip, y, w],
    [w - clip, y, w],
    [w, y, w - clip],
    [w, y, -w + clip],
    [w - clip, y, -w],
    [-w + clip, y, -w],
    [-w, y, -w + clip],
    [-w, y, w - clip],
  ];
}
function profile(y) {
  return octagon(28.55 - (3.02 * (y - 15.6)) / 390, 3.6 + (1.9 * (y - 15.6)) / 390, y);
}
function shell(out, detail) {
  const rows = [6, 19, 35, 48][detail];
  for (let floor = 0; floor < rows; floor++) {
    const lo = profile(15.6 + (390 * floor) / rows),
      hi = profile(15.6 + (390 * (floor + 1)) / rows);
    for (let j = 0; j < 8; j++) {
      const k = (j + 1) % 8;
      const count = j % 2 === 0 ? [1, 3, 6, 9][detail] : 1;
      for (let i = 0; i < count; i++) {
        const a = lerp(lo[j], lo[k], i / count),
          b = lerp(lo[j], lo[k], (i + 1) / count);
        const c = lerp(hi[j], hi[k], (i + 1) / count),
          d = lerp(hi[j], hi[k], i / count);
        const accent = (j * 2 + i + (floor % 6 === 4 ? 1 : 0)) % 6;
        quad(out, 'shaft', a, b, c, d, blue[accent]);
      }
    }
  }
  const low = profile(16.4),
    high = profile(405.6);
  for (let j = 0; j < 8; j++) {
    const next = (j + 1) % 8;
    const n = j % 2 === 0 ? [3, 7, 14, 22][detail] : [1, 2, 3, 5][detail];
    for (let k = 0; k < n; k++) {
      const a = lerp(low[j], low[next], k / n),
        b = lerp(high[j], high[next], k / n);
      const drift = normalFor(low[j], low[next], high[next]);
      beam(
        out,
        'trim',
        a.map((v, i) => v + drift[i] * 0.19),
        b.map((v, i) => v + drift[i] * 0.19),
        k % 4 === 0 ? 0.32 : 0.18,
        0.24,
        k % 4 === 0 ? metal : dark,
      );
    }
  }
  for (const y of [18.2, 192.5, 207.0, 367.4, 399.8, 404.45]) {
    const points = profile(y);
    for (let j = 0; j < 8; j++) {
      if (detail === 0 && y !== 404.45) continue;
      beam(out, 'trim', points[j], points[(j + 1) % 8], 0.35, y > 399 ? 1.2 : 0.45, dark);
    }
  }
}
function crystal(out, detail) {
  const ribs = [0, 1, 2, 3][detail];
  const shapes = [
    [25.53, 5.5, 405.6],
    [25.25, 5.7, 416.2],
    [24.94, 5.45, 432.7],
    [23.22, 7.21, 447.3],
    [21.2, 8.61, 453.6],
  ].map(([w, c, y]) => octagon(w, c, y));
  for (let tier = 0; tier < shapes.length - 1; tier++) {
    const lower = shapes[tier],
      higher = shapes[tier + 1];
    for (let j = 0; j < 8; j++) {
      const k = (j + 1) % 8;
      const a = lower[j],
        b = lower[k],
        c = higher[k],
        d = higher[j];
      const n = normalFor(a, b, c);
      const middle = lerp(lerp(a, b, 0.5), lerp(d, c, 0.5), 0.5).map(
        (v, i) => v + n[i] * (j % 2 ? 0.75 : 1.88),
      );
      tri(out, 'crown', a, b, middle, ice[(j + tier) % 6]);
      tri(out, 'crown', b, c, middle, ice[(j + tier + 2) % 6]);
      tri(out, 'crown', c, d, middle, ice[(j + tier + 4) % 6]);
      tri(out, 'crown', d, a, middle, ice[(j + 2 * tier + 1) % 6]);
      if (detail || j % 2 === 0) beam(out, 'trim', a, d, 0.28, 0.32, metal);
      if (detail && j % 2 === 0) {
        beam(out, 'trim', a, middle, 0.34, 0.23, metal);
        beam(out, 'trim', middle, c, 0.31, 0.21, metal);
      }
      for (let i = 0; i < ribs; i++) {
        const t = (i + 1) / (ribs + 1);
        const p = lerp(a, d, t),
          q = lerp(b, c, t);
        beam(out, 'trim', p, q, 0.13, 0.21, metal);
      }
    }
  }
  const top = shapes.at(-1);
  for (let j = 0; j < 8; j++)
    tri(out, 'crown', [0, 453.6, 0], top[j], top[(j + 1) % 8], ice[(j + 2) % 6]);
  box(out, 'wall', [-12.1, 405.53, -12.1], [12.1, 441.9, 12.1], dark);
}
function lobby(out, detail) {
  box(out, 'wall', [-45.5, -0.5, -43.55], [43.1, 0.44, 51.8], stone);
  box(out, 'shaft', [-28, 0.36, -28.5], [28.1, 16.1, 28.9], shadow);
  box(out, 'trim', [-32.6, 14.9, -30.78], [32, 16.5, 32.1], metal);
  box(out, 'shaft', [-39.5, 0.32, -20.57], [-28.2, 17.05, 25.64], blue[2]);
  box(out, 'shaft', [28, 0.32, -16.57], [39.7, 19.2, 27.05], blue[1]);
  box(out, 'shaft', [-25.6, 0.36, -39.71], [24.84, 23.0, -28.22], blue[4]);
  box(out, 'trim', [-20.8, 8.36, 26.65], [23.1, 9.15, 44.8], metal);
  const bays = [5, 9, 15, 20][detail];
  for (let i = 0; i < bays; i++) {
    const x = -27.5 + (55 * i) / (bays - 1);
    beam(out, 'trim', [x, 0.31, 28.97], [x, 15.12, 28.97], 0.23, 0.25, metal);
    if (detail && i % 3 === 0 && x > -20.55 && x < 22.85)
      beam(out, 'trim', [x, 0.44, 43.6], [x, 8.42, 43.6], 0.65, 0.57, dark);
  }
}
function tower(out, detail) {
  lobby(out, detail);
  shell(out, detail);
  crystal(out, detail);
}
export const buildSkyline = (out) => tower(out, 0);
export const buildDistrict = (out) => tower(out, 1);
export const buildStreet = (out) => tower(out, 2);
export const buildCloseup = (out) => tower(out, 3);
