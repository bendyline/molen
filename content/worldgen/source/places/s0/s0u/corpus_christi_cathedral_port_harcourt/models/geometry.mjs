/**
 * Corpus Christi Cathedral, D-Line, Port Harcourt. Metres; y 0 is the floor of the porch; +z points
 * south-east to the entrance and the parking, +x to the right wing. Plan and heights are measured in
 * one open photograph whose camera was solved, scaled to the mapped hall of 48 m.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72, metallic: 0.05 },
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.66, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'Brown window panels and dark openings', roughness: 0.4 },
};
const cream = rgb('d9d2bf');
const pale = rgb('e6e2d6');
const white = rgb('e4e1d8');
const roofGrey = rgb('8b8b85');
const flat = rgb('6a6a64');
const brown = rgb('5a382f');
const timber = rgb('7c4e34');
const riser = rgb('98623f');
const paving = rgb('a39e93');
const soil = rgb('9b9588');
const dark = rgb('23272a');
const tile = rgb('a8a498');

const F = 24.05; // front of the hall
const R = -24.05; // back of the hall
const TOP = 9.4; // side walls
const APEX = 12; // front gable
const PIN = 8.67; // inner edge of the corner piers
const LOW = -3.7; // foundations
const half = (y) => 10 + 0.087 * (TOP - y); // the side walls lean inwards
const P = F + 8.24; // front of the porch
const Q = F + 4.05; // here the slanting porch walls end
const A = 5.25; // half width of the porch
const O = 4.04; // half width of its opening
const roofAt = (x) => APEX - 0.302 * Math.abs(x);

/** A flat piece, front on the side of `look`. */
function face(out, slot, points, look, color) {
  for (let i = 1; i + 1 < points.length; i++) {
    let p = [points[0], points[i], points[i + 1]];
    const u = p[1].map((v, k) => v - p[0][k]),
      w = p[2].map((v, k) => v - p[0][k]);
    if (Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) < 1e-3) continue;
    let n = normalFor(...p);
    if (n[0] * look[0] + n[1] * look[1] + n[2] * look[2] < 0) {
      p = [p[0], p[2], p[1]];
      n = normalFor(...p);
    }
    const uv = Math.abs(n[1]) > 0.6 ? (q) => [q[2] / 4, q[0] / 4] : Math.abs(n[0]) > Math.abs(n[2]) ? (q) => [q[2] / 4, q[1] / 4] : (q) => [q[0] / 4, q[1] / 4];
    out.addTriangle(slot, 'palette:#ffffff', p, n, p.map(uv), color);
  }
}
/** Wall over the plan line a-b, seen from the side of `look`; y1 may differ at both ends. */
function wall(out, slot, a, b, y0, y1, look, color) {
  const [s, t] = Array.isArray(y1) ? y1 : [y1, y1],
    [u, v] = Array.isArray(y0) ? y0 : [y0, y0];
  face(out, slot, [[a[0], u, a[1]], [b[0], v, b[1]], [b[0], t, b[1]], [a[0], s, a[1]]], [look[0], 0, look[1]], color);
}
/** Upright rectangle at depth z that looks to +z (or -z). */
const front = (out, slot, x0, x1, y0, y1, z, color, dir = 1) => wall(out, slot, [x0, z], [x1, z], y0, y1, [0, dir], color);
const flank = (out, slot, x, z0, z1, y0, y1, dir, color) => wall(out, slot, [x, z0], [x, z1], y0, y1, [dir, 0], color);
function level(out, slot, plan, height, color, up = 1) {
  const index = earcut(plan.flat(), [], 2);
  for (let i = 0; i < index.length; i += 3)
    face(out, slot, index.slice(i, i + 3).map((k) => [plan[k][0], typeof height === 'function' ? height(...plan[k]) : height, plan[k][1]]), [0, up, 0], color);
}
function post(out, slot, x, z, w, y0, y1, color) {
  const h = w / 2;
  for (const s of [-1, 1]) {
    front(out, slot, x - h, x + h, y0, y1, z + s * h, color, s);
    flank(out, slot, x + s * h, z - h, z + h, y0, y1, s, color);
  }
}

/** A strip of the leaning side wall. */
function lean(out, slot, s, z0, z1, y0, y1, color, o = 0) {
  face(out, slot, [[s * (half(y0) + o), y0, z0], [s * (half(y0) + o), y0, z1], [s * (half(y1) + o), y1, z1], [s * (half(y1) + o), y1, z0]], [s, 0, 0], color);
}

function hall(out, detail) {
  for (const s of [-1, 1]) {
    lean(out, 'wall', s, R, F, LOW, 3.43, cream);
    lean(out, 'glass', s, R + 0.3, F - 0.25, 3.43, 8, brown);
    lean(out, 'wall', s, R, R + 0.3, 3.43, 8, cream);
    lean(out, 'wall', s, F - 0.25, F, 3.43, 8, cream);
    lean(out, 'wall', s, R, F, 8, TOP, pale);
    if (detail > 0)
      for (let i = 0; i <= 10; i++) {
        // white uprights between the ten window fields
        const z = R + 0.4 + (i * (F - R - 0.8)) / 10,
          o = 0.1;
        lean(out, 'trim', s, z - 0.1, z + 0.1, 3.43, 8, white, o);
        for (const e of [-1, 1])
          face(out, 'trim', [[s * half(3.43), 3.43, z + e * 0.1], [s * (half(3.43) + o), 3.43, z + e * 0.1], [s * (half(8) + o), 8, z + e * 0.1], [s * half(8), 8, z + e * 0.1]], [0, 0, e], white);
        if (detail > 1 && i < 10) {
          // each field has a narrow joint in the middle
          const m = z + (F - R - 0.8) / 20;
          lean(out, 'trim', s, m - 0.03, m + 0.03, 3.43, 8, rgb('3f2620'), 0.03);
        }
      }
    if (detail > 0) lean(out, 'trim', s, R + 0.3, F - 0.25, 3.3, 3.43, white, 0.06);
    if (detail > 1 && s < 0) {
      // framed standing figure in the fifth field from the front
      const z = F - 21.7,
        on = (points, o, color) => face(out, 'trim', points.map(([u, y]) => [-(half(y) + o), y, z + u]), [-1, 0, 0], color);
      on([[-0.95, 3.5], [0.95, 3.5], [0.95, 6.95], [-0.95, 6.95]], 0.05, rgb('8d7a6a'));
      on([[-0.85, 3.6], [0.85, 3.6], [0.85, 6.85], [-0.85, 6.85]], 0.07, rgb('46302a'));
      on([[-0.42, 3.7], [0.42, 3.7], [0.36, 5.9], [0.14, 6.1], [0.14, 6.5], [-0.14, 6.5], [-0.14, 6.1], [-0.36, 5.9]], 0.09, rgb('a08a78'));
    }
    // roof half, and the wall top beside it
    face(out, 'roof', [[0, APEX, R + 0.25], [0, APEX, F - 0.25], [s * 9.75, roofAt(9.75), F - 0.25], [s * 9.75, roofAt(9.75), R + 0.25]], [0, 1, 0], roofGrey);
    face(out, 'trim', [[s * 9.75, TOP, R], [s * 9.75, TOP, F], [s * 10, TOP, F], [s * 10, TOP, R]], [0, 1, 0], pale);
    if (detail > 0) flank(out, 'wall', s * 9.75, R + 0.25, F - 0.25, roofAt(9.75), TOP, -s, cream);
    for (const [z, d] of [[F, 1], [R, -1]]) {
      // corner piers with a flat top; the gable stands a little behind them
      const end = z - d * 0.25;
      face(out, 'wall', [[s * PIN, LOW, z], [s * half(LOW), LOW, z], [s * 10, TOP, z], [s * PIN, TOP, z]], [0, 0, d], cream);
      face(out, 'trim', [[s * PIN, TOP, end], [s * PIN, TOP, z], [s * 9.75, TOP, z], [s * 9.75, TOP, end]], [0, 1, 0], pale);
      flank(out, 'wall', s * PIN, end, z, d > 0 ? 8.03 : LOW, TOP, -s, cream);
      face(out, 'wall', [[0, d > 0 ? 8.03 : LOW, end], [s * PIN, d > 0 ? 8.03 : LOW, end], [s * PIN, TOP, end], [0, APEX + 0.08, end]], [0, 0, d], cream);
      if (detail > 0) face(out, 'trim', [[0, APEX + 0.08, end], [s * PIN, TOP + 0.02, end], [s * PIN, TOP - 0.14, end - d * 0.5], [0, APEX - 0.02, end - d * 0.5]], [0, 1, 0], pale);
      if (detail === 0) continue;
      flank(out, 'wall', s * PIN, end - d * 0.02, end, roofAt(PIN), TOP, s, cream);
    }
    face(out, 'trim', [[0, 8.03, F - 0.25], [s * PIN, 8.03, F - 0.25], [s * PIN, 8.03, F], [0, 8.03, F]], [0, 1, 0], pale);
  }
}

function porch(out, detail) {
  // the wide sloping hood, its slanting side walls, and the flat piece in front
  face(out, 'trim', [[-PIN, 8.03, F], [PIN, 8.03, F], [A, 5.92, Q], [-A, 5.92, Q]], [0, 1, 0], white);
  face(out, 'trim', [[-A, 5.92, Q], [A, 5.92, Q], [A, 5.92, P], [-A, 5.92, P]], [0, 1, 0], white);
  for (const s of [-1, 1]) {
    wall(out, 'wall', [s * PIN, F], [s * A, Q], LOW, [8.03, 5.92], [s, 1], cream);
    flank(out, 'wall', s * A, Q, P, LOW, 5.92, s, cream);
    front(out, 'wall', Math.min(s * O, s * A), Math.max(s * O, s * A), LOW, 5.92, P, cream);
  }
  front(out, 'wall', -O, O, 4.75, 5.92, P, cream);
  front(out, 'wall', -O, O, 3.31, 4.75, P - 0.14, cream);
  if (detail > 0) face(out, 'wall', [[-O, 4.75, P - 0.14], [O, 4.75, P - 0.14], [O, 4.75, P], [-O, 4.75, P]], [0, -1, 0], cream);
  // inside
  const back = F + 1;
  for (const s of [-1, 1]) {
    flank(out, 'wall', s * O, P - 0.6, P, 0, 3.31, -s, timber);
    if (detail > 0) flank(out, 'wall', s * O, P - 0.14, P, 3.31, 4.75, -s, cream);
    flank(out, 'wall', s * O, back, P - 0.6, 0, 3.31, -s, brown);
  }
  face(out, 'wall', [[-O, 3.31, back], [O, 3.31, back], [O, 3.31, P - 0.14], [-O, 3.31, P - 0.14]], [0, -1, 0], cream);
  front(out, 'wall', -O, O, 0, 3.31, back, brown);
  if (detail > 0) for (const x of [-2.7, 0, 2.7]) front(out, 'glass', x - 1, x + 1, 0.02, 2.6, back + 0.05, dark);
  if (detail > 1) for (const x of [-1.9, 1.9]) post(out, 'wall', x, F + 3.5, 0.45, 0, 3.31, timber);
}

function forecourt(out, detail) {
  const z = F + 12.4;
  level(out, 'base', [[-5.8, F], [-5.8, z], [4.2, z], [8.8, F + 8], [8.8, F + 3], [16.45, F + 3], [16.45, F]], 0, paving);
  flank(out, 'base', -5.8, F, F + 9, LOW, 0, -1, soil);
  // paved slope down to the left
  face(out, 'base', [[-5.8, 0, F + 9], [-5.8, 0, z], [-8.8, -0.75, z], [-8.8, -0.75, F + 9]], [0, 1, 0], paving);
  front(out, 'base', -8.8, -5.8, LOW, [-0.75, 0], z, soil);
  front(out, 'base', -8.8, -5.8, LOW, [-0.75, 0], F + 9, soil, -1);
  flank(out, 'base', -8.8, F + 9, z, LOW, -0.75, -1, soil);
  flank(out, 'base', 8.8, F + 3, F + 8, LOW, 0, 1, soil);
  front(out, 'base', 8.8, 16.45, LOW, 0, F + 3, soil);
  flank(out, 'base', 16.45, F, F + 3, LOW, 0, 1, soil);
  // five steps, with a bend on the right
  const n = [4.4 / 6.365, 4.6 / 6.365],
    bend = (1 - n[1]) / n[0],
    line = (o) => [[-5.8, z + o], [4.2 + o * bend, z + o], [8.8 + o * n[0], F + 8 + o * n[1]]];
  const count = detail > 0 ? 5 : 1,
    tread = 0.34,
    rise = 0.75 / count;
  for (let k = 1; k <= count; k++) {
    const a = line((k - 1) * tread),
      b = line(k * tread),
      y = -rise * (k - 1),
      last = k === count;
    for (const i of [0, 1]) {
      const look = i ? n : [0, 1];
      wall(out, 'trim', a[i], a[i + 1], last ? LOW : y - rise, y, look, last ? soil : riser);
      if (!last) face(out, 'base', [[a[i][0], y - rise, a[i][1]], [a[i + 1][0], y - rise, a[i + 1][1]], [b[i + 1][0], y - rise, b[i + 1][1]], [b[i][0], y - rise, b[i][1]]], [0, 1, 0], paving);
    }
    if (last) continue;
    wall(out, 'trim', a[0], b[0], LOW, y - rise, [-1, 0], riser);
    wall(out, 'trim', a[2], b[2], LOW, y - rise, [n[1], -n[0]], riser);
  }
}

/** Low gallery along the left side, open to the side parking. */
function gallery(out, detail) {
  const x = -13.1,
    wallAt = -half(3.42),
    z1 = F - 1;
  face(out, 'roof', [[x, 3.42, R], [x, 3.42, z1], [wallAt, 3.42, z1], [wallAt, 3.42, R]], [0, 1, 0], flat);
  flank(out, 'wall', x, R, z1, 2.06, 3.42, -1, pale);
  face(out, 'wall', [[x, 2.06, R], [x, 2.06, z1], [-half(2.06), 2.06, z1], [-half(2.06), 2.06, R]], [0, -1, 0], cream);
  face(out, 'base', [[x - 0.2, 0, R], [x - 0.2, 0, F + 4.3], [-half(0), 0, F + 4.3], [-half(0), 0, R]], [0, 1, 0], paving);
  flank(out, 'base', x - 0.2, R, F + 4.3, LOW, 0, -1, soil);
  face(out, 'wall', [[x - 0.2, LOW, R], [-half(LOW), LOW, R], [-half(3.42), 3.42, R], [x, 3.42, R], [x, 0, R], [x - 0.2, 0, R]], [0, 0, -1], cream);
  front(out, 'wall', x, -half(0), 0, 2.06, R + 0.2, cream);
  flank(out, 'wall', x, R, R + 0.3, 0, 2.06, -1, cream);
  const count = detail > 1 ? 10 : detail > 0 ? 5 : 0;
  for (let i = 1; i <= count; i++) post(out, 'wall', x + 0.2, R + (i * (z1 - R - 0.3)) / count, 0.36, 0, 2.06, timber);
  if (detail > 0)
    for (let i = 0; i < 5; i++) {
      // doors of the hall behind the gallery
      const c = R + 4.8 + i * 9.6;
      lean(out, 'glass', -1, c - 1.3, c + 1.3, 0.02, 1.95, brown, 0.05);
    }
  if (detail > 0)
    for (let k = 0; k < 4; k++) {
      const a = x - 0.2 - k * 0.32,
        y = -0.18 * (k + 1);
      face(out, 'base', [[a, y, R + 6], [a, y, F - 8], [a - 0.32, y, F - 8], [a - 0.32, y, R + 6]], [0, 1, 0], paving);
      flank(out, 'trim', a - 0.32, R + 6, F - 8, k === 3 ? LOW : y - 0.18, y, -1, riser);
      for (const [z, d] of [[R + 6, -1], [F - 8, 1]]) front(out, 'trim', a - 0.32, a, LOW, y, z, soil, d);
    }
}

/** Small prow-shaped chapel beside the porch, under a sloping roof of broken tiles. */
function chapel(out, detail) {
  const y = (x) => 3.42 - 0.31 * (x + 14.6),
    ring = [[-14.6, F - 7], [-14.6, F + 5.8], [-10.3, F + 9.6], [-6.1, F + 6.2], [-6.2, F + 3], [-8.9, F - 0.2], [-10.6, F - 0.2], [-10.6, F - 1], [-13.05, F - 1], [-13.05, F - 7]];
  // where the roof meets the gallery front it stays just under its flat roof
  level(out, 'stone', ring, (x) => y(x), tile);
  level(out, 'wall', ring, (x) => y(x) - 0.22, cream, -1);
  for (const [i, look] of [[0, [-1, 0]], [1, [-0.66, 0.75]], [2, [0.63, 0.78]], [3, [1, 0]], [9, [0, -1]]]) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    wall(out, 'stone', a, b, [y(a[0]) - 0.22, y(b[0]) - 0.22], [y(a[0]), y(b[0])], look, tile);
  }
  const p = [[-13.1, F + 4.4], [-10.3, F + 8.5], [-8.7, F + 6], [-7.7, F + 1.2]];
  for (const [i, look] of [[0, [-0.83, 0.56]], [1, [0.84, 0.54]], [2, [0.98, -0.2]]]) {
    const [a, b] = [p[i], p[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      at = (t, o) => [a[0] + u[0] * t + look[0] * o, a[1] + u[1] * t + look[1] * o];
    wall(out, 'stone', a, b, LOW, -0.35, look, tile);
    wall(out, 'wall', a, b, -0.35, [y(a[0]) - 0.2, y(b[0]) - 0.2], look, cream);
    if (detail === 0 || i === 2) continue;
    // one arched window in each front
    const c = i ? l * 0.5 : l * 0.56,
      r = 0.52,
      arc = Array.from({ length: detail > 1 ? 9 : 5 }, (_, k, q = detail > 1 ? 8 : 4) => [c + r * Math.cos((Math.PI * k) / q), 0.72 + r * Math.sin((Math.PI * k) / q)]);
    const pane = (grow, o) => [[c - r - grow, -0.95], [c + r + grow, -0.95], ...arc.map(([t, h]) => [t + ((t - c) / r) * grow, h + ((h - 0.72) / r) * grow])].map(([t, h]) => [at(t, o)[0], h, at(t, o)[1]]);
    face(out, 'trim', pane(0.12, 0.04), [look[0], 0, look[1]], pale);
    face(out, 'glass', pane(0, 0.08), [look[0], 0, look[1]], dark);
  }
  // back wall towards the gallery
  wall(out, 'wall', p[0], [-6.9, F + 2.1], LOW, [y(p[0][0]) - 0.2, y(-6.9) - 0.2], [-0.35, -0.94], cream);
  // brown end column of the gallery
  if (detail > 0) post(out, 'wall', -13.35, F + 4, 0.5, LOW, 2.7, timber);
}

/** Low wing on the right, up to the corner of the next building. */
function wing(out, detail) {
  const x1 = 16.45,
    z0 = F - 12,
    x0 = half(3.42),
    zi = F - 1.6;
  face(out, 'roof', [[x0, 3.42, z0], [x0, 3.42, F], [x1, 3.42, F], [x1, 3.42, z0]], [0, 1, 0], flat);
  face(out, 'wall', [[half(1.96), 1.96, F], [x1, 1.96, F], [x1, 3.42, F], [x0, 3.42, F]], [0, 0, 1], cream);
  flank(out, 'wall', x1, z0, F, LOW, 3.42, 1, cream);
  face(out, 'wall', [[half(LOW), LOW, z0], [x1, LOW, z0], [x1, 3.42, z0], [x0, 3.42, z0]], [0, 0, -1], cream);
  face(out, 'wall', [[half(1.96), 1.96, zi], [x1, 1.96, zi], [x1, 1.96, F], [half(1.96), 1.96, F]], [0, -1, 0], cream);
  face(out, 'base', [[half(0), 0, zi], [x1, 0, zi], [x1, 0, F], [half(0), 0, F]], [0, 1, 0], paving);
  face(out, 'wall', [[half(0), 0, zi], [x1, 0, zi], [x1, 1.96, zi], [half(1.96), 1.96, zi]], [0, 0, 1], brown);
  flank(out, 'wall', x1 - 0.02, zi, F, 0, 1.96, -1, timber);
  if (detail > 0) for (let i = 0; i < 3; i++) front(out, 'glass', 11.4 + i * 0.95, 12.25 + i * 0.95, 0.8, 1.7, zi + 0.04, dark);
}

function build(out, detail) {
  hall(out, detail);
  porch(out, detail);
  forecourt(out, detail);
  gallery(out, detail);
  chapel(out, detail);
  wing(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
