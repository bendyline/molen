/**
 * Anfield, Liverpool: the ground as it stands since the Anfield Road End was finished in 2024.
 *
 * Frame (footprint.json): origin at the middle of the pitch, +X runs along it to the Anfield Road End, -X to the Kop, -Z is the
 * three-tier Main Stand of 2016, +Z the Sir Kenny Dalglish Stand. Y = 0 is the level of the pitch and the ground outside.
 * Plan: the mapped stands. Heights: read off an open aerial photograph whose camera was solved from the mapped corners (about 2 m).
 * Four separate stands, each a seat profile lofted along its side of the pitch, a roof of flat sheets and a steel girder over it.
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
/** Points from a to b in n steps. */
const seg = (a, b, n) => range(n + 1).map((i) => lerp(a, b, i / n));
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
function tier(out, L, detail, [d0, y0], [d1, y1], { rows, seat, wall = CON, parapet = 1.2, lip = 0.9, soffit = 0, aisle = 9, vom = 0, under = DARK, seatSlot = 'seats' }) {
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
        f = 0.36,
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
/** Letters in the seats of a straight tier: `p` its middle, [d0, y0] to [d1, y1] its rake. */
function seatText(out, p, [d0, y0], [d1, y1], text, size, color, o) {
  const w = side(p),
    l = Math.hypot(d1 - d0, y1 - y0),
    [c, s] = [(d1 - d0) / l, (y1 - y0) / l];
  // Read from the pitch: left to right is against the path.
  const map = (u, v) => { const q = at(p, d0 + c * v); return [q[0] - w[0] * u, y0 + s * v + 0.55, q[1] - w[1] * u]; };
  write(out, 'mark', map, text, size, color, UP, o);
}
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
/** A flat convex roof sheet: its top, its underside `th` lower and the edges between, all looking outward. */
function sheet(out, pts, th, color, { under = UNDER, edge = color, slot = 'roof', edgeSlot = 'clad', skip = [] } = {}) {
  const low = pts.map(([x, y, z]) => [x, y - th, z]),
    c = [0, 2].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length);
  face(out, slot, pts, UP, color);
  if (under) face(out, 'shade', low, [0, -1, 0], under);
  if (edge) pts.forEach((p, i) => {
    if (skip.includes(i)) return;
    const j = (i + 1) % pts.length, q = pts[j],
      n = [q[2] - p[2], 0, p[0] - q[0]],
      s = n[0] * ((p[0] + q[0]) / 2 - c[0]) + n[2] * ((p[2] + q[2]) / 2 - c[1]) < 0 ? -1 : 1;
    face(out, edgeSlot, [low[i], low[j], q, p], n.map((v) => v * s), edge);
  });
}
/** A long box girder: `top` and `low` give the chords' [x, y, z] at t from 0 to 1 and side e = -1 or 1. */
function girder(out, slot, detail, top, low, n, w, color, { twin = true, web = w * 0.55 } = {}) {
  if (detail < 2) {
    const m = detail ? 6 : 2, T = range(m + 1).map((i) => top(i / m, 0)), B = range(m + 1).map((i) => low(i / m, 0));
    for (const i of range(m)) {
      bar(out, slot, T[i], T[i + 1], w * (detail ? 1.5 : 2.4), color, 3);
      if (detail) { bar(out, slot, B[i], B[i + 1], w * 1.3, color, 3); bar(out, slot, i % 2 ? T[i] : B[i], i % 2 ? B[i + 1] : T[i + 1], w, color, 3); }
    }
    return;
  }
  const m = detail > 2 ? n : Math.ceil(n / 2),
    line = (f, e) => range(m + 1).map((i) => f(i / m, e)),
    o = { web, n: detail > 2 ? 4 : 3 };
  if (!twin) return lattice(out, slot, line(top, 0), line(low, 0), w, color, o);
  for (const e of [-1, 1]) lattice(out, slot, line(top, e), line(low, e), w, color, { ...o, alt: e > 0 ? 1 : 0, posts: detail > 2 });
  if (detail > 2) for (const f of [top, low]) for (const i of range(m + 1)) bar(out, slot, f(i / m, -1), f(i / m, 1), web, color, 3);
}
/** A free-standing polygon wall seen from both sides, its two skins `t` apart. */
function panel(out, slot, pts, dir, color, t = 0.5, back = color) {
  const l = Math.hypot(...dir), n = dir.map((v) => (v / l) * t);
  face(out, slot, pts, dir, color);
  face(out, slot, pts.map((p) => p.map((v, i) => v - n[i])), dir.map((v) => -v), back);
}
/** A wall seen from both sides given as an outline of [s, y] along a plan line from a to b. */
function fence(out, slot, a, b, outline, color, t = 0.4, back = color) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  panel(out, slot, outline.map(([s, y]) => [a[0] + k[0] * s, y, a[1] + k[1] * s]), [-k[1], 0, k[0]], color, t, back);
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
const CON = rgb('b9b7b0'),
  CON2 = rgb('8f8c86'),
  DARK = rgb('3a3d42'),
  UNDER = rgb('84878a'),
  RED = rgb('c02029'),
  SEAT = rgb('b5212b'),
  SEAT2 = rgb('a81e27'),
  BRICK = rgb('9c5638'),
  BRICKD = rgb('84462f'),
  GREY = rgb('aeb2b3'),
  WHITE = rgb('e4e6e4'),
  CREAM = rgb('dcdacb'),
  TOP = rgb('dde0e1'),
  VISOR = rgb('a3a8ac'),
  STEEL = rgb('959ca5'),
  STEELD = rgb('6f7a86'),
  GLASS = rgb('46535d'),
  TERR = rgb('b29c78'),
  TURF = rgb('4c7a34'),
  TURF2 = rgb('568740'),
  EDGE = rgb('4a7434'),
  LINE = rgb('f3f3ee'),
  AISLE = rgb('c9a04a'),
  LAMP = rgb('fbf7e6');
const seat = (p, i, f = 0) => (Math.floor(f * 40) % 2 ? SEAT2 : SEAT);
/** One side of the pitch: its ends may lean outward so the corner between two stands stays open. */
const flank = (a, b, u, la, lb, k) => {
  const v = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...v), t = v.map((x) => x / l),
    P = (s, e) => ({ p: [a[0] + t[0] * s, a[1] + t[1] * s], u: [u[0] + t[0] * e, u[1] + t[1] * e], k });
  return [P(0, -la), P(9, 0), P(l - 9, 0), P(l, lb)];
};
const MAIN = flank([55.5, -37], [-55.5, -37], [0, -1], 0.24, 0.24, 'N'),
  MAIN3 = flank([51.5, -37], [-51.5, -37], [0, -1], 0, 0, 'N'),
  ROAD2 = flank([55.5, 40], [55.5, -36], [1, 0], 0, 0, 'E'),
  KOP = flank([-55.5, -38], [-55.5, 58], [-1, 0], 0.32, 0, 'W'),
  DALG = flank([-53, 37.6], [55, 37.6], [0, 1], 0, 0, 'S'),
  ROAD = flank([55.5, 38], [55.5, -38], [1, 0], 0.12, 0.36, 'E');

function stands(out, detail) {
  const o = { seat, aisle: 9.6, wall: CON },
    up = { ...o, wall: RED, parapet: 1.6, soffit: 5 };
  tier(out, MAIN, detail, [1.5, 1], [27, 10.6], { ...o, rows: 29, vom: 19.2 });
  tier(out, MAIN, detail, [24, 13.6], [37, 20], { ...up, rows: 15 });
  tier(out, MAIN3, detail, [35, 23.2], [54.5, 35], { ...up, rows: 24, vom: detail > 2 ? 19.2 : 0 });
  tier(out, KOP, detail, [1.5, 1], [42, 18.4], { ...o, rows: 44, vom: 24 });
  tier(out, DALG, detail, [1.5, 1], [22, 8.8], { ...o, rows: 24, vom: 18 });
  tier(out, DALG, detail, [17, 14], [32, 21], { ...up, rows: 18 });
  tier(out, ROAD, detail, [1.5, 1], [20, 8.2], { ...o, rows: 22, vom: 15 });
  tier(out, ROAD2, detail, [17.5, 11.4], [50, 30], { ...up, rows: 38, vom: 15 });
  if (detail) {
    // Boxes and backs between the tiers, then the end walls of each stand.
    for (const [L, p] of [[MAIN, [[27, 10.6], [27, 13]]], [MAIN, [[37, 20], [37, 22.6]]], [MAIN3, [[54.5, 35], [56, 35], [56, 38]]], [DALG, [[22, 8.8], [22, 13.4]]], [DALG, [[32, 21], [33, 21], [33, 24]]], [KOP, [[42, 18.4], [44, 18.4], [44, 22.6]]], [ROAD, [[20, 8.2], [20, 10.6]]], [ROAD2, [[50, 30], [52, 30], [52, 38]]]]) shell(out, 'shade', L, p, DARK, true);
    const end = (L, i, s, pts, color) => gable(out, 'clad', L[i], pts, s, color);
    for (const [i, s] of [[0, -1], [3, 1]]) {
      end(MAIN, i, s, [[1.5, 0], [57, 0], [57, 26.6], [30, 25], [1.5, 26]], GREY);
      end(ROAD, i, s, [[1.5, 0], [52, 0], [52, 9], [22, 8.2], [1.5, 4]], GREY);
      end(ROAD2, i, s, [[1.5, 0], [52, 0], [52, 37], [17, 37], [1.5, 34]], GREY);
      end(MAIN3, i, s, [[34, 21], [56, 34], [56, 38.6], [34, 38]], GREY);
      end(DALG, i, s, [[0.5, 0], [33, 0], [33, 24.6], [0.5, 22.6]], GREY);
      end(KOP, i, s, [[0.5, 0], [46, 0], [46, 22.8], [0.5, 19.6]], GREY);
    }
  }
  if (detail > 1) for (const [z, t] of [[-26, 'C'], [5, 'F'], [36, 'L']]) seatText(out, { p: [-55.5, z], u: [-1, 0] }, [15, 7], [42, 18.4], t, 12, LINE, { weight: 0.2 });
}

/** Parallel members laid on a sheet: from edge a-b to edge c-d, n of them. */
function ribs(out, a, b, c, d, n, w, color, lift = 0.12) {
  for (const i of range(n)) {
    const f = (i + 0.5) / n, [p, q] = [lerp(a, b, f), lerp(c, d, f)];
    bar(out, 'steel', [p[0], p[1] + lift, p[2]], [q[0], q[1] + lift, q[2]], w, color, 3);
  }
}

function mainStand(out, detail) {
  // The roof: a glazed strip over the seats, a white field behind the girder, and both ends folded down.
  const y = { front: 35, truss: 37.8, back: 40.2 };
  sheet(out, [[-57.5, y.front, -38], [57.5, y.front, -38], [57.5, y.truss, -64], [-57.5, y.truss, -64]], 0.9, VISOR, { edge: WHITE, skip: [2] });
  sheet(out, [[-55.4, y.truss + 0.5, -64], [55.4, y.truss + 0.5, -64], [55.4, y.back, -106], [-55.4, y.back, -106]], 1.4, TOP, { edge: WHITE, skip: [2] });
  for (const s of [-1, 1]) {
    sheet(out, [[s * 57.5, y.front, -38], [s * 57.5, y.truss, -64], [s * 73, 28.3, -64], [s * 69, 27.95, -38]], 0.9, VISOR, { edge: WHITE, skip: [0] });
    sheet(out, [[s * 55.4, y.truss + 0.5, -64], [s * 55.4, y.back, -106], [s * 71.4, 28.9, -88], [s * 71.4, 27.6, -64]], 1.2, TOP, { edge: WHITE, skip: [0, 1] });
    // The deep fascia, leaning in under the roof's edge.
    face(out, 'clad', [[s * 55.4, y.back, -106], [s * 71.4, 28.9, -88], [s * 69, 24.7, -86], [s * 54, 33, -103]], [s, -0.3, -1], WHITE);
    if (detail) face(out, 'shade', [[s * 55.4, y.back - 1.2, -105.6], [s * 71, 28.4, -88], [s * 69, 24.7, -86], [s * 54, 33, -103]], [-s, 0.3, 1], UNDER);
    const F = s > 0 ? facade([71.4, 0], [0, -1]) : facade([-71.4, 0], [0, 1]), U = (z) => (s > 0 ? -z : z);
    // Gray side cladding over brick, with its four slits.
    const clad = [[-51.5, 27.2], [-88, 28.8], [-86, 24.4], [-68, 15], [-60, 14], [-60, 9.6], [-51.5, 9.6]];
    face(out, 'clad', clad.slice(0, 4).concat([[-51.5, 15]]).map(([z, h]) => F.P(U(z), h, 0)), [s, 0, 0], GREY);
    face(out, 'clad', [[-51.5, 15], [-60, 15], [-60, 9.6], [-51.5, 9.6]].map(([z, h]) => F.P(U(z), h, 0)), [s, 0, 0], GREY);
    if (detail) face(out, 'shade', [[-86, 24.4], [-68, 15], [-68, 15.02], [-86, 24.42]].map(([z, h], i) => F.P(U(z), h, i < 2 ? 0 : -2.4)), [0, -1, 0], UNDER);
    if (detail > 1) for (const i of range(4)) flat(out, 'glass', F, U(-64 - i * 2.6) - 0.8, U(-64 - i * 2.6) + 0.8, 18.5 + i * 0.8, 24.2, 0.08, GLASS);
    // The corner toward the next stand.
    face(out, 'clad', [[s * 56.4, -1.2, -38.6], [s * 71.4, -1.2, -51.5], [s * 71.4, 27.4, -51.5], [s * 56.4, 28.5, -38.6]], [s, 0, 1.1], GREY);
    if (detail) face(out, 'glass', [[s * 57, 21, -38.9], [s * 65, 21, -45.8], [s * 65, 27.4, -45.8], [s * 57, 27.8, -38.9]].map(([a, b, c]) => [a + s * 0.12, b, c + 0.12]), [s, 0, 1.1], rgb('c6c09a'));
    // Brick side and the brick block beside the colonnade.
    block(out, 'concrete', s > 0 ? 46 : -69, -110, s > 0 ? 69 : -46, -99, -1.2, 24.6, BRICK, { topColor: CON });
    flat(out, 'concrete', s > 0 ? facade([69, 0], [0, -1]) : facade([-69, 0], [0, 1]), s > 0 ? 58 : -99, s > 0 ? 99 : -58, -1.2, 24.6, 0, BRICK);
    face(out, 'concrete', [[s * 53, 24.6, -99], [s * 69, 24.6, -99], [s * 69, 24.6, -58], [s * 53, 24.6, -58]], UP, CON);
    if (detail > 1) {
      const G = s > 0 ? facade([69, 0], [0, -1]) : facade([-69, 0], [0, 1]);
      for (const [z, a, b, w] of [[-106, 6, 21.5, 0.8], [-92, 9, 21.5, 0.8], [-92, 5.5, 8, 0.8]]) flat(out, 'glass', G, U(z) - w, U(z) + w, a, b, 0.08, GLASS);
      for (const h of [11, 14.5, 18]) flat(out, 'glass', G, U(-79) - 1.7, U(-79) + 1.7, h, h + 1, 0.08, GLASS);
      flat(out, 'glass', G, U(-69) - 3.6, U(-69) + 3.6, 5.4, 9.6, 0.1, GLASS);
      flat(out, 'mark', G, U(-98) - 9, U(-98) + 9, 0.1, 3, 0.1, RED);
      const R = facade([s * 57.5, -110], [-1, 0]);
      for (const u of [-9.6, 9.6]) flat(out, 'glass', R, u - 0.6, u + 0.6, 7, 22, 0.08, GLASS);
    }
  }
  // Back: fascia, plant deck, red gallery on brick piers, raised terrace.
  const B = facade([0, -106], [-1, 0]);
  quad4(out, 'clad', B.P(-54, 33, -3), B.P(54, 33, -3), B.P(55.4, y.back, 0), B.P(-55.4, y.back, 0), WHITE);
  if (detail) quad4(out, 'shade', B.P(54, 33, -3), B.P(-54, 33, -3), B.P(-55.4, y.back - 1.4, -0.4), B.P(55.4, y.back - 1.4, -0.4), UNDER);
  const G = facade([0, -103.6], [-1, 0]);
  flat(out, 'shade', G, -54, 54, 24.6, 38.4, -5, DARK);
  for (const s of [-1, 1]) face(out, 'shade', [[s * 54, 24.6, -98.6], [s * 68, 24.6, -86], [s * 68, 28.6, -86], [s * 54, 38.4, -98.6]], [s, 0, -1], DARK);
  block(out, 'concrete', -46, -103.6, 46, -90, -1.2, 24.6, BRICKD, { topColor: CON });
  stud(out, 'clad', G, -46, 46, 18.6, 24.8, 0, 6.9, RED, { bottom: true });
  const n = pick(detail, 0, 6, 12, 12);
  for (const i of range(n)) { const u = -42.4 + (84.8 * i) / (n - 1); stud(out, 'concrete', G, u - 0.9, u + 0.9, 4.9, 18.6, detail > 1 ? 3.6 : 0, 6.4, BRICK, { top: false }); if (detail > 1) flat(out, 'concrete', facade([-u, -100], [1, 0]), -0.9, 0.9, 4.9, 18.6, 0, BRICK); }
  if (detail > 1) {
    for (const i of range(11)) { const u = -38.6 + i * 7.72; flat(out, i % 3 === 1 ? 'mark' : 'glass', G, u - 3, u + 3, 5.2, 11.6, 0.1, i % 3 === 1 ? RED : GLASS); flat(out, 'glass', G, u - 3, u + 3, 12.4, 18.2, 0.1, GLASS); }
    flat(out, 'glass', G, -45, 45, 20.4, 22.6, 7, rgb('7c1d24'));
    for (const i of range(detail > 2 ? 16 : 8)) { const u = -66 + (132 * (i + 0.5)) / (detail > 2 ? 16 : 8); bar(out, 'steel', [u, 24.6, -100.4], [u * 0.92, Math.min(34, 24.8 + (68 - Math.abs(u)) * 0.9), -103.2], 0.5, STEELD, 3); }
    if (detail > 2) { for (const i of range(9)) block(out, 'clad', -52 + i * 12, -103.4, -44 + i * 12, -100, 24.6, 27 + (i % 3) * 0.8, GREY); flat(out, 'steel', facade([0, -109.4], [-1, 0]), -69, 69, 24.6, 26, 0, STEELD); flat(out, 'steel', facade([0, -109.3], [1, 0]), -69, 69, 24.6, 26, 0, STEELD); }
    if (detail > 2) for (const [t, u] of [['V', 34.7], ['T', -34.7]]) sign(out, 'mark', G, t, u, 13.4, 1.4, 6.5, LINE);
  }
  const T = facade([0, -124], [-1, 0]);
  block(out, 'concrete', -64, -124, 64, -110, -1.2, 5, BRICK, { topColor: TERR });
  face(out, 'concrete', [[-46, 5, -110], [46, 5, -110], [46, 5, -103.4], [-46, 5, -103.4]], UP, TERR);
  for (const s of [-1, 1]) {
    const x = (f) => s * (64 + 15 * f), m = pick(detail, 1, 1, 10, 28);
    for (const i of range(m)) {
      const [a, b] = [i / m, (i + 1) / m], [ya, yb] = [5 - 5 * a, 5 - 5 * b], c = Math.floor((i / m) * 9) % 3 === 2 ? TERR : RED;
      face(out, 'concrete', [[x(a), ya, -124], [x(a), ya, -110], [x(b), m > 1 ? ya : yb, -110], [x(b), m > 1 ? ya : yb, -124]], UP, c);
      if (m > 1) face(out, 'concrete', [[x(b), ya, -124], [x(b), ya, -110], [x(b), yb, -110], [x(b), yb, -124]], [s, 0, 0], c);
    }
    for (const [z, d] of [[-124.2, -1], [-109.8, 1]]) panel(out, 'concrete', [[x(0), -1.2, z], [x(1), -1.2, z], [x(1), 1.2, z], [x(0), 6.2, z]], [0, 0, d], s < 0 && d < 0 ? RED : BRICK, 0.4);
  }
  if (detail > 1) {
    for (const i of range(9)) flat(out, 'shade', T, -52 + i * 13 - 4.6, -52 + i * 13 + 4.6, 0, 3.4, 0.08, i % 4 === 1 ? RED : DARK);
    panel(out, 'mark', [T.P(-64, 5, 0), T.P(64, 5, 0), T.P(64, 6.1, 0), T.P(-64, 6.1, 0)], [0, 0, -1], RED, 0.3);
  }
  // The great girder: bowed, and brought down to the ground beyond both ends of the stand.
  const top = (t, e) => { const x = -60 + 120 * t; return [x, 45 + 3.2 * (1 - (x / 60) ** 2), -66 + e * 2.1]; },
    low = (t, e) => { const x = -60 + 120 * t; return [x, 38.8 - Math.max(0, Math.abs(x) - 55) * 0.5, -66 + e * 1.5]; };
  girder(out, 'steel', detail, top, low, 26, 0.95, STEEL, { web: 0.5 });
  for (const s of [-1, 1]) {
    const leg = [[[s * 60, 45], [s * 60, 36.4]], [[s * 66, 37], [s * 65, 31.6]], [[s * 72.6, 27.6], [s * 72.4, 25]]];
    if (detail < 2) { bar(out, 'steel', [s * 60, 45, -66], [s * 73.4, 27, -66], 1.8, STEEL, 3); bar(out, 'steel', [s * 73.4, 27, -66], [s * 74, -1.2, -66], 2.2, STEEL, 3); continue; }
    for (const e of [-1, 1]) {
      const z = -66 + e * 2.1;
      lattice(out, 'steel', leg.map(([a]) => [...a, z]), leg.map(([, b]) => [...b, z]), 0.9, STEEL, { web: 0.5, n: 3 });
      const m = detail > 2 ? 7 : 4;
      lattice(out, 'steel', seg([s * 75.2, 27, z], [s * 74.8, -1.2, -66 + e * 1.2], m), seg([s * 72.4, 26, z], [s * 73, -1.2, -66 + e * 1.2], m), 0.8, STEEL, { web: 0.42, n: 3, alt: e > 0 ? 1 : 0 });
    }
    if (detail > 2) for (const i of range(7)) bar(out, 'steel', [s * 75.2, 26 - i * 3.9, -68], [s * 75, 22 - i * 3.9, -64.2], 0.4, STEEL, 3);
  }
  if (detail > 1) {
    const g = detail > 2 ? 1 : 2;
    ribs(out, [-57, y.front, -38], [57, y.front, -38], [-57, y.truss, -64], [57, y.truss, -64], 24 / g, 0.2, WHITE);
    ribs(out, [-57.5, y.front, -38], [-57.5, y.truss, -64], [57.5, y.front, -38], [57.5, y.truss, -64], 8 / g, 0.2, WHITE);
    for (const s of [-1, 1]) ribs(out, [s * 57.5, y.front, -38], [s * 57.5, y.truss, -64], [s * 69, 27.95, -38], [s * 73, 28.3, -64], 8 / g, 0.2, WHITE);
    for (const x of [-38, 38]) block(out, 'steel', x - 0.8, -92, x + 0.8, -67, 38, 40.4, STEELD);
  }
}

function kop(out, detail) {
  const y = (x) => (x > -75 ? 20.8 + ((-55.5 - x) / 19.5) * 1.8 : 22.6 + ((-75 - x) / 36) * 1.6),
    Z = [-55.5, 57.5], S = (a, b, z0, z1, th, c, o) => sheet(out, [[a, y(a), z0], [b, y(b), z0], [b, y(b), z1], [a, y(a), z1]], th, c, { edge: CREAM, ...o });
  S(-55.5, -75, ...Z, 1.1, rgb('b9b8a8'), { skip: [1] });
  for (const [a, b, x] of [[-55.5, -24, -109], [-24, 24, -114], [24, 57.5, -109]]) {
    S(-75, x, a, b, 1.1, CREAM, { skip: [1, 3] });
    const F = facade([x, a], [0, 1]), l = b - a;
    flat(out, 'clad', F, 0, l, 18.6, y(x), 0.05, WHITE);
    face(out, 'shade', [[x, 18.6, a], [x, 18.6, b], [x + 5, 18.6, b], [x + 5, 18.6, a]], [0, -1, 0], UNDER);
    if (x === -114) for (const [z, d] of [[a, -1], [b, 1]]) face(out, 'clad', [[-114, 18.6, z], [-109, 18.6, z], [-109, 23.9, z], [-114, 24.2, z]], [0, 0, d], WHITE);
    if (detail > 2) for (const i of range(5)) flat(out, 'clad', F, (l * (i + 0.5)) / 5 - 0.3, (l * (i + 0.5)) / 5 + 0.3, 18.6, 23.8, 0.17, GREY);
  }
  // Walls: white over red and brick in the wings, the brick block in the middle.
  for (const [a, b] of [[-51.5, -22], [22, 52]]) {
    const F = facade([-104.3, a], [0, 1]);
    flat(out, 'concrete', F, 0, b - a, -1.2, 1, 0, BRICK);
    flat(out, 'clad', F, 0, b - a, 1, 19, 0, WHITE);
    if (detail) { flat(out, 'mark', F, 2, b - a - 2, 1, 4.6, 0.1, RED); flat(out, 'mark', F, 3, b - a - 3, 5.6, 12.4, 0.1, rgb('8e2129')); }
    if (detail > 2) for (const i of range(4)) flat(out, 'shade', F, 4 + i * 6, 8 + i * 6, 1.1, 3.6, 0.2, DARK);
  }
  const C = facade([-109, -22], [0, 1]);
  block(out, 'concrete', -109, -22, -100, 22, -1.2, 19, BRICK, { top: false });
  if (detail) {
    flat(out, 'mark', C, 10, 34, 6, 17, 0.1, rgb('a83a33'));
    stud(out, 'mark', C, 9, 36, 3.8, 5, 0, 2, RED, { bottom: true });
    if (detail > 1) { flat(out, 'glass', C, 10, 35, 0, 3.8, 0.1, GLASS); for (const u of [3, 41]) for (const h of [6, 10, 14]) flat(out, 'glass', C, u - 0.7, u + 0.7, h, h + 1.4, 0.08, GLASS); }
  }
  // Flank walls follow the rake under the roof.
  for (const [z, d, z2] of [[-51.6, -1, -51.6], [52, 1, 52]]) {
    face(out, 'clad', [[-104.3, 1, z], [-104.3, 23, z2], [-76, 22, z2], [-76, 1, z]], [0, 0, d], WHITE);
    face(out, 'concrete', [[-104.3, -1.2, z], [-104.3, 1, z], [-76, 1, z], [-76, -1.2, z]], [0, 0, d], BRICK);
    if (detail > 1) flat(out, 'mark', d < 0 ? facade([-90, z], [-1, 0]) : facade([-90, z], [1, 0]), -13, 13, 1, 3.4, 0.08, RED);
  }
  for (const [z, d] of [[-51.6, -1], [58, 1]]) face(out, 'clad', [[-56.5, -1.2, d < 0 ? -39.6 : z], [-76, -1.2, z], [-76, 21.6, z], [-56.5, 19.6, d < 0 ? -39.6 : z]], [0, 0, d], GREY);
  face(out, 'clad', [[-76, -1.2, 52], [-76, -1.2, 58], [-76, 21.6, 58], [-76, 21.6, 52]], [-1, 0, 0], GREY);
  const top = (t, e) => { const z = -56 + 113 * t, k = (z - 0.5) / 56.5; return [-75 + e * 1.5, 24.2 + 6.2 * (1 - k * k), z]; },
    low = (t, e) => { const z = -56 + 113 * t, k = (z - 0.5) / 56.5; return [-75 + e * 1.2, 23.5 + 1.2 * (1 - k * k), z]; };
  girder(out, 'steel', detail, top, low, 22, 0.6, STEEL, { web: 0.36 });
  for (const [z, s] of [[-57.2, -1], [58.2, 1]]) {
    if (detail < 2) { bar(out, 'steel', [-75, 24.4, z], [-75, -1.2, z], 1.8, STEEL, 3); continue; }
    for (const e of [-1.5, 1.5]) lattice(out, 'steel', seg([-75 + e, 24.4, z + s * 1.4], [-75 + e, -1.2, z + s * 1.4], detail > 2 ? 6 : 3), seg([-75 + e, 23.6, z - s * 0.6], [-75 + e, -1.2, z - s * 0.6], detail > 2 ? 6 : 3), 0.6, STEEL, { web: 0.34, n: 3 });
  }
  if (detail < 2) return;
  const n = detail > 2 ? 12 : 6;
  for (const i of range(n)) {
    const z = -51 + (104 * i) / (n - 1);
    if (detail > 2) lattice(out, 'steel', [-75, -84, -93, -103].map((x, j) => [x, y(x) + 2.6 - j * 0.7, z]), [-75, -84, -93, -103].map((x) => [x, y(x) + 0.3, z]), 0.26, STEELD, { web: 0.2, n: 3 });
    else bar(out, 'steel', [-75, 25, z], [-105, 24.4, z], 0.4, STEELD, 3);
    bar(out, 'steel', [-75, 25.2, z], [-57, y(-57) + 0.4, z], 0.3, STEELD, 3);
  }
  for (const i of range(12)) { const z = -52 + i * 8.9; face(out, 'mark', [[-91, y(-91) + 0.1, z], [-94, y(-94) + 0.1, z], [-94, y(-94) + 0.1, z + 6.4], [-91, y(-91) + 0.1, z + 6.4]], UP, rgb('57564d')); }
  bar(out, 'steel', [-97, y(-97) + 0.6, -54], [-97, y(-97) + 0.6, 56], 0.7, STEELD, 3);
}

function dalglish(out, detail) {
  const y = (z) => 24.2 + ((z - 38) / 36) * 1.6, X = [-54.6, 57];
  sheet(out, [[X[0], y(38), 38], [X[1], y(38), 38], [X[1], y(74.4), 74.4], [X[0], y(74.4), 74.4]], 1.1, CREAM, { edge: WHITE, skip: [0, 2] });
  const N = facade([0, 38], [-1, 0]), F = facade([0, 74.5], [1, 0]);
  flat(out, 'clad', N, -57, 54.6, 21.6, 24.5, 0, WHITE);
  if (detail) flat(out, 'clad', facade([0, 38.5], [1, 0]), -54.6, 57, 21.6, 23.1, 0, WHITE);
  if (detail > 2) sign(out, 'mark', N, 'SIR KENNY DALGLISH STAND', 0, 22.4, 1.1, 0.08, RED);
  flat(out, 'clad', F, ...X, 20.4, 26.6, 0, WHITE);
  if (detail) { flat(out, 'clad', facade([0, 73.9], [-1, 0]), -57, 54.6, 25.6, 26.6, 0, WHITE); face(out, 'clad', [[X[0], 26.6, 74.5], [X[1], 26.6, 74.5], [X[1], 26.6, 73.9], [X[0], 26.6, 73.9]], UP, WHITE); face(out, 'shade', [[X[0], 20.4, 74.5], [X[1], 20.4, 74.5], [X[1], 20.4, 71], [X[0], 20.4, 71]], [0, -1, 0], UNDER); }
  const G = facade([0, 71.4], [1, 0]);
  flat(out, 'concrete', G, -53, 55.4, -1.2, 4.2, 0, CON2);
  flat(out, 'clad', G, -53, 55.4, 4.2, 14.4, 0, WHITE);
  flat(out, 'clad', G, -53, 55.4, 14.4, 23, 0, GREY);
  if (detail) for (const h of [6.4, 10]) flat(out, 'glass', G, -51, 53.4, h, h + 1.1, 0.12, GLASS);
  if (detail > 1) {
    flat(out, 'shade', G, -51, 53.4, 0, 3, 0.1, DARK);
    for (const i of range(9)) flat(out, 'mark', G, -44 + i * 11, -41 + i * 11, 0, 2.7, 0.2, RED);
    for (const i of range(detail > 2 ? 11 : 6)) { const u = -52 + (107 * i) / (detail > 2 ? 10 : 5); flat(out, 'clad', F, u - 0.35, u + 0.35, 20.4, 26.4, 0.12, GREY); }
  }
  // Brick stair towers and the entrance between the middle two.
  for (const [a, b, d, h] of [[-54, -45, 4.6, 17], [-23, -13, 5.4, 16.4], [0, 13, 7.6, 16.8], [46.5, 58.4, 6, 17.6]]) {
    stud(out, 'concrete', G, a, b, -1.2, h, 0, d, BRICK);
    if (detail > 1) for (const k of [3.5, 7, 10.5, 14]) flat(out, 'glass', facade([b, 71.4 + d], [0, -1]), d * 0.45 - 0.6, d * 0.45 + 0.6, k, k + 1.2, 0.08, GLASS);
  }
  if (detail) { flat(out, 'mark', G, -13, 0, 3.4, 16, 3, rgb('9c2530')); flat(out, 'glass', G, -13, 0, -1.2, 3.4, 3, GLASS); face(out, 'clad', [G.P(-13, 16, 3), G.P(0, 16, 3), G.P(0, 16, 0), G.P(-13, 16, 0)], UP, CON2); }
  // White ends over louvers.
  for (const [x, s] of [[X[0], -1], [X[1], 1]]) {
    face(out, 'clad', [[x, 17.6, 74.5], [x, 26.6, 74.5], [x, 24.5, 38], [x, 21.6, 38]], [s, 0, 0], WHITE);
    face(out, 'shade', [[x - s * 0.6, -1.2, 71.4], [x - s * 0.6, 19, 71.4], [x - s * 0.6, 22, 38.4], [x - s * 0.6, -1.2, 38.4]], [s, 0, 0], rgb('8b9298'));
    if (detail > 1) block(out, 'clad', Math.min(x, x + s * 1), 61.4, Math.max(x, x + s * 1), 65, 12, 28.6, WHITE, { bottom: true });
  }
  const top = (t, e) => { const x = -54 + 110 * t, k = (x - 1) / 55; return [x, 27.4 + 5.6 * (1 - k * k), 62.5 + e * 1.8]; },
    low = (t, e) => { const x = -54 + 110 * t, k = (x - 1) / 55; return [x, 26 + 0.8 * (1 - k * k), 62.5 + e * 1.4]; };
  girder(out, 'steel', detail, top, low, 26, 0.55, STEELD, { web: 0.36 });
  if (detail < 2) return;
  const n = detail > 2 ? 15 : 8;
  for (const i of range(n)) {
    const x = -51 + (105 * i) / (n - 1), zs = [62, 54, 46, 39.4];
    if (detail > 2) lattice(out, 'steel', zs.map((z, j) => [x, y(z) + 2.8 - j * 0.8, z]), zs.map((z) => [x, y(z) + 0.3, z]), 0.26, STEELD, { web: 0.2, n: 3 });
    else bar(out, 'steel', [x, 28, 62], [x, 24.6, 39.4], 0.4, STEELD, 3);
    bar(out, 'steel', [x, 28.4, 63], [x, 26, 72.6], 0.28, STEELD, 3);
  }
  if (detail > 2) for (const i of range(8)) block(out, 'mark', -46 + i * 13, 36.6, -42.6 + i * 13, 37.6, 24.4, 25.6, LAMP, { bottom: true });
}

function anfieldRoad(out, detail) {
  // Glazed visor lifted toward the pitch, a step, then the wide white field with both ends folded down.
  sheet(out, [[56, 36.6, -40], [56, 36.6, 42], [72, 33.8, 42], [72, 33.8, -40]], 0.8, VISOR, { edge: WHITE });
  sheet(out, [[72, 38, 44], [72, 38, -40], [115.5, 41, -50], [115.5, 41, 60]], 1.4, TOP, { edge: WHITE, skip: [0, 2] });
  face(out, 'clad', [[72, 33, -40], [72, 33, 44], [72, 38, 44], [72, 38, -40]], [-1, 0, 0], WHITE);
  const ends = [[44, 60, [106.7, 73.2], [66, 73.2], 1], [-40, -50, [103, -60], [70, -60], -1]];
  for (const [zi, zo, [ax, az], [bx, bz], s] of ends) {
    const [p, q, a, b] = [[72, 38, zi], [115.5, 41, zo], [ax, 31, az], [bx, 29.6, bz]];
    sheet(out, [p, q, a], 1.2, TOP, { edge: null });
    sheet(out, [p, a, b], 1.2, TOP, { edge: null });
    // Lower shoulder toward the next stand.
    const c = [57, 32, zi], d = [57, 28, bz], e = [71.6, 34, zi];
    sheet(out, [c, e, d], 0.8, TOP, { edge: null });
    sheet(out, [e, b, d], 0.8, TOP, { edge: null });
    face(out, 'clad', [[56, 36.6, zi > 0 ? 42 : -40], [72, 33.8, zi > 0 ? 42 : -40], [71.6, 33, zi], [57, 31.4, zi]], [0, 0, s], WHITE);
    // Side cladding down to the brick block, with its four slits.
    const S = [[bx - 9, -1.2], [bx + 9, -1.2], [bx + 9, 8], [bx + 13, 17], [ax, 23.4], [ax, 31], [bx, 29.6], [bx - 9, 28]];
    face(out, 'clad', [S[0], S[1], S[2], S[6], S[7]].map(([x, h]) => [x, h, az + s * 0.02]), [0, 0, s], GREY);
    face(out, 'clad', [S[2], S[3], S[4], S[5], S[6]].map(([x, h]) => [x, h, az + s * 0.02]), [0, 0, s], GREY);
    if (detail) face(out, 'shade', [[bx + 9, 8, az - s * 0.4], [bx + 13, 17, az - s * 0.4], [ax, 23.4, az - s * 0.4], [ax, 31, az - s * 0.4], [bx + 9, 29.8, az - s * 0.4]], [0, 0, -s], UNDER);
    if (detail > 1) for (const i of range(4)) face(out, 'glass', [[84 + i * 3, 19.4 + i * 0.6], [85.8 + i * 3, 19.6 + i * 0.6], [85.8 + i * 3, 27.4], [84 + i * 3, 27.4]].map(([x, h]) => [x, h, az + s * 0.12]), [0, 0, s], GLASS);
    // Fascia round the corner of the roof.
    face(out, 'clad', [a, q, [112.5, 34, zo - s * 1], [104, 23.4, az - s * 2]], [1, -0.3, s], WHITE);
    if (detail) face(out, 'shade', [a, q, [112.5, 34, zo - s * 1], [104, 23.4, az - s * 2]].map(([x, h, z]) => [x - 0.3, h, z - s * 0.3]), [-1, 0.3, -s], UNDER);
  }
  face(out, 'clad', [[115.5, 41, 60], [115.5, 41, -50], [112.5, 34, -49], [112.5, 34, 59]], [1, -0.4, 0], WHITE);
  if (detail) face(out, 'shade', [[115.2, 39.6, 60], [115.2, 39.6, -50], [112.2, 34, -49], [112.2, 34, 59]], [-1, 0.4, 0], UNDER);
  // Brick block with cut corners, its piers and glazing, and the plant deck behind a fence.
  const K = [[74, 72.4], [106.7, 72.4], [116.8, 60.6], [114.6, -50.8], [103, -59.4], [72, -59.4]];
  K.slice(0, -1).forEach((a, i) => {
    const b = K[i + 1], F = facade(a, [b[0] - a[0], b[1] - a[1]]), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    flat(out, 'concrete', F, 0, l, -1.2, 15, 0, BRICK);
    if (detail > 1) { flat(out, 'steel', F, 0, l, 15, 17.4, -0.9, STEELD); quad4(out, 'steel', F.P(l, 15, -1.1), F.P(0, 15, -1.1), F.P(0, 17.4, -1.1), F.P(l, 17.4, -1.1), STEELD); }
    if (i === 2 && detail) {
      const n = detail > 1 ? 13 : 7, w = l / n;
      for (const j of range(n)) { flat(out, 'glass', F, w * j + w * 0.14, w * (j + 1) - w * 0.14, 5, 13.4, 0.1, GLASS); flat(out, j % 3 === 1 ? 'mark' : 'shade', F, w * j + w * 0.14, w * (j + 1) - w * 0.14, 0, 3.9, 0.1, j % 3 === 1 ? RED : DARK); if (detail > 1) stud(out, 'concrete', F, w * j - 0.7, w * j + 0.7, -1.2, 14.4, 0, 0.8, BRICKD); }
    } else if (detail > 1) for (const u of i === 1 || i === 3 ? [2.4, l - 2.4] : [l * 0.35, l * 0.7]) { flat(out, 'glass', F, u - 1.2, u + 1.2, 5, 12.6, 0.1, GLASS); flat(out, 'mark', F, u - 1.6, u + 1.6, 0, 3, 0.1, RED); }
  });
  face(out, 'concrete', K.map(([x, z]) => [x, 15, z]), UP, CON);
  const W0 = [[104, 70], [109, 58], [108, -48], [101, -56]];
  for (const i of range(3)) face(out, 'shade', [[W0[i][0], 15, W0[i][1]], [W0[i + 1][0], 15, W0[i + 1][1]], [W0[i + 1][0], i === 2 ? 30 : 38.6, W0[i + 1][1]], [W0[i][0], i === 0 ? 30 : 38.6, W0[i][1]]], [1, 0, [0.6, 0, -0.6][i]], DARK);
  if (detail > 1) for (const i of range(detail > 2 ? 14 : 7)) { const z = -48 + (106 * (i + 0.5)) / (detail > 2 ? 14 : 7); bar(out, 'steel', [111, 15, z - 2.6], [113, 34.4, z], 0.6, STEELD, 3); if (detail > 2) bar(out, 'steel', [111, 15, z + 2.6], [113, 34.4, z], 0.6, STEELD, 3); }
  // The low white link to the Dalglish Stand.
  const L = facade([58, 72.4], [1, 0]);
  flat(out, 'clad', L, 0, 17, -1.2, 14.6, 0, WHITE);
  face(out, 'clad', [[58, 14.6, 72.4], [75, 14.6, 72.4], [75, 14.6, 62], [58, 14.6, 62]], UP, CON2);
  if (detail) for (const h of [3.4, 6.6, 9.8]) flat(out, 'glass', L, 0.6, 9, h, h + 1.1, 0.1, GLASS);
  stud(out, 'concrete', L, 9.6, 16, -1.2, 16.4, 0, 3, BRICK);
  if (detail < 2) return;
  const g = detail > 2 ? 1 : 2;
  ribs(out, [56, 36.6, -40], [56, 36.6, 42], [72, 33.8, -40], [72, 33.8, 42], 20 / g, 0.18, WHITE);
  ribs(out, [56, 36.6, 42], [72, 33.8, 42], [56, 36.6, -40], [72, 33.8, -40], 6 / g, 0.18, WHITE);
  face(out, 'mark', [[73.4, 38.22, -34], [73.4, 38.22, 38], [77, 38.46, 38], [77, 38.46, -34]], UP, rgb('4b5058'));
  if (detail > 2) for (const i of range(9)) block(out, 'mark', 57, -34 + i * 8.4, 58, -31 + i * 8.4, 34.2, 35.2, LAMP, { bottom: true });
}

function build(out, detail) {
  pitch(out, detail, { hx: 50.5, hz: 34, ex: 57, ez: 38, y: 0.4, stripes: 12 });
  // Mown both ways, so the stripes cross.
  if (detail > 1) for (const i of [1, 3, 5, 7]) for (const j of range(12)) {
    const [x, z] = [-50.5 + (101 * j) / 12, -34 + (68 * i) / 9];
    face(out, 'turf', [[x, 0.42, z], [x, 0.42, z + 68 / 9], [x + 101 / 12, 0.42, z + 68 / 9], [x + 101 / 12, 0.42, z]], UP, dim(j % 2 ? TURF : TURF2, 0.86));
  }
  stands(out, detail);
  mainStand(out, detail);
  kop(out, detail);
  dalglish(out, detail);
  anfieldRoad(out, detail);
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
