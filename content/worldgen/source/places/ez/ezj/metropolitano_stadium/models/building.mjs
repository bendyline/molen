/**
 * Metropolitano Stadium, Madrid: Atlético's ground of 2017, a sunken oval bowl under a white pleated membrane that rises to the west over the
 * one stand kept from the athletics stadium of 1994, La Peineta, whose rim is a great concrete arch.
 *
 * Frame (footprint.json): origin in the middle of the pitch, +X runs along it to the south goal, -X to the north goal, +Z is the old west
 * stand, -Z the east. Y = 0 is the plaza; the pitch lies at -9 in a hole cut into the ground (`groundCutout`).
 * Plan: ovals (superellipses) read off an open orthophoto. `turn` 0 is west, 90 south, 180 east, 270 north; the ovals reach 3 m further
 * west than east. Heights: the seats from a photograph taken inside whose camera was solved from the pitch's lines, the old stand from
 * the public surface model, the roof from its shadow. The roof: outer red edge, ridge ring, 48 pleats, inner ring.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  opening,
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
  roof: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const CON = rgb('d5cfbf'),
  CON2 = rgb('b3ad9f'),
  STAND = rgb('aaa69c'),
  STAND2 = rgb('8f8b83'),
  DARK = rgb('3b3c3e'),
  SLOT = rgb('45433f'),
  FLOOR = rgb('b5b1a6'),
  SEAT = rgb('a92a34'),
  SEAT2 = rgb('9b242e'),
  AISLE = rgb('c9c6bf'),
  WHITE = rgb('eceeed'),
  FOLD = rgb('d9dcdc'),
  FOLD2 = rgb('f1f3f2'),
  LINING = rgb('c9bfa9'),
  LINING2 = rgb('b9ae97'),
  RIM = rgb('b01e2c'),
  BOX = rgb('c2b8a4'),
  LOUVRE = rgb('b9bec0'),
  LOUVRE2 = rgb('8f9698'),
  LAMP = rgb('f7f4e6'),
  STEEL = rgb('d8d5cb'),
  RAIL = rgb('9ba1a3'),
  GATE = rgb('dcdfe0'),
  GLASS = rgb('5f9aa3'),
  GLASS2 = rgb('46535c'),
  SCREEN = rgb('24262b'),
  LETTER = rgb('8d9294'),
  LINE = rgb('eef1ea'),
  TURF = rgb('3d7a35'),
  TURF2 = rgb('4d8c42'),
  EDGE = rgb('4c7f3d');

/** Pitch and terrace levels; where the new stands begin and end, in degrees from west. */
const LOW = -9,
  TERRACE = 7.7,
  CUT = 56;
/** The radius of an oval at a turn: half axes a along the pitch, w to the west and e to the east, k its squareness. */
const oval = (a, w, e, k) => (t) => { const [s, c] = [Math.sin(t * RAD), Math.cos(t * RAD)]; return Math.pow(Math.pow(Math.abs(s) / a, k) + Math.pow(Math.abs(c) / (c > 0 ? w : e), k), -1 / k); };
const EAVE = oval(144, 128.5, 121.5, 2.2),
  FRONT = oval(61, 43, 43, 6),
  MID = oval(77.5, 60, 60, 3.8),
  BACK = oval(90, 72, 72, 3.2),
  CLUB = oval(91.5, 74, 74, 3),
  TOP = oval(113, 97, 97, 2.5);
/** Heights that change round the oval: values every 22.5 degrees from west to east, the same on both sides. */
const round = (V) => (t) => { const f = Math.abs(((((t + 180) % 360) + 360) % 360) - 180) / 22.5, i = Math.min(7, Math.floor(f)), g = f - i, [a, b, c, d] = [V[Math.abs(i - 1)], V[i], V[i + 1], V[i < 7 ? i + 2 : 7]]; return b + (g * (c - a + g * (2 * a - 5 * b + 4 * c - d + g * (3 * b - 3 * c + d - a)))) / 2; };
const eaveY = round([42, 37, 27.5, 16.8, 12.2, 14, 16.8, 17, 16]),
  ridgeY = round([43.5, 41.5, 36.5, 31, 27.8, 29, 30.5, 31.2, 31.8]),
  topY = round([28, 28, 28, 27, 24.3, 25.5, 27, 28, 28.2]);
/** Turns from a to b, spaced as the pleats are. */
const turns = (n, a = 0, b = 360) => range(n + 1).map((i) => { const T = a + ((b - a) * i) / n, r = T * RAD; return Math.atan2(1.17 * Math.sin(r), Math.cos(r)) / RAD + 360 * Math.round((T - Math.atan2(1.17 * Math.sin(r), Math.cos(r)) / RAD) / 360); });
const way = (t) => [Math.sin(t * RAD), Math.cos(t * RAD)];
const spot = (R, t, y) => { const [s, c] = way(t), r = R(t); return [s * r, y, c * r]; };
/** A path on the oval R (scaled by f), its ways out running from the middle. */
const path = (R, T, f = 1) => T.map((t) => { const u = way(t), r = R(t) * f; return { p: [u[0] * r, u[1] * r], u, t }; });
/** A path whose depth 0 lies on R and depth `deep` on Q. */
const between = (R, Q, T, deep) => T.map((t) => { const u = way(t), [a, b] = [R(t), Q(t)]; return { p: [u[0] * a, u[1] * a], u: u.map((v) => (v * (b - a)) / deep), t }; });
/** A sheet between two rows of points, in triangles, turned the way `dir` points. */
function skin(out, slot, A, B, dir, color) {
  for (let i = 0; i + 1 < A.length; i++) {
    const c = typeof color === 'function' ? color(i) : color;
    face(out, slot, [A[i], A[i + 1], B[i + 1]], dir, c);
    face(out, slot, [A[i], B[i + 1], B[i]], dir, c);
  }
}
const DOWN = [0, -1, 0];

/** Roof: the red edge, the band up to the ridge ring, the pleats, the ring round the opening. */
function roof(out, detail) {
  const folds = pick(detail, 0, 24, 48, 48),
    n = pick(detail, 12, 24, 48, 96),
    ring = (a, w, e) => (T, y) => { const r = T * RAD, c = Math.cos(r); return [a * Math.sin(r), y, (c > 0 ? w : e) * c]; },
    RIDGE = ring(131, 115, 109), INNER = ring(74.4, 57.2, 51.4),
    level = (P) => Math.atan2(P[0], P[2]) / RAD,
    A = range(n + 1).map((i) => (360 * (i - (n === folds ? 0.5 : 0))) / n),
    eave = A.map((T) => { const P = RIDGE(T, 0), t = level(P); return spot(EAVE, t, eaveY(t)); }),
    ridge = A.map((T) => { const P = RIDGE(T, 0); return [P[0], ridgeY(level(P)), P[2]]; }),
    drop = (L, d) => L.map(([x, y, z]) => [x, y - d, z]);
  const Yi = 36.2;
  // Every pleat line is pulled down a little halfway to the edge.
  const mid = eave.map((p, i) => { const q = lerp(p, ridge[i], 0.55); return [q[0], q[1] + (detail > 2 ? (i % 2 ? 1.1 : -0.1) : 0.5), q[2]]; });
  if (detail < 2) skin(out, 'roof', eave, ridge, UP, WHITE);
  else for (const [P, Q] of [[eave, mid], [mid, ridge]]) skin(out, 'roof', P, Q, UP, (i) => (i % 2 ? FOLD2 : WHITE));
  if (detail) skin(out, 'shade', drop(eave, 0.1), drop(ridge, 0.1), DOWN, (i) => (detail > 1 && i % 2 ? LINING : LINING2));
  // The red tube along the edge.
  const e = eave.map(([x, y, z]) => { const l = Math.hypot(x, z); return { p: [x, z], u: [x / l, z / l], y }; }), h = detail ? 0.55 : 0.9;
  shell(out, 'clad', e, [[0.5, (p) => p.y - h], [0.5, (p) => p.y + h], [-0.4, (p) => p.y + h + 0.05]], RIM);
  if (detail > 1) shell(out, 'clad', e, [[-0.4, (p) => p.y - h - 0.2], [0.5, (p) => p.y - h]], RIM);
  if (!folds) {
    const inner = A.map((T) => INNER(T, Yi - 2));
    skin(out, 'roof', ridge, inner, UP, WHITE);
  } else {
    // Each pleat: two ridge lines from ring to ring and between them a valley that stops short of both.
    for (const i of range(folds)) {
      const [a, m, b] = [i - 0.5, i, i + 0.5].map((v) => (360 * v) / folds),
        up = (T) => { const P = RIDGE(T, 0); return [P[0], ridgeY(level(P)), P[2]]; },
        [O, Q, I, J] = [up(a), up(b), INNER(a, Yi), INNER(b, Yi)],
        o = up(m), v = INNER(m, 31.4), l = Math.hypot(o[0] - v[0], o[2] - v[2]),
        V = lerp(o, v, 9 / l), W = lerp(v, o, 5.5 / l);
      V[1] = o[1] - 2.6;
      W[1] = 31.4;
      for (const [slot, dir, d, c] of [['roof', UP, 0, [FOLD2, FOLD, WHITE, FOLD]], ['shade', DOWN, 0.06, [LINING2, LINING, LINING, LINING2]]]) {
        const [o2, q2, i2, j2, v2, w2] = drop([O, Q, I, J, V, W], d);
        if (n === folds) face(out, slot, [o2, q2, v2], dir, c[2]);
        else for (const k of [o2, q2]) face(out, slot, [k, [o[0], o[1] - d, o[2]], v2], dir, c[2]);
        face(out, slot, [i2, j2, w2], dir, c[3]);
        for (const [x, y, k] of [[o2, i2, 0], [q2, j2, 1]]) { face(out, slot, [x, v2, w2], dir, c[k]); face(out, slot, [x, w2, y], dir, c[k]); }
      }
    }
  }
  // The ring round the opening: a box with lamps, louvers standing on it.
  const L = A.map((T) => { const [x, , z] = ring(70, 53.7, 47.7)(T, 0), [X, , Z] = INNER(T, 0); return { p: [x, z], u: [(X - x) / 4, (Z - z) / 4] }; });
  shell(out, 'clad', L, [[0, 29.4], [0, 31, BOX], [0, 36.6]], LOUVRE, true);
  shell(out, 'clad', L, [[4.3, 35.8], [4.3, 36.6], [0, 36.6]], WHITE);
  if (detail) shell(out, 'clad', L, [[0.1, 31], [0.1, 36.6]], LOUVRE2);
  if (!detail) return;
  shell(out, 'shade', L, [[0, 29.4], [4, 29.4]], BOX);
  shell(out, 'clad', L, [[4, 29.4], [4, 31.4]], BOX);
  if (detail < 2) return;
  shell(out, 'mark', L, [[-0.15, 31], [-0.15, 31.7]], LAMP, true);
  for (const p of along(L, 0, detail > 2 ? 1.9 : 5.6)) { const w = side(p), q = (s, y) => [p.p[0] - p.u[0] * 0.14 + w[0] * s, y, p.p[1] - p.u[1] * 0.14 + w[1] * s], k = detail > 2 ? 0.42 : 1.2; face(out, 'clad', [q(-k, 31.8), q(k, 31.8), q(k, 36.5), q(-k, 36.5)], [-p.u[0], 0, -p.u[1]], LOUVRE2); }
  // Trusses from the walls out to the edge.
  for (const i of range(48)) {
    if (detail < 3 && i % 2) continue;
    const T = 7.5 * (i + 0.5), P = RIDGE(T, 0), t = level(P), west = Math.abs(t) < 50;
    const a = spot(EAVE, t, eaveY(t) - 0.9), b = [P[0], ridgeY(t) - 1.4, P[2]], c = spot(EAVE, t, (west ? ridgeY(t) - 6.5 : Math.min(ridgeY(t) - 5, 22)));
    const f = west ? 0.97 : 0.925;
    c[0] *= f; c[2] *= f;
    if (west) { bar(out, 'steel', a, b, 0.4, STEEL, 3); continue; }
    bar(out, 'steel', c, a, 0.42, STEEL, 3);
    bar(out, 'steel', c, b, 0.42, STEEL, 3);
    bar(out, 'concrete', [c[0], 15.4, c[2]], c, 1.1, CON, detail > 2 ? 6 : 4);
  }
}

/** The two lower tiers all round and the high one round north, east and south. */
function bowl(out, detail) {
  const n = pick(detail, 10, 28, 40, 96), T = turns(n), near = detail > 2,
    seat = (p, j, f = 0.5) => (detail > 1 && Math.floor(f * 11) % 2 ? SEAT2 : SEAT);
  const one = between(FRONT, MID, T, 17), two = between((t) => MID(t) - 1.5, BACK, T, 13.5);
  if (!detail) {
    shell(out, 'seats', one, [[0, LOW], [0, LOW + 1.7], [17, -1.5]], SEAT, true);
    shell(out, 'seats', two, [[0, -1.5], [0, 2.3, CON2], [13.5, TERRACE]], SEAT, true);
  } else {
    tier(out, one, detail, [0, LOW + 0.8], [17, -1.5], { rows: 21, seat, aisle: 11.5, wall: CON, parapet: 0.9, lip: 0.9 });
    shell(out, 'shade', one, [[16, -1.5], [18.5, -1.5]], CON2, true);
    tier(out, two, detail, [0, 1.3], [13.5, TERRACE], { rows: 14, seat, aisle: 11.5, wall: CON2, parapet: 2.6, lip: 1, soffit: 3 });
  }
  // The guests' level and the high tier; its rows run level and stop where the back wall comes down.
  const Q = turns(pick(detail, 7, 18, 27, 64), CUT + 4, 356 - CUT).map((t) => (t < CUT + 6 ? CUT : t > 354 - CUT ? 360 - CUT : t)),
    D = 23, [y0, y1] = [13.3, 28.4], up = between(CLUB, TOP, Q, D),
    deep = (p) => (D * (topY(p.t) - y0)) / (y1 - y0);
  shell(out, detail ? 'glass' : 'shade', up, [[-0.6, TERRACE], [-0.6, 12.3]], GLASS2, true);
  if (detail < 2) shell(out, 'seats', up, [[0, 12.3], [0, 14.1, CON2], [deep, topY]].map(([d, y, c]) => [d, y === topY ? (p) => topY(p.t) : y, c]), SEAT, true);
  else {
    const rows = detail > 2 ? 26 : 8, s = [[0, 12.3], [0, 14.1, CON2, 'concrete'], [0.3, 14.1, CON2, 'concrete'], [0.3, y0, CON2, 'concrete']];
    for (const j of range(rows)) {
      const [a, b] = [j / rows, (j + 1) / rows], g = Math.abs(a - 0.27) < 0.5 / rows, on = (p) => y0 + (y1 - y0) * b <= topY(p.t) + 0.45, c = g ? AISLE : Math.floor(a * 11) % 2 ? SEAT2 : SEAT;
      s.push([0.3 + (D - 0.3) * a, y0 + (y1 - y0) * b, (p) => on(p) && (g ? CON2 : dim(c, 0.72)), 'seats'], [0.3 + (D - 0.3) * b, y0 + (y1 - y0) * b, (p) => on(p) && c, 'seats']);
    }
    shell(out, 'seats', up, s, SEAT, true);
    for (const p of along(up, 0, near ? 10.5 : 21)) {
      const t = Math.atan2(p.p[0], p.p[1]) / RAD, f = Math.min(1, (topY(t) - y0) / (y1 - y0)) - 1 / 26, w = side(p),
        q = (g, e, h = 0.12) => { const d = 0.3 + (D - 0.3) * g; return [p.p[0] + p.u[0] * d + w[0] * e, y0 + (y1 - y0) * (g + 1 / rows) + h, p.p[1] + p.u[1] * d + w[1] * e]; };
      face(out, 'mark', [q(0, -0.6), q(0, 0.6), q(f, 0.6), q(f, -0.6)], UP, AISLE);
      if (near) face(out, 'mark', [q(0.29, 1.4, -0.4), q(0.29, 4, -0.4), q(0.29, 4, 1.9), q(0.29, 1.4, 1.9)], [-p.u[0], 0, -p.u[1]], DARK);
    }
  }
  shell(out, 'concrete', up, [[deep, (p) => topY(p.t) - 1.5], [deep, (p) => topY(p.t) + 1.1]], CON, true);
  if (detail < 2) return;
  // White seats spell the club's name along the east side and at the goals.
  for (const [text, t, size, step] of [['ATLETICO DE MADRID', 180, 4.4, 4.6], ['ATLETI', 90, 4.4, 5], ['ATLETI', 270, 4.4, 5]]) {
    const N = path((v) => MID(v) - 1.5, turns(96, t - 45, t + 45)), s = [0];
    for (let i = 0; i + 1 < N.length; i++) s.push(s[i] + Math.hypot(N[i + 1].p[0] - N[i].p[0], N[i + 1].p[1] - N[i].p[1]));
    [...text].forEach((c, i) => {
      if (c === ' ') return;
      const v = s[48] - (i - (text.length - 1) / 2) * step, j = s.findIndex((q) => q > v) - 1, f = (v - s[j]) / (s[j + 1] - s[j]), a = turns(96, t - 45, t + 45), g = a[j] + (a[j + 1] - a[j]) * f,
        [p] = between((q) => MID(q) - 1.5, BACK, [g], 13.5), w = side(p), k = Math.hypot(...p.u);
      write(out, 'mark', (x, y) => { const d = 3.4 + (y * 0.9) / k; return [p.p[0] + p.u[0] * d - w[0] * x, 1.3 + ((TERRACE - 1.3) * (d - 1.1)) / 12.4 + 0.95, p.p[1] + p.u[1] * d - w[1] * x]; }, c, size, LINE, UP, { weight: 0.2 });
    });
  }
}

/** The west stand of 1994: level rows bending gently to the field, cut off by the arch. */
const RAKE = 0.53, HALF = [[7.5, 93], [24.5, 92.5], [25.5, 91], [27.7, 81.5], [30.3, 69], [33.2, 49], [34.5, 33], [35.6, 5]];
const half = (y) => { let i = 0; while (i < HALF.length - 2 && HALF[i + 1][0] < y) i++; const [[a, u], [b, v]] = [HALF[i], HALF[i + 1]]; return u + ((v - u) * (y - a)) / (b - a); };
const seatZ = (x, y) => 70.5 + (y - 7.5) / RAKE - 6 * Math.pow(x / 92, 2);
const wallZ = (x) => 114.5 - 25 * Math.pow(Math.abs(x) / 88, 2.2);
function west(out, detail) {
  const rows = pick(detail, 2, 4, 12, 34), m = pick(detail, 2, 4, 6, 10), [y0, y1] = [8.6, 35.6],
    row = (y, h, back = 0, w = half(y)) => range(m + 1).map((i) => { const x = -w + (2 * w * i) / m; return [x, h, seatZ(x, y) + back]; });
  for (const j of range(rows)) {
    const [a, b] = [y0 + ((y1 - y0) * j) / rows, y0 + ((y1 - y0) * (j + 1)) / rows], c = detail > 1 && Math.floor((j * 11) / rows) % 2 ? SEAT2 : SEAT, w = half(b);
    if (detail < 2) { skin(out, 'seats', row(a, a), row(b, b), UP, c); continue; }
    skin(out, 'seats', row(a, j ? a : TERRACE, 0, w), row(a, b, 0, w), [0, 0, -1], dim(c, 0.72));
    skin(out, 'seats', row(a, b, 0, w), row(b, b, 0, w), UP, c);
  }
  // Its underside, stepped, and the raking beams.
  const under = pick(detail, 2, 3, 10, 18);
  for (const j of range(under)) {
    const [a, b] = [j, j + 1].map((k) => TERRACE + ((35.6 - TERRACE) * k) / under), w = half(b);
    const low = (y) => { const L = row(y, y - 1.7, 0, half(y)); return L; };
    if (detail < 2) skin(out, 'shade', low(a), low(b), [0, -1, 1], STAND2);
    else {
      skin(out, 'shade', row(a, a - 1.7, 0, w), row(b, a - 1.7, 0, w), DOWN, STAND2);
      skin(out, 'shade', row(b, a - 1.7, 0, w), row(b, b - 1.7, 0, w), [0, 0, 1], STAND);
    }
  }
  if (detail > 1) for (const i of range(detail > 2 ? 15 : 8)) {
    const x = -84 + (168 * i) / (detail > 2 ? 14 : 7);
    let top = 35.3;
    while (half(top) < Math.abs(x) + 0.6) top -= 0.1;
    const lo = 12, q = (y, s, d) => [x + s * 0.5, y - d, seatZ(x, y)];
    for (const s of [-1, 1]) face(out, 'concrete', [q(lo, s, 1.5), q(top, s, 1.5), q(top, s, 3.4), q(lo, s, 3.4)], [s, 0, 0], CON2);
    face(out, 'concrete', [q(lo, -1, 3.4), q(top, -1, 3.4), q(top, 1, 3.4), q(lo, 1, 3.4)], [0, -1, 0.5], CON2);
    if (detail > 2) face(out, 'mark', [0, 1].flatMap((k) => (k ? [q(top - 1, 1.3, -0.95), q(top - 1, -1.3, -0.95)] : [q(9.6, -1.3, -0.95), q(9.6, 1.3, -0.95)])), UP, AISLE);
  }
  // The arch: a deep concrete band along the rim, down to the terrace at both ends.
  const Y = pick(detail, [7.7, 24.5, 30.3, 35.6], [7.7, 24.5, 28.5, 32.5, 35.6], [7.7, 16, 24.5, 26, 28, 30.3, 32, 33.6, 35, 35.6], [7.7, 13, 19, 24.5, 25.5, 26.6, 27.7, 29, 30.3, 31.4, 32.4, 33.2, 34, 34.7, 35.2, 35.6]),
    C = [...Y.map((y) => [-half(y), y]), ...Y.slice().reverse().map((y) => [half(y), y])].map(([x, y]) => ({ p: [x, seatZ(x, y)], y })),
    N = C.map((c, i) => { const [a, b] = [C[Math.max(0, i - 1)].p, C[Math.min(C.length - 1, i + 1)].p], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { ...c, u: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }; });
  shell(out, 'concrete', N, [[0, (p) => p.y - 1.7], [1.5, (p) => p.y - 2.4], [1.5, (p) => p.y + 1.2], [0, (p) => p.y + 1.2]], CON);
  shell(out, 'concrete', N, [[0, (p) => p.y - 0.8], [0, (p) => p.y + 1.2]], CON, true);
}

/** Dark slots in staggered rows on a path at depth d, from y to Y. */
function slots(out, detail, L, d, y, Y, skip = () => false) {
  if (detail < 2) return;
  const near = detail > 2, dy = near ? 1.7 : 3.4;
  for (let k = 0, h = y; h < Y - 0.6; h += dy, k++) {
    const P = along(L, d, near ? 2.7 : 6.4);
    P.forEach((p, i) => {
      if ((i + k) % 2 || skip(p, h)) return;
      const w = side(p), e = near ? 1.25 : 1.9, H = near ? 0.36 : 0.6, q = (s, v) => [p.p[0] + p.u[0] * (d + 0.07) + w[0] * s, v, p.p[1] + p.u[1] * (d + 0.07) + w[1] * s];
      face(out, 'steel', [q(-e, h), q(e, h), q(e, h + H), q(-e, h + H)], [p.u[0], 0, p.u[1]], SLOT);
    });
  }
}
/** A flat patch on a path wall: `e` half its width. */
function patch(out, slot, p, d, e, y, Y, color) {
  const w = side(p), q = (s, v) => [p.p[0] + p.u[0] * d + w[0] * s, v, p.p[1] + p.u[1] * d + w[1] * s];
  face(out, slot, [q(-e, y), q(e, y), q(e, Y), q(-e, Y)], [p.u[0], 0, p.u[1]], color);
}

/** The walls of the new stands in three steps, and the terrace that joins them to the old one. */
function walls(out, detail) {
  const n = pick(detail, 8, 22, 36, 72), T = turns(n, CUT + 4, 356 - CUT).map((t) => (t < CUT + 5 ? CUT : t > 355 - CUT ? 360 - CUT : t)),
    all = [...(detail > 1 ? [44, 50] : [44]), ...T, ...(detail > 1 ? [310, 316] : [316])],
    foot = path(EAVE, all, 0.955), main = path(EAVE, T, 0.925), high = path(EAVE, T, 0.885), back = path(TOP, T);
  if (!detail) {
    shell(out, 'concrete', path(EAVE, T, 0.94), [[0, -1.2], [0, 16], [-9, 24.5]], CON);
    skin(out, 'concrete', [CUT, 0, -CUT].map((t) => spot(BACK, t, TERRACE)), [CUT, 0, -CUT].map((t) => spot(EAVE, t, TERRACE)).map(([x, y, z]) => [x * 0.94, y, z * 0.85]), UP, FLOOR);
    return;
  }
  shell(out, 'concrete', foot, [[0, -1.2], [0, 8.5], [-0.8, 8.5]], CON);
  shell(out, 'concrete', foot, [[-0.8, TERRACE], [-0.8, 8.5]], CON2, true);
  shell(out, 'concrete', main, [[4.4, TERRACE], [0, TERRACE, FLOOR], [0, 16], [-5.2, 16, FLOOR]], CON);
  shell(out, 'concrete', high, [[0, 16], [0, (p) => topY(p.t) + 1.1]], CON);
  shell(out, 'concrete', T.map((t) => { const u = way(t), a = EAVE(t) * 0.885, b = TOP(t); return { p: u.map((v) => v * a), u: u.map((v) => v * (b - a)), t }; }), [[0, (p) => topY(p.t) + 1.1], [1, (p) => topY(p.t) + 1.1]], CON2);
  // The terrace behind the second tier, under the old stand and out to the gaps.
  const G = turns(pick(detail, 4, 8, 14, 24), -CUT + 4, CUT - 4).map((t, i, A) => (i ? (i === A.length - 1 ? CUT : t) : -CUT));
  const edge = (t) => { const [s, c] = way(t); let r = EAVE(t) * 0.955; if (Math.abs(t) < 44) while (c * r > wallZ(s * r) - 0.4) r -= 0.2; return r; };
  skin(out, 'concrete', G.map((t) => spot(BACK, t, TERRACE)), G.map((t) => spot(edge, t, TERRACE)), UP, FLOOR);
  skin(out, 'shade', G.map((t) => spot(edge, t, -1.2)), G.map((t) => spot(edge, t, TERRACE)), [0, 0, 1], CON2);
  // Both ends of the new stands.
  for (const [t, s] of [[CUT, -1], [360 - CUT, 1]]) {
    const dir = [Math.cos(t * RAD) * s, 0, -Math.sin(t * RAD) * s], R = { a: () => CLUB(t) - 0.6, b: () => TOP(t), c: () => EAVE(t) * 0.885, d: () => EAVE(t) * 0.925 }, q = (k, y) => spot(R[k], t, y), y = topY(t) + 1.1;
    face(out, 'concrete', [q('a', TERRACE), q('a', 13), q('b', y), q('b', TERRACE)], dir, CON);
    face(out, 'concrete', [q('b', TERRACE), q('b', y), q('c', y), q('c', TERRACE)], dir, CON);
    face(out, 'concrete', [q('c', TERRACE), q('c', 16), q('d', 16), q('d', TERRACE)], dir, CON);
  }
  if (!detail) return;
  // Gates, the restaurant's long window on the east front, slots.
  const strip = path(EAVE, turns(pick(detail, 0, 3, 6, 12), 196, 218), 0.955);
  shell(out, 'glass', strip, [[0.1, 4.6], [0.1, 7.2]], GLASS);
  if (detail > 2) for (const p of along(strip, 0, 3)) patch(out, 'steel', p, 0.16, 0.08, 4.6, 7.2, GATE);
  const gates = path(EAVE, turns(detail > 1 ? 22 : 11, 66, 294), 0.955);
  if (detail > 1) gates.forEach((p, i) => { patch(out, 'clad', p, 0.1, i % 3 ? 3.6 : 1.6, 0.05, i % 3 ? 3.3 : 2.8, i % 3 ? GATE : SCREEN); if (detail > 2 && i % 3) for (const y of [1.1, 2.2]) patch(out, 'steel', p, 0.15, 3.6, y - 0.05, y + 0.05, LOUVRE2); });
  slots(out, detail, foot, 0, 4, 8.2, (p) => { const t = (Math.atan2(p.p[0], p.p[1]) / RAD + 360) % 360; return t > 194 && t < 220; });
  slots(out, detail, main, 0, 9, 15.6, (p, h) => Math.abs(p.p[0]) < 26 && p.p[1] < 0 && h > 10.4 && h < 14.4);
  slots(out, detail, high, 0, 17.4, 21.8);
  if (detail < 2) return;
  const front = (x) => -121.5 * 0.925 * Math.pow(1 - Math.pow(Math.abs(x) / (144 * 0.925), 2.2), 1 / 2.2);
  write(out, 'steel', (u, v) => [-u, 11.2 + v, front(u) - 0.3], 'METROPOLITANO', 2.6, LETTER, [0, 0, -1], { weight: 0.14 });
}

/** The slotted slabs before the old stand, stairs and round balconies between them. */
function slabs(out, detail) {
  const along2 = (a, b, n, back = 0) => range(n + 1).map((i) => { const x = a + ((b - a) * i) / n, s = 25 * 2.2 * Math.pow(Math.abs(x) / 88, 1.2) / 88 * Math.sign(x), l = Math.hypot(s, 1); return { p: [x, wallZ(x) - back], u: [s / l, 1 / l] }; });
  const wall = (L, y, Y, th) => {
    shell(out, 'concrete', L, [[0, y], [0, Y], [-th, Y], ], CON);
    if (detail) shell(out, 'concrete', L, [[-th, Math.max(y, Y - 14)], [-th, Y]], CON2, true);
    for (const [p, s] of [[L[0], -1], [L[L.length - 1], 1]]) gable(out, 'concrete', p, [[-th, y], [0, y], [0, Y], [-th, Y]], s, CON);
  };
  if (!detail) return wall(along2(-88.5, 88.5, 4), -1.2, 19, 1.2);
  const mid = along2(-46, 46, pick(detail, 2, 4, 8, 12));
  wall(mid, -1.2, 23, 1.2);
  const parts = [[54, 70, 20, 0], [70, 88.5, 14, 1.6]];
  for (const s of [-1, 1]) {
    for (const [a, b, Y, back] of parts) {
      const L = along2(...(s > 0 ? [a, b] : [-b, -a]), pick(detail, 1, 1, 2, 3), back);
      wall(L, -1.2, Y, 1.2);
      slots(out, detail, L, 0, 1.4, Y - 0.4, (p, h) => h < 3.4 && Math.abs(p.p[0]) % 9 < 4.5);
      if (detail > 1) for (const p of along(L, 0, 8)) patch(out, 'clad', p, 0.1, 1.7, 0.05, 3, GATE);
    }
    // The stairway between: dark, its floor and flights, a round balcony above.
    const [a, b] = s > 0 ? [46, 54] : [-54, -46], R = along2(a, b, 1, 7), F = along2(a, b, 1);
    shell(out, 'shade', R, [[0, -1.2], [0, 21]], DARK);
    shell(out, 'concrete', R, [[7, 0.35], [0, 0.35]], FLOOR);
    for (const y of detail > 1 ? [6.4, 12.2] : [12.2]) {
      shell(out, 'concrete', R, [[0, y - 0.5], [5.6, y - 0.5], [5.6, y + 0.6], [5.4, y + 0.6]], CON);
      shell(out, 'concrete', R, [[5.4, y], [0, y]], FLOOR);
    }
    const c = [((a + b) / 2) - s * 3.4, wallZ(50) + 0.6], k = pick(detail, 0, 5, 7, 12), D = [{ p: [c[0] - 6.4, c[1]], u: [-0.2, 0.1] }, ...arc(c, -88, 88, k, 'b', true, 1).map((q) => ({ ...q, u: [q.u[0] * 1.35, q.u[1] * 0.85] })), { p: [c[0] + 6.4, c[1]], u: [0.2, 0.1] }].slice(1, -1);
    shell(out, 'concrete', D, [[0, 11.7], [5.2, 11.7], [5.2, 12.4], [0, 12.4, FLOOR]], CON);
    if (detail > 1) { shell(out, 'steel', D, [[5.1, 12.4], [5.1, 13.4]], RAIL); shell(out, 'steel', D, [[5, 12.4], [5, 13.4]], RAIL, true); }
    if (detail > 2) for (const e of [0, 1]) { const x = (a + b) / 2 + (e ? 2 : -2), z = wallZ(50) - 3; for (const g of range(8)) block(out, 'concrete', x - 1.7, z - 2.6 + g * 0.62, x + 1.7, z - 2 + g * 0.62, 0.35, 5.6 - g * 0.72, CON2); }
  }
  slots(out, detail, mid, 0, 1.4, 22.6, (p, h) => (h < 3.4 && Math.abs(p.p[0]) % 9 < 4.5) || (h > 17.6 && h < 21.4 && Math.abs(p.p[0]) < 33));
  if (detail > 1) {
    for (const p of along(mid, 0, 9)) patch(out, 'clad', p, 0.1, 1.7, 0.05, 3, GATE);
    write(out, 'steel', (u, v) => [u, 17.9 + v, 114.85 - 25 * Math.pow(Math.min(1, Math.abs(u) / 88), 2.2) + 0.02 * Math.abs(u)], 'METROPOLITANO', 3.2, LETTER, [0, 0, 1], { weight: 0.14 });
  }
}

/** On the plaza: the low walls that part it, round kiosks, the letters and the flag. */
function plaza(out, detail) {
  if (detail) for (const [a, b] of [[-147, -112], [112, 148]]) {
    block(out, 'concrete', a, 83.5, b, 89.5, -1.2, 5.6, CON);
    if (detail < 2) continue;
    for (const [z, u] of [[89.5, 1], [83.5, -1]]) slots(out, detail, [{ p: [u > 0 ? a : b, z], u: [0, u] }, { p: [u > 0 ? b : a, z], u: [0, u] }], 0, 1.6, 5.3);
  }
  if (!detail) return;
  const small = [-76, -45, -14.2, 16.3, 47.8, 77.8].map((x) => [x, 139.2, 4.4, 4.2, 0]),
    big = [[107.7, 141, 9, 4.6, 0], [-106.7, 141, 9, 4.6, 0], [155.6, 118, 9, 4.6, 0], [-143.2, 143, 8.4, 6.6, 1], [-158.2, 111, 6, 4.4, 0]];
  for (const [x, z, r, h, glazed] of [...small, ...big]) {
    const L = arc([x, z], 0, 360, pick(detail, 0, r > 5 ? 6 : 4, r > 5 ? 12 : 7, r > 5 ? 24 : 16), 'd', true, r);
    const f = (v) => 1 + v / r;
    if (glazed) shell(out, 'glass', L, [[1, -1.2], [1, h]], GLASS);
    else shell(out, 'clad', L, [[1, -1.2], [1, h - 1.4, CON], [f(0.15), h - 1.4], [f(0.15), h - 0.2, RIM]], RIM);
    face(out, 'concrete', L.slice(1).map((p) => on(p, 1, h - 0.4)), UP, FLOOR);
    if (detail > 1 && !glazed) { shell(out, 'steel', L, [[1, h - 0.2], [1, h + 0.7]], RAIL); shell(out, 'steel', L, [[f(-0.12), h - 0.4], [f(-0.12), h + 0.7]], RAIL, true); }
    if (detail > 2 && !glazed) for (const q of range(3)) { const p = L[(q * 2 + 21) % 24 % (L.length - 1)]; const w = side(p), a = on(p, f(0.1), 0), m = r * 0.17; face(out, 'steel', [[a[0] - w[0] * m, 1, a[2] - w[1] * m], [a[0] + w[0] * m, 1, a[2] + w[1] * m], [a[0] + w[0] * m, 2.6, a[2] + w[1] * m], [a[0] - w[0] * m, 2.6, a[2] - w[1] * m]], [p.u[0], 0, p.u[1]], SCREEN); }
  }
  if (detail < 2) return;
  // ATLETI, set up as tall letters by the northwest gate, and the striped flag at the southwest.
  const k = [0.5, 0.866], o = [-140.2, 124.5];
  for (const s of [-1, 1]) write(out, 'clad', (u, v) => [o[0] + s * k[0] * u - s * k[1] * 0.35, 0.6 + v, o[1] + s * k[1] * u + s * k[0] * 0.35], s > 0 ? 'ATLETI' : 'ITELTA', 3.2, s > 0 ? RIM : GATE, [-k[1] * s, 0, k[0] * s], { weight: 0.2 });
  const m = [o[0], o[1]];
  face(out, 'steel', [[-7.6, -0.8], [7.6, -0.8], [7.6, 0.8], [-7.6, 0.8]].map(([u, v]) => [m[0] + k[0] * u - k[1] * v, 0.55, m[1] + k[1] * u + k[0] * v]), UP, SCREEN);
  for (const s of [-1, 1]) face(out, 'steel', [[-7.6, 0], [7.6, 0], [7.6, 0.55], [-7.6, 0.55]].map(([u, y]) => [m[0] + k[0] * u - k[1] * 0.8 * s, y, m[1] + k[1] * u + k[0] * 0.8 * s]), [-k[1] * s, 0, k[0] * s], SCREEN);
  bar(out, 'steel', [122, 0, 112.5], [122, 30, 112.5], 0.45, STEEL, 6);
  for (const i of range(7)) for (const s of [-1, 1]) face(out, 'clad', [[0.3, 17.5], [7.6, 17.5], [7.6, 29.4], [0.3, 29.4]].map(([u, y], j) => [122 + u * 0.5, (y > 20 ? 17.5 + 1.7 * (i + 1) : 17.5 + 1.7 * i) - (u > 1 ? 2.4 : 0), 112.5 - u * 0.86]), [0.86 * s, 0, 0.5 * s], i % 2 ? GATE : RIM);
}

function build(out, detail) {
  pitch(out, detail, { y: LOW + 0.1, hx: 52.5, hz: 34, stripes: 14, apron: turns(pick(detail, 12, 28, 40, 96), 30, 390).slice(1).map((t) => { const p = spot(FRONT, t, 0); return [p[0], p[2]]; }) });
  bowl(out, detail);
  west(out, detail);
  walls(out, detail);
  slabs(out, detail);
  roof(out, detail);
  plaza(out, detail);
  if (detail > 1) for (const [x, z, s] of [[-52, -44, 1], [52, -44, 1]]) block(out, 'clad', x - 5, z - 0.5, x + 5, z + 0.5, 24.8, 29.2, SCREEN, { bottom: true });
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
