/**
 * Parts of the stone and plastered buildings of the eastern Mediterranean and of Russia that a recipe puts together:
 * walls with many real openings (arched or flat, one over another, under a level or a raking top), courses that
 * follow a path round its corners, polygons and drums as facades, lead domes, onion domes, finials and low roofs.
 *
 * Walls are drawn on the kit's facades: u along, y up, d out. Levels as in every recipe here: 0 skyline, 1 district,
 * 2 street, 3 closeup. No clocks, no randomness.
 */
import { abox, facade, fan, fbox, quad4 as four, lathe, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export { abox, facade, fan, fbox, lathe, rgb, tri, wallFace };
const same = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-4;
/** The kit's quad, or a triangle where two neighbouring corners meet. */
export function quad4(out, slot, a, b, c, d, color) {
  const p = [a, b, c, d].filter((v, i, all) => !same(v, all[(i + 3) % 4]));
  if (p.length === 4) four(out, slot, a, b, c, d, color); else if (p.length === 3) tri(out, slot, ...p, color);
}
export const TAU = Math.PI * 2;
export const pick = (detail, ...values) => values[detail];
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Head of an opening over its springing, [u, h] from the left foot to the right one: 'flat', 'round', 'seg' (a low arc), 'point', 'keel' (an ogee). */
export function head(kind, half, n, rise) {
  if (!kind || kind === 'flat' || n < 1) return [[-half, 0], [half, 0]];
  const curve = {
    round: (t) => [-Math.cos((t * Math.PI) / 2), Math.sin((t * Math.PI) / 2)],
    seg: (t) => { const a = 0.95, s = Math.sin(a); return [-Math.sin(a * (1 - t)) / s, (Math.cos(a * (1 - t)) - Math.cos(a)) / (1 - Math.cos(a))]; },
    point: (t) => { const s = 1 - t; return [-(s * s * s + 3 * s * s * t + 3 * s * t * t * 0.62), 3 * s * s * t * 0.5 + 3 * s * t * t * 0.86 + t * t * t]; },
    keel: (t) => { const s = 1 - t; return [-(s * s * s + 3 * s * s * t * 1.02 + 3 * s * t * t * 0.3), 3 * s * s * t * 0.62 + 3 * s * t * t * 0.72 + t * t * t]; },
  }[kind], r = rise ?? { round: half, seg: half * 0.36, point: half * 1.15, keel: half * 1.25 }[kind];
  const left = Array.from({ length: n + 1 }, (_, i) => { const [a, b] = curve(i / n); return [half * a, r * b]; });
  left[0] = [-half, 0]; left[n] = [0, r];
  return [...left, ...left.slice(0, -1).reverse().map(([u, h]) => [-u, h])];
}
const riseOf = (o) => (!o.head || o.head === 'flat' ? 0 : (o.rise ?? { round: 0.5, seg: 0.18, point: 0.575, keel: 0.625 }[o.head] * o.w));
/** Outline of an opening { u, y, w, h, head }: feet, then the head, left to right, as [u, y]; `h` includes the head. */
export function outline(o, n, grow = 0) {
  const rise = riseOf(o), w = o.w / 2 + grow, spring = o.y + o.h - rise;
  const top = head(n ? o.head : 'flat', w, n, rise ? rise + grow : 0).map(([u, h]) => [o.u + u, spring + h + (rise && n ? 0 : grow + (rise ? rise * 0.6 : 0))]);
  return [[o.u - w, o.y - (o.open ? 0 : 0)], ...top, [o.u + w, o.y]];
}
export const flat = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
/** A polygon on a wall; `ring` runs clockwise seen from outside, as outline() gives it. */
export function shape(out, slot, F, ring, d, color) {
  const p = ring.slice().reverse().filter(([u, y], i, a) => { const [v, z] = a[(i + a.length - 1) % a.length]; return Math.abs(u - v) + Math.abs(y - z) > 1e-3; });
  if (p.length === 4) quad4(out, slot, ...p.map(([u, y]) => F.P(u, y, d)), color); else fan(out, slot, p.map(([u, y]) => F.P(u, y, d)), color);
}

/**
 * A wall u0..u1 from y0 up to `top` (a height, or [[u, y], …] for a raking or stepped line) with openings cut through:
 * { u, y, w, h, head, depth, back, backSlot, cheek, bars: [across, up], barColor, open }. `back` closes the reveal, `open` leaves
 * its foot open (an arch over columns).
 * Below the street level the openings are laid on the wall instead of cut.
 */
export function wall(out, detail, slot, F, [u0, u1], y0, top, holes, color, { d = 0, depth = 0.4, cheek = color, back, backSlot = 'glass', n = pick(detail, 0, 0, 3, 5), barSlot = 'paint', barColor, frame } = {}) {
  const line = typeof top === 'number' ? [[u0, top], [u1, top]] : top;
  const yTop = (u) => { for (let i = 0; i + 1 < line.length; i++) if (u <= line[i + 1][0] + 1e-9) { const [a, b] = [line[i], line[i + 1]]; return a[1] + ((b[1] - a[1]) * (u - a[0])) / Math.max(1e-9, b[0] - a[0]); } return line.at(-1)[1]; };
  const cut = detail > 1, list = holes.map((o) => ({ ...o, ring: outline(o, n) }));
  const cuts = new Set([u0, u1, ...line.map(([u]) => u)]);
  if (cut) for (const o of list) for (const [u] of o.ring) cuts.add(u);
  const us = [...cuts].filter((u) => u >= u0 - 1e-9 && u <= u1 + 1e-9).sort((a, b) => a - b).filter((u, i, a) => !i || u - a[i - 1] > 1e-5);
  const at = (o, u) => { const r = o.ring.slice(1, -1); for (let i = 0; i + 1 < r.length; i++) if (u <= r[i + 1][0] + 1e-6 && r[i + 1][0] - r[i][0] > 1e-9) return r[i][1] + ((r[i + 1][1] - r[i][1]) * (u - r[i][0])) / (r[i + 1][0] - r[i][0]); return r.at(-1)[1]; };
  // Columns without an opening join into one strip.
  let start = null;
  const strip = (a, b) => { if (b - a > 1e-5) quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, yTop(b), d), F.P(a, yTop(a), d), color); };
  for (let i = 0; i + 1 < us.length; i++) {
    const [a, b] = [us[i], us[i + 1]], m = (a + b) / 2, here = cut ? list.filter((o) => m > o.ring[0][0] && m < o.ring.at(-1)[0]).sort((p, q) => p.y - q.y) : [];
    const kink = line.some(([u]) => Math.abs(u - a) < 1e-6);
    if (here.length || kink) { if (start !== null) strip(start, a); start = null; }
    if (!here.length) { if (start === null) start = a; continue; }
    let [la, lb] = [y0, y0];
    for (const o of here) { if (o.y - Math.min(la, lb) > 1e-4) quad4(out, slot, F.P(a, la, d), F.P(b, lb, d), F.P(b, o.y, d), F.P(a, o.y, d), color); la = at(o, a); lb = at(o, b); }
    quad4(out, slot, F.P(a, la, d), F.P(b, lb, d), F.P(b, yTop(b), d), F.P(a, yTop(a), d), color);
  }
  if (start !== null) strip(start, u1);
  for (const o of list) {
    const dep = o.depth ?? depth, bk = o.back ?? back, bs = o.backSlot ?? backSlot, ck = o.cheek ?? cheek, r = o.ring;
    if (!cut) { if (bk) shape(out, bs, F, r, d + 0.05, bk); continue; }
    for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; if (o.open && i === r.length - 1) continue; if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1e-3) quad4(out, o.cheekSlot ?? slot, F.P(...p, d), F.P(...p, d - dep), F.P(...q, d - dep), F.P(...q, d), ck); }
    if (bk) shape(out, bs, F, r, d - dep, bk);
    const [nu, ny] = o.bars ?? [0, 0], bc = o.barColor ?? barColor;
    if (detail > 2 && bc) {
      const t = o.bar ?? 0.05, L = r[0][0], R = r.at(-1)[0], e = d - dep + (o.barOut ?? 0.06);
      for (let k = 1; k <= nu; k++) { const u = L + ((R - L) * k) / (nu + 1); flat(out, barSlot, F, u - t / 2, u + t / 2, o.y, at(o, u) - 0.01, e, bc); }
      for (let k = 1; k <= ny; k++) { const y = o.y + ((o.h - riseOf(o)) * k) / (ny + (riseOf(o) ? 0 : 1)); flat(out, barSlot, F, L, R, y - t / 2, y + t / 2, e + 0.012, bc); }
    }
  }
  if (frame && detail > 1) for (const o of list) surround(out, F, o, n, frame);
}
/** A raised band round an opening: { slot, w, d, color, foot } — `foot` closes it under the sill. */
export function surround(out, F, o, n, { slot = 'trim', w = 0.2, d = 0.08, color, foot = false, base = 0 }) {
  const a = outline(o, n), b = outline(o, n, w);
  if (foot) { b[0][1] -= w; b.at(-1)[1] -= w; }
  const m = a.length, step = foot ? m : m - 1;
  for (let i = 0; i < step; i++) {
    const j = (i + 1) % m;
    quad4(out, slot, F.P(...b[i], d), F.P(...a[i], d), F.P(...a[j], d), F.P(...b[j], d), color);
    quad4(out, slot, F.P(...b[i], base), F.P(...b[i], d), F.P(...b[j], d), F.P(...b[j], base), color);
    quad4(out, slot, F.P(...a[i], d), F.P(...a[i], base), F.P(...a[j], base), F.P(...a[j], d), color);
  }
}

/** A path moved out by d, its corners mitred; a path runs with its outside on the kit's facing side. */
export function shifted(path, d, closed = false) {
  const n = path.length, normal = (i) => { const a = path[i], b = path[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  return path.map((p, i) => { const a = normal(closed ? (i + n - 1) % n : Math.max(0, i - 1)), b = normal(closed ? i : Math.min(n - 2, i)), k = 1 + a[0] * b[0] + a[1] * b[1], t = k < 0.3 ? 1 : 1 / k; return [p[0] + (a[0] + b[0]) * d * t, p[1] + (a[1] + b[1]) * d * t]; });
}
/** A course along a path: profile [[d, y], …] from its lower inner edge out and up to its upper inner edge. */
export function course(out, slot, path, profile, color, { closed = true, ends = false } = {}) {
  const lines = profile.map(([d]) => shifted(path, d, closed)), n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [A, B, y, Y] = [lines[k], lines[k + 1], profile[k][1], profile[k + 1][1]];
    for (let i = 0; i < n; i++) { const j = (i + 1) % path.length; quad4(out, slot, [A[i][0], y, A[i][1]], [A[j][0], y, A[j][1]], [B[j][0], Y, B[j][1]], [B[i][0], Y, B[i][1]], color); }
  }
  if (ends && !closed) for (const e of [0, path.length - 1]) { const p = profile.map(([, y], k) => [lines[k][e][0], y, lines[k][e][1]]); fan(out, slot, e ? p : p.reverse(), color); }
}
/** The sides of a closed path as facades, u from 0 to F.length. */
export const sidesOf = (path) => path.map((p, i) => wallFace(p, path[(i + 1) % path.length]));
/** Corners of a rectangle as a path with its outside out. */
export const rect = (x0, z0, x1, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
/** An n-gon of apothem a whose first side looks to +Z, or to `turn` from +Z towards +X. */
export const ngon = ([x, z], a, n, turn = 0) => Array.from({ length: n }, (_, i) => { const t = turn + ((i - 0.5) / n) * TAU, r = a / Math.cos(Math.PI / n); return [x + r * Math.sin(t), z + r * Math.cos(t)]; });
/** A square of half width a with its corners cut by c. */
export const cut = ([x, z], a, c, b = a) => [[-a + c, b], [a - c, b], [a, b - c], [a, -b + c], [a - c, -b], [-a + c, -b], [-a, -b + c], [-a, b - c]].map(([u, v]) => [x + u, z + v]);

/** A roof from the path at y closing to the inner path at Y (same count), with an optional flat top. */
export function slope(out, slot, a, y, b, Y, color, { top = false, topColor = color, skip = [] } = {}) {
  const n = a.length;
  for (let i = 0; i < n; i++) { if (skip.includes(i)) continue; const j = (i + 1) % n; const p = [[a[i][0], y, a[i][1]], [a[j][0], y, a[j][1]], [b[j][0], Y, b[j][1]], [b[i][0], Y, b[i][1]]]; if (Math.hypot(b[i][0] - b[j][0], b[i][1] - b[j][1]) < 1e-3) tri(out, slot, p[0], p[1], p[2], color); else quad4(out, slot, ...p, color); }
  if (top) fan(out, slot, b.map(([x, z]) => [x, Y, z]), topColor);
}

/** Rows [y, r] of a dome of radius r and height h standing at y: 'round', 'low' (a cap), 'onion', 'bulb'. */
export function domeRows(kind, y, r, h, rows) {
  const at = {
    round: (t) => [Math.cos((t * Math.PI) / 2), Math.sin((t * Math.PI) / 2)],
    // Swells over its neck and draws up to a point.
    onion: (t) => { const s = 1 - t, c = (p) => s * s * s * s * p[0] + 4 * s * s * s * t * p[1] + 6 * s * s * t * t * p[2] + 4 * s * t * t * t * p[3] + t * t * t * t * p[4]; return [c([0.72, 1.34, 1.18, 0.16, 0.05]), c([0, 0.16, 0.66, 0.74, 1])]; },
  }[kind];
  return Array.from({ length: rows + 1 }, (_, i) => { const [a, b] = at(i / rows); return [y + h * b, Math.max(0, r * a)]; });
}
/** A turned body: rows [y, r]. */
export const turned = (out, slot, c, rows, n, color, opt = {}) => lathe(out, slot, c, rows.map(([y, r]) => [y, r, r]), n, color, { capTop: false, ...opt });
/** Standing seams of a lead or copper roof over the same rows. */
export function seams(out, slot, [x, z], rows, n, w, lift, color, turn = 0) {
  for (let i = 0; i < n; i++) {
    const a = turn + (i / n) * TAU, [c, s] = [Math.cos(a), Math.sin(a)], P = ([y, r], k, e) => [x + (r + e) * c - k * s, y + e * 0.5, z + (r + e) * s + k * c];
    for (let j = 0; j + 1 < rows.length; j++) {
      const [p, q] = [rows[j], rows[j + 1]], k0 = Math.min(w, p[1] * 0.2), k1 = Math.min(w, q[1] * 0.2);
      if (q[1] < 0.02) { tri(out, slot, P(p, 0, lift), P(p, -k0, -0.03), P(q, 0, 0), color); tri(out, slot, P(p, k0, -0.03), P(p, 0, lift), P(q, 0, 0), color); continue; }
      quad4(out, slot, P(p, 0, lift), P(p, -k0, -0.03), P(q, -k1, -0.03), P(q, 0, lift), color);
      quad4(out, slot, P(p, k0, -0.03), P(p, 0, lift), P(q, 0, lift), P(q, k1, -0.03), color);
    }
  }
}
/** The gilded finial of a mosque: balls on a rod and a crescent, h high from y. */
export function alem(out, detail, [x, z], y, h, color, slot = 'metal') {
  const n = pick(detail, 3, 4, 6, 10), k = h;
  if (detail < 1) return turned(out, slot, [x, z], [[y, 0.12 * k], [y + 0.2 * k, 0.14 * k], [y + h, 0]], n, color);
  if (detail < 3) return turned(out, slot, [x, z], [[y - 0.03 * k, 0.17 * k], [y + 0.18 * k, 0.06 * k], [y + 0.39 * k, 0.09 * k], [y + 0.5 * k, 0.04 * k], [y + 0.62 * k, 0.065 * k], [y + 0.95 * k, 0]], n, color);
  turned(out, slot, [x, z], [[y - 0.03 * k, 0.17 * k], [y + 0.1 * k, 0.15 * k], [y + 0.2 * k, 0.05 * k], [y + 0.3 * k, 0.04 * k], [y + 0.36 * k, 0.09 * k], [y + 0.42 * k, 0.09 * k], [y + 0.48 * k, 0.03 * k], [y + 0.55 * k, 0.03 * k], [y + 0.59 * k, 0.065 * k], [y + 0.63 * k, 0.065 * k], [y + 0.67 * k, 0.02 * k], [y + 0.83 * k, 0.015 * k]], n, color);
  const m = pick(detail, 0, 0, 5, 9), ring = (t) => { const a = -Math.PI / 2 + (t - 0.5) * 5.1; return [[0.085 * k * Math.cos(a), y + 0.91 * k + 0.085 * k * Math.sin(a)], [0.062 * k * Math.cos(a), y + 0.925 * k + 0.066 * k * Math.sin(a)]]; };
  for (const s of [1, -1]) { const F = facade([x, z], [s, 0]); for (let i = 0; i < m; i++) { const [a, b] = ring(i / m), [c, e] = ring((i + 1) / m); quad4(out, slot, F.P(...a, 0.012), F.P(...c, 0.012), F.P(...e, 0.012), F.P(...b, 0.012), color); } }
}
/** An Orthodox cross with `bars` crossbars, h high, its face to +Z and −Z. */
export function cross(out, detail, [x, z], y, h, color, { slot = 'metal', bars = 3, t = pick(detail, 0.06, 0.045, 0.03, 0.02) * h, along = [1, 0] } = {}) {
  const F = facade([x, z], along), b = (u0, u1, y0, y1) => fbox(out, slot, F, u0, u1, y0, y1, -t / 2, t / 2, color, { bottom: detail > 1 });
  b(-t / 2, t / 2, y, y + h);
  b(-0.24 * h, 0.24 * h, y + 0.64 * h, y + 0.64 * h + t);
  if (detail > 1 && bars > 1) b(-0.12 * h, 0.12 * h, y + 0.8 * h, y + 0.8 * h + t);
  if (detail > 1 && bars > 2) { const s = 0.13 * h, y0 = y + 0.36 * h; for (const e of [1, -1]) { const G = facade([x, z], along.map((v) => v * e)); quad4(out, slot, G.P(-s, y0 + e * 0.05 * h, t / 2), G.P(s, y0 - e * 0.05 * h, t / 2), G.P(s, y0 - e * 0.05 * h + t, t / 2), G.P(-s, y0 + e * 0.05 * h + t, t / 2), color); } }
}
/** A pierced screen: rows of small dark cells laid on a pale panel. */
export function lattice(out, slot, F, u0, u1, y0, y1, d, nu, ny, color, r = 0.36) {
  const a = (u1 - u0) / nu, b = (y1 - y0) / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nu; i++) { const u = u0 + a * (i + 0.5), y = y0 + b * (j + 0.5); quad4(out, slot, F.P(u, y - b * r, d), F.P(u + a * r, y, d), F.P(u, y + b * r, d), F.P(u - a * r, y, d), color); }
}

/** Part of a turned body from angle a0 to a1, angles from +Z towards +X; rows [y, r] from the bottom up. */
export function sector(out, slot, [x, z], rows, a0, a1, n, color) {
  const P = ([y, r], t) => [x + r * Math.sin(t), y, z + r * Math.cos(t)];
  for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n; for (let j = 0; j + 1 < rows.length; j++) quad4(out, slot, P(rows[j], a), P(rows[j], b), P(rows[j + 1], b), P(rows[j + 1], a), color); }
}
/** Seams on a sector. */
export function sectorSeams(out, slot, c, rows, a0, a1, n, w, lift, color) {
  for (let i = 0; i <= n; i++) {
    const t = a0 + ((a1 - a0) * i) / n, F = facade(c, [Math.cos(t), -Math.sin(t)]);
    for (let j = 0; j + 1 < rows.length; j++) { const [p, q] = [rows[j], rows[j + 1]], k = (r) => Math.min(w, r * 0.2); quad4(out, slot, F.P(-k(p[1]), p[0] + lift * 0.6, p[1] + lift), F.P(k(p[1]), p[0] + lift * 0.6, p[1] + lift), F.P(k(q[1]), q[0] + lift * 0.6, q[1] + lift), F.P(-k(q[1]), q[0] + lift * 0.6, q[1] + lift), color); }
  }
}
/** Sides of a part of a polygonal drum, as facades: radius r at its corners. */
export const arcSides = ([x, z], r, a0, a1, n) => Array.from({ length: n }, (_, i) => { const P = (t) => [x + r * Math.sin(t), z + r * Math.cos(t)]; return wallFace(P(a0 + ((a1 - a0) * i) / n), P(a0 + ((a1 - a0) * (i + 1)) / n)); });
/** An arcade on posts: arches between the marks `us` over the springing y0, up to `top`, t thick; both faces and the soffits. */
export function arcade(out, detail, slot, F, us, y0, top, { t = 0.5, gap = 0.45, rise = 0.5, head: kind = 'point', color, inner = color, bands, bandSlot = slot } = {}) {
  const holes = us.slice(0, -1).map((a, i) => { const w = us[i + 1] - a - gap; return { u: (a + us[i + 1]) / 2, y: y0, w, h: Math.min(w * rise, top - y0 - 0.15), head: kind, rise: Math.min(w * rise, top - y0 - 0.15), open: true, depth: t }; }), L = [us[0], us.at(-1)], G = { P: (u, y, d) => F.P(-u, y, -t - d) };
  if (detail < 2) { const y = y0 + (detail ? 0.62 : 0.5) * (holes[0]?.h ?? 0); flat(out, slot, F, ...L, y, top, 0, color); flat(out, slot, G, -L[1], -L[0], y, top, 0, inner); return holes; }
  wall(out, detail, slot, F, L, y0, top, holes, color, { depth: t, n: pick(detail, 0, 0, 2, 5) });
  wall(out, detail, slot, G, [-L[1], -L[0]], y0, top, holes.map((o) => ({ ...o, u: -o.u, depth: 0.001 })), inner, { n: pick(detail, 0, 0, 2, 5) });
  if (bands && detail > 2) for (const o of holes) voussoirs(out, bandSlot, F, o, 5, 0.36, 0.02, bands);
  return holes;
}
/** Wedges of alternating colours round an arch. */
export function voussoirs(out, slot, F, o, n, w, d, colors) {
  const a = outline(o, n).slice(1, -1), b = outline(o, n, w).slice(1, -1);
  for (let i = 0; i + 1 < a.length; i++) quad4(out, slot, F.P(...b[i], d), F.P(...a[i], d), F.P(...a[i + 1], d), F.P(...b[i + 1], d), colors[i % colors.length]);
}
