/**
 * Camp Nou, Barcelona: the largest stadium in Europe, as it stands in the middle of its rebuilding, an open oval bowl with its pitch sunk
 * eight meters below the street and three balconies running round the outside.
 *
 * Frame (footprint.json): origin in the middle of the pitch, +X runs along it to the south goal (Gol Sud), -X to the north goal,
 * +Z is the Tribuna, -Z the Lateral. Y = 0 is the esplanade; the pitch lies at -8 in a hole cut into the ground (`groundCutout`).
 * Plan: `ring`, an oval of eight arcs fitted to the mapped tiers; every line of the building is a parallel of it, their distances
 * read off the open 2026 orthophoto. Heights: two open photographs whose cameras were solved, one from inside, one from the esplanade.
 * The model shows the third tier closed all round in bare concrete and no roof: the roof is to come in 2027-28 (see spec limitations).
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
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const CON = rgb('c3beb3'),
  CON2 = rgb('a09c93'),
  BARE = rgb('d3d0c8'),
  EDGING = rgb('dcdad3'),
  SOFFIT = rgb('958d81'),
  DARK = rgb('4a4b4d'),
  FLOOR = rgb('a5a29b'),
  GARNET = rgb('80495a'),
  PLUM = rgb('6d5069'),
  BLUE = rgb('52699a'),
  AISLE = rgb('b9b7b0'),
  STEEL = rgb('34373b'),
  RAIL = rgb('7f9aa4'),
  GLASS = rgb('46535c'),
  RED = rgb('8e4a48'),
  RED2 = rgb('a96a62'),
  COVER = rgb('2f4d8f'),
  BOX = rgb('b9b3a6'),
  LINE = rgb('eef1ea'),
  TURF = rgb('3d7a35'),
  TURF2 = rgb('4d8c42'),
  EDGE = rgb('5d8a48');

/** Pitch level; the storeys' slab tops and where the struts under each slab land. */
const LOW = -8,
  STOREYS = [[14.8, 8.4], [24.5, 17.6], [34.3, 27.4]];
/** The oval: arcs of radius 321 along the pitch, 107 behind the goals and 13.5 at the corners; `n` steps in each half side, corner and half end. */
const ARC = [[[0, -261.2], 321, 0, 11.4], [[60.8, 40.23], 13.5, 11.4, 64.52], [[-23.6, 0], 107, 64.52, 90]];
const ring = (n) => {
  const Q = ARC.flatMap(([c, r, a, b], j) => range(n[j]).map((i) => { const t = (a + ((b - a) * i) / n[j]) * RAD; return { p: [c[0] + r * Math.sin(t), c[1] + r * Math.cos(t)], u: [Math.sin(t), Math.cos(t)], t: t / RAD, k: j }; }));
  const flip = (sx, sz) => (q) => ({ ...q, p: [q.p[0] * sx, q.p[1] * sz], u: [q.u[0] * sx, q.u[1] * sz] });
  const end = { p: [83.4, 0], u: [1, 0], t: 90, k: 2 }, back = (L, e) => [e, ...L.slice(1).reverse()];
  const one = [...Q, ...back(Q, end).map(flip(1, -1))], two = [...one.map(flip(-1, -1))];
  return [...one, ...two, one[0]].map((q) => ({ ...q, p: [q.p[0] + 0.4, q.p[1] + 0.3] }));
};
const rings = [[1, 2, 1], [1, 3, 2], [2, 4, 2], [3, 8, 5]].map((n) => ring(n));
/** The front of the lowest tier follows the field instead, nearly square at the corners. */
const front = ({ t, u }) => {
  const s = [u[0] < 0 ? -1 : 1, u[1] < 0 ? -1 : 1];
  let q;
  if (t <= 11.4) q = [(56 * t) / 11.4, 43 - 4.4 * Math.pow(t / 11.4, 2)];
  else if (t >= 64.52) { const v = (90 - t) / 25.48; q = [60 - 1.6 * Math.pow(v, 2), 35 * v]; }
  else { const w = ((t - 11.4) / 53.12) * 90 * RAD; q = [56 + 2.4 * Math.sin(w), 35 + 3.6 * Math.cos(w)]; }
  return [q[0] * s[0], q[1] * s[1]];
};
const DEEP = 18;
const lowest = (L) => L.map((q) => { const f = front(q), b = at(q, 1); return { ...q, p: f, u: [(b[0] - f[0]) / DEEP, (b[1] - f[1]) / DEEP] }; });
/** A part of the oval round +Z or +X between two angles. */
const part = (j, a, b, n) => range(n + 1).map((i) => { const [c, r] = ARC[j], t = (a + ((b - a) * i) / n) * RAD; return { p: [c[0] + r * Math.sin(t) + 0.4, c[1] + r * Math.cos(t) + 0.3], u: [Math.sin(t), Math.cos(t)] }; });
const P = (p, d, e, y) => { const w = side(p), a = at(p, d); return [a[0] + w[0] * e, y, a[1] + w[1] * e]; };

/** A box standing across the ring: `e` half its width. */
function cell(out, slot, p, d, D, e, y, Y, color, { top = true, back = true, ends = true, bottom = false } = {}) {
  const w = side(p), n = [p.u[0], 0, p.u[1]], q = (a, b, h) => P(p, a, b, h);
  face(out, slot, [q(D, -e, y), q(D, e, y), q(D, e, Y), q(D, -e, Y)], n, color);
  if (back) face(out, slot, [q(d, -e, y), q(d, e, y), q(d, e, Y), q(d, -e, Y)], n.map((v) => -v), color);
  if (ends) for (const s of [-1, 1]) face(out, slot, [q(d, s * e, y), q(D, s * e, y), q(D, s * e, Y), q(d, s * e, Y)], [w[0] * s, 0, w[1] * s], color);
  if (top) face(out, slot, [q(d, -e, Y), q(D, -e, Y), q(D, e, Y), q(d, e, Y)], UP, color);
  if (bottom) face(out, slot, [q(d, -e, y), q(D, -e, y), q(D, e, y), q(d, e, y)], [0, -1, 0], color);
}

function tiers(out, detail) {
  const L = rings[detail], K = lowest(L), near = detail > 2;
  const fade = (a, b) => (p, j, f = 0.5) => { const c = lerp(a, b, f); return detail > 1 && Math.floor(f * 12) % 2 ? dim(c, 0.93) : c; };
  if (!detail) {
    shell(out, 'seats', K, [[0, LOW], [0, -6.6], [DEEP, 0]], GARNET, true);
    shell(out, 'seats', L, [[0, 0], [0, 2.4, EDGING], [28.7, 19.8], [35, 20.2, CON2], [34.7, 25.9, DARK], [52.4, 37.6, BARE]], PLUM, true);
    return;
  }
  tier(out, K, detail, [0, -7.5], [DEEP, 0], { rows: 23, seat: fade(GARNET, GARNET), aisle: 20, wall: CON, parapet: 0.8, lip: 0.8 });
  shell(out, 'shade', L, [[1, 0], [3, 0, CON2], [3, 1]], DARK, true);
  tier(out, L, detail, [0, 1.6], [13.5, 10.4], { rows: 17, seat: fade(GARNET, PLUM), aisle: 11, vom: near ? 10.9 : 0, vf: 0.5, wall: EDGING, parapet: 0.6, lip: 0.8, soffit: 3 });
  tier(out, L, detail, [13.5, 11.2], [28.7, 19.8], { rows: 17, seat: fade(PLUM, BLUE), aisle: 11, vom: near ? 10.9 : 0, vf: 0.12, wall: EDGING, parapet: 0.8, lip: 0.6 });
  // The terrace behind it with glazed rooms under the third tier, whose seats are still to come.
  shell(out, 'concrete', L, [[28.7, 19.8], [28.7, 20.2], [36.5, 20.2]], CON2, true);
  shell(out, 'glass', L, [[36.5, 20.2], [36.5, 23.6]], GLASS, true);
  if (near) for (const p of along(L, 36.5, 4.4)) face(out, 'steel', [P(p, 36.38, -0.12, 20.2), P(p, 36.38, 0.12, 20.2), P(p, 36.38, 0.12, 23.6), P(p, 36.38, -0.12, 23.6)], [-p.u[0], 0, -p.u[1]], EDGING);
  tier(out, L, detail, [34.7, 25], [52, 36.5], { rows: 21, seat: (p, j, f = 0) => (detail > 1 && Math.floor(f * 11) % 2 ? dim(BARE, 0.95) : BARE), seatSlot: 'seats', aisle: 0, vom: near ? 17.4 : 0, vf: 0.3, wall: EDGING, parapet: 1.4, lip: 0.9, soffit: 2 });
  shell(out, 'concrete', L, [[52, 36.5], [52, 37.6], [52.4, 37.6]], CON, true);
}

/** The press and guest rooms on the Tribuna, the control room at the south goal and the covered way to the pitch. */
function rooms(out, detail) {
  for (const [j, a, b, d, D, y, Y] of [[0, -6.4, 6.5, 15.6, 30, 10.6, 20.6], [2, 72, 82.4, 19, 27, 13.4, 20.4]]) {
    if (!detail && j) continue;
    const L = part(j, a, b, pick(detail, 1, 2, 3, 6));
    shell(out, 'glass', L, [[d, y], [d + (j ? 0 : 1.4), Y - 0.8]], GLASS, true);
    shell(out, 'concrete', L, [[d - 0.4, Y - 0.8], [d - 0.4, Y], [D, Y]], BOX, true);
    if (detail > 1) shell(out, 'shade', L, [[d + 1.4, Y - 0.8], [d - 0.4, Y - 0.8]], CON2, true);
    for (const [p, s] of [[L[0], -1], [L[L.length - 1], 1]]) gable(out, 'concrete', p, [[d, y], [d - 0.4, Y], [D, Y], [D, y]], s, BOX);
    if (detail > 2) for (const p of along(L, d, 4.3)) { const t = j ? 0 : 1.4; face(out, 'steel', [P(p, d - 0.1, -0.14, y), P(p, d - 0.1, 0.14, y), P(p, d + t - 0.1, 0.14, Y - 0.8), P(p, d + t - 0.1, -0.14, Y - 0.8)], [-p.u[0], 0, -p.u[1]], EDGING); }
  }
  if (detail > 1) block(out, 'clad', -9, 42.8, 9, 46.6, LOW + 0.2, -5.1, COVER);
}

/** Outside: three balconies, the walls behind them, concrete fins and the black steel that carries the balconies. */
function outside(out, detail) {
  const L = rings[detail], [d, D] = [45, 65.2];
  shell(out, 'concrete', L, [[56.5, -1.2], [56.5, 0.3], [d, 0.3]], FLOOR);
  STOREYS.forEach(([top], i) => {
    const s = i === 2 ? 52.4 : d, base = i ? STOREYS[i - 1][0] : 0.3;
    shell(out, 'shade', L, [[s, top - 0.6], [D, top - 0.6]], detail ? SOFFIT : DARK);
    shell(out, 'concrete', L, [[D, top - 0.6], [D, top], [s, top, FLOOR]], EDGING);
    if (detail) {
      shell(out, 'clad', L, [[D - 0.12, top], [D - 0.12, top + 1.2]], RAIL);
      shell(out, 'clad', L, [[D - 0.3, top], [D - 0.3, top + 1.2]], RAIL, true);
    }
    if (i < 2) shell(out, 'shade', L, [[d, base], [d, top - 0.6]], DARK);
  });
  // Behind the top balcony: the raking underside of the third tier and its back.
  shell(out, 'shade', L, [[d, 24.5], [d, 30.4, DARK], [52.4, 35.2, CON2]], CON2);
  shell(out, 'concrete', L, [[52.4, 34.3], [52.4, 37.6]], CON);
  if (!detail) return;
  const N = along(L, 54, 835 / 48), fine = detail > 2;
  N.forEach((p, i) => {
    if (detail < 2) {
      cell(out, 'concrete', p, d, 54.6, 0.8, -1.2, 23.9, CON, { top: false, back: false });
      STOREYS.forEach(([top, foot], j) => { if ((i + j) % 2) bar(out, 'steel', P(p, 54.6, 0, foot), P(p, 64.4, 0, top - 0.8), 1.4, STEEL, 3); });
      return;
    }
    cell(out, 'concrete', p, d, 54.6, 0.7, -1.2, 14.2, CON, { top: false, back: false });
    cell(out, 'concrete', p, d, 54.6, 0.7, 14.8, 23.9, CON, { top: false, back: false });
    bar(out, 'steel', P(p, 54, 0, 24.5), P(p, 54, 0, 33.7), 0.8, STEEL, fine ? 4 : 3);
  });
  if (detail < 2) return;
  const T = along(L, 54, 835 / 96), n = fine ? 4 : 3;
  const M = (p, [top, foot]) => on(p, 59.7, (foot + top - 0.9) / 2);
  T.forEach((p, i) => {
    const q = T[(i + 1) % T.length], c = { p: lerp(p.p, q.p, 0.5), u: lerp(p.u, q.u, 0.5) };
    STOREYS.forEach((s, j) => {
      const [top, foot] = s, m = M(p, s), k = M(q, s);
      bar(out, 'steel', on(p, 54.4, foot), on(p, 64.5, top - 0.85), fine ? 0.52 : 0.7, STEEL, n);
      if (!fine && i % 2) return;
      bar(out, 'steel', m, on(p, 54.4, top - 0.9), 0.4, STEEL, 3);
      if (!fine) { bar(out, 'steel', m, M(T[(i + 2) % T.length], s), 0.45, STEEL, 3); return; }
      bar(out, 'steel', m, k, 0.42, STEEL, n);
      const h = on(c, 59.7, top - 0.6);
      bar(out, 'steel', m, h, 0.34, STEEL, 3);
      bar(out, 'steel', k, h, 0.34, STEEL, 3);
      if (i % 2) bar(out, 'steel', on(p, 54.6, foot), on(q, 54.6, foot), 0.4, STEEL, 3);
    });
  });
  // Rooms and doors behind the fins, and the stair and lift heads on the top balcony.
  N.forEach((p, i) => {
    const q = N[(i + 1) % N.length], c = { p: lerp(p.p, q.p, 0.5), u: lerp(p.u, q.u, 0.5) };
    if (fine) for (const [y, Y, e] of [[0.6, 4.4, i % 3 ? 5.4 : 3], [6, 9.4, 6], [15.2, 18.4, i % 4 ? 6 : 3.6]]) face(out, 'glass', [P(c, d + 0.14, -e, y), P(c, d + 0.14, e, y), P(c, d + 0.14, e, Y), P(c, d + 0.14, -e, Y)], [c.u[0], 0, c.u[1]], GLASS);
    if (fine) cell(out, 'concrete', c, d, 53, 7.4, 4.8, 5.4, CON2, { back: false, bottom: true });
    if (i % 3 === 1) cell(out, 'concrete', p, 53.4, 57.6, 2.8, 34.3, 37.4, i % 2 ? CON2 : EDGING);
    if (i % 6 === 3) cell(out, 'steel', c, 54, 59, 3.4, 34.3, 36.4, CON2);
  });
  // The hanging stairs on the Lateral side in ribbed red panels.
  const F = facade([41, -115.1], [-1, -0.07]), H = ([x, y]) => [41 - x, y];
  for (const q of [[[36.8, 11.4], [40.9, 6.7], [40.2, 5.3], [26.5, 5.3], [19.2, 11.4]], [[36.8, 11.4], [34.3, 11.4], [30.8, 14.2], [34.3, 14.2]], [[28.2, 11.4], [19.2, 11.4], [15.9, 14.2], [25.2, 14.2]], [[18.2, 11.1], [8.4, 10.8], [16.7, 5.3], [23.3, 6.6]]]) slabOn(out, 'clad', F, q.map(H), -2.4, 0, RED);
  if (fine) for (const [x, X, y, Y, k, m] of [[26.5, 39.2, 5.4, 11.4, -1.197, 6], [19.2, 28.2, 11.5, 14.1, -1.18, 4], [16.9, 22.7, 6.6, 10.7, -1.5, 3]]) for (const i of range(m)) {
    const a = x + ((X - x) * (i + 0.2)) / m, b = x + ((X - x) * (i + 0.72)) / m, s = k * (Y - y);
    face(out, 'clad', [[a, y], [b, y], [b + s, Y], [a + s, Y]].map((q) => F.P(...H(q), 0.07)), [F.normal[0], 0, F.normal[1]], RED2);
  }
}

function build(out, detail) {
  const f = lowest(rings[Math.max(1, detail)]).slice(1).map((q) => q.p);
  pitch(out, detail, { y: LOW + 0.1, hx: 52.5, hz: 34, stripes: 14, apron: f });
  tiers(out, detail);
  rooms(out, detail);
  outside(out, detail);
}

/** The levels: every face drawn on the side the air is on, stacked looks taken apart. */
const wrap = (draw, maxTriangles) =>
  folded(layered(outward(draw, { maxTriangles, bowl: true }), { over: ['shade', 'concrete', 'glass', 'clad', 'seats', 'turf', 'steel', 'mark'] }));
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
