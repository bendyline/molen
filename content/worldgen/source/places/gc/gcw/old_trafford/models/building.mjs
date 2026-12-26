/**
 * Old Trafford, Manchester: the ground of 1910 as it has stood since the two northern quadrants were filled in 2006.
 *
 * Frame (footprint.json): origin at the middle of the pitch, +X runs along it to the East Stand, -X to the Stretford End, -Z is the
 * three-tier Sir Alex Ferguson Stand beside the canal, +Z the low Sir Bobby Charlton Stand beside the railway. Y = 0 is the
 * ground outside. Plan and roof heights: the mapped building parts; tiers, trusses and cladding: photographs.
 * Stands are profiles lofted along paths round the pitch (`shell`, `tier`). Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  quad4,
  rgb,
  tower,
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
  DARK = rgb('35373b'),
  CHAR = rgb('50565e'),
  UNDER = rgb('84878a'),
  RED = rgb('c8232c'),
  REDD = rgb('9e1f27'),
  SEAT = rgb('b8232d'),
  SEAT2 = rgb('ab1f29'),
  BRICK = rgb('8f5341'),
  GREY = rgb('8a939c'),
  LIGHT = rgb('cfd3d6'),
  WHITE = rgb('e9ebeb'),
  STEEL = rgb('eef0f0'),
  PIPE = rgb('b4babd'),
  TOP = rgb('dfe0de'),
  BEIGE = rgb('b5ab99'),
  GLASS = rgb('2f6b63'),
  GLASSD = rgb('3a454e'),
  TURF = rgb('5f9440'),
  TURF2 = rgb('558939'),
  EDGE = rgb('4d7c3a'),
  LINE = rgb('f3f3ee'),
  AISLE = rgb('cfccc4'),
  LAMP = rgb('fbf7e6');
const seat = (p, i, f = 0) => (Math.floor(f * 40) % 2 ? SEAT2 : SEAT);

const [CX, CZ] = [49, 31.5]; // the stands' corners turn round these points; d = 8 is the first row
const W = (n, l) => line([-CX, -CZ], [-CX, CZ], [-1, 0], n, 'W', l),
  S = (n, l) => line([-CX, CZ], [CX, CZ], [0, 1], n, 'S', l),
  E = (n, l) => line([CX, CZ], [CX, -CZ], [1, 0], n, 'E', l),
  N = (n, l) => line([CX, -CZ], [-CX, -CZ], [0, -1], n, 'N', l);
const SW = (n, l) => arc([-CX, CZ], -90, 0, n, 'SW', l),
  SE = (n, l) => arc([CX, CZ], 0, 90, n, 'SE', l),
  NE = (n, l) => arc([CX, -CZ], 90, 180, n, 'NE', l),
  NW = (n, l) => arc([-CX, -CZ], 180, 270, n, 'NW', l);

function stands(out, detail) {
  const c = pick(detail, 1, 3, 5, 8),
    o = { seat, aisle: 9.6, wall: CON },
    slope = (d) => 1.2 + (d - 8) * 0.4154;
  // The lower tier runs all the way round; the southern side is one long rake.
  tier(out, [...E(1), ...NE(c), ...N(1), ...NW(c), ...W(1, true)], detail, [8, 1.2], [34, slope(34)], { ...o, rows: 28, vom: 19.2 });
  tier(out, [...SW(c), ...S(1), ...SE(c, true)], detail, [8, 1.2], [43, slope(43)], { ...o, rows: 38, vom: 19.2 });
  if (detail) shell(out, 'shade', [...E(1), ...NE(c), ...N(1), ...NW(c), ...W(1, true)], [[34, slope(34)], [36, slope(34)], [36, 17]], DARK, true);
  shell(out, 'shade', [...SW(c), ...S(1), ...SE(c, true)], [[43, slope(43)], [48, slope(43)], [48, 17.4]], DARK, true);
  // Upper tier of the ends and corners; middle and upper tiers of the north side.
  const ends = { ...o, rows: 29, parapet: 1.8, soffit: 5, wall: RED, vom: 19.2 };
  const long = (s) => line([s * CX, s > 0 ? 41.4 : -CZ], [s * CX, s > 0 ? -CZ : 41.7], [s, 0], 1, s > 0 ? 'E' : 'W', true);
  tier(out, [...long(1).slice(0, 1), ...NE(c, true)], detail, [31, 16.6], [56, 29.6], ends);
  tier(out, [...NW(c, true), long(-1)[1]], detail, [31, 16.6], [56, 29.6], ends);
  for (const p of [NE(1)[0], NW(1, true)[1]]) if (detail > 1) shell(out, 'concrete', [{ ...p, u: p.u }, { ...p, p: [p.p[0], p.p[1] - 0.6] }], [[31, 18], [56, 31]], CON, true);
  tier(out, N(1, true), detail, [31, 16.6], [44, 23.4], { ...ends, rows: 15, vom: 0 });
  tier(out, N(1, true), detail, [42.5, 26.4], [66, 38.4], { ...ends, rows: 27 });
  if (detail) {
    for (const [p, s] of [[N(1)[0], -1], [N(1, true)[1], 1]]) gable(out, 'shade', p, [[31, 14.8], [70, 14.8], [70, 39.5], [66, 38.4], [42.5, 26.4], [44, 23.4], [31, 17.4]], s, DARK);
    shell(out, 'shade', [...long(1).slice(0, 1), ...NE(c, true)], [[56, 29.6], [58, 29.6], [58, 32]], DARK, true);
    shell(out, 'shade', [...NW(c, true), long(-1)[1]], [[56, 29.6], [58, 29.6], [58, 32]], DARK, true);
  }
}

/** A roof sheet between two edges given as functions of (along, across) with a skin of strips. */
function deck(out, detail, P, u0, u1, strips, th, under) {
  for (const [a, b, color] of strips) {
    face(out, 'roof', [P(u0, a), P(u1, a), P(u1, b), P(u0, b)], UP, color);
  }
  const d = ([x, y, z]) => [x, y - th, z];
  face(out, 'shade', [P(u0, 0), P(u1, 0), P(u1, 1), P(u0, 1)].map(d), [0, -1, 0], under);
}

/** The east (s = 1) and west roofs with their three bowed white trusses. */
function endRoof(out, detail, s) {
  const [z0, z1] = [-45, 41.6],
    y = (f) => 31.4 + 4.2 * f,
    P = (z, f) => [s * (56.6 + 60.4 * f), y(f), z];
  const strips = [];
  if (detail < 2) strips.push([0, 0.56, BEIGE], [0.56, 1, TOP]);
  else for (const i of range(8)) strips.push([i / 8, (i + 1) / 8 - 0.0, i < 5 ? BEIGE : TOP]);
  deck(out, detail, P, z0, z1, strips, 1.1, UNDER);
  // Fascia over the pitch, closed ends.
  face(out, 'clad', [[s * 56.5, 29, z0], [s * 56.5, 29, z1], [s * 56.5, 31.8, z1], [s * 56.5, 31.8, z0]], [-s, 0, 0], WHITE);
  face(out, 'clad', [[s * 56.5, 29, z1], [s * 117, 33, z1], [s * 117, 36, z1], [s * 56.5, 31.8, z1]], [0, 0, 1], WHITE);
  if (detail > 1) {
    for (const i of range(9)) { const f = i / 8; bar(out, 'steel', P(z0, f + (i ? 0 : 0.004)).map((v, k) => (k === 1 ? v + 0.22 : v)), P(z1, f + (i ? 0 : 0.004)).map((v, k) => (k === 1 ? v + 0.22 : v)), i === 5 ? 0.8 : 0.36, i === 5 ? PIPE : GREY); }
    const n = detail > 2 ? 14 : 7;
    for (const i of range(n)) {
      const z = z0 + ((z1 - z0) * (i + 0.5)) / n;
      face(out, 'steel', [P(z - 0.25, 0.01), P(z + 0.25, 0.01), P(z + 0.25, 0.99), P(z - 0.25, 0.99)].map(([a, b, c]) => [a, b + 0.08, c]), UP, WHITE);
      if (detail > 2) block(out, 'mark', s > 0 ? 57 : -58, z - 0.9, s > 0 ? 58 : -57, z + 0.9, 28.8, 29.8, LAMP, { bottom: true });
    }
  }
  const top = [[0, 33.2], [10, 37.4], [22, 41], [36, 43.6], [48, 45], [58, 44.4], [66, 41], [71, 34.6], [69.5, 29.4], [63, 27]],
    low = [[1, 32.1], [8, 32.6], [19, 33.4], [32, 34.4], [44, 35.6], [55, 38.6], [61, 37.4], [65.6, 33.4], [65, 30.4], [62, 27.8]];
  const Q = (list, z) => list.map(([d, h]) => [s * (56.6 + d), h, z]);
  if (!detail) for (const z of [-32, -2, 29]) for (const i of [0, 3, 5]) bar(out, 'steel', Q(top, z)[i], Q(top, z)[[3, 5, 7][i === 0 ? 0 : i === 3 ? 1 : 2]], 1.4, STEEL, 3);
  else for (const z of [-32, -2, 29]) {
    if (detail < 2) { const [a, b] = [Q(top, z), Q(low, z)]; for (const i of [0, 2, 4, 6]) { bar(out, 'steel', a[i], a[i + 2] ?? a[9], 0.9, STEEL, 3); bar(out, 'steel', a[i], b[i + 1], 0.6, STEEL, 3); } continue; }
    const g = detail > 2 ? 4 : 3;
    for (const e of [-1.7, 1.7]) lattice(out, 'steel', Q(top, z + e), Q(low, z), 0.62, STEEL, { b: e > 0, web: 0.36, n: g, posts: detail > 2 });
    for (const i of range(10)) if (detail > 2 || i % 2) { const a = Q(top, z - 1.7)[i], b = Q(top, z + 1.7)[i]; bar(out, 'steel', a, b, 0.36, STEEL, 3); if (detail > 2 && i < 9) bar(out, 'steel', a, Q(top, z + 1.7)[i + 1], 0.28, STEEL, 3); }
  }
  // Ties between the three trusses along the back.
  if (detail > 1) for (const [d, h] of [top[5], top[7]]) bar(out, 'steel', [s * (56.6 + d), h, -33.7], [s * (56.6 + d), h, 30.7], 0.4, STEEL, 3);
}

/** The roof of the Sir Alex Ferguson Stand under its field of cantilevered trusses. */
function northRoof(out, detail) {
  const [x0, x1] = [-60, 57.6],
    y = (f) => 36.4 + 4 * f,
    P = (x, f) => [x, y(f), -41.2 - 61.3 * f];
  deck(out, detail, P, x0, x1, detail < 2 ? [[0, 1, TOP]] : range(8).map((i) => [i / 8, (i + 1) / 8, TOP]), 1.2, UNDER);
  face(out, 'clad', [[x0, 33.6, -41.1], [x1, 33.6, -41.1], [x1, 36.8, -41.1], [x0, 36.8, -41.1]], [0, 0, 1], WHITE);
  for (const [x, s] of [[x0, -1], [x1, 1]]) face(out, 'clad', [[x, 32, -41.2], [x, 31, -102.4], [x, 40.8, -102.4], [x, 36.8, -41.2]], [s, 0, 0], LIGHT);
  if (detail > 1) {
    const n = detail > 2 ? 9 : 5;
    for (const i of range(n)) { const x = -52 + (100 * (i + 0.5)) / n, w = 40 / n; face(out, 'mark', [P(x - w, 0.6), P(x + w, 0.6), P(x + w, 0.645), P(x - w, 0.645)].map(([a, b, c]) => [a, b + 0.12, c]), UP, rgb('6d675d')); }
    if (detail > 2) sign(out, 'mark', facade([0, -41.1], [1, 0]), 'SIR ALEX FERGUSON STAND', -19, 34.3, 1.7, 0.1, RED);
    if (detail > 2) for (const i of range(24)) block(out, 'mark', -55.6 + i * 4.7, -43, -54 + i * 4.7, -42, 33, 33.8, LAMP, { bottom: true });
  }
  const top = [[0, 37.6], [10, 41.4], [20, 43.6], [31, 45], [42, 46], [53, 47], [63.5, 47.6]],
    low = [[0.6, 36.9], [10, 37.5], [20, 38.2], [31, 38.9], [42, 39.6], [53, 40.4], [62, 41]];
  const Q = (list, x) => list.map(([d, h]) => [x, h, -41.2 - d]);
  const xs = pick(detail, [], [-52, -31, -10, 11, 32, 53], range(8).map((i) => -56 + i * 15.6), range(15).map((i) => -56.5 + i * 7.85));
  if (!detail) { const q = [[-56, 46.6, -96], [54, 46.6, -96]]; bar(out, 'steel', ...q, 1.6, PIPE, 3); for (const x of [-56, -20, 17, 54]) bar(out, 'steel', [x, 37, -42], [x, 47.4, -104], 1.3, PIPE, 3); return; }
  for (const x of xs) {
    const [a, b] = [Q(top, x), Q(low, x)];
    if (detail < 2) { bar(out, 'steel', a[0], a[3], 0.8, PIPE, 3); bar(out, 'steel', a[3], a[6], 0.8, PIPE, 3); bar(out, 'steel', a[6], b[4], 0.6, PIPE, 3); continue; }
    lattice(out, 'steel', a, b, 0.42, PIPE, { web: 0.3, n: detail > 2 ? 4 : 3, posts: detail > 2 });
    // The legs over the back wall.
    const leg = [[x, 47.6, -104.7], [x, 41, -110], [x, 28, -109.4], [x, 23.6, -105]];
    for (const i of range(3)) bar(out, 'steel', leg[i], leg[i + 1], 0.42, PIPE, 3);
    if (detail > 2) { bar(out, 'steel', leg[1], [x, 40.4, -102.6], 0.3, PIPE, 3); bar(out, 'steel', leg[2], [x, 31, -105], 0.3, PIPE, 3); }
  }
  if (detail < 2) return;
  for (const i of detail > 2 ? [1, 2, 3, 4, 5, 6] : [2, 4, 6]) {
    const [d, h] = top[i];
    bar(out, 'steel', [xs[0], h, -41.2 - d], [xs[xs.length - 1], h, -41.2 - d], 0.36, PIPE, 3);
    if (detail > 2 && i > 1) for (const j of range(xs.length - 1)) bar(out, 'steel', [xs[j], ...[h, -41.2 - d]], (j + i) % 2 ? [xs[j + 1], top[i - 1][1], -41.2 - top[i - 1][0]] : [xs[j + 1], low[i][1], -41.2 - low[i][0]], 0.26, PIPE, 3);
  }
  for (const y of [28, 41]) bar(out, 'steel', [xs[0], y, y > 30 ? -110 : -109.4], [xs[xs.length - 1], y, y > 30 ? -110 : -109.4], 0.36, PIPE, 3);
}

/** A convex outline on a wall, `d0` to `d1` thick, closed all round but its back. */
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

/** A northern quadrant: green glass over a red band, a pale rim, a ribbed fan of a roof and its stair tower with two fins. */
function quadrant(out, detail, s) {
  const n = pick(detail, 4, 8, 12, 20),
    c = [s * 60.5, -45],
    r = s > 0 ? 56.2 : 58.4,
    A = s > 0 ? arc(c, 90, 180, n, 'NE', true) : arc(c, 180, 270, n, 'NW', true);
  shell(out, 'shade', A, detail ? [[r - 6, -1.2], [r - 6, 4.2], [r, 4.2]] : [[r, -1.2], [r, 4.2]], detail > 1 ? CHAR : DARK);
  shell(out, 'clad', A, [[r, 4.2], [r, 7.6]], REDD);
  if (detail < 2) shell(out, 'glass', A, [[r, 7.6], [r, 18.6]], GLASS);
  else curtain(out, A, r - 0.2, 7.6, 18.6, { glass: GLASS, frame: rgb('24403d'), v: detail > 2 ? 2.2 : 6.6, h: detail > 2 ? 7 : 4 });
  shell(out, 'clad', A, [[r, 18.6], [r + 0.2, 23.4, GREY], [r + 1, 23.4, LIGHT], [r + 1.4, 31.6, LIGHT], [r, 32.4, LIGHT, 'roof'], [r * 0.82, 35.2, TOP, 'roof'], [r * 0.45, 35.8, TOP, 'roof'], [0.4, 32.6, TOP, 'roof']].slice(detail ? 0 : 1).map((v, i) => (i || detail ? v : [r, 18.6])), GREY);
  if (detail) shell(out, 'shade', A, [[0.4, 31.4], [r * 0.82, 33.4], [r - 0.4, 31]], UNDER);
  if (detail > 1) for (const [i, p] of A.entries()) {
    if (detail < 3 && i % 2) continue;
    const q = [[r + 0.6, 32.4], [r * 0.82, 35.5], [r * 0.45, 36.1], [2, 33.2]].map(([d, y]) => on(p, d, y));
    for (const k of range(3)) bar(out, 'steel', q[k], q[k + 1], 0.45, STEEL, 3);
    if (detail > 2) { bar(out, 'steel', on(p, r + 1.5, 24), on(p, r + 1.7, 31.8), 0.3, WHITE, 3); }
  }
  if (detail > 1) for (const f of detail > 2 ? [0.3, 0.45, 0.62, 0.82] : [0.45, 0.82]) shell(out, 'steel', A, [[r * f - 0.2, (f > 0.7 ? 35.2 : 32.6 + (3.2 * f) / 0.45 - (f > 0.45 ? (f - 0.45) * 8.6 : 0)) + 0.5], [r * f + 0.2, (f > 0.7 ? 35.2 : 32.6 + (3.2 * f) / 0.45 - (f > 0.45 ? (f - 0.45) * 8.6 : 0)) + 0.5]], GREY, true);
  if (detail > 1) for (const p of along(A, r - 3, detail > 2 ? 7 : 14)) bar(out, 'concrete', on(p, r - 1.2, -1.2), on(p, r - 1.2, 4.4), 0.9, CON, 4);
  // The stair tower.
  const F = s < 0 ? facade([-95.3, -96], [-19.3, 18.9]) : facade([110.9, -78], [-18.4, -17.6]);
  const w = s < 0 ? 27 : 25.5;
  for (const m of [0, 1]) {
    const o = [[0, -1.2], [9.4, -1.2], [10.9, 24], [8.4, 50.6], [0, 44.6]].map(([u, y]) => (m ? [w - u, y] : [u, y]));
    slabOn(out, 'clad', F, o, -8.4, 0, LIGHT);
    if (detail > 1) flat(out, 'clad', F, m ? w - 9.42 : -0.02, m ? w + 0.02 : 9.42, -1.2, 3, 0.1, CHAR);
    if (detail > 2) for (const y of range(11)) flat(out, 'mark', F, m ? w - 8.3 : 0.1, m ? w - 0.1 : 8.3, 6 + y * 3.5, 6.12 + y * 3.5, 0.06, GREY);
  }
  flat(out, 'glass', F, 8.4, w - 8.4, -1.2, 38, -2.4, rgb('3b5b5c'));
  quad4(out, 'roof', F.P(8, 38, -2.4), F.P(w - 8, 38, -2.4), F.P(w - 8, 40, -8), F.P(8, 40, -8), LIGHT);
  if (detail > 2) for (const i of range(10)) {
    flat(out, 'steel', F, 8.4, w - 8.4, 3 + i * 3.6, 3.3 + i * 3.6, -2.3, LIGHT);
    face(out, 'steel', [[9.6, 3.2 + i * 3.6], [9.6, 3.8 + i * 3.6], [w - 9.6, 7.2 + i * 3.6 - 0.2], [w - 9.6, 6.6 + i * 3.6 - 0.2]].map(([u, y]) => F.P(i % 2 ? w - u : u, y, -2.25)), [F.normal[0], 0, F.normal[1]], PIPE);
  }
  // Struts from the tower over the roof.
  if (detail > 1) {
    const a = F.P(w / 2, 43, -9);
    for (const i of range(detail > 2 ? 9 : 5)) {
      const p = A[Math.round(((i + 0.5) / (detail > 2 ? 9 : 5)) * n)];
      bar(out, 'steel', a, on(p, r * 0.45, 36.2), 0.42, STEEL, 3);
      if (detail > 2) bar(out, 'steel', a, on(p, r * 0.82, 35.4), 0.3, STEEL, 3);
    }
    for (const u of [9, w - 9]) bar(out, 'steel', F.P(u, 40, -8), a, 0.42, STEEL, 3);
  }
  if (detail > 2) for (const [text, t] of s < 0 ? [['THE THEATRE OF DREAMS', 254], ['WELCOME TO OLD TRAFFORD', 197]] : [['THE THEATRE OF DREAMS', 163], ['WELCOME TO OLD TRAFFORD', 106]]) {
    write(out, 'mark', (u, v) => { const e = t * RAD + u / r; return [c[0] + Math.sin(e) * (r + 0.12), 5 + v, c[1] + Math.cos(e) * (r + 0.12)]; }, text, 1.7, LINE, [Math.sin(t * RAD), 0, Math.cos(t * RAD)]);
  }
}

/** The canal front: four grey stair towers with red heads, the entrance between the middle two. */
function northFront(out, detail) {
  const F = facade([0, -102.4], [-1, 0]), // u = -x
    R = (a, b, y, Y, d, color, slot = 'clad') => flat(out, slot, F, a, b, y, Y, d, color);
  if (!detail) { R(-62, 62, -1.2, 24, 1, LIGHT); stud(out, 'clad', F, -58, 60, 24, 36.4, 0, 5.4, RED, { bottom: true }); R(-60, 60, 36, 40.6, 0, LIGHT); return; }
  R(-60, 60.4, -1.2, 40.8, 0, LIGHT);
  for (const [a, b] of [[-59, -46.2], [-36.2, -18.1], [20.6, 40.9], [50.9, 60.4]]) {
    stud(out, 'concrete', F, a, b, -1.2, 4.4, 0, 2.4, BRICK);
    stud(out, 'clad', F, a, b, 4.4, 16.6, 0, 2, WHITE, { ends: false });
    if (detail > 1) for (const y of [6, 9.4, 12.8]) R(a + 0.4, b - 0.4, y, y + 1.3, 2.08, GLASSD, 'glass');
    stud(out, 'clad', F, a, b, 16.6, 20.8, 0, 2.3, RED, { bottom: true, ends: false });
    stud(out, 'clad', F, a, b, 24.6, 33, 0, 4.6, RED, { bottom: true });
    R(a, b, 20.8, 24.6, 0.1, CHAR, 'shade');
    if (detail > 2) for (const i of range(Math.round((b - a) / 4.6))) fan(out, 'glass', range(10).map((k) => F.P(a + 2.4 + i * 4.6 + Math.cos(k * 0.6283) * 0.75, 28.6 + Math.sin(k * 0.6283) * 0.75, 4.68)), GLASSD);
  }
  // The entrance.
  const [a, b] = [-8.4, 10.9];
  stud(out, 'clad', F, a, b, 17.4, 22, 0, 3, RED, { bottom: true, ends: false });
  stud(out, 'clad', F, a, b, 22, 25.4, 0, 2.6, LIGHT, { ends: false });
  stud(out, 'clad', F, a, b, 25.4, 34, 0, 3, RED, { bottom: true, ends: false });
  R(a, b, 34, 37, 1.4, REDD);
  R(a, b, -1.2, 17.4, 2, GLASSD, 'glass');
  if (detail > 1) {
    const m = detail > 2 ? 12 : 6;
    for (const i of range(m - 1)) R(a + ((b - a) * (i + 1)) / m - 0.08, a + ((b - a) * (i + 1)) / m + 0.08, 0, 17.4, 2.1, GREY, 'steel');
    for (const y of detail > 2 ? [4.4, 7, 9.6, 12.2, 14.8] : [4.4, 9.6]) R(a, b, y - 0.08, y + 0.08, 2.14, GREY, 'steel');
    stud(out, 'steel', F, -3, 5.6, 4, 4.5, 2, 8, LIGHT, { bottom: true });
    if (detail > 2) sign(out, 'mark', F, 'SIR ALEX FERGUSON STAND', 1.25, 18.9, 1.25, 3.1, LINE);
  }
  for (const [u, U] of [[-46.2, -36.2], [-18.1, -8.4], [10.9, 20.6], [40.9, 50.9]]) {
    const n = detail > 2 ? 6 : detail > 1 ? 4 : 2,
      bow = (o, f) => range(n + 1).map((i) => { const t = (i / n) * 2 - 1; return [u - o + ((U - u + 2 * o) * i) / n, 4.6 + o + f * (1 - t * t)]; });
    const body = (y, Y, o, color, slot, cap) => {
      const q = bow(o, 1.8);
      for (const i of range(n)) quad4(out, slot, F.P(q[i][0], y, q[i][1]), F.P(q[i + 1][0], y, q[i + 1][1]), F.P(q[i + 1][0], Y, q[i + 1][1]), F.P(q[i][0], Y, q[i][1]), color);
      quad4(out, slot, F.P(u - o, y, 0), F.P(u - o, y, 4.6 + o), F.P(u - o, Y, 4.6 + o), F.P(u - o, Y, 0), color);
      quad4(out, slot, F.P(U + o, y, 4.6 + o), F.P(U + o, y, 0), F.P(U + o, Y, 0), F.P(U + o, Y, 4.6 + o), color);
      if (cap) face(out, 'roof', [F.P(u - o, Y, 0), ...q.map(([v, d]) => F.P(v, Y, d)), F.P(U + o, Y, 0)], UP, LIGHT);
      if (o) face(out, slot, [F.P(u - o, y, 0), ...q.map(([v, d]) => F.P(v, y, d)), F.P(U + o, y, 0)], [0, -1, 0], color);
    };
    body(-1.2, 4.6, 0, BRICK, 'concrete');
    body(4.6, 24.4, 0, GREY, 'clad');
    body(24.4, 36.4, 0.35, RED, 'clad', true);
    if (detail > 2) for (const y of [9.4, 15.6, 21.8]) for (const i of range(3)) { const q = bow(0.7, 1.8), k = i * 2; bar(out, 'steel', F.P(q[k][0], y, q[k][1]), F.P(q[k + 2][0], y, q[k + 2][1]), 0.32, WHITE, 3); }
  }
  // The red walls that end the front, and the great letters on the trusses.
  for (const u of [-61.2, 60.4]) stud(out, 'clad', F, u, u + 1.4, -1.2, 34, -1, 3.4, RED);
  if (detail > 1) {
    stud(out, 'steel', F, -14, 16.4, 37.6, 38, 5.6, 6, CHAR, { bottom: true });
    sign(out, 'mark', F, 'MANCHESTER UNITED', 1.2, 38.2, 2.7, 6, RED, { weight: 0.24 });
    for (const u of detail > 2 ? [-14, -6.4, 1.2, 8.8, 16.4] : [-14, 16.4]) bar(out, 'steel', F.P(u, 33.8, 2.8), F.P(u, 41, 5.6), 0.3, PIPE, 3);
  }
}

/** Behind the Stretford End (s = -1) and the East Stand. */
function endFront(out, detail, s) {
  const F = s < 0 ? facade([-118.9, 0], [0, 1]) : facade([116.8, 0], [0, -1]);
  const [a, b] = s < 0 ? [-45, 42.2] : [-41.5, 44.6];
  const R = (u, U, y, Y, d, color, slot = 'clad') => flat(out, slot, F, u, U, y, Y, d, color);
  R(a, b, -1.2, 36, 0, CHAR);
  if (s < 0) {
    for (const [u, U] of [[-45, -25.2], [-6, 3.3], [22.8, 42.2]]) {
      stud(out, 'concrete', F, u, U, -1.2, 5, 0, 5, BRICK);
      stud(out, 'clad', F, u, U, 5, 30, 0, 4.8, CHAR);
      if (detail > 1) for (const y of [10, 16, 22]) R(u + 0.5, U - 0.5, y, y + 1.2, 4.9, GLASSD, 'glass');
    }
    for (const [u, U] of [[-25.2, -6], [3.3, 22.8]]) { stud(out, 'clad', F, u, U, 26, 30, 0, 2.6, RED, { bottom: true, ends: false }); if (detail > 1) { R(u, U, 0, 24, 1.6, GLASSD, 'glass'); for (const i of range(detail > 2 ? 7 : 3)) R(u + ((U - u) * (i + 1)) / (detail > 2 ? 8 : 4) - 0.1, u + ((U - u) * (i + 1)) / (detail > 2 ? 8 : 4) + 0.1, 0, 24, 1.7, GREY, 'steel'); } }
    stud(out, 'clad', F, a, b, 33.4, 36.8, 0, 0.5, RED, { bottom: true });
    if (detail > 2) sign(out, 'mark', F, 'STRETFORD END', -1.4, 34.1, 2, 0.6, LINE);
  } else {
    // The bowed glass front with the shop below and the club's name over it.
    const n = pick(detail, 2, 4, 8, 14),
      G = range(n + 1).map((i) => { const t = (i / n) * 2 - 1; return [-32.2 + (68 * i) / n, 6 + 3.2 * (1 - t * t)]; });
    for (const i of range(n)) {
      const q = (y, Y, d, color, slot) => quad4(out, slot, F.P(G[i][0], y, G[i][1] + d), F.P(G[i + 1][0], y, G[i + 1][1] + d), F.P(G[i + 1][0], Y, G[i + 1][1] + d), F.P(G[i][0], Y, G[i][1] + d), color);
      q(-1.2, 6, 0, GLASSD, 'glass');
      q(6, 7, 0.1, GREY, 'clad');
      q(7, 22.6, 0, rgb('36424b'), 'glass');
      q(22.6, 24, 0.1, GREY, 'clad');
      if (detail > 1) { flat(out, 'steel', { P: (u, y, d) => F.P(G[i][0] + u, y, G[i][1] + d) }, -0.09, 0.09, 0, 22.6, 0.12, GREY); }
      if (detail > 2) for (const y of [10.2, 13.3, 16.4, 19.5]) q(y, y + 0.14, 0.09, GREY, 'steel');
    }
    face(out, 'roof', [F.P(-32.2, 24, 0), ...G.map(([u, d]) => F.P(u, 24, d + 0.1)), F.P(35.8, 24, 0)], UP, GREY);
    for (const [u, k] of [[-32.2, -1], [35.8, 1]]) face(out, 'clad', [F.P(u, -1.2, 0), F.P(u, -1.2, 6), F.P(u, 24, 6), F.P(u, 24, 0)], [F.along[0] * k, 0, F.along[1] * k], CHAR);
    stud(out, 'clad', F, a, b, 31, 36.4, 0, 0.6, LIGHT, { bottom: true });
    if (detail > 1) sign(out, 'mark', F, 'MANCHESTER UNITED', 1.8, 25.6, 3.6, 0.5, RED, { weight: 0.24 });
    stud(out, 'clad', F, -45.6, -41.4, -1.2, 24, -10.6, -2.6, CHAR);
  }
}

/** The low southern side: rounded corners in brick, concrete and red, one shallow roof on open trusses. */
function south(out, detail) {
  const c = pick(detail, 2, 4, 7, 12),
    turn = [[...SW(c, true)], [...SE(c, true)]];
  for (const [i, L] of turn.entries()) {
    shell(out, 'concrete', L, [[49, -1.2], [49, 5]], BRICK);
    shell(out, 'concrete', L, [[49, 5], [46.4, 5], [46.4, 11.4, CON], [50, 12.2, CON2], [50, 17.6, RED, 'clad'], [50, 18.4, WHITE, 'clad']].filter((_, k) => detail || k !== 2), CON);
    shell(out, 'roof', L, [[50, 18.4], [26.6, 17.6]], detail ? LIGHT : TOP);
    shell(out, 'shade', L, [[26.6, 16.8], [48, 17.2]], UNDER);
    shell(out, 'clad', L, [[26.5, 16.2], [26.5, 18]], WHITE, true);
    if (detail > 1) for (const p of along(L, 40, detail > 2 ? 5 : 11)) {
      bar(out, 'steel', on(p, 27, 17.9), on(p, 49.6, 18.8), 0.4, GREY, 3);
      if (detail > 2) bar(out, 'concrete', on(p, 46, 7), on(p, 49.6, 12), 0.6, CON, 4);
    }
    if (detail > 2) {
      const n = 12;
      for (const k of range(n)) { const p = L[k]; if (k % 3 === 1) { const q = along(L.slice(k, k + 2), 50.08, 4)[0], w = side(q); face(out, 'glass', [[-1.1, 13.6], [1.1, 13.6], [1.1, 15], [-1.1, 15]].map(([e, y]) => { const g = at(q, 50.02); return [g[0] + w[0] * e, y, g[1] + w[1] * e]; }), [p.u[0], 0, p.u[1]], GLASSD); } }
      // The clock on the southeast corner.
      if (i) { const q = L[8], w = side(q), g = at(q, 50.3); face(out, 'mark', [[-1, 13], [1, 13], [1, 16.4], [-1, 16.4]].map(([e, y]) => [g[0] + w[0] * e, y, g[1] + w[1] * e]), [q.u[0], 0, q.u[1]], DARK); const h = at(q, 50.42); face(out, 'mark', range(12).map((k) => [h[0] + w[0] * Math.cos(k * 0.5236) * 0.85, 14.9 + Math.sin(k * 0.5236) * 0.85, h[1] + w[1] * Math.cos(k * 0.5236) * 0.85]), [q.u[0], 0, q.u[1]], LINE); }
    }
  }
  const [x0, x1, z0, z1] = [-49, 49, 39.8, 89],
    P = (x, f) => [x, 18.2 - 0.6 * f, z0 + (z1 - z0) * f];
  // The straight side is a little wider than the corners' centers.
  deck(out, detail, P, x0, x1, detail > 1 ? range(6).map((i) => [i / 6, (i + 1) / 6, i < 5 ? BEIGE : TOP]) : [[0, 0.8, BEIGE], [0.8, 1, TOP]], 0.9, UNDER);
  face(out, 'clad', [[x0 - 7.8, 16.4, z0 - 0.1], [x1 + 7.8, 16.4, z0 - 0.1], [x1 + 7.8, 18.6, z0 - 0.1], [x0 - 7.8, 18.6, z0 - 0.1]], [0, 0, -1], WHITE);
  for (const s of [-1, 1]) face(out, 'roof', [[s * 49, 18.2, z0], [s * 56.8, 18.2, z0], [s * 56.8, 18, 57], [s * 49, 18, 58]], UP, BEIGE);
  const F = facade([0, z1], [1, 0]);
  for (const [a, b, y, Y, d, color, slot] of [[-58, 58, -1.2, 5, 0, BRICK, 'concrete'], [-58, 58, 5, 18, 0, GREY, 'clad']]) flat(out, slot, F, a, b, y, Y, d, color);
  for (const s of [-1, 1]) {
    face(out, 'clad', [[s * 58, -1.2, z1], [s * 58, -1.2, 78], [s * 58, 18, 78], [s * 58, 18, z1]], [s, 0, 0], GREY);
    face(out, 'roof', [[s * 49, 17.62, 80], [s * 58, 17.62, 78], [s * 58, 17.62, z1], [s * 49, 17.62, z1]], UP, TOP);
  }
  if (detail) for (const [a, b, h] of [[-56, -30, 3.4], [-24, 6, 2.6], [12, 30, 3.2], [36, 56, 2.8]]) block(out, 'clad', a, 81, b, 87.6, 17.5, 17.5 + h, a < 0 ? GREY : LIGHT);
  if (detail > 1) {
    const n = detail > 2 ? 12 : 6;
    for (const i of range(n + 1)) {
      const x = x0 + ((x1 - x0) * i) / n;
      lattice(out, 'steel', seg([x, 20.6, z0 + 2], [x, 20.2, 80], detail > 2 ? 8 : 4), seg([x, 18.4, z0 + 1], [x, 18.1, 80], detail > 2 ? 8 : 4), 0.3, GREY, { web: 0.22, n: 3, posts: false });
    }
    if (detail > 2) {
      sign(out, 'mark', facade([0, z0 - 0.1], [-1, 0]), 'SIR BOBBY CHARLTON STAND', 0, 16.8, 1.4, 0.1, RED);
      for (const i of range(30)) block(out, 'mark', -52.6 + i * 3.6, z0 - 0.5, -51.4 + i * 3.6, z0 + 0.3, 18.9, 19.9, LAMP, { bottom: true });
      for (const i of range(9)) R2(out, F, -50 + i * 12.2);
    }
  }
  // The open ends of the higher stands over the corners.
  for (const s of [-1, 1]) face(out, 'clad', [[s * 80, 14.4, 41.65], [s * 117.5, 14.4, 41.65], [s * 117.5, 33.4, 41.65], [s * 66, 30.4, 41.65]], [0, 0, 1], GREY);
  for (const s of [-1, 1]) face(out, 'clad', [[s * 94, -1.2, 41.65], [s * 117.5, -1.2, 41.65], [s * 117.5, 14.4, 41.65], [s * 94, 14.4, 41.65]], [0, 0, 1], CHAR);
}
const R2 = (out, F, u) => flat(out, 'glass', F, u - 3, u + 3, 9, 11.4, 0.08, GLASSD);

function build(out, detail) {
  pitch(out, detail, { ex: 57, ez: 39.6, across: true, stripes: 9 });
  if (detail > 1) for (const s of [-1, 1]) block(out, 'mark', -48, s * 38.4 - 0.1, 48, s * 38.4 + 0.1, 0.2, 1.1, DARK);
  if (detail > 1) for (const s of [-1, 1]) block(out, 'mark', s * 56 - 0.1, -31, s * 56 + 0.1, 31, 0.2, 1.1, DARK);
  stands(out, detail);
  for (const s of [-1, 1]) {
    endRoof(out, detail, s);
    quadrant(out, detail, s);
    endFront(out, detail, s);
  }
  northRoof(out, detail);
  northFront(out, detail);
  south(out, detail);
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
