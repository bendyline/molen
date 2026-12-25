/**
 * Bracket sets of early Chinese timber halls (Tang to Jin): a square bearing block on the column, arms stepping out from the
 * wall, arms across them, slanting beaks, and the beams they carry, along one side of a hall. Heights in a set are
 * metres over the head of the columns, `d` is metres out from the wall. Built on the wall runs of wa.mjs.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { flat, patch, quad, slab } from './wa.mjs';

/** A wall-like frame at point (x, z) looking along (nx, nz): u across, d outward. */
export function ray(f, [x, z], [nx, nz], k = 1) {
  const l = Math.hypot(nx, nz),
    n = [nx / l, nz / l];
  return { length: 0, f, q: (u, y, d) => [x + n[1] * u + n[0] * d * k, y, z - n[0] * u + n[1] * d * k] };
}
/** The rounded end of an arm in the closeup: [back from the tip, height] from the underside up, in arm heights. */
const ROUND = [[1.15, 0], [0.62, 0.1], [0.22, 0.32], [0, 0.62], [0, 1]];
/** An arm lofted through its rounded ends: `P(along, up, side)` places a point, side -1 or 1. */
function rounded(out, S, P, tips, h, color) {
  const mid = tips.length > 1 ? 0 : 1;
  for (const [e, tip] of tips)
    for (let i = 0; i + 1 < ROUND.length; i++) {
      const [a, b] = [ROUND[i], ROUND[i + 1]].map(([k, v]) => [e * (tip - k * h), v * h]);
      const q = [P(a[0], a[1], -1), P(a[0], a[1], 1), P(b[0], b[1], 1), P(b[0], b[1], -1)];
      if (e < 0) q.reverse();
      quad(out, 'paint', S.f, ...q, color);
      for (const s of [-1, 1]) {
        const f = [P(0, a[1], s), P(a[0], a[1], s), P(b[0], b[1], s), P(0, b[1], s)];
        if (e * s < 0) f.reverse();
        patch(out, 'paint', S.f, ...f, color);
      }
    }
  const l = tips.map(([e, tip]) => e * (tip - ROUND[0][0] * h)),
    [p, q] = mid ? [0, l[0]] : [Math.min(...l), Math.max(...l)];
  quad(out, 'paint', S.f, P(p, 0, -1), P(q, 0, -1), P(q, 0, 1), P(p, 0, 1), color);
  const [t, u] = [Math.min(0, ...tips.map(([e, tip]) => e * tip)), Math.max(0, ...tips.map(([e, tip]) => e * tip))];
  quad(out, 'paint', S.f, P(t, h, 1), P(u, h, 1), P(u, h, -1), P(t, h, -1), color);
}
/** An arm across: its underside is cut back at both ends. */
function cross(out, S, u, half, y, h, d, w, color, detail) {
  if (detail > 2) return rounded(out, S, (a, v, s) => S.q(u + a, y + v, d + (s * w) / 2), [[1, half], [-1, half]], h, color);
  const c = Math.min(h * 0.75, half * 0.35),
    [a, b] = [u - half, u + half],
    [p, q] = [d - w / 2, d + w / 2];
  quad(out, 'paint', S.f, S.q(a + c, y, q), S.q(b - c, y, q), S.q(b, y + h, q), S.q(a, y + h, q), color);
  quad(out, 'paint', S.f, S.q(b - c, y, q), S.q(b - c, y, p), S.q(b, y + h, p), S.q(b, y + h, q), color);
  quad(out, 'paint', S.f, S.q(a + c, y, p), S.q(a + c, y, q), S.q(a, y + h, q), S.q(a, y + h, p), color);
  quad(out, 'paint', S.f, S.q(a, y + h, q), S.q(b, y + h, q), S.q(b, y + h, p), S.q(a, y + h, p), color);
  quad(out, 'paint', S.f, S.q(a + c, y, p), S.q(b - c, y, p), S.q(b - c, y, q), S.q(a + c, y, q), color);
}
/** A bearing block: narrower at the foot. */
export function block(out, S, u, y, d, w, h, color) {
  const a = w / 2,
    b = a * 0.72,
    m = y + h * 0.45;
  const R = (r, v) => [S.q(u - r, v, d + r), S.q(u + r, v, d + r), S.q(u + r, v, d - r), S.q(u - r, v, d - r)];
  const [p, q, t] = [R(b, y), R(a, m), R(a, y + h)];
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) % 4;
    quad(out, 'paint', S.f, p[i], p[n], q[n], q[i], color);
    quad(out, 'paint', S.f, q[i], q[n], t[n], t[i], color);
  }
}
/** An arm straight out, its end cut back below. */
function reach(out, S, u, y, h, d, w, color, detail) {
  if (detail > 2) return rounded(out, S, (a, v, s) => S.q(u - (s * w) / 2, y + v, a), [[1, d]], h, color);
  const c = h * 0.8,
    [a, b] = [u - w / 2, u + w / 2];
  quad(out, 'paint', S.f, S.q(b, y, 0), S.q(b, y + h, 0), S.q(b, y + h, d), S.q(b, y, d - c), color);
  quad(out, 'paint', S.f, S.q(a, y, d - c), S.q(a, y + h, d), S.q(a, y + h, 0), S.q(a, y, 0), color);
  quad(out, 'paint', S.f, S.q(a, y, d - c), S.q(b, y, d - c), S.q(b, y + h, d), S.q(a, y + h, d), color);
  quad(out, 'paint', S.f, S.q(a, y + h, d), S.q(b, y + h, d), S.q(b, y + h, 0), S.q(a, y + h, 0), color);
  if (d > c) quad(out, 'paint', S.f, S.q(a, y, 0), S.q(b, y, 0), S.q(b, y, d - c), S.q(a, y, d - c), color);
}
/** A slanting beak from (d0, y0) down to its tip at (d1, y1), cut to a wedge over its last part. */
function beak(out, S, u, [d0, y0, d1, y1], h, w, color, tip, detail) {
  const [a, b] = [u - w / 2, u + w / 2],
    t = 1 - Math.min(0.9, (d1 - d0) * 0.5) / (d1 - d0),
    m = [d0 + (d1 - d0) * t, y0 + (y1 - y0) * t + h];
  for (const [x, s] of [[a, -1], [b, 1]]) {
    const p = [S.q(x, y0, d0), S.q(x, y1, d1), S.q(x, m[1], m[0]), S.q(x, y0 + h, d0)];
    if (s > 0) p.reverse();
    quad(out, 'paint', S.f, ...p, color);
  }
  quad(out, 'paint', S.f, S.q(a, y1, d1), S.q(b, y1, d1), S.q(b, m[1], m[0]), S.q(a, m[1], m[0]), tip);
  quad(out, 'paint', S.f, S.q(a, m[1], m[0]), S.q(b, m[1], m[0]), S.q(b, y0 + h, d0), S.q(a, y0 + h, d0), color);
  if (detail > 2) quad(out, 'paint', S.f, S.q(a, y0, d0), S.q(b, y0, d0), S.q(b, y1, d1), S.q(a, y1, d1), color);
}
/**
 * One set at u over the height y. spec: w (arm width), h (arm height), block [w, h] or null, out [[y, d]…],
 * cross [[y, d, half]…], beaks [[d0, y0, d1, y1]…], blocks (size of the small blocks).
 */
export function set(out, S, u, y, spec, detail, c) {
  const { w = 0.21, h = 0.26 } = spec;
  if (spec.block) block(out, S, u, y, 0, spec.block[0], spec.block[1], c.dark ?? c.wood);
  for (const [v, d] of spec.out ?? []) {
    reach(out, S, u, y + v, h, d, w, c.wood, detail);
    if (detail > 2) block(out, S, u, y + v + h * 0.86, d - 0.1, 0.26, 0.13, c.tip);
  }
  for (const [d0, y0, d1, y1] of spec.beaks ?? []) beak(out, S, u, [d0, y + y0, d1, y + y1], h, w, c.wood, c.tip, detail);
  for (const [v, d, half] of spec.cross ?? []) {
    cross(out, S, u, half, y + v, h, d, w * 0.9, c.wood, detail);
    if (detail < 3) continue;
    for (const e of [-1, 0, 1]) block(out, S, u + e * (half - 0.12), y + v + h, d, 0.27, 0.15, c.tip);
  }
}
/** The wall between the sets: plaster, crossed by the tie beams at heights `ties`. Its layers reach round the corners. */
export function band(out, S, u0, u1, y0, y1, ties, h, detail, c) {
  flat(out, 'plaster', S, u0 - 0.02, u1 + 0.02, y0, y1, 0.02, c.white);
  for (const v of ties) {
    if (detail > 2) slab(out, 'paint', S, u0 - 0.1, u1 + 0.1, y0 + v, y0 + v + h, 0, 0.1, c.wood, { ends: false });
    else flat(out, 'paint', S, u0 - 0.06, u1 + 0.06, y0 + v, y0 + v + h, 0.06, c.wood);
  }
}
/**
 * All the sets round a hall. `sides` are its walls, `marks[k]` the columns along wall k from 0 to its length.
 * `column` and `between` are specs; `beams` [[height, d]…] run along on the arms; corners take a set each way and one on
 * the diagonal, with its beaks in line. `top` is the height of the sets, `wall` that of the wall behind them.
 */
export function brackets(out, sides, marks, y, detail, c, { column, between = null, ties, beams, h = 0.26, top, wall = top, corners = true, keep = () => true }) {
  sides.forEach((S, k) => {
    if (!keep(k)) return;
    const L = S.length;
    if (detail < 2) {
      // One leaning belt stands for the sets, with a strip above it up to the underside of the eaves.
      flat(out, 'plaster', S, 0, L, y, y + top * 0.36, 0, c.white);
      const o = beams.at(-1)[1],
        e = corners ? o : 0;
      quad(out, 'paint', S.f, S.q(0, y + top * 0.36, 0), S.q(L, y + top * 0.36, 0), S.q(L + e, y + top, o), S.q(-e, y + top, o), c.wood);
      if (wall > top) flat(out, 'paint', S, -e, L + e, y + top, y + wall - 0.12, o, c.wood);
      return;
    }
    band(out, S, 0, L, y, y + wall, detail > 2 ? ties : ties.filter((_, i) => i % 2 === 0), h, detail, c);
    for (const [v, d] of beams) slab(out, 'paint', S, corners ? -d - 0.1 : 0, corners ? L + d + 0.1 : L, y + v, y + v + h, d - 0.1, d + 0.1, c.wood, { ends: false, top: false });
    const m = marks[k];
    m.forEach((u, i) => {
      if (corners || k === 0 || (i > 0 && i + 1 < m.length)) set(out, S, u, y, column, detail, c);
      if (between && i + 1 < m.length) set(out, S, (u + m[i + 1]) / 2, y, between, detail, c);
    });
    if (!corners) return;
    const p = S.q(L, 0, 0),
      a = S.q(L, 0, 1),
      n = sides[(k + 1) % 4],
      b = n.q(0, 0, 1);
    const D = ray(S.f, [p[0], p[2]], [a[0] + b[0] - 2 * p[0], a[2] + b[2] - 2 * p[2]], Math.SQRT2);
    set(out, D, 0, y, { ...column, block: null, cross: detail > 2 ? column.cross.slice(-1) : [], beaks: [...column.beaks, ...(column.corner ?? [])] }, detail, c);
  });
}
