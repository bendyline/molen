/** Frank Furness's Fisher library, with its irregular masonry and two reading room roofs. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', metallic: 0, roughness: 0.91 },
  stone: { slot: 'trim', graph: 'stone_sandstone', metallic: 0, roughness: 0.88 },
  tile: { slot: 'roof', graph: 'tile_ceramic', metallic: 0, roughness: 0.87 },
  copper: { slot: 'trim', graph: 'metal_copper', metallic: 0.36, roughness: 0.68 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.15, roughness: 0.44 },
};
const brick = ['8d5248', '995b4f', 'a46353', '925348', 'a06454'].map(rgb);
const stone = ['ad775e', 'a26554', 'b47e66', '9b6152'].map(rgb);
const clay = ['785547', '865d50', '704e45', '80564a', '8d6050'].map(rgb);
const copper = rgb('5e7569');
const glass = rgb('444f50');
const mullion = rgb('786559');
const step = rgb('90685a');

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function triangle(out, slot, points, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    tint,
  );
}

function arch(out, at, radius, spring, height, level, portal = false) {
  const n = [4, 7, 11, 19][level];
  const thickness = portal ? 0.53 : 0.26;
  const ring = (i, inset) => {
    const angle = (Math.PI * i) / n;
    return [(radius + inset) * Math.cos(angle), spring + (height + inset) * Math.sin(angle)];
  };
  const p = (a, b, depth = 0) => at(a, b, depth);
  face(out, 'glass', [p(-radius, 0), p(radius, 0), p(radius, spring), p(-radius, spring)], glass);
  for (let i = 0; i < n; i++) {
    const a = ring(i, 0);
    const b = ring(i + 1, 0);
    triangle(out, 'glass', [p(0, spring), p(...a), p(...b)], glass);
    if (level === 0) continue;
    const c = ring(i, thickness);
    const d = ring(i + 1, thickness);
    face(
      out,
      'stone',
      [p(...a, 0.106), p(...c, 0.106), p(...d, 0.106), p(...b, 0.106)],
      stone[i % stone.length],
    );
  }
  if (level === 0) return;
  for (const side of [-1, 1]) {
    const a = side * radius - thickness;
    const b = side * radius + thickness;
    const lo = side > 0 ? a + thickness : a;
    const hi = side > 0 ? b : b - thickness;
    face(
      out,
      'stone',
      [p(lo, 0, 0.1), p(hi, 0, 0.1), p(hi, spring, 0.1), p(lo, spring, 0.1)],
      stone[1],
    );
  }
  if (level <= 1) return;
  const divisions = portal ? [-0.45, 0, 0.45] : [0];
  for (const ratio of divisions)
    beam(
      out,
      'copper',
      p(ratio * radius, 0.03, 0.145),
      p(ratio * radius, spring + height * 0.8, 0.145),
      0.1,
      0.13,
      mullion,
    );
  for (const y of portal ? [spring * 0.83, spring + height * 0.14] : [spring * 0.6])
    beam(out, 'copper', p(-radius, y, 0.14), p(radius, y, 0.14), 0.095, 0.105, mullion);
}

function frontArch(out, x, y, z, radius, spring, height, level, portal = false) {
  arch(out, (u, v, d) => [x + u, y + v, z + d], radius, spring, height, level, portal);
}

function gable(out, x0, x1, z0, z1, y, high, level, acrossX) {
  const span = acrossX ? x1 - x0 : z1 - z0;
  const p = (u, y, v) => (acrossX ? [x0 + u, y, v] : [v, y, z1 - u]);
  const v0 = acrossX ? z0 : x0;
  const v1 = acrossX ? z1 : x1;
  for (const [v, flip] of [
    [v0, true],
    [v1, false],
  ]) {
    const points = [p(0, y, v), p(span, y, v), p(span / 2, high, v)];
    if (flip) points.reverse();
    triangle(out, 'brick', points, brick[1]);
    if (level > 0)
      for (const u of [0, span])
        beam(out, 'stone', p(u, y, v), p(span / 2, high, v), 0.29, 0.32, stone[2]);
  }
  for (const [end, half] of [
    [0, -1],
    [span, 1],
  ]) {
    const n = [1, 4, 8, 12][level];
    for (let row = 0; row < n; row++) {
      const u = end + ((span / 2 - end) * row) / n;
      const u1 = end + ((span / 2 - end) * (row + 1)) / n;
      const a = y + ((high - y) * row) / n + 0.07;
      const b = y + ((high - y) * (row + 1)) / n + 0.07;
      const points = [p(u, a, v0), p(u1, b, v0), p(u1, b, v1), p(u, a, v1)];
      if (half < 0) points.reverse();
      face(out, 'tile', points, clay[(row + (half > 0 ? 1 : 0)) % clay.length]);
    }
  }
  beam(out, 'copper', p(span / 2, high + 0.1, v0), p(span / 2, high + 0.1, v1), 0.18, 0.22, copper);
}

function apse(out, level) {
  const center = [-18.9, -1.42];
  const r = 10.8;
  const count = [10, 16, 24, 32][level];
  const cylinder = (slot, sections, tint, cap = true) =>
    loft(
      out,
      slot,
      sections.map(([y, radius]) => radialRing(y, radius, radius, count, center)),
      tint,
      { cap },
    );
  cylinder(
    'stone',
    [
      [0, r + 0.24],
      [2.72, r + 0.24],
      [3.02, r],
    ],
    stone[3],
  );
  cylinder(
    'brick',
    [
      [2.96, r],
      [17.74, r],
    ],
    brick[1],
  );
  cylinder(
    'stone',
    [
      [16.37, r + 0.14],
      [16.68, r + 0.28],
      [17.1, r + 0.28],
      [17.68, r + 0.46],
    ],
    stone[1],
  );
  cylinder(
    'tile',
    [
      [17.65, r + 0.49],
      [18.58, r + 0.48],
      [25.2, 0.55],
      [25.89, 0.3],
    ],
    clay[2],
  );
  cylinder(
    'copper',
    [
      [25.35, 0.6],
      [25.93, 0.35],
      [26.81, 0.1],
    ],
    copper,
  );
  if (level === 0) return;
  for (let i = 0; i < 7; i++) {
    const a = ((108 + i * 24) * Math.PI) / 180;
    const c = Math.cos(a),
      s = Math.sin(a);
    const frame = (u, v, d) => [
      center[0] + c * (r + 0.025 + d) + s * u,
      7.3 + v,
      center[1] + s * (r + 0.025 + d) - c * u,
    ];
    arch(out, frame, 1.1, 5.68, 1.29, level);
    if (level > 1) {
      const b = a + Math.PI / 15;
      const x = center[0] + Math.cos(b) * r,
        z = center[1] + Math.sin(b) * r;
      beam(out, 'stone', [x, 3.15, z], [x, 16.59, z], 0.34, 0.39, stone[1]);
    }
  }
}

function tower(out, level) {
  const x = -9.89;
  const z = 11.15;
  const t = 5.07;
  box(out, 'stone', [x - t - 0.25, 0, z - t - 0.22], [x + t + 0.24, 2.3, z + t + 0.26], stone[3]);
  box(out, 'brick', [x - t, 2.1, z - t], [x + t, 30.88, z + t], brick[0]);
  box(
    out,
    'stone',
    [x - t - 0.32, 24.57, z - t - 0.32],
    [x + t + 0.32, 24.96, z + t + 0.32],
    stone[0],
  );
  box(
    out,
    'stone',
    [x - t - 0.44, 27.37, z - t - 0.44],
    [x + t + 0.44, 27.96, z + t + 0.44],
    stone[1],
  );
  box(
    out,
    'brick',
    [x - t - 0.59, 29.09, z - t - 0.59],
    [x + t + 0.59, 31.01, z + t + 0.59],
    brick[1],
  );
  for (const side of [-1, 1]) {
    for (const shift of [-4.82, 0, 4.82]) {
      const xt = x + shift;
      const zt = z + side * 5.17;
      box(out, 'brick', [xt - 0.66, 30.7, zt - 0.62], [xt + 0.66, 32.37, zt + 0.62], brick[2]);
      loft(
        out,
        'stone',
        [
          [32.31, 0.7],
          [32.57, 0.61],
          [33.05, 0.1],
        ].map(([y, radius]) => radialRing(y, radius, radius, 4, [xt, zt], Math.PI / 4)),
        stone[1],
      );
    }
  }
  if (level === 0) return;
  frontArch(out, x, 12.78, z + t + 0.055, 2.22, 6.0, 2.45, level, true);
  frontArch(out, x, 4.25, z + t + 0.055, 1.28, 2.48, 1.18, level);
  for (let i = 0; i < 5; i++) {
    const u = x + (i - 2) * 1.77;
    frontArch(out, u, 25.04, z + t + 0.055, 0.63, 1.12, 0.64, level);
    if (level > 1)
      box(out, 'brick', [u - 0.4, 29.0, z + t - 0.05], [u + 0.4, 31.91, z + t + 0.72], brick[i]);
  }
  if (level < 2) return;
  const pt = (a, b) => [x + Math.cos(a) * 1.06, 20.42 + Math.sin(a) * 1.06, z + t + b];
  for (let i = 0; i < 14; i++)
    beam(
      out,
      'stone',
      pt((i * Math.PI) / 7, 0.25),
      pt(((i + 1) * Math.PI) / 7, 0.25),
      0.13,
      0.15,
      stone[0],
    );
}

function porch(out, level) {
  box(out, 'stone', [-4.7, 0, 11.57], [6.87, 8.53, 16.69], stone[1]);
  box(out, 'stone', [-4.98, 8.32, 11.33], [7.07, 9.12, 16.97], stone[0]);
  box(out, 'stone', [-4.77, 9.02, 11.61], [6.92, 10.31, 16.74], stone[1]);
  const count = level > 0 ? 10 : 4;
  for (let i = 0; i < count; i++)
    box(
      out,
      'stone',
      [-4.11, (i * 1.92) / count, 16.6],
      [6.23, ((i + 1) * 1.92) / count, 22.5 - (i * 5.74) / count],
      step,
    );
  frontArch(out, 1.08, 1.94, 16.72, 3.7, 2.68, 2.66, level, true);
  for (const x of [-4.32, 6.46])
    box(out, 'stone', [x - 0.37, 0.0, 16.7], [x + 0.37, 2.65, 21.61], stone[3]);
}

function build(out, level) {
  apse(out, level);
  box(out, 'stone', [-22.05, 0, -12.19], [20.82, 2.91, 12.09], stone[3]);
  box(out, 'brick', [-21.83, 2.78, -12.0], [20.63, 18.78, 11.94], brick[1]);
  box(out, 'stone', [-22.02, 17.97, -12.23], [20.81, 18.82, 12.15], stone[1]);
  gable(out, -21.9, 20.69, -12.34, 12.22, 18.78, 27.72, level, false);
  box(out, 'brick', [1.98, 2.75, 6.0], [15.56, 19.64, 12.51], brick[2]);
  gable(out, 1.58, 15.99, 2.2, 12.68, 19.52, 27.53, level, true);
  box(out, 'stone', [19.26, 0, -11.65], [34.37, 2.18, 9.16], stone[3]);
  box(out, 'brick', [18.95, 2.03, -11.47], [34.12, 13.62, 8.98], brick[0]);
  gable(out, 18.71, 34.31, -11.69, 9.18, 13.65, 17.9, level, false);
  tower(out, level);
  porch(out, level);
  if (level === 0) return;
  for (const x of [-18.04, -14.14, -2.53, 4.72, 9.29, 13.64, 18.04]) {
    const z = x > 3 && x < 15 ? 12.55 : 11.96;
    frontArch(out, x, 11.44, z + 0.06, 1.41, 3.42, 1.33, level);
    if (x >= 8 || x < -15) frontArch(out, x, 4.14, z + 0.063, 1.28, 3.4, 0.94, level);
  }
  for (let i = 0; i < 7; i++) {
    const x = -14.39 + i * 6.02;
    const p = (u, v, d) => [x - u, 5.08 + v, -12.07 - d];
    arch(out, p, 1.43, 7.25, 1.53, level);
  }
  for (const x of [23.0, 27.65, 31.83]) frontArch(out, x, 4.05, 9.06, 1.13, 5.64, 0.63, level);
  if (level < 2) return;
  for (const y of [3.08, 9.76, 16.83])
    box(out, 'stone', [-21.96, y, 11.93], [20.77, y + 0.24, 12.17], stone[2]);
  for (const x of [-18.8, -1.1, 15.68]) {
    box(out, 'brick', [x - 0.38, 3.1, 11.93], [x + 0.38, 18.18, 12.44], brick[3]);
    loft(
      out,
      'copper',
      [
        [18.0, 0.46],
        [18.65, 0.63],
        [19.48, 0.08],
      ].map(([y, r]) => radialRing(y, r, r, 6, [x, 12.14])),
      copper,
    );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
