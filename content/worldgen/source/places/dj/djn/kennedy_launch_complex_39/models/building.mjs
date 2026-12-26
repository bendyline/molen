/**
 * The Launch Control Center of Launch Complex 39 at Kennedy Space Center (drawings by Urbahn, Roberts, Seelye and Moran, 1963): the
 * long white block beside the Vehicle Assembly Building from which the Apollo, Shuttle and Artemis flights were launched, with
 * the slanting windows of its firing rooms turned to the pads.
 *
 * Frame (footprint.json): +X runs along the building to the south-east, -Z looks north-east over the crawlerway to the pads,
 * +Z to the car parks. Y = 0 is the pavement. Heights and the slopes of the front come from the 2018 airborne laser survey,
 * floors from the drawings of 1963 in the Historic American Engineering Record, windows and stairs from photographs. The Vehicle
 * Assembly Building itself is a model of its own; the closed bridge to it is drawn here. One recipe draws four levels.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_corrugated', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const WHITE = rgb('e9e9e5'),
  WHITE2 = rgb('d8d9d6'),
  ROOF = rgb('cfd1d0'),
  SIDING = rgb('9ea3a6'),
  BRIDGE = rgb('d3d5d3'),
  DARK = rgb('2b2c2e'),
  PANE = rgb('1c2430'),
  LINE = rgb('7d8792'),
  LOUVER = rgb('55585b'),
  RAIL = rgb('b9bcbd');

const [X0, X1] = [-69, 46.4],
  FLOOR1 = 4.9,
  FLOOR2 = 11.6,
  TOP = 24,
  SOUTH = 21.6;
/** The front as [z, y] from the foot of the overhang over the nose to the roof: of the firing rooms, and of the lift lobbies between. */
const BIG = [[-28.4, FLOOR2], [-33.5, 13.9], [-28.6, TOP]],
  SMALL = [[-28.4, FLOOR2], [-31.4, 13.5], [-27.6, 21.7]];
const NOTCHES = [[-43, -35.4], [14, 21.4]];

/** A length of the front between two x: overhang, slope and roof edge. */
function front(out, detail, x0, x1, line, back) {
  const [a, b, c] = line;
  face(out, 'stone', [[x0, a[1], a[0]], [x1, a[1], a[0]], [x1, b[1], b[0]], [x0, b[1], b[0]]], [0, -1, -0.45], WHITE2);
  face(out, 'stone', [[x0, b[1], b[0]], [x1, b[1], b[0]], [x1, c[1], c[0]], [x0, c[1], c[0]]], [0, 0.45, -1], WHITE);
  face(out, 'stone', [[x0, c[1], c[0]], [x1, c[1], c[0]], [x1, c[1], back], [x0, c[1], back]], UP, ROOF);
}
/** Dark glass on the slope between two x, in panes. */
function slope(out, detail, x0, x1, line, cols, rows) {
  const [, b, c] = line,
    l = Math.hypot(c[0] - b[0], c[1] - b[1]),
    n = [0, (b[0] - c[0]) / -l, -(c[1] - b[1]) / l];
  const p = (x, t, d) => [x, b[1] + (c[1] - b[1]) * t + n[1] * d, b[0] + (c[0] - b[0]) * t + n[2] * d];
  const quad = (slot, u, U, t, T, d, color) => face(out, slot, [p(u, t, d), p(U, t, d), p(U, T, d), p(u, T, d)], n, color);
  const [t0, t1] = [0.13, 0.9];
  quad('glass', x0, x1, t0, t1, 0.1, PANE);
  if (detail < 2) return;
  const w = detail > 2 ? 0.09 : 0.14;
  for (const i of range(cols + 1)) quad('metal', x0 + ((x1 - x0) * i) / cols - w, x0 + ((x1 - x0) * i) / cols + w, t0, t1, 0.18, LINE);
  for (const i of range(rows + 1)) quad('metal', x0, x1, t0 + ((t1 - t0) * i) / rows - w / l, t0 + ((t1 - t0) * i) / rows + w / l, 0.18, LINE);
}

/** A concrete stair climbing the gable in zigzag; `s` is the way out from the wall at x. */
function stair(out, detail, x, s, z0, z1) {
  const w = 3.6,
    mid = (z0 + z1) / 2,
    fly = 1.15;
  block(out, 'stone', Math.min(x, x + s * w), mid - 0.5, Math.max(x, x + s * w), mid + 0.5, -0.8, 19.2, WHITE2);
  if (detail < 1) return;
  const n = 6,
    rise = 19 / n;
  const X = [x + s * 0.05, x + s * (w + 0.6)];
  for (const i of range(n)) {
    const up = i % 2 ? 1 : -1;
    const [a, b] = up > 0 ? [z0, z1] : [z1, z0];
    const y = 0.6 + rise * i,
      Y = y + rise;
    const m = a + (b - a) * 0.3,
      M = a + (b - a) * 0.75;
    // Landing, flight, landing: a band folded twice.
    const low = [[a, y], [m, y], [M, Y], [b, Y]];
    for (let k = 0; k < 3; k++) {
      const [p, q] = [low[k], low[k + 1]];
      for (const [px, dx] of [[X[1], s], [X[0], -s]]) face(out, 'stone', [[px, p[1], p[0]], [px, q[1], q[0]], [px, q[1] + fly, q[0]], [px, p[1] + fly, p[0]]], [dx, 0, 0], WHITE);
      face(out, 'stone', [[X[0], p[1], p[0]], [X[1], p[1], p[0]], [X[1], q[1], q[0]], [X[0], q[1], q[0]]], [0, -1, 0], WHITE2);
      face(out, 'stone', [[X[0], p[1] + fly, p[0]], [X[1], p[1] + fly, p[0]], [X[1], q[1] + fly, q[0]], [X[0], q[1] + fly, q[0]]], UP, detail > 1 ? RAIL : WHITE2);
    }
    for (const [z, h, d] of [[a, y, -1], [b, Y, 1]]) face(out, 'stone', [[X[0], h, z], [X[1], h, z], [X[1], h + fly, z], [X[0], h + fly, z]], [0, 0, d * Math.sign(b - a)], WHITE);
  }
}

/** The closed bridge to the assembly building on two pylons. */
function bridge(out, detail) {
  const [a, b] = [[-68.6, 19.7], [-109.2, 12]],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
    v = [-u[1], u[0]];
  const at = (s, d) => [a[0] + u[0] * s + v[0] * d, a[1] + u[1] * s + v[1] * d];
  const box2 = (slot, s0, s1, d0, d1, y, Y, color, bottom = true) => extrude(out, slot, [at(s0, d0), at(s1, d0), at(s1, d1), at(s0, d1)], y, Y, color, { bottom });
  box2('metal', -1, l, -1.95, 1.95, 8.6, 16.4, BRIDGE);
  if (detail < 1) return;
  for (const s of [8.4, 31.4]) for (const d of [-2.5, 2.5]) box2('stone', s - 0.6, s + 0.6, d - 0.55, d + 0.55, -0.8, 18, WHITE, false);
  if (detail < 2) return;
  for (const side of [-1, 1]) {
    const F = facade(at(0, side * 1.95), side > 0 ? [-u[0], -u[1]] : u);
    const k = side > 0 ? -1 : 1;
    const strip = (s, S, y, Y, d, color, slot) => flat(out, slot, F, Math.min(k * s, k * S), Math.max(k * s, k * S), y, Y, d, color);
    for (const s of [4.4, 12.2, 27.4, 35.6]) strip(s - 0.35, s + 0.35, 12.4, 15.4, 0.08, DARK, 'glass');
    strip(16.5, 22.9, 12.4, 15.4, 0.1, WHITE2, 'metal');
    if (detail > 2) for (const s of [16.5, 22.9]) strip(s - 0.3, s + 0.3, 12.4, 15.4, 0.16, DARK, 'glass');
  }
  if (detail > 2) box2('metal', -0.5, l, -2.1, 2.1, 8.2, 8.7, LOUVER);
}

function roof(out, detail) {
  if (detail < 1) return;
  const box = (x0, z0, x1, z1, y, Y, color, slot = 'stone') => block(out, slot, x0, z0, x1, z1, y, Y, color);
  // Stair house and lift houses.
  box(-10.6, 12.8, -5.4, 17, 17.2, 25.2, WHITE);
  box(-46.6, -15.4, -32.6, -11.6, TOP - 0.1, 24.5, ROOF);
  if (detail < 2) return;
  box(14, -15.4, 21.4, -11.6, TOP - 0.1, 24.4, ROOF);
  box(-10.9, -28, -10.3, 13, TOP - 0.1, 24.2, WHITE2);
  // Edge of the roof.
  for (const [x0, x1] of [[X0, NOTCHES[0][0]], [NOTCHES[0][1], NOTCHES[1][0]], [NOTCHES[1][1], X1]]) box(x0, -28.6, x1, -28.1, TOP - 0.1, 24.3, WHITE);
  // Antennas at the corner toward the pads.
  const n = detail > 2 ? 10 : 6;
  for (const [x, z, r] of [[40, -26.4, 1], [43.6, -23, 1.1], [44.4, -26.6, 0.9]]) {
    lathe(out, 'metal', [x, z], [[TOP, 0.22, 0.22], [25.6, 0.16, 0.16]], 5, RAIL);
    // A dish looking south-east.
    const c = [x + 0.3, 26.4, z],
      t = 0.7;
    const rim = range(n).map((i) => {
      const a = (i * 2 * Math.PI) / n;
      return [c[0] + 0.45 + r * Math.sin(a) * 0 + r * Math.cos(a) * -Math.sin(t) * 0.9, c[1] + r * Math.cos(a) * Math.cos(t), c[2] + r * Math.sin(a)];
    });
    for (const i of range(n)) {
      face(out, 'stone', [c, rim[i], rim[(i + 1) % n]], [1, 0.8, 0], WHITE);
      face(out, 'stone', [c, rim[i], rim[(i + 1) % n]], [-1, -0.8, 0], WHITE2);
    }
  }
  for (const [x, z, h] of [[38.2, -21, 34], [45.6, -19.5, 33], [-39.2, -21.2, 27.5], [17.7, -21.2, 27.5]]) lathe(out, 'metal', [x, z], [[TOP - 0.1, 0.16, 0.16], [h, 0.1, 0.1]], 4, RAIL);
}

function build(out, detail) {
  // Ground floor in the shade, second floor of ribbed metal, columns before both.
  block(out, 'glass', X0 + 4.5, -23.6, X1 - 4.5, SOUTH - 3.4, -1.2, FLOOR1 + 0.1, DARK, { top: false });
  if (!detail) {
    block(out, 'metal', X0 + 0.5, -27.6, X1 - 0.5, 19, FLOOR1, FLOOR2 + 0.1, SIDING, { top: false, bottom: true });
  } else {
    block(out, 'metal', X0 + 0.7, -27.3, X1 - 0.7, 19, FLOOR1, FLOOR2 + 0.1, SIDING, { top: false, bottom: true });
    const w = 0.55,
      foot = detail > 2 ? 0.8 : -0.6;
    const col = (x, z) => {
      block(out, 'stone', x - w, z - w, x + w, z + w, foot, FLOOR2 + 0.05, WHITE, { top: false });
      if (detail > 2) block(out, 'stone', x - w - 0.18, z - w - 0.18, x + w + 0.18, z + w + 0.18, -0.6, 0.85, LOUVER);
    };
    const n = 16,
      step = (X1 - X0 - 1.4) / n;
    for (const i of range(n + 1)) if (detail > 1 || i % 2 === 0) col(X0 + 0.7 + step * i, -27.6);
    const m = 6;
    for (const x of [X0 + 0.5, X1 - 0.5]) for (const i of range(m)) if (detail > 1 || i % 2 === 1 || i === m - 1) col(x, -27.6 + (7.8 * (i + 1) * 5.75) / 6);
    if (detail > 1) for (const i of range(n + 1)) if (i % 2 === 0) block(out, 'stone', X0 + 0.7 + step * i - 0.45, SOUTH - 1.6, X0 + 0.7 + step * i + 0.45, SOUTH - 0.7, -0.6, FLOOR1 + 0.1, WHITE, { top: false });
  }
  // South front from the second floor up: long middle, higher ends.
  const [w0, w1] = [-51.4, 30];
  block(out, 'stone', X0, 12.6, X1, SOUTH, FLOOR1 - 0.2, 17.4, WHITE, { bottom: true, topColor: ROOF });
  for (const [a, b] of [[X0, w0], [w1, X1]]) block(out, 'stone', a, 1.6, b, SOUTH, 11.5, 20.9, WHITE, { topColor: ROOF, bottom: true });
  block(out, 'stone', w0 - 0.5, 1, w1 + 0.5, 13.4, 17.2, TOP, WHITE, { top: false });
  // The upper floors: gables with the nose of the front.
  const [T0, T1] = [X0, X1];
  for (const [x, d] of [[T0, -1], [T1, 1]]) {
    face(out, 'stone', [[x, FLOOR2, 17.6], [x, FLOOR2, BIG[0][0]], [x, BIG[1][1], BIG[1][0]], [x, 17.4, BIG[1][0] + (3.5 / 10.1) * 4.9], [x, 17.4, 17.6]], [d, 0, 0], WHITE);
    face(out, 'stone', [[x, 17.4, BIG[1][0] + (3.5 / 10.1) * 4.9], [x, TOP, BIG[2][0]], [x, TOP, 1.7], [x, 17.4, 1.7]], [d, 0, 0], WHITE);
  }
  face(out, 'stone', [[X0, TOP, 1.7], [w0 - 0.5, TOP, 1.7], [w0 - 0.5, 20, 1.7], [X0, 20, 1.7]], [0, 0, 1], WHITE);
  face(out, 'stone', [[w1 + 0.5, TOP, 1.7], [X1, TOP, 1.7], [X1, 20, 1.7], [w1 + 0.5, 20, 1.7]], [0, 0, 1], WHITE);
  // Underside of the upper floors, over the columns.
  if (detail) face(out, 'stone', [[X0, FLOOR2, BIG[0][0]], [X1, FLOOR2, BIG[0][0]], [X1, FLOOR2, 17.6], [X0, FLOOR2, 17.6]], [0, -1, 0], WHITE2);
  // Roof behind the front, one plane in strips.
  const zr = -21.6;
  face(out, 'stone', [[X0, TOP, zr], [X1, TOP, zr], [X1, TOP, 1.7], [X0, TOP, 1.7]], UP, ROOF);
  face(out, 'stone', [[w0 - 0.5, TOP, 1.7], [w1 + 0.5, TOP, 1.7], [w1 + 0.5, TOP, 13.4], [w0 - 0.5, TOP, 13.4]], UP, ROOF);
  const parts = [[X0, NOTCHES[0][0], BIG], [...NOTCHES[0], SMALL], [NOTCHES[0][1], NOTCHES[1][0], BIG], [...NOTCHES[1], SMALL], [NOTCHES[1][1], X1, BIG]];
  if (!detail) {
    front(out, 0, X0, X1, BIG, zr);
    for (const [a, b] of [[X0 + 1.6, -44.4], [-34, 12.6], [22.8, X1 - 1.6]]) slope(out, 0, a, b, BIG);
    bridge(out, detail);
    return;
  }
  for (const [a, b, line] of parts) {
    front(out, detail, a, b, line, zr);
    if (line === SMALL) {
      face(out, 'stone', [[a, 21.7, zr], [b, 21.7, zr], [b, TOP, zr], [a, TOP, zr]], [0, 0, -1], WHITE2);
      slope(out, detail, a + 1, b - 1, SMALL, 4, 5);
      // Cheeks of the rooms on both sides.
      for (const [x, d] of [[a, 1], [b, -1]]) {
        face(out, 'stone', [[x, FLOOR2, BIG[0][0]], [x, BIG[1][1], BIG[1][0]], [x, TOP, BIG[2][0]], [x, 21.7, SMALL[2][0]], [x, SMALL[1][1], SMALL[1][0]]], [d, 0, 0], WHITE);
        face(out, 'stone', [[x, 21.7, SMALL[2][0]], [x, TOP, BIG[2][0]], [x, TOP, zr], [x, 21.7, zr]], [d, 0, 0], WHITE);
      }
    } else if (b - a > 40) {
      const m = (a + b) / 2;
      slope(out, detail, a + 1.4, m - 0.4, BIG, 14, 7);
      slope(out, detail, m + 0.4, b - 1.4, BIG, 14, 7);
    } else slope(out, detail, a + 1.6, b - 1.6, BIG, 13, 7);
  }
  // Windows behind the roof terrace and slits in the south wall.
  const S = facade([0, 13.4], [1, 0]);
  if (detail < 2) flat(out, 'glass', S, -50, 29, 18.4, 22.4, 0.1, DARK);
  else {
    const n = 11;
    for (const i of range(n)) {
      const [a, b] = [-50.6 + (80 * i) / n, -50.6 + (80 * (i + 1)) / n - 1];
      if (b > -10.6 && a < -5.4) continue;
      flat(out, 'glass', S, a, b, 18.3, 22.4, 0.1, DARK);
      if (detail > 2) for (const k of [1, 2]) flat(out, 'metal', S, a + ((b - a) * k) / 3 - 0.1, a + ((b - a) * k) / 3 + 0.1, 18.3, 22.4, 0.18, RAIL);
    }
    const G = facade([0, SOUTH], [1, 0]);
    const slit = (x, y) => flat(out, 'glass', G, x - 0.32, x + 0.32, y, y + 2.6, 0.08, DARK);
    for (const i of range(20)) if (detail > 2 || i % 2 === 0) slit(-66.4 + i * 5.85, 12.7);
    for (const x of [-66.4, -60.5, -54.7, 33.1, 38.9, 44.8]) slit(x, 17.1);
    // Rail round the terrace.
    if (detail > 2) {
      flat(out, 'metal', facade([0, SOUTH - 0.4], [1, 0]), w0, w1, 18.4, 18.55, 0, RAIL);
      flat(out, 'metal', facade([0, SOUTH - 0.4], [-1, 0]), -w1, -w0, 18.4, 18.55, 0, RAIL);
      for (const i of range(28)) block(out, 'metal', w0 + 1 + i * 2.95, SOUTH - 0.48, w0 + 1.12 + i * 2.95, SOUTH - 0.34, 17.4, 18.5, RAIL, { top: false });
    }
  }
  if (detail > 2) for (const [x, w] of [[X0, facade([X0, 0], [0, 1])], [X1, facade([X1, 0], [0, -1])]]) {
    // Joints between the cast floors.
    const k = x < 0 ? 1 : -1;
    for (const y of [17.4]) flat(out, 'stone', w, Math.min(k * -31, k * 17), Math.max(k * -31, k * 17), y - 0.07, y + 0.07, 0.05, WHITE2);
  }
  stair(out, detail, X1, 1, -9.6, 0.6);
  stair(out, detail, X0, -1, -8, 2);
  bridge(out, detail);
  roof(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['glass'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
