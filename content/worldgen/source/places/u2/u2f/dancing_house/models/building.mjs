/**
 * Dancing House in Prague (Vlado Milunić and Frank Gehry, 1992-96): on the corner of the embankment a plastered drum
 * that widens upwards under a wire-mesh dome ("Fred"), leaning against it a pinched glass tower with a flared skirt on
 * splayed legs ("Ginger"), and along the river a wing with staggered windows and wavy mouldings.
 *
 * Frame (footprint.json): +Z looks over the river, +X runs along the embankment to the neighbouring house, -X is
 * Jiráskovo square. Plan: OpenStreetMap parts. Heights: a view square to the river front scaled to the mapped wing.
 * `BODY` is the block behind both towers, `drum` and `skirt` give a point on the plaster and the glass tower at any
 * height; every window is a box standing out of the wall. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// -------------------------------------------------------------------------------------- vocabulary
const pick = (detail, ...values) => values[detail];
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
const UP = [0, 1, 0],
  DOWN = [0, -1, 0];
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
  quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
}

/** Walls along an open run of plan points (outside on the side wallFace looks). */
function wallRun(out, slot, points, y, Y, color) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
  }
}

/** Moves a path outward by `d` metres, mitring its corners (rings run counterclockwise from above). */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}

/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const [a, b, c, e] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, rise, steps) {
  const head = Math.abs(rise - half) < 0.01 ? roundArch(half, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A hipped or mansard roof: [x0, z0, x1, z1] at y drawn in to another rectangle at Y. */
function mansard(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = 'copper', topColor = color, dark = color } = {}) {
  quad4(out, slot, [x0, y, z1], [x1, y, z1], [a1, Y, b1], [a0, Y, b1], color);
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [a0, Y, b0], [a1, Y, b0], color);
  quad4(out, slot, [x1, y, z1], [x1, y, z0], [a1, Y, b0], [a1, Y, b1], dark);
  quad4(out, slot, [x0, y, z0], [x0, y, z1], [a0, Y, b1], [a0, Y, b0], dark);
  if (a1 - a0 > 0.01 && b1 - b0 > 0.01) quad4(out, top, [a0, Y, b1], [a1, Y, b1], [a1, Y, b0], [a0, Y, b0], topColor);
}

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.93 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const WHITE = rgb('ece9e1'),
  SHADE = rgb('cfcbc1'),
  LINE = rgb('bdb9af'),
  CONCRETE = rgb('d3cec4'),
  DECK = rgb('8a6f5f');
const FRAME = rgb('828d93'),
  SASH = rgb('c4cbcc'),
  FIN = rgb('5b6a6d'),
  ZINC = rgb('9aa5a8'),
  ZINCD = rgb('828d90'),
  MESH = rgb('a5a497'),
  MESHD = rgb('7f7d74');
const PANE = [rgb('3f646c'), rgb('48727a'), rgb('375861')],
  SHOP = rgb('2f4a47'),
  SHOPL = rgb('46665f');
const CURTAIN = [rgb('86a9ac'), rgb('93b4b4'), rgb('789da5'), rgb('9dbbb8')],
  FLOOR = [rgb('b4c7c3'), rgb('c0cfc9')];

const rad = Math.PI / 180;
const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, t) => a + (b - a) * t;
/** Reads a table of [height, ...values] at one height, smoothly. */
function read(table, y) {
  let i = 0;
  while (i + 2 < table.length && y > table[i + 1][0]) i++;
  const [a, b] = [table[i], table[i + 1]];
  const t = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0])));
  const [p, q] = [table[Math.max(0, i - 1)], table[Math.min(table.length - 1, i + 2)]];
  return a.slice(1).map((v, k) => {
    const h = b[0] - a[0],
      m = ((b[k + 1] - p[k + 1]) / (b[0] - p[0])) * h,
      n = ((q[k + 1] - v) / (q[0] - a[0])) * h;
    return (2 * Math.pow(t, 3) - 3 * t * t + 1) * v + (Math.pow(t, 3) - 2 * t * t + t) * m + (3 * t * t - 2 * Math.pow(t, 3)) * b[k + 1] + (Math.pow(t, 3) - t * t) * n;
  });
}

/** The river front of the wing, left to right, with the height of its waved top. */
const FRONT = [[-7.3, 2.9, 24.9], [-4.9, 4.2, 24.95], [-2.4, 5.5, 25.3], [0.2, 6.45, 25.4], [2.9, 6.85, 25.2], [5.6, 6.95, 25], [8.5, 6.8, 24.9], [11.5, 6.7, 24.95], [15.2, 6.9, 25]];
/** The rest of the block: party wall, courtyard, party wall, and the side towards the square. */
const REST = [[15.2, 6.9], [15.7, -11.3], [10.4, -11.5], [8.8, -11.8], [7.5, -12.8], [7, -13.6], [6.8, -16], [-10.8, -15.2], [-10.8, -3.4]];
/** The set-back glass of the ground floor, which is also the front of the terrace storey. */
const BACK = [[-6, 1.2], [0.1, 1.7], [3.8, 2.9], [8.8, 3.1], [12.2, 3.7], [15.3, 4.7]];
const [SOFFIT, SOFFIT2, TERRACE] = [3.75, 6, 24.2];

// ------------------------------------------------------------------------------------------- windows

/** A window: a zinc box standing out of the wall, bevelled in to the glass, with a mullion and a transom. */
function window(out, F, u, y, w, h, detail, seed = 0) {
  const [a, b, c, e] = [u - w / 2, u + w / 2, y - h / 2, y + h / 2];
  const pane = PANE[(seed * 7 + Math.round(y)) % 3],
    t = 0.24;
  if (detail < 2) {
    if (detail) flat(out, 'metal', F, a, b, c, e, 0.14, FRAME);
    return flat(out, 'glass', F, a + (detail ? t : 0.1), b - (detail ? t : 0.1), c + 0.2, e - 0.2, detail ? 0.28 : 0.2, pane);
  }
  const d = 0.36;
  if (detail === 2) {
    stud(out, 'metal', F, a, b, c, e, -0.3, d, FRAME, { bottom: true });
    flat(out, 'glass', F, a + t, b - t, c + t, e - t, d + 0.05, pane);
    return flat(out, 'metal', F, u - 0.05, u + 0.05, c + t, e - t, d + 0.1, SASH);
  }
  const outer = [[a, c], [b, c], [b, e], [a, e]],
    inner = [[a + t, c + t], [b - t, c + t], [b - t, e - t], [a + t, e - t]];
  for (const i of range(4)) {
    const j = (i + 1) % 4;
    quad4(out, 'metal', F.P(...outer[i], d), F.P(...outer[j], d), F.P(...inner[j], d - 0.12), F.P(...inner[i], d - 0.12), i % 2 ? FRAME : ZINC);
    quad4(out, 'metal', F.P(...outer[i], -0.3), F.P(...outer[j], -0.3), F.P(...outer[j], d), F.P(...outer[i], d), i ? FRAME : ZINCD);
  }
  flat(out, 'glass', F, a + t, b - t, c + t, e - t, d - 0.12, pane);
  const top = seed % 2 ? c + t + (h - 2 * t) * 0.3 : e - t - (h - 2 * t) * 0.3;
  for (const v of [a + t + 0.04, u, b - t - 0.04]) flat(out, 'metal', F, v - 0.04, v + 0.04, c + t, e - t, d - 0.06, SASH);
  flat(out, 'metal', F, a + t, b - t, top - 0.04, top + 0.04, d - 0.05, SASH);
}

// ---------------------------------------------------------------------------------- the wing and its block

/** A point on the river front: s metres along, on the smooth plan, and the wall it lies on. */
function along(x) {
  let i = 0;
  while (i + 2 < FRONT.length && x > FRONT[i + 1][0]) i++;
  const F = wallFace(FRONT[i], FRONT[i + 1]);
  return [F, ((x - FRONT[i][0]) / (FRONT[i + 1][0] - FRONT[i][0])) * F.length];
}
const COLUMNS = [-5.4, -2.7, 0.45, 3.6, 6.65, 9.65, 12.65],
  ROWS = [22.2, 18.8, 15.4, 12.05, 8.85];

function block3(out, detail) {
  const front = detail > 1 ? FRONT : detail ? [0, 2, 3, 5, 8].map((i) => FRONT[i]) : [0, 3, 8].map((i) => FRONT[i]);
  const plan = front.map(([x, z]) => [x, z]);
  for (let i = 0; i + 1 < front.length; i++) {
    const [a, b] = [front[i], front[i + 1]];
    quad4(out, 'plaster', [a[0], SOFFIT, a[1]], [b[0], SOFFIT, b[1]], [b[0], b[2], b[1]], [a[0], a[2], a[1]], WHITE);
  }
  const top = 25;
  wallRun(out, 'plaster', REST.slice(0, 8), -1.2, top, WHITE);
  wallRun(out, 'plaster', REST.slice(7), SOFFIT2, top, WHITE);
  // Parapet, terrace and the flat roof behind it.
  const inner = offset(plan, -0.35, false);
  for (let i = 0; i + 1 < front.length; i++) {
    const [a, b, p, q] = [front[i], front[i + 1], inner[i], inner[i + 1]];
    if (detail > 1) quad4(out, 'plaster', [q[0], TERRACE, q[1]], [p[0], TERRACE, p[1]], [p[0], a[2], p[1]], [q[0], b[2], q[1]], SHADE);
    face(out, 'metal', [[a[0], a[2], a[1]], [b[0], b[2], b[1]], [q[0], b[2], q[1]], [p[0], a[2], p[1]]], UP, ZINC);
  }
  const y = detail > 1 ? TERRACE : 24.85;
  const deck = (...q) => face(out, 'roof', q.map(([x, z]) => [x, y, z]), UP, DECK);
  for (let i = 0; i + 1 < inner.length; i++) deck(inner[i], inner[i + 1], [inner[i + 1][0], 0.5], [inner[i][0], 0.5]);
  const flatRoof = (...q) => face(out, 'roof', q.map(([x, z]) => [x, top - 0.2, z]), UP, ZINCD);
  flatRoof([-10.8, 1.5], [15.3, 1.5], [15.7, -11.3], [8.8, -11.7]);
  flatRoof([-10.8, 1.5], [8.8, -11.7], [6.8, -16], [-10.8, -15.2]);
  if (detail > 1) sweep(out, 'metal', REST, [[0.02, top - 0.15], [0.1, top - 0.1], [0.1, top + 0.08], [-0.3, top + 0.08], [-0.3, top - 0.25]], ZINC, { closed: false });
  // Set-back ground floor under the wing and the drum.
  const shop = (path, Y) => {
    wallRun(out, 'glass', path, -1.2, Y, SHOP);
    if (detail < 2) return;
    for (let i = 0; i + 1 < path.length; i++) {
      const F = wallFace(path[i], path[i + 1]),
        n = Math.max(2, Math.round(F.length / 1.35));
      stud(out, 'metal', F, 0, F.length, -1.2, 0.25, 0, 0.08, FIN);
      for (const k of range(n + 1)) flat(out, 'metal', F, (k * F.length) / n - 0.05, (k * F.length) / n + 0.05, 0.2, Y, 0.09, FIN);
      flat(out, 'metal', F, 0, F.length, 2.3, 2.4, 0.1, FIN);
      if (Y > 5) flat(out, 'metal', F, 0, F.length, 4, 4.1, 0.1, FIN);
      if (detail === 3) for (const k of range(n)) if ((k * 5 + i) % 3 === 0) flat(out, 'glass', F, (k * F.length) / n + 0.05, ((k + 1) * F.length) / n - 0.05, 0.25, 2.3, 0.05, SHOPL);
    }
  };
  shop([[-10.8, -15.2], [-10.8, -3.4], [-7.3, 2.9]], SOFFIT2);
  wallRun(out, 'plaster', [[-7.3, 2.9], BACK[0]], -1.2, SOFFIT, SHADE);
  shop(BACK, SOFFIT);
  const under = [];
  for (const [i, [x, z]] of plan.entries()) under.push([x, z, i]);
  for (let i = 0; i + 1 < plan.length; i++) {
    const [p, q] = [plan[i], plan[i + 1]];
    face(out, 'plaster', [[p[0], SOFFIT, p[1]], [q[0], SOFFIT, q[1]], [q[0], SOFFIT, 1], [p[0], SOFFIT, 1]], DOWN, SHADE);
  }
  if (detail) for (const [x, z, r] of [[8.75, 5.6, 0.8], [1.6, 4.9, 0.8]]) lathe(out, 'plaster', [x, z], [[-1.2, r, r], [SOFFIT, r, r]], pick(detail, 4, 6, 8, 16), CONCRETE, { capTop: false });

  // Staggered windows; alternate columns of the middle rows sit lower.
  for (const [c, x] of COLUMNS.entries()) {
    const [F, u] = along(x);
    for (const [r, v] of ROWS.entries()) window(out, F, u, v - (r && c % 2 ? 0.5 : 0) + (r ? 0.12 : 0.02 * c), 1.72, 2.25, detail, r && c % 2);
    window(out, F, u, 5.4, 1.75, 1.7, detail, c);
  }
  const north = wallFace(REST[7], REST[8]);
  for (const [u, k] of [[1.3, 0], [4.1, 1]]) for (const [r, v] of ROWS.entries()) window(out, north, u, v - (r && k ? 0.45 : 0), 1.7, 2.2, detail, k);
  if (detail) {
    const court = wallFace(REST[1], REST[2]),
      step = wallFace(REST[5], REST[6]);
    for (const v of [...ROWS, 5.4]) {
      window(out, court, 2.6, v, 1.6, 1.9, detail, 1);
      window(out, step, 1.2, v, 1.4, 1.9, detail, 1);
    }
  }
  if (detail < 2) return;
  // Mouldings: two waves to a storey, livelier towards the top.
  const n = detail === 3 ? 22 : 8;
  const lines = detail === 3 ? range(13).map((i) => 23.4 - i * 1.64) : range(6).map((i) => 23.4 - i * 3.28);
  for (const v of lines) {
    const lift = 0.55 * Math.max(0, (v - 4) / 20);
    const at = (x) => {
      const [F, u] = along(x);
      return [F, u, v + lift * Math.sin((x + 6.6) * 0.62 - 1.6 + v * 0.35)];
    };
    for (const i of range(n)) {
      const [F, a, y0] = at(mix(-6.5, 15.15, i / n) + 1e-4),
        [G, b, y1] = at(mix(-6.5, 15.15, (i + 1) / n) - 1e-4);
      const w = 0.13,
        d = 0.09;
      quad4(out, 'plaster', F.P(a, y0, d), G.P(b, y1, d), G.P(b, y1 + w, -0.07), F.P(a, y0 + w, -0.07), WHITE);
      quad4(out, 'plaster', F.P(a, y0 - 0.07, -0.07), G.P(b, y1 - 0.07, -0.07), G.P(b, y1, d), F.P(a, y0, d), LINE);
    }
  }
}

/** The set-back top storeys: a bulging glass front that runs out into a curved zinc roof. */
function penthouse(out, detail) {
  const pts = [[-6.2, 1.1, 30.1], [-3, 1.4, 30.1], [0.1, 1.7, 29.9], [3.8, 2.9, 29.5], [6.4, 3, 29.2]];
  const use = detail > 1 ? pts : [pts[0], pts[2], pts[4]];
  const line = use.map(([x, z]) => [x, z]);
  const levels = [[0, 0], [0.45, 0.65], [0.8, 0.45], [1, -0.35]].filter((_, i) => detail > 1 || i % 3 === 0 || i === 1);
  const rings = levels.map(([t, d]) => offset(line, d, false).map(([x, z], i) => [x, mix(TERRACE - 0.1, use[i][2], t), z]));
  for (let k = 0; k + 1 < rings.length; k++)
    for (let i = 0; i + 1 < use.length; i++) {
      const [a, b, c, e] = [rings[k][i], rings[k][i + 1], rings[k + 1][i + 1], rings[k + 1][i]];
      const n = detail === 3 ? 3 : 1;
      for (const j of range(n)) {
        const m = (p, q, t) => p.map((v, h) => mix(v, q[h], t));
        const q = [m(a, b, j / n), m(a, b, (j + 1) / n), m(e, c, (j + 1) / n), m(e, c, j / n)];
        for (const three of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) face(out, 'glass', three, [0, 0.2, 1], (k + detail) % 2 ? CURTAIN[(i + j) % 4] : FLOOR[j % 2]);
        if (detail > 1) beam(out, 'metal', [q[0][0], q[0][1], q[0][2] + 0.1], [q[3][0], q[3][1], q[3][2] + 0.1], 0.09, 0.22, FIN);
      }
    }
  const head = rings.at(-1),
    foot = rings[0];
  // Zinc over the glass, falling back to the courtyard.
  for (let i = 0; i + 1 < use.length; i++) {
    const [a, b] = [head[i], head[i + 1]];
    face(out, 'roof', [a, b, [b[0], b[1] + 0.35, b[2] - 2.6], [a[0], a[1] + 0.35, a[2] - 2.6]], UP, ZINC);
    face(out, 'roof', [[a[0], a[1] + 0.35, a[2] - 2.6], [b[0], b[1] + 0.35, b[2] - 2.6], [b[0], 28.2, -5.5], [a[0], 28.2, -5.5]], UP, ZINCD);
  }
  // Its ends, then the lower part with a plain wall under a steep zinc slope.
  const side = (i, s, x) => {
    const loop = [...rings.map((r) => r[i]), [x, head[i][1] + 0.35, head[i][2] - 2.6], [x, 28.2, -5.5], [x, TERRACE, -5.5]].map((p) => [x, p[1], p[2]]);
    for (let k = 1; k + 1 < loop.length; k++) face(out, 'plaster', [loop[0], loop[k], loop[k + 1]], [s, 0, 0], WHITE);
  };
  side(0, -1, use[0][0]);
  side(use.length - 1, 1, use.at(-1)[0]);
  void foot;
  const [x0, x1] = [6.3, 15.4];
  const wall = [[x0, 2.6], [8.8, 2.8], [12.2, 3.4], [x1, 4.3]];
  wallRun(out, 'plaster', wall, TERRACE - 0.1, 26.2, WHITE);
  for (let i = 0; i + 1 < wall.length; i++) {
    const [p, q] = [wall[i], wall[i + 1]];
    const eave = 0.25;
    face(out, 'roof', [[p[0], 26.15, p[1] + eave], [q[0], 26.15, q[1] + eave], [q[0], 29, -0.4], [p[0], 29, -0.4]], [0, 1, 1], ZINC);
    face(out, 'roof', [[p[0], 26.15, p[1] + eave], [q[0], 26.15, q[1] + eave], [q[0], 26.15, q[1]], [p[0], 26.15, p[1]]], DOWN, ZINCD);
    if (detail === 3) for (const t of [0, 0.25, 0.5, 0.75]) beam(out, 'roof', [mix(p[0], q[0], t), 26.2, mix(p[1], q[1], t) + eave], [mix(p[0], q[0], t), 29.03, -0.4], 0.07, 0.12, ZINCD);
  }
  face(out, 'roof', [[x0, 29, -0.4], [x1, 29, -0.4], [x1, 28.2, -5.5], [x0, 28.2, -5.5]], UP, ZINCD);
  for (const [x, s] of [[x1, 1]]) for (const three of [[[x, TERRACE, 4.3], [x, 26.15, 4.55], [x, 29, -0.4]], [[x, TERRACE, 4.3], [x, 29, -0.4], [x, 28.2, -5.5]], [[x, TERRACE, 4.3], [x, 28.2, -5.5], [x, TERRACE, -5.5]]]) face(out, 'plaster', three, [s, 0, 0], WHITE);
  if (detail) {
    const F = wallFace(wall[1], wall[2]);
    flat(out, 'glass', F, 0.3, F.length - 0.3, TERRACE, 25.8, 0.12, SHOP);
  }
  wallRun(out, 'plaster', [[15.4, -5.5], [-6.2, -5.5]], 24.6, 28.25, WHITE);
  // Behind: a plastered storey under a zinc hood, seen beside the glass tower.
  block(out, 'plaster', -8, -14, 7, -5.4, 24.7, 26.6, WHITE);
  mansard(out, 'roof', [-8.1, -14.1, 7.1, -5.3], 26.6, [-7.7, -13.7, 6.7, -5.7], 28.5, ZINC, { top: 'roof', topColor: ZINCD, dark: ZINCD });
  block(out, 'plaster', 7, -10.5, 15.4, -5.4, 24.7, 28.2, WHITE);
  if (detail === 3) {
    for (const z of [-2.4, -3.2, -4]) lathe(out, 'metal', [13.2, z], [[28, 0.28, 0.28], [31.2, 0.28, 0.28]], 8, SASH);
    block(out, 'metal', 1, -4.6, 4.6, -2.6, 28.4, 30.9, ZINC);
    // Terrace rail.
    const rail = offset(FRONT.map(([x, z]) => [x, z]), -0.25, false);
    for (let i = 0; i + 1 < rail.length; i++) {
      const [a, b] = [rail[i], rail[i + 1]];
      beam(out, 'metal', [a[0], FRONT[i][2] + 0.45, a[1]], [b[0], FRONT[i + 1][2] + 0.45, b[1]], 0.07, 0.07, SASH);
      beam(out, 'metal', [b[0], FRONT[i + 1][2] - 0.1, b[1]], [b[0], FRONT[i + 1][2] + 0.45, b[1]], 0.07, 0.07, SASH);
    }
  }
}

// ----------------------------------------------------------------------------- "Fred", the plaster drum

const DRUM = [[6, -10.7, 1, 4.8], [8.5, -10.75, 1, 4.65], [14, -10.9, 1, 4.75], [20, -11.2, 1, 5.2], [25, -11.5, 1, 5.7], [28.8, -11.7, 1, 6]];
const drum = (t, y, d = 0) => {
  const [x, z, r] = read(DRUM, y);
  return [x + (r + d) * Math.cos(t * rad), y, z + (r + d) * Math.sin(t * rad)];
};
function fred(out, detail) {
  const n = pick(detail, 10, 14, 24, 36);
  const ys = pick(detail, [6, 14, 28.8], [6, 14, 20, 28.8], [6, 10, 14, 20, 25, 28.8], [6, 8.5, 11, 14, 17, 20, 22.5, 25, 27, 28.8]);
  const a = (i) => (-i * 360) / n;
  for (let k = 0; k + 1 < ys.length; k++)
    for (const i of range(n)) quad4(out, 'plaster', drum(a(i), ys[k]), drum(a(i + 1), ys[k]), drum(a(i + 1), ys[k + 1]), drum(a(i), ys[k + 1]), WHITE);
  const ring = (y, d) => range(n).map((i) => drum(a(i), y, d));
  // Underside, parapet and roof deck.
  face(out, 'plaster', ring(6, 0), DOWN, SHADE);
  const [rim, well] = [ring(28.8, 0), ring(28.8, -0.35)];
  for (const i of range(n)) {
    const j = (i + 1) % n;
    face(out, 'metal', [rim[i], rim[j], well[j], well[i]], UP, ZINC);
    if (detail > 1) face(out, 'plaster', [well[i], well[j], [well[j][0], 28.1, well[j][2]], [well[i][0], 28.1, well[i][2]]], [-Math.cos(a(i + 0.5) * rad), 0, -Math.sin(a(i + 0.5) * rad)], SHADE);
  }
  face(out, 'roof', well.map(([x, , z]) => [x, detail > 1 ? 28.1 : 28.75, z]), UP, DECK);
  if (detail) lathe(out, 'plaster', [-10.4, 1.7], [[-1.2, 1.05, 1.05], [6, 1.05, 1.05]], pick(detail, 4, 6, 10, 20), CONCRETE, { capTop: false });

  // Windows in six rows; the lower they are the further they slide round towards the river wing.
  const rows = [[25.6, 2.8], [22.1, 2.2], [18.35, 2.2], [14.95, 2.2], [11.65, 2.2], [8.35, 2.2]];
  for (const [r, [y, h]] of rows.entries())
    for (const c of range(6)) {
      if (c === 5 && detail < 2) continue;
      const t = 78.5 + 28.6 * c - (Math.max(-6, 21 - 9 * c) * r) / 5;
      const v = y + (r > 1 && c % 2 ? 0.55 : 0);
      const p = drum(t, v),
        [nx, nz] = [Math.cos(t * rad), Math.sin(t * rad)];
      window(out, facade([p[0], p[2]], [nz, -nx]), 0, v, r ? 1.62 : 1.6, h, detail, c + (r > 1 ? 1 : 0));
    }
  // Mouldings arch over the river side and sink to both sides.
  if (detail > 1) {
    const lines = detail === 3 ? range(13).map((i) => 27.1 - i * 1.66) : range(6).map((i) => 27.1 - i * 3.32);
    const m = detail === 3 ? 26 : 12;
    for (const v of lines) {
      const lift = 2.4 * Math.max(0, (v - 6.6) / 20.5);
      const at = (i) => {
        const t = 240 - (i * 214) / m;
        return [t, Math.max(6.3, v - lift + lift * Math.pow(Math.cos(((t - 112) / 128) * Math.PI * 0.5), 1.5))];
      };
      for (const i of range(m)) {
        const [[t, y], [s, Y]] = [at(i), at(i + 1)];
        if (Math.max(y, Y) > 28.4) continue;
        quad4(out, 'plaster', drum(t, y, 0.1), drum(s, Y, 0.1), drum(s, Y + 0.16, -0.14), drum(t, y + 0.16, -0.14), WHITE);
        quad4(out, 'plaster', drum(t, y - 0.08, -0.14), drum(s, Y - 0.08, -0.14), drum(s, Y, 0.1), drum(t, y, 0.1), LINE);
      }
    }
  }
  medusa(out, detail);
}

/** The dome of steel tube and mesh on the drum. */
function medusa(out, detail) {
  const [x, z, y] = [-11.7, 1, 28.6];
  if (detail < 2) {
    lathe(out, 'metal', [x, z], [[y - 0.2, 3.3, 3.3], [y + 1.4, 3.85, 3.85], [y + 3.4, 2.8, 2.8], [y + 4.7, 0.6, 0.6]], detail ? 10 : 6, MESH);
    if (detail) for (const k of range(7)) {
      const [c, s] = [Math.cos(k * 0.9), Math.sin(k * 0.9)];
      beam(out, 'metal', [x + c * 2.6, y + 3.4, z + s * 2.6], [x + c * 3.7, y + 5.2, z + s * 3.7], 0.5, 0.12, MESHD);
    }
    return;
  }
  const on = (t, e, r = 1) => [x + 3.85 * r * Math.cos(e) * Math.cos(t), y + 1.2 + 3.4 * r * Math.sin(e), z + 3.85 * r * Math.cos(e) * Math.sin(t)];
  // Tubes: arcs that lean over the dome, each turning as it climbs.
  const arcs = detail === 3 ? 13 : 7,
    steps = detail === 3 ? 7 : 4;
  const strip = (at, n, w, color) => {
    const rows = range(n + 1).map((i) => {
      const [p, q] = [at(Math.max(0, i - 0.5)), at(Math.min(n, i + 0.5))],
        o = [p[0] - x, p[1] - y - 1, p[2] - z],
        t = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
      const c = [o[1] * t[2] - o[2] * t[1], o[2] * t[0] - o[0] * t[2], o[0] * t[1] - o[1] * t[0]],
        l = w / Math.hypot(...c),
        m = at(i);
      return [m.map((v, k) => v - c[k] * l), m.map((v, k) => v + c[k] * l), o];
    });
    for (const i of range(n)) {
      const [[a, b, o], [c, e]] = [rows[i], rows[i + 1]];
      face(out, 'metal', [a, b, e], o, color);
      face(out, 'metal', [a, e, c], o, color);
    }
  };
  for (const k of range(arcs)) {
    const t0 = (k / arcs) * 2 * Math.PI,
      turn = k % 2 ? 1.5 : -1.3;
    const at = (i) => on(t0 + (turn * i) / steps, -0.32 + (i / steps) * (k % 3 ? 1.8 : 1.45), k % 2 ? 1 : 0.94);
    for (const i of range(steps)) beam(out, 'metal', at(i), at(i + 1), 0.13, 0.13, MESHD);
    // A band of mesh that wanders over the tubes.
    if (detail === 3 || k % 2) strip((i) => on(t0 + 0.5 - (turn * 1.5 * i) / steps, -0.2 + ((k % 4) * 0.22 + (i / steps) * (0.5 + (k % 3) * 0.35)), 1.03), steps, 0.27, k % 3 ? MESH : ZINC);
  }
  // Loose ends of mesh on a tube that curl away from it.
  for (const k of range(detail === 3 ? 13 : 7)) {
    const t = k * 2.4,
      e = 0.12 + ((k * 5) % 7) * 0.14;
    const p = (i) => on(t + 0.09 * i, e + 0.14 * i - 0.02 * i * i, 0.98 + 0.13 * i + 0.035 * i * i);
    strip(p, 3, 0.27, MESH);
    if (detail === 3) for (const i of range(3)) beam(out, 'metal', p(i), p(i + 1), 0.09, 0.09, MESHD);
  }
  // Rail on the parapet.
  if (detail < 3) return;
  for (const i of range(18)) {
    const [a, b] = [drum(i * 20, 28.8, -0.15), drum(i * 20 + 20, 28.8, -0.15)];
    for (const h of [0.45, 0.9]) beam(out, 'metal', [a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.07, 0.07, SASH);
    beam(out, 'metal', a, [a[0], a[1] + 0.95, a[2]], 0.08, 0.08, SASH);
  }
}

// ----------------------------------------------------------------------------- "Ginger", the glass tower

/** Its plan by height: how far it stands out to the square, and its middle and half width along the street. */
const SKIRT = [[5.2, -20.3, -8.75, 6.2], [8, -19.6, -8.1, 5.45], [11, -18.6, -7.3, 4.5], [14, -17.7, -6.65, 3.7], [17, -17.2, -6.3, 3.3], [20.5, -17.4, -6.35, 3.3], [25, -18.3, -6.65, 3.5], [30, -19.2, -6.95, 3.75]];
/** A point on the glass; s runs 0..1 from the block on the street side round the front to the drum. */
function skirt(s, y, d = 0) {
  const [front, mid, half] = read(SKIRT, y);
  const xc = -13.6,
    a = xc - front;
  if (s < 0.12 || s > 0.88) {
    const t = s < 0.12 ? s / 0.12 : (1 - s) / 0.12;
    return [mix(-10.7, xc, t), y, mid + (s < 0.5 ? -1 : 1) * (half + d)];
  }
  const t = ((s - 0.12) / 0.76) * Math.PI;
  const [c, n] = [Math.cos(t), Math.sin(t)],
    p = 0.84;
  return [xc - (a + d) * Math.pow(Math.abs(n), p), y, mid - Math.sign(c) * (half + d) * Math.pow(Math.abs(c), p)];
}
function ginger(out, detail) {
  const floors = [6, 9.4, 12.7, 16, 19.4, 22.7, 26];
  const ys = detail > 1 ? [5.2, ...floors.flatMap((y) => [y, y + 0.85]), 29.4] : detail ? [5.2, 9.4, 12.7, 16, 19.4, 24, 29.4] : [5.2, 10, 17, 23, 29.4];
  const n = pick(detail, 6, 9, 14, 24);
  const at = (i) => i / n;
  const quad = (slot, q, color) => {
    quad4(out, slot, q[0], q[1], q[2], q[3], color);
  };
  for (let k = 0; k + 1 < ys.length; k++)
    for (const i of range(n)) {
      const [a, b] = [at(i), at(i + 1)];
      const band = detail > 1 ? k % 2 === 1 : false;
      const color = band ? FLOOR[(i + k) % 2] : CURTAIN[(i * 3 + k * 5 + (i % 4)) % 4];
      quad('glass', [skirt(a, ys[k]), skirt(b, ys[k]), skirt(b, ys[k + 1]), skirt(a, ys[k + 1])], color);
      if (detail !== 3 || band || k === 0 || i % 4 !== 1) continue;
      // Concrete columns behind the glass.
      quad('glass', [skirt(a + 0.012, ys[k], 0.03), skirt(a + 0.024, ys[k], 0.03), skirt(a + 0.024, ys[k + 1], 0.03), skirt(a + 0.012, ys[k + 1], 0.03)], FLOOR[1]);
    }
  if (!detail) for (const y of [9.6, 13, 16.4, 19.8, 23, 26.3]) for (const i of [1, 2, 3, 4]) quad('glass', [skirt(at(i), y, 0.25), skirt(at(i + 1), y, 0.25), skirt(at(i + 1), y + 0.9, 0.25), skirt(at(i), y + 0.9, 0.25)], FLOOR[0]);
  if (detail === 1) for (const y of floors.slice(1)) for (const i of range(n)) quad('glass', [skirt(at(i), y, 0.13), skirt(at(i + 1), y, 0.13), skirt(at(i + 1), y + 0.9, 0.13), skirt(at(i), y + 0.9, 0.13)], FLOOR[i % 2]);
  // Joints between the panes.
  if (detail === 3)
    for (const y of floors.flatMap((y) => [y + 1.75, y + 2.6]).filter((y) => y < 29))
      for (const i of range(n)) quad('metal', [skirt(at(i), y, 0.07), skirt(at(i + 1), y, 0.07), skirt(at(i + 1), y + 0.07, 0.07), skirt(at(i), y + 0.07, 0.07)], FIN);
  // Steel fins that follow the glass from the hem to above the roof.
  const m = pick(detail, 0, 7, 12, 24);
  const hs = pick(detail, [], [5.2, 11, 17, 29.6], [5.1, 9, 13, 17, 23, 29.9], [5, 7, 9.5, 12, 14.5, 17, 20, 24, 27, 29.9]);
  for (const i of range(m + 1)) {
    const s = 0.02 + (0.96 * i) / m;
    for (let k = 0; k + 1 < hs.length; k++) {
      const [y, Y] = [hs[k], hs[k + 1]],
        w = detail < 3 ? 0.004 : 0.0022,
        d = 0.2;
      if (detail < 3) quad('metal', [skirt(s - w, y, d), skirt(s + w, y, d), skirt(s + w, Y, d), skirt(s - w, Y, d)], FIN);
      else {
        quad('metal', [skirt(s - w, y, 0.02), skirt(s, y, d), skirt(s, Y, d), skirt(s - w, Y, 0.02)], FIN);
        quad('metal', [skirt(s, y, d), skirt(s + w, y, 0.02), skirt(s + w, Y, 0.02), skirt(s, Y, d)], FIN);
      }
    }
  }
  // Floor over the legs, and the roof inside the glass.
  const plate = (y, d) => range(n + 1).filter((i) => !i || i === n || (at(i) >= 0.12 && at(i) <= 0.88)).map((i) => skirt(at(i), y, d));
  face(out, 'plaster', plate(6, -0.02), DOWN, SHADE);
  face(out, 'roof', plate(detail > 1 ? 28.3 : 29.3, -0.02), UP, ZINCD);
  // Its back above the roof of the block.
  const [, mid, half] = read(SKIRT, 27);
  wallRun(out, 'glass', [[-10.75, mid + half], [-10.75, mid - half]], 24.6, 29.4, CURTAIN[2]);
  // Legs: an outer row that leans in from the kerb, an inner row that bows.
  const legs = [[-18.5, -11.7, 2.4, 2.5, 0], [-18.7, -8.3, 1.9, 2.2, 0], [-18, -5.2, 1.6, 0.7, 0], [-16.8, -9.4, 1.3, 1.3, 0.5], [-14.2, -12.2, 0.5, 2, 0.6], [-15.8, -11.3, 1, 1.8, 0.6], [-16.3, -6.7, 1.2, 1, -0.4], [-15.3, -4.2, 0.7, -0.7, -0.3]];
  for (const [x, z, dx, dz, bow] of legs) {
    const k = detail > 1 && bow ? (detail === 3 ? 4 : 2) : 1;
    const p = (t) => [x + dx * t, mix(-0.8, 6.05, t), z + dz * t + bow * Math.sin(Math.PI * t)];
    for (const i of range(k)) beam(out, 'plaster', p(i / k), p((i + 1) / k), 0.62, 0.85, CONCRETE);
  }
  if (detail) {
    // The little balcony between the towers, on two struts.
    const plan = [[-15.2, -3.2], [-17.6, -4], [-18.6, -2.9], [-19.2, -1], [-17.5, -0.5], [-16.1, 0], [-15, 0]];
    const bottom = [15.35, 15.5, 15.75, 15.95, 15.8, 15.5, 15.35];
    for (let i = 0; i + 1 < plan.length; i++) {
      const [a, b] = [plan[i], plan[i + 1]];
      quad4(out, 'plaster', [a[0], bottom[i], a[1]], [b[0], bottom[i + 1], b[1]], [b[0], 17.1, b[1]], [a[0], 17.1, a[1]], WHITE);
      if (i && i + 2 < plan.length + 1) face(out, 'plaster', [[plan[0][0], bottom[0], plan[0][1]], [a[0], bottom[i], a[1]], [b[0], bottom[i + 1], b[1]]], DOWN, SHADE);
      if (detail === 3) beam(out, 'metal', [a[0], 17.5, a[1]], [b[0], 17.5, b[1]], 0.07, 0.07, SASH);
    }
    face(out, 'plaster', plan.map(([x, z]) => [x, 17, z]), UP, SHADE);
    beam(out, 'plaster', [-15.7, 13, -3.2], [-18.5, 15.95, -1.5], 0.5, 0.35, CONCRETE);
    beam(out, 'plaster', [-15.5, 13, -2.8], [-16.4, 15.6, -0.8], 0.5, 0.35, CONCRETE);
    // The zinc and glass canopy that climbs from the hem across the drum.
    const [p, q] = [[[-20.1, 5.3, -6.2], [-19.3, 5.35, -3.7], [-17.9, 5.7, -1.2], [-16.6, 6.2, 1.2], [-15.2, 6.75, 3.3], [-14, 7.2, 4.9]], [[-17.5, 6.5, -4.6], [-16.4, 6.6, -2.6], [-15.4, 6.75, -0.6], [-15.1, 7, 1.2], [-14.6, 7.2, 2.9], [-13.9, 7.35, 4.6]]];
    for (const i of range(5)) {
      for (const three of [[p[i], p[i + 1], q[i + 1]], [p[i], q[i + 1], q[i]]]) face(out, 'metal', three, UP, i % 2 ? FIN : rgb('5d6f73'));
      for (const three of [[p[i], p[i + 1], q[i + 1]], [p[i], q[i + 1], q[i]]]) face(out, 'metal', three.map(([x, y, z]) => [x, y - 0.12, z]), DOWN, FIN);
      const low = (v) => [v[0], v[1] - 0.12, v[2]];
      face(out, 'metal', [low(p[i]), low(p[i + 1]), p[i + 1], p[i]], [-1, 0, 0.6], FIN);
      if (detail === 3) beam(out, 'metal', p[i], q[i], 0.1, 0.16, ZINCD);
    }
  }
}

// --------------------------------------------------------------------------------------------------- levels

function build(out, detail) {
  block3(out, detail);
  penthouse(out, detail);
  fred(out, detail);
  ginger(out, detail);
}
/** The floor under the building, so nothing looks up into it. */
const sole = (draw) => (out) => {
  draw(out);
  const q = (...p) => face(out, 'plaster', p.map(([x, z]) => [x, -1.2, z]), DOWN, SHADE);
  q([-10.8, -15.2], [-10.8, -3.4], [-7.3, 2.9], [-6, 1.2], [6.8, -16]);
  q([-6, 1.2], [0.1, 1.7], [3.8, 2.9], [8.8, 3.1], [6.8, -16]);
  q([8.8, 3.1], [15.3, 4.7], [15.7, -11.3], [10.4, -11.5], [8.8, -11.8]);
  q([8.8, 3.1], [8.8, -11.8], [7.5, -12.8], [7, -13.6], [6.8, -16]);
};
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['plaster', 'roof', 'metal', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: sole((out) => build(out, 2)),
  closeup: sole((out) => build(out, 3)),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
