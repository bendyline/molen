/**
 * Yankee Stadium in the Bronx (Populous, 2009), as it stands today beside the site of the ballpark of 1923: a horseshoe of navy seats
 * in three tiers, the white steel frieze round the rim of its roof as in the old house, the roof on splayed white struts behind a
 * louvred band, the limestone-coloured outer wall with its groups of tall arches, three gate pavilions, the grey bleachers with the
 * dark batter's eye between them, the video boards in centre field and Babe Ruth Plaza on the south side. The boards are plain: no
 * advertising, lettering or club marks.
 *
 * Frame (footprint.json): the left field line runs along -Z, the right field line along +X (30.35 degrees clockwise of north and east).
 * Y = 0 is the playing field at 4.4 m; the streets lie 2.8 m (north) to 5.4 m (south) higher. The tiers are one cross-section swept past
 * twenty-four stations read from the airborne laser survey, resampled to the bays of the roof. One recipe draws four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  extrude,
  facade,
  fan,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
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
/** Moves a path outward by `d` meters, mitring its corners (rings run counterclockwise from above). */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}
/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const [a, b, c, e] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}
/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, rise, steps) {
  const head = Math.abs(rise - half) < 0.01 ? roundArch(half, steps * 2) : rise < half ? bowed(half, rise, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
/** A shallow (segmental) arch head. */
function bowed(half, rise, steps) {
  const r = (half * half + rise * rise) / (2 * rise);
  return range(steps + 1).map((i) => {
    const u = -half + (2 * half * i) / steps;
    return [u, Math.sqrt(Math.max(0, r * r - u * u)) - (r - rise)];
  });
}
/** A wall panel u0..u1, y0..y1 with one arched hole in it, seen from the front or from behind. */
function pierced(out, slot, F, u0, u1, y0, y1, hole, d, color, back = false) {
  const dir = out3(F, back ? -1 : 1);
  const put = (...q) => face(out, slot, q.map(([u, y]) => F.P(u, y, d)), dir, color);
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) put([u0, y0], [left, y0], [left, y1], [u0, y1]);
  if (right < u1 - 0.01) put([right, y0], [u1, y0], [u1, y1], [right, y1]);
  if (low > y0 + 0.01) put([left, y0], [right, y0], [right, low], [left, low]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-4) put([a, y], [b, Y], [b, y1], [a, y1]);
  }
}
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
/** Stairs climbing toward -d in front of a wall: `n` steps between two heights. */
function stairs(out, slot, F, a, b, y, Y, d0, d1, n, color) {
  for (const i of range(n)) {
    const lo = y + ((Y - y) * i) / n,
      hi = y + ((Y - y) * (i + 1)) / n,
      dA = d1 + ((d0 - d1) * i) / n,
      dB = d1 + ((d0 - d1) * (i + 1)) / n;
    flat(out, slot, F, a, b, i ? lo : lo - 1.2, hi, dA, color);
    quad4(out, slot, F.P(a, hi, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(a, hi, dB), color);
    face(out, slot, [F.P(a, y - 1.2, dA), F.P(a, hi, dA), F.P(a, hi, dB), F.P(a, y - 1.2, dB)], [-F.along[0], 0, -F.along[1]], color);
    face(out, slot, [F.P(b, y - 1.2, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(b, y - 1.2, dB)], [F.along[0], 0, F.along[1]], color);
  }
}
/** A light three-sided bar between two points, open at its hidden ends. */
function strut(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, i) => {
    const c = Math.cos((i * 2 * Math.PI) / 3) * w * 0.6,
      s = Math.sin((i * 2 * Math.PI) / 3) * w * 0.6;
    return p.map((q, k) => q + u[k] * c + v[k] * s);
  };
  for (const i of range(3)) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.8 },
  paint: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
  floor: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const WALL = rgb('c8c2b6'),
  PIER = rgb('bcb5a7'),
  TRIM = rgb('d6d0c3'),
  GRANITE = rgb('8f8d8a'),
  SHADE = rgb('77736d');
const NAVY = rgb('2a3a5e'),
  NAVY2 = rgb('212e4c'),
  BENCH = rgb('7c8796'),
  BENCH2 = rgb('5f6a79'),
  AWNING = rgb('22305c');
const WHITE = rgb('e4e6e3'),
  LOUVRE = rgb('cfd3cd'),
  SOFFIT = rgb('85898a'),
  STEEL = rgb('9aa09f');
const ROOF = rgb('c5c6c0'),
  DECK = rgb('8d8c88'),
  FLOOR = rgb('a29e95'),
  PAVE = rgb('b5aea2');
const VOID = rgb('20262f'),
  GLASS = rgb('2f3c48'),
  BOARD = rgb('15191f'),
  EYE = rgb('1c222c'),
  YELLOW = rgb('dcb634');
const GRASS = rgb('4a7834'),
  GRASS2 = rgb('58873d'),
  DIRT = rgb('a5653f'),
  LINE = rgb('f0eee8');

// ------------------------------------------------------------------------------------- stations round the bowl

/** [field wall, front rail of the upper deck, back of the terrace behind the roof, outer wall], from left field round to right field. */
const STATIONS = [
  [[-24.5, -62.4], [-23, -84.8], [-8, -115], [-8, -116.4]],
  [[-38, -60.5], [-40, -79.9], [-49, -106.6], [-49.4, -107.9]],
  [[-46, -54], [-50, -75.2], [-63.4, -101.8], [-64, -103]],
  [[-49.5, -47], [-60.5, -67.6], [-79, -93.4], [-79.8, -94.4]],
  [[-49.5, -40], [-69, -57.5], [-93, -79.6], [-94, -80.5]],
  [[-49.5, -32], [-76.3, -41], [-107.5, -51], [-108.6, -51.3]],
  [[-53.3, -20], [-82.8, -20], [-117.2, -20], [-118.7, -20]],
  [[-57.3, -2], [-88.3, 0], [-119.7, 0], [-121.2, 0]],
  [[-59.3, 20], [-92.2, 20], [-122.2, 20], [-123.7, 20]],
  [[-61, 38], [-94, 40], [-123.8, 41], [-125.3, 41]],
  [[-60.5, 47], [-92.5, 55], [-125, 61], [-126.5, 61.4]],
  [[-58.5, 53.5], [-86, 69], [-118.6, 90], [-120.4, 91.2]],
  [[-55, 57.5], [-73.3, 79.3], [-97.5, 110], [-101, 114.4]],
  [[-51.5, 59], [-62, 86], [-74.5, 116.6], [-79, 127.4]],
  [[-45, 59.5], [-50, 88.9], [-52, 119], [-52.6, 131.1]],
  [[-33, 58.7], [-35, 88.7], [-34, 118], [-33.2, 130.5]],
  [[-17, 57.3], [-20, 87.2], [-17.6, 116], [-16.4, 129.1]],
  [[8, 51.8], [10, 82.7], [15.6, 110.6], [19, 126.2]],
  [[24, 47], [30, 77.2], [40, 105.4], [45.4, 120.8]],
  [[33, 45.3], [42, 71.2], [57.4, 99.4], [66, 115]],
  [[43, 45], [51.3, 63.6], [73, 89.4], [84.3, 103]],
  [[48.5, 43], [57.2, 53.4], [85.4, 66], [95.3, 70]],
  [[51.5, 34], [61.2, 38], [90.6, 43], [93, 43.4]],
  [[51.5, 17], [62.4, 14.6], [87.4, 3], [88.6, 2.5]],
];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const unit = (v) => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l]; };
const lerp = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);

/** The stations again at even steps along the roof: the bays of the frieze, the louvres and the outer wall. */
function bays(n) {
  const front = STATIONS.map((s) => s[1]), mid = STATIONS.map((s) => lerp(s[1], s[2], 0.5));
  const len = [0];
  for (let i = 1; i < mid.length; i++) len.push(len[i - 1] + Math.hypot(...sub(mid[i], mid[i - 1])));
  return range(n + 1).map((k) => {
    const s = (len.at(-1) * k) / n;
    let i = 0;
    while (i < mid.length - 2 && len[i + 1] < s - 1e-6) i++;
    const t = (s - len[i]) / (len[i + 1] - len[i]);
    const [W, U, B, G] = range(4).map((r) => lerp(STATIONS[i][r], STATIONS[i + 1][r], t));
    return { W, U, B, G, out: unit(sub(lerp(front[i], front[i + 1], t), lerp(STATIONS[i][0], STATIONS[i + 1][0], t))), to: unit(sub(B, U)), south: B[1] > 95 && B[0] < 80 };
  });
}
const at = (s, d, y) => { const v = d < 0 ? s.out : s.to; return [s.U[0] + v[0] * d, y, s.U[1] + v[1] * d]; };
const up = (p, y) => [p[0], y, p[1]];

const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.02;
/** Four corners that need not be planar; repeated corners drop out. */
function skin(out, slot, a, b, c, d, color) {
  if (far(a, b) && far(b, c) && far(a, c)) tri(out, slot, a, b, c, color);
  if (far(a, c) && far(c, d) && far(a, d)) tri(out, slot, a, c, d, color);
}
/** An upright plate of any outline, seen from the side `dir` points to. */
function plate(out, slot, points, dir, color) {
  const o = points[0];
  const f = points.reduce((m, p) => (Math.hypot(p[0] - o[0], p[2] - o[2]) > Math.hypot(m[0] - o[0], m[2] - o[2]) ? p : m));
  const e = unit([f[0] - o[0], f[2] - o[2]]);
  const ring = points.filter((p, i) => far(p, points[(i + 1) % points.length]));
  const ids = earcut(ring.flatMap((p) => [(p[0] - o[0]) * e[0] + (p[2] - o[2]) * e[1], p[1]]));
  for (let i = 0; i < ids.length; i += 3) face(out, slot, [ring[ids[i]], ring[ids[i + 1]], ring[ids[i + 2]]], dir, color);
}

/** The cross-section at one bay: field seats, main level, suites, upper deck, roof, terrace, outer ledge. */
function section(s, lite) {
  const G = s.south ? [[s.B, 25.4, STEEL, 'paint'], [s.G, 27.7, ROOF, 'floor']] : [[s.B, 27.5, STEEL, 'paint'], [s.G, 27.5, DECK, 'floor']];
  return [
    [s.W, -1.2],
    [s.W, 1.2, NAVY2],
    [at(s, -8.6, 4.1), NAVY, 'rows'],
    [at(s, -8.6, 8.7), NAVY2],
    [at(s, 4, 12.9), NAVY, 'rows'],
    [at(s, 4, 18.4), GLASS, 'glass'],
    [at(s, 0, 20.4), VOID],
    [at(s, 0, 22.2), LOUVRE],
    [at(s, 7, 26.4), NAVY, 'rows'],
    [at(s, 8, 28.4), NAVY2],
    [at(s, 19.4, 36.2), NAVY, 'rows'],
    [at(s, 19.4, 39.4), SOFFIT],
    [at(s, 10, 39.4), SOFFIT],
    [at(s, 10, 40.7), WHITE],
    [at(s, 20.6, 39.8), ROOF, 'floor'],
    [at(s, 20.6, 36.3), LOUVRE],
    [at(s, 13.6, 30.2), SOFFIT],
    [s.B, 30.2, DECK, 'floor'],
    ...G,
  ].filter((_, k) => !lite || ![1, 9, 11, 12].includes(k)).map((q) => (Array.isArray(q[0]) && q[0].length === 3 ? { p: q[0], color: q[1], slot: q[2] === 'rows' || !q[2] ? 'paint' : q[2], rows: q[2] === 'rows' } : { p: up(q[0], q[1]), color: q[2] ?? NAVY2, slot: q[3] ?? 'paint' }));
}

function bowl(out, S, detail) {
  const P = S.map((s) => section(s, detail < 1));
  const steps = { 2: pick(detail, 0, 0, 3, 7), 4: pick(detail, 0, 0, 3, 7), 8: pick(detail, 0, 0, 2, 5), 10: pick(detail, 0, 0, 3, 7) };
  for (let i = 0; i + 1 < P.length; i++) {
    const [A, C] = [P[i], P[i + 1]];
    for (let k = 0; k + 1 < A.length; k++) {
      const [a, b, c, d] = [A[k].p, A[k + 1].p, C[k + 1].p, C[k].p];
      const n = A[k + 1].rows ? steps[k + 1] : 0;
      if (!n) {
        skin(out, A[k + 1].slot, a, b, c, d, A[k + 1].color);
        continue;
      }
      const lift = (p, q, t, y) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * y, p[2] + (q[2] - p[2]) * t];
      for (const r of range(n)) {
        const [u, v] = [r / n, (r + 1) / n];
        const [a0, d0, a1, d1, a2, d2] = [[u, u], [u, v], [v, v]].flatMap(([t, y]) => [lift(a, b, t, y), lift(d, c, t, y)]);
        skin(out, 'paint', a0, a1, d1, d0, NAVY2);
        skin(out, 'paint', a1, a2, d2, d1, NAVY);
      }
      // Aisles.
      const w = Math.hypot(c[0] - b[0], c[2] - b[2]), m = Math.max(1, Math.round(w / pick(detail, 0, 0, 14, 7))), rise = (b[1] - a[1]) / n + 0.08;
      for (const j of range(m)) {
        const t = (j + 0.5) / m, h = (detail > 2 ? 0.5 : 0.75) / w;
        const [f0, f1, b0, b1] = [lerp(a, d, t - h), lerp(a, d, t + h), lerp(b, c, t - h), lerp(b, c, t + h)].map((q) => [q[0], q[1] + rise, q[2]]);
        face(out, 'floor', [f0, f1, b1, b0], UP, FLOOR);
      }
    }
  }
  // The cut ends of the horseshoe.
  for (const [e, o] of [[0, 1], [P.length - 1, P.length - 2]]) {
    const m = detail ? 6 : 5, dir = [P[e][m].p[0] - P[o][m].p[0], 0, P[e][m].p[2] - P[o][m].p[2]];
    const ring = P[e].map((q) => q.p);
    plate(out, 'paint', [...ring, [ring.at(-1)[0], -1.2, ring.at(-1)[2]]], dir, STEEL);
  }
}

/** The white frieze: per bay a panel of round-headed slots between a straight head and an arched foot. */
function frieze(out, S, detail) {
  const [low, high] = [36.2, 43.1];
  const slots = pick(detail, 0, 0, 4, 11);
  for (let i = 0; i + 1 < S.length; i++) {
    const a = at(S[i], 9.8, 0), b = at(S[i + 1], 9.8, 0);
    const F = facade([b[0], b[2]], [a[0] - b[0], a[2] - b[2]]), l = Math.hypot(a[0] - b[0], a[2] - b[2]);
    const foot = (u) => low + 1.9 * Math.sin((Math.PI * Math.min(Math.max(u / l, 0), 1)));
    const t = detail > 2 ? 0.16 : 0.2;
    // Drawn from both sides: the panel stands free over the seats.
    const put = (...q) => { for (const e of [1, -1]) face(out, 'paint', q.map(([u, y]) => F.P(u, y, e * t)), out3(F, e), WHITE); };
    if (!slots) {
      if (detail < 1) {
        put([0, low + 0.6], [l, low + 0.6], [l, high], [0, high]);
        continue;
      }
      put([0, low], [l / 2, low + 1.9], [l / 2, high], [0, high]);
      put([l / 2, low + 1.9], [l, low], [l, high], [l / 2, high]);
      continue;
    }
    const post = 0.7, w = (l - 2 * post) / slots, bar = w * 0.2, head = 40.9;
    put([0, low - 0.4], [post, foot(post) - 0.2], [post, high], [0, high]);
    put([l - post, foot(l - post) - 0.2], [l, low - 0.4], [l, high], [l - post, high]);
    put([post, high - 0.8], [l - post, high - 0.8], [l - post, high], [post, high]);
    for (const j of range(slots)) {
      const u = post + j * w, U = u + w, m = u + w / 2, r = w / 2 - bar;
      put([u, foot(u)], [U, foot(U)], [U, foot(U) + 0.75], [u, foot(u) + 0.75]);
      put([u, foot(u) + 0.75], [u + bar, foot(u + bar) + 0.75], [u + bar, high - 0.8], [u, high - 0.8]);
      put([U - bar, foot(U - bar) + 0.75], [U, foot(U) + 0.75], [U, high - 0.8], [U - bar, high - 0.8]);
      // The bar between the slots' round heads and the row of little squares over them.
      if (detail > 2) {
        put([m - r, head - r], [m - r * 0.7, head - r * 0.3], [m - r * 0.7, head + 0.35], [m - r, head + 0.35]);
        put([m - r * 0.7, head - r * 0.3], [m, head], [m, head + 0.35], [m - r * 0.7, head + 0.35]);
        put([m, head], [m + r * 0.7, head - r * 0.3], [m + r * 0.7, head + 0.35], [m, head + 0.35]);
        put([m + r * 0.7, head - r * 0.3], [m + r, head - r], [m + r, head + 0.35], [m + r * 0.7, head + 0.35]);
      } else put([m - r, head - 0.4], [m + r, head - 0.4], [m + r, head + 0.35], [m - r, head + 0.35]);
    }
  }
}

/** Posts of the louvred band, struts down to the terrace, seams and lights on the roof, flagpoles. */
function structure(out, S, detail) {
  if (detail < 1) return;
  const w = pick(detail, 0, 0.9, 0.7, 0.6);
  for (let i = 0; i < S.length; i++) {
    const s = S[i];
    if (i + 1 < S.length) {
      const n = S[i + 1];
      const foot = lerp(at(s, 16.5, 30.1), at(n, 16.5, 30.1), 0.5);
      for (const q of [s, n]) strut(out, 'paint', at(q, 20.3, 36.4), foot, w, WHITE);
      if (detail > 1) {
        const a = at(s, 20.6, 0), b = at(n, 20.6, 0);
        const F = facade([a[0], a[2]], [b[0] - a[0], b[2] - a[2]]), l = Math.hypot(b[0] - a[0], b[2] - a[2]);
        stud(out, 'paint', F, 0, l, 39.3, 39.9, 0, 0.35, WHITE, { bottom: true });
        stud(out, 'paint', F, 0, l, 36.2, 36.6, 0, 0.35, WHITE, { bottom: true });
        stud(out, 'paint', F, -0.35, 0.35, 36, 40, 0, 0.6, WHITE, { bottom: true });
        if (detail > 2) for (const j of range(14)) flat(out, 'paint', F, ((j + 0.7) * l) / 15, ((j + 1.15) * l) / 15, 36.6, 39.3, 0.07, SOFFIT);
        // The rail with its lamps behind the frieze.
        const c = at(s, 10.9, 0), d = at(n, 10.9, 0);
        const L = facade([d[0], d[2]], [c[0] - d[0], c[2] - d[2]]), m = Math.hypot(d[0] - c[0], d[2] - c[2]);
        for (const e of [0.1, -0.1]) face(out, 'paint', [L.P(0, 41.7, e), L.P(m, 41.7, e), L.P(m, 42.4, e), L.P(0, 42.4, e)], out3(L, e), WHITE);
        if (detail > 2) for (const j of range(5)) stud(out, 'paint', L, ((j + 0.3) * m) / 5, ((j + 0.7) * m) / 5, 40.6, 41.7, -0.15, 0.15, STEEL, { top: false });
      }
    }
    if (detail > 1) {
      const a = at(s, 10.2, 40.78), b = at(s, 20.5, 39.92), h = [-s.to[1] * 0.25, s.to[0] * 0.25];
      face(out, 'floor', [[a[0] - h[0], a[1], a[2] - h[1]], [a[0] + h[0], a[1], a[2] + h[1]], [b[0] + h[0], b[1], b[2] + h[1]], [b[0] - h[0], b[1], b[2] - h[1]]], UP, STEEL);
      if (detail > 2) strut(out, 'paint', at(s, 9.8, 43), at(s, 9.8, 48.4), 0.2, WHITE);
    }
  }
}

// ------------------------------------------------------------------------------------- outer wall

/** One bay of the outer wall: piers, a group of tall arches, little squares over them, doors under navy awnings. */
function bay(out, F, l, detail, { base = 5.4, single = false, top = 27.6 } = {}) {
  if (detail < 2) {
    flat(out, 'stone', F, 0, l, -1.2, top, 0, WALL);
    if (detail < 1) for (const i of range(2)) flat(out, 'stone', F, l * (0.14 + i * 0.5), l * (0.36 + i * 0.5), 11, 20.5, 0.3, SHADE);
    else {
      const group = single ? [0] : [-3.9, 0, 3.9], n = single ? 4 : 2;
      for (const i of range(n)) for (const g of group) flat(out, 'glass', F, (l * (i + 0.5)) / n + g - 1.3, (l * (i + 0.5)) / n + g + 1.3, 11, 21, 0.14, VOID);
      stud(out, 'stone', F, 0, l, top - 0.5, top + 0.35, -0.4, 0.8, TRIM, { bottom: true });
    }
    return;
  }
  const pier = 1.15, n = single ? 2 : 3, near = detail > 2;
  const inner = l - 2 * pier, fit = Math.min(1, inner / 13), gap = single ? inner / n : 3.9 * fit;
  const r = single ? Math.min(1.25, gap * 0.3) : 1.32 * fit;
  const us = range(n).map((i) => l / 2 + (i - (n - 1) / 2) * gap);
  const [low, spring] = [10.8, 20];
  flat(out, 'stone', F, 0, l, -1.2, near ? low : top, 0, WALL);
  if (near) flat(out, 'stone', F, 0, l, spring + r + 0.4, top, 0, WALL);
  let u0 = 0;
  for (const [i, u] of us.entries()) {
    const u1 = i + 1 < n ? (u + us[i + 1]) / 2 : l;
    const h = arch(u, r, low, spring, r, near ? 4 : 2);
    if (!near) {
      pane(out, 'glass', F, h, 0.1, VOID);
      continue;
    }
    pierced(out, 'stone', F, u0, u1, low, spring + r + 0.4, h, 0, WALL);
    reveal(out, 'stone', F, h, h, 0, -0.7, PIER);
    quad4(out, 'stone', F.P(u - r, low, 0), F.P(u + r, low, 0), F.P(u + r, low, -0.7), F.P(u - r, low, -0.7), TRIM);
    pane(out, 'glass', F, h, -0.7, VOID);
    if (near) for (const y of [13.9, 17]) flat(out, 'glass', F, u - r, u + r, y - 0.12, y + 0.12, -0.6, STEEL);
    u0 = u1;
  }
  for (const u of [0, l - pier]) stud(out, 'stone', F, u, u + pier, -1.2, top - 0.9, 0, 0.55, PIER);
  stud(out, 'stone', F, pier, l - pier, low - 0.75, low - 0.35, 0, 0.35, TRIM, { bottom: near });
  stud(out, 'stone', F, pier, l - pier, 22.1, 22.45, 0, 0.3, TRIM, { bottom: near });
  stud(out, 'stone', F, 0, l, top - 0.9, top + 0.35, -0.5, 1, TRIM, { bottom: true });
  for (const u of us) for (const g of near ? [-0.62, 0.62] : [0]) flat(out, 'glass', F, u + g - (near ? 0.42 : 1), u + g + (near ? 0.42 : 1), 23.3, 24.7, 0.05, VOID);
  if (base) for (const u of us) {
    flat(out, 'glass', F, u - 1, u + 1, base, base + 2.7, 0.06, GLASS);
    const [a, b] = [u - 1.35, u + 1.35];
    skin(out, 'paint', F.P(a, base + 2.8, 1.2), F.P(b, base + 2.8, 1.2), F.P(b, base + 3.7, 0.02), F.P(a, base + 3.7, 0.02), AWNING);
    if (near) {
      skin(out, 'paint', F.P(b, base + 2.8, 1.2), F.P(a, base + 2.8, 1.2), F.P(a, base + 3.6, 0.02), F.P(b, base + 3.6, 0.02), AWNING);
      face(out, 'paint', [F.P(a, base + 2.8, 1.2), F.P(a, base + 3.7, 0.02), F.P(a, base + 2.8, 0.02)], out3(facade(F.P(0, 0, 0).filter((_, k) => k !== 1), [F.normal[1], -F.normal[0]]), 1), AWNING);
    }
  }
}

function outerWall(out, S, detail) {
  for (let i = 0; i + 1 < S.length; i++) {
    const [a, b] = [S[i].G, S[i + 1].G];
    const l = Math.hypot(...sub(b, a)), F = facade(a, sub(b, a));
    const m = lerp(a, b, 0.5), gate = Math.hypot(m[0] + 116, m[1] - 106);
    bay(out, F, l, detail, { base: m[1] > 30 ? 5.4 : 0, single: gate < 48 });
  }
}

/** A gate pavilion: two pylons, three very tall arched windows, a plain field where the name stands, a deep cornice. */
function gate(out, a, b, deep, top, base, detail) {
  const F = facade(a, sub(b, a)), l = Math.hypot(...sub(b, a));
  const P = (u, d) => { const q = F.P(u, 0, d); return [q[0], q[2]]; };
  extrude(out, 'stone', [P(0, 0), P(l, 0), P(l, -deep), P(0, -deep)], -1.2, top, WALL, { topSlot: 'floor', topColor: DECK });
  if (detail < 1) return;
  const side = l * 0.23;
  for (const u of [0, l - side]) stud(out, 'stone', F, u, u + side, -1.2, top - 5.6, 0, 0.5, TRIM);
  stud(out, 'stone', F, 0, l, top - 5.6, top - 1, 0, 0.5, TRIM, { bottom: true });
  // Cornice round three sides.
  const ring = [P(0, -deep), P(0, 0.5), P(l, 0.5), P(l, -deep)];
  sweep(out, 'stone', ring, [[0, top - 1], [detail > 1 ? 1 : 0.8, top - 0.6], [detail > 1 ? 1.2 : 0.8, top + 0.1], [0, top + 0.12]], TRIM, { closed: false });
  const w = l - 2 * side;
  for (const i of range(3)) {
    const u = side + (w * (i + 0.5)) / 3, r = w * 0.115;
    const h = arch(u, r, base + 5.6, top - 9.5, r, pick(detail, 1, 1, 3, 5));
    pane(out, 'glass', F, h, pick(detail, 0, 0.15, 0.08, 0.06), GLASS);
    if (detail > 2) {
      const o = arch(u, r + 0.3, base + 5.6, top - 9.5, r + 0.3, 5);
      reveal(out, 'stone', F, o, h, 0.2, 0.2, TRIM);
      reveal(out, 'stone', F, h, h, 0.2, 0.05, PIER);
      reveal(out, 'stone', F, o.slice().reverse(), o.slice().reverse(), 0.2, 0, TRIM);
      for (const k of range(5)) flat(out, 'glass', F, u - r, u + r, base + 7.5 + k * 2.2, base + 7.7 + k * 2.2, 0.1, STEEL);
      flat(out, 'glass', F, u - 0.06, u + 0.06, base + 5.6, top - 9.5 + r * 0.9, 0.1, STEEL);
    }
  }
  if (detail < 2) return;
  stud(out, 'paint', F, side - 0.4, l - side + 0.4, base + 3.7, base + 4.2, 0, 2.6, WHITE, { bottom: true });
  flat(out, 'glass', F, side + 0.4, l - side - 0.4, base, base + 3.3, 0.06, VOID);
  // The two eagle roundels stay plain discs.
  for (const u of [side * 0.62, l - side * 0.62]) face(out, 'stone', disc(0, 0, 1.2, detail > 2 ? 20 : 10).map(([p, q]) => F.P(u + p, top - 3.3 + q, 0.6)), out3(F), PIER);
  for (const y of [top - 5.6, top - 4.9]) stud(out, 'stone', F, 0.02, l - 0.02, y - 0.12, y + 0.12, 0.5, 0.72, PIER, { bottom: detail > 2 });
}

// ------------------------------------------------------------------------------------- field

const EDGE = [[-24.5, -62.4], [-38, -60.5], [-46, -54], [-49.5, -47], [-49.5, -32], [-53.3, -20], [-57.3, -2], [-59.3, 20], [-61, 38], [-60.5, 47], [-58.5, 53.5], [-55, 57.5], [-51.5, 59], [-45, 59.5], [-33, 58.7], [-17, 57.3], [8, 51.8], [24, 47], [33, 45.3], [43, 45], [48.5, 43], [51.5, 34], [51.5, 17], [51.3, -10], [50, -20], [46.5, -32], [40, -42.6], [31, -50.6], [22, -56.4], [11, -61], [0, -62.4]];
const GRASSY = [[-43.6, -48.9], [-54.5, -0.5], [-59, 42.6], [-58.2, 47.2], [-55.6, 51.1], [-51.5, 53.9], [-46.4, 54.8], [-3.8, 49.9], [43.1, 39.6], [44.7, 35.3], [44.9, -16.8], [43, -27.6], [37.9, -36.9], [30.2, -45.2], [21.3, -51.6], [12.5, -54.9], [1.8, -56.4], [-27.8, -56.4], [-36.1, -53.9]];
const SKIN = [[-43.6, 46], [-9.5, 45.9], [-8.3, 42.8], [-6.7, 38], [-5.8, 33.1], [-5.7, 28.1], [-6.6, 23.3], [-8.1, 18.7], [-10.5, 14.4], [-13.4, 10.7], [-16.8, 7.6], [-20.6, 5], [-24.9, 3], [-29.4, 1.8], [-34, 1.3], [-38.6, 1.5], [-43.2, 2.4], [-47.4, 4], [-50.3, 4.9], [-50.3, 39.4]];
const DIAMOND = [[-46.8, 38], [-46.8, 21.8], [-45.4, 19.4], [-43.2, 18.2], [-26.2, 18.2], [-24, 19.4], [-22.6, 21.8], [-22.6, 38.8], [-24, 41.2], [-26.2, 42.4], [-42.6, 42.4], [-44.6, 41.8], [-46.2, 40.2]];
const HOME = [-48.4, 44];
const disc = (x, z, r, n) => range(n).map((i) => [x + r * Math.cos((2 * Math.PI * i) / n), z + r * Math.sin((2 * Math.PI * i) / n)]);

/** The part of a convex polygon between two lines x + z = const (mowing stripes). */
function band(poly, lo, hi) {
  const cut = (ring, keep, c) => ring.flatMap((p, i) => {
    const q = ring[(i + 1) % ring.length], a = p[0] + p[1], b = q[0] + q[1], t = (c - a) / (b - a);
    return [...(keep(a) ? [p] : []), ...(keep(a) !== keep(b) ? [lerp(p, q, t)] : [])];
  });
  const ring = cut(cut(poly, (s) => s >= lo, lo), (s) => s <= hi, hi);
  return ring.filter((p, k) => Math.hypot(...sub(p, ring[(k + 1) % ring.length])) > 0.05);
}

function field(out, detail) {
  const h = pick(detail, 0.25, 0.14, 0.07, 0.05);
  cap(out, 'floor', detail ? EDGE : offset(EDGE.filter((_, i) => i % 3 === 0), 6), 0, detail ? DIRT : GRASS);
  if (detail < 2) cap(out, 'floor', detail ? GRASSY : GRASSY.filter((_, i) => i % 2 === 0), h, GRASS2);
  else for (const i of range(17)) {
    const ring = band(GRASSY, -95 + i * 11, -84 + i * 11);
    if (ring.length > 2) cap(out, 'floor', ring, h, i % 2 ? GRASS : GRASS2);
  }
  cap(out, 'floor', detail ? SKIN : SKIN.filter((_, i) => i % 2 === 0), 2 * h, DIRT);
  cap(out, 'floor', DIAMOND, 3 * h, GRASS2);
  if (detail < 1) return;
  const n = pick(detail, 0, 8, 14, 28);
  cap(out, 'floor', disc(...HOME, 4, n), 2.5 * h, DIRT);
  cap(out, 'floor', disc(-35.4, 31, 2.75, n), 4 * h, DIRT);
  if (detail > 1) for (const [x, z] of [[-57.2, 36.4], [-40.6, 52.6]]) cap(out, 'floor', disc(x, z, 1.4, 12), 3 * h, DIRT);
  const [x, z] = HOME, y = 5 * h, w = pick(detail, 0, 0.35, 0.16, 0.09);
  face(out, 'floor', [[x - w, y, -51], [x + w, y, -51], [x + w, y, z], [x - w, y, z]], UP, LINE);
  face(out, 'floor', [[x, y, z - w], [47.2, y, z - w], [47.2, y, z + w], [x, y, z + w]], UP, LINE);
  if (detail > 1) for (const [a, b] of [HOME, [-21.2, 43.8], [-48.2, 16.8], [-21, 16.6], [-35.4, 31]]) face(out, 'floor', [[a - 0.4, y + h, b - 0.4], [a + 0.4, y + h, b - 0.4], [a + 0.4, y + h, b + 0.4], [a - 0.4, y + h, b + 0.4]], UP, LINE);
}

// ------------------------------------------------------------------------------------- outfield

/** Rows of benches between two runs of plan points. */
function benches(out, front, back, y, Y, n, aisle, detail) {
  for (let i = 0; i + 1 < front.length; i++) {
    const [a, d, b, c] = [front[i], front[i + 1], back[i], back[i + 1]];
    for (const r of range(n)) {
      const [t, s] = [r / n, (r + 1) / n], h = (k) => y + (Y - y) * k;
      const [p0, q0, p1, q1] = [lerp(a, b, t), lerp(d, c, t), lerp(a, b, s), lerp(d, c, s)];
      skin(out, 'paint', up(q0, h(n > 1 ? t : 0)), up(p0, h(n > 1 ? t : 0)), up(p0, h(n > 1 ? s : 0)), up(q0, h(n > 1 ? s : 0)), BENCH2);
      skin(out, 'paint', up(q0, h(n > 1 ? s : 0)), up(p0, h(n > 1 ? s : 0)), up(p1, h(s)), up(q1, h(s)), BENCH);
    }
    if (!aisle) continue;
    const w = Math.hypot(...sub(d, a)), m = Math.max(1, Math.round(w / aisle)), rise = (Y - y) / n + 0.08;
    for (const j of range(m)) {
      const t = (j + 0.5) / m, e = (detail > 2 ? 0.5 : 0.75) / w;
      face(out, 'floor', [up(lerp(a, d, t - e), y + rise), up(lerp(a, d, t + e), y + rise), up(lerp(b, c, t + e), Y + rise), up(lerp(b, c, t - e), Y + rise)], UP, FLOOR);
    }
  }
}
/** A wall under a run of plan points, seen from the field (runs go clockwise, left field to right). */
function inner(out, slot, run, y, Y, color) {
  for (let i = 0; i + 1 < run.length; i++) skin(out, slot, up(run[i], y), up(run[i + 1], y), up(run[i + 1], Y), up(run[i], Y), color);
}

const LF = { fence: [[-24.5, -62.4], [0, -62.4], [11, -61], [27.4, -53.2]], step: [[-24, -71.4], [0, -71.4], [15.6, -69.4], [33.6, -61]], back: [[-18.4, -86.4], [1, -87.6], [22, -84.6], [43.4, -73.4]] };
const RF = { fence: [[46.5, -32], [50, -20], [51.3, -8], [51.5, 14]], step: [[52.6, -34.6], [59, -22], [61.2, -8], [61.5, 13]], back: [[70.4, -43.4], [76.4, -27], [78.4, -10], [77, 8.4]] };

function outfield(out, detail) {
  const n = pick(detail, 1, 1, 4, 9), aisle = pick(detail, 0, 0, 12, 8);
  for (const B of [LF, RF]) {
    inner(out, 'paint', B.fence, -1.2, 2.4, NAVY2);
    benches(out, B.fence, B.step, B === LF ? 2 : 2.4, 3.6, detail > 1 ? 2 : 1, 0, detail);
    inner(out, 'paint', B.step, 3, 5.8, NAVY2);
    benches(out, B.step, B.back, 5.8, detail > 0 ? 10.3 : 11.3, n, aisle, detail);
    if (detail > 0) inner(out, 'paint', B.back, 10, 11.3, STEEL);
  }
  // The batter's eye: the dark wall in dead centre, with the glazed bar and its roof over it.
  const eye = [[27.4, -53.2], [34.6, -54.4], [43.6, -46.6], [49, -37.2], [46.5, -32]];
  inner(out, 'paint', [[27.4, -53.2], [31, -50.6], [40, -42.6], [46.5, -32]], -1.2, 2.4, NAVY2);
  cap(out, 'floor', [[27.4, -53.2], [31, -50.6], [40, -42.6], [46.5, -32], ...eye.slice(1, -1).reverse()], 0.5, FLOOR);
  inner(out, 'paint', eye, 0, detail > 0 ? 8.6 : 10.6, EYE);
  if (detail > 0) inner(out, 'glass', eye.slice(1, 4), 8.6, 10.6, GLASS);
  extrude(out, 'paint', [eye[0], eye[1], eye[2], eye[3], eye[4], [70.4, -43.4], [73, -45], [46, -76], [43.4, -73.4]], 10.5, 11.3, STEEL, { bottom: false, topSlot: 'floor', topColor: DECK });
  for (const [a, b, dir] of [[[27.4, -53.2], [43.4, -73.4], [-1, 0, -0.8]], [[46.5, -32], [70.4, -43.4], [0.43, 0, 0.9]]]) face(out, 'paint', [up(a, 0), up(b, 0), up(b, 11.3), up(a, 11.3)], dir, NAVY2);
  if (detail > 0) extrude(out, 'paint', [[43, -56], [51, -47.6], [57, -53], [49, -62]], 13.9, 14.6, LOUVRE, { bottom: true, topSlot: 'floor', topColor: ROOF });
  if (detail > 1) for (const p of [[43.8, -56], [51, -48.4], [56.2, -53], [49, -61.2]]) block(out, 'paint', p[0] - 0.2, p[1] - 0.2, p[0] + 0.2, p[1] + 0.2, 11.2, 14, STEEL, { top: false });
  // Bullpen in right field.
  if (detail > 0) {
    cap(out, 'floor', [[52, -7.4], [52, 13], [60.6, 12.4], [60.4, -7.4]], pick(detail, 0, 3.75, 3.68, 3.66), GRASS);
  }
  // Concourse behind the seats, the outer range along River Avenue and the low range on the north side.
  extrude(out, 'stone', [...LF.back, [46, -76], [73, -45], ...RF.back, [82, 6], [87.6, 2.4], [80, -79], [54.7, -103.5], [27.5, -100.4], [25.3, -121.9], [-89, -107.6], [-80, -94], [-49, -106], [-8, -115], [-19.5, -84.4]], -1.2, 11.3, WALL, { topSlot: 'floor', topColor: DECK });
  extrude(out, 'stone', [[27.6, -100.2], [54.6, -103.2], [79.5, -78.9], [87.4, 0], [84.6, 0], [81.5, -30], [73.6, -55], [57, -76], [27, -91]], 11, 15.2, WALL, { topSlot: 'floor', topColor: DECK });
  if (detail > 0) for (const i of range(6)) block(out, 'paint', -3 + i * 5, -119.4 + 0.55 * i, 0 + i * 5, -102 + 0.3 * i, 11.2, 12.7, LOUVRE, { topSlot: 'floor', topColor: ROOF });
  if (detail > 1) {
    const run = [[80, -79], [87.6, 2.4]].reverse(), F = facade(run[0], sub(run[1], run[0])), l = Math.hypot(...sub(run[1], run[0]));
    for (const i of range(9)) flat(out, 'glass', F, ((i + 0.2) * l) / 9, ((i + 0.8) * l) / 9, 6.2, 10.2, 0.08, GLASS);
    const N = facade([25.3, -121.9], sub([-89, -107.6], [25.3, -121.9]));
    for (const i of range(13)) flat(out, 'glass', N, i * 8.8 + 1.2, i * 8.8 + 7.4, 4, 8.6, 0.08, GLASS);
  }
}

/** A run of video boards: black faces to the field in white frames, on posts from the concourse. */
function board(out, a, b, y, Y, detail, { thick = 2.6 } = {}) {
  const F = facade(a, sub(b, a)), l = Math.hypot(...sub(b, a));
  stud(out, 'paint', F, 0, l, y, Y, -thick, 0, LOUVRE, { bottom: true });
  quad4(out, 'paint', F.P(l, y, -thick), F.P(0, y, -thick), F.P(0, Y, -thick), F.P(l, Y, -thick), LOUVRE);
  flat(out, 'glass', F, 0.35, l - 0.35, y + 0.5, Y - 0.5, pick(detail, 0.35, 0.2, 0.1, 0.07), BOARD);
  if (detail < 1) return;
  const n = Math.max(2, Math.round(l / 9));
  for (const i of range(n)) {
    const u = 0.8 + ((l - 1.6) * i) / (n - 1);
    stud(out, 'paint', F, u - 0.35, u + 0.35, 11.2, y, -1.8, -0.9, STEEL, { top: false });
    if (detail > 1) stud(out, 'paint', facade(b, sub(a, b)), l - u - 0.2, l - u + 0.2, y, Y, thick, thick + 0.4, STEEL);
  }
}

// ------------------------------------------------------------------------------------- whole

function grounds(out, S, detail) {
  // Lower ranges in the corners, outside the ring of the terrace.
  extrude(out, 'stone', [[-112.3, -79], [-94, -80.4], [-108.6, -51.3], [-115.7, -37], [-117.4, -40]], -1.2, 24, WALL, { topSlot: 'floor', topColor: DECK });
  extrude(out, 'stone', [[-98.5, -79], [-81.5, -94], [-89, -106.8], [-94.6, -103], [-95, -96], [-104, -88]], -1.2, 24, WALL, { topSlot: 'floor', topColor: DECK });
  gate(out, [-125.4, 100.1], [-107.5, 118.1], 14, 31.7, 5.4, detail);
  gate(out, [57.1, 120.9], [76.5, 111.9], 13, 30.1, 5.2, detail);
  gate(out, [-103.2, -99.2], [-116.1, -82.1], 15, 29.9, 2.8, detail);
  // Boxes on the roof terrace; two carry screens toward the south.
  for (const [x0, z0, x1, z1, screen] of detail < 1 ? [] : [[-32.5, 110.2, -17, 116.6, 1], [-6.4, 105.6, 9.6, 113.6, 1], [-111, 80, -104.6, 87.6, 0]]) {
    block(out, 'paint', x0, z0, x1, z1, 30, 37, LOUVRE, { topSlot: 'floor', topColor: ROOF });
    if (screen && detail > 0) flat(out, 'glass', facade([x0, z1], [1, 0]), 1.2, x1 - x0 - 1.2, 32, 36, pick(detail, 0, 0.2, 0.1, 0.07), BOARD);
  }
  if (detail > 1) for (const i of range(S.length - 1)) if (i % 2 === 0) {
    const p = lerp(at(S[i], 24, 0), at(S[i + 1], 24, 0), 0.4);
    block(out, 'paint', p[0] - 1.6, p[2] - 1, p[0] + 1.6, p[2] + 1, 30.1, 31.7, STEEL);
  }
  // Babe Ruth Plaza: the raised terrace along 161st Street, with its granite wall and stairs.
  const PLAZA = [[-126, 62], [-134, 92], [-132, 126], [-120, 146.4], [-100, 149.4], [-80, 153.6], [-58, 146], [-20, 149.6], [8, 140.4], [60, 138.4], [82, 136.8], [97, 117], [98.6, 92.6], [80, 92], [60, 108], [0, 118], [-60, 118], [-96, 104], [-114, 80]];
  extrude(out, 'floor', detail ? PLAZA : PLAZA.filter((_, i) => i % 2 === 0), -1.2, 5.35, GRANITE, { topColor: PAVE });
  if (detail < 1) return;
  for (const [a, b] of [[[-20, 149.6], [8, 140.4]], [[-80, 153.6], [-58, 146]]]) {
    const F = facade(a, sub(b, a)), l = Math.hypot(...sub(b, a));
    stairs(out, 'floor', F, l * 0.2, l * 0.8, 0.6, 5.35, 0, 7.5, pick(detail, 1, 4, 8, 16), PAVE);
  }
  if (detail > 1) for (const [a, b] of [[[8, 140.4], [60, 138.4]], [[60, 138.4], [82, 136.8]], [[-58, 146], [-20, 149.6]], [[-100, 149.4], [-80, 153.6]]]) {
    const F = facade(a, sub(b, a)), l = Math.hypot(...sub(b, a));
    stud(out, 'floor', F, 0, l, 5.3, 6.3, -0.4, 0.05, GRANITE);
    quad4(out, 'floor', F.P(l, 5.3, -0.4), F.P(0, 5.3, -0.4), F.P(0, 6.3, -0.4), F.P(l, 6.3, -0.4), GRANITE);
  }
}

function build(out, detail) {
  const S = bays(pick(detail, 11, 17, 33, 33));
  field(out, detail);
  bowl(out, S, detail);
  frieze(out, S, detail);
  structure(out, S, detail);
  outerWall(out, S, detail);
  outfield(out, detail);
  board(out, [-7, -91], [20, -88], 17, 25, detail);
  board(out, [20, -88], [46.6, -75], 17, 27.8, detail);
  board(out, [47.4, -73.4], [70, -47.6], 15.8, 34, detail, { thick: 3.4 });
  board(out, [70.8, -46.6], [79.4, -26], 17, 27.8, detail);
  board(out, [79.4, -26], [82, -4], 17, 27.8, detail);
  grounds(out, S, detail);
  // Dugouts and foul poles.
  if (detail > 0) {
    for (const [a, b] of [[[-65.4, 20], [-67.4, 39.6]], [[-43.6, 61.2], [-23, 59.6]]]) {
      const d = unit([b[1] - a[1], a[0] - b[0]]), k = a[1] < 40 ? [6, 0] : [0, -4.4];
      extrude(out, 'paint', [a, b, [b[0] + k[0], b[1] + k[1]], [a[0] + k[0], a[1] + k[1]]], 0, 2.7 + 0 * d[0], NAVY2, { topColor: NAVY2 });
    }
    const r = pick(detail, 0, 0.4, 0.28, 0.2);
    for (const [x, z] of [[-48.4, -51.6], [47.6, 44]]) block(out, 'paint', x - r, z - r, x + r, z + r, 0, 24, YELLOW);
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'paint', 'floor', 'glass'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
