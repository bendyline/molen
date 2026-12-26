/**
 * Stamford Bridge, London: Chelsea's ground with the four stands that stood there in 2023.
 *
 * Frame (footprint.json): origin near the middle of the pitch, +X runs along it to the Matthew Harding Stand, -X to the Shed End,
 * -Z is the West Stand with its street front, +Z the East Stand of 1974 along the railway. Y = 0 is the ground, level with the pitch.
 * Plan: the mapped stands. Heights: read off an open aerial photograph whose camera was solved from mapped corners (about 2 m).
 * The two ends are one shape each, bent round their corners; the West and East stands stand higher between them.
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
const CON = rgb('bdb9ad'),
  CON2 = rgb('98948a'),
  DARK = rgb('33373d'),
  UNDER = rgb('77797a'),
  BLUE = rgb('1f6cc0'),
  NAVY = rgb('1c3f93'),
  SEAT = rgb('3a6cc8'),
  SEAT2 = rgb('3462ba'),
  WHITE = rgb('e6e7e4'),
  TOP = rgb('dcdcd6'),
  CLEAR = rgb('a3a797'),
  GREEN = rgb('a3a86c'),
  CREAM = rgb('dfd7ae'),
  BRICK = rgb('d2b483'),
  STONE = rgb('dcdad0'),
  PANEL = rgb('c3c7cc'),
  SKY = rgb('9fb4c8'),
  BROWN = rgb('6c6156'),
  TUBE = rgb('a87436'),
  GREY = rgb('62646a'),
  STEEL = rgb('b7bcc0'),
  GLASS = rgb('4f6470'),
  JADE = rgb('2f8274'),
  PANE = rgb('8fa9bd'),
  AISLE = rgb('d9ad3f'),
  LINE = rgb('eef1ea'),
  TURF = rgb('4f8a35'),
  TURF2 = rgb('447c2d'),
  EDGE = rgb('3f7029');

const seat = (p, i, f = 0) => (Math.floor(f * 30) % 2 ? SEAT2 : SEAT);
const HX = 51.5;
/** An end stand: straight behind the goal, bent round both corners up to the side stands. */
const endPath = (s, n) => (s > 0
  ? [{ p: [HX, 37], u: [0, 1], k: 'c' }, ...arc([55, 37], 0, 90, n, 'c'), ...line([55, 37], [55, -37], [1, 0], 1, 'm'), ...arc([55, -37], 90, 180, n, 'c', true), { p: [HX, -37], u: [0, -1], k: 'c' }]
  : [{ p: [-HX, -37], u: [0, -1], k: 'c' }, ...arc([-55, -37], 180, 270, n, 'c'), ...line([-55, -37], [-55, 37], [-1, 0], 1, 'm'), ...arc([-55, 37], -90, 0, n, 'c', true), { p: [-HX, 37], u: [0, 1], k: 'c' }]);
const WEST = line([HX, -37], [-HX, -37], [0, -1], 1, 'N', true),
  EAST = line([-HX, 37], [HX, 37], [0, 1], 1, 'S', true);
/** How far the ends reach out: read off the mapped outline. */
const reachN = (p) => 27.2 + 5 * Math.pow(Math.abs(p.u[1]), 1.4),
  reachS = (p) => 21 + 3.6 * Math.sin(2 * Math.asin(Math.min(1, Math.abs(p.u[1]))));

function stands(out, detail) {
  const o = { seat, wall: BLUE, aisle: 9 },
    up = { ...o, parapet: 1.5, soffit: 4 },
    n = pick(detail, 2, 3, 4, 7);
  tier(out, WEST, detail, [0.5, 1], [20, 9.4], { ...o, rows: 26, vom: 14 });
  tier(out, WEST, detail, [16, 11], [22, 13.6], { ...up, rows: 8 });
  tier(out, WEST, detail, [20.5, 17], [42, 26.2], { ...up, rows: 26, vom: detail > 2 ? 12 : 0 });
  tier(out, EAST, detail, [0.5, 1], [12.5, 6], { ...o, rows: 15 });
  tier(out, EAST, detail, [10.5, 8.4], [20, 12.6], { ...up, rows: 12 });
  tier(out, EAST, detail, [15, 15.2], [35.5, 26], { ...up, rows: 28, vom: detail > 2 ? 14 : 0 });
  for (const s of [1, -1]) {
    const L = endPath(s, n);
    tier(out, L, detail, [0.8, 1], [11, 5.8], { ...o, rows: 13, vom: 14 });
    tier(out, L, detail, [8.6, 8.2], [s > 0 ? 24.5 : 20.4, s > 0 ? 17.2 : 15.8], { ...up, rows: s > 0 ? 20 : 16, vom: detail > 1 ? 16 : 0 });
    if (!detail) continue;
    shell(out, 'shade', L, [[11, 5.8], [11, 8.2]], DARK, true);
    const b = s > 0 ? 24.5 : 20.4;
    shell(out, 'shade', L, [[b, s > 0 ? 17.2 : 15.8], [b, s > 0 ? 19.2 : 17.6]], DARK, true);
  }
  if (!detail) return;
  for (const [L, p, c] of [[WEST, [[20, 9.4], [20, 11]], DARK], [WEST, [[22, 13.6], [22, 16]], GLASS], [WEST, [[42, 26.2], [44, 26.2], [44, 28]], GLASS], [EAST, [[12.5, 6], [12.5, 8.4]], DARK], [EAST, [[20, 12.6], [20, 14.6]], GLASS], [EAST, [[35.5, 26], [36.6, 26], [36.6, 28.4]], PANE]]) shell(out, 'shade', L, p, c, true);
  // The blue walls that step down beside the lower seats at the four corners.
  for (const s of [-1, 1]) {
    fence(out, 'mark', [s * 52.6, -37], [s * 52.6, -59], [[0, -0.2], [0, 2], [4, 3.6], [22, 16.4], [22, -0.2]], BLUE, 0.5);
    fence(out, 'mark', [s * 52.6, 37], [s * 52.6, 57], [[0, -0.2], [0, 2], [12, 8.4], [20, 14.6], [20, -0.2]], BLUE, 0.5);
  }
  if (detail > 1) {
    const M = { p: [0, -37], u: [0, -1] };
    seatText(out, M, [2.6, 1.6], [20, 9.4], 'C H E L S E A', 5.6, LINE, { weight: 0.2 });
    seatText(out, M, [11.6, 5.5], [20, 9.4], 'C H E L S E A', 5.6, LINE, { weight: 0.2 });
    if (detail > 2) for (const [F, y, h] of [[facade([0, -57.4], [1, 0]), 15.9, 0.8], [facade([0, 51.9], [-1, 0]), 14.2, 0.8]]) sign(out, 'mark', F, 'CHELSEA FOOTBALL CLUB', 0, y, h, 0.12, LINE);
  }
}

/** The West Stand's roof: its front edge bowed, clear sheets over the seats and white ones behind. */
const westY = (p) => { const k = 1 - Math.pow(p.p[0] / 52.5, 2); return { f: 26.6 + 3.7 * k, m: 28.5 + 2 * k, b: 28.2 }; };
function west(out, detail) {
  const L = line([52.6, -37], [-52.6, -37], [0, -1], pick(detail, 2, 6, 10, 16), 'N', true);
  cover(out, L, [[50, (p) => westY(p).b], [28, (p) => westY(p).m, TOP], [4, (p) => westY(p).f, CLEAR]], 0.9, TOP, { under: rgb('8d9290'), edge: BLUE });
  for (const s of [-1, 1]) {
    // Glass ends under the roof; the mast and its tubes.
    const e = westY({ p: [51, 0] });
    fence(out, 'glass', [s * 51.7, -41.4], [s * 51.7, -86.4], [[0, 18.6], [0, e.f - 0.6], [22.5, e.m - 0.8], [45, e.b - 0.8], [45, 17.4], [16, 17.4]], PANE, 0.3);
    if (detail > 1) for (const i of range(detail > 2 ? 12 : 6)) { const z = -43 - i * (detail > 2 ? 3.8 : 7.6); for (const x of [51.9, 51.2]) bar(out, 'steel', [s * x, 17.6, z], [s * x, 26, z], 0.25, BLUE, 3); }
    if (detail > 2) for (const h of [19.8, 22, 24.2]) for (const x of [51.95, 51.15]) bar(out, 'steel', [s * x, h, -41.6], [s * x, h, -86], 0.2, BLUE, 3);
    const top = [s * 54, 44.5, -66], foot = [s * 54, 14, -66], a = [s * 32.6, 28.6, -60], k = [s * 53, 28.4, -86.5], g = [s * 54, 27.6, -66];
    bar(out, 'steel', foot, top, 1.5, BLUE, detail > 1 ? 8 : 3);
    bar(out, 'steel', top, a, 1.1, STEEL, detail > 1 ? 6 : 3);
    if (!detail) continue;
    bar(out, 'steel', top, k, 0.7, STEEL, 3);
    bar(out, 'steel', g, a, 0.8, STEEL, detail > 1 ? 6 : 3);
    bar(out, 'steel', g, k, 0.8, STEEL, detail > 1 ? 6 : 3);
    bar(out, 'steel', g, lerp(top, a, 0.55), 0.6, STEEL, 3);
    bar(out, 'steel', lerp(top, a, 0.55), [s * 45, 28.6, -72], 0.45, STEEL, 3);
  }
  if (!detail) return;
  const X = seg([52, 0, 0], [-52, 0, 0], detail > 2 ? 26 : detail > 1 ? 13 : 6).map(([x]) => x), Y = (x) => westY({ p: [x, 0] });
  for (let i = 0; i + 1 < X.length; i++) bar(out, 'steel', [X[i], Y(X[i]).f - 0.4, -40.8], [X[i + 1], Y(X[i + 1]).f - 0.4, -40.8], 1, BLUE, detail > 1 ? 6 : 3);
  if (detail < 2) return;
  lattice(out, 'steel', X.map((x) => [x, Y(x).f - 0.9, -48]), X.map((x) => [x, Y(x).f - 4.2, -48.4]), 0.5, BLUE, { web: 0.32, n: 3 });
  const n = detail > 2 ? 14 : 7;
  for (const i of range(n)) {
    const x = -48 + (96 * i) / (n - 1), y = Y(x);
    face(out, 'steel', [[x - 0.5, y.f + 0.12, -41.2], [x + 0.5, y.f + 0.12, -41.2], [x + 0.5, y.m + 0.12, -65], [x - 0.5, y.m + 0.12, -65]], [0, 1, 0.1], WHITE);
    bar(out, 'steel', [x, y.f - 1.4, -41.6], [x, y.m - 1.4, -65], 0.5, BLUE, 3);
  }
  for (const x of [-37, 37]) for (const i of range(4)) block(out, 'steel', x - 0.7, -83 + i * 10, x + 0.7, -73.4 + i * 10, 26, lerp([Y(x).b], [Y(x).f], (i + 0.6) / 4)[0] + 1.5, STEEL);
  if (detail > 2) for (const i of range(16)) { const x = -46 + i * 6.13; block(out, 'mark', x - 1, -48.8, x + 1, -47.6, Y(x).f - 5.6, Y(x).f - 4.6, LINE, { bottom: true }); }
}

/** The West Stand's street front, edge by edge along the mapped wall. */
function front(out, detail) {
  const plain = !detail, P = plain ? [[54.2, -86], [54.2, -88.4], [32.9, -94.3], [11.3, -98], [4, -104.2], [-10.4, -99], [-34.3, -94.6], [-51.3, -89], [-51.6, -86]] : [[54.2, -86], [54.2, -88.4], [45, -88.7], [32.9, -94.3], [21.4, -97.2], [11.3, -98], [11.4, -101.7], [7.4, -101.9], [6.2, -103.4], [4, -104.2], [0.3, -104.2], [-3.4, -102.6], [-4.7, -101.1], [-9.9, -101.2], [-10.4, -99], [-16.6, -99.1], [-22.8, -98.1], [-29.9, -96.2], [-34.3, -94.6], [-44, -89.2], [-51.3, -89], [-51.6, -86]],
    kind = plain ? ['b', 'w', 'w', 's', 's', 'w', 'w', 'b'] : ['b', 'b', 'w', 'w', 'w', 't', 't', 's', 's', 's', 's', 's', 't', 't', 'w', 'w', 'w', 'w', 'w', 'b', 'b'];
  const H = { b: 23, w: 22, t: 23.4, s: 23.4 };
  kind.forEach((k, i) => {
    const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), F = facade(a, [b[0] - a[0], b[1] - a[1]]), h = H[k];
    face(out, 'concrete', [[...a, h], [...b, h], [b[0], -85, h], [a[0], -85, h]].map(([x, z, y]) => [x, y, z]), UP, k === 'w' ? CON2 : CON);
    if (k !== 'w') {
      flat(out, 'concrete', F, 0, l, -1.2, h, 0, k === 's' ? STONE : BRICK);
      if (detail && l > 1.8) {
        if (k === 's') flat(out, 'glass', F, 0.25, l - 0.25, 5, 18, 0.1, JADE);
        else if (detail > 1 && l > 3) for (const y of [4.4, 8.4, 12.4, 16.4]) flat(out, 'glass', F, l / 2 - 1.1, l / 2 + 1.1, y, y + 1.7, 0.1, JADE);
        if (detail > 2) flat(out, 'mark', F, 0, l, h - 0.7, h + 0.4, 0.15, rgb('6f8f6e'));
      }
      return;
    }
    flat(out, 'shade', F, 0, l, -1.2, 5, -1.6, detail ? DARK : CON2);
    if (detail) face(out, 'shade', [F.P(0, 5, -1.6), F.P(l, 5, -1.6), F.P(l, 5, 0), F.P(0, 5, 0)], [0, -1, 0], UNDER);
    flat(out, 'clad', F, 0, l, 5, 18.2, 0, PANEL);
    flat(out, 'glass', F, 0, l, 18.2, 22, 0, rgb('46729e'));
    if (detail) flat(out, 'mark', F, 0, l, 21.4, 22, 0.1, BLUE);
    if (!detail) return;
    const m = l > 8 ? 1 : 0;
    if (m || l > 6) flat(out, 'glass', F, l / 2 - (m ? 2.9 : 2), l / 2 + (m ? 2.9 : 2), 6.8, 16.6, 0.12, JADE);
    flat(out, 'mark', F, 0, l, 4.4, 5.2, 0.1, NAVY);
    if (detail > 1) for (const j of range(Math.max(1, Math.round(l / 6)))) bar(out, 'concrete', F.P((l * (j + 0.5)) / Math.round(l / 6 || 1), -1.2, -0.5), F.P((l * (j + 0.5)) / Math.round(l / 6 || 1), 5, -0.5), 0.8, STONE, detail > 2 ? 8 : 4);
    if (detail > 2 && (m || l > 6)) {
      for (const u of [-1, 1]) flat(out, 'steel', F, l / 2 + u - 0.08, l / 2 + u + 0.08, 6.8, 16.6, 0.2, STEEL);
      for (const y of [9.2, 11.7, 14.2]) flat(out, 'steel', F, l / 2 - (m ? 2.9 : 2), l / 2 + (m ? 2.9 : 2), y - 0.08, y + 0.08, 0.21, STEEL);
      for (const y of [8.4, 11.7, 15]) flat(out, 'shade', F, 0, l / 2 - (m ? 2.9 : 2), y - 0.05, y + 0.05, 0.06, rgb('9da2a8')), flat(out, 'shade', F, l / 2 + (m ? 2.9 : 2), l, y - 0.05, y + 0.05, 0.06, rgb('9da2a8'));
    }
  });
  // The wall that carries the roof behind the front, the bowed green canopy and the name over the entrance.
  const R = facade([0, -86.2], [-1, 0]);
  flat(out, 'clad', R, -52, 52, 21.6, 27.6, 0, CREAM);
  if (!detail) return;
  const C = seg([11, 23.4, -99], [-10, 23.4, -99], pick(detail, 2, 4, 6, 10)).map(([x, y]) => { const k = 1 - Math.pow((x - 0.5) / 10.6, 2); return [x, y + 1.6 * k, -99 - 5.9 * k]; });
  for (let i = 0; i + 1 < C.length; i++) {
    const [a, b] = [C[i], C[i + 1]];
    face(out, 'roof', [a, b, [b[0], b[1], -90], [a[0], a[1], -90]], UP, rgb('6f8f6e'));
    face(out, 'mark', [a, b, [b[0], 23.2, b[2]], [a[0], 23.2, a[2]]], [0, 0, -1], NAVY);
    face(out, 'shade', [[a[0], a[1], -90], [b[0], b[1], -90], [b[0], 23.2, -90], [a[0], 23.2, -90]], [0, 0, 1], CON2);
  }
  if (detail > 2) write(out, 'mark', (u, v) => { const x = 0.5 - u; return [x, 23.5 + v + 0.7 * (1 - Math.pow(u / 9, 2)), -99.2 - 5.9 * (1 - Math.pow(u / 10.6, 2))]; }, 'CHELSEA FOOTBALL CLUB', 0.8, LINE, [0, 0, -1], { narrow: 0.7 });
  if (detail > 1) {
    stud(out, 'steel', facade([2, -104.2], [-1, 0]), -5, 5, 3.4, 3.8, 0, 2.4, STEEL, { bottom: true });
    bar(out, 'steel', [0.5, 25, -98], [0.5, 34, -98], 0.2, LINE, 3);
  }
}

function east(out, detail) {
  // Roof: a visor over the front rows, gray sheets, and the greened clear strip along the back.
  const S = [[37.4, 26.4], [44, 28.7], [62, 29], [76, 28.6]], X = 51.6;
  const C = [rgb('c9cbc7'), rgb('c4c5c0'), GREEN];
  const L = line([-X, 37], [X, 37], [0, 1], 1, 'S', true);
  cover(out, L, [[39, 28.6], [25, 29, C[2]], [7, 28.7, C[1]], [0.4, 26.4, C[0]]], 0.9, TOP, { under: rgb('6d6a66'), edge: WHITE });
  const N = [[76.2, 29.5], [67, 32.1], [56, 32.3], [44.5, 32.2], [37.2, 26.6]], bays = detail > 1 ? 8 : 4, x = (i) => -51.4 + (102.8 * i) / bays, w = detail > 1 ? 0.5 : 0.9;
  if (detail) for (const i of range(bays + 1)) {
    for (let j = 0; j < 4; j++) bar(out, 'steel', [x(i), N[j][1], N[j][0]], [x(i), N[j + 1][1], N[j + 1][0]], w, WHITE, detail > 2 ? 4 : 3);
    if (detail > 1) for (const j of [1, 2, 3]) bar(out, 'steel', [x(i), N[j][1], N[j][0]], [x(i), 28.8, N[j][0]], 0.35, WHITE, 3);
    if (detail > 1) { bar(out, 'steel', [x(i), 28.9, 61.5], [x(i), N[1][1], N[1][0]], 0.35, WHITE, 3); bar(out, 'steel', [x(i), 28.8, 50], [x(i), N[3][1], N[3][0]], 0.35, WHITE, 3); }
  }
  for (const j of detail ? [0, 1, 2, 3] : [2]) bar(out, 'steel', [-51.4, N[j][1], N[j][0]], [51.4, N[j][1], N[j][0]], detail ? w : 2, WHITE, 3);
  if (detail > 1) for (const i of range(bays)) {
    for (const [a, b] of [[1, 0], [1, 2], [2, 3]]) { const f = (i + a) % 2; bar(out, 'steel', [x(i + f), N[a][1], N[a][0]], [x(i + 1 - f), N[b][1], N[b][0]], 0.35, WHITE, 3); }
    if (detail > 2) { bar(out, 'steel', [x(i), N[3][1], N[3][0]], [x(i + 1), N[4][1], N[4][0]], 0.28, WHITE, 3); bar(out, 'steel', [x(i), N[4][1], N[4][0]], [x(i + 1), N[4][1], N[4][0]], 0.28, WHITE, 3); }
  }
  // The deep white truss across the back, the seats' underside behind it.
  const B = facade([-51.5, 76.3], [1, 0]);
  flat(out, 'clad', B, 0, 103, 26, 29.1, -0.6, PANEL);
  face(out, 'shade', [[-51.5, 26, 75.5], [51.5, 26, 75.5], [51.5, 18, 70.5], [-51.5, 18, 70.5]], [0, -1, 1], rgb('55585c'));
  if (detail) {
    const nb = 8, y = [29.3, 20], bx = (i) => (103 * i) / nb;
    for (const h of y) bar(out, 'steel', B.P(0, h, 0), B.P(103, h, 0), 0.9, WHITE, detail > 1 ? 4 : 3);
    for (const i of range(nb + 1)) if (detail > 1 || i % 2 === 0) bar(out, 'steel', B.P(bx(i), y[0], 0), B.P(bx(i), y[1], 0), 0.7, WHITE, detail > 1 ? 4 : 3);
    for (const i of range(nb)) for (const s of detail > 1 ? [0, 1] : [i % 2]) bar(out, 'steel', B.P(bx(i + s), y[0], 0), B.P(bx(i + 0.5), y[1], 0), 0.6, WHITE, detail > 1 ? 4 : 3);
    if (detail > 1) for (const u of [16, 19.6, 44, 58, 80]) block(out, 'clad', -51.5 + u, 76.8, -48.3 + u, 79.4, 23.4, 26.8, WHITE, { bottom: true });
  }
  // Concrete decks below, the glazed lounge, blue ground floor and stairs.
  const D = facade([-51.5, 72.4], [1, 0]);
  flat(out, 'concrete', D, 0, 103, -1.2, 18, 0, CON2);
  face(out, 'concrete', [D.P(0, 18, 0), D.P(103, 18, 0), D.P(103, 18, -3), D.P(0, 18, -3)], UP, CON2);
  const box = (a, b, y, Y, d, slot, c, o) => stud(out, slot, D, a, b, y, Y, 0, d, c, { bottom: true, ...o });
  box(33.5, 63.5, 12, 15.6, 6, 'glass', rgb('a8a47e'), { top: false });
  quad4(out, 'roof', D.P(33.5, 15.6, 6), D.P(63.5, 15.6, 6), D.P(63.5, 18.4, 0), D.P(33.5, 18.4, 0), rgb('5f90bd'));
  if (detail) for (const [u, s] of [[33.5, -1], [63.5, 1]]) face(out, 'glass', [D.P(u, 15.6, 0), D.P(u, 15.6, 6), D.P(u, 18.4, 0)], [s, 0, 0], PANE);
  if (detail) {
    for (const [a, b, h] of [[5, 21, 6.6], [27, 35, 8.4], [38, 48, 7], [52, 60, 7], [68, 80, 7.4], [86, 95, 8]]) box(a, b, -1.2, h, 4.4, 'mark', NAVY, { bottom: false });
    for (const [a, b, y] of [[0, 33, 10.6], [66, 103, 10.6], [0, 33, 15.6], [66, 95, 15.6]]) box(a, b, y, y + 1.1, 3.4, 'concrete', CON);
    for (const [a, b, d] of [[20, 27, 2.6], [30, 33.4, 3], [64, 67, 3], [83, 86, 2.6]]) box(a, b, -1.2, 18, d, 'concrete', CON, { bottom: false });
  }
  if (detail > 1) {
    for (const [a, b, y0, y1] of [[8, 20, 4.6, 10.4], [21, 33, 15.4, 9.8], [66, 76, 6.6, 11.4], [77, 88, 14.8, 10.6]]) {
      const n = facade([0, 0], [1, 0]).normal, P = (u, y, d) => D.P(u, y, d);
      face(out, 'concrete', [P(a, y0, 5.6), P(b, y1, 5.6), P(b, y1 + 1.7, 5.6), P(a, y0 + 1.7, 5.6)], [n[0], 0, n[1]], CON);
      face(out, 'mark', [P(a, y0 + 0.6, 5.6), P(b, y1 + 0.6, 5.6), P(b, y1 + 0.6, 3.4), P(a, y0 + 0.6, 3.4)], UP, AISLE);
      face(out, 'concrete', [P(a, y0, 5.6), P(b, y1, 5.6), P(b, y1, 3.4), P(a, y0, 3.4)], [0, -1, 0], CON2);
    }
    for (const i of range(detail > 2 ? 24 : 12)) { const u = 33.5 + (30 * (i + 0.5)) / (detail > 2 ? 24 : 12); flat(out, 'steel', D, u - 0.1, u + 0.1, 12, 15.6, 6.1, WHITE); }
    if (detail > 2) for (const i of range(10)) flat(out, 'shade', D, 1 + i * 10.2, 3.4 + i * 10.2, 0, 2.6, 4.5, i % 2 ? DARK : BLUE);
    bar(out, 'steel', D.P(89, 17, 4.4), D.P(89, 11, 4.4), 1.1, STEEL, 6);
    bar(out, 'steel', D.P(89, 11, 4.4), D.P(91.4, 8, 4.4), 1.1, STEEL, 6);
    bar(out, 'steel', D.P(91.4, 8, 4.4), D.P(91.4, 0, 4.4), 1.1, STEEL, 6);
  }
  if (detail) block(out, 'clad', 46.5, 70, 54.6, 77.2, -1.2, 22, WHITE);
  // Cream ends over the neighbors' roofs.
  for (const s of [-1, 1]) {
    const F = s < 0 ? facade([-52, 0], [0, 1]) : facade([52, 0], [0, -1]), U = (z) => (s < 0 ? z : -z), dir = [s, 0, 0];
    face(out, 'clad', [[43, 17], [76, 17], [76, 28.8], [62, 28.6], [44, 28.2]].map(([z, y]) => F.P(U(z), y, 0)), dir, CREAM);
    if (detail) face(out, 'shade', [[43, 17], [76, 17], [76, 28.2], [44, 27.8]].map(([z, y]) => F.P(U(z), y, -0.5)), [-s, 0, 0], UNDER);
    if (detail > 2) for (const z of [47, 53, 59, 65, 71]) { bar(out, 'steel', F.P(U(z), 17.4, 0.5), F.P(U(z), 27.4, 0.5), 0.16, BLUE, 3); }
  }
  // The gray wall with the club's name over the way in, and the two striped flues beside it.
  const G = facade([-53.6, 60], [0, 1]);
  stud(out, 'clad', G, 0, 17, 7, 18.4, -1.6, 0.4, GREY, { bottom: true });
  stud(out, 'clad', G, 13, 17, -1.2, 7, -1.6, 0.2, GREY);
  flat(out, 'shade', G, 0, 13, -1.2, 7, -1.4, detail ? DARK : GREY);
  if (detail > 1) {
    flat(out, 'mark', G, 1, 12, 4.4, 6.6, -1, BLUE);
    if (detail > 2) sign(out, 'mark', G, 'EAST STAND', 6.4, 5, 1, -0.9, LINE);
    for (const [t, u, y] of [['CHELSEA', 6.2, 14.6], ['FOOTBALL', 8, 12], ['CLUB', 12.4, 9.4]]) sign(out, 'mark', G, t, u, y, 1.7, 0.5, LINE, { weight: 0.22 });
  }
  for (const z of detail ? [58.4, 60.6] : [59.5]) {
    const m = pick(detail, 1, 3, 7, 7), h = 31.6;
    for (const i of range(m)) bar(out, 'mark', [-55.6, -1.2 + ((h + 1.2) * i) / m, z], [-55.6, -1.2 + ((h + 1.2) * (i + 1)) / m, z], 1.7, m > 1 && i % 2 === 0 ? BLUE : WHITE, pick(detail, 3, 4, 6, 10));
    if (detail) bar(out, 'mark', [-55.6, h, z], [-55.6, h + 1, z], 1.8, DARK, pick(detail, 3, 4, 6, 10));
  }
}

/** The low roofs at both ends, hung from a ring of tubes on blue masts. */
function ends(out, detail) {
  const n = pick(detail, 2, 3, 4, 7);
  for (const s of [1, -1]) {
    const L = endPath(s, n), reach = s > 0 ? reachN : reachS, back = s > 0 ? 20.2 : 18;
    cover(out, L, [[reach, back], [4, 20.4, BROWN]], 1, BROWN, { edge: BLUE, ends: false, under: rgb('7d8079') });
    // Outside: white and blue bands behind the goal at the north, plain gray panels at the south.
    const d = (o) => (p) => reach(p) + o;
    if (s > 0) {
      shell(out, 'concrete', L, [[d(-0.8), -1.2], [d(-0.8), 7]], WHITE);
      shell(out, 'clad', L, [[d(-0.8), 10], [d(-0.8), 19.4]], BLUE);
      shell(out, 'clad', L, [[d(-0.8), 7], [d(0.2), 7], [d(0.6), 10], [d(-0.8), 10]], PANEL);
      if (detail > 1) for (const p of along(L, 27, detail > 2 ? 6 : 12)) {
        const w = side(p), r = reach(p), P = (e, y, k) => [p.p[0] + p.u[0] * (r + k) + w[0] * e, y, p.p[1] + p.u[1] * (r + k) + w[1] * e];
        face(out, 'mark', [P(-1.2, 0, -0.68), P(1.2, 0, -0.68), P(1.2, 3, -0.68), P(-1.2, 3, -0.68)], [p.u[0], 0, p.u[1]], NAVY);
        if (detail > 2) bar(out, 'steel', P(3, 0, -0.5), P(3, 19, -0.5), 0.35, BLUE, 3);
      }
      const T = [79.4, 58.6];
      if (detail) bar(out, 'glass', [T[0], -1.2, T[1]], [T[0], 15, T[1]], 5, PANE, detail > 1 ? 12 : 6);
      if (detail) face(out, 'concrete', range(detail > 1 ? 12 : 6).map((i) => { const m = detail > 1 ? 12 : 6, t = (i / m) * Math.PI * 2; return [T[0] + Math.sin(t) * 2.7, 15, T[1] + Math.cos(t) * 2.7]; }), UP, CON2);
    } else {
      shell(out, 'clad', L, [[d(-0.7), -1.2], [d(-0.7), 17.2]], SKY);
      if (detail > 1) for (const p of L) bar(out, 'steel', on(p, reach(p) - 0.6, -1.2), on(p, reach(p) - 0.6, 17), 0.5, PANEL, 4);
    }
    // White strips and seams on the brown sheets, and the lighting gantry along the front edge.
    if (detail > 1) {
      if (s < 0) for (const i of range(9)) { const z = -32 + i * 8; face(out, 'mark', [[-59.6, 20.36, z], [-59.6, 20.36, z + 1.5], [-75.6, 18.16, z + 1.5], [-75.6, 18.16, z]], UP, WHITE); }
      const Q = along(L, 6, detail > 2 ? 3 : 7);
      for (let i = 0; i + 1 < Q.length; i++) { bar(out, 'steel', on(Q[i], 4.6, 21.6), on(Q[i + 1], 4.6, 21.6), 0.22, STEEL, 3); if (detail > 2) bar(out, 'steel', on(Q[i], 4.6, 20.3), on(Q[i], 4.6, 21.6), 0.16, STEEL, 3); }
      for (const p of L) if (p.t !== undefined) bar(out, 'mark', on(p, 4.4, 20.52), on(p, reach(p) - 0.2, back + 0.14), 0.4, BLUE, 3);
      if (detail > 2) for (const p of along(L, 3, 11)) { const [a, b] = [on(p, 3.2, 19.4), on(p, 3.2, 20.2)], w = side(p); face(out, 'mark', [[a[0] - w[0] * 1.2, a[1], a[2] - w[1] * 1.2], [a[0] + w[0] * 1.2, a[1], a[2] + w[1] * 1.2], [b[0] + w[0] * 1.2, b[1], b[2] + w[1] * 1.2], [b[0] - w[0] * 1.2, b[1], b[2] - w[1] * 1.2]], [-p.u[0], 0, -p.u[1]], LINE); }
    }
    // Masts, and the tube that runs over them and dips in over the middle of the roof.
    const X = s > 0 ? 81.4 : -75, zm = 41, m = (z) => [X, s > 0 ? 31.2 : 29, z], e = (z) => [s * 55, 27, z * (s > 0 ? 69 : 57.6)];
    const node = (q, t) => { const a = t * RAD, r = s > 0 ? 25 : 18; return [s * (55 + Math.cos(a) * r), 26, q * (37 + Math.sin(a) * r)]; };
    for (const q of [-1, 1]) {
      const M = m(q * zm), E = e(q), [A, B] = [node(q, 34), node(q, 64)], w = detail > 1 ? 6 : 3;
      bar(out, 'steel', [M[0], back - 1, M[2]], M, 1.1, BLUE, w);
      if (detail) bar(out, 'steel', [E[0], back - 1, E[2]], E, 0.9, BLUE, w);
      for (const [a, b] of detail ? [[M, A], [A, B], [B, E]] : [[M, E]]) bar(out, 'steel', a, b, detail ? 0.7 : 1.1, TUBE, w);
      if (!detail) continue;
      for (const c of [A, B]) for (const [dx, dz] of detail > 1 ? [[-5, 1], [4, 3], [1, -5]] : [[3, 0]]) bar(out, 'steel', c, [c[0] + s * dx, 19, c[2] + q * dz], 0.4, STEEL, 3);
      for (const [dx, dz] of [[-6, 10], [-1, 9], [-1, -9], [-9, -6]]) if (detail > 1 || dz > 8) bar(out, 'steel', M, [M[0] + s * dx, back + 0.4, M[2] + q * dz], 0.5, TUBE, detail > 1 ? 4 : 3);
    }
    const k = pick(detail, 3, 8, 14, 20), G = range(k + 1).map((i) => { const f = (i / k) * 2 - 1, c = 1 - f * f; return [X - s * 13.4 * c, m(0)[1] - (s > 0 ? 8.7 : 7.4) * Math.pow(c, 0.8), f * zm]; });
    for (const i of range(k)) bar(out, 'steel', G[i], G[i + 1], detail ? 0.8 : 1.1, TUBE, detail > 1 ? 6 : 3);
    if (detail > 1) for (const i of range(k - 1)) { const g = G[i + 1]; if (i % 2 === 0 && g[1] < 28) for (const o of [-1.4, 1.4]) bar(out, 'steel', g, [g[0] + s * 1.6, 19.6, g[2] + o], 0.24, STEEL, 3); }
    // The screen over the corner next to the taller stand.
    if (!detail) continue;
    const c = [s * 58.4, s * -38.5], F = facade(c, s > 0 ? [0.8, 0.6] : [-0.8, -0.6]);
    slabOn(out, 'steel', F, [[-5, 21.6], [5, 21.6], [5, 27.4], [-5, 27.4]], -0.8, 0, NAVY);
    flat(out, 'glass', F, -4.5, 4.5, 22.1, 26.9, 0.1, rgb('39434d'));
  }
  // The shops and halls round the southwest corner, below the roofs.
  const K = !detail ? [[-52, -86.7], [-76, -72], [-92.7, -42], [-103.7, -37.2], [-103.9, -23.4], [-76, -23]].reverse() : [[-52, -86.7], [-59.8, -87.4], [-84.2, -63.5], [-81.6, -60.8], [-86.5, -56], [-92.6, -42.3], [-92.7, -37.1], [-103.7, -37.2], [-103.9, -23.4], [-76, -23]].reverse();
  K.slice(0, -1).forEach((a, i) => {
    const b = K[i + 1], F = facade(b, [a[0] - b[0], a[1] - b[1]]), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    flat(out, 'concrete', F, 0, l, -1.2, 13.6, 0, BRICK);
    if (detail && l > 6) { flat(out, 'mark', F, 0.6, l - 0.6, 4, 5, 0.1, NAVY); flat(out, 'glass', F, 1, l - 1, 0.3, 3.8, 0.1, GLASS); if (detail > 1) for (const j of range(Math.floor(l / 4.5))) flat(out, 'glass', F, 1.6 + j * 4.5, 3.4 + j * 4.5, 7.4, 10.6, 0.1, JADE); }
  });
  for (const q of !detail ? [[[-52, -86.7], [-76, -72], [-92.7, -42], [-76, -40], [-52, -57]], [[-103.7, -37.2], [-103.9, -23.4], [-76, -23], [-76, -37.2]]] : [[[-52, -86.7], [-59.8, -87.4], [-84.2, -63.5], [-60, -52], [-52, -57]], [[-84.2, -63.5], [-81.6, -60.8], [-70, -45], [-60, -52]], [[-81.6, -60.8], [-86.5, -56], [-70, -45]], [[-86.5, -56], [-92.6, -42.3], [-92.7, -37.1], [-72, -37.1], [-70, -45]], [[-103.7, -37.2], [-103.9, -23.4], [-76, -23], [-76, -37.2]]]) face(out, 'concrete', q.map(([x, z]) => [x, 13.6, z]), UP, CON2);
  // The way in to the Shed End.
  if (!detail) return;
  block(out, 'concrete', -73.6, 56, -57.4, 64.4, -1.2, 7.6, CON2, { topColor: CON });
  if (detail) {
    const F = facade([-73.6, 64.4], [1, 0]);
    flat(out, 'mark', F, 1.6, 10, 2.8, 5, 0.12, BLUE);
    flat(out, 'shade', F, 1.6, 10, -0.2, 2.8, 0.12, DARK);
    flat(out, 'clad', F, 10.8, 15.6, 1, 7, 0.12, GREY);
    if (detail > 2) sign(out, 'mark', F, 'THE SHED END', 5.8, 3.5, 0.8, 0.2, LINE);
  }
}

function build(out, detail) {
  pitch(out, detail, { hx: 51.5, hz: 34, ex: 55.6, ez: 37.4, stripes: 16 });
  stands(out, detail);
  west(out, detail);
  front(out, detail);
  east(out, detail);
  ends(out, detail);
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
