/**
 * Twickenham Stadium, London: the home of England rugby, a closed three-tier bowl with a ring of open steel trusses round its roof.
 *
 * Frame (footprint.json): origin at the middle of the pitch, +X runs along it to the north-northwest (the North Stand), -X to the South Stand with
 * its hotel, +Z is the East Stand with the glass block of 2018, -Z the West Stand. Y = 0 is the ground outside; the pitch lies on it.
 * Plan: the mapped outline of the bowl and of the south buildings. Heights: read off two open aerial photographs whose cameras were solved
 * together from mapped buildings and from the four towers that stand in both.
 * Everything in the bowl is lofted on one closed path: `d` is the way out from the corner points (58, 33.5).
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const RAD = Math.PI / 180;
const lerp = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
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
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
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
/** An open-ended bar of `n` sides from a to b. */
function bar(out, slot, a, b, w, color, n = 4) {
  const v = b.map((x, i) => x - a[i]),
    l = Math.hypot(...v);
  if (l < 1e-6) return;
  const t = v.map((x) => x / l),
    r = Math.abs(t[1]) < 0.95 ? [t[2], 0, -t[0]] : [1, 0, 0],
    k = Math.hypot(...r),
    s = r.map((x) => x / k),
    q = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]];
  const h = w / 2 / Math.cos(Math.PI / n);
  const R = (c, i) => {
    const e = ((i + 0.5) / n) * 2 * Math.PI;
    return c.map((x, j) => x + (s[j] * Math.cos(e) + q[j] * Math.sin(e)) * h);
  };
  for (const i of range(n)) quad4(out, slot, R(a, i), R(a, i + 1), R(b, i + 1), R(b, i), color);
}
/** A flat truss between two chords given as point lists of equal length. */
function lattice(out, slot, A, B, w, color, { web = w * 0.6, posts = true, zig = true, a = true, b = true, n = 4, alt = 0 } = {}) {
  for (let i = 0; i + 1 < A.length; i++) {
    if (a) bar(out, slot, A[i], A[i + 1], w, color, n);
    if (b) bar(out, slot, B[i], B[i + 1], w, color, n);
    if (zig) bar(out, slot, (i + alt) % 2 ? A[i] : B[i], (i + alt) % 2 ? B[i + 1] : A[i + 1], web, color, 3);
  }
  if (posts) for (const i of range(A.length)) bar(out, slot, A[i], B[i], web, color, 3);
}
/** Plan paths round the pitch: `p` a point, `u` the way out, `k` a tag; counterclockwise from above. */
const line = (a, b, u, n, k, last = false) => range(n + (last ? 1 : 0)).map((i) => ({ p: lerp(a, b, i / n), u, k }));
/** A corner round [x, z], from `from` to `to` degrees measured from +Z toward +X. */
const arc = (c, from, to, n, k, last = false, r = 1) =>
  range(n + (last ? 1 : 0)).map((i) => {
    const t = (from + ((to - from) * i) / n) * RAD;
    return { p: c, u: [Math.sin(t) * r, Math.cos(t) * r], k, t: t / RAD };
  });
const at = (p, d) => [p.p[0] + p.u[0] * d, p.p[1] + p.u[1] * d];
const on = (p, d, y) => [p.p[0] + p.u[0] * d, y, p.p[1] + p.u[1] * d];
const val = (v, p) => (typeof v === 'function' ? v(p) : v);
/** Lofts a profile of [d, y, color?, slot?] round a path; `inward` turns its faces to the pitch. */
function shell(out, slot, L, profile, color, inward = false) {
  for (let k = 0; k + 1 < profile.length; k++) {
    const [d, y] = profile[k],
      [D, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i + 1 < L.length; i++) {
      const [e, f] = [L[i], L[i + 1]];
      const q = [on(e, val(d, e), val(y, e)), on(f, val(d, f), val(y, f)), on(f, val(D, f), val(Y, f)), on(e, val(D, e), val(Y, e))];
      const p = inward ? [q[1], q[0], q[3], q[2]] : q,
        c = typeof tint === 'function' ? tint(e, i) : tint;
      if (!c) continue;
      const same = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]) < 1e-3;
      if (same(p[0], p[1])) tri(out, own, p[0], p[2], p[3], c);
      else if (same(p[2], p[3])) tri(out, own, p[0], p[1], p[2], c);
      else {
        // A twisted patch is two triangles.
        const u = p[1].map((v, j) => v - p[0][j]), w = p[2].map((v, j) => v - p[0][j]), z = p[3].map((v, j) => v - p[0][j]);
        const det = u[0] * (w[1] * z[2] - w[2] * z[1]) - u[1] * (w[0] * z[2] - w[2] * z[0]) + u[2] * (w[0] * z[1] - w[1] * z[0]);
        if (Math.abs(det) < 1e-3 * Math.max(1, Math.hypot(...u) * Math.hypot(...z))) quad4(out, own, ...p, c);
        else { tri(out, own, p[0], p[1], p[2], c); tri(out, own, p[0], p[2], p[3], c); }
      }
    }
  }
}
/** Points every `step` meters along a path at depth `d`, each with its way out. */
function along(L, d, step) {
  const s = [0];
  for (let i = 0; i + 1 < L.length; i++) s.push(s[i] + Math.hypot(at(L[i + 1], d)[0] - at(L[i], d)[0], at(L[i + 1], d)[1] - at(L[i], d)[1]));
  const n = Math.max(1, Math.round(s[s.length - 1] / step));
  return range(n).map((k) => {
    const v = ((k + 0.5) * s[s.length - 1]) / n;
    let i = 0;
    while (s[i + 1] < v) i++;
    const f = (v - s[i]) / (s[i + 1] - s[i]);
    return { p: lerp(L[i].p, L[i + 1].p, f), u: lerp(L[i].u, L[i + 1].u, f), k: L[i].k, s: v };
  });
}
/** The plan direction along a path at p. */
const side = (p) => {
  const l = Math.hypot(...p.u);
  return [p.u[1] / l, -p.u[0] / l];
};
/** A color taken down. */
const dim = (c, f) => c.map((v, i) => (i < 3 ? v * f : v));
/** One tier of seats: rows, aisles, stairways up through it, a parapet in front and its underside. */
function tier(out, L, detail, [d0, y0], [d1, y1], { rows, seat, wall = CON, parapet = 1.2, lip = 0.9, soffit = 0, aisle = 9, vom = 0, vf = 0.36, under = DARK, seatSlot = 'seats' }) {
  const n = pick(detail, 1, 1, Math.max(2, Math.round(rows / 3)), rows);
  if (detail < 2) shell(out, seatSlot, L, [[d0, y0 + lip], [d1, y1]], seat, true);
  else {
    const s = [];
    for (const i of range(n)) {
      const [a, b] = [i / n, (i + 1) / n].map((f) => [d0 + 1.1 + (d1 - d0 - 1.1) * f, y0 + (y1 - y0) * f]);
      if (!i) s.push([a[0], y0]);
      s.push([a[0], b[1], (p, j) => dim(seat(p, j, i / n), 0.72), seatSlot], [b[0], b[1], (p, j) => seat(p, j, i / n), seatSlot]);
    }
    shell(out, 'concrete', L, [[d0, y0 + lip], [d0 + 0.3, y0 + lip], [d0 + 0.3, y0], [d0 + 1.1, y0]], wall, true);
    shell(out, seatSlot, L, s, wall, true);
    const up = (y1 - y0) / n,
      go = (d1 - d0 - 1.1) / n;
    for (const p of aisle ? along(L, d0, detail > 2 ? aisle : aisle * 2) : []) {
      const w = side(p),
        P = (d, e, y) => { const q = at(p, d); return [q[0] + w[0] * e, y, q[1] + w[1] * e]; };
      face(out, 'mark', [P(d0 + 1.1, -0.6, y0 + up + 0.1), P(d0 + 1.1, 0.6, y0 + up + 0.1), P(d1 - go, 0.6, y1 + 0.1), P(d1 - go, -0.6, y1 + 0.1)], UP, AISLE);
    }
    for (const p of vom ? along(L, d0, vom) : []) {
      const w = side(p),
        f = vf,
        [a, y] = [d0 + 1.1 + (d1 - d0 - 1.1) * f, y0 + (y1 - y0) * f],
        b = a + (3 * go) / up,
        P = (d, e, h) => { const q = at(p, d); return [q[0] + w[0] * e, y + h, q[1] + w[1] * e]; };
      const back = Math.min(b, d1);
      face(out, 'mark', [P(a, -1.1, 0), P(a, 1.1, 0), P(a, 1.1, 2.1), P(a, -1.1, 2.1)], [-p.u[0], 0, -p.u[1]], DARK);
      for (const e of [-1.4, 1.4]) face(out, 'concrete', [P(a + 0.1, e, 0), P(back, e, 2.4), P(a + 0.1, e, 2.4)], [w[0] * e, 0, w[1] * e], CON);
      face(out, 'concrete', [P(a + 0.1, -1.4, 2.4), P(a + 0.1, 1.4, 2.4), P(back, 1.4, 2.4), P(back, -1.4, 2.4)], UP, CON2);
      face(out, 'concrete', [P(a + 0.1, -1.4, 0), P(a + 0.1, 1.4, 0), P(a + 0.1, 1.4, 2.4), P(a + 0.1, -1.4, 2.4)], [-p.u[0], 0, -p.u[1]], CON);
    }
  }
  if (parapet) shell(out, 'concrete', L, [[d0, y0 - parapet], [d0, y0 + lip]], wall, true);
  if (soffit) shell(out, 'shade', L, [[d0 + soffit, y0 - parapet], [d0, y0 - parapet]], under, true);
}
/** Closes the end of a tier: the outline of [d, y] standing at p, looking toward `s` along the path. */
function gable(out, slot, p, outline, s, color) {
  const w = side(p);
  face(out, slot, outline.map(([d, y]) => on(p, d, y)), [w[0] * s, 0, w[1] * s], color);
}
/** Letters as strokes on a 4 by 6 grid. */
const GLYPH = {
  A: '0026 2640 1232', B: '0006 0636 3645 4544 4433 3303 3342 4241 4130 3000', C: '4536 3616 1605 0501 0110 1030 3041', D: '0006 0626 2644 4442 4220 2000',
  E: '4000 0006 0646 0333', F: '0006 0646 0333', G: '4536 3616 1605 0501 0110 1030 3041 4143 4323', H: '0006 4046 0343', I: '2026', J: '4641 4130 3010 1001', K: '0006 0246 1340',
  L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '1030 3041 4145 4536 3616 1605 0501 0110', P: '0006 0636 3645 4544 4433 3303', Q: '1030 3041 4145 4536 3616 1605 0501 0110 2240',
  R: '0006 0636 3645 4544 4433 3303 2340', S: '4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001', T: '2026 0646', U: '0601 0110 1030 3041 4146', V: '0620 2046', W: '0610 1023 2330 3046', X: '0046 0640', Y: '0623 2346 2320', Z: '0646 4600 0040',
  '1': '2026 2615', '8': '1030 3041 4142 4233 3313 1304 0405 0516 1636 3645 4544 4433 1302 0201 0110', '.': '2021', '-': '1333',
};
/** Writes `text` through map(u, v) → point, u centered, v up from 0; `size` the letters' height. */
function write(out, slot, map, text, size, color, dir, { weight = 0.17, gap = 1.1 + weight * 6, narrow = 1 } = {}) {
  const k = (size / 6) * narrow,
    r = size / 6,
    adv = 4 * k + gap * r,
    w = (size * weight) / 2,
    width = (c) => (c === ' ' ? 0.55 : c === 'I' || c === '.' || c === '1' ? 0.62 : 1) * adv;
  let u = -([...text].reduce((s, c) => s + width(c), 0) - gap * r) / 2;
  for (const c of text) {
    const thin = c === 'I' || c === '.' || c === '1' ? 1 : 0;
    for (const s of (GLYPH[c] ?? '').split(' ').filter(Boolean)) {
      const [a, b, e, f] = [...s].map(Number),
        [x0, y0, x1, y1] = [u + (a - thin) * k, b * r, u + (e - thin) * k, f * r],
        l = Math.hypot(x1 - x0, y1 - y0),
        [tx, ty] = [((x1 - x0) / l) * w, ((y1 - y0) / l) * w];
      const q = [[x0 - tx - ty, y0 - ty + tx], [x0 - tx + ty, y0 - ty - tx], [x1 + tx + ty, y1 + ty - tx], [x1 + tx - ty, y1 + ty + tx]];
      face(out, slot, q.map(([x, y]) => map(x, y + w)), dir, color);
    }
    u += width(c);
  }
}
/** Writes on a wall. */
const sign = (out, slot, F, text, u, y, size, d, color, o) => write(out, slot, (x, v) => F.P(u + x, y + v, d), text, size, color, [F.normal[0], 0, F.normal[1]], o);
/** The pitch with its mown stripes, lines and goals; `hx`, `hz` half its length along x and width along z. */
function pitch(out, detail, { hx = 52.5, hz = 34, ex = 57, ez = 39, y = 0.35, stripes = 18, cx = 0, cz = 0, across = false, apron } = {}) {
  const Q = (slot, a, b, c, d, Y, color) => face(out, slot, [[cx + a, Y, cz + b], [cx + a, Y, cz + d], [cx + c, Y, cz + d], [cx + c, Y, cz + b]], UP, color);
  if (apron) face(out, 'turf', apron.map(([a, b]) => [a, y - 0.1, b]), UP, EDGE);
  else Q('turf', -ex, -ez, ex, ez, y - 0.1, EDGE);
  const n = pick(detail, 1, Math.min(8, stripes), stripes, stripes);
  for (const i of range(n)) {
    const [a, b] = [i / n, (i + 1) / n],
      c = i % 2 || !detail ? TURF : TURF2;
    if (across) Q('turf', -hx, -hz + 2 * hz * a, hx, -hz + 2 * hz * b, y, c);
    else Q('turf', -hx + 2 * hx * a, -hz, -hx + 2 * hx * b, hz, y, c);
  }
  if (!detail) return;
  const w = pick(detail, 0, 0.25, 0.12, 0.07),
    l = (a, b, c, d) => Q('mark', Math.min(a, c) - w, Math.min(b, d) - w, Math.max(a, c) + w, Math.max(b, d) + w, y + 0.06, LINE);
  l(-hx, -hz, hx, -hz);
  l(-hx, hz, hx, hz);
  l(0, -hz, 0, hz);
  for (const s of [-1, 1]) {
    l(s * hx, -hz, s * hx, hz);
    const area = (h, d) => {
      l(s * (hx - d), -h, s * (hx - d), h);
      for (const e of [-1, 1]) l(s * hx, e * h, s * (hx - d), e * h);
    };
    area(20.15, 16.5);
    if (detail < 2) continue;
    area(9.15, 5.5);
    Q('mark', s * (hx - 11) - 0.15, -0.15, s * (hx - 11) + 0.15, 0.15, y + 0.06, LINE);
    const G = (x, h, z) => [cx + s * x, y + h, cz + z];
    for (const z of [-3.66, 3.66]) {
      bar(out, 'mark', G(hx, 0, z), G(hx, 2.44, z), 0.16, LINE);
      if (detail > 2) { bar(out, 'mark', G(hx, 2.44, z), G(hx + 1, 2.44, z), 0.08, LINE); bar(out, 'mark', G(hx + 1, 2.44, z), G(hx + 2, 0, z), 0.08, LINE); }
    }
    bar(out, 'mark', G(hx, 2.44, -3.74), G(hx, 2.44, 3.74), 0.16, LINE);
    const m = detail > 2 ? 12 : 6;
    for (const i of range(m)) {
      const t = (k) => { const e = -0.926 + (1.852 * k) / m; return [cx + s * (hx - 11 - Math.cos(e) * 9.15), cz + Math.sin(e) * 9.15, Math.cos(e), Math.sin(e)]; };
      const [p, q] = [t(i), t(i + 1)],
        R = ([a, b, c, e], r) => [a - s * c * r, y + 0.06, b + e * r];
      face(out, 'mark', [R(p, -w), R(q, -w), R(q, w), R(p, w)], UP, LINE);
    }
  }
  const m = pick(detail, 0, 12, 24, 40);
  for (const i of range(m)) {
    const [a, b] = [i, i + 1].map((k) => (k / m) * Math.PI * 2),
      p = (t, r) => [cx + Math.sin(t) * r, y + 0.06, cz + Math.cos(t) * r];
    face(out, 'mark', [p(a, 9.15 - w), p(b, 9.15 - w), p(b, 9.15 + w), p(a, 9.15 + w)], UP, LINE);
  }
}
/** The closed path round a rectangle of half sides a, b: `m` steps a side, `n` a corner, counterclockwise from above, its corners turning on their points. */
const oblong = (a, b, n, m = 1) => [
  ...line([-a, -b], [-a, b], [-1, 0], m, 'W'), ...arc([-a, b], -90, 0, n, 'SW'), ...line([-a, b], [a, b], [0, 1], m, 'S'), ...arc([a, b], 0, 90, n, 'SE'),
  ...line([a, b], [a, -b], [1, 0], m, 'E'), ...arc([a, -b], 90, 180, n, 'NE'), ...line([a, -b], [-a, -b], [0, -1], m, 'N'), ...arc([-a, -b], 180, 270, n, 'NW'), { p: [-a, -b], u: [-1, 0], k: 'W' },
];
/** A roof lofted along a path: `top` runs from its outer edge in to the pitch as [d, y, color?, slot?], `th` thick, closed at the ends. */
function cover(out, L, top, th, color, { under = UNDER, edge = color, edgeSlot = 'clad', ends = true, slot = 'roof' } = {}) {
  const low = top.map(([d, y]) => [d, (p) => val(y, p) - th]);
  shell(out, slot, L, top, color);
  if (under) shell(out, 'shade', L, low.slice().reverse(), under);
  const [a, z] = [top[0], top[top.length - 1]];
  shell(out, edgeSlot, L, [[a[0], low[0][1]], [a[0], a[1]]], edge);
  shell(out, edgeSlot, L, [[z[0], z[1]], [z[0], low[top.length - 1][1]]], edge);
  if (ends) for (const [p, s] of [[L[0], -1], [L[L.length - 1], 1]]) for (let i = 0; i + 1 < top.length; i++) gable(out, edgeSlot, p, [top[i], top[i + 1], low[i + 1], low[i]].map(([d, y]) => [val(d, p), val(y, p)]), s, edge);
}
/** The painted looks share one material: a model costs a draw call for each it has. */
const PAINT = ['shade', 'seats', 'steel', 'turf', 'mark'];
const folded = (draw) => (out) => {
  const to = {};
  for (const how of ['addQuad', 'addTriangle', 'addConvexPolygon']) to[how] = (slot, ...rest) => out[how](PAINT.includes(slot) ? 'paint' : slot, ...rest);
  return draw(to);
};

// ------------------------------------------------------------------------------------- the stadium

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  clad: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.55, metallic: 0.05 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const CON = rgb('b5b0a4'),
  CON2 = rgb('99958b'),
  DARK = rgb('3a3b3b'),
  UNDER = rgb('8d8f8c'),
  SEAT = rgb('1f5a49'),
  SEAT2 = rgb('246453'),
  WHITE = rgb('e9eae6'),
  STEEL = rgb('b9bcbd'),
  FELT = rgb('9c988d'),
  CLEAR = rgb('d5d6d0'),
  OLIVE = rgb('6f7450'),
  OLIVE2 = rgb('99a064'),
  PANEL = rgb('5d5f63'),
  INFILL = rgb('6d6f70'),
  GLASS = rgb('41605f'),
  GLASS2 = rgb('4f8079'),
  FRAME = rgb('2f3a3b'),
  RIM = rgb('757b79'),
  SAND = rgb('ab9a80'),
  STONE = rgb('c3bfb5'),
  BLUE = rgb('23408f'),
  RED = rgb('b02c33'),
  TRACK = rgb('6b6a60'),
  TURF = rgb('4c8238'),
  TURF2 = rgb('5a9143'),
  EDGE = rgb('46773a'),
  LINE = rgb('f3f3ee'),
  AISLE = rgb('a39d90');
const seat = (p, i, f = 0) => (Math.floor(f * 40) % 2 ? SEAT2 : SEAT);

const [CX, CZ] = [58, 33.5]; // the corner points of the path
const outD = (p) => 64.8 + (p.u[0] > 0 ? 10 : 3.7) * Math.abs(p.u[0]) ** 2 * Math.abs(p.u[0]); // the columns' line
const cladD = (p) => 63.2 + (p.u[0] > 0 ? 4 : -3.4) * Math.abs(p.u[0]) ** 2; // where the roof's sheets end
const IN = 21.5;
const roofY = (f) => 37 + 0.6 * f;
const bowl = (detail) => oblong(CX, CZ, pick(detail, 2, 3, 4, 8), pick(detail, 1, 1, 2, 6));
const node = (deg) => ({ p: [Math.sign(Math.round(Math.sin(deg * RAD) * 1e6)) * CX, Math.sign(Math.round(Math.cos(deg * RAD) * 1e6)) * CZ], u: [Math.sin(deg * RAD), Math.cos(deg * RAD)] });
const west = (x) => ({ p: [x, -CZ], u: [0, -1] }), north = (z) => ({ p: [CX, z], u: [1, 0] });

/** The rugby pitch: 100 by 70 m between goal lines and touch lines, in-goal areas and posts. */
function rugby(out, detail) {
  const y = 0.42, [hx, hz, dead] = [50, 35, 58];
  face(out, 'turf', oblong(CX, CZ, 4).slice(0, -1).map((p) => { const [x, z] = at(p, 10.4); return [x, 0.3, z]; }), UP, TRACK);
  const Q = (slot, a, b, c, d, Y, color) => face(out, slot, [[a, Y, b], [a, Y, d], [c, Y, d], [c, Y, b]], UP, color);
  const n = pick(detail, 1, 12, 24, 24);
  for (const i of range(n)) {
    const [a, b] = [i / n, (i + 1) / n].map((f) => -62 + 124 * f);
    Q('turf', a, -40, b, 40, y, i % 2 ? TURF : TURF2);
  }
  if (!detail) return;
  const w = pick(detail, 0, 0.25, 0.12, 0.07), l = (a, b, c, d) => Q('mark', Math.min(a, c) - w, Math.min(b, d) - w, Math.max(a, c) + w, Math.max(b, d) + w, y + 0.06, LINE);
  for (const z of [-hz, hz]) l(-dead, z, dead, z);
  for (const x of [0, 28, -28, hx, -hx, dead, -dead]) l(x, -hz + w * 2, x, hz - w * 2);
  if (detail > 1) for (const s of [-1, 1]) {
    for (const x of [10, 45]) for (const i of range(12)) l(s * x, -33 + i * 6, s * x, -31 + i * 6);
    for (const z of [5, 15, 20, 30]) for (const i of range(4)) l(-39 + i * 26 - 2, s * z, -39 + i * 26 + 2, s * z);
  }
  for (const s of [-1, 1]) {
    for (const z of [-2.8, 2.8]) { bar(out, 'mark', [s * hx, y, z], [s * hx, 17, z], detail > 1 ? 0.18 : 0.4, LINE, detail > 2 ? 6 : 3); if (detail > 2) bar(out, 'mark', [s * hx, y, z], [s * hx, 2, z], 0.7, BLUE, 6); }
    bar(out, 'mark', [s * hx, 3, -2.8], [s * hx, 3, 2.8], detail > 1 ? 0.16 : 0.4, LINE, 3);
  }
}

function stands(out, detail) {
  const L = bowl(detail), o = { seat, aisle: 7.1, wall: CON };
  tier(out, L, detail, [10.2, 1.5], [33, 10.6], { ...o, rows: detail > 2 ? 24 : 15, vom: detail > 2 ? 14.2 : 0 });
  tier(out, L, detail, [29.5, 15.4], [47.6, 23.8], { ...o, rows: detail > 2 ? 22 : 12, parapet: 1.5, soffit: 4, vom: detail > 2 ? 14.2 : 0 });
  tier(out, L, detail, [42.5, 26.4], [61, 35.2], { ...o, rows: detail > 2 ? 20 : 12, parapet: 1, soffit: 5.3 });
  if (!detail) return;
  shell(out, 'shade', L, [[33, 10.6], [34, 10.6], [34, 14], [33.4, 14]], DARK, true);
  shell(out, 'shade', L, [[47.6, 23.7], [47.6, 25.4]], DARK, true);
  shell(out, 'shade', L, [[61, 35.1], [61, 36.2]], DARK, true);
  // The two screens in the corners of the South and North Stands.
  for (const a of [235, 55]) { const p = node(a), w = side(p), q = at(p, 41), F = facade(q, [-w[0], -w[1]]), G = F.normal[0] * p.u[0] + F.normal[1] * p.u[1] < 0 ? F : facade(q, w); stud(out, 'shade', G, -9, 9, 24, 33, -0.8, 0, DARK, { bottom: true }); flat(out, 'shade', G, -8.6, 8.6, 24.4, 32.6, 0.08, rgb('1c1f23')); }
}

/** The roof: a flat ring of felt with a clear strip over every truss, and the lattice that stands round it. */
function roof(out, detail) {
  const L = bowl(detail);
  if (!detail) { shell(out, 'roof', L, [[(p) => outD(p) - 1, 36.3], [IN, roofY(0)]], FELT); shell(out, 'shade', L, [[IN, 35.6], [cladD, 36.2]], UNDER); shell(out, 'steel', L, [[IN, roofY(0)], [IN, 35.6]], STEEL); }
  else cover(out, L, [[cladD, roofY(1)], [IN + 2, roofY(0)], [IN, roofY(0), WHITE]], 1.4, FELT, { edge: STEEL, ends: false, edgeSlot: 'steel' });
  // The gutter between the sheets and the outer wall.
  if (detail) shell(out, 'roof', L, [[(p) => outD(p) - 1, (p) => 36.3 - 1.7 * Math.max(0, -p.u[0]) ** 2], [(p) => cladD(p) - 2, 36]], RIM);
  if (detail) for (const p of along(L, 48, pick(detail, 0, 19, 9.6, 7.1))) {
    const w = side(p), c = (d, e) => { const q = at(p, d), f = (d - IN) / (cladD(p) - IN); return [q[0] + w[0] * e, roofY(f) + 0.13, q[1] + w[1] * e]; }, m = Math.abs(p.u[0] * p.u[1]) > 0.02 ? 0.55 : 1, k = pick(detail, 0, 2.4, 1.45, 1.15);
    face(out, 'roof', [c(IN + 2.6, -k * m), c(IN + 2.6, k * m), c(cladD(p) - 0.6, k), c(cladD(p) - 0.6, -k)], UP, CLEAR);
  }
  const n = pick(detail, 2, 4, 6, 12), m = pick(detail, 1, 4, 8, 16), M = pick(detail, 1, 3, 5, 9), R = oblong(CX, CZ, n, 1), ring = [];
  for (let i = 0; i + 1 < R.length; i++) { // the long sides want nodes too
    ring.push(R[i]);
    const [a, b] = [R[i], R[i + 1]], k = a.k === 'S' || a.k === 'N' ? m : M;
    if (a.p[0] !== b.p[0] || a.p[1] !== b.p[1]) for (let j = 1; j < k; j++) ring.push({ ...a, p: lerp(a.p, b.p, j / k) });
  }
  const N = ring.length, P = (f, i) => f(ring[i % N]);
  const top = (p) => on(p, outD(p) + 6, 40.6), hi = (p) => on(p, cladD(p) + 0.4, 38.6), low = (p) => on(p, outD(p) + 1.6, 35.4);
  if (!detail) { for (const s of [0, 0.5]) shell(out, 'steel', ring.concat([ring[0]]), s ? [[(p) => outD(p) + 5.5, 39.6], [(p) => outD(p) + 5.5, 40.8]] : [[(p) => cladD(p) + 1, 38.4], [(p) => outD(p) + 5.5, 40.8]], STEEL, !s); return; }
  const t = pick(detail, 1.1, 0.9, 0.62, 0.55), W = pick(detail, 0, 0.5, 0.36, 0.32);
  for (const i of range(N)) {
    bar(out, 'steel', P(top, i), P(top, i + 1), t, STEEL, detail > 2 ? 4 : 3);
    if (detail < 2) { bar(out, 'steel', P(hi, i), P(top, i), W, STEEL, 3); bar(out, 'steel', P(top, i), P(hi, i + 1), W, STEEL, 3); continue; }
    bar(out, 'steel', P(low, i), P(low, i + 1), t * 0.8, STEEL, 3);
    bar(out, 'steel', P(hi, i), P(hi, i + 1), t * 0.8, STEEL, 3);
    bar(out, 'steel', P(low, i), P(top, i + (i % 2)), W, STEEL, 3);
    bar(out, 'steel', P(hi, i), P(top, i), W, STEEL, 3);
    bar(out, 'steel', P(low, i + 1), P(top, i + (i % 2 ? 0 : 1)), W, STEEL, 3);
    bar(out, 'steel', P(hi, i), P(top, i + 1), W, STEEL, 3);
    if (detail > 2) bar(out, 'steel', P(hi, i), P(low, i), W, STEEL, 3);
    // The roof truss running in to the pitch.
    const p = ring[i], g = (f, h) => on(p, IN + 1 + (cladD(p) - IN - 1) * f, roofY(f) + h), s = 4;
    if (Math.abs(p.u[0] * p.u[1]) > 0.02 && i % 2) continue;
    if (detail < 3) { bar(out, 'steel', g(0, 0.7), g(0.4, 2.3), 0.4, STEEL, 3); bar(out, 'steel', g(0.4, 2.3), g(1, 1), 0.4, STEEL, 3); continue; }
    lattice(out, 'steel', range(s + 1).map((j) => g(j / s, 0.6 + 1.7 * Math.sin((Math.PI * (j / s)) / 1.25 + 0.3))), range(s + 1).map((j) => g(j / s, 0.35)), 0.3, STEEL, { web: 0.22, n: 3, posts: detail > 2 });
  }
  if (detail > 1) shell(out, 'steel', L, [[IN - 0.2, 36.3], [IN - 0.2, 38.3], [IN + 0.4, 38.3]], STEEL, true);
}

/** The concrete frame of the North and West Stands: leaning columns, floors, open stairs, green boxes under the roof, paired towers. */
const COLS = [60, 66, 72, 102, 108, 114, 132, 138, 144, 162, 168, 174].map(node).concat([28, 21, 13, -13, -21, -28].map(north), [45, 40.8, 26.6, 19.5, 5.3, -1.8, -8.9, -22.7, -39, -43.6].map(west), [186, 192, 198].map(node));
const STAIRS = [53, 79, 85, 96, 120, 126, 150, 156].map(node).concat([52.5, 12, -16.5, -52].map(west), [204].map(node));
function frame(out, detail) {
  const nc = pick(detail, 2, 3, 5, 10), F = [...arc([CX, CZ], 50, 90, Math.ceil(nc / 2), 'NE'), ...line([CX, CZ], [CX, -CZ], [1, 0], pick(detail, 1, 1, 3, 5), 'N'), ...arc([CX, -CZ], 90, 180, nc, 'NW'), ...line([CX, -CZ], [-CX, -CZ], [0, -1], pick(detail, 1, 2, 4, 6), 'W'), ...arc([-CX, -CZ], 180, 226, Math.ceil(nc / 2), 'SW', true)];
  const B = (k) => (p) => outD(p) + k;
  if (!detail) { shell(out, 'concrete', F, [[B(-1), -1.2], [B(-1), 29, CON2], [B(2.4), 29, DARK], [B(3), 33.4, OLIVE], [B(-1), 36.4, OLIVE2]], CON2); return; }
  // Floors and infill behind the columns.
  const floors = [[4.6, 5.8], [10, 11.4], [15.6, 17], [21.2, 22.4], [26.6, 28.6]], prof = [[B(-5), -1.2]];
  floors.forEach(([a, b], i) => prof.push([B(-5), a, i === 0 || i === 3 ? DARK : INFILL, i === 0 || i === 3 ? 'shade' : 'clad'], [B(-2.4), a, CON2], [B(-2.4), b, CON], ...(i < 4 ? [[B(-5), b, CON2]] : [])));
  shell(out, 'concrete', F, detail > 1 ? prof : [[B(-3), -1.2], [B(-3), 5, DARK], [B(-3), 16, INFILL], [B(-3), 28.6, CON2]], CON);
  shell(out, 'shade', F, [[B(-2.4), 28.6], [B(1.5), 28.8], [B(2.6), 29]], DARK);
  // The boxes under the roof, one to a bay.
  const box = [[B(2.6), 29], [B(3.2), 33.2], [B(-1.2), 36.4]];
  if (detail < 2) shell(out, 'clad', F, [box[0], [...box[1], OLIVE], [...box[2], OLIVE2]], OLIVE);
  else {
    shell(out, 'shade', F, [[B(2.2), 29], [B(2.6), 33], [B(-1.3), 36.1]], DARK);
    for (const p of along(F, 67, 7.1)) {
      const w = side(p), q = (k, y, e) => { const a = on(p, outD(p) + k, y); return [a[0] + w[0] * e, a[1], a[2] + w[1] * e]; }, h = 3.3;
      face(out, 'clad', [q(2.7, 28.9, -h), q(2.7, 28.9, h), q(3.4, 33.2, h), q(3.4, 33.2, -h)], [p.u[0], 0, p.u[1]], OLIVE);
      face(out, 'clad', [q(3.4, 33.2, -h), q(3.4, 33.2, h), q(-1, 36.5, h * 0.94), q(-1, 36.5, -h * 0.94)], UP, OLIVE2);
      if (detail > 2) face(out, 'shade', [q(2.7, 28.9, -h), q(2.7, 28.9, h), q(-1, 28.7, h), q(-1, 28.7, -h)], [0, -1, 0], OLIVE);
      if (detail > 2) for (const e of [-2.2, 1.4]) face(out, 'glass', [q(3.12, 31, e), q(3.12, 31, e + 0.8), q(3.3, 32, e + 0.8), q(3.3, 32, e)], [p.u[0], 0, p.u[1]], FRAME);
    }
  }
  // Columns: a white fin on a deep concrete blade, its head leaning out to carry the boxes.
  for (const p of COLS) {
    const w = side(p), o = outD(p), P = (k, y, e) => { const a = on(p, o + k, y); return [a[0] + w[0] * e, a[1], a[2] + w[1] * e]; }, e = 0.55, dir = [p.u[0], 0, p.u[1]];
    if (detail < 2) { face(out, 'concrete', [P(0, 0, -0.9), P(0, 0, 0.9), P(0, 28, 0.9), P(0, 28, -0.9)], dir, WHITE); continue; }
    face(out, 'mark', [P(0, -1.2, -e), P(0, -1.2, e), P(0, 25.6, e), P(0, 25.6, -e)], dir, WHITE);
    face(out, 'mark', [P(0, 25.6, -e), P(0, 25.6, e), P(2.2, 28.9, e), P(2.2, 28.9, -e)], [p.u[0], -0.6, p.u[1]], WHITE);
    for (const s of [-1, 1]) {
      face(out, 'concrete', [P(-2.4, -1.2, s * e), P(0, -1.2, s * e), P(0, 25.6, s * e), P(-2.4, 25.6, s * e)], [w[0] * s, 0, w[1] * s], CON);
      face(out, 'concrete', [P(-2.4, 25.6, s * e), P(0, 25.6, s * e), P(2.2, 28.9, s * e), P(-2.4, 28.9, s * e)], [w[0] * s, 0, w[1] * s], CON);
    }
  }
  // Open concrete stairs.
  for (const p of STAIRS) {
    const w = side(p), o = outD(p), P = (k, y, e) => { const a = on(p, o + k, y); return [a[0] + w[0] * e, a[1], a[2] + w[1] * e]; }, dir = [p.u[0], 0, p.u[1]];
    const slab = (k0, k1, y0, y1, a, b, c) => { face(out, 'concrete', [P(k1, y0, a), P(k1, y0, b), P(k1, y1, b), P(k1, y1, a)], dir, c); face(out, 'concrete', [P(k0, y1, a), P(k1, y1, a), P(k1, y1, b), P(k0, y1, b)], UP, c); face(out, 'concrete', [P(k0, y0, a), P(k1, y0, a), P(k1, y0, b), P(k0, y0, b)], [0, -1, 0], c); for (const [e, s] of [[a, -1], [b, 1]]) face(out, 'concrete', [P(k0, y0, e), P(k1, y0, e), P(k1, y1, e), P(k0, y1, e)], [w[0] * s, 0, w[1] * s], c); };
    const steps = detail > 1 ? [0, 1, 2, 3, 4, 5] : [3];
    for (const i of steps) {
      const y = 4.6 + i * 3.9;
      slab(-2.4, 1.6, y, y + 1.3, -3, 3, CON);
      if (detail > 1) { const s = i % 2 ? 1 : -1; face(out, 'concrete', [P(1.7, y - 3.9 + 1.2, s * 2.8), P(1.7, y - 3.9 + 2.3, s * 2.8), P(1.7, y + 1.1, -s * 2.8), P(1.7, y, -s * 2.8)], dir, CON2); }
    }
    if (detail > 2) for (const e of [-3.1, 3.1]) bar(out, 'steel', P(1.8, -1.2, e), P(1.8, 28.8, e), 0.4, STEEL, 3);
  }
}

/** The six concrete towers. */
function towers(out, detail) {
  const T = [[32, -99.7, 0, -1], [-32, -99.7, 0, -1], [32, 97.6, 0, 1], [-32, 97.6, 0, 1], [134.4, 5, 1, 0], [134.4, -5, 1, 0]];
  T.forEach(([x, z, u, w], i) => {
    if (!detail && i > 1) return;
    const h = u ? 2.7 : 3.1, t = 7, F = facade([x, z], [w, -u]), y0 = i === 2 || i === 3 ? 29 : -1.2;
    stud(out, 'concrete', F, -h, h, y0, 37.2, -t, 0, CON);
    if (i > 1) { if (i === 5 && detail > 1) sign(out, 'mark', F, 'NORTH', 0, 9, 1.4, 0.1, RED); return; }
    if (detail) flat(out, 'mark', F, -h + 0.4, h - 0.4, 2, 31, 0.12, WHITE);
    if (detail > 1) sign(out, 'mark', F, 'WEST', 0, 10, 1.4, 0.24, RED);
  });
  // The glass canopy of the West Stand's entrance.
  if (!detail) return;
  const O = range(5).map((i) => ({ p: [7.4 - 4.7 * i, -98.3], u: [0, -1], b: 2.4 + 2.2 * Math.sin((Math.PI * i) / 4) })), d = (k) => (p) => p.b + k;
  shell(out, 'glass', O, [[d(0), 9.2], [d(0), 14.8]], rgb('9aa9ab'));
  shell(out, 'steel', O, [[d(0.1), 9], [d(0.4), 9.1], [d(0.4), 9.6], [d(0.1), 9.7]], WHITE);
  shell(out, 'steel', O, [[d(0.3), 14.6], [d(0.3), 15.2], [-2, 15.2]], WHITE);
  shell(out, 'shade', O, [[-2, 9.2], [d(0), 9.2]], DARK);
  for (const [p, s] of [[O[0], 1], [O[4], -1]]) face(out, 'glass', [on(p, -2, 9.2), on(p, 2.4, 9.2), on(p, 2.4, 14.8), on(p, -2, 14.8)], [s, 0, 0], rgb('9aa9ab'));
}

/** The East Stand's block of 2018: gray panels and long windows on columns over the street, its lower edge a wave. */
function east(out, detail) {
  const V = [[-99.2, 108.3], [57, 109], [73, 105.6], [88.4, 101.7], [104, 91], [117.4, 78.4]], s = [0];
  for (let i = 0; i + 1 < V.length; i++) s.push(s[i] + Math.hypot(V[i + 1][0] - V[i][0], V[i + 1][1] - V[i][1]));
  const S = s[s.length - 1], X = (x) => x + 99.2; // along the front, x being true on its straight part
  const P = (v, y, d = 0) => { let i = 0; while (i < V.length - 2 && s[i + 1] < v) i++; const f = (v - s[i]) / (s[i + 1] - s[i]), a = lerp(V[i], V[i + 1], f), n = [(V[i + 1][1] - V[i][1]) / (s[i + 1] - s[i]), -(V[i + 1][0] - V[i][0]) / (s[i + 1] - s[i])]; return [a[0] - n[0] * d, y, a[1] - n[1] * d]; };
  const way = (v) => { const a = P(v, 0), b = P(v, 0, 1); return [b[0] - a[0], 0, b[2] - a[2]]; };
  const wave = [[0, 9.4], [12, 10.2], [29, 8], [41, 3], [51, 3], [63, 6.2], [78, 7.6], [99, 8.6], [120, 8.6], [133, 6.4], [145, 3], [154, 3], [166, 5.6], [180, 7.4], [196, 8.6], [S, 8.6]];
  const under = (v) => { let i = 0; while (i < wave.length - 2 && wave[i + 1][0] < v) i++; const [a, b] = [wave[i], wave[i + 1]]; return a[1] + ((b[1] - a[1]) * (v - a[0])) / (b[0] - a[0]); };
  const topAt = (v) => (v < 32 ? 27.5 : v < 145 ? 30 : 26);
  const cut = detail ? [...new Set([0, S, 32, 145, ...s, ...wave.filter((_, i) => detail > 1 || i % 2 === 0).map((w) => w[0])])].sort((a, b) => a - b) : [0, 32, 145, s[1], s[3], S];
  const back = (v) => { const [x, , z] = P(v, 0); const c = [Math.max(-CX, Math.min(CX, x)), CZ], l = Math.hypot(x - c[0], z - c[1]), u = [(x - c[0]) / l, (z - c[1]) / l], d = outD({ u }) - 1; return [c[0] + u[0] * d, c[1] + u[1] * d]; };
  for (let i = 0; i + 1 < cut.length; i++) {
    const [a, b] = [cut[i], cut[i + 1]], m = (a + b) / 2, T = topAt(m), [e, f] = [back(a), back(b)];
    face(out, 'clad', [P(a, under(a) + 1), P(b, under(b) + 1), P(b, T), P(a, T)], way(m), PANEL);
    face(out, 'mark', [P(a, under(a) - 0.1), P(b, under(b) - 0.1), P(b, under(b) + 1), P(a, under(a) + 1)], way(m), STONE);
    face(out, 'roof', [P(a, T), P(b, T), [f[0], T, f[1]]], UP, T === 30 ? WHITE : SAND);
    face(out, 'roof', [P(a, T), [f[0], T, f[1]], [e[0], T, e[1]]], UP, T === 30 ? WHITE : SAND);
    const g = (q, v) => [q[0], under(v) - 0.1, q[1]];
    face(out, 'shade', [P(a, under(a) - 0.1), P(b, under(b) - 0.1), g(f, b)], [0, -1, 0], DARK);
    face(out, 'shade', [P(a, under(a) - 0.1), g(f, b), g(e, a)], [0, -1, 0], DARK);
    face(out, 'shade', [[e[0], -1.2, e[1]], [f[0], -1.2, f[1]], [f[0], 36, f[1]], [e[0], 36, e[1]]].map((q, j) => (j > 1 ? q : q)), way(m), CON2);
  }
  for (const [v, a, b, r] of [[32, 27.5, 30, -1], [145, 26, 30, 1]]) { const p = P(v, 0), q = back(v); face(out, 'clad', [[p[0], a, p[2]], [q[0], a, q[1]], [q[0], b, q[1]], [p[0], b, p[2]]], [r, 0, 0], PANEL); }
  const [p, q] = [P(S, 0), back(S)]; // its north end
  face(out, 'clad', [[p[0], under(S), p[2]], [q[0], under(S), q[1]], [q[0], 26, q[1]], [p[0], 26, p[2]]], [0.7, 0, -0.7], DARK);
  if (!detail) return;
  // Windows: start, end, foot, head.
  const win = [[7, 41.5, 11.4, 24.4], [50, 63.5, 9.4, 24.4], [78, 120, 10.8, 26.4], [133, 146.5, 8.6, 23], [154, S - 11, 9.4, 23]];
  for (const [a, b, y, Y] of win) {
    const c = [a, ...s.filter((v) => v > a + 0.5 && v < b - 0.5), b];
    const foot = (v) => Math.max(y, under(v) + 1.6);
    for (let i = 0; i + 1 < c.length; i++) {
      const k = [c[i], ...wave.map((w) => w[0]).filter((v) => v > c[i] + 0.5 && v < c[i + 1] - 0.5), c[i + 1]];
      for (let j = 0; j + 1 < k.length; j++) face(out, 'glass', [P(k[j], foot(k[j]), 0.08), P(k[j + 1], foot(k[j + 1]), 0.08), P(k[j + 1], Y, 0.08), P(k[j], Y, 0.08)], way((k[j] + k[j + 1]) / 2), GLASS);
    }
    if (detail < 2) continue;
    const n = Math.round((b - a) / (detail > 2 ? 1.8 : 4.5)), fins = a === 78;
    for (const i of range(n + 1)) { const v = a + 0.1 + ((b - a - 0.2) * i) / n, h = 0.07; if (fins && i % 2 === 0) { const t = way(v), w = [t[2], -t[0]], o = [P(v, foot(v) - 1, 0.1), P(v, foot(v) - 1, 0.9), P(v, Y + 0.4, 0.9), P(v, Y + 0.4, 0.1)]; for (const r of [-1, 1]) face(out, 'steel', o.map((q) => [q[0] + w[0] * r * 0.15, q[1], q[2] + w[1] * r * 0.15]), [w[0] * r, 0, w[1] * r], WHITE); face(out, 'steel', [P(v - 0.15, foot(v) - 1, 0.9), P(v + 0.15, foot(v) - 1, 0.9), P(v + 0.15, Y + 0.4, 0.9), P(v - 0.15, Y + 0.4, 0.9)], t, WHITE); } else face(out, 'steel', [P(v - h, foot(v), 0.2), P(v + h, foot(v), 0.2), P(v + h, Y, 0.2), P(v - h, Y, 0.2)], way(v), FRAME); }
    for (const e of [14.2, 18.3, 22.2]) if (e < Y - 1) for (let i = 0; i + 1 < c.length; i++) face(out, 'steel', [P(c[i] + 0.05, e, 0.16), P(c[i + 1] - 0.05, e, 0.16), P(c[i + 1] - 0.05, e + 0.7, 0.16), P(c[i] + 0.05, e + 0.7, 0.16)], way((c[i] + c[i + 1]) / 2), FRAME);
  }
  const n = detail > 1 ? 23 : 10; // columns on the pavement
  for (const i of range(n)) { const v = 4 + ((S - 8) * i) / (n - 1), a = P(v, -1.2, -1.2), y = under(v); if (y > 3.6) bar(out, 'concrete', a, [a[0], y, a[2]], 0.8, STONE, detail > 2 ? 6 : 3); }
  if (detail > 1) for (const [v, d, l, h] of [[8, -6, 16, 1.6], [24, -8, 6, 1.4], [150, -6, 18, 1.4], [172, -7, 14, 1.8], [190, -6, 8, 2.2]]) { const [x, , z] = P(v + l / 2, 0, d), t = topAt(v), k = way(v), F = facade([x, z], [k[2], -k[0]]); stud(out, 'steel', F, -l / 2, l / 2, t, t + h, -2.4, 0, STEEL); stud(out, 'steel', F, l / 2, -l / 2, t, t + h, 2.4, 2.4, STEEL, { ends: false, top: false }); }
}

/** A prism on any star-shaped plan; `skip` leaves out walls that touch a neighbor. */
function prism(out, pts, y, Y, wall, color, topColor, { skip = [], top = true, slot = 'roof' } = {}) {
  const c = [0, 1].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length), n = pts.length;
  const area = pts.reduce((s, p, i) => s + p[0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * p[1], 0) < 0 ? -1 : 1;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % n];
    if (top) face(out, slot, [[p[0], Y, p[1]], [q[0], Y, q[1]], [c[0], Y, c[1]]], UP, topColor);
    if (!skip.includes(i)) face(out, wall, [[p[0], y, p[1]], [q[0], y, q[1]], [q[0], Y, q[1]], [p[0], Y, p[1]]], [(q[1] - p[1]) * area, 0, (p[0] - q[0]) * area], color);
  });
  return area;
}
/** The south buildings: hotel, health club, shop and theater in six bays behind bowed fronts, a tall block and the two drums of ramps. */
const BAYS = [
  [[-113.3, -66.2], [-114.6, -63.7], [-140.9, -73.2], [-140.5, -77.4], [-145.3, -84.2], [-140.1, -98.8], [-136.6, -103.8], [-130.9, -110], [-118.9, -94.4], [-103.4, -80.2]],
  [[-125.9, -39.1], [-126, -30.8], [-151.1, -32.7], [-150.8, -42.5], [-153.4, -45.9], [-154.9, -50.3], [-154.5, -55.7], [-152.3, -60.8], [-146.4, -67], [-140.9, -73.2], [-114.6, -63.7]],
  [[-126, -30.8], [-127.5, 32.8], [-151.6, 32.1], [-151.5, 25.1], [-156.1, 20.8], [-160.9, 14.9], [-164.3, 6.4], [-164.9, 0.8], [-164.7, -4], [-163.5, -9.3], [-159.3, -17.6], [-154.8, -23.7], [-151.2, -26.9], [-151.1, -32.7]],
  [[-127.5, 32.8], [-127.8, 45.2], [-118.9, 65.6], [-142.8, 73.2], [-144.3, 68.9], [-149.9, 65.2], [-154.3, 58.8], [-155.7, 51.4], [-153.9, 46.6], [-151.6, 41.9], [-151.6, 32.1]],
  [[-118.9, 65.6], [-116.2, 71.8], [-95.6, 93.6], [-99.2, 108.3], [-130.1, 103.5], [-135.7, 106.9], [-139.7, 102.3], [-142.2, 97.7], [-147.1, 83.6], [-141.9, 77.2], [-142.8, 73.2]],
  [[-99.2, 108.3], [-101.3, 113], [-105.7, 114.4], [-111.2, 115.4], [-116.8, 115.3], [-122.7, 114.4], [-127.2, 112.6], [-133.2, 108.9], [-135.7, 106.9], [-130.1, 103.5]],
];
const HUB = [[-110, -74], [-128, -48], [-128, 0], [-128, 49], [-112, 88], [-114, 100]];
const INNER = [[0, 1, 8, 9], [0, 1, 9, 10], [0, 1, 13], [0, 1, 2, 10], [0, 1, 2, 3, 4, 9, 10], [8, 9]];
function south(out, detail) {
  BAYS.forEach((full, b) => {
    const pts = detail > 1 ? full : full.filter((_, i) => i % (detail ? 2 : 4) === 0 || i === full.length - 1), hub = HUB[b], small = pts.map((p) => lerp(p, hub, 0.2)), h = b === 0 ? 8.6 : 9;
    const skip = detail > 1 ? INNER[b] : [];
    prism(out, pts, -1.2, h, 'glass', GLASS, SAND, { skip });
    if (detail && b !== 5) prism(out, small, h, h + 5, 'glass', GLASS, SAND);
    if (detail < 2) return;
    const L = (q, r) => { const c = [0, 1].map((k) => q.reduce((s, p) => s + p[k], 0) / q.length); return q.map((p, i) => ({ p, i, n: q[(i + 1) % q.length] })).filter((e) => !r.includes(e.i)).map((e) => { const l = Math.hypot(e.n[0] - e.p[0], e.n[1] - e.p[1]); let n = [(e.n[1] - e.p[1]) / l, (e.p[0] - e.n[0]) / l]; const m = [(e.p[0] + e.n[0]) / 2 - c[0], (e.p[1] + e.n[1]) / 2 - c[1]]; if (n[0] * m[0] + n[1] * m[1] < 0) n = n.map((v) => -v); return { a: e.p, b: e.n, n, l }; }); };
    const band = (e, y, Y, d, color, slot = 'clad') => { const q = (p, z) => [p[0] + e.n[0] * d, z, p[1] + e.n[1] * d]; face(out, slot, [q(e.a, y), q(e.b, y), q(e.b, Y), q(e.a, Y)], [e.n[0], 0, e.n[1]], color); face(out, slot, [q(e.a, Y), q(e.b, Y), [e.b[0], Y, e.b[1]], [e.a[0], Y, e.a[1]]], UP, color); if (detail > 2) face(out, 'shade', [q(e.a, y), q(e.b, y), [e.b[0], y, e.b[1]], [e.a[0], y, e.a[1]]], [0, -1, 0], DARK); };
    for (const e of L(full, INNER[b])) {
      band(e, h - 2.4, h + 0.4, 0.9, RIM);
      if (detail < 2) continue;
      const n = Math.max(1, Math.round(e.l / (detail > 2 ? 6 : 9))), T = [(e.b[0] - e.a[0]) / e.l, (e.b[1] - e.a[1]) / e.l];
      for (const i of range(n)) { const v = ((i + 0.5) * e.l) / n, q = [e.a[0] + T[0] * v + e.n[0] * 0.5, e.a[1] + T[1] * v + e.n[1] * 0.5]; bar(out, 'concrete', [q[0], -1.2, q[1]], [q[0], h - 2.4, q[1]], 0.75, STONE, detail > 2 ? 6 : 3); }
      if (detail > 2) { const m = Math.max(2, Math.round(e.l / 1.8)), q = (v, y, d) => [e.a[0] + T[0] * v + e.n[0] * d, y, e.a[1] + T[1] * v + e.n[1] * d]; for (const i of range(m)) face(out, 'steel', [q((i * e.l) / m - 0.05, 0, 0.1), q((i * e.l) / m + 0.05, 0, 0.1), q((i * e.l) / m + 0.05, h - 2.4, 0.1), q((i * e.l) / m - 0.05, h - 2.4, 0.1)], [e.n[0], 0, e.n[1]], FRAME); face(out, 'glass', [q(0, 3.6, 0.13), q(e.l, 3.6, 0.13), q(e.l, 4.6, 0.13), q(0, 4.6, 0.13)], [e.n[0], 0, e.n[1]], GLASS2); }
    }
    if (b !== 5) for (const e of L(full.map((p) => lerp(p, hub, 0.2)), INNER[b])) { band(e, h + 3.9, h + 5.4, 1.3, RIM); if (detail > 2) { const n = Math.max(1, Math.round(e.l / (detail > 2 ? 5 : 9))), T = [(e.b[0] - e.a[0]) / e.l, (e.b[1] - e.a[1]) / e.l]; for (const i of range(n)) { const v = ((i + 0.5) * e.l) / n; bar(out, 'concrete', [e.a[0] + T[0] * v + e.n[0] * 0.9, h, e.a[1] + T[1] * v + e.n[1] * 0.9], [e.a[0] + T[0] * v + e.n[0] * 0.9, h + 3.9, e.a[1] + T[1] * v + e.n[1] * 0.9], 0.55, STONE, 3); } } }
  });
  // The tall block, its plant roof, and the sheets between it and the stand.
  prism(out, [[-122, -62], [-110, -74], [-123.7, -82.2], [-132.4, -79.9], [-146, -36], [-128, -36]], 13, 22, 'glass', GLASS, SAND);
  prism(out, [[-128, -44], [-141, -44], [-146.4, -36], [-146.4, 29], [-128, 29]], 13, 30, 'clad', RIM, WHITE);
  prism(out, [[-128, 29], [-145, 29], [-145, 60], [-139, 79], [-124, 84], [-112, 72]], 13, 26, 'clad', RIM, SAND);
  if (detail > 1) for (const [a, b, ys] of [[[-132.4, -79.9], [-146, -36], [15.2, 18.6]], [[-146.4, -36], [-146.4, 29], [16, 19.6, 23.4]], [[-145, 29], [-145, 60], [16, 19.6]], [[-145, 60], [-139, 79], [16, 19.6]]]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-k[1], k[0]], f = n[0] < 0 ? n : n.map((v) => -v), q = (v, y, d) => [a[0] + k[0] * v + f[0] * d, y, a[1] + k[1] * v + f[1] * d];
    for (const y of ys) { face(out, 'glass', [q(0.6, y, 0.09), q(l - 0.6, y, 0.09), q(l - 0.6, y + 2.2, 0.09), q(0.6, y + 2.2, 0.09)], [f[0], 0, f[1]], GLASS2); if (detail > 2) for (const i of range(Math.round(l / 2.6))) { const v = 1.4 + i * 2.6; if (v < l - 1) face(out, 'steel', [q(v - 0.07, y, 0.17), q(v + 0.07, y, 0.17), q(v + 0.07, y + 2.2, 0.17), q(v - 0.07, y + 2.2, 0.17)], [f[0], 0, f[1]], FRAME); } }
  }
  const n = pick(detail, 1, 2, 4, 6), S = [...arc([-CX, CZ], -46, -90, n, 'SE'), ...line([-CX, CZ], [-CX, -CZ], [-1, 0], pick(detail, 1, 2, 4, 4), 'S'), ...arc([-CX, -CZ], -90, -133, n, 'SW', true)].reverse();
  shell(out, 'roof', S, [[77.8, 28], [77.8, 29.6], [70.4, 34, (p) => (Math.abs(p.p[1]) <= CZ && p.u[1] === 0 && p.k === 'S' ? GLASS2 : WHITE)], [64, 35.2, WHITE]], RIM);
  shell(out, 'shade', S, [[69, 13], [69, 28], [77.8, 28]], DARK);
  // The drums.
  for (const [x, z] of [[-114, -86], [-111, 92]]) {
    const m = pick(detail, 6, 9, 14, 28), D = arc([x, z], 0, 360, m, 'D', true);
    const slots = (r, a, b, k) => { const s = []; for (const i of range(k)) { const y = a + ((b - a) * (i + 0.5)) / k, h = ((b - a) / k) * 0.19; s.push([r, y - h], [r - 0.7, y - h], [r - 0.7, y + h, DARK, 'shade'], [r, y + h]); } return s; };
    const prof = detail > 2 ? [[11.6, -1.2], ...slots(11.6, 1.6, 14.4, 5), [11.6, 15.8], [9.3, 15.8], ...slots(9.3, 16.4, 26, 4), [9.3, 32.4], [9, 32.4]] : detail ? [[11.6, -1.2], [11.6, 15.8], [9.3, 15.8], [9.3, 32.4]] : [[10, -1.2], [10, 32.4]];
    shell(out, 'concrete', D, prof, STONE);
    if (detail === 1 || detail === 2) for (const y of detail > 1 ? [2.4, 5, 7.6, 10.2, 12.8, 17.2, 19.6, 22, 24.4] : [4, 9, 18, 23]) shell(out, 'shade', D, [[y > 15 ? 9.42 : 11.72, y], [y > 15 ? 9.42 : 11.72, y + 0.9]], DARK);
    face(out, 'concrete', D.slice(0, -1).map((p) => on(p, pick(detail, 10, 9.3, 9.3, 9), 32.4)), UP, STONE);
    if (detail > 1) { face(out, 'mark', D.slice(0, -1).map((p) => on(p, 5.2, 32.55)), UP, rgb('b9a892')); const c = z < 0 ? 188 : -28; write(out, 'mark', (u, v) => on(arc([x, z], c + u / 9.4 / RAD, 0, 1, 'D')[0], 9.42, 28.8 + v), 'SOUTH', 1.4, RED, [Math.sin(c * RAD), 0, Math.cos(c * RAD)]); }
  }
  if (detail > 1) { // the greeting on the curved front
    const F = facade([-144.65, 90.65], [0.328, 0.945]), G = F.normal[0] < 0 ? F : facade([-144.65, 90.65], [-0.328, -0.945]);
    flat(out, 'mark', G, -7.3, 7.3, 6.75, 9.25, 0.98, BLUE);
    sign(out, 'mark', G, 'WELCOME TO TWICKENHAM', 0, 7.6, 0.8, 1.06, WHITE, { gap: 1.7 });
  }
}

function build(out, detail) {
  rugby(out, detail);
  stands(out, detail);
  frame(out, detail);
  towers(out, detail);
  east(out, detail);
  south(out, detail);
  roof(out, detail);
}

/** The levels: every face drawn on the side the air is on, stacked looks taken apart. */
const wrap = (draw, maxTriangles) =>
  folded(layered(outward(draw, { maxTriangles, bowl: true }), { over: ['shade', 'concrete', 'glass', 'clad', 'seats', 'turf', 'roof', 'steel', 'mark'] }));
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
