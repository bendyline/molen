/** Saloma Link's layered steel leaves and the two public landings. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  deck: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  frame: { slot: 'trim', graph: 'metal_painted', metallic: 0.38, roughness: 0.43 },
  panel: {
    slot: 'wall',
    localRef: 'palette:#a4c4c4',
    baseColorFactor: [0.91, 0.97, 0.98, 1],
    doubleSided: true,
    roughness: 0.48,
    metallic: 0.35,
  },
  facet: {
    slot: 'window',
    localRef: 'palette:#86aeb7',
    baseColorFactor: [0.85, 0.98, 0.99, 0.58],
    alphaMode: 'BLEND',
    doubleSided: true,
    roughness: 0.32,
    metallic: 0.18,
  },
};
const steel = rgb('b1c2bc'),
  aluminum = rgb('c6cdc8'),
  dark = rgb('576a67'),
  glass = rgb('8eaeac');
const floor = rgb('9da6a1'),
  pale = rgb('cfcec4'),
  foundation = rgb('9e9c90'),
  rail = rgb('bac6c3');
export const baseElevation = 42.7;
export const raisedSouthWalk = [
  [34.5, 0.16, 0],
  [36.9, 0.16, 0],
  [59.008, -2.82, -62.318],
  [98.664, -5.63, -56.793],
  [123.238, -9.92, -44.827],
];
export const upperNorthWalk = [
  [-68.72, -0.08, 0],
  [-60.6, -0.05, 0],
  [-34.5, -0.03, 0],
];
export const spanHeight = (x) =>
  -0.03 + (0.19 * (x + 34.5)) / 69 + 0.18 * Math.cos((Math.PI * x) / 69);
function tri(out, key, a, b, c, color) {
  out.addTriangle(
    key,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}
function quad(out, key, a, b, c, d, color) {
  tri(out, key, a, b, c, color);
  tri(out, key, a, c, d, color);
}
function mix(a, b, t) {
  return a.map((v, k) => v + (b[k] - v) * t);
}
function points(a, b, n) {
  return Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
}
function leaf(k, u, theta) {
  const t = (k + u) / 8,
    x = -34.5 + 69 * t;
  const arch = Math.max(0, Math.sin(theta));
  const width = 2.0 + 1.15 * Math.sin(Math.PI * t) + 0.55 * t + 0.32 * u;
  const height = 5.02 + 1.75 * t + 0.55 * u + 0.36 * Math.cos(2 * Math.PI * t);
  const sweep = (0.7 + 0.9 * t + 0.8 * u) * Math.pow(arch, 1.6);
  return [x - sweep, spanHeight(x) - 0.46 + height * Math.pow(arch, 0.78), width * Math.cos(theta)];
}
function shell(out, detail) {
  const rows = [2, 3, 7, 9][detail],
    columns = [6, 9, 14, 17][detail];
  const a = (j) => 0.07 + ((Math.PI - 0.14) * j) / columns;
  for (let k = 0; k < 8; k++) {
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < columns; j++) {
        const ap = a(j),
          aq = a(j + 1),
          d = (j % 2 === 0 ? 0.22 : -0.22) / rows;
        const u = i / rows,
          v = (i + 1) / rows;
        const p = leaf(k, u, ap),
          q = leaf(k, Math.max(0, u + d), aq),
          r = leaf(k, Math.min(1, v + d), aq),
          s = leaf(k, v, ap);
        const transparent = (i + 2 * j + k) % 5 < 2;
        const skip = detail > 0 && (i + 4 * j + k * 3) % 13 === 0;
        const split = mix(mix(p, q, 0.5), mix(r, s, 0.5), 0.5);
        if (!skip) {
          const material = transparent ? 'facet' : 'panel',
            color = transparent ? glass : (j + k) % 3 ? aluminum : steel;
          if (detail < 2) quad(out, material, p, q, r, s, color);
          else {
            tri(out, material, p, q, split, color);
            tri(out, material, q, r, split, color);
            tri(out, material, r, s, split, color);
            tri(out, material, s, p, split, color);
          }
        }
        if (detail >= 2 && (i + j) % 4 === 0) beam(out, 'frame', p, r, 0.047, 0.064, steel);
      }
    for (let j = 0; j < columns; j++) {
      if (detail === 0 && j % 2 !== 0) continue;
      const u = 1;
      beam(
        out,
        'frame',
        leaf(k, u, a(j)),
        leaf(k, u, a(Math.min(columns, j + (detail === 0 ? 2 : 1)))),
        0.15,
        0.17,
        aluminum,
      );
    }
  }
  const n = [5, 8, 12, 14][detail];
  for (let j = 0; j < n; j++) {
    const start = 0.07 + ((Math.PI - 0.14) * j) / n,
      end = 0.07 + ((Math.PI - 0.14) * (j + 1)) / n;
    beam(out, 'frame', leaf(0, 0, start), leaf(0, 0, end), 0.19, 0.21, rail);
  }
}
function track(out, path, width, detail) {
  const corners = path.map((point, i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)];
    const dx = b[0] - a[0],
      dz = b[2] - a[2],
      radius = Math.hypot(dx, dz);
    return [1, -1].map((side) => [
      point[0] - (((side * dz) / radius) * width) / 2,
      point[1],
      point[2] + (((side * dx) / radius) * width) / 2,
    ]);
  });
  const above = (p, y) => [p[0], p[1] + y, p[2]];
  for (let i = 1; i < path.length; i++) {
    const [[a, b], [c, d]] = [corners[i - 1], corners[i]];
    quad(out, 'deck', a, c, d, b, floor);
    quad(
      out,
      'deck',
      above(a, -0.57),
      above(b, -0.57),
      above(d, -0.57),
      above(c, -0.57),
      foundation,
    );
    quad(out, 'deck', a, above(a, -0.57), above(c, -0.57), c, pale);
    quad(out, 'deck', d, above(d, -0.57), above(b, -0.57), b, pale);
    if (!detail) continue;
    for (const [p, q] of [
      [a, c],
      [b, d],
    ]) {
      beam(out, 'frame', above(p, 1.09), above(q, 1.09), 0.077, 0.07, rail);
      const n = Math.max(
        1,
        Math.ceil(Math.hypot(q[0] - p[0], q[2] - p[2]) / [8, 5.0, 2.8, 2.2][detail]),
      );
      for (const r of points(p, q, n).slice(0, -1))
        beam(out, 'frame', r, above(r, 1.09), 0.052, 0.064, rail);
      if (detail >= 2)
        quad(out, 'facet', above(p, 0.18), above(q, 0.18), above(q, 0.98), above(p, 0.98), glass);
    }
  }
}
function feet(out, detail) {
  for (const [x, y, ground] of [
    [-35.45, -0.03, -13.7],
    [35.55, 0.16, -12.6],
  ]) {
    for (const z of [-1.34, 1.34]) {
      tube(out, 'deck', [x, ground, z], [x, y - 0.28, z], 0.7, pale, detail === 0 ? 5 : 8);
      box(out, 'frame', [x - 0.39, y - 0.58, z - 0.39], [x + 0.39, y - 0.3, z + 0.39], dark);
    }
    box(out, 'deck', [x - 0.85, y - 1.43, -2.05], [x + 0.85, y - 0.66, 2.05], pale);
  }
  for (const [x, y, z, ground] of [
    [-51.2, -0.05, 0, -13.5],
    [-61.15, -0.075, 0, -12.4],
    [43.0, -0.72, -17.1, -10.9],
    [49.7, -1.86, -37.3, -10.0],
    [55.5, -2.51, -54.2, -9.0],
    [70.4, -3.64, -60.7, -11.9],
    [84.7, -4.6, -58.7, -13.5],
    [101.9, -6.2, -55.25, -13.55],
  ])
    tube(out, 'deck', [x, ground, z], [x, y - 0.43, z], 0.69, pale, detail === 0 ? 5 : 8);
}
function kampongLanding(out, detail) {
  box(out, 'deck', [-72.85, -0.65, -7.8], [-63.6, -0.08, 7.36], pale);
  for (const z of [-5.9, 5.9])
    box(out, 'deck', [-70.8, -12.4, z - 0.48], [-69.65, -0.58, z + 0.48], pale);
  box(out, 'deck', [-72.25, -10.85, -8.15], [-68.22, 2.15, -4.15], pale);
  box(out, 'deck', [-72.68, 2.15, -8.58], [-67.8, 2.47, -3.72], pale);
  if (detail > 0) {
    for (const x of [-71.72, -68.62])
      quad(
        out,
        'facet',
        [x, -10.1, -4.13],
        [x + 0.37, -10.1, -4.13],
        [x + 0.37, 1.18, -4.13],
        [x, 1.18, -4.13],
        glass,
      );
    for (const y of [-7.06, -3.66, -0.08]) {
      box(out, 'deck', [-73.06, y - 0.42, -3.98], [-70.7, y, 4.9], pale);
      if (detail > 1)
        beam(out, 'frame', [-73.06, y + 1, 4.9], [-70.7, y + 1, 4.9], 0.08, 0.08, rail);
    }
  }
  const flights = [
    [-72.1, -8.9, 4.0, 2.35, -10.33, -6.9],
    [-67.6, 4.0, -8.9, 2.4, -6.9, -3.49],
    [-72.0, -8.9, 4.0, 2.4, -3.49, -0.08],
  ];
  for (const [x, z1, z2, width, bottom, top] of flights) {
    const count = detail === 0 ? 1 : detail === 1 ? 5 : 21;
    const y = (i) => bottom + ((top - bottom) * (i + 1)) / count;
    const z = (i) => z1 + ((z2 - z1) * i) / count;
    for (let i = 0; i < count; i++)
      box(
        out,
        'deck',
        [x - width / 2, y(i) - 0.38, Math.min(z(i), z(i + 1))],
        [x + width / 2, y(i), Math.max(z(i), z(i + 1))],
        pale,
      );
    if (detail > 1)
      for (const h of [-1, 1])
        beam(
          out,
          'frame',
          [x + (h * width) / 2, bottom + 1.13, z1],
          [x + (h * width) / 2, top + 1.13, z2],
          0.059,
          0.071,
          rail,
        );
  }
}
function build(out, detail) {
  const n = [3, 10, 18, 25][detail];
  const main = Array.from({ length: n + 1 }, (_, i) => {
    const x = -34.5 + (69 * i) / n;
    return [x, spanHeight(x), 0];
  });
  track(out, main, 4, detail);
  track(out, upperNorthWalk, 4, detail);
  track(out, raisedSouthWalk, 4, detail);
  feet(out, detail);
  kampongLanding(out, detail);
  shell(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
