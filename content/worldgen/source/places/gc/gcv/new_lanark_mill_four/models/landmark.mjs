import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.94 },
  coping: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.87 },
  damp: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.91 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.79, metallic: 0.29 },
  bucket: { slot: 'trim', graph: 'metal_painted', roughness: 0.64, metallic: 0.33 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.64, metallic: 0.32 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
};

const stone = rgb('928675');
const sandstone = rgb('afa38c');
const damp = rgb('706d60');
const iron = rgb('4c4e47');
const rim = rgb('626256');
const bucket = rgb('484a43');
const runoff = rgb('55594c');
const rail = rgb('b0b0a2');
const wood = rgb('7d705c');
const { u, v } = site.frame;
const p = (x, y, z) => [u[0] * x + v[0] * z, y, u[1] * x + v[1] * z];
const plan = (x, z) => [u[0] * x + v[0] * z, u[1] * x + v[1] * z];
const dy = 0.42;
const radius = 2.52;

function box(out, slot, xl, xr, lo, hi, zn, zs, tint) {
  const wall = wallFace(plan(xl, zs), plan(xr, zs));
  fbox(out, slot, wall, 0, wall.length, lo, hi, zn - zs, 0, tint, { bottom: true });
}

function wall(out, a, b, lo, hi, depth, level, wet = false) {
  const f = wallFace(plan(...a), plan(...b));
  const slot = wet ? 'damp' : 'rubble';
  const tint = wet ? damp : stone;
  fbox(out, slot, f, 0, f.length, lo, hi, -depth, 0, tint);
  if (level === 0 && !wet) return;
  fbox(
    out,
    'coping',
    f,
    -0.035,
    f.length + 0.035,
    hi - 0.032,
    hi + 0.11,
    -depth - 0.035,
    0.048,
    sandstone,
  );
  if (level < 2) return;
  const count = Math.ceil(f.length / (level === 2 ? 1.4 : 0.94));
  const spacing = f.length / count;
  for (let i = 0; i < count; i++) {
    fbox(
      out,
      slot,
      f,
      i * spacing + 0.018,
      (i + 1) * spacing - 0.038,
      hi - 0.28,
      hi - 0.033,
      -0.12,
      0.017,
      i % 2 === 0 ? tint : sandstone,
    );
  }
}

function lawnBorders(out, level) {
  for (const { outline } of site.grass) {
    for (const [i, a] of outline.entries()) {
      const b = outline[(i + 1) % outline.length];
      const mid = (a[1] + b[1]) * 0.5;
      const grade = 0.53 - 0.138 * mid;
      wall(out, a, b, grade - 0.52, grade + 0.05, 0.31, level);
    }
  }
  // Surviving wall traces at the south side and ends of the mapped footprint.
  for (const [a, b] of [
    [
      [-21.83, 3.58],
      [-3.32, 3.58],
    ],
    [
      [3.26, 3.58],
      [23.93, 3.59],
    ],
    [
      [-21.83, -8.96],
      [-21.83, 3.58],
    ],
    [
      [23.93, 3.59],
      [23.93, -8.96],
    ],
  ]) {
    const mid = (a[1] + b[1]) * 0.5;
    const height = 0.29 + Math.max(0, 3.58 - mid) * 0.11;
    wall(out, a, b, height - 0.71, height, 0.48, level);
  }
}

function polar(x, r, angle) {
  return p(x, dy + Math.cos(angle) * r, Math.sin(angle) * r);
}

function wheel(out, level) {
  const segments = [20, 28, 42, 56][level];
  const slats = [14, 28, 36, 42][level];
  const azimuth = (i) => (i * Math.PI * 2) / segments;
  for (const sign of [-1, 1]) {
    const x = sign * 2.07;
    const inner = x - sign * 0.106;
    for (let i = 0; i < segments; i++) {
      const a = azimuth(i);
      const b = azimuth(i + 1);
      const front = [
        polar(x, radius - 0.265, a),
        polar(x, radius, a),
        polar(x, radius, b),
        polar(x, radius - 0.265, b),
      ];
      quad4(out, 'iron', ...(sign > 0 ? front : front.toReversed()), i % 7 === 0 ? rim : iron);
      const crown = [
        polar(inner, radius, a),
        polar(inner, radius, b),
        polar(x, radius, b),
        polar(x, radius, a),
      ];
      quad4(out, 'iron', ...(sign > 0 ? crown : crown.toReversed()), rim);
      if (level < 2) continue;
      const rear = [
        polar(inner, radius - 0.265, a),
        polar(inner, radius - 0.265, b),
        polar(inner, radius, b),
        polar(inner, radius, a),
      ];
      quad4(out, 'iron', ...(sign > 0 ? rear : rear.toReversed()), iron);
    }
    for (let i = 0; i < 8; i++) {
      const bearing = i * Math.PI * 0.25;
      beam(
        out,
        'iron',
        polar(x - sign * 0.06, 0.27, bearing),
        polar(x - sign * 0.06, radius - 0.11, bearing),
        level === 0 ? 0.145 : 0.111,
        0.118,
        i % 3 === 0 ? rim : iron,
      );
    }
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * i) / 8;
      const b = (Math.PI * (i + 1)) / 8;
      const hub = [
        p(x + sign * 0.19, dy, 0),
        polar(x + sign * 0.19, 0.385, a),
        polar(x + sign * 0.19, 0.385, b),
      ];
      tri(out, 'iron', ...(sign > 0 ? hub : hub.toReversed()), rim);
      if (level < 2 || i % 2 === 0) continue;
      beam(
        out,
        'iron',
        polar(x + sign * 0.19, 0.3, a),
        polar(x + sign * 0.215, 0.3, a),
        0.035,
        0.036,
        runoff,
      );
    }
  }
  for (let i = 0; i < slats; i++) {
    const a = (i * Math.PI * 2) / slats;
    const b = ((i + 0.73) * Math.PI * 2) / slats;
    const corners = [
      polar(-2.039, radius - 0.04, a),
      polar(-2.039, radius - 0.245, b),
      polar(2.039, radius - 0.245, b),
      polar(2.039, radius - 0.04, a),
    ];
    quad4(out, 'bucket', ...corners, i % 5 === 0 ? runoff : bucket);
    quad4(out, 'bucket', ...corners.toReversed(), bucket);
    if (level >= 2) beam(out, 'bucket', corners[0], corners[3], 0.032, 0.034, runoff);
  }
  beam(out, 'iron', p(-2.64, dy, 0), p(2.64, dy, 0), 0.274, 0.274, iron);
}

function railing(out, start, end, bottom, top, level, gate = false) {
  beam(out, 'rail', p(start[0], top, start[1]), p(end[0], top, end[1]), 0.077, 0.056, rail);
  const infill = level === 0 ? 4.3 : level === 1 ? 0.44 : level === 2 ? 0.22 : 0.137;
  const count = Math.ceil(Math.hypot(end[0] - start[0], end[1] - start[1]) / infill);
  if (level > 0) {
    const mid = gate ? (bottom + top) * 0.5 : bottom + 0.1;
    beam(out, 'rail', p(start[0], mid, start[1]), p(end[0], mid, end[1]), 0.049, 0.041, rail);
  }
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const x = start[0] + (end[0] - start[0]) * t;
    const z = start[1] + (end[1] - start[1]) * t;
    const thickness = i === 0 || i === count ? 0.082 : level === 0 ? 0.053 : 0.032;
    beam(out, 'rail', p(x, bottom, z), p(x, top, z), thickness, thickness, rail);
  }
}

function chamber(out, level) {
  box(out, 'damp', -3.04, 3.02, -2.58, -2.37, -4.94, 3.29, damp);
  wall(out, [-3.055, 3.28], [-2.925, -4.88], -2.54, 0.88, 0.53, level, true);
  wall(out, [2.975, -4.78], [2.92, 3.29], -2.54, 0.88, 0.53, level, true);
  for (const sign of [-1, 1]) {
    const x = sign * 2.56;
    box(out, 'damp', x - 0.29, x + 0.29, -2.36, 0.28, -0.76, 0.76, damp);
    box(out, 'coping', x - 0.24, x + 0.24, 0.27, 0.59, -0.44, 0.44, sandstone);
    railing(out, [sign * 2.91, -4.65], [sign * 2.91, 3.19], 0.96, 1.99, level);
    box(out, 'rubble', x - 0.43, x + 0.43, -0.34, 1.68, 3.05, 3.7, stone);
    box(out, 'coping', x - 0.49, x + 0.49, 1.66, 1.83, 2.985, 3.77, sandstone);
  }
  railing(out, [-2.14, 3.43], [2.14, 3.43], 0.12, 1.68, level, true);
  for (const [a, b] of [
    [-3.38, -1.16],
    [1.17, 3.35],
  ]) {
    box(out, 'damp', a, b, -2.37, 1.25, -5.03, -4.36, damp);
    box(out, 'coping', a, b, 1.25, 1.39, -5.08, -4.31, sandstone);
  }
  box(out, 'rubble', -1.16, 1.17, 0.79, 1.25, -5.03, -4.36, stone);
  box(out, 'timber', -1.1, 1.1, 1.16, 1.25, -4.53, -2.47, wood);
  for (const x of [-1.1, 0.98]) box(out, 'timber', x, x + 0.12, 1.23, 1.48, -4.53, -2.48, wood);
}

function build(out, level) {
  lawnBorders(out, level);
  chamber(out, level);
  wheel(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
