/**
 * Emirates Stadium, London: Arsenal's ground of 2006, a four-tier bowl under an oval roof that dips toward the pitch.
 *
 * Frame (footprint.json): origin at the middle of the pitch, +X runs along it to the north (the North Bank), -X to the Clock End, +Z is east,
 * -Z west. Y = 0 is the podium outside. The real pitch lies about 3.5 m under the podium; here it stands on it, and the lowest tier is that much flatter.
 * Plan: the mapped outline, an oval of 245 by 198 m. Heights: read off an open aerial photograph whose camera was solved from the pitch's lines.
 * Everything is lofted on one closed path round the pitch: `d` is the way out from the corner points, `E` where a ray meets the oval.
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
/** Glass with its mullions on a path at depth d. */
function curtain(out, L, d, y, Y, { glass, frame, v = 0, h = 0, w = 0.14, glassSlot = 'glass', frameSlot = 'steel' }) {
  shell(out, glassSlot, L, [[d, y], [d, Y]], glass);
  for (const p of v ? along(L, d, v) : []) {
    const s = side(p), [a, b] = [at(p, d + 0.1), w / 2];
    face(out, frameSlot, [[a[0] - s[0] * b, y, a[1] - s[1] * b], [a[0] + s[0] * b, y, a[1] + s[1] * b], [a[0] + s[0] * b, Y, a[1] + s[1] * b], [a[0] - s[0] * b, Y, a[1] - s[1] * b]], [p.u[0], 0, p.u[1]], frame);
  }
  for (const i of range(Math.max(0, h - 1))) {
    const e = y + ((Y - y) * (i + 1)) / h;
    shell(out, frameSlot, L, [[d + 0.12, e - w / 2], [d + 0.12, e + w / 2]], frame);
  }
}
/** The closed path round a rectangle of half sides a, b: `m` steps a side, `n` a corner, counterclockwise from above, its corners turning on their points. */
const oblong = (a, b, n, m = 1) => [
  ...line([-a, -b], [-a, b], [-1, 0], m, 'W'), ...arc([-a, b], -90, 0, n, 'SW'), ...line([-a, b], [a, b], [0, 1], m, 'S'), ...arc([a, b], 0, 90, n, 'SE'),
  ...line([a, b], [a, -b], [1, 0], m, 'E'), ...arc([a, -b], 90, 180, n, 'NE'), ...line([a, -b], [-a, -b], [0, -1], m, 'N'), ...arc([-a, -b], 180, 270, n, 'NW'), { p: [-a, -b], u: [-1, 0], k: 'W' },
];
/** How far out along its way a path point meets an ellipse of half axes A, B. */
const toOval = (p, A, B, cx = 0, cz = 0) => {
  const [x, z, u, w] = [(p.p[0] - cx) / A, (p.p[1] - cz) / B, p.u[0] / A, p.u[1] / B], a = u * u + w * w, b = x * u + z * w;
  return (-b + Math.sqrt(b * b - a * (x * x + z * z - 1))) / a;
};
/** An arc of an ellipse from `from` to `to` degrees (from +Z toward +X) with its ways out. */
const oval = (A, B, from, to, n, cx = 0, cz = 0) => range(n + 1).map((i) => {
  const t = (from + ((to - from) * i) / n) * RAD, [s, c] = [Math.sin(t), Math.cos(t)], l = Math.hypot(s / A, c / B);
  return { p: [cx + A * s, cz + B * c], u: [s / A / l, c / B / l], t: t / RAD };
});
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
const CON = rgb('b4b3ae'),
  CON2 = rgb('8f8e8a'),
  DARK = rgb('35383d'),
  UNDER = rgb('8b9093'),
  RED = rgb('b3202a'),
  SEAT = rgb('a5252e'),
  SEAT2 = rgb('992029'),
  TRACK = rgb('8a4a44'),
  WHITE = rgb('eaecec'),
  STEEL = rgb('eceeee'),
  TOP = rgb('a7abad'),
  CLEAR = rgb('8f897b'),
  RIM = rgb('c9ccca'),
  GLASS = rgb('4d6b6b'),
  GLASS2 = rgb('6f8f8d'),
  FRAME = rgb('33403f'),
  BAND = rgb('34383e'),
  MURAL = rgb('cdaaa2'),
  MURAL2 = rgb('ad4a48'),
  TURF = rgb('55893a'),
  TURF2 = rgb('609744'),
  EDGE = rgb('4d7c36'),
  LINE = rgb('f3f3ee'),
  AISLE = rgb('8d8a86'),
  LAMP = rgb('fbf7e6');
const seat = (p, i, f = 0) => (Math.floor(f * 40) % 2 ? SEAT2 : SEAT);

const [AX, BZ] = [122.6, 98.8]; // the roof's rim
const bowl = (detail) => oblong(48.5, 30.5, pick(detail, 1, 2, 4, 6), pick(detail, 1, 2, 5, 8)).map((p) => {
  const E = toOval(p, AX, BZ), x = p.p[0] + p.u[0] * E, z = p.p[1] + p.u[1] * E, t = Math.atan2(x / AX, z / BZ);
  return { ...p, E, c: Math.sin(2 * t) ** 2 }; // c: 0 in the middle of a side, 1 in a corner
});
/** The roof: its inner edge, and its height at a share f of the way out. */
const inner = (p) => 9.5 + 3.5 * p.u[0] ** 2;
const lip = (p) => 23.4 - 1.2 * p.u[0] ** 2 + 2.2 * p.c;
const roofAt = (p, f) => lip(p) + (33 - lip(p)) * f;
const roofD = (p, f) => inner(p) + (p.E - inner(p)) * f;
/** The upper tier runs far up the four sides and only a few rows into the corners. */
const depth = (p) => 24.4 - 15.6 * Math.pow(p.c, 0.8);

function stands(out, detail) {
  const L = bowl(detail), o = { seat, aisle: 9.6, wall: CON };
  shell(out, 'turf', L, [[9.6, 0.3], [6, 0.3]], TRACK, false);
  tier(out, L, detail, [10.5, 1], [26, 4.6], { ...o, rows: 20, vom: 28, wall: RED });
  tier(out, L, detail, [24.5, 6.2], [31.6, 9], { ...o, rows: 9, parapet: 1, soffit: 4, wall: WHITE });
  tier(out, L, detail, [29.5, 12.6], [37.7, 17.5], { ...o, rows: 10, parapet: 1.2, soffit: 3, wall: RED, vom: 0 });
  if (detail) {
    shell(out, 'shade', L, [[26, 4.6], [28.5, 4.6], [28.5, 6]], DARK, true);
    shell(out, 'glass', L, [[31.6, 9], [31.6, 11.6]], rgb('4a4246'), true);
    if (detail > 1) shell(out, 'mark', L, [[30.4, 9.4], [30.4, 10.4], [31.6, 10.4]], RED, true);
  }
  const n = pick(detail, 1, 1, 7, 22),
    d = (i) => (p) => 37.7 + (depth(p) - 8.2) * (i / n), y = (i) => (p) => 17.5 + (depth(p) - 8.2) * 0.6 * (i / n);
  const rows = [[d(0), y(0)]];
  for (const i of range(n)) rows.push(...(detail > 1 ? [[d(i), y(i + 1), dim(seat(0, 0, i / n), 0.72)]] : []), [d(i + 1), y(i + 1), seat(0, 0, i / n)]);
  shell(out, 'seats', L, rows, SEAT, true);
  // Aisles of the tall part.
  if (detail > 1) L.slice(0, -1).forEach((p, i) => { if (depth(p) < 11 || (detail < 3 && i % 2)) return; const w = side(p), q = (e, k) => { const a = on(p, val(d(k), p), val(y(k), p) + 0.14); return [a[0] + w[0] * e, a[1], a[2] + w[1] * e]; }; face(out, 'mark', [q(-0.6, 0), q(0.6, 0), q(0.6, n - 0.5), q(-0.6, n - 0.5)], UP, AISLE); });
  // Behind the seats: a wall of glass up to the roof, open to the sky in the corners.
  const back = (p) => 29.5 + depth(p) + 0.4, top = (p) => 12.6 + depth(p) * 0.6,
    cap = (p) => Math.min(top(p) + 2.4 + 6 * (1 - p.c), roofAt(p, (back(p) - inner(p)) / (p.E - inner(p))) - 1.2);
  shell(out, 'glass', L, [[back, 14.4], [back, cap]], GLASS2);
  if (detail) shell(out, 'shade', L, [[back, top], [back, cap]].map(([a, b]) => [(p) => a(p) - 0.3, b]), GLASS, true);
  if (detail > 1) for (const p of along(L, 44, detail > 2 ? 3.4 : 8)) { const e = toOval(p, AX, BZ), x = p.p[0] + p.u[0] * e, z = p.p[1] + p.u[1] * e, q = { ...p, E: e, c: Math.sin(2 * Math.atan2(x / AX, z / BZ)) ** 2 }; bar(out, 'steel', on(q, back(q) + 0.15, 14.6), on(q, back(q) + 0.15, cap(q)), 0.2, FRAME, 3); }
  return { back };
}

/** Round the outside: eight concrete cores with their murals, glass galleries on columns between them. */
const CORES = [31.5, 62.7, 117.3, 148.5, 211.5, 242.7, 297.3, 328.5];
function outside(out, detail, back) {
  const [A, B] = [117.6, 94.2], half = (t) => (Math.abs(Math.cos(t * RAD)) > 0.6 ? 7.7 : 8.7);
  for (const [i, t] of CORES.entries()) {
    const n = pick(detail, 1, 2, 5, 8), h = half(t), O = oval(A, B, t - h, t + h, n);
    shell(out, 'concrete', O, [[0, -1.2], [0, 4.6], [0, 18, MURAL, 'mark'], [0, 22.2, BAND, 'clad'], [-7, 22.2, CON2]], CON2);
    for (const [p, s] of [[O[0], -1], [O[n], 1]]) gable(out, 'concrete', p, [[0, -1.2], [-9, -1.2], [-9, 22.2], [0, 22.2]], s, CON2);
    if (!detail) continue;
    shell(out, 'concrete', O, [[-7, 22.2], [-7, 14]], CON2);
    if (detail > 1) shell(out, 'mark', O, [[0.08, 4.6], [0.08, 6.4]], MURAL2);
    if (detail > 1) for (const p of along(O, 0, 6)) { const w = side(p), P = (e, y) => { const q = at(p, 0.1); return [q[0] + w[0] * e, y, q[1] + w[1] * e]; }; face(out, 'shade', [P(-1.3, 0), P(1.3, 0), P(1.3, 2.6), P(-1.3, 2.6)], [p.u[0], 0, p.u[1]], DARK); }
    if (detail > 2) {
      const speed = Math.hypot(A * Math.cos(t * RAD), B * Math.sin(t * RAD));
      write(out, 'mark', (u, v) => { const q = oval(A, B, t + u / speed / RAD, t + 1, 1)[0]; return on(q, 0.14, 19 + v); }, 'EMIRATES STADIUM', 1.75, rgb('d9502f'), [O[4].u[0], 0, O[4].u[1]], { gap: 2.7 });
    }
    // The steel tripod that carries the end of a truss.
    const s = Math.abs(Math.cos(t * RAD)) > 0.6, x = s ? Math.sign(Math.sin(t * RAD)) * 64 : 0, z = s ? 0 : Math.sign(Math.cos(t * RAD)) * 45;
    const head = s ? [x, 32.4, Math.sign(Math.cos(t * RAD)) * 81.5] : [Math.sign(Math.sin(t * RAD)) * 106, 32.4, z];
    const m = O[Math.floor(n / 2)], w = side(m);
    for (const [e, d] of detail > 1 ? [[-3.2, -1.2], [3.2, -1.2], [0, -5]] : [[-2.4, -1.5], [2.4, -1.5]]) { const q = on(m, d, 22.2); bar(out, 'steel', [q[0] + w[0] * e, 22.1, q[2] + w[1] * e], head, detail > 1 ? 1 : 1.4, STEEL, detail > 2 ? 6 : 3); }
  }
  // Glass galleries.
  for (let i = 0; i < 8; i++) {
    const a = CORES[i] + half(CORES[i]), b = (CORES[(i + 1) % 8] + 360 - half(CORES[(i + 1) % 8])) % 360, e = b < a ? b + 360 : b;
    const n = pick(detail, 1, 2, 4, 8) * (e - a > 20 ? 2 : 1), O = oval(A, B, a, e, n);
    shell(out, 'shade', O, [[-4, -1.2], [-4, 3.6], [-0.6, 3.6]], DARK);
    if (detail > 1) for (const p of along(O, -1, detail > 2 ? 7 : 14)) bar(out, 'concrete', on(p, -1, -1.2), on(p, -1, 3.7), 0.8, CON, detail > 2 ? 6 : 3);
    if (detail > 1) curtain(out, O, -0.6, 3.6, 16, { glass: GLASS, frame: FRAME, v: detail > 2 ? 3.4 : 0, h: detail > 2 ? 7 : 3, w: 0.16 });
    else shell(out, 'glass', O, [[-0.6, 3.6], [-0.6, 16]], GLASS);
    if (detail > 1) for (const y of detail > 2 ? [5.4, 9, 12.6, 15.8] : [9, 15.8]) shell(out, 'steel', O, [[0.1, y], [0.5, y + 0.1], [0.1, y + 0.2]], GLASS2);
    if (!detail) shell(out, 'concrete', O, [[-0.6, 16], [-12, 16]], CON2);
  }
  if (detail) { const L = bowl(detail); shell(out, 'concrete', L, [[(p) => toOval(p, A, B) - 0.6, 16], [back, 16]], CON2); }
}

function roof(out, detail) {
  const L = bowl(detail), at3 = (p, f, h = 0) => on(p, roofD(p, f), roofAt(p, f) + h);
  const R = (f) => [(p) => roofD(p, f), (p) => roofAt(p, f)], U = (f, h) => [(p) => roofD(p, f), (p) => roofAt(p, f) - h];
  shell(out, 'roof', L, detail > 1 ? [[...R(1), RIM], [...R(0.975), RIM], [...R(0.34), TOP], [...R(0.05), CLEAR], [...R(0), WHITE]] : [R(1), [...R(0.34), TOP], [...R(0), CLEAR]], TOP);
  shell(out, 'clad', L, [[(p) => roofD(p, 0), (p) => lip(p)], [(p) => roofD(p, 0), (p) => lip(p) - 1.6]], WHITE, false);
  shell(out, 'shade', L, [U(0, 1.6), U(0.92, 1.4), [...U(1, 0.5), RIM]], UNDER);
  shell(out, 'clad', L, [U(1, 0.5), R(1)], RIM);
  // The two long trusses, 200 m from rim to rim, and the two across them: one tube on top, two below.
  const sect = [[46, 'x', 108.6, 39.4], [64, 'z', 84, 35.6]];
  for (const s of [-1, 1]) for (const [c, axis, l, h] of sect) {
    const P = (v, y, off) => (axis === 'x' ? [v, y, s * (c + off)] : [s * (c + off), y, v]), flatTop = axis === 'x' ? 52 : 44;
    const top = (v) => 33.8 + (h - 33.8) * Math.min(1, (l - Math.abs(v)) / (l - flatTop)),
      low = (v) => 26.6 + 6 * Math.max(0, (Math.abs(v) - flatTop) / (l - flatTop));
    const n = pick(detail, 1, 6, 12, 16), T = range(n + 1).map((i) => P(-l + (2 * l * i) / n, top(-l + (2 * l * i) / n), 0));
    if (!detail) { bar(out, 'steel', P(-l, 33.4, 0), P(-flatTop, h, 0), 1.8, STEEL, 3); bar(out, 'steel', P(-flatTop, h, 0), P(flatTop, h, 0), 1.8, STEEL, 3); bar(out, 'steel', P(flatTop, h, 0), P(l, 33.4, 0), 1.8, STEEL, 3); continue; }
    for (const i of range(n)) bar(out, 'steel', T[i], T[i + 1], detail > 1 ? 1.15 : 1.5, STEEL, detail > 2 ? 6 : 3);
    for (const off of detail > 1 ? [-3, 3] : [0]) {
      const B = range(n + 1).map((i) => { const v = -l + (2 * l * i) / n; return P(v, low(v) + (off > 0 ? 1 : 0), off * Math.min(1, ((l - Math.abs(v)) / 30) + 0.1)); });
      for (const i of range(n)) { bar(out, 'steel', B[i], B[i + 1], 0.7, STEEL, detail > 2 ? 4 : 3); const j = i + 0.5, v = -l + (2 * l * j) / n, m = P(v, low(v) + (off > 0 ? 1 : 0), off * Math.min(1, ((l - Math.abs(v)) / 30) + 0.1)); bar(out, 'steel', T[i], m, 0.42, STEEL, 3); bar(out, 'steel', m, T[i + 1], 0.42, STEEL, 3); }
    }
  }
  if (detail < 2) return;
  // Radial girders from the trusses to the rim, and the rim's own lattice.
  const rib = (p, a, b) => {
    const E = toOval(p, AX, BZ), x = p.p[0] + p.u[0] * E, z = p.p[1] + p.u[1] * E, q = { ...p, E, c: Math.sin(2 * Math.atan2(x / AX, z / BZ)) ** 2 }, n = detail > 2 ? 8 : 3;
    const f = (i) => a + ((b - a) * i) / n, bow = (i) => 1.2 + 2 * Math.sin((Math.PI * i) / n);
    const A = range(n + 1).map((i) => at3(q, f(i), bow(i) + 0.3)), B = range(n + 1).map((i) => at3(q, f(i), 0.35));
    lattice(out, 'steel', A, B, 0.36, STEEL, { web: 0.24, n: 3, posts: detail > 2 });
  };
  for (const s of [-1, 1]) {
    for (const i of range(7)) rib({ p: [s * 48.5, -36 + i * 12], u: [s, 0] }, 0.1, 0.96);
    for (const i of range(9)) rib({ p: [-54 + i * 13.5, s * 30.5], u: [0, s] }, 0.12, 0.96);
  }
  const m = detail > 2 ? 72 : 36, O = oval(AX - 3, BZ - 3, 0, 360, m), I = oval(AX - 7, BZ - 7, 0, 360, m);
  lattice(out, 'steel', O.map((p) => on(p, 0, 34.6)), I.map((p) => on(p, 0, 33)), 0.42, STEEL, { web: 0.28, n: 3, posts: detail > 2 });
  // Floodlights under the lip, the clock over its end, the two screens.
  if (detail > 2) for (const p of along(L, 12, 4.4)) { const q = { ...p, c: 0.4 }, a = on(p, inner(p) + 0.7, lip(q) - 2.1); block(out, 'mark', a[0] - 0.35, a[2] - 0.35, a[0] + 0.35, a[2] + 0.35, a[1], a[1] + 0.6, LAMP, { bottom: true }); }
  for (const [c, d] of [[[-61.2, 0], 1]]) {
    const Q = (r, t, x) => [c[0] + x, 24.6 + Math.cos(t * RAD) * r, c[1] + Math.sin(t * RAD) * r];
    face(out, 'mark', range(20).map((i) => Q(2.1, i * 18, 0.5)), [d, 0, 0], WHITE);
    if (detail > 2) { for (const i of range(12)) face(out, 'mark', [Q(1.6, i * 30 - 3, 0.58), Q(1.6, i * 30 + 3, 0.58), Q(1.95, i * 30 + 3, 0.58), Q(1.95, i * 30 - 3, 0.58)], [d, 0, 0], DARK); for (const [t, r] of [[215, 1.2], [60, 1.7]]) face(out, 'mark', [Q(0.2, t - 90, 0.62), Q(r, t, 0.62), Q(0.2, t + 90, 0.62)], [d, 0, 0], DARK); }
    face(out, 'mark', range(20).map((i) => Q(2.1, i * 18, 0)), [-d, 0, 0], RIM);
  }
  for (const s of [-1, 1]) {
    const F = facade([s * 53.6, -s * 38.4], [s * 0.6, s * 0.8]), G = facade([s * 53.6, -s * 38.4], [-s * 0.6, -s * 0.8]);
    const f = F.normal[0] * s < 0 ? F : G;
    stud(out, 'shade', f, -5.6, 5.6, 17.6, 23.4, -0.8, 0, DARK, { bottom: true });
    flat(out, 'shade', f, -5.2, 5.2, 17.9, 23.1, 0.08, rgb('1f2226'));
  }
}

function build(out, detail) {
  pitch(out, detail, { hx: 52.5, hz: 34, y: 0.42, stripes: 14, apron: oblong(48.5, 30.5, 4).slice(0, -1).map((p) => at(p, 8)) });
  if (detail > 1) for (const i of [1, 3, 5, 7]) for (const j of range(14)) {
    const [x, z] = [-52.5 + (105 * j) / 14, -34 + (68 * i) / 9];
    face(out, 'turf', [[x, 0.44, z], [x, 0.44, z + 68 / 9], [x + 7.5, 0.44, z + 68 / 9], [x + 7.5, 0.44, z]], UP, dim(j % 2 ? TURF : TURF2, 0.87));
  }
  const { back } = stands(out, detail);
  outside(out, detail, back);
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
