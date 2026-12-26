/**
 * Burana Tower, Chuy valley, Kyrgyzstan: the stump of an eleventh-century minaret, all that stands of Balasagun.
 *
 * A round brick shaft tapers from an eight-sided base with a blind arch in every side, on a square stone platform.
 * Bands of raised brick frets alternate with smooth brick up to a rough open top, where it broke off in the
 * fifteenth century. On the south a steel spiral stair and a bridge lead to the door over the base. The low walls
 * of two excavated tombs stand to the east; the map has them as buildings.
 *
 * Frame (footprint.json): +Z is the side of the steel stair, south turned 11 degrees to the west, +X is east.
 * Y=0 is the ground at the platform. `fret` lays the raised brick on any surface: it counts in cells, and the
 * surface says where a cell lies, so the shaft, the borders and the niches share it. One recipe, four levels: 0 to 3.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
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
/** Moves a path outward by `d` meters, mitring its corners (rings run counterclockwise from above). */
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
/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, rise, steps) {
  const head = Math.abs(rise - half) < 0.01 ? roundArch(half, steps * 2) : rise < half ? bowed(half, rise, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
/** A shallow (segmental) arch head. */
function bowed(half, rise, steps) {
  const r = (half * half + rise * rise) / (2 * rise);
  return range(steps + 1).map((i) => {
    const u = -half + (2 * half * i) / steps;
    return [u, Math.sqrt(Math.max(0, r * r - u * u)) - (r - rise)];
  });
}
/** A wall panel u0..u1, y0..y1 with one arched hole in it, seen from the front or from behind. */
function pierced(out, slot, F, u0, u1, y0, y1, hole, d, color, back = false) {
  const dir = out3(F, back ? -1 : 1);
  const put = (...q) => face(out, slot, q.map(([u, y]) => F.P(u, y, d)), dir, color);
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) put([u0, y0], [left, y0], [left, y1], [u0, y1]);
  if (right < u1 - 0.01) put([right, y0], [u1, y0], [u1, y1], [right, y1]);
  if (low > y0 + 0.01) put([left, y0], [right, y0], [right, low], [left, low]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-4) put([a, y], [b, Y], [b, y1], [a, y1]);
  }
}
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** The facade touching a circle round [x, z] at `turn` degrees from +Z toward +X; u = 0 is the touching point. */
function tangent([x, z], r, turn) {
  const a = (turn * Math.PI) / 180;
  return facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
}
/** Draws through a rotation about Y (`turn` degrees, +Z toward +X) and a shift; `flip` mirrors x first. */
function placed(out, { x = 0, y = 0, z = 0, turn = 0, flip = false } = {}) {
  const a = (turn * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a),
    k = flip ? -1 : 1;
  const n = (v) => [k * v[0] * c + v[2] * s, v[1], -k * v[0] * s + v[2] * c],
    m = (p) => {
      const q = n(p);
      return [q[0] + x, q[1] + y, q[2] + z];
    };
  const q = (p) => (flip ? [m(p[0]), ...p.slice(1).reverse().map(m)] : p.map(m));
  const t = (uv) => (flip && Array.isArray(uv) ? [uv[0], ...uv.slice(1).reverse()] : uv);
  return {
    addQuad: (slot, ref, p, v, uv, color) => out.addQuad(slot, ref, q(p), n(v), t(uv), color),
    addTriangle: (slot, ref, p, v, uv, color) => out.addTriangle(slot, ref, q(p), n(v), t(uv), color),
    addConvexPolygon: (slot, ref, p, v, uv, color) => out.addConvexPolygon(slot, ref, q(p), n(v), uv, color),
    addCap: (slot, ref, outer, holes, height, v, uv, color) => {
      const plan = (r) => {
        const w = r.map((p) => m([p[0], 0, p[1]])).map((p) => [p[0], p[2]]);
        return flip ? w.reverse() : w;
      };
      return out.addCap(slot, ref, plan(outer), holes.map(plan), (p) => height(p) + y, v, uv, color);
    },
  };
}
/** A light three-sided bar between two points, open at its hidden ends. */
function strut(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, i) => {
    const c = Math.cos((i * 2 * Math.PI) / 3) * w * 0.6,
      s = Math.sin((i * 2 * Math.PI) / 3) * w * 0.6;
    return p.map((q, k) => q + u[k] * c + v[k] * s);
  };
  for (const i of range(3)) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  plain: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.92 },
  stone: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.9 },
  steel: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.55 },
};

const TAU = Math.PI * 2;
const BRICK = rgb('d2ae91'),
  LIGHT = rgb('dcbb9f'),
  RAISED = rgb('c9a287'),
  SUNK = rgb('9a765f'),
  MEAN = rgb('ae8c76'),
  DARK = rgb('2b2320'),
  WHITE = rgb('dfd8cc'),
  JOINT = rgb('a59c90'),
  ROUGH = rgb('a69688'),
  GREY = rgb('8d857c'),
  RED = rgb('b0654c'),
  FLOOR = rgb('bfa58f'),
  STEEL = rgb('9ccbce'),
  DECK = rgb('a9aaa6');

const BASE = 1.1,
  EAVE = 6.6,
  TOP = 24.5;
/** The shaft's radius at a height, and the half width between opposite sides of the base. */
const shaft = (y) => 4.47 - (1.39 * (y - EAVE)) / (TOP - EAVE);
const base = (y) => 5 - (0.25 * (y - BASE)) / (EAVE - BASE);
const T8 = Math.tan(Math.PI / 8);
const WALL = { ...facade([0, 5], [1, 0]), P: (u, y, d = 0) => [u, y, base(y) + d] };
/** Bands of frets on the shaft: foot, head, rows, pattern. */
const BANDS = [[8.6, 10.6, 5, 'zed'], [11.7, 13.4, 4, 'zed'], [14.5, 16.4, 5, 'pin'], [17.6, 19.5, 5, 'zed'], [20.2, 20.65, 1, 'pin'], [21.2, 23.2, 5, 'pin']];

/**
 * Raised brick bars in `cols` by `rows` cells between y0 and y1; `P(cell, y, d)` places a point. 'pin' lays a bar
 * across one cell and upright in the next; 'zed' puts a Z in every cell, turned over in every other one, each row half a cell on.
 */
function fret(out, P, cols, rows, [y0, y1], d, detail, { kind = 'pin', color = RAISED, keep = () => true } = {}) {
  const h = (y1 - y0) / rows,
    F = { P },
    bar = (a, b, y, Y) => stud(out, 'plain', F, a, b, Math.max(y0, y), Math.min(y1, Y), 0, d, color, { bottom: detail > 2 });
  for (const j of range(rows))
    for (const i of range(cols)) {
      const u = i + 0.5,
        y = y0 + (j + 0.5) * h;
      if (!keep(u, y)) continue;
      if (kind === 'pin') {
        if ((i + j) % 2) bar(u - 0.19, u + 0.19, y - 0.7 * h, y + 0.7 * h);
        else bar(u - 0.7, u + 0.7, y - 0.19 * h, y + 0.19 * h);
      } else {
        const s = i % 2 ? 1 : -1,
          v = u + (j % 2) * 0.5;
        bar(v - 0.15, v + 0.15, y - 0.44 * h, y + 0.44 * h);
        bar(...(s > 0 ? [v + 0.15, v + 0.7] : [v - 0.7, v - 0.15]), y + 0.14 * h, y + 0.44 * h);
        bar(...(s > 0 ? [v - 0.7, v - 0.15] : [v + 0.15, v + 0.7]), y - 0.44 * h, y - 0.14 * h);
      }
    }
}

/** One side of the base, its front looking +Z: a fret border round a blind arch. */
function side(out, k, detail) {
  const w = (y) => base(y) * T8;
  const quad = (a, b, y, Y, color) => quad4(out, 'brick', WALL.P(a(y), y), WALL.P(b(y), y), WALL.P(b(Y), Y), WALL.P(a(Y), Y), color);
  if (detail < 1) {
    quad((y) => -w(y), w, BASE, EAVE, BRICK);
    pane(out, 'plain', WALL, arch(0, 1.5, 1.2, 4.4, 1.2, 1), 0.12, MEAN);
    return;
  }
  const n = pick(detail, 1, 2, 4, 7),
    A = [0, 0.62, BASE, 3.35, 1],
    hole = arch(...A, n);
  const red = k === 1 || k === 2 || k === 3 ? rgb('b98a70') : RAISED;
  quad((y) => -w(y), () => -1.65, BASE, EAVE, BRICK);
  quad(() => 1.65, w, BASE, EAVE, BRICK);
  pierced(out, 'brick', WALL, -1.65, 1.65, BASE, EAVE, hole, 0, BRICK);
  // The niche; the four sides away from the weather keep a fret in it.
  reveal(out, 'brick', WALL, hole, hole, 0, -0.26, RAISED);
  const inlaid = k >= 1 && k <= 4;
  pane(out, 'brick', WALL, arch(0, 0.64, BASE, 3.35, 1.02, n), -0.26, inlaid ? (detail > 1 ? SUNK : MEAN) : RAISED);
  if (detail < 2) {
    for (const s of [-1, 1]) flat(out, 'plain', WALL, s < 0 ? -1.6 : 1.16, s < 0 ? -1.16 : 1.6, 1.2, 5.6, 0.1, MEAN);
    flat(out, 'plain', WALL, -1.6, 1.6, 5.16, 5.6, 0.11, MEAN);
    return;
  }
  // The sunk ground of the border and of the field over the arch, then the frame between them.
  for (const s of [-1, 1]) flat(out, 'plain', WALL, s < 0 ? -1.62 : 1.17, s < 0 ? -1.17 : 1.62, 1.15, 5.14, 0.05, SUNK);
  flat(out, 'plain', WALL, -1.62, 1.62, 5.14, 5.6, 0.05, SUNK);
  const fine = detail > 2,
    cell = fine ? 0.225 : 0.45,
    c = fine ? 2 : 1;
  for (const s of [-1, 1]) {
    const u0 = s < 0 ? -1.62 : 1.17;
    fret(out, (i, y, d) => WALL.P(u0 + i * cell, y, 0.05 + d), c, fine ? 18 : 9, [1.15, 5.14], 0.06, detail, { color: red });
  }
  fret(out, (i, y, d) => WALL.P(-1.62 + (i * 3.24) / (fine ? 14 : 7), y, 0.05 + d), fine ? 14 : 7, c, [5.14, 5.6], 0.06, detail, { color: red });
  for (const s of [-1, 1]) stud(out, 'plain', WALL, s < 0 ? -1.17 : 1.03, s < 0 ? -1.03 : 1.17, 1.15, 5.12, 0, 0.12, LIGHT);
  stud(out, 'plain', WALL, -1.03, 1.03, 4.98, 5.12, 0, 0.12, LIGHT, { bottom: true, ends: false });
  // Field and archivolt.
  const ring1 = arch(0, 0.98, 1.15, 3.35, 1.42, n),
    p = hole.slice(1, -1),
    q = ring1.slice(1, -1);
  for (const i of range(q.length - 1)) quad4(out, 'plain', WALL.P(...q[i], 0.05), WALL.P(...q[i + 1], 0.05), WALL.P(q[i + 1][0], 4.98, 0.05), WALL.P(q[i][0], 4.98, 0.05), rgb('a98570'));
  reveal(out, 'plain', WALL, q, p, 0.1, 0.1, LIGHT);
  reveal(out, 'plain', WALL, q, q, 0, 0.1, RAISED);
  reveal(out, 'plain', WALL, p, p, 0.1, 0, RAISED);
  if (inlaid) {
    const m = fine ? 6 : 3,
      rows = fine ? 15 : 7;
    fret(out, (i, y, d) => WALL.P(-0.62 + (i * 1.24) / m, y, -0.26 + d), m, rows, [1.12, fine ? 4.25 : 3.95], 0.07, detail, {
      kind: k === 3 ? 'zed' : 'pin',
      color: red,
      keep: (i, y) => Math.abs(-0.62 + (i * 1.24) / m) < 0.6 * Math.sqrt(Math.max(0, 1 - Math.max(0, (y - 3.25) / 0.98) ** 1.7)),
    });
  }
  if (k === 2) flat(out, 'plain', { P: (u, y, d) => WALL.P(u, y, d) }, -0.36, 0.36, 3.3, 3.78, -0.12, WHITE);
}

/** The square platform: pale dressed stone on the north and east, rough stone on the other sides, a brick edge. */
function platform(out, detail) {
  const s = 6.25;
  block(out, 'stone', -s, -s, s, s, -1.2, BASE - 0.02, detail > 1 ? JOINT : WHITE, { topSlot: 'brick', topColor: FLOOR });
  if (detail < 1) return;
  const sides4 = [[facade([-s, s], [1, 0]), 0], [facade([s, s], [0, -1]), 1], [facade([s, -s], [-1, 0]), 1], [facade([-s, -s], [0, 1]), 0]];
  for (const [F, dressed] of sides4) {
    if (detail < 2) {
      if (!dressed) flat(out, 'stone', F, 0, 2 * s, 0, 0.72, 0.1, ROUGH);
      flat(out, 'plain', F, 0, 2 * s, 0.72, BASE - 0.02, 0.1, RED);
      continue;
    }
    const n = pick(detail, 0, 0, 12, 24),
      rows = pick(detail, 0, 0, 2, 4),
      H = 0.72 / rows,
      W = (2 * s) / n;
    for (const j of range(rows))
      for (const i of range(n)) {
        const o = j % 2 ? 0.5 : 0,
          wild = dressed ? 0 : ((i * 7 + j * 11) % 5) * 0.05;
        const a = Math.max(0, (i + o) * W + 0.02),
          b = Math.min(2 * s, (i + 1 + o) * W - 0.02 - wild * W);
        flat(out, 'stone', F, a, b, j * H + 0.015 + wild * 0.3, (j + 1) * H - 0.015, 0.05, dressed ? ((i * 5 + j * 3) % 7 ? WHITE : rgb('cfc6b8')) : [ROUGH, GREY, rgb('b7a99b')][(i * 5 + j) % 3]);
      }
    flat(out, 'brick', F, 0, 2 * s, 0.73, BASE - 0.02, 0.05, SUNK);
    for (const i of range(n)) flat(out, 'plain', F, (i + 0.08) * W, (i + 0.86) * W, 0.76, BASE - 0.05, 0.1, i % 3 ? RED : BRICK);
  }
  if (detail > 1) {
    block(out, 'brick', -5.55, -5.5, 5.5, 5.6, BASE - 0.1, BASE + 0.1, RAISED, { topColor: LIGHT });
  }
}

/** The shaft: smooth rings standing a little proud of the sunk bands, frets laid into those. */
function tower(out, detail) {
  const n = pick(detail, 12, 18, 26, 44),
    e = 0.06;
  let y = EAVE - 0.1;
  const seam = (at, up) => lathe(out, 'brick', [0, 0], up ? [[at, shaft(at) + e, shaft(at) + e], [at, shaft(at), shaft(at)]] : [[at, shaft(at), shaft(at)], [at, shaft(at) + e, shaft(at) + e]], n, RAISED, { capTop: false });
  const smooth = (a, b) => lathe(out, 'brick', [0, 0], [[a, shaft(a) + e, shaft(a) + e], [b, shaft(b) + e, shaft(b) + e]], n, BRICK, { capTop: false });
  for (const [a, b, rows, kind] of BANDS) {
    if (detail < 1 && rows === 1) continue;
    smooth(y, a);
    lathe(out, 'brick', [0, 0], [[a, shaft(a), shaft(a)], [b, shaft(b), shaft(b)]], n, detail > 1 ? SUNK : MEAN, { capTop: false });
    y = b;
    if (detail < 2) continue;
    seam(a, true);
    seam(b, false);
    const size = detail > 2 ? (kind === 'zed' ? 0.47 : 0.38) : kind === 'zed' ? 1.05 : 0.68,
      m = detail > 2 ? (kind === 'zed' ? Math.round((rows * 4) / 5) : rows) : rows === 1 ? 1 : kind === 'zed' ? 2 : 3,
      cols = 2 * Math.round((TAU * shaft((a + b) / 2)) / size / 2);
    fret(out, (i, h, d) => {
      const t = (i / cols) * TAU,
        r = shaft(h) + d;
      return [r * Math.sin(t), h, r * Math.cos(t)];
    }, cols, m, [a + 0.02, b - 0.02], e + 0.01, detail, { kind });
  }
  smooth(y, TOP);
  // The open top: a rim, the wall inside it and the viewing floor.
  const R = shaft(TOP) + e,
    I = R - 0.55,
    P = (r, i, h) => [r * Math.sin((i / n) * TAU), h, r * Math.cos((i / n) * TAU)];
  if (detail < 1) return fan(out, 'brick', range(n).map((i) => P(R, i, TOP)), FLOOR);
  for (const i of range(n)) {
    quad4(out, 'brick', P(R, i, TOP), P(R, i + 1, TOP), P(I, i + 1, TOP), P(I, i, TOP), LIGHT);
    quad4(out, 'brick', P(I, i + 1, TOP - 0.95), P(I, i, TOP - 0.95), P(I, i, TOP), P(I, i + 1, TOP), RAISED);
  }
  fan(out, 'brick', range(n).map((i) => P(I, i, TOP - 0.95)), FLOOR);
  if (detail < 2) return;
  // What is left of higher courses on the rim.
  for (const [a, b, h] of [[0.4, 1.5, 0.12], [1.9, 2.5, 0.2], [2.5, 4.1, 0.1], [4.6, 5.2, 0.16]]) {
    const k = Math.max(1, Math.round((b - a) / 0.28)),
      Q = (r, i, y) => [r * Math.sin(a + ((b - a) * i) / k), y, r * Math.cos(a + ((b - a) * i) / k)];
    for (const i of range(k)) {
      quad4(out, 'brick', Q(R - 0.03, i, TOP), Q(R - 0.03, i + 1, TOP), Q(R - 0.03, i + 1, TOP + h), Q(R - 0.03, i, TOP + h), RAISED);
      quad4(out, 'brick', Q(R - 0.03, i, TOP + h), Q(R - 0.03, i + 1, TOP + h), Q(I + 0.1, i + 1, TOP + h), Q(I + 0.1, i, TOP + h), LIGHT);
      quad4(out, 'brick', Q(I + 0.1, i + 1, TOP), Q(I + 0.1, i, TOP), Q(I + 0.1, i, TOP + h), Q(I + 0.1, i + 1, TOP + h), RAISED);
    }
    for (const i of [0, k]) face(out, 'brick', [Q(R - 0.03, i, TOP), Q(I + 0.1, i, TOP), Q(I + 0.1, i, TOP + h), Q(R - 0.03, i, TOP + h)], [Math.cos(a + ((b - a) * i) / k) * (i ? 1 : -1), 0, -Math.sin(a + ((b - a) * i) / k) * (i ? 1 : -1)], RAISED);
  }
  // Two slits of the stair inside, and the old beam near the top.
  for (const [turn, at] of [[82, 13.75], [230, 20.8]]) flat(out, 'plain', tangent([0, 0], shaft(at) + e, turn), -0.13, 0.13, at - 0.25, at + 0.3, 0.06, DARK);
  stud(out, 'plain', tangent([0, 0], shaft(22.5), 38), -0.06, 0.06, 22.45, 22.57, -0.1, 1.5, DARK, { bottom: true });
}

/** The steel stair on the south: a post with turning treads, a bridge to the door over the base. */
function stair(out, detail) {
  const [x, z] = [-0.3, 9.65],
    F = facade([0, 0], [1, 0]);
  // The door behind the bridge.
  const D = front(shaft(7.4) + 0.06);
  pane(out, 'plain', D, arch(x, 0.42, EAVE + 0.05, 8, 0.4, pick(detail, 1, 1, 2, 4)), 0.1, DARK);
  if (detail < 1) {
    stud(out, 'steel', F, x - 0.5, x + 0.5, 6.4, 7.5, 4.4, z + 0.7, STEEL, { bottom: true });
    stud(out, 'steel', F, x - 0.3, x + 0.3, -0.6, 6.4, z - 0.3, z + 0.3, STEEL);
    return;
  }
  lathe(out, 'steel', [x, z], [[-0.8, 0.17, 0.17], [6.45, 0.17, 0.17]], pick(detail, 4, 4, 6, 10), STEEL, { capTop: false });
  block(out, 'steel', x - 0.55, 4.3, x + 0.55, z + 0.35, 6.42, 6.6, DECK, { bottom: true });
  const n = pick(detail, 0, 8, 16, 26),
    turns = 1.6,
    a = (i) => -Math.PI / 2 - (1 - i / n) * turns * TAU,
    at = (i, r, y) => [x + r * Math.cos(a(i)), y, z + r * Math.sin(a(i))];
  for (const i of range(n)) {
    const y = 0.02 + ((i + 1) * 6.5) / (n + 1),
      t = 0.09,
      [p, q, r, s] = [at(i, 0.12, y), at(i, 1.05, y), at(i + 1.25, 1.05, y), at(i + 1.25, 0.12, y)],
      low = (v) => [v[0], v[1] - t, v[2]];
    face(out, 'steel', [p, q, r, s], UP, STEEL);
    if (detail < 2) continue;
    face(out, 'steel', [p, q, r, s].map(low), DOWN, rgb('7fa9ac'));
    quad4(out, 'steel', low(r), low(q), q, r, STEEL);
    if (detail > 2) {
      const m = [Math.sin(a(i)), 0, -Math.cos(a(i))];
      face(out, 'steel', [p, q, low(q), low(p)], m, STEEL);
      face(out, 'steel', [s, r, low(r), low(s)], m.map((v) => -v), STEEL);
    }
  }
  if (detail < 2) {
    for (const s of [-1, 1]) flat(out, 'steel', s < 0 ? facade([x - 0.55, 4.6], [0, 1]) : facade([x + 0.55, z + 0.35], [0, -1]), 0, z - 4.25, 7.35, 7.55, 0, STEEL);
    return;
  }
  // Handrails: outside the treads and along both sides of the bridge.
  const w = 0.05;
  const rise = 6.5 / (n + 1);
  for (const i of range(n)) {
    const y = 0.02 + (i + 1) * rise;
    strut(out, 'steel', at(i, 1.03, y), at(i, 1.03, y + 0.95), w, STEEL);
    strut(out, 'steel', at(i, 1.03, y + 0.95), at(i + 1, 1.03, y + rise + 0.95), w, STEEL);
  }
  const posts = detail > 2 ? 15 : 6;
  for (const s of [-1, 1]) {
    const X = x + s * 0.5,
      len = z + 0.3 - 4.75;
    for (const y of [6.75, 7.6]) block(out, 'steel', X - w / 2, 4.75, X + w / 2, z + 0.3, y - w / 2, y + w / 2, STEEL, { bottom: true });
    for (const i of range(posts)) {
      const Z = 4.8 + (i * (len - 0.1)) / (posts - 1);
      block(out, 'steel', X - w / 2, Z - w / 2, X + w / 2, Z + w / 2, 6.58, 7.6, STEEL, { top: false });
    }
  }
}

/** Low walls of the excavated tombs: a ring of brick with a dark coping round an open floor. */
function ruins(out, detail) {
  const eight = (r) => range(8).map((i) => [31.2 + r * Math.cos(((i + 0.5) * Math.PI) / 4), 12.7 + r * Math.sin(((i + 0.5) * Math.PI) / 4)]);
  const put = (outer, inner, low, high) => {
    if (detail > 1) {
      extrude(out, 'brick', outer, low, high - 0.08, RAISED, { holes: [inner], top: false });
      extrude(out, 'stone', offset(outwardRing(outer), 0.07), high - 0.08, high, GREY, { holes: [offset(outwardRing(inner), -0.07)], bottom: true });
    } else extrude(out, 'brick', outer, low, high, RAISED, { holes: [inner], topSlot: 'stone', topColor: GREY });
  };
  put(eight(4.3), eight(3), -1, 1.5);
  // The cross-shaped tomb in the northeast, from its mapped outline.
  put(TOMB, offset(outwardRing(TOMB), -1.1), -1.3, 1.25);
}

/** Corners of the northeastern tomb in this frame (way 1367964727). */
const TOMB = [[25.49, -58.84], [14.21, -57.67], [13.56, -64.17], [11.26, -63.92], [10.24, -73.91], [23.81, -75.33], [24.3, -70.23], [22.2, -70.02], [22.98, -62.33], [25.08, -62.53]];

function build(out, detail) {
  platform(out, detail);
  for (const k of range(8)) side(placed(out, { turn: k * 45 }), k, detail);
  // The top of the base, its thin eave, and the shaft.
  const eight = (r) => range(8).map((i) => [r * Math.cos(((i + 0.5) * Math.PI) / 4), r * Math.sin(((i + 0.5) * Math.PI) / 4)]);
  const corner = 4.75 / Math.cos(Math.PI / 8);
  if (detail > 1) extrude(out, 'brick', eight(corner + 0.07), EAVE - 0.05, EAVE + 0.02, SUNK, { bottom: true, topColor: MEAN });
  else extrude(out, 'brick', eight(corner), EAVE - 0.02, EAVE, MEAN, {});
  tower(out, detail);
  stair(out, detail);
  ruins(out, detail);
}

const front = (z) => facade([0, z], [1, 0]);
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['plain', 'brick', 'stone', 'steel'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
