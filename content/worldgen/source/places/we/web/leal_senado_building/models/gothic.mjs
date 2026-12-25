/**
 * Gothic masonry on the frames of wa.mjs: pointed openings with splayed jambs, wall fields and gables round them,
 * raking mouldings with crockets, groups of lancets under small gables, crocketed spires and pinnacles, rose windows,
 * draped figures. A wall is a `side` S: u to the viewer's right, y up, d out of the wall. An arch is
 * { u, w, y, rise, n }: its middle, half width, springing height, rise and steps per half.
 */
import { flat, lathe, patch, quad, slab, tri } from './wa.mjs';

export const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Points of a two-centred arch from the left springing over the top to the right. */
export function curve({ u, w, y, rise, n = 5, round = false }) {
  if (round) return range(2 * n + 1).map((i) => [u - w * Math.cos((i / (2 * n)) * Math.PI), y + rise * Math.sin((i / (2 * n)) * Math.PI)]);
  const R = (rise * rise + w * w) / (2 * w),
    top = Math.atan2(rise, R - w),
    left = range(n + 1).map((i) => [R - w - R * Math.cos((i / n) * top), R * Math.sin((i / n) * top)]);
  left[n] = [0, rise];
  return [...left.map(([a, b]) => [u + a, y + b]), ...left.slice(0, -1).reverse().map(([a, b]) => [u - a, y + b])];
}
/** The outline of an opening from the left foot at y0 over the arch to the right foot. */
export const path = (a, y0) => [[a.u - a.w, y0], ...curve(a), [a.u + a.w, y0]];
const lerp = (a, b, t) => ({ u: a.u, n: a.n, round: a.round, w: a.w + (b.w - a.w) * t, y: a.y + (b.y - a.y) * t, rise: a.rise + (b.rise - a.rise) * t });

/** The filled opening, d out of the wall. */
export function fill(out, slot, S, a, y0, d, color) {
  const p = path(a, y0),
    m = [a.u, a.y];
  for (let i = 0; i + 1 < p.length; i++) tri(out, slot, S.f.p(...S.q(...m, d)), S.f.p(...S.q(...p[i + 1], d)), S.f.p(...S.q(...p[i], d)), color);
  tri(out, slot, S.f.p(...S.q(...m, d)), S.f.p(...S.q(...p[0], d)), S.f.p(...S.q(...p.at(-1), d)), color);
}
/** The face between two openings of the same middle: a at depth da outside, b at db inside. */
export function splay(out, slot, S, a, b, y0, da, db, color) {
  const [p, q] = [path(a, y0), path(b, y0)];
  for (let i = 0; i + 1 < p.length; i++) quad(out, slot, S.f, S.q(...p[i], da), S.q(...q[i], db), S.q(...q[i + 1], db), S.q(...p[i + 1], da), color);
}
/** Mouldings of a deep opening: `depths` from the outer arch a to the inner b, in alternating tones. */
export function orders(out, slot, S, a, b, y0, depths, colors) {
  const n = depths.length - 1;
  for (let i = 0; i < n; i++) splay(out, slot, S, lerp(a, b, i / n), lerp(a, b, (i + 1) / n), y0, depths[i], depths[i + 1], colors[i % colors.length]);
}
/** A wall from u0 to u1 and y0 to top(u) with the opening a left out. The corners of top() must lie at a.u. */
export function field(out, slot, S, a, [u0, u1], y0, top, d, color) {
  const T = typeof top === 'number' ? () => top : top,
    q = (u, y) => S.q(u, y, d),
    c = curve(a);
  if (a.u - a.w - u0 > 0.01) quad(out, slot, S.f, q(u0, y0), q(a.u - a.w, y0), q(a.u - a.w, T(a.u - a.w)), q(u0, T(u0)), color);
  if (u1 - a.u - a.w > 0.01) quad(out, slot, S.f, q(a.u + a.w, y0), q(u1, y0), q(u1, T(u1)), q(a.u + a.w, T(a.u + a.w)), color);
  for (let i = 0; i + 1 < c.length; i++) patch(out, slot, S.f, q(...c[i]), q(...c[i + 1]), q(c[i + 1][0], T(c[i + 1][0])), q(c[i][0], T(c[i][0])), color);
}
/** A moulding of thickness t above the line p → q (left to right), standing from d0 to d1. */
export function strip(out, slot, S, p, q, t, d0, d1, color, { ends = false, inner = true, outer = true } = {}) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
    n = [(-(q[1] - p[1]) / l) * t, ((q[0] - p[0]) / l) * t],
    [a, b] = [[p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]]],
    P = (v, d) => S.q(v[0], v[1], d);
  if (t < 0) return strip(out, slot, S, a, b, -t, d0, d1, color, { ends, inner, outer });
  quad(out, slot, S.f, P(p, d1), P(q, d1), P(b, d1), P(a, d1), color);
  if (outer) quad(out, slot, S.f, P(a, d1), P(b, d1), P(b, d0), P(a, d0), color);
  if (inner) quad(out, slot, S.f, P(p, d0), P(q, d0), P(q, d1), P(p, d1), color);
  if (!ends) return;
  quad(out, slot, S.f, P(p, d0), P(p, d1), P(a, d1), P(a, d0), color);
  quad(out, slot, S.f, P(q, d1), P(q, d0), P(b, d0), P(b, d1), color);
}
/** Curled leaves along the line p → q, on its upper side. */
export function crockets(out, slot, S, p, q, n, size, d0, d1, color) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
    t = [(q[0] - p[0]) / l, (q[1] - p[1]) / l],
    m = [-t[1], t[0]],
    up = t[1] > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const s = ((i + 0.6) / n) * l,
      c = [p[0] + t[0] * s, p[1] + t[1] * s],
      A = (a, b) => [c[0] + t[0] * a * size * up + m[0] * b * size, c[1] + t[1] * a * size * up + m[1] * b * size],
      k = [A(-0.5, 0), A(0.2, 0), A(0.55, 1), A(-0.2, 0.9)],
      P = (v, d) => S.q(v[0], v[1], d),
      ring = up > 0 ? k : [k[1], k[0], k[3], k[2]];
    quad(out, slot, S.f, ...ring.map((v) => P(v, d1)), color);
    for (let j = 1; j < 4; j++) {
      const [a, b] = [ring[j], ring[(j + 1) % 4]];
      quad(out, slot, S.f, P(a, d1), P(a, d0), P(b, d0), P(b, d1), color);
    }
  }
}
/** A steep gable from u − w at y0 to its point at y1, with rakes of thickness t, crockets and a cross. */
export function gable(out, slot, S, u, w, y0, y1, t, d0, d1, color, { leaves = 0, size = 0.3, finial = 0, edge = color } = {}) {
  const [a, m, b] = [[u - w, y0], [u, y1], [u + w, y0]];
  strip(out, slot, S, a, m, -t, d0, d1, color, { outer: false });
  strip(out, slot, S, m, b, -t, d0, d1, color, { outer: false });
  // The upper faces of the rakes.
  for (const [p, q] of [[a, m], [m, b]]) quad(out, slot, S.f, S.q(...p, d1), S.q(...q, d1), S.q(...q, d0), S.q(...p, d0), edge);
  if (leaves) {
    crockets(out, slot, S, a, m, leaves, size, (d0 + d1) / 2 - 0.05, d1, color);
    crockets(out, slot, S, m, b, leaves, size, (d0 + d1) / 2 - 0.05, d1, color);
  }
  if (finial) cross(out, slot, S, u, y1 - 0.05, finial, d1 - 0.02, color);
}
/** A leafy cross on a point. */
export function cross(out, slot, S, u, y, h, d, color) {
  const w = h * 0.12;
  slab(out, slot, S, u - w, u + w, y, y + h, d - w * 1.6, d, color, { bottom: false });
  slab(out, slot, S, u - h * 0.32, u + h * 0.32, y + h * 0.5, y + h * 0.74, d - w * 1.9, d + 0.03, color);
}

/**
 * A row of n lancets `pitch` apart about u: columns from y0 to the springing, small gables up to y1.
 * `panel` is the colour behind; with `louvre` its slats are drawn.
 */
export function lancets(out, S, { u, n, pitch, half, y0, spring, y1, d = 0.16 }, detail, { slot = 'trim', color, panelSlot = 'window', panel, louvre = null, lines = 9 }) {
  const w = (n * pitch) / 2;
  if (detail < 2) {
    flat(out, slot, S, u - w - 0.08, u + w + 0.08, y0, y1 - 0.5, 0.04, color);
    if (panelSlot === 'window' || detail) flat(out, panelSlot, S, u - w + 0.14, u + w - 0.14, y0 + 0.05, spring + 0.25, 0.07, panel);
    return;
  }
  flat(out, panelSlot, S, u - w, u + w, y0, spring + half * 1.9, 0.03, panel);
  if (louvre && detail > 2)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < lines; j++) {
        const c = u - w + pitch * (i + 0.5),
          y = y0 + 0.08 + ((spring + half * 0.8 - y0) * j) / lines;
        flat(out, 'window', S, c - half + 0.03, c + half - 0.03, y, y + 0.07, 0.045, louvre);
      }
  for (let i = 0; i < n; i++) {
    const c = u - w + pitch * (i + 0.5),
      a = { u: c, w: half, y: spring, rise: half * 1.75, n: detail > 2 ? 3 : 2 },
      g = pitch / 2,
      foot = spring + (y1 - spring) * 0.22;
    field(out, slot, S, a, [c - g, c + g], spring, (v) => y1 - 0.18 - ((y1 - 0.18 - foot) * Math.abs(v - c)) / g, d, color);
    if (detail < 3) continue;
    splayTop(out, slot, S, a, d, 0.03, color);
    for (const [p, q] of [[[c - g, foot], [c, y1 - 0.18]], [[c, y1 - 0.18], [c + g, foot]]]) quad(out, slot, S.f, S.q(...p, d), S.q(...q, d), S.q(...q, 0), S.q(...p, 0), color);
    slab(out, slot, S, c - 0.06, c + 0.06, y1 - 0.25, y1 + 0.12, 0.02, d + 0.02, color, { bottom: false });
  }
  for (let i = 0; i <= n; i++) {
    const c = u - w + pitch * i;
    slab(out, slot, S, c - 0.09, c + 0.09, y0, spring + 0.05, 0, d + 0.05, color, { bottom: false, top: false });
    if (detail < 3) continue;
    slab(out, slot, S, c - 0.14, c + 0.14, spring - 0.14, spring + 0.08, 0, d + 0.1, color);
    slab(out, slot, S, c - 0.14, c + 0.14, y0, y0 + 0.16, 0, d + 0.1, color, { bottom: false });
    // The little pinnacle between the gables.
    slab(out, slot, S, c - 0.08, c + 0.08, spring + 0.08, y1 - 0.35, 0, d + 0.04, color, { bottom: false, top: false });
    const [y, z] = [y1 - 0.35, y1 + 0.05],
      P = [S.q(c - 0.08, y, d + 0.04), S.q(c + 0.08, y, d + 0.04), S.q(c + 0.08, y, 0), S.q(c - 0.08, y, 0)],
      T = S.q(c, z, 0.06);
    for (let j = 0; j < 3; j++) patch(out, slot, S.f, P[j === 2 ? 3 : j], P[j === 2 ? 0 : j + 1], T, T, color);
  }
}
/** The soffit of an arch without its jambs. */
export function splayTop(out, slot, S, a, da, db, color) {
  const c = curve(a);
  for (let i = 0; i + 1 < c.length; i++) quad(out, slot, S.f, S.q(...c[i], da), S.q(...c[i], db), S.q(...c[i + 1], db), S.q(...c[i + 1], da), color);
}
/** Pointed niches in a band from u0 to u1: a plain strip and n small fields in another colour. */
export function niches(out, slot, S, u0, u1, y0, y1, n, d, color, inner, { innerSlot = slot, share = 0.6 } = {}) {
  flat(out, slot, S, u0, u1, y0, y1, d, color);
  const p = (u1 - u0) / n,
    w = (p * share) / 2,
    h = y1 - y0;
  for (let i = 0; i < n; i++) {
    const c = u0 + p * (i + 0.5),
      q = (a, b) => S.q(c + a, b, d + 0.02),
      [lo, sp, top] = [y0 + h * 0.08, y0 + h * 0.62, y0 + h * 0.88];
    quad(out, innerSlot, S.f, q(-w, lo), q(w, lo), q(w, sp), q(-w, sp), inner);
    patch(out, innerSlot, S.f, q(-w, sp), q(w, sp), q(0, top), q(0, top), inner);
  }
}

/** A square crocketed spire over (x, z), half r wide at y0. */
export function spire(out, slot, f, x, z, r, y0, y1, rows, color, leaf, { size = 0.2 } = {}) {
  const c = [[-1, 1], [1, 1], [1, -1], [-1, -1]],
    tip = f.p(x, y1, z);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [c[i], c[(i + 1) % 4]];
    tri(out, slot, f.p(x + a[0] * r, y0, z + a[1] * r), f.p(x + b[0] * r, y0, z + b[1] * r), tip, color);
  }
  for (let j = 0; j < rows; j++) {
    const t = (j + 0.35) / (rows + 0.3),
      y = y0 + (y1 - y0) * t,
      e = r * (1 - t),
      s = size * (1 - t * 0.45);
    for (const [a, b] of c) {
      // A leaf: three faces from the corner to a point outside it.
      const P = (p, q, h) => f.p(x + a * p, y + h, z + b * q),
        [m, n, k, o] = [P(e, e - s, 0), P(e - s, e, 0), P(e, e, s * 1.1), P(e + s * 0.75, e + s * 0.75, s * 0.7)],
        faces = [[m, k, o], [k, n, o], [n, m, o]];
      for (const q of faces) tri(out, slot, ...(a * b > 0 ? q : [q[1], q[0], q[2]]), leaf);
    }
  }
}
/** A pinnacle: a square shaft with four little gables under its spire. */
export function pinnacle(out, slot, f, x, z, r, y0, y1, y2, detail, color, leaf, { rows = 3, size = 0.18 } = {}) {
  const c = [[-1, 1], [1, 1], [1, -1], [-1, -1]],
    P = (k, y, e = r) => f.p(x + c[k][0] * e, y, z + c[k][1] * e);
  if (y1 > y0) for (let i = 0; i < 4; i++) quadRaw(out, slot, [P(i, y0), P((i + 1) % 4, y0), P((i + 1) % 4, y1), P(i, y1)], color);
  if (detail > 2) {
    const h = Math.min(0.8, r * 1.9);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4,
        [a, b] = [P(i, y1 - 0.02, r * 1.14), P(j, y1 - 0.02, r * 1.14)],
        t = [(a[0] + b[0]) / 2, a[1] + h, (a[2] + b[2]) / 2];
      tri(out, slot, a, b, t, leaf);
    }
  }
  spire(out, slot, f, x, z, r * 0.92, y1, y2, detail > 2 ? rows : 0, color, leaf, { size });
}
const quadRaw = (out, slot, q, color) => {
  tri(out, slot, q[0], q[1], q[2], color);
  tri(out, slot, q[0], q[2], q[3], color);
};

/** A flat or splayed ring about [u, y]: radius r0 at depth d0 to r1 at d1. */
export function ring(out, slot, S, [u, y], r0, d0, r1, d1, n, color) {
  const P = (r, i, d) => S.q(u + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), d);
  for (let i = 0; i < n; i++) quad(out, slot, S.f, P(r1, i, d1), P(r0, i, d0), P(r0, i + 1, d0), P(r1, i + 1, d1), color);
}
export function disc(out, slot, S, [u, y], r, d, n, color, turn = 0) {
  const P = (i) => S.f.p(...S.q(u + r * Math.cos(((i + turn) / n) * 2 * Math.PI), y + r * Math.sin(((i + turn) / n) * 2 * Math.PI), d));
  for (let i = 1; i + 1 < n; i++) tri(out, slot, P(0), P(i), P(i + 1), color);
}
/** A draped figure h high standing at (x, z), its foot at y. */
export function figure(out, slot, f, x, z, y, h, detail, color) {
  const n = detail > 2 ? 7 : 4,
    L = [[0, 0.16, 0.13], [0.35, 0.13, 0.11], [0.6, 0.15, 0.1], [0.8, 0.13, 0.09], [0.845, 0.05, 0.05], [0.88, 0.065, 0.07], [0.95, 0.07, 0.075], [1, 0.03, 0.03]];
  lathe(out, slot, f.xz(x, z), (detail > 2 ? L : [L[0], L[3], L[7]]).map(([t, a, b]) => [f.y + y + t * h, a * h, b * h]), n, color);
}
