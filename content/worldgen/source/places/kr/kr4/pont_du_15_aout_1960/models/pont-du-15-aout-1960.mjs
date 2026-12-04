import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  deck: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
  strand: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
};
const white = rgb('e2ddd2');
const warm = rgb('c5c0b4');
const concrete = rgb('a9a69d');
const guardrail = rgb('adb5b0');
const asphalt = rgb('646866');
const line = rgb('d1c4a3');
const cable = rgb('b9b9ad');
const radius = 500;
const halfLength = 545 / 2;
const towerAt = radius * Math.asin(285 / (2 * radius));

function point(s, t, y) {
  const a = s / radius;
  return [Math.sin(a) * (radius + t), y, Math.cos(a) * (radius + t) - radius];
}
const roadHeight = (s) => 24.2 - 4.3 * Math.pow(s / halfLength, 2);

function strip(out, slot, steps, left, right, bottom, top, color) {
  let first;
  for (let i = 0; i <= steps; i++) {
    const s = -halfLength + (2 * halfLength * i) / steps;
    const y = roadHeight(s);
    const pair = [
      point(s, left, y + bottom),
      point(s, right, y + bottom),
      point(s, left, y + top),
      point(s, right, y + top),
    ];
    if (first) {
      const [a, b, c, d] = first,
        [a1, b1, c1, d1] = pair;
      quad4(out, slot, c, d, d1, c1, color);
      quad4(out, slot, b, a, a1, b1, color);
      quad4(out, slot, a, c, c1, a1, color);
      quad4(out, slot, d, b, b1, d1, color);
    }
    if (i === 0) quad4(out, slot, pair[0], pair[1], pair[3], pair[2], color);
    if (i === steps) quad4(out, slot, pair[1], pair[0], pair[2], pair[3], color);
    first = pair;
  }
}
function pylonRing(s, t, y, w, d) {
  return [
    point(s - w, t - d, y),
    point(s + w, t - d, y),
    point(s + w, t + d, y),
    point(s - w, t + d, y),
  ];
}
function loft(out, slot, profiles, body, edge) {
  const rings = profiles.map((p) => pylonRing(...p));
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i - 1],
      b = rings[i];
    for (let j = 0; j < a.length; j++) {
      const next = (j + 1) % a.length;
      quad4(out, slot, a[j], b[j], b[next], a[next], j % 2 ? body : edge);
    }
  }
  const top = rings.at(-1);
  quad4(out, slot, top[3], top[2], top[1], top[0], body);
}

function make(out, detail) {
  const steps = detail === 0 ? 15 : detail === 1 ? 25 : 49;
  strip(out, 'deck', steps, -10.98, 12.45, -2.31, -0.04, white);
  strip(out, 'road', steps, -9.49, 8.59, -0.061, 0.016, asphalt);
  strip(out, 'deck', steps, 8.55, 12.43, -0.037, 0.24, warm);
  if (detail > 0) {
    strip(out, 'trim', steps, -10.99, -10.7, 0.13, 0.91, guardrail);
    strip(out, 'trim', steps, 12.14, 12.42, 0.23, 1.02, guardrail);
    strip(out, 'deck', steps, -0.46, 0.46, 0.013, 0.32, warm);
  }
  const stayCount = detail === 0 ? 3 : detail === 1 ? 8 : 15;
  for (const side of [-1, 1]) {
    const s = side * towerAt;
    const level = roadHeight(s);
    loft(
      out,
      'footing',
      [
        [s, 0, 0, 7.36, 12.87],
        [s, 0, 3.23, 6.96, 12.2],
      ],
      concrete,
      warm,
    );
    for (const face of [-1, 1]) {
      loft(
        out,
        'deck',
        [
          [s, face * 9.88, 3.16, 4.25, 3.16],
          [s, face * 10.32, level + 4.42, 3.45, 2.29],
          [s - side * 2.5, face * 8.41, level + 20.69, 3.29, 1.91],
          [s - side * 6.98, face * 4.21, 88.16, 2.81, 1.48],
          [s - side * 8.95, face * 2.53, 122, 1.83, 0.98],
        ],
        white,
        concrete,
      );
      for (const way of [-1, 1]) {
        const reach = way === side ? halfLength - towerAt : towerAt - 4.8;
        for (let j = 0; j < stayCount; j++) {
          const u = j / Math.max(1, stayCount - 1);
          const begin = point(
            s - side * (3.6 + 5.16 * u),
            face * (7.32 - 4.87 * u),
            59.4 + 59.1 * u,
          );
          const end = s + way * (34 + (reach - 37.5) * u);
          const exit = point(end, face * 9.74, roadHeight(end) + 0.23);
          beam(
            out,
            'strand',
            begin,
            exit,
            detail === 0 ? 0.24 : 0.158,
            detail === 0 ? 0.24 : 0.158,
            cable,
          );
        }
      }
    }
    beam(out, 'deck', point(s, -9.3, level - 3.05), point(s, 9.3, level - 3.05), 5.4, 2.54, warm);
    beam(
      out,
      'deck',
      point(s - side * 6.5, -4.73, 85.33),
      point(s - side * 6.5, 4.73, 85.33),
      3.75,
      2.53,
      white,
    );
    const station = side * (halfLength - 4.23),
      h = roadHeight(station);
    loft(
      out,
      'footing',
      [
        [station, 0.72, 0, 6.6, 13.3],
        [station, 0.72, h - 1.82, 3.6, 12.89],
      ],
      concrete,
      warm,
    );
  }
  if (detail === 0) return;
  for (let i = 0; i < steps; i++) {
    const s = -halfLength + (halfLength * 2 * (i + 0.26)) / steps,
      t = s + 3.03;
    for (const lane of [-4.77, 4.74]) {
      const a = point(s, lane - 0.055, roadHeight(s) + 0.031),
        b = point(s, lane + 0.055, roadHeight(s) + 0.031);
      const c = point(t, lane + 0.055, roadHeight(t) + 0.031),
        d = point(t, lane - 0.055, roadHeight(t) + 0.031);
      quad4(out, 'trim', a, b, c, d, line);
    }
  }
  if (detail === 1) return;
  for (let i = 1; i < 13; i++) {
    const s = -halfLength + (i * 2 * halfLength) / 13;
    const p = point(s, 11.67, roadHeight(s));
    abox(
      out,
      'trim',
      [p[0] - 0.09, p[1] + 0.21, p[2] - 0.09],
      [p[0] + 0.09, p[1] + 5.17, p[2] + 0.09],
      guardrail,
    );
    beam(
      out,
      'trim',
      [p[0], p[1] + 5.11, p[2]],
      [p[0] - 0.22, p[1] + 5.17, p[2] - 0.88],
      0.15,
      0.15,
      guardrail,
    );
  }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
