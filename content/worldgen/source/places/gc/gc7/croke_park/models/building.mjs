/**
 * Croke Park, Dublin: the headquarters of the Gaelic games, three tall tiers round three sides and the Hill 16 terrace on the fourth.
 *
 * Frame (footprint.json): origin in the middle of the pitch, +X runs along it to the Davin Stand by the canal, -X to Hill 16,
 * +Z is the Hogan Stand toward Jones's Road, -Z the Cusack Stand. Y = 0 is the ground, level with the pitch.
 * Plan: the mapped outline. Heights: read off an open photograph from inside whose camera was solved from the goal posts, the mapped
 * corner and the even spacing of the roof beams; its roof crown came out at the published 35 m.
 * The stands are one path of sections; thirty-seven frames (`frames`) carry the vaulted roof and stand in the same places outside.
 * The Davin Stand is open at the foot: the railway runs under it and the canal along its edge.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
/** The painted looks share one material: a model costs a draw call for each it has. */
const PAINT = ['shade', 'clad', 'seats', 'steel', 'turf', 'mark'];
const folded = (draw) => (out) => {
  const to = {};
  for (const how of ['addQuad', 'addTriangle', 'addConvexPolygon']) to[how] = (slot, ...rest) => out[how](PAINT.includes(slot) ? 'paint' : slot, ...rest);
  return draw(to);
};

// ------------------------------------------------------------------------------------- the stadium

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const CON = rgb('b3afa5'),
  CON2 = rgb('938f86'),
  DARK = rgb('2f343c'),
  UNDER = rgb('8d8b82'),
  SEAT = rgb('8f9cb8'),
  SEAT2 = rgb('8390ad'),
  SEAT3 = rgb('83879a'),
  AISLE = rgb('a9a69c'),
  YELLOW = rgb('c9a24a'),
  SHEET = rgb('a5aaa8'),
  CLEAR = rgb('d2d9d6'),
  STEEL = rgb('b4bfca'),
  NAVY = rgb('435268'),
  BLUE = rgb('7089a1'),
  MAUVE = rgb('786c78'),
  GLASS = rgb('36424c'),
  WHITE = rgb('dfe1df'),
  BOARD = rgb('2f8fc4'),
  RED = rgb('a3432f'),
  LINE = rgb('eef1ea'),
  TURF = rgb('3f8038'),
  TURF2 = rgb('56984a'),
  EDGE = rgb('4a8a40');

const A = 76, B = 44, W = -72;
/** The way round from the Hogan Stand's north end past the Davin Stand to the Cusack Stand's north end. */
const round = (n, m = 1) => [
  ...line([W, B], [A, B], [0, 1], m, 'H'), ...arc([A, B], 0, 90, n, 'c'), ...line([A, B], [A, -B], [1, 0], m, 'D'), ...arc([A, -B], 90, 180, n, 'c'), ...line([A, -B], [W, -B], [0, -1], m, 'C', true),
];
const ring = (detail) => round(pick(detail, 2, 4, 8, 12));
/** The roof's frames, eleven bays along each side, four round each corner and six over the Davin Stand. */
const frames = [...line([W, B], [A, B], [0, 1], 11, 'H'), ...arc([A, B], 0, 90, 4, 'c'), ...line([A, B], [A, -B], [1, 0], 6, 'D'), ...arc([A, -B], 90, 180, 4, 'c'), ...line([A, -B], [W, -B], [0, -1], 11, 'C', true)];
const mid = (p, q, f = 0.5) => ({ p: lerp(p.p, q.p, f), u: (([x, z]) => { const l = Math.hypot(x, z); return [x / l, z / l]; })(lerp(p.u, q.u, f)), k: p.k });
/** The foot of the stands: set back from the railway under the Davin Stand. */
const foot = (p) => (p.u[0] > 0.48 ? 25 / p.u[0] : 50);
const seat = (p, j, f = 0) => (f < 0.42 ? SEAT3 : Math.floor(f * 12) % 2 ? SEAT : SEAT2);
const blue = (p, j, f = 0) => (Math.floor(f * 12) % 2 ? SEAT : SEAT2);

/** The field with the lines of Gaelic football and hurling and its tall posts, inside a red track. */
function field(out, detail) {
  const y = 0.35, [hx, hz] = [71.8, 42.7], Q = (slot, a, b, c, d, Y, color) => face(out, slot, [[a, Y, b], [a, Y, d], [c, Y, d], [c, Y, b]], UP, color);
  face(out, 'mark', [[-79.4, y - 0.16, -48.4], [-79.4, y - 0.16, 48.4], [80.4, y - 0.16, 48.4], [80.4, y - 0.16, -48.4]], UP, RED);
  Q('turf', -76.4, -46, 77, 46, y - 0.06, EDGE);
  const n = pick(detail, 1, 6, 15, 15), m = pick(detail, 1, 1, 9, 9);
  for (const i of range(n)) for (const j of range(m)) Q('turf', -hx + (2 * hx * i) / n, -hz + (2 * hz * j) / m, -hx + (2 * hx * (i + 1)) / n, -hz + (2 * hz * (j + 1)) / m, y, detail < 2 ? (i % 2 || !detail ? TURF2 : TURF) : [TURF, lerp(TURF, TURF2, 0.5), TURF2][(i % 2) + (j % 2)]);
  if (!detail) return;
  const w = pick(detail, 0, 0.25, 0.12, 0.08), l = (a, b, c, d) => Q('mark', Math.min(a, c) - w, Math.min(b, d) - w, Math.max(a, c) + w, Math.max(b, d) + w, y + 0.06, LINE);
  for (const s of [-1, 1]) {
    l(-hx, s * hz, hx, s * hz);
    for (const d of [0, 13, 20, 45, 65]) l(s * (hx - d), -hz, s * (hx - d), hz);
    for (const [h, d] of [[7, 4.5], [9.5, 13]]) for (const e of [-1, 1]) l(s * hx, e * h, s * (hx - d), e * h);
    l(s * (hx - 4.5), -7, s * (hx - 4.5), 7);
    if (detail < 2) continue;
    const k = detail > 2 ? 14 : 8;
    for (const i of range(k)) {
      const t = (j) => { const a = (j / k) * Math.PI; return [s * (hx - 20 - Math.sin(a) * 13), -Math.cos(a) * 13, -s * Math.sin(a), -Math.cos(a)]; }, [p, q] = [t(i), t(i + 1)], R = ([a, b, c, e], r) => [a + c * r, y + 0.06, b + e * r];
      face(out, 'mark', [R(p, -w), R(q, -w), R(q, w), R(p, w)], UP, LINE);
    }
    for (const z of [-3.25, 3.25]) bar(out, 'mark', [s * hx, y, z], [s * hx, y + 11.2, z], 0.2, LINE);
    bar(out, 'mark', [s * hx, y + 2.5, -3.25], [s * hx, y + 2.5, 3.25], 0.2, LINE);
  }
  l(0, -5, 0, 5);
}

function tiers(out, detail) {
  const L = ring(detail), o = { rows: 28, aisle: 13.4, wall: CON };
  if (!detail) {
    shell(out, 'seats', L, [[4.5, 2.1], [33, 9.6], [26, 11.9, WHITE], [34, 15.6], [23, 17.9, DARK], [50, 31]], SEAT, true);
  } else {
    tier(out, L, detail, [4.5, 1.1], [33, 9.6], { ...o, seat: detail > 1 ? seat : () => SEAT, vom: detail > 2 ? 13.4 : 0 });
    tier(out, L, detail, [23, 11.4], [34, 15.6], { ...o, rows: 11, seat: detail > 1 ? blue : () => SEAT2, parapet: 1, soffit: 8, wall: WHITE, lip: 0.6 });
    tier(out, L, detail, [21, 17.2], [50, 31], { ...o, rows: 34, seat: detail > 1 ? blue : () => SEAT, vom: detail > 1 ? 13.4 : 0, parapet: 0.8, soffit: 13, wall: WHITE, lip: 0.7 });
    shell(out, 'shade', L, [[33, 9.6], [33, 10.6]], DARK, true);
    if (detail > 1) {
      shell(out, 'glass', L, [[34, 15.6], [34, 17.4]], GLASS, true);
      // Boards along the fronts of the two upper tiers and at the edge of the field.
      for (const [d, y, Y] of [[22.9, 10.7, 11.7], [20.9, 16.7, 17.6]]) shell(out, 'mark', L, [[d, y], [d, Y]], (p, i) => [NAVY, BOARD, RED, NAVY, WHITE, BOARD][i % 6], true);
      shell(out, 'mark', L, [[4.38, 0.4], [4.38, 1.4]], BOARD, true);
    }
  }
  // The ends toward the terrace.
  for (const [p, s] of [[L[0], -1], [L[L.length - 1], 1]]) for (const t of [s, -s]) {
    const q = t === s ? p : { p: [p.p[0] + 0.6, p.p[1]], u: p.u };
    gable(out, 'concrete', q, [[4.5, -1.2], [4.5, 1.9], [33, 10.4], [50, 10.4], [50, -1.2]], t, CON);
    gable(out, 'clad', q, [[23, 10.4], [23, 12], [34, 16.2], [50, 16.2], [50, 10.4]], t, NAVY);
    gable(out, 'concrete', q, [[21, 16.2], [21, 17.9], [50, 31.6], [52.4, 31.6], [52.4, 27.4], [27, 16.2]], t, CON2);
  }
}

/** Vaulted sheets between the frames, their arches at the front and the ring of tubes behind. */
function roof(out, detail) {
  const m = pick(detail, 1, 2, 4, 6), F = detail ? frames : frames.filter((p, i) => i % 2 === 0 || i === 13 || i === 23), [f, b] = [13.2, 54.4];
  const front = (d) => 33 - ((d - f) * 1.2) / (b - f), rise = 2.3;
  for (let i = 0; i + 1 < F.length; i++) {
    const [p, q] = [F[i], F[i + 1]], G = range(m + 1).map((j) => { const g = j / m, c = mid(p, q, g), h = detail ? rise * (1 - Math.pow(2 * g - 1, 2)) : 1; return { ...c, h, r: 1 / Math.max(0.9, 1) }; });
    const P = (c, d, o = 0) => on(c, d, front(d) + c.h + o);
    for (let j = 0; j < m; j++) {
      const [c, e] = [G[j], G[j + 1]];
      face(out, 'roof', [P(c, f), P(e, f), P(e, b), P(c, b)], UP, SHEET);
      face(out, 'shade', [P(c, f, -0.35), P(e, f, -0.35), P(e, b, -0.35), P(c, b, -0.35)], [0, -1, 0], UNDER);
      face(out, 'clad', [P(c, f, -0.35), P(e, f, -0.35), P(e, f), P(c, f)], [-c.u[0], 0, -c.u[1]], WHITE);
      if (detail !== 2) face(out, 'clad', [P(c, b, -0.35), P(e, b, -0.35), P(e, b), P(c, b)], [c.u[0], 0, c.u[1]], CON2);
      if (detail > 1 && j > 0 && j < m - 1) for (const [a, z] of [[15, 21.6], [23, 30.4], [32, 38]]) for (const [o, s, v] of [[0.1, 'glass', 1], [-0.45, 'glass', -1]]) if (v > 0 || detail > 2) face(out, s, [P(c, a, o), P(e, a, o), P(e, z, o), P(c, z, o)], [0, v, 0], CLEAR);
    }
    if (detail < 2) continue;
    // The arched truss over the front edge, with its row of lamps on both long sides.
    const T = G.map((c) => P(c, f - 0.2, -0.1)), U = G.map((c) => on(c, f - 0.9, front(f) + c.h * 1.35 + 0.9));
    if (detail > 2) lattice(out, 'steel', T, U, 0.2, STEEL, { web: 0.14, n: 3 });
    else for (let j = 0; j < m; j++) bar(out, 'steel', U[j], U[j + 1], 0.45, STEEL, 3);
    if (detail > 1 && p.k !== 'D' && p.k !== 'c') { const c = G[m / 2], w = side(c), a = at(c, f - 1), h = front(f) + rise * 1.35 + 1.3; block(out, 'mark', a[0] - Math.abs(w[0]) * 4 - 0.25, a[1] - Math.abs(w[1]) * 4 - 0.25, a[0] + Math.abs(w[0]) * 4 + 0.25, a[1] + Math.abs(w[1]) * 4 + 0.25, h, h + 0.8, LINE, { bottom: true }); }
  }
}

/** Every frame: roof beam, twin masts, twin struts leaning out over the back, the ring they hold, and the concrete under them. */
function structure(out, detail) {
  const F = detail ? frames : frames.filter((p, i) => i % 2 === 0 || i === 13 || i === 23), n = detail > 2 ? 4 : 3, k = pick(detail, 1.3, 0.9, 0.7, 0.62), t = k * 0.55;
  const N = F.map((p) => ({ p, w: side(p), node: on(p, 55.6, 33.6) }));
  const O = (q, d, y, e) => { const a = at(q.p, d); return [a[0] + q.w[0] * e, y, a[1] + q.w[1] * e]; };
  N.forEach((q, i) => {
    const top = O(q, 41, 38.4, 0), next = N[i + 1], prev = N[i - 1];
    if (!detail) { if (i % 2) return; bar(out, 'steel', O(q, 40, 32, 0), O(q, 41.4, 39.6, 0), k, STEEL, 3); bar(out, 'steel', O(q, 50.8, 14, 0), O(q, 56.8, 35.4, 0), k * 1.4, CON2, 3); return; }
    if (detail > 1) bar(out, 'steel', O(q, 12, 32.6, 0), O(q, 52, 31.4, 0), 1, STEEL, n);
    for (const e of detail > 1 ? [-0.6, 0.6] : [0]) {
      bar(out, 'steel', O(q, 39.6, 32, e * 1.6), O(q, 41.4, 39.6, e), k, STEEL, detail > 2 ? 6 : 3);
      bar(out, 'steel', O(q, 50.8, 27.4, e * 1.4), O(q, 57.4, 35.6, e), k * 1.2, STEEL, detail > 2 ? 6 : 3);
      if (detail > 2) bar(out, 'steel', O(q, 55.8, 33.4, e * 0.6), O(q, 53, 19, e * 0.4), t, STEEL, 3);
    }
    if (detail > 1) {
      bar(out, 'steel', top, O(q, 20, 33.6, 0), t, STEEL, 3);
      bar(out, 'steel', top, q.node, t, STEEL, 3);
    }
    if (next) {
      const c = mid(q.p, next.p), r = on(c, 55.6, 33.7);
      if (detail < 2) bar(out, 'steel', q.node, next.node, k, STEEL, 3);
      else {
        bar(out, 'steel', q.node, r, k * 0.8, STEEL, n);
        bar(out, 'steel', r, next.node, k * 0.8, STEEL, n);
        for (const g of [q, next]) { if (detail > 2) bar(out, 'steel', O(g, 41, 38.4, 0), r, t * 0.8, STEEL, 3); bar(out, 'steel', r, O(g, 53, 19.4, 0), t * 0.7, STEEL, 3); }
        shell(out, 'steel', [q.p, c, next.p], [[55, 31.7], [55, 32.2]], STEEL);
        if (detail > 2) lattice(out, 'steel', [0.1, 0.3, 0.5, 0.7, 0.9].map((v) => on(mid(q.p, next.p, v), 53.4, 26.6)), [0.1, 0.3, 0.5, 0.7, 0.9].map((v) => on(mid(q.p, next.p, v), 53.4, 25)), 0.2, STEEL, { web: 0.14, n: 3, posts: false });
      }
    }
    // Column, head and the raking beam under the upper tier.
    bar(out, 'concrete', O(q, 51.6, 13, 0), O(q, 51.6, 28.4, 0), detail > 1 ? 1.5 : 1.9, CON, n);
    if (detail > 2) { bar(out, 'concrete', O(q, 51.6, 25.6, -1.6), O(q, 51.6, 25.6, 1.6), 2.4, CON, n); bar(out, 'concrete', O(q, 51.4, 25.6, 0), O(q, 31, 17.4, 0), 1.3, CON, 3); bar(out, 'concrete', O(q, 51.4, 17, 0), O(q, 42, 21.6, 0), 1.3, CON, 3); }
  });
}

/** Outside: the rows' stepped underside, the glazed blue band leaning out below it, and the foot, open beside the canal. */
function outside(out, detail) {
  const L = ring(detail), s = pick(detail, 1, 1, 7, 14);
  const U = [[27, 16.4]];
  for (const i of range(s)) { const [d, y] = [27 + (24.4 * (i + 1)) / s, 16.4 + (11.2 * (i + 1)) / s]; if (s > 1) U.push([d, U[U.length - 1][1], UNDER, 'shade']); U.push([d, y, CON]); }
  shell(out, 'concrete', L, U, CON);
  shell(out, 'concrete', L, [[52.4, 27.6], [52.4, 31.6]], CON);
  shell(out, 'shade', L, [[51.4, 27.6], [52.4, 27.6]], CON2);
  shell(out, 'concrete', L, [[52.4, 31.6], [50, 31.6]], CON);
  if (detail) { shell(out, 'concrete', L, [[54.6, 16.4], [30, 16.4]], CON2); shell(out, 'shade', L, [[40, 16.4], [40, 22.4]], DARK); }
  if (detail > 2) for (const p of along(L, 52.4, 4.4)) { const w = side(p), a = at(p, 52.52); face(out, 'glass', [[a[0] - w[0] * 1.2, 29.2, a[1] - w[1] * 1.2], [a[0] + w[0] * 1.2, 29.2, a[1] + w[1] * 1.2], [a[0] + w[0] * 1.2, 30.3, a[1] + w[1] * 1.2], [a[0] - w[0] * 1.2, 30.3, a[1] - w[1] * 1.2]], [p.u[0], 0, p.u[1]], CLEAR); }
  // The glazed band.
  const D = (y) => 51.4 + ((y - 7.6) * 3) / 8.6, tint = (p, i) => (i % 4 === 2 ? MAUVE : BLUE), pane = (p, i) => (i % 4 === 2 ? MAUVE : GLASS);
  if (detail) {
    shell(out, 'clad', L, [[D(7.6), 7.6], [D(8.8), 8.8, NAVY], [D(12), 12, pane, 'glass'], [D(12.4), 12.4, NAVY], [D(15.8), 15.8, tint], [D(16.2) + 0.5, 16.2, NAVY], [54.8, 18, NAVY], [54.2, 18, NAVY], [54.2, 16.4, NAVY]], NAVY);
    const C = detail > 1 ? along(L, 53, detail > 2 ? 4.45 : 13.35) : [];
    for (const p of C) { const w = side(p), P = (d, e, y) => { const a = at(p, d); return [a[0] + w[0] * e, y, a[1] + w[1] * e]; }; bar(out, 'steel', P(D(7.8) + 0.1, 0, 7.8), P(D(16) + 0.1, 0, 16), 0.26, NAVY, 3); if (detail > 2) face(out, 'shade', [P(54.92, 0.6, 16.7), P(54.92, 3.6, 16.7), P(54.92, 3.6, 17.5), P(54.92, 0.6, 17.5)], [p.u[0], 0, p.u[1]], DARK); }
    if (detail > 2) for (const y of [10.4, 13.6, 14.7]) shell(out, 'steel', L, [[D(y) + 0.08, y - 0.07], [D(y) + 0.1, y + 0.07]], NAVY);
    shell(out, 'shade', L, [[foot, 5.2], [51.8, 5.2]], CON2);
    shell(out, 'concrete', L, [[51.8, 5.2], [51.8, 6.4]], CON);
    shell(out, 'shade', L, [[51.8, 6.4], [49.6, 6.4]], CON2);
    shell(out, 'clad', L, [[49.6, 6.4], [49.6, 7.6]], NAVY);
    shell(out, 'shade', L, [[49.6, 7.6], [51.4, 7.6]], CON2);
    shell(out, 'concrete', L, [[foot, -1.2], [foot, 5.2]], CON2);
  } else shell(out, 'clad', L, [[51.6, -1.2], [51.6, 7, CON2], [54.8, 17.4], [27, 17.4, CON2]], NAVY);
  if (detail < 2) return;
  // Columns between the railway and the canal, and the stairs at the two canal corners.
  for (const p of frames) if (p.u[0] > 0.9) for (const x of [102.2, 117]) bar(out, 'concrete', [x, -1.2, at(p, 41)[1]], [x, 5.2, at(p, 41)[1]], 1.2, CON, detail > 2 ? 8 : 4);
  for (const a of [34, 146]) {
    const p = { p: [A, a < 90 ? B : -B], u: [Math.sin(a * RAD), Math.cos(a * RAD)] }, w = side(p), P = (d, e, y) => { const q = at(p, d); return [q[0] + w[0] * e, y, q[1] + w[1] * e]; };
    bar(out, 'concrete', P(57, 0, -1.2), P(57, 0, 17.6), 1.6, CON, detail > 2 ? 6 : 4);
    for (const i of range(4)) {
      const y = 5.6 + i * 3.6, m = detail > 2 ? 6 : 3;
      for (const s of [-1, 1]) {
        const c = range(m + 1).map((j) => { const t = (j / m) * Math.PI; return [56.6 + Math.sin(t) * 2.6, s * 2.8 + Math.cos(t) * 2.5]; });
        face(out, 'concrete', c.map(([d, e]) => P(d, e, y + 0.3)), UP, CON);
        face(out, 'concrete', c.map(([d, e]) => P(d, e, y)), [0, -1, 0], CON2);
        for (let j = 0; j < m; j++) { const [q, r] = [c[j], c[j + 1]]; face(out, 'concrete', [P(...q, y), P(...r, y), P(...r, y + 0.3), P(...q, y + 0.3)], [p.u[0], 0, p.u[1]], CON); face(out, 'clad', [P(q[0] + 0.06, q[1], y + 0.3), P(r[0] + 0.06, r[1], y + 0.3), P(r[0] + 0.06, r[1], y + 1.4), P(q[0] + 0.06, q[1], y + 1.4)], [p.u[0], 0, p.u[1]], BLUE); }
        if (i) bar(out, 'concrete', P(56.4, s * 4.6, y - 0.2), P(54, s * 4.6, y - 3.4), 1, CON, 3);
      }
    }
  }
}

/** The two ramp towers on each long side, the glazed hall between those of the Hogan Stand, and the stairs across the canal. */
function towers(out, detail) {
  for (const [a, b, z, Z, r] of [[-54.6, -18, 96, 130.8, 1], [36.6, 78, 96, 130.8, -1], [-46.6, -1.2, -94, -112, 1], [40.3, 84.5, -92, -111.4, -1]]) {
    const s = Math.sign(Z), F = s > 0 ? facade([a, Z], [1, 0]) : facade([b, Z], [-1, 0]), w = b - a, D = Math.abs(Z - z), U = (x) => (s > 0 ? x - a : b - x);
    if (!detail) { block(out, 'concrete', a, Math.min(z, Z), b, Math.max(z, Z), -1.2, 17, CON2); continue; }
    block(out, 'shade', a + 1.6, Math.min(z, Z - s * 1.6), b - 1.6, Math.max(z, Z - s * 1.6), -1.2, 16, DARK, { topSlot: 'concrete', topColor: CON2 });
    // Slabs and parapets: level at both ends, raking between them on the street side.
    const cut = r > 0 ? [0.3, 0.72] : [0.28, 0.7], c = 3.2;
    for (const i of range(5)) {
      const y = 0.2 + i * 3.9, hi = 1.5, dy = i ? 1.9 : 0;
      const plan = [[a + c, Z], [a, Z - s * c], [a, z]], plan2 = [[b - c, Z], [b, Z - s * c], [b, z]];
      const walls = [];
      const xs = [a + c, a + w * cut[0], a + w * cut[1], b - c], ys = r > 0 ? [y, y, y - dy, y - dy] : [y - dy, y - dy, y, y];
      xs.slice(0, -1).forEach((x, j) => walls.push([[x, Z], [xs[j + 1], Z], ys[j], ys[j + 1]]));
      for (const [q, h] of [[plan, ys[0]], [plan2, ys[3]]]) for (let j = 0; j + 1 < q.length; j++) walls.push([q[j], q[j + 1], h, h]);
      for (const [p, q, h0, h1] of walls) {
        const n = [q[1] - p[1], p[0] - q[0]], m = [(p[0] + q[0]) / 2 - (a + b) / 2, (p[1] + q[1]) / 2 - (z + Z) / 2], g = n[0] * m[0] + n[1] * m[1] < 0 ? -1 : 1, l = Math.hypot(...n), k = [(n[0] / l) * g, (n[1] / l) * g], I = (v) => [v[0] - k[0] * 1.8, v[1] - k[1] * 1.8];
        const lo = i ? -0.4 : -1.4;
        face(out, 'concrete', [[p[0], h0 + lo, p[1]], [q[0], h1 + lo, q[1]], [q[0], h1 + hi, q[1]], [p[0], h0 + hi, p[1]]], [k[0], 0, k[1]], CON);
        if (detail > 1) {
          const [pi, qi] = [I(p), I(q)];
          if (i) face(out, 'shade', [[p[0], h0 + lo, p[1]], [q[0], h1 + lo, q[1]], [qi[0], h1 + lo, qi[1]], [pi[0], h0 + lo, pi[1]]], [0, -1, 0], CON2);
          face(out, 'concrete', [[p[0], h0 + hi, p[1]], [q[0], h1 + hi, q[1]], [qi[0], h1 + hi, qi[1]], [pi[0], h0 + hi, pi[1]]], UP, CON2);
        }
      }
    }
    if (detail > 1) for (const f of [0.02, 0.3, 0.72, 0.98]) bar(out, 'concrete', F.P(U(a + w * f), -1.2, -1), F.P(U(a + w * f), 16, -1), 0.8, CON, 3);
    block(out, 'concrete', a + w * 0.12, Math.min(s * 99, z + s * D * 0.5), b - w * 0.1, Math.max(s * 99, z + s * D * 0.5), 15.8, 21.4, CON, { topSlot: 'roof', topColor: SHEET });
  }
  // The hall between the ramps: tall glass in dark frames under a slotted parapet.
  const H = facade([-18, 123.4], [1, 0]);
  block(out, 'clad', -18, 95, 36.6, 123.4, -1.2, 17.4, NAVY, { topSlot: 'concrete', topColor: CON2 });
  if (detail) {
    flat(out, 'glass', H, 1.2, 53.4, 5, 14.8, 0.12, GLASS);
    if (detail > 1) {
      for (const i of range(detail > 2 ? 14 : 7)) { const u = 1.2 + (52.2 * (i + 0.5)) / (detail > 2 ? 14 : 7); flat(out, 'steel', H, u - 0.12, u + 0.12, 5, 14.8, 0.22, BLUE); }
      flat(out, 'steel', H, 1.2, 53.4, 9.5, 10.1, 0.23, BLUE);
      flat(out, 'glass', H, 4, 50, 0.4, 3.6, 0.12, DARK);
      stud(out, 'steel', H, 2, 52, 3.8, 4.3, 0, 3, BLUE, { bottom: true });
    }
  }
  block(out, 'concrete', 78, 96, 89.4, 115.8, -1.2, 12, CON);
  // Stairs and the terrace of offices on the canal's far side, reached by covered bridges.
  for (const [x, z, X, Z, h] of [[142, -44.4, 149.7, -21, 13], [138.6, 25.2, 146.4, 48.7, 13], [146.4, 34, 157.6, 39.2, 9], [150, 39.2, 157, 54.5, 9]]) block(out, 'concrete', x, z, X, Z, -1.2, h, CON, { topColor: CON2 });
  if (!detail) return;
  for (const [z, Z, X] of [[-35.6, -30.4, 142], [34.2, 39.2, 138.6]]) for (const y of detail > 1 ? [5.4, 9.4] : [5.4]) {
    block(out, 'steel', 127.4, z, X, Z, y, y + 0.5, NAVY, { bottom: true });
    for (const e of [z, Z]) panel(out, 'steel', [[127.4, y + 0.5, e], [X, y + 0.5, e], [X, y + 1.8, e], [127.4, y + 1.8, e]], [0, 0, e === z ? -1 : 1], NAVY, 0.2);
  }
}

/** Hill 16: standing room on concrete steps, deepest beside the Cusack Stand, with the screen on its white house. */
function hill(out, detail) {
  const c = [-76, -47], n = pick(detail, 2, 3, 5, 9), H = [...arc(c, 184, 270, n, 'h'), ...line(c, [-76, 48.5], [-1, 0], pick(detail, 1, 2, 4, 8), 'h', true)];
  const D = (p) => (p.p[1] > -47 ? 36 - (p.p[1] + 47) * 0.235 : 36), rows = pick(detail, 1, 2, 8, 26), d = (f) => (p) => 3.6 + (D(p) - 3.6) * f, y = (f) => (p) => 1 + (D(p) - 3.6) * 0.4 * f;
  const S = [];
  for (const i of range(rows)) { const [a, b] = [i / rows, (i + 1) / rows]; S.push([d(a), y(a)], [d(a), detail > 1 ? y(b) : y(a), () => dim(CON, 0.8)], [d(b), y(b), () => (i % 2 ? CON : lerp(CON, CON2, 0.35))]); }
  shell(out, 'concrete', H, [[3.6, -0.4], ...S], CON, true);
  shell(out, 'concrete', H, [[D, y(1)], [D, (p) => y(1)(p) + 1.3]], CON2, true);
  shell(out, 'concrete', H, [[(p) => D(p) + 0.4, -1.2], [(p) => D(p) + 0.4, (p) => y(1)(p) + 1.3], [D, (p) => y(1)(p) + 1.3]], CON);
  // Its low end beside the Hogan Stand and the stair house in the corner.
  const Z = 48.5, e = D({ p: [0, Z] });
  face(out, 'concrete', [[-76 - 3.6, -1.2, Z], [-76 - 3.6, 1, Z], [-76 - e, y(1)({ p: [0, Z] }) + 1.3, Z], [-76.4 - e, -1.2, Z]], [0, 0, 1], CON);
  block(out, 'concrete', -88, 56, -72, 80, -1.2, 9, CON, { topColor: CON2 });
  if (detail) {
    // The screen.
    block(out, 'clad', -97, 16.6, -88.4, 33.4, 3, 9.6, WHITE, { bottom: true });
    block(out, 'steel', -93.6, 17.4, -92, 32.6, 9.6, 17, DARK);
    if (detail > 1) { const F = facade([-88.4, 33.4], [0, -1]); for (const i of range(6)) flat(out, 'glass', F, 1 + i * 2.6, 3 + i * 2.6, 4.6, 6.6, 0.12, GLASS); }
    // Yellow stairs between the pens and the crash barriers across the steps.
    if (detail > 1) for (const p of along(H, 20, 12.6)) {
      const w = side(p), g = D(p), P = (q, o, h) => { const a = at(p, q); return [a[0] + w[0] * o, h, a[1] + w[1] * o]; }, Y = (q) => 1.12 + (q - 3.6) * 0.4 + ((g - 3.6) * 0.4) / rows;
      if (p.p[1] > 14 && p.p[1] < 36) continue;
      face(out, 'mark', [P(4.6, -0.7, Y(4.6)), P(4.6, 0.7, Y(4.6)), P(g - 1, 0.7, Y(g - 1)), P(g - 1, -0.7, Y(g - 1))], UP, YELLOW);
      if (detail > 2) for (const f of [0.18, 0.34, 0.5, 0.66, 0.82]) { const q = 3.6 + (g - 3.6) * f, h = Y(q) + 1; for (const o of [-4, 4]) { bar(out, 'steel', P(q, o - 1.6, h), P(q, o + 1.6, h), 0.14, STEEL, 3); for (const v of [-1.5, 1.5]) bar(out, 'steel', P(q, o + v, h - 1.1), P(q, o + v, h), 0.1, STEEL, 3); } }
    }
    // The floodlight mast behind the terrace.
    const [x, z] = [-103, -68.6];
    bar(out, 'steel', [x, 10, z], [x, 34, z], detail > 1 ? 0.9 : 1.2, STEEL, detail > 2 ? 8 : 3);
    slabOn(out, 'steel', facade([x + 0.6, z + 0.5], [0.64, -0.77]), [[-3.4, 31], [3.4, 31], [3.4, 37], [-3.4, 37]], -0.4, 0.1, LINE, STEEL);
  }
}

function build(out, detail) {
  field(out, detail);
  tiers(out, detail);
  roof(out, detail);
  structure(out, detail);
  outside(out, detail);
  towers(out, detail);
  hill(out, detail);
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
