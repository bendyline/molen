/**
 * San Mamés, Bilbao: Athletic's ground of 2013, an oval bowl of red seats behind five overhanging bands of twisted white fins, under a dark
 * cornice and a white membrane roof that falls to a ring of trusses and lifts again to the opening (drawn in over the pitch in 2016).
 *
 * Frame (footprint.json): origin in the middle of the pitch, +X runs along it to the southeast, toward the city, -X to the river bank,
 * +Z is southwest, -Z northeast. Y = 0 is the street; the pitch lies at -8 in a hole cut into the ground (`groundCutout`).
 * Plan: superellipses about a point 1.5 m northwest of the origin, read off an open orthophoto. `t` runs from 0 at +Z through 90 at +X.
 * Heights: an open aerial photograph whose camera was solved from the school beside the stadium and the truss ring, a photograph from the
 * pitch for the tiers, and the shadow of the opening. Facade depths `d` count from the rim, negative inward.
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
  roof: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.5 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const CON = rgb('77777b'),
  CON2 = rgb('5d5e63'),
  DARK = rgb('2f3034'),
  WALL = rgb('3b3c42'),
  FLOOR = rgb('8e8e8f'),
  SEAT = rgb('bf2b33'),
  SEAT2 = rgb('af242d'),
  FASCIA = rgb('a8141f'),
  AISLE = rgb('6b6b70'),
  WHITE = rgb('e9ecec'),
  WHITE2 = rgb('dde2e4'),
  LINING = rgb('d3d5d2'),
  LINING2 = rgb('c6c9c6'),
  FIN = rgb('e3e6e8'),
  FIN2 = rgb('c3c8cc'),
  BAND = rgb('c9cdd1'),
  BEHIND = rgb('413c3a'),
  CORNICE = rgb('3a424e'),
  CORNICE2 = rgb('343b46'),
  COLUMN = rgb('41434c'),
  GATE = rgb('a29c91'),
  GATE2 = rgb('8d877d'),
  RED = rgb('c01822'),
  SCREEN = rgb('26282e'),
  SCREEN2 = rgb('34373f'),
  STEEL = rgb('cbb9a4'),
  LINE = rgb('eef1ea'),
  TURF = rgb('3d7a35'),
  TURF2 = rgb('4d8c42'),
  EDGE = rgb('4c7f3d');

const LOW = -8,
  CX = -1.5;
/** The radius of a superellipse of half axes a along and b across the pitch, k its squareness, at a turn. */
const oval = (a, b, k) => (t) => Math.pow(Math.pow(Math.abs(Math.sin(t * RAD)) / a, k) + Math.pow(Math.abs(Math.cos(t * RAD)) / b, k), -1 / k);
const RIM = oval(118.2, 95.5, 2.8),
  EAVE = oval(110, 87.4, 2.9),
  FOLD1 = oval(95.3, 73.5, 3),
  FOLD2 = oval(80, 59, 3.3),
  RING = oval(60, 40.2, 5),
  OPEN = oval(41.7, 27, 2.4),
  FRONT = oval(60.5, 41, 9),
  MID = oval(77.5, 57.5, 5),
  HIGH = oval(75, 55.2, 5),
  BACK = oval(102.8, 82, 3.1);
/** The five bands of fins from the top down: [top, bottom] heights; each stands 2 m further in than the one above. */
const BANDS = [[28.2, 23.3], [23.3, 18.3], [18.3, 13.3], [13.3, 8.3], [8.3, 3.4]];

const way = (t) => [Math.sin(t * RAD), Math.cos(t * RAD)];
const turns = (n, a = 0, b = 360) => range(n + 1).map((i) => { const T = a + ((b - a) * i) / n, r = T * RAD, t = Math.atan2(1.2 * Math.sin(r), Math.cos(r)) / RAD; return t + 360 * Math.round((T - t) / 360); });
const spot = (R, t, y) => { const [s, c] = way(t), r = R(t); return [CX + s * r, y, c * r]; };
/** A path on an oval whose ways out stand square to it. */
const path = (R, T) => T.map((t) => { const a = spot(R, t - 0.5, 0), b = spot(R, t + 0.5, 0), l = Math.hypot(b[0] - a[0], b[2] - a[2]), p = spot(R, t, 0); return { p: [p[0], p[2]], u: [(a[2] - b[2]) / l, (b[0] - a[0]) / l], t }; });
/** A path whose depth 0 lies on R and depth `deep` on Q. */
const between = (R, Q, T, deep) => T.map((t) => { const u = way(t), [a, b] = [R(t), Q(t)]; return { p: [CX + u[0] * a, u[1] * a], u: u.map((v) => (v * (b - a)) / deep), t }; });
/** A sheet between two rows of points, in triangles, turned the way `dir` points. */
function skin(out, slot, A, B, dir, color) {
  for (let i = 0; i + 1 < A.length; i++) {
    const c = typeof color === 'function' ? color(i) : color;
    face(out, slot, [A[i], A[i + 1], B[i + 1]], dir, c);
    face(out, slot, [A[i], B[i + 1], B[i]], dir, c);
  }
}
const DOWN = [0, -1, 0];
/** A point beside a path point: `d` out, `e` along. */
const P = (p, d, e, y) => { const w = side(p); return [p.p[0] + p.u[0] * d + w[0] * e, y, p.p[1] + p.u[1] * d + w[1] * e]; };

function bowl(out, detail) {
  const n = pick(detail, 12, 24, 32, 96), T = turns(n), near = detail > 2,
    seat = (p, j, f = 0.5) => (detail > 1 && Math.floor(f * 13) % 2 ? SEAT2 : SEAT);
  const one = between(FRONT, MID, T, 17), two = between(HIGH, BACK, T, 27.5);
  if (!detail) {
    shell(out, 'seats', one, [[0, LOW], [0, -6.8, CON2], [17, 0.3]], SEAT, true);
    shell(out, 'seats', two, [[4, 0.3], [0, 1.4, WALL], [0, 6.4, FASCIA], [27.5, 25.4]], SEAT, true);
    return;
  }
  tier(out, one, detail, [0, -7.2], [17, 0.3], { rows: 22, seat, aisle: 13, vom: 0, wall: CON2, parapet: 0.8, lip: 0.8 });
  // The concourse at street level, the short middle tier over it and its rooms.
  shell(out, 'concrete', one, [[17, 0.3], [28, 0.3]], FLOOR, true);
  shell(out, 'glass', two, [[10, 0.3], [10, 5]], DARK, true);
  if (detail > 1) tier(out, two, detail, [0, 2.4], [3.4, 3.8], { rows: 3, seat, aisle: 0, wall: FASCIA, parapet: 1, lip: 0.2, soffit: 10 });
  if (detail > 1) shell(out, 'concrete', two, [[3.4, 3.8], [10, 3.8]], FLOOR, true);
  tier(out, two, detail, [0, 6.4], [27.5, 25.4], { rows: 34, seat, aisle: 13, vom: near ? 26 : 0, vf: 0.24, wall: FASCIA, parapet: detail > 1 ? 1.1 : 5, lip: 0.3, soffit: detail > 1 ? 10 : 0 });
  if (detail < 2) return;
  // White seats spell the club's name on the river side.
  const N = between(FRONT, MID, turns(60, 140, 220), 17), s = [0];
  for (let i = 0; i + 1 < N.length; i++) s.push(s[i] + Math.hypot(N[i + 1].p[0] - N[i].p[0], N[i + 1].p[1] - N[i].p[1]));
  [...'ATHLETIC'].forEach((c, i) => {
    const v = s[30] - (i - 3.5) * 6.4, j = s.findIndex((q) => q > v) - 1, f = (v - s[j]) / (s[j + 1] - s[j]), [p] = between(FRONT, MID, [N[j].t + (N[j + 1].t - N[j].t) * f], 17), w = side(p), k = Math.hypot(...p.u);
    write(out, 'mark', (x, y) => { const d = 6 + (y * 0.92) / k; return [p.p[0] + p.u[0] * d - w[0] * x, -7.2 + (7.5 * (d - 1.1)) / 15.9 + (near ? 0.8 : 1.5), p.p[1] + p.u[1] * d - w[1] * x]; }, c, 5.4, LINE, UP, { weight: 0.2 });
  });
}

/** Roof: the dark cornice up from the rim, the white membrane down to the truss ring and up to the opening, the trusses under it. */
function roof(out, detail) {
  const n = pick(detail, 12, 24, 48, 144), T = turns(n),
    row = (R, y) => T.map((t) => spot(R, t, y)),
    stripe = (a, b) => (i) => (detail > 1 && i % 2 ? b : a);
  const lines = detail ? [row(EAVE, 34.4), row(FOLD1, 33.7), row(FOLD2, 32.1), row(RING, 29.5), row(OPEN, 33)] : [row(EAVE, 34.4), row(RING, 29.5), row(OPEN, 33)];
  skin(out, 'clad', row(RIM, 28.6), row(EAVE, 34.2), UP, stripe(CORNICE, CORNICE2));
  const rim = path(RIM, turns(pick(detail, 12, 24, 48, 96)));
  if (detail) shell(out, 'clad', rim, [[-0.9, 28.2], [0.15, 28.2], [0.15, 28.7], [-0.5, 28.95]], FIN);
  if (detail) skin(out, 'clad', row((t) => EAVE(t) + 0.3, 34), row((t) => EAVE(t) - 0.1, 34.7), UP, WHITE);
  for (let k = 0; k + 1 < lines.length; k++) {
    const low = [lines[k], lines[k + 1]].map((L) => L.map(([x, y, z]) => [x, y - 0.08, z]));
    skin(out, 'roof', lines[k], lines[k + 1], UP, stripe(WHITE, WHITE2));
    if (detail) skin(out, 'shade', ...low, DOWN, stripe(LINING, LINING2));
  }
  // The wall behind the last row, up to the roof.
  shell(out, 'shade', between(BACK, EAVE, turns(pick(detail, 12, 24, 40, 96)), 1), [[0, 25.4], [0, 33.9]], WALL, true);
  if (!detail) return;
  const open = path(OPEN, turns(pick(detail, 0, 24, 48, 96)));
  shell(out, 'clad', open, [[0, 32.8], [0, 33.4]], WHITE, true);
  shell(out, 'clad', open, [[0.5, 33], [0.5, 33.4], [0, 33.4]], WHITE);
  // The ring and the cantilevers that carry it.
  const m = pick(detail, 0, 12, 20, 44), S = turns(m * 2), top = S.map((t) => spot(RING, t, 28.9)), low = S.map((t) => spot((v) => RING(v) + 1, t, 18.8)), w = pick(detail, 0, 1.4, 0.8, 0.6);
  for (const i of range(m * 2)) {
    bar(out, 'steel', low[i], low[i + 1], w, STEEL, detail > 2 ? 4 : 3);
    if (detail > 1) bar(out, 'steel', top[i], top[i + 1], w * 0.8, STEEL, 3);
    bar(out, 'steel', i % 2 ? top[i] : low[i], i % 2 ? low[i + 1] : top[i + 1], w * 0.8, STEEL, 3);
  }
  if (detail < 2) return;
  for (const i of range(m)) {
    const t = S[i * 2], a = spot((v) => RING(v) + 1, t, 18.8), b = spot(BACK, t, 27.2), c = [spot(RING, t, 28.9), spot(FOLD2, t, 31.4), spot(FOLD1, t, 33), spot(BACK, t, 33.4)],
      g = detail > 2 ? 5 : 3, B = seg(a, b, g), up = (f) => { const k = Math.min(2, Math.floor(f * 3)); return lerp(c[k], c[k + 1], f * 3 - k); }, A = range(g + 1).map((k) => up(k / g));
    bar(out, 'steel', a, b, w * 0.9, STEEL, 3);
    for (const k of range(g)) { bar(out, 'steel', B[k], up((k + 0.5) / g), w * 0.55, STEEL, 3); bar(out, 'steel', up((k + 0.5) / g), B[k + 1], w * 0.55, STEEL, 3); }
    if (detail > 2) bar(out, 'steel', c[0], c[1], w * 0.6, STEEL, 3);
  }
  // Two screens hang at the ends.
  for (const s of [-1, 1]) block(out, 'clad', CX + s * 57.5 - 0.6, -7, CX + s * 57.5 + 0.6, 7, 20.2, 26.6, SCREEN, { bottom: true });
}

/** The great windows in the facade: red frames from a to b in plan, two bands high; `k` the bands they take. */
const WINDOWS = [{ a: [115.1, 11.2], b: [115.1, -3.2], y: [8, 18], k: [2, 3], grid: 0 }, { a: [-116.6, 0], b: [-115.1, 33], y: [13, 22.8], k: [1, 2], grid: 1 }];
function windows(out, detail) {
  for (const { a, b, y: [y, Y], grid } of WINDOWS) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), F = facade(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]), f = 0.9;
    stud(out, 'clad', F, 0, l, y, Y, -8, 0, RED, { bottom: true });
    flat(out, 'glass', F, f, l - f, y + f, Y - f, 0.1, grid ? SCREEN2 : SCREEN);
    if (detail < 2) continue;
    // The frame stands out round the glass.
    for (const [p, q, h, H] of [[0, l, y, y + f], [0, l, Y - f, Y], [0, f, y + f, Y - f], [l - f, l, y + f, Y - f]]) stud(out, 'clad', F, p, q, h, H, 0, 0.9, RED, { bottom: true });
    if (grid) for (const i of range(detail > 2 ? 15 : 7)) flat(out, 'steel', F, ((i + 1) * l) / (detail > 2 ? 16 : 8) - 0.08, ((i + 1) * l) / (detail > 2 ? 16 : 8) + 0.08, y + f, Y - f, 0.2, CON);
    if (grid) for (const h of [1, 2]) flat(out, 'steel', F, f, l - f, y + (h * (Y - y)) / 3 - 0.1, y + (h * (Y - y)) / 3 + 0.1, 0.26, CON);
  }
}
const inWindow = (p, k) => WINDOWS.some((w) => { const s = [w.b[0] - w.a[0], w.b[1] - w.a[1]], l = Math.hypot(...s), v = [p.p[0] - w.a[0], p.p[1] - w.a[1]], f = (v[0] * s[0] + v[1] * s[1]) / l; return w.k.includes(k) && Math.sign(p.p[0]) === Math.sign(w.a[0]) && f > -0.6 && f < l + 0.6 && Math.abs(v[0]) < 20; });

function outside(out, detail) {
  const n = pick(detail, 16, 32, 48, 96), L = path(RIM, turns(n)), foot = -12.2;
  if (!detail) {
    shell(out, 'clad', L, [[foot, -1.2], [foot, 3.4, COLUMN], [-9, 3.4, DARK], [0, 28.6, BAND]], BAND);
    return;
  }
  // The wall behind the fins steps in from band to band; from far off it carries the fins' mean color.
  const prof = [[foot, -1.2], [foot, 3.4]];
  BANDS.slice().reverse().forEach(([top, low], i) => { const d = -2 * (4 - i); prof.push([d - (detail > 1 ? 2 : 1), low, DARK], [d - (detail > 1 ? 1.1 : 0), top, detail > 1 ? BEHIND : BAND, detail > 1 ? 'glass' : 'clad']); });
  if (detail > 1) prof.push([-0.9, 28.2, DARK]);
  else prof.push([0, 28.6, BAND, 'clad']);
  shell(out, 'shade', L, prof, COLUMN);
  if (detail < 2) return windows(out, detail);
  const m = detail > 2 ? 288 : 132;
  BANDS.forEach(([top, low], k) => {
    const N = path(RIM, turns(m).slice(0, -1).map((t) => t + 0.6));
    N.forEach((p, i) => {
      if (inWindow(p, k)) return;
      const q = N[(i + 1) % m], e = (Math.hypot(at(q, -2 * k)[0] - at(p, -2 * k)[0], at(q, -2 * k)[1] - at(p, -2 * k)[1]) / 2) * 0.96, d = -2 * k,
        [a, b, c, g] = [P(p, d, -e, top - 0.08), P(p, d, e, top - 0.08), P(p, d - 0.1, 0, low + 0.1), P(p, d - 1.6, 0, low + 0.1)];
      face(out, 'clad', [a, b, c], [p.u[0], -0.1, p.u[1]], FIN);
      const w = side(p);
      face(out, 'clad', [a, c, g], [-w[0], 0, -w[1]], FIN2);
    });
    if (detail > 2) shell(out, 'steel', L, [[-2 * k - 1.1, top - 0.1], [-2 * k + 0.1, top - 0.1], [-2 * k + 0.1, top + 0.05]], FIN);
  });
  // The street floor: leaning dark columns, gates between them, red doorways.
  const c = detail > 2 ? 92 : 46, G = path(RIM, turns(c));
  G.slice(0, -1).forEach((p, i) => {
    const w = side(p), o = 0.45, y = 3.4, d = foot;
    for (const s of [-1, 1]) face(out, 'steel', [P(p, d, s * o, 0), P(p, d + 0.5, s * o, 0), P(p, d + 1.7, s * o, y), P(p, d, s * o, y)], [w[0] * s, 0, w[1] * s], COLUMN);
    face(out, 'steel', [P(p, d + 0.5, -o, 0), P(p, d + 0.5, o, 0), P(p, d + 1.7, o, y), P(p, d + 1.7, -o, y)], [p.u[0], 0, p.u[1]], COLUMN);
  });
  const H = path(RIM, turns(c).slice(0, -1).map((t, i, A) => (t + (i + 1 < c ? A[i + 1] : 360)) / 2));
  H.forEach((p, i) => {
    const q = G[i], e = Math.hypot(at(G[i + 1], foot)[0] - at(q, foot)[0], at(G[i + 1], foot)[1] - at(q, foot)[1]) / 2 - 0.7, red = i % 23 === 5;
    face(out, 'clad', [P(p, foot + 0.12, -e, 0.05), P(p, foot + 0.12, e, 0.05), P(p, foot + 0.12, e, 3), P(p, foot + 0.12, -e, 3)], [p.u[0], 0, p.u[1]], red ? RED : i % 5 === 2 ? SCREEN2 : GATE);
    if (detail > 2 && !red) for (const k of [-1, 0, 1]) face(out, 'steel', [P(p, foot + 0.2, k * e * 0.5 - 0.06, 0.05), P(p, foot + 0.2, k * e * 0.5 + 0.06, 0.05), P(p, foot + 0.2, k * e * 0.5 + 0.06, 3), P(p, foot + 0.2, k * e * 0.5 - 0.06, 3)], [p.u[0], 0, p.u[1]], GATE2);
  });
  windows(out, detail);
}

function build(out, detail) {
  pitch(out, detail, { y: LOW + 0.1, hx: 52.5, hz: 34, stripes: 16, apron: turns(pick(detail, 12, 24, 40, 96), 30, 390).slice(1).map((t) => { const p = spot(FRONT, t, 0); return [p[0], p[2]]; }) });
  bowl(out, detail);
  roof(out, detail);
  outside(out, detail);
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
