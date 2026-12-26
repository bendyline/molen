/**
 * Celtic Park, Glasgow: one steep two-tier bowl round three sides under gray trusses, and the low Main Stand with its brick front.
 *
 * Frame (footprint.json): origin in the middle of the pitch, +X runs along it to the Jock Stein Stand, -X to the Lisbon Lions Stand,
 * +Z is the North Stand, -Z the Main Stand. Y = 0 is the ground, level with the pitch.
 * Plan: the mapped stands. Heights: read off three open photographs whose cameras were solved together from the pitch lines and mapped corners (about 1.5 m).
 * The bowl is one path of sections; the two low corners beside the Main Stand turn on their own points.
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
/** A convex outline on a wall, `d0` to `d1` thick, closed all round. */
function slabOn(out, slot, F, poly, d0, d1, color, edge = color) {
  face(out, slot, poly.map(([u, y]) => F.P(u, y, d1)), [F.normal[0], 0, F.normal[1]], color);
  face(out, slot, poly.map(([u, y]) => F.P(u, y, d0)), [-F.normal[0], 0, -F.normal[1]], color);
  const c = poly.reduce((s, p) => [s[0] + p[0] / poly.length, s[1] + p[1] / poly.length], [0, 0]);
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length],
      m = [(p[0] + q[0]) / 2 - c[0], (p[1] + q[1]) / 2 - c[1]],
      n = [q[1] - p[1], p[0] - q[0]],
      s = n[0] * m[0] + n[1] * m[1] < 0 ? -1 : 1;
    face(out, slot, [F.P(...p, d0), F.P(...q, d0), F.P(...q, d1), F.P(...p, d1)], [F.along[0] * n[0] * s, n[1] * s, F.along[1] * n[0] * s], edge);
  });
}
/** A free-standing polygon wall seen from both sides, its two skins `t` apart. */
function panel(out, slot, pts, dir, color, t = 0.5, back = color) {
  const l = Math.hypot(...dir), n = dir.map((v) => (v / l) * t);
  face(out, slot, pts, dir, color);
  face(out, slot, pts.map((p) => p.map((v, i) => v - n[i])), dir.map((v) => -v), back);
}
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
const CON = rgb('b9b8b0'),
  CON2 = rgb('94948d'),
  DARK = rgb('30363a'),
  UNDER = rgb('55595a'),
  SEAT = rgb('1f7d52'),
  SEAT2 = rgb('1a6f49'),
  HOOP = rgb('e4e8e2'),
  WHITE = rgb('e2e4e2'),
  SHEET = rgb('b7b5ac'),
  FLAT = rgb('66727a'),
  FLAT2 = rgb('5e6a72'),
  FASCIA = rgb('d3d7d8'),
  GREEN = rgb('1b4c40'),
  TEAL = rgb('1f8a76'),
  EMERALD = rgb('1d9358'),
  BRICK = rgb('97432f'),
  BRICK2 = rgb('7f3727'),
  STEEL = rgb('6d7377'),
  POST = rgb('2f7d55'),
  GLASS = rgb('4c6066'),
  PANE = rgb('8f9b9c'),
  AISLE = rgb('d3a93c'),
  LINE = rgb('eef1ea'),
  TURF = rgb('4d8b37'),
  TURF2 = rgb('579742'),
  EDGE = rgb('457f35');

/** The bowl's way round, from the Lisbon Lions Stand's end past the North Stand to the Jock Stein Stand's end. */
const bowl = (detail) => {
  const n = pick(detail, 2, 3, 5, 8), [a, b, z, h] = [60, 33.5, -43, 47];
  return [
    ...line([-a, z], [-a, b], [-1, 0], 1, 'E'), ...arc([-a, b], -90, 0, n, 'c'), ...line([-a, b], [-h, b], [0, 1], 1, 'S'), ...line([-h, b], [h, b], [0, 1], 1, 'N'),
    ...line([h, b], [a, b], [0, 1], 1, 'S'), ...arc([a, b], 0, 90, n, 'c'), ...line([a, b], [a, z], [1, 0], 1, 'W', true),
  ];
};
/** The roof's front runs square round the corners. */
const front = (p) => 7 / Math.max(Math.abs(p.u[0]), Math.abs(p.u[1]));
const END = 113.2;
/** The two low corners beside the Main Stand: s = 1 at the Jock Stein end, -1 at the Lisbon Lions end. */
const corner = (s, detail) => {
  const n = pick(detail, 2, 3, 5, 9);
  return s > 0
    ? [...arc([62, -44], 91, 180, n, 'c'), ...line([62, -44], [43, -44], [0, -1], 1, 'M', true)]
    : [...line([-35, -44], [-57, -44], [0, -1], 1, 'M'), ...arc([-57, -44], 180, 269, n, 'c', true)];
};
/** The Main Stand's plan narrows toward the back. */
const MAIN = [{ p: [56, -38], u: [-0.213, -1], k: 'M' }, { p: [-49.6, -38], u: [0.224, -1], k: 'M' }];
const sheetY = (d) => 38.6 - ((d - 7) * 5.4) / 46;

const seat = (p, j, f = 0) => (p.k !== 'N' && [3, 5, 7].includes(Math.floor(f * 10 + 0.01)) ? HOOP : f * 10 - Math.floor(f * 10) < 0.5 ? SEAT : SEAT2);
const plain = (p, j, f = 0) => (Math.floor(f * 6) % 2 ? SEAT : SEAT2);

function tiers(out, detail) {
  const L = bowl(detail);
  if (!detail) {
    shell(out, 'seats', L, [[5, 1.9], [31, 14.2], [28, 18.4, WHITE], [53, 32]], SEAT, true);
  } else {
    tier(out, L, detail, [5, 1], [32, 14.2], { seat: detail > 1 ? seat : () => SEAT, rows: detail > 2 ? 30 : 20, vom: detail > 1 ? 15 : 0 });
    tier(out, L, detail, [25, 17.6], [50, 31.4], { seat: detail > 1 ? plain : () => SEAT, rows: 28, vom: detail > 1 ? 15 : 0, parapet: 1.8, soffit: 7, wall: WHITE });
    shell(out, 'shade', L, [[32, 14.2], [32, 15.8]], DARK, true);
    shell(out, 'shade', L, [[50, 31.4], [52.6, 31.4]], DARK, true);
    if (detail === 1) for (const y of [5.6, 8, 10.2]) shell(out, 'mark', L, [[(y - 1.9) / 0.4556 + 5, y + 0.12], [(y - 1.9) / 0.4556 + 7.2, y + 1.12, (p) => (p.k === 'N' ? 0 : HOOP)]], HOOP, true);
    else shell(out, 'mark', L, [[24.88, 16.2], [24.88, 17.5]], (p, i) => (i % 2 ? EMERALD : LINE), true);
  }
  if (detail) seatText(out, { p: [0, 33.5], u: [0, 1] }, [11.8, detail === 2 ? 5.5 : 4.3], [27, detail === 2 ? 13 : 11.8], 'C E L T I C', 12, LINE, { weight: 0.2, narrow: 0.92 });
  // The two low corners.
  for (const s of [1, -1]) {
    const C = corner(s, detail);
    tier(out, C, detail, [1.2, 1], [33, 13.6], { seat: detail > 1 ? plain : () => SEAT, rows: 26, vom: detail > 1 ? 14 : 0 });
    shell(out, 'shade', C, [[33, 13.6], [36.6, 13.6], [36.6, 17]], DARK, true);
  }
  // Main Stand: a lower terrace and the old upper one.
  tier(out, MAIN, detail, [1.5, 1], [15, 6.6], { seat: detail > 1 ? plain : () => SEAT, rows: 16, vom: detail > 1 ? 18 : 0 });
  tier(out, MAIN, detail, [14, 8.2], [39, 17], { seat: detail > 1 ? plain : () => SEAT, rows: 24, vom: detail > 1 ? 18 : 0, soffit: 2 });
  shell(out, 'shade', MAIN, [[39, 17], [44, 17], [44, 18.4]], DARK, true);
}

/** The bowl's roof: pale sheets rising to a deep white edge over the pitch. */
function roof(out, detail) {
  const L = bowl(detail), F = L.filter((p) => p.k !== 'x');
  cover(out, F, [[53.4, sheetY(53.4)], ...(detail ? [[30, sheetY(30)]] : []), [front, sheetY(7)]], detail ? 1.4 : 2.2, SHEET, { edge: FASCIA });
  if (!detail) return;
  shell(out, 'clad', F, [[(p) => front(p) - 0.12, sheetY(7) + 0.35], [(p) => front(p) - 0.12, sheetY(7) - 2.2]], FASCIA);
  shell(out, 'shade', F, [[(p) => front(p) + 0.5, sheetY(7) - 2.2], [(p) => front(p) + 0.5, sheetY(7) - 1.3]], UNDER);
  shell(out, 'clad', F, [[(p) => front(p) - 0.12, sheetY(7) - 2.2], [(p) => front(p) + 0.5, sheetY(7) - 2.2]], FASCIA, true);
  if (detail > 1) {
    const S = facade([0, 40.36], [-1, 0]);
    sign(out, 'mark', S, 'CELTIC FOOTBALL CLUB 1888', 0, 36.9, detail > 2 ? 1.3 : 1.3, 0.12, EMERALD, { weight: 0.2 });
    // Lamps along the edge, the green posts in the North Stand, a screen hung over each end.
    for (const [x, z, ux, uz, n] of [[-50, 40.4, 1, 0, 9], [66.4, -34, 0, 1, 4], [-66.4, -34, 0, 1, 4]]) for (const i of range(n)) {
      const [a, b] = [x + ux * i * 12.2, z + uz * i * 18];
      block(out, 'mark', a - (ux ? 2.6 : 0.2), b - (uz ? 2.6 : 0.2), a + (ux ? 2.6 : 0.2), b + (uz ? 2.6 : 0.2), sheetY(7) + 0.5, sheetY(7) + 1.3, LINE, { bottom: true });
    }
    for (const i of range(14)) bar(out, 'steel', [-61.8 + i * 9.5, 24.8, 72], [-61.8 + i * 9.5, sheetY(38.5) - 1.4, 72], 0.4, POST, detail > 2 ? 6 : 3);
    for (const s of [1, -1]) {
      const D = facade([s * 66, s * -12], [0, s]), G = facade([s * 66, s * -12], [0, s]);
      slabOn(out, 'steel', G, [[-6, 30.6], [6, 30.6], [6, 36.2], [-6, 36.2]], -0.7, 0, POST);
      flat(out, 'glass', D, -3.6, 3.6, 31.1, 35.7, 0.12, DARK);
    }
  }
}

/** The trusses that carry the roof from above and bend down over the outer wall, and the ring that ties them. */
function trusses(out, detail) {
  const L = bowl(detail ? 2 : 1), step = pick(detail, 62, 18, 9.8, 7.3), Q = along(L, 53, step), w = pick(detail, 1.3, 0.9, 0.5, 0.42), n = pick(detail, 3, 3, 3, 3);
  const ends = [L[0], L[L.length - 1]], T = [ends[0], ...Q, ends[1]];
  const N = T.map((p) => { const f = front(p) + 0.6; return { p, f, a: on(p, f, sheetY(7) + 0.4), top: on(p, 51.6, 42), out: on(p, 56.8, 39.2), low: on(p, 56.8, 31), wall: on(p, 53.7, 21.5), post: on(p, 53.2, 32.6) }; });
  for (const q of N) {
    bar(out, 'steel', q.a, q.top, w, STEEL, n);
    if (!detail) { bar(out, 'steel', q.top, q.wall, w, STEEL, n); continue; }
    if (detail > 1) bar(out, 'steel', q.top, q.out, w, STEEL, n);
    bar(out, 'steel', detail > 1 ? q.out : q.top, q.low, w, STEEL, n);
    bar(out, 'steel', q.low, q.wall, w, STEEL, n);
    const m = pick(detail, 0, 2, 3, 6), P = (i) => { const f = i / m, d = q.f + (51.6 - q.f) * f; return [on(q.p, d, sheetY(7) + 0.4 + (41.6 - sheetY(7)) * f), on(q.p, d, sheetY(d) + 0.15)]; };
    for (const i of range(m)) { const [a, b] = [P(i), P(i + 1)]; bar(out, 'steel', i % 2 ? a[0] : a[1], i % 2 ? b[1] : b[0], w * 0.7, STEEL, 3); if (detail > 1 && i) bar(out, 'steel', a[0], a[1], w * 0.6, STEEL, 3); }
    if (detail > 1) bar(out, 'steel', q.top, q.post, w, STEEL, 3);
    if (detail > 2) { bar(out, 'steel', q.post, q.out, w * 0.7, STEEL, 3); bar(out, 'steel', q.post, q.low, w * 0.7, STEEL, 3); }
  }
  for (let i = 0; i + 1 < N.length; i++) {
    for (const k of pick(detail, ['top'], ['top', 'low'], ['top', 'out', 'low'], ['top', 'out', 'low'])) bar(out, 'steel', N[i][k], N[i + 1][k], w * 0.8, STEEL, 3);
    if (detail > 1) { const [a, b] = [N[i], N[i + 1]], mid = (q, f) => on(q.p, q.f + (51.6 - q.f) * f, sheetY(7) + 0.4 + (41.6 - sheetY(7)) * f); for (const f of detail > 2 ? [0.33, 0.67] : [0.67]) bar(out, 'steel', mid(a, f), mid(b, f), w * 0.6, STEEL, 3); if (detail > 2) bar(out, 'steel', i % 2 ? a.post : a.low, i % 2 ? b.low : b.post, w * 0.6, STEEL, 3); }
  }
}

/** Outside of the bowl: green cloths over both ends, green and white sheets round the north, brick at the foot. */
function walls(out, detail) {
  const L = bowl(detail), d = 53;
  const cloth = (p, i) => (p.k === 'E' || p.k === 'W' ? TEAL : p.k === 'c' ? (i % 2 ? WHITE : GREEN) : WHITE);
  shell(out, 'concrete', L, [[d, -1.2], [d, 6]], BRICK);
  shell(out, 'clad', L, [[d, 6], [d, detail ? 28.2 : 32]], cloth);
  if (detail) shell(out, 'glass', L, [[d - 0.5, 28.2], [d - 0.5, 32]], GLASS);
  // The ends toward the Main Stand: white sheets, a glazed grid beside the roof's edge, a green strip at the corner.
  for (const s of [1, -1]) {
    const A = [s * 65, -43], B = [s * END, -43], w = END - 65, o = (x, y) => [x - 65, y];
    const wall = (slot, pts, c, t = 0.5) => (s > 0 ? fence(out, slot, B, A, pts.map(([x, y]) => [w - (x - 65), y]), c, t) : fence(out, slot, A, B, pts.map(([x, y]) => o(x, y)), c, t));
    wall('clad', [[65, -1.2], [65, 1.9], [92, 14.4], [END, 14.4], [END, -1.2]], WHITE);
    wall('clad', [[END, 14.4], [85.4, 14.4], [67.2, 25], [67.2, sheetY(7) - 1], [END, sheetY(53) - 1]], WHITE);
    if (!detail) continue;
    const F = s > 0 ? facade([END, -43], [-1, 0]) : facade([-65, -43], [-1, 0]), U = (x) => (s > 0 ? END - x : x - 65), I = s > 0 ? facade([65, -42.5], [1, 0]) : facade([-END, -42.5], [1, 0]), V = (x) => (s > 0 ? x - 65 : END - x);
    for (const [K, k, e] of [[F, U, 0.12], [I, V, 0.12]]) face(out, 'glass', [[67.6, 25.6], [91, 25.6], [91, 34.6], [67.6, 36.4]].map(([x, y]) => K.P(k(x), y, e)), [K.normal[0], 0, K.normal[1]], PANE);
    face(out, 'mark', [[104, 3.4], [END, 3.4], [END, 28], [104, 19.6]].map(([x, y]) => F.P(U(x), y, 0.12)), [0, 0, -1], GREEN);
    flat(out, 'concrete', F, Math.min(U(104), U(END)), Math.max(U(104), U(END)), -1.2, 3.4, 0.14, BRICK);
    if (detail > 1) {
      for (const i of range(detail > 2 ? 9 : 4)) { const x = 67.6 + (23.4 * (i + 0.5)) / (detail > 2 ? 9 : 4); flat(out, 'steel', F, U(x) - 0.09, U(x) + 0.09, 25.6, 36.3 - (x - 67.6) * 0.077, 0.2, STEEL); }
      for (const y of detail > 2 ? [27.4, 29.2, 31, 32.8] : [30]) flat(out, 'steel', F, Math.min(U(67.6), U(91)), Math.max(U(67.6), U(91)), y - 0.08, y + 0.08, 0.21, STEEL);
      const c = U(108.6);
      if (detail > 2) for (const [t, y, h] of s > 0 ? [['THE', 18.6, 0.6], ['JOCK STEIN', 17.4, 0.9], ['STAND', 16.4, 0.6]] : [['THE', 18.6, 0.6], ['LISBON LIONS', 17.4, 0.9], ['STAND', 16.4, 0.6]]) sign(out, 'mark', F, t, c, y, h, 0.24, LINE, { narrow: 0.9 });
    }
  }
  if (!detail) return;
  for (const s of [1, -1]) {
    // Letters over the cloths, windows and shutters under them.
    const F = facade([s * 113, 0], s > 0 ? [0, -1] : [0, 1]);
    if (detail > 1) sign(out, 'mark', F, 'P A R A D I S E', 0, 20.6, 4.2, 0.12, LINE, { weight: 0.18, narrow: 0.9 });
    flat(out, 'mark', F, -30, 22, 2.8, 5.8, 0.12, WHITE);
    if (detail > 1) for (const i of range(7)) { flat(out, 'glass', F, -28.4 + i * 7.3, -23.8 + i * 7.3, 3.6, 5, 0.2, EMERALD); flat(out, 'glass', F, -28.1 + i * 7.3, -24.1 + i * 7.3, 3.8, 4.8, 0.28, GLASS); }
    if (detail > 1) for (const i of range(10)) flat(out, 'shade', F, -36 + i * 7.3, -32.4 + i * 7.3, -0.2, 2.5, 0.12, i % 3 ? EMERALD : DARK);
  }
  const N = facade([0, 86.5], [1, 0]);
  for (const i of range(6)) if (i % 2 === 0) flat(out, 'clad', N, -59 + i * 21.9, -44.4 + i * 21.9, 6, 28.2, 0.1, GREEN);
  if (detail > 1) {
    for (const [a, b] of [[-36, -22], [8, 21.6], [-14, 6]]) for (const y of [9.4, 13, 21]) flat(out, 'glass', N, a, b, y, y + 1.6, 0.1, y > 20 ? DARK : GLASS);
    for (const i of range(12)) flat(out, 'shade', N, -56 + i * 9.6, -52.6 + i * 9.6, -0.2, 2.6, 0.12, i % 4 ? EMERALD : DARK);
    // The frame in front of the wall.
    for (const p of along(L, 53, 7.3)) {
      bar(out, 'steel', on(p, 53.4, -1.2), on(p, 53.4, 32.4), 0.42, STEEL, detail > 2 ? 4 : 3);
    }
    if (detail > 2) for (const y of [6, 13.6, 28.2]) shell(out, 'steel', L, [[53.26, y - 0.14], [53.26, y + 0.14]], STEEL);
  }
}

/** The two low corners: sheets on raking frames, white bays between posts. */
function corners(out, detail) {
  for (const s of [1, -1]) {
    const C = corner(s, detail), d = 37.4, w = pick(detail, 0.9, 0.7, 0.42, 0.36);
    cover(out, C, detail ? [[d, 17], [20, 19.6], [3, 21.6]] : [[d, 17], [3, 21.6]], 0.8, FLAT, { edge: CON2, ends: false });
    shell(out, 'concrete', C, [[d - 0.6, -1.2], [d - 0.6, 3.2]], BRICK);
    if (detail) shell(out, 'mark', C, [[d - 0.6, 3.2], [d - 0.6, 5.2]], TEAL);
    shell(out, 'clad', C, [[d - 0.6, detail ? 5.2 : 3.2], [d - 0.6, 16.4]], WHITE);
    if (!detail) continue;
    const Q = along(C, d, detail > 1 ? 7.2 : 14.4);
    const P = Q.map((p, i) => { const q = Q[i + 1] ?? p; return { p, q: { p: lerp(p.p, q.p, 0.5), u: lerp(p.u, q.u, 0.5) } }; });
    P.forEach(({ p, q }, i) => {
      bar(out, 'steel', on(p, d - 0.2, -1.2), on(p, d - 0.2, 26.4), w * 1.2, detail > 1 ? CON2 : STEEL, detail > 2 ? 4 : 3);
      const last = i === P.length - 1, node = on(q, d + 4.4, 18), prev = i ? on(P[i - 1].q, d + 4.4, 18) : null, top = on(p, d - 0.2, 26.4);
      bar(out, 'steel', top, on(p, 3.4, 22), w, STEEL, 3);
      if (!last) { bar(out, 'steel', top, node, w, STEEL, 3); bar(out, 'steel', node, on(p, d - 0.4, 5), w, STEEL, 3); }
      if (prev) { bar(out, 'steel', top, prev, w, STEEL, 3); if (detail > 1) bar(out, 'steel', prev, on(p, d - 0.4, 5), w, STEEL, 3); if (!last && detail > 1) bar(out, 'steel', prev, node, w * 0.7, STEEL, 3); }
      if (detail > 1) for (const k of [0.33, 0.66]) { const D = d - 0.2 + (3.6 - d) * k; bar(out, 'steel', on(p, D, 26.4 - 4.4 * k), on(p, D + 6, 17.4 + 4 * k), w * 0.7, STEEL, 3); }
      if (detail > 2) { const e = side(p), a = at(p, d - 0.5); for (const o of [-3.4, 3.4]) face(out, 'glass', [[a[0] + e[0] * (o - 1.3), 9.6, a[1] + e[1] * (o - 1.3)], [a[0] + e[0] * (o + 1.3), 9.6, a[1] + e[1] * (o + 1.3)], [a[0] + e[0] * (o + 1.3), 11, a[1] + e[1] * (o + 1.3)], [a[0] + e[0] * (o - 1.3), 11, a[1] + e[1] * (o - 1.3)]], [p.u[0], 0, p.u[1]], PANE); }
    });
  }
}

/** The Main Stand: two flat sheets over the old stand, white ends, and the brick front in stepped bays. */
function main(out, detail) {
  cover(out, MAIN, [[44.4, 18.6], [0.6, 22]], 1.3, FLAT, { edge: CON2 });
  const X = (x, d) => (x > 3 ? 56 - 0.213 * d : -49.6 + 0.224 * d);
  for (const x of [56, -49.6]) {
    const [a, b] = [[X(x, 0.8) - Math.sign(x) * 0.4, -38.8], [X(x, 45) - Math.sign(x) * 0.4, -83]];
    const pts = [[0, -1.2], [0, 3], [13, 7.6], [13, 20.4], [44, 18], [44.2, -1.2]];
    fence(out, 'clad', a, b, pts.slice(0, 3).concat([[44.2, 7.6], [44.2, -1.2]]), WHITE, x > 0 ? 0.5 : 0.5);
    fence(out, 'clad', a, b, [[13, 7.6], [13, 20.2], [44.2, 17.6], [44.2, 7.6]], WHITE, 0.5);
  }
  // The brick front, edge by edge along the mapped wall.
  const P = detail
    ? [[46.6, -82.6], [46.6, -83.1], [43, -83.2], [43, -86.5], [38.9, -86.5], [32.9, -92.7], [23.5, -92.7], [19.8, -88.5], [15.5, -92.8], [12, -92.8], [10.1, -94.7], [-2.8, -94.7], [-4.3, -93], [-9, -93], [-12.1, -89.8], [-15.3, -92.7], [-25, -92.7], [-31.3, -87], [-35.5, -87], [-35.5, -83.1], [-39.7, -82.7], [-39.7, -82.4]]
    : [[46.6, -82.6], [33, -92.7], [10.1, -94.7], [-2.8, -94.7], [-25, -92.7], [-39.7, -82.4]];
  const TOP = 13.3;
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), F = facade(a, [b[0] - a[0], b[1] - a[1]]);
    flat(out, 'concrete', F, 0, l, -1.2, TOP, 0, BRICK);
    face(out, 'concrete', [[a[0], TOP - 0.5, a[1]], [b[0], TOP - 0.5, b[1]], [b[0], TOP - 0.5, -82], [a[0], TOP - 0.5, -82]], UP, CON2);
    if (detail > 1) flat(out, 'mark', F, 0, l, TOP - 0.05, TOP + 0.35, 0.12, CON);
    if (detail > 1) face(out, 'concrete', [F.P(0, TOP - 0.5, -0.35), F.P(l, TOP - 0.5, -0.35), F.P(l, TOP + 0.35, -0.35), F.P(0, TOP + 0.35, -0.35)], [-F.normal[0], 0, -F.normal[1]], BRICK2);
    if (detail && l > 4) {
      const door = l > 12, m = Math.max(1, Math.round(l / 4.6));
      for (const j of range(m)) {
        const u = (l * (j + 0.5)) / m;
        if (door && Math.abs(u - l / 2) < 2) continue;
        for (const [y, Y] of [[1, 3.4], [5.4, 8.2]]) for (const o of detail > 1 ? [-0.75, 0.75] : [0]) {
          const h = detail > 1 ? 0.5 : 1.2;
          if (detail > 2) flat(out, 'mark', F, u + o - h - 0.12, u + o + h + 0.12, y - 0.16, Y + 0.12, 0.07, CON);
          flat(out, 'glass', F, u + o - h, u + o + h, y, Y, 0.14, GLASS);
        }
        if (detail > 1) flat(out, 'mark', F, u - 1.9, u + 1.9, 8.5, 8.9, 0.12, CON);
      }
    }
  }
  const W = facade([46, -82.2], [-1, 0]);
  flat(out, 'clad', W, 0, 85.6, 12, 18, 0, CON2);
  // The roof's joint, its green front frame, vents and the boxes behind the parapet.
  if (!detail) return;
  bar(out, 'steel', [3, 18.8, -82], [3, 22.15, -38.8], 0.8, DARK, 3);
  for (const [x, z] of [[38, -73], [2, -66]]) block(out, 'steel', x - 1.1, z - 1.1, x + 1.1, z + 1.1, 18.6, 21.8, WHITE);
  if (detail > 1) {
    const n = detail > 2 ? 24 : 12, T = seg([54, 21.4, -39.2], [-47.6, 21.4, -39.2], n), B = seg([54, 18.8, -41.8], [-47.6, 18.8, -41.8], n);
    lattice(out, 'steel', T, B, 0.36, POST, { web: 0.24, n: 3 });
    for (const [x, w] of [[36, 7], [27, 5], [17, 6], [6, 8], [-7, 5], [-18, 6], [-29, 6]]) block(out, 'steel', x - w / 2, -86, x + w / 2, -83, TOP - 0.5, TOP + 1.9, STEEL);
    // The glass porch and the name over it.
    const F = facade([10.1, -94.7], [-1, 0]), u = 6.45;
    for (const [a, b] of [[-2, 0], [0, 2]]) {
      face(out, 'glass', [F.P(u + a, 0, a ? 0.2 : 1.8), F.P(u + b, 0, b ? 0.2 : 1.8), F.P(u + b, b ? 6.6 : 8.8, b ? 0.2 : 1.8), F.P(u + a, a ? 6.6 : 8.8, a ? 0.2 : 1.8)], [F.normal[0] + F.along[0] * (a + b) * 0.4, 0, F.normal[1]], GLASS);
      bar(out, 'steel', F.P(u + (a || b), 6.8, 0.2), F.P(u, 9, 1.9), 0.3, CON, 3);
    }
    for (const s of [-1, 1]) face(out, 'steel', [F.P(u + s * 2, 6.6, 0.2), F.P(u, 8.8, 1.8), F.P(u, 8.8, 0.1)], UP, CON);
    sign(out, 'mark', F, 'CELTIC FOOTBALL CLUB', u, 11.3, 0.95, 0.12, rgb('b9d3bf'), { weight: 0.2 });
    sign(out, 'mark', F, '1888', u, 9.9, 0.9, 0.12, LINE, { weight: 0.2 });
    for (const x of [21.8, -18.6]) { const G = facade([x + 2, x > 0 ? -92.7 : -92.7], [-1, 0]); flat(out, 'mark', G, x > 0 ? -7 : 0.8, x > 0 ? -4 : 3.8, 3.6, 12.2, 0.16, GREEN); }
  }
}

function build(out, detail) {
  pitch(out, detail, { ex: 64.9, ez: 38.4, stripes: 18, apron: [[-64.9, 38.4], [64.9, 38.4], [64.9, -45], [-64.9, -45]] });
  tiers(out, detail);
  roof(out, detail);
  trusses(out, detail);
  walls(out, detail);
  corners(out, detail);
  main(out, detail);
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
