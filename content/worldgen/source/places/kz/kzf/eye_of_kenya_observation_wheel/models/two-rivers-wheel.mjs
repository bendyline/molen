/**
 * Eye of Kenya, the 60 m observation wheel at Two Rivers, Nairobi. Two white rims with twenty
 * lattice spokes and four rings of ties, forty glazed cabins with green floors hung outside the rim,
 * and two towers of four leaning legs each, painted red, white and red.
 * Frame: the wheel turns in the X-Y plane, +Z faces the footpaths to the south-southwest, y = 0 is
 * the boarding ground.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { abox, fan, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
  leg: { slot: 'wall', graph: 'metal_painted', roughness: 0.6 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'cabin glass', roughness: 0.3, metallic: 0.1 },
};
const white = rgb('dcdad2'),
  gray = rgb('b9b6ad'),
  lace = rgb('a59d94'),
  red = rgb('b8402f'),
  redDark = rgb('93301f'),
  green = rgb('2f5147'),
  greenDark = rgb('24403a'),
  glass = rgb('5d6d6c'),
  glassLight = rgb('869594'),
  concrete = rgb('a5a39b'),
  deck = rgb('6f7173');

/** Hub height, outer rim, cabin pivots, half distance between the rims, legs. */
const HUB = 31.9,
  RIM = 25.2,
  PIVOT = 28.02,
  HALF = 1.2,
  FOOT = 20.5,
  DEEP = -3.6;
const RINGS = [5.3, 9.8, 14.8, 19.7];
const TAU = Math.PI * 2;
const at = (a, r, z) => [r * Math.cos(a), HUB + r * Math.sin(a), z];
const lerp = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);

/** Pipe without end caps between two points. */
function pipe(out, slot, a, b, r, color, n = 3, r2 = r) {
  const d = b.map((v, i) => v - a[i]);
  const len = Math.hypot(...d);
  const t = d.map((v) => v / len);
  const h = Math.abs(t[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0];
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const unit = (v) => v.map((c) => c / Math.hypot(...v));
  const u = unit(cross(h, t)),
    w = cross(t, u);
  const ring = (c, rad, i) => {
    const g = (i / n) * TAU + Math.PI / n;
    return c.map((v, k) => v + rad * (Math.cos(g) * u[k] + Math.sin(g) * w[k]));
  };
  for (let i = 0; i < n; i++) quad4(out, slot, ring(a, r, i), ring(a, r, i + 1), ring(b, r2, i + 1), ring(b, r2, i), color);
}

/** Box-section rim at depth z. */
function rim(out, z, n, wide, deep) {
  const p = (i, r, s) => at((i / n) * TAU, r, z + (s * wide) / 2);
  const inner = RIM - deep;
  for (let i = 0; i < n; i++) {
    quad4(out, 'frame', p(i, inner, 1), p(i, RIM, 1), p(i + 1, RIM, 1), p(i + 1, inner, 1), white);
    quad4(out, 'frame', p(i + 1, inner, -1), p(i + 1, RIM, -1), p(i, RIM, -1), p(i, inner, -1), white);
    quad4(out, 'frame', p(i, RIM, 1), p(i, RIM, -1), p(i + 1, RIM, -1), p(i + 1, RIM, 1), gray);
    quad4(out, 'frame', p(i + 1, inner, 1), p(i + 1, inner, -1), p(i, inner, -1), p(i, inner, 1), gray);
  }
}

function wheel(out, tier) {
  if (tier === 0) {
    rim(out, 0, 36, 2 * HALF, 0.5);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU;
      const [p, q] = [at(a, 1.2, 0), at(a, RIM - 0.3, 0)];
      const w = [-Math.sin(a) * 0.11, Math.cos(a) * 0.11];
      const o = (v, s) => [v[0] + w[0] * s, v[1] + w[1] * s, 0];
      quad4(out, 'frame', o(p, -1), o(q, -1), o(q, 1), o(p, 1), lace);
      for (const r of [9.8, 17.5]) {
        const b = ((i + 1) / 20) * TAU;
        quad4(out, 'frame', at(a, r - 0.1, 0.05), at(a, r + 0.1, 0.05), at(b, r + 0.1, 0.05), at(b, r - 0.1, 0.05), lace);
      }
    }
    return;
  }
  for (const s of [-1, 1]) rim(out, s * HALF, tier > 1 ? 80 : 40, 0.42, 0.55);
  const rings = tier > 1 ? RINGS : [RINGS[1], RINGS[3]];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU,
      b = ((i + 1) / 20) * TAU;
    for (const s of [-1, 1]) {
      pipe(out, 'frame', at(a, 1.1, s * HALF), at(a, RIM - 0.3, s * HALF), tier > 1 ? 0.12 : 0.15, white, tier > 1 ? 4 : 3);
      for (const r of rings) pipe(out, 'frame', at(a, r, s * HALF), at(b, r, s * HALF), tier > 1 ? 0.08 : 0.12, gray);
    }
    // Lacing between the two chords of a spoke.
    if (tier < 2) continue;
    const n = 14;
    for (let k = 0; k < n; k++) {
      const s = k % 2 ? 1 : -1;
      const r0 = 2.4 + ((RIM - 3) * k) / n,
        r1 = 2.4 + ((RIM - 3) * (k + 1)) / n;
      pipe(out, 'frame', at(a, r0, s * HALF), at(a, r1, -s * HALF), 0.045, lace);
    }
    for (const r of RINGS) pipe(out, 'frame', at(a, r, -HALF), at(a, r, HALF), 0.07, gray);
    pipe(out, 'frame', at(a, RIM - 0.5, -HALF), at(a, RIM - 0.5, HALF), 0.1, gray);
  }
}

/** Cabin: a glass barrel between a green floor and a green cap, hung from a pivot. */
function cabin(out, i, tier) {
  const [x, y] = at((i / 40) * TAU, PIVOT, 0);
  const rows =
    tier > 1
      ? [
          [-3.06, 0.8, green],
          [-2.28, 1.02, green],
          [-1.45, 1.12, glass],
          [-0.55, 0.86, glassLight],
          [-0.2, 0.5, greenDark],
        ]
      : tier
        ? [
            [-3.06, 0.85, green],
            [-2.2, 1.1, green],
            [-0.5, 0.85, glass],
          ]
        : [
            [-3.06, 0, green],
            [-1.7, 1.35, green],
          ];
  const n = tier > 1 ? 8 : tier ? 6 : 4;
  const p = (k, j) => {
    const g = (-j / n) * TAU + Math.PI / n;
    return [x + rows[k][1] * Math.cos(g), y + rows[k][0], rows[k][1] * Math.sin(g)];
  };
  const loop = Array.from({ length: n }, (_, j) => j);
  if (tier === 0) {
    // Two pyramids: the green floor below, the glass above.
    for (const j of loop) {
      fan(out, 'frame', [[x, y - 3.06, 0], p(1, j + 1), p(1, j)].reverse(), green);
      fan(out, 'glass', [p(1, j), p(1, j + 1), [x, y - 0.1, 0]], glass);
    }
    return;
  }
  for (let k = 1; k < rows.length; k++)
    for (const j of loop) {
      const slot = rows[k][2] === glass || rows[k][2] === glassLight ? 'glass' : 'frame';
      quad4(out, slot, p(k - 1, j), p(k - 1, j + 1), p(k, j + 1), p(k, j), rows[k][2]);
    }
  fan(out, 'frame', loop.map((j) => p(rows.length - 1, j)), greenDark);
  fan(out, 'frame', loop.map((j) => p(0, -j)), greenDark);
}
function arms(out, i, tier) {
  const a = (i / 40) * TAU;
  if (tier === 0) return;
  for (const s of [-1, 1]) pipe(out, 'frame', at(a, RIM - 0.2, s * HALF), at(a, PIVOT, s * HALF), tier > 1 ? 0.12 : 0.14, gray, tier > 1 ? 4 : 3);
  if (tier < 2) return;
  pipe(out, 'frame', at(a, PIVOT, -HALF - 0.1), at(a, PIVOT, HALF + 0.1), 0.09, greenDark);
  pipe(out, 'frame', [at(a, PIVOT, 0)[0], at(a, PIVOT, 0)[1] - 0.25, 0], at(a, PIVOT, 0), 0.22, greenDark, 4);
}

/** Two towers of four legs: red to a third of the way down, white, then red to the ground. */
function towers(out, tier) {
  const n = tier > 1 ? 10 : tier ? 6 : 3;
  const r = tier ? 0.48 : 0.58;
  for (const s of [-1, 1]) {
    for (const x of [-1, 1])
      for (const [foot, top] of [
        [10, 4.7],
        [2.3, 3.7],
      ]) {
        const a = [x * 0.55, HUB - 0.7, s * top],
          b = [x * FOOT, 0, s * foot];
        const f = tier ? [0, 0.31, 0.64, 1.012] : [0, 0.31, 0.64, 1.1];
        for (let k = 0; k < 3; k++) pipe(out, 'leg', lerp(a, b, f[k]), lerp(a, b, f[k + 1]), r, k === 1 ? white : red, n);
        if (tier === 0) continue;
        abox(out, 'base', [b[0] - 1.5, DEEP, b[2] - 1.2], [b[0] + 1.5, 0.35, b[2] + 1.2], concrete, { bottom: false });
        if (tier < 2) continue;
        // Ladder on the inner side of the leg.
        const off = [-x * 0.62, -0.3, 0];
        const l = (t, d) => lerp(a, b, t).map((v, k) => v + off[k] + (k === 2 ? d : 0));
        for (const d of [-0.2, 0.2]) pipe(out, 'frame', l(0.08, d), l(0.97, d), 0.035, gray);
      }
    // Head with the bearing and a service platform below it.
    pipe(out, 'leg', [0, HUB, s * 2.4], [0, HUB, s * 5.2], 1.15, red, tier > 1 ? 12 : tier ? 6 : 4);
    if (tier) {
      const cap = Array.from({ length: tier > 1 ? 12 : 6 }, (_, k) => {
        const g = ((s * k) / (tier > 1 ? 12 : 6)) * TAU + Math.PI / (tier > 1 ? 12 : 6);
        return [1.15 * Math.cos(g), HUB + 1.15 * Math.sin(g), s * 5.2];
      });
      fan(out, 'leg', cap, redDark);
      abox(out, 'leg', [-2.1, HUB - 3.1, s > 0 ? 2.5 : -5.4], [2.1, HUB - 2.85, s > 0 ? 5.4 : -2.5], redDark);
    }
    if (tier > 1) {
      const z0 = s * 5.4;
      beam(out, 'leg', [-2.1, HUB - 1.9, z0], [2.1, HUB - 1.9, z0], 0.07, 0.07, red);
      for (const x of [-2.05, -0.7, 0.7, 2.05]) beam(out, 'leg', [x, HUB - 2.9, z0], [x, HUB - 1.9, z0], 0.07, 0.07, red);
    }
  }
  pipe(out, 'frame', [0, HUB, -2.6], [0, HUB, 2.6], 1.35, white, tier > 1 ? 16 : tier ? 8 : 4);
}

/** Red drive units that grip the rim on both sides, on platforms between the legs. */
function drives(out, tier) {
  for (const s of [-1, 1]) {
    const x = s * 12.4,
      y = 9.4;
    abox(out, 'leg', [x - 1.9, y - 0.2, -3.4], [x + 1.9, y, 3.4], redDark);
    for (const z of [-1, 1]) {
      const z0 = z > 0 ? 1.75 : -2.7;
      abox(out, 'leg', [x - 1.1, y, z0], [x + 1.1, y + 1.5, z0 + 0.95], red, { bottom: false });
      if (tier < 2) continue;
      beam(out, 'leg', [x - 1.85, y + 1.1, z * 3.35], [x + 1.85, y + 1.1, z * 3.35], 0.07, 0.07, red);
      for (const d of [-1.85, -0.6, 0.6, 1.85]) beam(out, 'leg', [x + d, y, z * 3.35], [x + d, y + 1.1, z * 3.35], 0.07, 0.07, red);
      // Bracket to the inner leg.
      beam(out, 'leg', [x - s * 1.2, y - 0.3, z * 2.6], [x + s * 2, y - 0.3, z * 2.9], 0.3, 0.35, red);
    }
  }
}

/** Boarding deck under the lowest cabins. */
function boarding(out, tier) {
  abox(out, 'base', [-9, DEEP, -4], [9, 0.55, 5.5], concrete, { bottom: false });
  if (tier < 2) return;
  abox(out, 'base', [-3, DEEP, 5.5], [3, 0.36, 6.1], concrete, { bottom: false });
  abox(out, 'base', [-3, DEEP, 6.1], [3, 0.18, 6.7], concrete, { bottom: false });
  const rail = (a, b) => {
    const up = (p, h) => [p[0], p[1] + h, p[2]];
    for (const h of [0.55, 1.1]) pipe(out, 'frame', up(a, h), up(b, h), 0.035, deck);
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.5));
    for (let i = 0; i <= n; i++) pipe(out, 'frame', lerp(a, b, i / n), up(lerp(a, b, i / n), 1.1), 0.04, deck);
  };
  const y = 0.55;
  rail([-8.9, y, -3.9], [8.9, y, -3.9]);
  for (const s of [-1, 1]) {
    rail([s * 8.9, y, -3.8], [s * 8.9, y, 5.3]);
    rail([s * 8.8, y, 5.4], [s * 3.1, y, 5.4]);
  }
}

function build(out, tier) {
  wheel(out, tier);
  for (let i = 0; i < 40; i++) {
    cabin(out, i, tier);
    arms(out, i, tier);
  }
  towers(out, tier);
  if (tier) drives(out, tier);
  boarding(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
