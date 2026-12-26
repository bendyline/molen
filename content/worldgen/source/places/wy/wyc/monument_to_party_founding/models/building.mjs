/**
 * The Monument to Party Founding (1995): three granite fists holding a hammer, a brush and a sickle, standing in a
 * round belt of stone that carries a gold inscription outside and three bronze reliefs inside, on a round platform
 * with three flights of steps.
 *
 * Frame (footprint.json): origin at the middle of the belt, +Z out of the front towards the river, +X to the right hand
 * of someone looking at the front turned about, that is the sickle's side. Y = 0 is the plaza before the steps.
 * The three piers are one shape turned by 120 degrees. Its main corners were solved from three photographs whose
 * cameras were found together; a corner seen on two piers came out in the same place within a few centimetres. The
 * flank of the forearm and the back of the hand were then laid flat, one plane each, as the photographs show them,
 * which moved some corners by up to 0.4 m towards or away from the pier's middle.
 * The closeup draws the joints between the blocks and the 216 slabs of the belt itself, so the stone has a plain grain.
 * Pier coordinates are [r, t, y]: r metres out from the middle, t to the right when looking out, y up. They are kept in
 * the units of that solution and scaled by `K`, which lies between the published height and the mapped belt.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  paving: { slot: 'roof', graph: 'stone_granite', roughness: 0.9 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55 },
  rough: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
  bronze: { slot: 'door', graph: 'metal_bronze_cast', roughness: 0.6 },
};

const rgb = (h) => [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16) / 255);
const STONE = rgb('b7b1a5'),
  HANDLE = rgb('b3ada2'),
  BELT = rgb('b9b5ad'),
  RIM = rgb('c6c2b9'),
  ROUGH = rgb('98938a'),
  FLOOR = rgb('a29a8e'),
  RED = rgb('84504a'),
  STEPS = rgb('a59f96'),
  GOLD = rgb('b27c35'),
  BRONZE = rgb('57504c'),
  JOINT = rgb('6f6a63');

const K = 1.019,
  range = (n) => Array.from({ length: n }, (_, i) => i),
  sub = (a, b) => a.map((v, i) => v - b[i]),
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit = (a) => { const l = Math.sqrt(dot(a, a)); return a.map((v) => v / l); },
  shade = (c, k) => c.map((v) => v * k);
/** A steady number from 0 to 1 for three whole numbers. */
const speck = (i, j, k) => ((((Math.imul(i + 31, 73856093) ^ Math.imul(j + 17, 19349663) ^ Math.imul(k + 5, 83492791)) >>> 4) % 101) / 100);

// ------------------------------------------------------------------------------------- solids

/** The faces of the convex hull of a few points, each as a ring of points seen from outside with its normal. */
function hullFaces(pts) {
  const faces = [],
    seen = [];
  const mid = [0, 1, 2].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length);
  for (let a = 0; a < pts.length; a++)
    for (let b = a + 1; b < pts.length; b++)
      for (let c = b + 1; c < pts.length; c++) {
        const raw = cross(sub(pts[b], pts[a]), sub(pts[c], pts[a]));
        if (dot(raw, raw) < 1e-8) continue;
        let n = unit(raw);
        if (dot(n, sub(pts[a], mid)) < 0) n = n.map((v) => -v);
        const d = dot(n, pts[a]);
        if (pts.some((p) => dot(n, p) > d + 1e-4)) continue;
        if (seen.some(([m, e]) => dot(m, n) > 0.99999 && Math.abs(e - d) < 1e-3)) continue;
        seen.push([n, d]);
        const on = pts.filter((p) => dot(n, p) > d - 1e-4),
          o = [0, 1, 2].map((i) => on.reduce((s, p) => s + p[i], 0) / on.length),
          u = unit(sub(on[0], o)),
          v = cross(n, u);
        const turn = (p) => Math.atan2(dot(sub(p, o), v), dot(sub(p, o), u));
        faces.push([on.sort((p, q) => turn(p) - turn(q)), n]);
      }
  return faces;
}
/** The part of a convex ring where dot(n, p) lies between lo and hi. */
function slice(ring, n, lo, hi) {
  let r = ring;
  for (const [s, e] of [[1, lo], [-1, -hi]]) {
    const next = [];
    for (let i = 0; i < r.length; i++) {
      const [p, q] = [r[i], r[(i + 1) % r.length]],
        [a, b] = [s * dot(n, p) - e, s * dot(n, q) - e];
      if (a >= 0) next.push(p);
      if ((a > 1e-9 && b < -1e-9) || (a < -1e-9 && b > 1e-9)) next.push(p.map((v, k) => v + ((q[k] - v) * a) / (a - b)));
    }
    r = next;
    if (r.length < 3) return [];
  }
  return r;
}
const UP = [0, 1, 0],
  GAP = 0.045;
/** A face of cut stone: courses and blocks of slightly different grey with dark joints where `blocks` is their size, else one plate. */
function stone(out, surface, ring, n, color, blocks) {
  if (!blocks || Math.abs(n[1]) > 0.9) return fan(out, surface, ring, color);
  const [h, w] = blocks,
    u = unit(cross(UP, n)),
    ys = ring.map((p) => p[1]),
    us = ring.map((p) => dot(u, p)),
    seed = Math.round(n[0] * 40) + 3 * Math.round(n[2] * 40);
  for (let j = Math.floor(Math.min(...ys) / h); j * h < Math.max(...ys); j++) {
    const joint = slice(ring, UP, j * h, j * h + GAP),
      course = slice(ring, UP, j * h + GAP, (j + 1) * h),
      from = w * (0.5 * (j & 1) + 0.24 * speck(7, j, seed));
    if (joint.length > 2) fan(out, surface, joint, shade(color, 0.7));
    if (course.length < 3) continue;
    for (let i = Math.floor((Math.min(...us) - from) / w); from + i * w < Math.max(...us); i++) {
      const [x0, x1] = [from + i * w, from + (i + 1) * w],
        cell = slice(course, u, x0 + GAP, x1),
        side = slice(course, u, x0, x0 + GAP);
      if (cell.length > 2) fan(out, surface, cell, shade(color, 0.93 + 0.14 * speck(i, j, seed)));
      if (side.length > 2) fan(out, surface, side, shade(color, 0.76));
    }
  }
}
const solid = (out, surface, pts, color, blocks, skip) => {
  for (const [ring, n] of hullFaces(pts)) if (!skip?.(n)) stone(out, surface, ring, n, color, blocks);
};

// ------------------------------------------------------------------------------------- the piers

/** Pier coordinates to model coordinates, for the pier standing `turn` degrees round from the back. */
const pier = (turn) => {
  const a = (turn * Math.PI) / 180,
    [x, z] = [Math.sin(a), -Math.cos(a)];
  return ([r, t, y]) => [K * (x * r - z * t), K * y, K * (z * r + x * t)];
};
const R0 = 9.58,
  SIDE = 1.87,
  FLOOR_Y = 1.37,
  hex = (r, s, y) => range(6).map((k) => { const a = ((60 * k + 30) * Math.PI) / 180; return [r + s * Math.cos(a), s * Math.sin(a), y]; });

/** The six-sided handle that runs from the block at the foot through the fist to the tool. */
function handle(out, at, top, blocks) {
  const from = 3.9;
  solid(out, 'granite', [...hex(R0, SIDE, from), ...hex(R0, SIDE, top)].map(at), HANDLE, blocks, (n) => n[1] < -0.9);
}
/** The forearm behind the handle: flared at the foot, where it runs down into the blocks to the floor, a seam at the wrist, a sloping top behind the fist. */
function arm(out, at, blocks) {
  const both = (l) => l.flatMap(([r, t, y]) => [[r, t, y], [r, -t, y]]).map(at),
    flank = (r, y) => [r, 3.05 - 0.028 * (r - 13.6) - 0.006 * (y - 14), y],
    foot = [flank(12.485, 1.2), flank(16.9, 9.1), [18.27, 2.45, 9.1]],
    wrist = [[10.95, 2.6, 14.9], flank(13.85, 16.4), [15.1, 2.36, 16.4]],
    top = [flank(12.0, 21.5), [12.95, 2.45, 22.4], [11.2, 1.1, 23.6]];
  solid(out, 'granite', both([...foot, ...wrist]), STONE, blocks, (n) => n[1] < -0.4);
  solid(out, 'granite', both([[10.95, 1.9, 14.95], ...wrist.slice(1), ...top]), STONE, blocks);
}
function fist(out, at, detail, blocks) {
  const part = (l, k = 1) => solid(out, 'granite', l.map(at), shade(STONE, k), blocks);
  // Back of the hand: one smooth mass on the left side, running into the arm.
  const palm = (r, y) => [r, -3.25 - 0.015 * (r - 10) - 0.08 * (y - 19), y];
  const back = [palm(7.45, 16.5), palm(9.6, 14.9), palm(11.1, 14.74), palm(13.9, 16.4), palm(12.1, 21.3), palm(8.18, 22.63), [6.5, -0.92, 24.26], [11.2, -1.2, 23.65], [12.9, -2.4, 22.35]];
  if (detail < 1)
    return part([...back, [6.56, 0.44, 17.28], [8.0, 2.48, 16.72], [11.05, 2.07, 14.93], [13.9, 3.1, 16.4], [7.48, 3.35, 22.3], [9.88, 3.91, 22.74], [9.83, 2.44, 23.72], [11.74, 3.0, 21.81]]);
  part([...back, [8.6, 1.2, 23.6], [8.9, 1.2, 15.6], [7.1, -0.6, 17.4]]);
  // Four fingers folded round the handle. Each hangs a little over the next; the undersides fall towards both ends.
  const finger = (ridge0, ridge1, left0, left1, right0, right1, end0, end1) => [ridge0, ridge1, left0, left1, right0, right1, end0, end1, [9.4, -1.5, (left0[2] + left1[2]) / 2], [9.6, 0.4, ridge0[2] - 0.7]];
  const fingers = [
    finger([5.85, -0.7, 22.62], [6.42, -0.92, 24.24], [7.7, -3.2, 22.1], [7.75, -3.25, 22.9], [7.03, 1.92, 22.04], [6.3, 1.88, 23.35], [8.9, 1.9, 21.9], [8.8, 1.9, 23.6]),
    finger([6.66, 0.34, 20.6], [6.2, -0.2, 22.62], [7.6, -2.95, 19.6], [7.7, -3.1, 22.1], [7.3, 2.64, 20.11], [7.0, 2.2, 22.1], [9.35, 2.6, 19.43], [9.3, 2.2, 21.4]),
    finger([6.5, 0.4, 18.88], [6.86, 0.36, 20.62], [7.5, -2.85, 18.0], [7.62, -2.92, 19.7], [8.1, 2.62, 18.29], [7.55, 2.45, 20.12], [9.55, 2.34, 17.73], [9.5, 2.38, 19.5]),
    finger([6.56, 0.44, 17.28], [6.74, 0.42, 18.9], [7.47, -2.8, 16.55], [7.52, -2.82, 18.1], [8.0, 2.48, 16.72], [8.3, 2.4, 18.3], [9.85, 1.95, 16.27], [9.7, 2.1, 17.8]),
  ];
  if (detail < 2) part([...fingers[0], ...fingers[1].slice(0, 2), ...fingers[3]]);
  else fingers.forEach((f, i) => part(f, 1 - 0.015 * i));
  // Heel of the hand on the right, with a hollow between it and the finger tips; the thumb lies across the top.
  part([[11.2, 3.2, 20.87], [10.5, 1.5, 21.6], [10.09, 1.9, 19.65], [10.27, 1.8, 16.07], [11.05, 2.07, 14.93], [13.9, 3.0, 16.4], [12.1, 3.12, 21.5], [12.3, 1.5, 22.6], [11.5, 0.6, 15.2]]);
  if (detail > 1) part([[10.72, 2.62, 17.9], [10.22, 1.95, 17.4], [10.3, 1.95, 16.1], [11.0, 2.24, 15.0], [11.95, 2.6, 16.45], [11.4, 1.4, 16.4]], 0.98);
  part([[7.48, 3.35, 22.3], [7.44, 2.77, 21.4], [7.55, 2.25, 21.75], [7.95, 2.2, 23.1], [9.88, 3.91, 22.74], [9.83, 3.44, 21.6], [9.18, 2.97, 20.95], [9.83, 2.4, 23.72], [11.74, 3.0, 21.81], [11.2, 3.32, 20.87], [12.3, 1.6, 22.9], [9.4, 2.0, 21.4]], 0.99);
}

function hammer(out, at, detail, blocks) {
  const [y0, y1, y2] = [42.39, 46.56, 44.76],
    plan = [[14.06, 1.4], [R0, 1.91], [4.53, 1.18]];
  const pts = plan.flatMap(([r, w], i) => [-w, w].flatMap((t) => [[r, t, y0], [r, t, i < 2 ? y1 : y2]]));
  solid(out, 'granite', [...pts, [6.3, -1.37, y1], [6.3, 1.37, y1]].map(at), STONE, blocks);
  if (detail) solid(out, 'granite', [...hex(R0, 2.1, y1 - 0.1), ...hex(R0, 2.1, y1 + 0.66)].map(at), STONE, blocks, (n) => n[1] < -0.9);
}
function brush(out, at, detail, blocks) {
  const rings = [[SIDE, 41.34], [1.64, 41.36], [1.64, 41.91], [2.31, 43.7], [2.3, 46.68], [1.83, 48.54], [0.06, 51.42]].slice(detail ? 0 : 1);
  for (let i = 0; i + 1 < rings.length; i++) {
    const [a, b] = [hex(R0, ...rings[i]).map(at), hex(R0, ...rings[i + 1]).map(at)];
    solid(out, 'granite', [...a, ...b], STONE, i && blocks, (n) => Math.abs(n[1]) > 0.999);
  }
}
function sickle(out, at, blocks) {
  // Outline of the blade, [r, y, half thickness]: the tip points to the middle of the monument.
  const tip = [3.0, 44.01, 0.55],
    P = [[6.21, 46.51, 1], [11.37, 46.67, 1], [13.38, 45.48, 0.86], [13.39, 43.19, 0.86], [11.0, 41.67, 0.86], [8.53, 41.68, 0.86], [9.62, 43.74, 1]],
    both = (l) => l.flatMap(([r, y, w]) => [[r, -w, y], [r, w, y]]).map(at);
  solid(out, 'granite', both([tip, P[0], P[1], P[6]]), STONE, blocks);
  solid(out, 'granite', both([P[6], P[1], P[2], P[3], P[4], P[5]]), STONE, blocks);
}

/** The foot of a pier: a low block before the handle with a blank panel, and a high one of rough stone under the belt. */
function foot(out, at, detail) {
  const side = Math.tan((22.6 * Math.PI) / 180),
    wedge = (r0, r1, w0, y0, y1) => [y0, y1].flatMap((y) => [[r0, -w0, y], [r0, w0, y], [r1, -r1 * side, y], [r1, r1 * side, y]]),
    blocks = detail > 2 ? [0.68, 1.5] : null,
    low = (n) => n[1] < -0.9;
  solid(out, 'rough', wedge(12.6, 20.8, 12.6 * side, 1.2, 9.35).map(at), ROUGH, blocks, low);
  solid(out, 'rough', wedge(7.1, 12.7, 3.05, 1.2, 4.0).map(at), ROUGH, blocks, low);
  if (detail < 1) return;
  // The outer face follows the belt.
  const n = pick(detail, 0, 2, 4, 8),
    ring = (r, y) => range(n + 1).map((i) => { const a = ((-22.6 + (45.2 * i) / n) * Math.PI) / 180; return at([r * Math.cos(a), r * Math.sin(a), y]); }),
    [a, b, c] = [ring(22.8, 1.2), ring(22.8, 4.4), ring(19, 1.2)],
    d = ring(19, 4.4);
  for (let i = 0; i < n; i++) stone(out, 'rough', [a[i + 1], a[i], b[i], b[i + 1]], unit(cross(sub(a[i], a[i + 1]), sub(b[i + 1], a[i + 1]))), ROUGH, blocks);
  for (const [i, flip] of [[0, 0], [n, 1]]) { const q = [a[i], c[i], d[i], b[i]]; if (flip) q.reverse(); stone(out, 'rough', q, unit(cross(sub(q[1], q[0]), sub(q[2], q[0]))), ROUGH, blocks); }
  if (detail < 2) return;
  const slab = (t, y0, y1, r0, r1, color, surface = 'granite') => solid(out, surface, [r0, r1].flatMap((r) => [-t, t].flatMap((w) => [[r, w, y0], [r, w, y1]])).map(at), color, null);
  slab(2.5, 2.0, 4.1, 6.92, 7.6, BELT);
  slab(2.2, 2.2, 3.9, 6.88, 7.6, shade(BELT, 0.93));
}
const pick = (detail, ...v) => v[detail];

// ------------------------------------------------------------------------------------- the belt

const SLABS = 216,
  OUT = 23.94 * K,
  IN = 20.3 * K,
  Y0 = 4.3 * K,
  Y1 = 9.51 * K,
  on = (r, a, y) => [r * Math.sin(a), y, r * Math.cos(a)];
/** A strip round the axis from angle a0 to a1 between two points of its section [r, y], seen from the left of p to q. */
function band(out, surface, n, p, q, color, [a0, a1] = [0, 2 * Math.PI], tones = 0) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + 1)) / n],
      col = tones ? shade(color, 1 - tones / 2 + tones * speck(i, n, Math.round(p[1] * 7))) : color;
    fan(out, surface, [on(p[0], a, p[1]), on(p[0], b, p[1]), on(q[0], b, q[1]), on(q[0], a, q[1])], col);
  }
}
function belt(out, detail) {
  const n = pick(detail, 24, 36, 72, SLABS),
    third = (Y1 - Y0) / 3;
  if (detail < 2) band(out, 'granite', n, [OUT, Y0], [OUT, Y1], BELT);
  else {
    band(out, 'granite', n, [OUT - 0.25, Y0], [OUT, Y0 + 0.22], shade(BELT, 0.95));
    const edges = [Y0 + 0.22, Y0 + third, Y1 - third, Y1 - 0.12];
    for (const i of range(3)) band(out, 'granite', n, [OUT, edges[i]], [OUT, edges[i + 1]], BELT, undefined, 0.07);
    band(out, 'granite', n, [OUT, Y1 - 0.12], [OUT + 0.08, Y1 - 0.12], shade(RIM, 0.8));
    band(out, 'granite', n, [OUT + 0.08, Y1 - 0.12], [OUT + 0.08, Y1], RIM);
    if (detail > 2) {
      for (const y of edges.slice(1, 3)) band(out, 'dark', n, [OUT + 0.012, y - 0.02], [OUT + 0.012, y + 0.02], JOINT);
      const half = 0.012 / OUT;
      for (const i of range(SLABS)) { const a = (2 * Math.PI * i) / SLABS; band(out, 'dark', 1, [OUT + 0.012, edges[0]], [OUT + 0.012, edges[3]], JOINT, [a - half, a + half]); }
    }
  }
  const lip = detail < 2 ? 0 : 0.08;
  band(out, 'granite', n, [OUT + lip, Y1], [IN, Y1], RIM);
  band(out, 'granite', n, [IN, Y0], [OUT - (detail < 2 ? 0 : 0.25), Y0], shade(BELT, 0.85));
  band(out, 'granite', n, [IN, Y1], [IN, Y0], BELT);
  if (detail < 1) return;
  // The bronze reliefs fill the three stretches between the piers.
  for (const k of range(3)) relief(out, detail, ((120 * k) * Math.PI) / 180, k);
  letters(out, detail);
}
/** The figures of the reliefs, read off three photographs: place along the panel (0 to 1), size (1 is a head 1.1 m high), height of the head (0 to 1). */
const BUSTS = [
  [[0.244, 1.09, 0.59], [0.313, 1.4, 0.675], [0.416, 1.16, 0.685], [0.508, 1.34, 0.75], [0.599, 1.28, 0.715], [0.663, 1.24, 0.69], [0.763, 1.15, 0.585]],
  [[0.056, 1, 0.535], [0.134, 0.84, 0.38], [0.17, 0.93, 0.63], [0.206, 0.96, 0.4], [0.236, 0.87, 0.36], [0.406, 1.46, 0.69], [0.491, 1.3, 0.69], [0.541, 1.3, 0.775], [0.653, 0.78, 0.4], [0.73, 0.99, 0.49], [0.761, 0.93, 0.575], [0.849, 0.93, 0.47], [0.894, 0.96, 0.605]],
  [[0.1, 0.89, 0.615], [0.149, 0.86, 0.45], [0.19, 0.9, 0.455], [0.238, 0.9, 0.51], [0.288, 0.9, 0.41], [0.328, 0.86, 0.39], [0.464, 1.34, 0.72], [0.576, 1.27, 0.67], [0.628, 1.15, 0.65], [0.663, 1.17, 0.59], [0.769, 0.83, 0.44], [0.794, 0.86, 0.415], [0.861, 0.75, 0.58], [0.9, 0.83, 0.405], [0.966, 0.8, 0.48]],
];
/** Raised arms, torches and poles: two ends (along, up) and half the width in metres. */
const BARS = [
  [[0.2, 0.3, 0.2, 0.76, 0.2], [0.185, 0.86, 0.24, 0.9, 0.34]],
  [[0.575, 0.5, 0.69, 0.74, 0.3], [0.685, 0.88, 0.72, 0.88, 0.3], [0.28, 0.1, 0.39, 0.22, 0.3], [0.44, 0.5, 0.455, 0.95, 0.15]],
  [[0.38, 0.45, 0.41, 0.74, 0.28], [0.405, 0.9, 0.43, 0.1, 0.13], [0.5, 0.42, 0.54, 0.5, 0.26], [0.686, 0.1, 0.692, 0.75, 0.13]],
];
function relief(out, detail, mid, k) {
  const half = (37 * Math.PI) / 180,
    [y0, y1] = [Y0 + 0.62, Y1 - 0.78],
    r = IN - (detail < 2 ? 0.16 : 0.05);
  if (detail < 3) return band(out, 'bronze', pick(detail, 0, 9, 20), [r, y1], [r, y0], BRONZE, [mid - half, mid + half]);
  const [nu, nv] = [138, 15],
    rows = range(nv + 1).map((j) => (j < 3 ? 0.1 * j : 0.2 + (0.8 * (j - 2)) / (nv - 2))),
    L = 2 * half * r,
    H = y1 - y0;
  const depth = (i, j) => {
    if (!i || !j || i === nu || j === nv) return 0;
    const [u, v] = [(i / nu) * L, rows[j] * H];
    // The ground: slight waves, and flags in upright folds at both ends of the middle panel.
    let d = 0.05 + 0.05 * Math.sin(u * 1.3 + v * 0.9 + k) * (v / H);
    if (!k && v < 0.7 * H && Math.abs(u / L - 0.5) > 0.35) d += 0.09 * (1 + Math.sin(u * 5.2 + v * 0.5));
    for (const [c, s, h] of BUSTS[k]) {
      const x = u - c * L,
        y = v - h * H,
        head = 1 - Math.pow(x / (0.43 * s), 2) - Math.pow(y / (0.56 * s), 2),
        side = 1 - Math.pow(x / (1.22 * s), 2);
      if (head > 0) d = Math.max(d, 0.16 + 0.3 * s * Math.sqrt(head));
      // Shoulders fall away from the neck; the chest goes down to the edge of the panel.
      if (side > 0 && y < (-0.5 - 0.35 * (1 - side)) * s) d = Math.max(d, 0.1 + 0.24 * s * Math.sqrt(side));
    }
    for (const [u0, v0, u1, v1, w] of BARS[k]) {
      const [ax, ay, bx, by] = [u0 * L, v0 * H, u1 * L, v1 * H],
        t = Math.max(0, Math.min(1, ((u - ax) * (bx - ax) + (v - ay) * (by - ay)) / (Math.pow(bx - ax, 2) + Math.pow(by - ay, 2)))),
        near = 1 - (Math.pow(u - ax - t * (bx - ax), 2) + Math.pow(v - ay - t * (by - ay), 2)) / (w * w);
      if (near > 0) d = Math.max(d, 0.14 + 0.7 * w * Math.sqrt(near));
    }
    return d;
  };
  const at = (i, j) => on(r - depth(i, j), mid + half - (2 * half * i) / nu, y0 + rows[j] * H);
  // Each cell is split along the diagonal that bends less; what stands out is worn paler than the ground, as in the photographs.
  for (const j of range(nv))
    for (const i of range(nu)) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]],
        h = c.map((q) => depth(...q)),
        p = c.map((q) => at(...q)),
        tone = (...q) => shade(BRONZE, 0.86 + 0.5 * Math.min(0.6, q.reduce((t, n) => t + h[n], 0) / 3)),
        o = Math.abs(h[0] - h[2]) > Math.abs(h[1] - h[3]) ? 1 : 0;
      fan(out, 'bronze', [p[o], p[o + 1], p[(o + 2) % 4]], tone(o, o + 1, (o + 2) % 4));
      fan(out, 'bronze', [p[o], p[(o + 2) % 4], p[(o + 3) % 4]], tone(o, (o + 2) % 4, (o + 3) % 4));
    }
}

// ------------------------------------------------------------------------------------- the inscription

/** Strokes of the letters in a unit square, as lines of points. */
const GLYPH = {
  j: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0.5], [0, 0]], [[0.5, 0.5], [1, 0]]], s: [[[0.5, 1], [0.5, 0.62], [0, 0]], [[0.5, 0.62], [1, 0]]], n: [[[0, 1], [0, 0], [1, 0]]], o: [[[0.32, 0], [0, 0.27], [0, 0.73], [0.32, 1], [0.68, 1], [1, 0.73], [1, 0.27], [0.68, 0], [0.32, 0]]],
  m: [[[0, 0], [0, 1], [1, 1], [1, 0], [0, 0]]], d: [[[1, 1], [0, 1], [0, 0], [1, 0]]], r: [[[0, 1], [1, 1], [1, 0.5], [0, 0.5], [0, 0], [1, 0]]], g: [[[0, 1], [1, 1], [1, 0]]],
  h: [[[0.3, 1], [0.7, 1]], [[0, 0.76], [1, 0.76]], [[0.3, 0], [0.08, 0.25], [0.3, 0.5], [0.7, 0.5], [0.92, 0.25], [0.7, 0], [0.3, 0]]],
  I: [[[0.6, 0], [0.6, 1]]], A: [[[0.3, 0], [0.3, 1]], [[0.3, 0.5], [1, 0.5]]], Y: [[[0.3, 0], [0.3, 1]], [[0.3, 0.7], [1, 0.7]], [[0.3, 0.3], [1, 0.3]]], E: [[[0.9, 0], [0.9, 1]], [[0, 0.5], [0.9, 0.5]]],
  W: [[[0.9, 0], [0.9, 1]], [[0, 0.7], [0.9, 0.7]], [[0, 0.3], [0.9, 0.3]]], Z: [[[0.45, 0], [0.45, 1]], [[1, 0], [1, 1]], [[0, 0.5], [0.45, 0.5]]],
  O: [[[0.5, 1], [0.5, 0]], [[0, 0], [1, 0]]], U: [[[0, 0.5], [1, 0.5]]],
};
/** The words, a syllable as consonant, vowel, last consonant; X marks the vowel with a bar below and one beside. */
const TEXT = 'jO sEn oIn mIn oX/mO dUn/sUo rI oX/jO jIg jA oI mW/hYo dO jA oIn/jO sEn rO dOo dAo/mAn sZ !';
function letters(out, detail) {
  const words = TEXT.split('/').map((w) => w.split(' ')),
    cells = words.reduce((s, w) => s + w.length, 0) - 0.55,
    from = (-48.4 * Math.PI) / 180,
    step = ((98.3 * Math.PI) / 180 - 0) / (cells + 0.5 * (words.length - 1)),
    [y0, y1] = [6.05 * K, 7.72 * K],
    r = OUT + (detail < 2 ? 0.05 : 0.1);
  let a = from;
  for (const word of words) {
    if (detail < 2) band(out, 'gold', word.length, [r, y0 + 0.3], [r, y1 - 0.3], shade(GOLD, 1.1), [a, a + (word.length - 0.2) * step]);
    else for (const [i, syllable] of word.entries()) draw(syllable, a + i * step);
    a += (word.length + 0.5) * step;
  }
  function draw(s, a0) {
    const w = 0.86 * step,
      T = 0.125;
    const put = (glyph, [x0, x1], [v0, v1]) => {
      for (const line of GLYPH[glyph]) for (let i = 0; i + 1 < line.length; i++) stroke(...[line[i], line[i + 1]].map(([x, y]) => [x0 + (x1 - x0) * x, v0 + (v1 - v0) * y]));
    };
    /** One stroke as a raised bar, its ends drawn out by half its width. */
    const stroke = (p, q) => {
      const M = (y1 - y0) / (w * r),
        dx = q[0] - p[0],
        dy = (q[1] - p[1]) * M,
        l = Math.sqrt(dx * dx + dy * dy),
        [ux, uy] = [(dx / l) * T * 0.62, (dy / l) * T * 0.62],
        c = [[p[0] - ux + uy, p[1] * M - uy - ux], [q[0] + ux + uy, q[1] * M + uy - ux], [q[0] + ux - uy, q[1] * M + uy + ux], [p[0] - ux - uy, p[1] * M - uy + ux]];
      const at = ([x, y], d) => on(r - d, a0 + x * w, y0 + y * w * r);
      fan(out, 'gold', c.map((v) => at(v, 0)), GOLD);
      if (detail > 2) for (let i = 0; i < 4; i++) fan(out, 'gold', [at(c[i], 0.13), at(c[(i + 1) % 4], 0.13), at(c[(i + 1) % 4], 0), at(c[i], 0)], shade(GOLD, 0.6));
    };
    const e = 0.07;
    if (s === '!') { stroke([0.24, 0.36], [0.24, 1 - e]); return stroke([0.24, e], [0.24, e + 0.05]); }
    const [c, v, f] = s;
    if (v === 'X') { put(c, [e, 0.6], [0.36, 1 - e]); stroke([e, e], [0.64, e]); return stroke([0.92, e], [0.92, 1 - e]); }
    const tall = 'IAYEWZ'.includes(v),
      low = f ? 0.36 : e;
    if (tall) { put(c, [e, v === 'Z' ? 0.46 : v === 'E' || v === 'W' ? 0.5 : 0.56], [f ? 0.46 : e, 1 - e]); put(v, [0.62, 0.93], [low, 1 - e]); if (f) put(f, [0.18, 0.93], [e, f === 'n' ? 0.2 : 0.24]); }
    else { put(c, [0.14, 0.86], [f ? 0.68 : 0.46, 1 - e]); put(v, [e, 1 - e], v === 'U' ? [0.36, 0.56] : f ? [0.4, 0.58] : [e, 0.36]); if (f) put(f, [0.18, 0.82], [e, 0.22]); }
  }
}

// ------------------------------------------------------------------------------------- the platform

const DISC = 33.3 * K,
  TOP = FLOOR_Y * K;
function platform(out, detail) {
  const gap = (20.4 * Math.PI) / 180,
    turn = (k) => (2 * Math.PI * k) / 3,
    n = pick(detail, 5, 8, 16, 28);
  for (const k of range(3)) {
    const [a0, a1] = [turn(k) + gap, turn(k + 1) - gap],
      c = Math.cos(turn(k)),
      s = Math.sin(turn(k)),
      at = ([x, y, z]) => [x * c + z * s, y, z * c - x * s];
    // Low wall of split boulders round the platform.
    band(out, 'rough', n, [DISC, -1.5], [DISC, TOP + (detail > 1 ? 0 : -0.02)], ROUGH, [a0, a1], detail > 1 ? 0.16 : 0);
    // Floor, as a wedge from the middle to the wall and to the head of the steps.
    const [xt, xb, zt, zb] = [10.3 * K, 11.6 * K, 28.3 * K, 31.6 * K],
      rim = (r) => [at([xt, TOP, zt]), ...range(n + 1).map((i) => on(r, a0 + ((a1 - a0) * i) / n, TOP))];
    fan(out, 'paving', [[0, TOP, 0], at([-xt, TOP, zt]), at([xt, TOP, zt])], FLOOR);
    const edge = [...rim(DISC), ((q) => [q[0], TOP, q[2]])(((d) => [-xt * Math.cos(d) + zt * Math.sin(d), 0, zt * Math.cos(d) + xt * Math.sin(d)])(turn(k + 1)))];
    for (let i = 0; i + 1 < edge.length; i++) fan(out, 'paving', [[0, TOP, 0], edge[i], edge[i + 1]], FLOOR);
    // Steps between splayed cheeks, with two sloping kerbs.
    const m = pick(detail, 1, 1, 5, 10);
    if (m === 1) fan(out, 'paving', [at([-xb, 0, zb]), at([xb, 0, zb]), at([xt, TOP, zt]), at([-xt, TOP, zt])], STEPS);
    else
      for (const i of range(m)) {
        const mix = (f) => [xb + (xt - xb) * f, zb + (zt - zb) * f],
          [w0, z0] = mix(i / m),
          [w1, z1] = mix((i + 1) / m),
          [h0, h1] = [i ? (TOP * i) / m : -0.6, (TOP * (i + 1)) / m];
        fan(out, 'paving', [at([-w0, h0, z0]), at([w0, h0, z0]), at([w0, h1, z0]), at([-w0, h1, z0])], shade(STEPS, 0.9));
        fan(out, 'paving', [at([-w0, h1, z0]), at([w0, h1, z0]), at([w1, h1, z1]), at([-w1, h1, z1])], STEPS);
      }
    for (const e of [-1, 1]) {
      const y = TOP + 0.18 * K,
        x = (v) => e * v * K,
        cheek = [[x(11.5), -0.8, zb], [x(14), -0.8, 31 * K], [x(11.5), y, zb], [x(14), y, 31 * K], [x(10.2), y, zt], [x(14), y, 28 * K], [x(10.2), -0.8, zt], [x(14), -0.8, 28 * K]];
      solid(out, 'granite', cheek.map(at), BELT, null, (v) => v[1] < -0.9);
      if (detail > 1) {
        const kerb = [[4.0, 0.05, 31.95], [4.75, 0.05, 31.95], [3.5, 1.64, 28.2], [3.95, 1.64, 28.2], [4.0, -0.3, 31.95], [4.75, -0.3, 31.95], [3.5, 1.1, 28.2], [3.95, 1.1, 28.2]].map(([u, h, z]) => [x(u), h * K, z * K]);
        solid(out, 'granite', kerb.map(at), RIM, null, (v) => v[1] < -0.9);
      }
    }
  }
  if (detail < 2) return;
  // The disc in the middle of the floor and the red ring round it.
  const m = pick(detail, 0, 0, 24, 36),
    y = TOP + 0.03;
  fan(out, 'paving', range(m).map((i) => on(1.6, (2 * Math.PI * i) / m, y)), shade(BELT, 0.95));
  band(out, 'paving', m, [2.9, y - 0.01], [1.6, y - 0.01], RED);
}

function build(out, detail) {
  const blocks = detail > 2 ? [0.72, 1.25] : null;
  platform(out, detail);
  belt(out, detail);
  for (const [turn, top, head] of [[0, 41.34, brush], [120, 41.45, (o, at, _, b) => sickle(o, at, b)], [240, 42.5, hammer]]) {
    const at = pier(turn);
    handle(out, at, top, blocks);
    arm(out, at, blocks);
    fist(out, at, detail, blocks);
    head(out, at, detail, blocks);
    foot(out, at, detail);
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['rough', 'granite', 'paving', 'bronze', 'dark', 'gold'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
