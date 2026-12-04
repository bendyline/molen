/** Diamond-plan tower with a large exposed diagonal frame and lifted office base. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87 },
  frame: { slot: 'trim', graph: 'metal_painted', metallic: 0.39, roughness: 0.48 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue-grey high performance curtain wall',
    roughness: 0.36,
    metallic: 0.27,
  },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.78 },
};
const blue = ['587482', '6b8290', '65818d', '587987', '789096', '496572'].map(rgb);
const marble = rgb('bfc2b9'),
  steel = rgb('a1aeaa'),
  white = rgb('ccd0c3'),
  dark = rgb('3f555c'),
  gray = rgb('828e8a'),
  roof = rgb('75807d');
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
function ring(y) {
  const taper = y > 234 ? (y - 234) / 40 : 0;
  const north = 29.7 - 3.4 * taper,
    south = 28.9 - 1.25 * taper,
    east = 30.1 - 1.5 * taper,
    west = 27.97 - 2.7 * taper;
  return [
    [-3.4, y, north - 2.9],
    [2.7, y, north],
    [east, y, 2.8],
    [east - 2.2, y, -3.2],
    [2.7, y, -south],
    [-3.9, y, -south + 1.5],
    [-west, y, -2.9],
    [-west + 0.3, y, 4.3],
  ];
}
function major(y) {
  return [ring(y)[1], ring(y)[2], ring(y)[4], ring(y)[6]];
}
function body(out, detail) {
  const rows = [9, 20, 38, 56][detail];
  for (let i = 0; i < rows; i++) {
    const low = ring(26 + 244 * (i / rows)),
      high = ring(26 + 244 * ((i + 1) / rows));
    for (let j = 0; j < 8; j++) {
      const n = j === 1 || j === 3 || j === 5 || j === 7 ? [1, 2, 5, 8][detail] : 1,
        k = (j + 1) % 8;
      for (let q = 0; q < n; q++) {
        const a = mix(low[j], low[k], q / n),
          b = mix(low[j], low[k], (q + 1) / n);
        const c = mix(high[j], high[k], (q + 1) / n),
          d = mix(high[j], high[k], q / n);
        quad(out, 'glazing', a, b, c, d, blue[(j + q * 2 + (i % 8 === 6 ? 1 : 0)) % 6]);
      }
    }
  }
  const a = ring(269.9),
    b = ring(274);
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    quad(out, 'frame', a[i], a[j], b[j], b[i], gray);
    tri(out, 'roof', [0, 274, 0], b[i], b[j], roof);
  }
  const low = ring(29),
    hi = ring(269);
  for (const j of [1, 3, 5, 7]) {
    const k = (j + 1) % 8,
      n = [0, 7, 13, 17][detail];
    const no = normalFor(low[j], low[k], hi[k]);
    for (let i = 1; i <= n; i++) {
      const p = mix(low[j], low[k], i / (n + 1)),
        q = mix(hi[j], hi[k], i / (n + 1));
      beam(
        out,
        'frame',
        p.map((v, k) => v + no[k] * 0.14),
        q.map((v, k) => v + no[k] * 0.14),
        0.17,
        0.16,
        steel,
      );
    }
  }
}

function diamonds(out, detail) {
  const sections = [26, 73, 119, 166, 213, 267];
  for (let i = 0; i < sections.length - 1; i++) {
    const lower = major(sections[i]),
      upper = major(sections[i + 1]);
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      const n = normalFor(lower[j], lower[k], upper[k]);
      const p = (v, offset) => v.map((value, index) => value + n[index] * offset);
      const a = p(lower[j], 0.88),
        b = p(lower[k], 0.88),
        c = p(upper[k], 0.88),
        d = p(upper[j], 0.88);
      const w = i === 0 ? 2.64 : 2.05;
      if (j % 2 === 0 || i % 2 === 0) beam(out, 'concrete', a, c, w, 1.8, marble);
      if (j % 2 === 0 || i % 2 === 1) beam(out, 'concrete', b, d, w, 1.8, white);
      if (detail >= 1) {
        const sub = [0, 1, 3, 5][detail];
        for (let q = 1; q <= sub; q++) {
          const s = q / (sub + 1.8);
          const t = s * 0.52;
          if (j % 2 === 0) beam(out, 'frame', mix(a, b, t), mix(b, c, s), 0.34, 0.28, steel);
          else beam(out, 'frame', mix(a, d, s), mix(d, c, t), 0.34, 0.28, steel);
        }
        if (i % 2 === 1) beam(out, 'frame', a, b, 0.32, 0.41, steel);
      }
    }
  }
}

function baseStructure(out, detail) {
  box(out, 'concrete', [-36.3, -0.43, -34.7], [37.5, 0.48, 37.4], gray);
  const base = major(0.48),
    higher = major(26);
  const shorts = [
    [-3, 0.48, 11],
    [13, 0.48, 2],
    [2, 0.48, -13],
    [-15, 0.48, -2],
  ];
  for (let i = 0; i < shorts.length; i++) {
    const k = (i + 1) % shorts.length;
    const a = shorts[i],
      b = shorts[k],
      c = higher[k],
      d = higher[i];
    const end = mix(d, c, 0.49),
      origin = mix(a, b, 0.41);
    quad(out, 'glazing', a, b, c, d, blue[(i + 2) % 6]);
    const lowA = mix(base[i], a, 0.57),
      lowB = mix(base[k], b, 0.57);
    beam(out, 'concrete', lowA, d, 2.55, 2.51, marble);
    beam(out, 'concrete', lowB, end, 2.68, 2.61, marble);
    if (detail) beam(out, 'frame', origin, end, 0.69, 0.57, steel);
  }
  box(out, 'concrete', [-12.8, 0.49, -10.7], [13.2, 26.18, 11.4], marble);
  box(out, 'glazing', [-11.8, 0.73, 11.25], [13, 7.5, 11.64], dark);
  box(out, 'glazing', [-10.7, 0.75, -11.4], [11.6, 7.3, -10.65], dark);
  box(out, 'frame', [-11.1, 7.34, 11.55], [14.6, 8.05, 24.37], steel);
  box(out, 'frame', [-7, 6.92, -25], [15, 7.58, -11.3], steel);
  box(out, 'concrete', [-32.25, 0.43, -21.9], [-21.07, 12.43, 19.77], marble);
  box(out, 'glazing', [-32.45, 2.88, -19.4], [-32.12, 9.84, 15.2], blue[4]);
  if (detail)
    for (let i = 0; i < 7; i++) {
      const x = -10 + (22 * i) / 6;
      beam(out, 'frame', [x, 0.5, 11.66], [x, 7.2, 11.66], 0.14, 0.16, white);
    }
}
function tower(out, detail) {
  baseStructure(out, detail);
  body(out, detail);
  diamonds(out, detail);
}
export const buildSkyline = (out) => tower(out, 0);
export const buildDistrict = (out) => tower(out, 1);
export const buildStreet = (out) => tower(out, 2);
export const buildCloseup = (out) => tower(out, 3);
