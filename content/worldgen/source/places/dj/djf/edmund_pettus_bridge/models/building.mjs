/**
 * Edmund Pettus Bridge in Selma, Alabama (1940, engineer Henson K. Stephenson), which carries US 80 Business over the Alabama River: a
 * steel through arch of 250 ft whose two ribs are joined over the road by plates with rounded openings, ten open concrete arches
 * that shrink toward the south bank, scalloped brackets under the walks, and aluminum-gray railings between concrete posts. State
 * troopers beat the voting rights marchers at its south end on 7 March 1965.
 *
 * Frame (footprint.json): origin at the middle of the bridge on its center line, +X along the road to the south-east (away from
 * Selma), +Z downstream to the south-west, Y above the river's level in the World (20.87 m over the sea). Spans, piers, panels,
 * members and elevations come off the four measured sheets of HAER AL-209 (2023, in feet: `X` and `E` turn them into model
 * meters), the road's heights off the airborne laser survey, which agree within a hand's width. Drawing coordinates along the
 * bridge are feet from the north end. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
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
/** The walls of a regular tower of `n` sides: face i as a facade, u = 0 at its middle. */
const faces = ([x, z], r, n, turn = 0) =>
  range(n).map((i) => {
    const a = turn + ((i + 0.5) / n) * 2 * Math.PI,
      d = r * Math.cos(Math.PI / n);
    return { ...facade([x + d * Math.cos(a), z + d * Math.sin(a)], [Math.sin(a), -Math.cos(a)]), half: r * Math.sin(Math.PI / n) };
  });
export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.05 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const STEEL = rgb('d8dbd9'),
  STEEL2 = rgb('cdd1d0'),
  RAIL = rgb('d6dad9'),
  RUST = rgb('a08f7e');
const PIER = rgb('978e81'),
  PIER2 = rgb('857d70'),
  ARCH = rgb('b0aa9d'),
  EDGE = rgb('a0998b'),
  BRACKET = rgb('a39b8e'),
  POST = rgb('978e81'),
  UNDER = rgb('7b756b');
const ROAD = rgb('837d76'),
  WALK = rgb('a59a8a'),
  CURB = rgb('998d7d'),
  OCHRE = rgb('b58c48'),
  LINE = rgb('e4e0d4'),
  BLACK = rgb('2c2d30'),
  SIGN = rgb('e0a126');

const RIVER = 20.87,
  FT = 0.3048;
const X = (ft) => -190.4 + ft * FT;
const E = (ft) => ft * FT - RIVER;
export const X0 = -190.4,
  X1 = 190.2;

/** Road heights over the sea every ten meters from x -200, off the laser survey (2016). */
const PROFILE = [
  41.6, 42.1, 42.64, 43.18, 43.72, 44.28, 44.83, 45.38, 45.92, 46.46, 46.97, 47.36, 47.7, 48.0, 48.29, 48.48, 48.61, 48.72, 48.78, 48.8, 48.75,
  48.63, 48.46, 48.26, 48.0, 47.68, 47.3, 46.88, 46.4, 45.88, 45.3, 44.67, 43.98, 43.28, 42.58, 41.89, 41.2, 40.48, 39.82, 39.21, 38.83,
];
export function deck(x) {
  const t = Math.max(0, Math.min(PROFILE.length - 1.001, (x + 200) / 10)),
    i = Math.floor(t);
  return PROFILE[i] + (PROFILE[i + 1] - PROFILE[i]) * (t - i) - RIVER;
}

/** The piers, in feet: station; half widths along the bridge at the shaft's head and foot and of the stem's head and foot; elevation of the
 * step between shaft and stem and of the stem's foot; reach of a leg across the bridge; top of the pilaster's thick part. */
const pier = (at, top, foot, stem, base, step, bottom, zi, zo, wide) => ({ at, top, foot, stem, base, step, bottom, zi, zo, wide });
const PIERS = [
  pier(68.83, 2.5, 3.4, 4.3, 5.2, 106, 58, 11, 20.6, 97),
  pier(187.92, 2.95, 3.7, 4.7, 6.2, 110.5, 50, 11.2, 26.2, 97.5),
  pier(437.87, 2.95, 3.7, 4.7, 6.2, 110.5, 50, 11.2, 26.2, 97.5),
  pier(592.35, 2.5, 3.4, 4.3, 6.2, 109.3, 46, 11, 20.6, 97.6),
  pier(712.85, 1.9, 3.7, 4, 5.4, 122.3, 88, 11, 20.2, 114),
  pier(820.6, 2, 3.4, 3.7, 4.7, 122, 88, 11, 20.2, 114),
  pier(914.92, 1.8, 3.2, 3.4, 4.2, 121, 90, 11, 20.2, 114),
  pier(996.62, 1.7, 3, 3.3, 4.1, 120, 90, 11, 20, 114),
  pier(1066.9, 1.6, 2.8, 3.1, 3.9, 119, 90, 11, 20, 114),
  pier(1125.65, 1.6, 2.7, 3, 3.8, 118, 90, 11, 20, 113.5),
  pier(1173.9, 1.6, 2.6, 2.8, 3.6, 117.3, 90, 11, 20, 113),
];
const NORTH = 19.8,
  SOUTH = 1215.4,
  END = 1248.58;
/** The concrete arches: the piers they spring from (or a station), elevation of the crown and of both springs, panels. */
const ARCHES = [
  { a: 0, b: 1, crown: 139.6, l: 108, r: 106.5, n: 7 },
  { a: 2, b: 3, crown: 155.6, l: 107, r: 107, n: 9 },
  { a: 3, b: 4, crown: 155.3, l: 107, r: 118.5, n: 7 },
  { a: 4, b: 5, crown: 153, l: 120, r: 119, n: 7 },
  { a: 5, b: 6, crown: 148.6, l: 119.5, r: 117.6, n: 7 },
  { a: 6, b: 7, crown: 144, l: 119, r: 116.8, n: 5 },
  { a: 7, b: 8, crown: 138.6, l: 117, r: 115.8, n: 5 },
  { a: 8, b: 9, crown: 134.3, l: 115.8, r: 115.2, n: 5 },
  { a: 9, b: 10, crown: 130.3, l: 115.2, r: 114.4, n: 5 },
  { a: 10, b: 11, crown: 127.3, l: 114.4, r: 113, n: 5 },
];
/** Panel points of the steel span, in feet from pier 2. */
const PANELS = [17.98, 34.98, 50.48, 65.48, 79.46, 93.46, 107.46, 121.46, 135.46, 149.46, 163.46, 177.46, 192.46, 206.9, 219.9, 232.9];
const P2 = PIERS[1].at,
  P3 = PIERS[2].at;
const pierAt = (i) => (i < 11 ? PIERS[i].at : SOUTH);

/** Every panel point with a railing post and a bracket: x, and the arch it stands on, if any. */
const STATIONS = [
  ...[37.2, 52.8].map((ft) => ({ x: X(ft), bent: true })),
  ...PIERS.map((p) => ({ x: X(p.at), pier: true })),
  ...PANELS.map((ft) => ({ x: X(P2 + ft), steel: true })),
  ...ARCHES.flatMap((A) => range(A.n - 1).map((i) => ({ x: X(pierAt(A.a) + ((pierAt(A.b) - pierAt(A.a)) * (i + 1)) / A.n), arch: A }))),
  { x: X(NORTH), end: true },
  { x: X(SOUTH), end: true },
  { x: X0 + 0.4, end: true },
  { x: X1 - 0.4, end: true },
].sort((a, b) => a.x - b.x);
/** From the center line to the outside of the walk: wider on the steel span, and on the plaza at the north end. */
const wide = (x) => (x > X(P2) - 0.1 && x < X(P3) + 0.1 ? 8.95 : x < X(NORTH) - 0.1 ? 9.75 : 8.29);

const CURBZ = 6.45,
  WALKY = 0.23;

// ---------------------------------------------------------------- members
const sub = (a, b) => a.map((v, i) => v - b[i]);
const unit = (a) => a.map((v) => v / Math.hypot(...a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const go = (p, d, k) => p.map((v, i) => v + d[i] * k);
/** A straight box from a to b, `t` thick along `side` and `w` deep across it. */
function bar(out, slot, a, b, w, t, side, color, { caps = false, faces: which = [0, 1, 2, 3] } = {}) {
  const d = unit(sub(b, a)),
    k = d[0] * side[0] + d[1] * side[1] + d[2] * side[2],
    s = unit(go(side, d, -k)),
    v = cross(d, s);
  const ringAt = (p) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => go(go(p, v, (i * w) / 2), s, (j * t) / 2));
  const [A, B] = [ringAt(a), ringAt(b)],
    looks = [go([0, 0, 0], s, -1), v, s, go([0, 0, 0], v, -1)];
  for (const q of which) face(out, slot, [A[q], A[(q + 1) % 4], B[(q + 1) % 4], B[q]], looks[q], color);
  if (caps) {
    face(out, slot, A, go([0, 0, 0], d, -1), color);
    face(out, slot, B, d, color);
  }
}
/** A box that narrows upward: halves along x and reaches across z at its foot and its head. */
function shaft(out, slot, x, s, [y, hx, zi, zo], [Y, Hx, Zi, Zo], color, { top = true } = {}) {
  const at = (yy, h, a, b) => [[x - h, yy, s * a], [x + h, yy, s * a], [x + h, yy, s * b], [x - h, yy, s * b]];
  const [A, B] = [at(y, hx, zi, zo), at(Y, Hx, Zi, Zo)],
    looks = [[0, 0, -s], [1, 0, 0], [0, 0, s], [-1, 0, 0]];
  for (const q of range(4)) face(out, slot, [A[q], A[(q + 1) % 4], B[(q + 1) % 4], B[q]], looks[q], color);
  if (top) face(out, slot, B, UP, color);
}

// ---------------------------------------------------------------- the road
function road(out, L) {
  let xs = STATIONS.filter((q, i) => L > 2 || q.pier || q.end || i % 2).map((q) => q.x);
  xs[0] = X0;
  xs[xs.length - 1] = X1;
  if (L < 2) xs = [X0, X(NORTH), ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => X(PIERS[i].at)), X(SOUTH), X1];
  if (L === 1) xs = [...xs, ...ARCHES.slice(1, 4).map((A) => X((pierAt(A.a) + pierAt(A.b)) / 2)), X(P2 + 83), X(P2 + 166)].sort((a, b) => a - b);
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]],
      [ya, yb] = [deck(a), deck(b)],
      w = wide((a + b) / 2),
      far = L < 2;
    const strip = (slot, z0, z1, h0, h1, color, dir = UP) => face(out, slot, [[a, ya + h0, z0], [b, yb + h0, z0], [b, yb + h1, z1], [a, ya + h1, z1]], dir, color);
    if (far) strip('road', -w, w, 0.05, 0.05, ROAD);
    else {
      strip('road', -CURBZ, CURBZ, 0, 0, ROAD);
      for (const s of [-1, 1]) {
        strip('concrete', s * CURBZ, s * w, WALKY, WALKY, WALK);
        strip('concrete', s * CURBZ, s * CURBZ, 0, WALKY, CURB, [0, 0, -s]);
      }
    }
    for (const s of [-1, 1]) strip('concrete', s * w, s * w, far ? (L ? -1 : -1.1) : -0.62, far ? 1 : WALKY, EDGE, [0, 0, s]);
    // The floor's underside; between the brackets it is broken up by beams.
    strip('concrete', -w, w, far ? -1 : -0.62, far ? -1 : -0.62, UNDER, DOWN);
    if (far) for (const s of [-1, 1]) if (L) strip('concrete', s * w, s * w, 0.05, 1, EDGE, [0, 0, -s]);
    if (L > 1 && i > 0 && i < xs.length - 2) {
      // The raised divider between the carriageways.
      for (const s of [-1, 1]) strip('paint', s * 0.3, s * 0.12, 0, 0.27, OCHRE, [0, 0.6, s]);
      strip('paint', -0.12, 0.12, 0.27, 0.27, OCHRE);
    }
  }
  // Where the walk's edge jumps out: at the steel span and the north plaza.
  if (L > 1)
    for (const [x, d, w0, w1] of [[X(P2), -1, 8.29, 8.95], [X(P3), 1, 8.29, 8.95], [X(NORTH), 1, 8.29, 9.75]])
      for (const s of [-1, 1]) {
        const y = deck(x);
        face(out, 'concrete', [[x, y - 0.62, s * w0], [x, y - 0.62, s * w1], [x, y + WALKY, s * w1], [x, y + WALKY, s * w0]], [d, 0, 0], EDGE);
      }
  if (L > 1)
    for (const x of [X0, X1]) {
      const y = deck(x), d = Math.sign(x), w = wide(x);
      for (const s of [-1, 1]) face(out, 'concrete', [[x, y, s * CURBZ], [x, y, s * w], [x, y + WALKY, s * w], [x, y + WALKY, s * CURBZ]], [d, 0, 0], CURB);
    }
  if (L < 3) return;
  for (let x = X0 + 6; x < X1 - 4; x += 12.19)
    for (const z of [-3.35, 3.35]) face(out, 'paint', [[x, deck(x) + 0.025, z - 0.06], [x + 3.05, deck(x + 3.05) + 0.025, z - 0.06], [x + 3.05, deck(x + 3.05) + 0.025, z + 0.06], [x, deck(x) + 0.025, z + 0.06]], UP, LINE);
}

/** Railings: concrete posts at every panel point, two rails, thin balusters and a pressed panel beside every post. */
function railings(out, L) {
  for (const s of [-1, 1]) {
    for (const { x, end, pier: stands } of STATIONS) {
      const y = deck(x),
        w = wide(x) - 0.02,
        h = end ? 0.42 : 0.2,
        top = y + WALKY + (end ? 1.5 : stands ? 1.42 : 1.24);
      block(out, 'concrete', x - h, s * w - 0.24, x + h, s * w + 0.24, y - 0.75, top, POST, { bottom: L > 2 });
      if (L > 2 && !end) block(out, 'concrete', x - 0.33, s * w - 0.17, x + 0.33, s * w + 0.17, y + WALKY - 0.05, y + WALKY + 1.08, POST);
    }
    for (let i = 0; i + 1 < STATIONS.length; i++) {
      const [a, b] = [STATIONS[i].x + (STATIONS[i].end ? 0.4 : 0.18), STATIONS[i + 1].x - (STATIONS[i + 1].end ? 0.4 : 0.18)],
        w = wide((a + b) / 2) - 0.02;
      if (b - a < 0.5) continue;
      const at = (x, h) => [x, deck(x) + WALKY + h, s * w];
      bar(out, 'steel', at(a, 0.99), at(b, 0.99), 0.1, 0.1, [0, 0, 1], RAIL);

      if (L > 2) bar(out, 'steel', at(a, 0.74), at(b, 0.74), 0.05, 0.05, [0, 0, 1], RAIL);
      if (L > 2) bar(out, 'steel', at(a, 0.1), at(b, 0.1), 0.06, 0.06, [0, 0, 1], RAIL);
      else for (const d of [-1, 1]) face(out, 'steel', [at(a, 0.07), at(b, 0.07), at(b, 0.17), at(a, 0.17)].map((p) => [p[0], p[1], p[2] + d * 0.012]), [0, 0, d], RAIL);
      if (L < 3) continue;
      const stick = (x, h, k, c) => {
        for (const d of [-1, 1]) face(out, 'steel', [at(x - k, 0.12), at(x + k, 0.12), at(x + k, h), at(x - k, h)].map((p) => [p[0], p[1], p[2] + d * 0.012]), [0, 0, d], c);
      };
      const n = Math.max(2, Math.round((b - a) / 0.52));
      for (const j of range(n - 1)) stick(a + ((b - a) * (j + 1)) / n, j % 2 ? 0.5 : 0.95, 0.024, RAIL);
      for (const x of [a + 0.34, b - 0.34]) stick(x, 0.72, 0.12, STEEL2);
    }
  }
}

/** The scalloped floor: a bracket and a cross beam at every panel point and a shallow arch of concrete from one to the next. */
function floor(out, L) {
  const inner = 5.7;
  const line = L > 2 ? [[0, 0.98], [0.5, 1.02], [1.3, 1.16], [2.1, 1.42]] : [[0, 0.98]];
  for (const q of STATIONS) {
    if (q.end) continue;
    const { x } = q,
      y = deck(x),
      w = wide(x);
    for (const s of [-1, 1]) {
      const pts = line.filter(([d]) => w - d > inner + 0.2).map(([d, h]) => [s * (w - d), y - h]);
      pts.push([s * inner, y - 1.75]);
      for (const d of [-1, 1]) face(out, 'concrete', [...pts.map(([z, yy]) => [x + d * 0.24, yy, z]), [x + d * 0.24, y - 0.6, s * inner], [x + d * 0.24, y - 0.6, s * w]], [d, 0, 0], BRACKET);
      for (let i = 0; i + 1 < pts.length; i++) {
        const [a, b] = [pts[i], pts[i + 1]];
        face(out, 'concrete', [[x - 0.24, a[1], a[0]], [x + 0.24, a[1], a[0]], [x + 0.24, b[1], b[0]], [x - 0.24, b[1], b[0]]], [0, -1, s * 0.3], PIER2);
      }
      face(out, 'concrete', [[x - 0.24, y - 0.62, s * w], [x + 0.24, y - 0.62, s * w], [x + 0.24, y - 0.98, s * w], [x - 0.24, y - 0.98, s * w]], [0, 0, s], BRACKET);
    }
    bar(out, 'concrete', [x, y - 1.18, -inner], [x, y - 1.18, inner], 1.14, 0.48, [1, 0, 0], UNDER, { faces: [0, 2, 1] });
  }
  const k = L > 2 ? 6 : 1;
  for (let i = 1; i + 2 < STATIONS.length; i++) {
    const [a, b] = [STATIONS[i].x + 0.2, STATIONS[i + 1].x - 0.2];
    if (STATIONS[i].end && STATIONS[i + 1].end) continue;
    const at = (t) => {
      const x = a + (b - a) * t;
      return [x, deck(x) - (L > 2 ? 0.92 + 0.72 * Math.pow(Math.abs(2 * t - 1), 2.2) : 1.2)];
    };
    for (const s of [-1, 1])
      for (const j of range(k)) {
        const [p, q] = [at(j / k), at((j + 1) / k)];
        for (const [z, d] of L > 2 ? [[inner, 1], [inner - 0.34, -1]] : [[inner, 1]]) face(out, 'concrete', [[p[0], p[1], s * z], [q[0], q[1], s * z], [q[0], deck(q[0]) - 0.6, s * z], [p[0], deck(p[0]) - 0.6, s * z]], [0, 0, s * d], BRACKET);
        face(out, 'concrete', [[p[0], p[1], s * inner], [q[0], q[1], s * inner], [q[0], q[1], s * (inner - 0.34)], [p[0], p[1], s * (inner - 0.34)]], DOWN, PIER2);
      }
  }
}

// ---------------------------------------------------------------- concrete arches and piers
const RIB = [3.52, 5.42]; // a concrete rib from its inner to its outer side
const springs = (A) => {
  const [p, q] = [PIERS[A.a], PIERS[A.b]];
  return [X(pierAt(A.a) + (p.stem + p.foot) / 2 - 0.3), X(pierAt(A.b) - (q ? (q.stem + q.foot) / 2 - 0.3 : 0))];
};
/** Height of an arch's back at x. */
function back(A, x) {
  const [a, b] = springs(A),
    m = (a + b) / 2,
    t = Math.min(1, Math.abs(x - m) / (m - a));
  return E(A.crown) - (E(A.crown) - E(x < m ? A.l : A.r)) * Math.pow(t, 2.4);
}
function concreteArch(out, A, L) {
  const [a, b] = springs(A),
    n = L > 2 ? (A.n > 6 ? 18 : 14) : [4, 6, 8][L];
  const line = range(n + 1).map((i) => {
    // Points crowd toward the steep ends.
    const u = -Math.cos((Math.PI * i) / n),
      v = u * 0.7 + ((2 * i) / n - 1) * 0.3,
      x = (a + b) / 2 + ((b - a) / 2) * v,
      e = 0.05,
      slope = (back(A, Math.min(b, x + e)) - back(A, Math.max(a, x - e))) / (Math.min(b, x + e) - Math.max(a, x - e)),
      k = Math.hypot(1, slope),
      t = (A.n > 6 ? 0.62 : 0.52) + 0.32 * v * v;
    return { p: [x, back(A, x)], q: [x + (slope / k) * t, back(A, x) - t / k] };
  });
  // The ends run down the piers as thin pilasters.
  const foot = (i, d) => Math.max(E(PIERS[Math.min(i, 10)].bottom), d);
  line.unshift({ p: [a, foot(A.a, E(84))], q: [a + 0.62, foot(A.a, E(84))] });
  line.push({ p: [b, foot(A.b, E(84))], q: [b - 0.62, foot(A.b, E(84))] });
  for (const s of [-1, 1])
    for (let i = 0; i + 1 < line.length; i++) {
      const [g, h] = [line[i], line[i + 1]],
        flank = i === 0 || i === line.length - 2;
      if (flank && L < 1) continue;
      for (const [z, d] of [[RIB[0], -1], [RIB[1], 1]]) {
        const pts = [[...g.p, s * z], [...h.p, s * z], [...h.q, s * z], [...g.q, s * z]];
        face(out, 'concrete', pts, [0, 0, s * d], ARCH);
      }
      const across = (u, v, dir, c) => face(out, 'concrete', [[...u, s * RIB[0]], [...v, s * RIB[0]], [...v, s * RIB[1]], [...u, s * RIB[1]]], dir, c);
      const dx = h.p[0] - g.p[0], dy = h.p[1] - g.p[1];
      if (!flank) across(g.p, h.p, [-dy, dx, 0], ARCH);
      across(g.q, h.q, [dy, -dx, 0], EDGE);
    }
  if (L < 1) return;
  // The columns on the arch's back and the struts between the ribs.
  const cols = STATIONS.filter((q) => q.arch === A && (L > 1 || A.n > 5));
  for (const { x } of cols) {
    const y = Math.min(back(A, x - 0.28), back(A, x + 0.28)) - 0.1,
      Y = deck(x) - (L > 1 ? 1.7 : 1);
    if (Y - y < 0.35) continue;
    for (const s of [-1, 1]) {
      const z = (s * (RIB[0] + RIB[1])) / 2;
      block(out, 'concrete', x - 0.26, z - 0.8, x + 0.26, z + 0.8, y, Y, BRACKET, { top: false });
      if (L > 2) {
        block(out, 'concrete', x - 0.38, z - 0.92, x + 0.38, z + 0.92, Y - 0.3, Y + 0.05, BRACKET, { bottom: true });
        if (Y - y > 2) block(out, 'concrete', x - 0.38, z - 0.92, x + 0.38, z + 0.92, y - 0.2, y + 0.42, BRACKET);
      }
    }
  }
  if (L > 1)
    for (const t of A.n > 6 ? [0.13, 0.87] : []) {
      const x = a + (b - a) * t,
        y = back(A, x) - 0.75;
      block(out, 'concrete', x - 0.25, -RIB[0], x + 0.25, RIB[0], y - 0.45, y + 0.35, PIER2, { bottom: true });
    }
}
function piers(out, L) {
  for (const [i, p] of PIERS.entries()) {
    const x = X(p.at),
      f = (v) => v * FT,
      big = i === 1 || i === 2,
      head = deck(x) - (L > 1 ? 1.72 : 1),
      step = E(p.step);
    for (const s of [-1, 1]) {
      const zo = f(p.zo),
        zi = f(p.zi);
      if (L === 0) {
        shaft(out, 'concrete', x, s, [E(p.bottom), f(p.base), zi, zo], [head, f(p.top), zi, zo - 0.4], PIER, { top: false });
        continue;
      }
      shaft(out, 'concrete', x, s, [step - 0.05, f(p.foot), zi + 0.12, zo - 0.25], [head, f(p.top), zi + 0.12, zo - 0.45], PIER, { top: L > 1 });
      shaft(out, 'concrete', x, s, [E(p.bottom), f(p.base), zi - 0.1, zo + (big ? 0.6 : 0.35)], [step, f(p.stem), zi - 0.1, zo], PIER);
      if (L < 2) continue;
      // Pilasters down the outer face: slender above, broad and grooved below, with sloping heads.
      const w = E(p.wide),
        out1 = zo + 0.3;
      if (L > 2) shaft(out, 'concrete', x, s, [step - 0.4, f(big ? 1.5 : 1.3), zo - 0.8, zo + 0.02], [head, f(big ? 0.95 : 0.8), zo - 0.8, zo - 0.2], PIER2, { top: false });
      if (L > 2) shaft(out, 'concrete', x, s, [w - 0.4, f(big ? 1.7 : 1.5), zo - 0.6, out1 + 0.1], [step + (big ? 3 : 1.6), f(big ? 1.5 : 1.3), zo - 0.6, out1 - 0.12], PIER2);
      const low = zo + (big ? 0.95 : 0.7);
      shaft(out, 'concrete', x, s, [E(p.bottom), f(big ? 3.1 : 2.3), zo - 0.6, low + 0.2], [w - 0.35, f(big ? 2.5 : 1.8), zo - 0.6, low - 0.12], PIER, { top: false });
      shaft(out, 'concrete', x, s, [w - 0.35, f(big ? 2.5 : 1.8), zo - 0.6, low - 0.12], [w, f(big ? 1.7 : 1.4), zo - 0.6, low - 0.45], PIER2);
      if (L < 3) continue;
      for (const k of [-1, 1]) {
        const h = f(big ? 0.9 : 0.6);
        face(out, 'concrete', [[x + k * h - 0.09, E(p.bottom), s * (low + 0.23)], [x + k * h + 0.09, E(p.bottom), s * (low + 0.23)], [x + k * h + 0.09, w - 0.6, s * (low - 0.07)], [x + k * h - 0.09, w - 0.6, s * (low - 0.07)]], [0, 0, s], PIER2);
      }
      if (!big && i !== 0 && i !== 3) continue;
      // Flutes on the faces that look along the bridge.
      const lean = (f(p.foot) - f(p.top)) / (head - step);
      for (const d of [-1, 1])
        for (const j of range(big ? 6 : 3)) {
          const z = big ? 4.6 + j * 0.42 : 4.2 + j * 0.5,
            at = (y) => x + d * (f(p.foot) - (y - step) * lean + 0.025);
          face(out, 'concrete', [[at(step + 0.5), step + 0.5, s * (z - 0.07)], [at(step + 0.5), step + 0.5, s * (z + 0.07)], [at(head - 0.4), head - 0.4, s * (z + 0.07)], [at(head - 0.4), head - 0.4, s * (z - 0.07)]], [d, 0, 0], rgb('6d665b'));
        }
    }
    if (L === 0) continue;
    // Struts from leg to leg: one under the floor, one low over the water.
    const zi = f(p.zi) + 0.2,
      beams = [[deck(x) - (big ? 4.3 : 3.6), deck(x) - (big ? 3.1 : 2.5), 0.45]];
    if (i < 4 && i > 0) beams.push([E(89), E(97), 0.9]);
    for (const [y, Y, h] of beams) {
      block(out, 'concrete', x - h, -zi, x + h, zi, y, Y, PIER2, { bottom: true });
      if (L > 2)
        for (const s of [-1, 1]) {
          const q = [[0, 0], [0.9, 0], [0.27, -0.27], [0, -0.9]].map(([u, v]) => [s * (zi - 0.35 - u), y + v]);
          for (const d of [-1, 1]) for (const t of [[0, 1, 2], [0, 2, 3]]) face(out, 'concrete', t.map((j) => [x + d * (h - 0.02), q[j][1], q[j][0]]), [d, 0, 0], PIER2);
          for (const [j, m] of [[1, 2], [2, 3]]) face(out, 'concrete', [[x - h, q[j][1], q[j][0]], [x + h, q[j][1], q[j][0]], [x + h, q[m][1], q[m][0]], [x - h, q[m][1], q[m][0]]], [0, -1, -s], PIER2);
        }
    }
  }
}
/** Both abutments: walls up to the road's edge, and the two bents on the Selma bank. */
function abutments(out, L) {
  const [a, b] = [X(NORTH), X(SOUTH)];
  block(out, 'concrete', X0 + 0.02, -9.4, a + 0.3, 9.4, 3, deck(X0) - 0.7, PIER);
  if (L > 1) block(out, 'concrete', a - 0.6, -7.7, a + 0.32, 7.7, 3, deck(a) - 0.64, PIER2);
  block(out, 'concrete', b - 0.4, -7.9, X1 - 0.02, 7.9, 6, deck(X1) - 0.7, PIER);
  if (L < 1) return;
  block(out, 'concrete', b - 0.42, -7.7, b + 0.8, 7.7, 6, deck(b) - 0.7, PIER2);
  for (const ft of [37.2, 52.8])
    for (const s of [-1, 1]) block(out, 'concrete', X(ft) - 0.3, s * 4.5 - 0.8, X(ft) + 0.3, s * 4.5 + 0.8, 0, deck(X(ft)) - (L > 1 ? 1.72 : 1), PIER, { top: false });
}

// ---------------------------------------------------------------- the steel arch
/** Back and belly of a rib at the same cuts, in feet from pier 2 and elevations; the other half mirrors it about 125 ft. */
const HALF_RIB = [
  [4.7, 110.5, 10.8, 106.4],
  [20.9, 128.4, 24.3, 125.3],
  [37.2, 146.4, 40.5, 143.2],
  [50.4, 158.8, 53.1, 155.6],
  [62, 167.2, 64.3, 164.2],
  [76.2, 176.9, 78, 173.6],
  [93.2, 185.2, 94.5, 181.9],
  [107.2, 189.4, 107.9, 186.1],
  [125, 191, 125, 187.7],
];
const CUTS = [...HALF_RIB, ...HALF_RIB.slice(0, -1).reverse().map(([a, b, c, d]) => [250 - a, b, 250 - c, d])];
/** The rib at cut t (0 to 16, in between on a smooth curve): back and belly in model meters. */
function ribAt(t) {
  const i = Math.min(CUTS.length - 2, Math.floor(t)),
    u = t - i,
    at = (k) => CUTS[Math.max(0, Math.min(CUTS.length - 1, k))];
  const [p, q, r, s] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const v = range(4).map((k) => 0.5 * (2 * q[k] + (r[k] - p[k]) * u + (2 * p[k] - 5 * q[k] + 4 * r[k] - s[k]) * u * u + (3 * q[k] - p[k] - 3 * r[k] + s[k]) * u * u * u));
  return { p: [X(P2 + v[0]), E(v[1])], q: [X(P2 + v[2]), E(v[3])] };
}
/** The cut whose belly lies over x. */
function cutAt(x, key = 'q') {
  let [a, b] = [0, 16];
  for (let i = 0; i < 24; i++) {
    const m = (a + b) / 2;
    if (ribAt(m)[key][0] < x) a = m;
    else b = m;
  }
  return (a + b) / 2;
}
const IN = 6.6,
  OUT = 7.42; // a rib from its inner to its outer side
function steelArch(out, L) {
  const n = [8, 16, 24, 48][L],
    cut = range(n + 1).map((i) => ribAt((16 * i) / n));
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const [g, h] = [cut[i], cut[i + 1]],
        d = [h.p[0] - g.p[0], h.p[1] - g.p[1]];
      for (const [z, k] of [[IN, -1], [OUT, 1]]) face(out, 'steel', [[...g.p, s * z], [...h.p, s * z], [...h.q, s * z], [...g.q, s * z]], [0, 0, s * k], STEEL);
      const across = (a, b, dir, c) => face(out, 'steel', [[...a, s * IN], [...b, s * IN], [...b, s * OUT], [...a, s * OUT]], dir, c);
      across(g.p, h.p, [-d[1], d[0], 0], STEEL);
      across(g.q, h.q, [d[1], -d[0], 0], STEEL2);
    }
  // The frames between the ribs: over the road from portal to portal, and under it on each leg.
  const node = (ft) => {
    const { p, q } = ribAt(cutAt(X(P2 + ft), 'p')),
      nrm = unit([p[0] - q[0], p[1] - q[1], 0]);
    return { c: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0], n: nrm, t: [nrm[1], -nrm[0], 0] };
  };
  const over = L ? [65.7, 84.5, 103, 121.3, 139.7, 158.4, 177] : [65.7, 121.3, 177];
  const under = [[13, 23.5, 33.5], [216.5, 226.5, 237]];
  const DEEP = 0.96,
    Z = [-IN, -2.36, 2.36, IN];
  const on = (g, z, a, b) => go(go([g.c[0], g.c[1], z], g.t, a), g.n, b);
  for (const [k, set] of [over, ...(L > 1 ? under : [])].entries()) {
    const N = set.map(node);
    for (const g of N) {
      bar(out, 'steel', on(g, -IN, 0, 0), on(g, IN, 0, 0), L ? DEEP : 1.2, L > 1 ? 0.14 : 0.5, g.t, STEEL2, L ? {} : { faces: [0, 2, 3, 1] });
      if (L > 2 || (L > 1 && k === 0)) for (const b of [-DEEP / 2, DEEP / 2]) bar(out, 'steel', on(g, -IN, 0, b), on(g, IN, 0, b), 0.06, 0.5, g.t, STEEL);
    }
    if (!L) continue;
    for (let i = 0; i + 1 < N.length; i++) {
      const [g, h] = [N[i], N[i + 1]];
      for (const z of [Z[1], Z[2]]) {
        bar(out, 'steel', on(g, z, 0.05, 0), on(h, z, -0.05, 0), L > 1 ? DEEP * 0.94 : 0.8, L > 1 ? 0.12 : 0.4, [0, 0, 1], STEEL2);
        if (L > 2 || (L > 1 && k === 0)) for (const b of [-DEEP / 2, DEEP / 2]) bar(out, 'steel', on(g, z, 0.2, b), on(h, z, -0.2, b), 0.05, 0.42, [0, 0, 1], STEEL);
      }
    }
    if (L < 3) continue;
    // Rounded corners of the plates, above and below, in every opening.
    const R = 1.05,
      arc = [0, 1, 2, 3, 4].map((j) => (j * Math.PI) / 8);
    const corner = (g, z, dt, dz, r) => {
      const [t0, z0] = [dt * 0.24, z + dz * 0.18];
      for (const b of [-DEEP / 2, DEEP / 2]) {
        const pts = [[t0, z0], ...arc.map((v) => [t0 + dt * r * (1 - Math.sin(v)), z0 + dz * r * (1 - Math.cos(v))])].map(([t, q]) => on(g, q, t, b));
        for (let j = 1; j + 1 < pts.length; j++) for (const d of [-1, 1]) face(out, 'steel', [pts[0], pts[j], pts[j + 1]], go([0, 0, 0], g.n, d), b > 0 ? STEEL : STEEL2);
      }
    };
    for (const [i, g] of N.entries())
      for (const dt of [-1, 1]) {
        const open = i + dt < 0 || i + dt >= N.length;
        for (const j of range(3)) {
          if (!open || j === 0) corner(g, Z[j], dt, 1, open ? 1.4 : R);
          if (!open || j === 2) corner(g, Z[j + 1], dt, -1, open ? 1.4 : R);
        }
      }
    if (k === 0) for (const [g, d] of [[N[0], -1], [N[N.length - 1], 1]]) portal(out, g, d, on);
  }
  if (!L) return;
  // Hangers over the floor, short posts under it.
  for (const s of [-1, 1]) {
    const z = s * ((IN + OUT) / 2);
    for (const ft of PANELS.slice(3, 12)) {
      const x = X(P2 + ft);
      block(out, 'steel', x - (L > 1 ? 0.17 : 0.25), z - 0.19, x + (L > 1 ? 0.17 : 0.25), z + 0.19, deck(x) + (L > 1 ? WALKY : 0), ribAt(cutAt(x)).q[1] + 0.1, STEEL, { top: false });
    }
    for (const i of [0, 14, 15]) {
      const x = X(P2 + PANELS[i]);
      block(out, 'steel', x - 0.17, z - 0.19, x + 0.17, z + 0.19, ribAt(cutAt(x, 'p')).p[1] - 0.25, deck(x) - 1.1, STEEL2, { top: false });
    }
    if (L < 2) continue;
    // The shoes the ribs stand in, corbelled off the piers.
    for (const [at, d] of [[P2, 1], [P3, -1]]) {
      const side = [[3.9, 111.3], [5.6, 111.3], [12.6, 106.6], [11.4, 102.6], [7.9, 95.4], [7.9, 58], [3.9, 58]].map(([u, v]) => [X(at) + d * u * FT, E(v)]);
      for (const [q, k] of [[6.15, -1], [7.87, 1]]) for (const w of [[0, 1, 2, 3], [0, 3, 4], [0, 4, 5, 6]]) face(out, 'concrete', w.map((j) => [...side[j], s * q]), [0, 0, s * k], PIER);
      for (let j = 0; j < 6; j++) {
        const [a, b] = [side[j], side[j + 1]];
        face(out, 'concrete', [[...a, s * 6.15], [...b, s * 6.15], [...b, s * 7.87], [...a, s * 7.87]], [-(b[1] - a[1]) * d, (b[0] - a[0]) * d, 0], j < 2 ? ARCH : PIER);
      }
    }
    // Concrete bumpers where the ribs come through the walk.
    for (const [t, d] of [[cutAt(X(P2 + 46), 'p'), -1], [cutAt(X(P2 + 204), 'p'), 1]]) {
      const x = ribAt(t).p[0],
        y = deck(x) + WALKY,
        z = s * 7.02;
      const w = [[x + d * 0.4, y], [x + d * 1.75, y], [x + d * 1.75, y + 0.55], [x + d * 1.2, y + 0.95], [x + d * 0.3, y + 0.95]];
      for (const k of [-1, 1]) face(out, 'concrete', w.map((p) => [...p, z + k * 0.55]), [0, 0, k], WALK);
      for (const [j, dir] of [[1, [d, 0, 0]], [2, [d, 1, 0]], [3, UP]]) face(out, 'concrete', [[...w[j], z - 0.55], [...w[j + 1], z - 0.55], [...w[j + 1], z + 0.55], [...w[j], z + 0.55]], dir, WALK);
    }
  }
}

/** Letters on a grid of 4 by 6, each a set of strokes [u0, v0, u1, v1]. */
const GLYPH = {
  E: [[0, 0, 0, 6], [0, 6, 4, 6], [0, 3, 3.4, 3], [0, 0, 4, 0]],
  D: [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 4, 5], [4, 5, 4, 1], [4, 1, 3, 0], [0, 0, 3, 0]],
  M: [[0, 0, 0, 6], [0, 6, 2, 3], [2, 3, 4, 6], [4, 0, 4, 6]],
  U: [[0, 1, 0, 6], [0, 1, 1, 0], [1, 0, 3, 0], [3, 0, 4, 1], [4, 1, 4, 6]],
  N: [[0, 0, 0, 6], [0, 6, 4, 0], [4, 0, 4, 6]],
  P: [[0, 0, 0, 6], [0, 6, 4, 6], [4, 6, 4, 3], [0, 3, 4, 3]],
  T: [[2, 0, 2, 6], [0, 6, 4, 6]],
  S: [[0, 0, 4, 0], [4, 0, 4, 3], [0, 3, 4, 3], [0, 3, 0, 6], [0, 6, 4, 6]],
  B: [[0, 0, 0, 6], [0, 6, 3.6, 6], [0, 3, 3.6, 3], [0, 0, 4, 0], [4, 0, 4, 2.7], [3.7, 3.3, 3.7, 6]],
  R: [[0, 0, 0, 6], [0, 6, 4, 6], [4, 6, 4, 3], [0, 3, 4, 3], [1.8, 3, 4, 0]],
  I: [[2, 0, 2, 6]],
  G: [[4, 5, 4, 6], [0, 6, 4, 6], [0, 0, 0, 6], [0, 0, 4, 0], [4, 0, 4, 2.6], [2.2, 2.6, 4, 2.6]],
};
/** A portal: the bridge's name on the beam and the yellow clearance board over the right-hand lanes. */
function portal(out, g, d, on) {
  const NAME = 'EDMUND PETTUS BRIDGE',
    cell = 0.44,
    unitLength = 0.075,
    half = 0.045;
  const z0 = d * ((NAME.length * cell) / 2);
  // Text runs to the reader's right: +Z on the north portal, -Z on the south one.
  const at = (u, v) => on(g, z0 - d * u, d * 0.115, v - 0.23);
  [...NAME].forEach((c, i) => {
    if (c === ' ') return;
    for (const [a, b, e, f] of GLYPH[c]) {
      const [p, q] = [[i * cell + 0.05 + a * unitLength, b * unitLength], [i * cell + 0.05 + e * unitLength, f * unitLength]],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        [ux, uy] = [((q[0] - p[0]) / l) * half, ((q[1] - p[1]) / l) * half];
      face(out, 'paint', [at(p[0] - ux - uy, p[1] - uy + ux), at(p[0] - ux + uy, p[1] - uy - ux), at(q[0] + ux + uy, q[1] + uy - ux), at(q[0] + ux - uy, q[1] + uy + ux)], go([0, 0, 0], g.t, d), BLACK);
    }
  });
  const y = g.c[1] + 0.75,
    x = g.c[0] + d * 0.75,
    [a, b] = [-d * 0.7, -d * 3.5].sort((p, q) => p - q);
  block(out, 'paint', x - 0.05, a - 0.06, x + 0.05, b + 0.06, y - 0.06, y + 1.7, STEEL2, { bottom: true });
  const front = (z, Z, v, V, k, c) => face(out, 'paint', [[x + d * k, y + v, z], [x + d * k, y + v, Z], [x + d * k, y + V, Z], [x + d * k, y + V, z]], [d, 0, 0], c);
  front(a - 0.06, b + 0.06, -0.06, 1.7, 0.06, BLACK);
  front(a, b, 0, 1.64, 0.075, SIGN);
  // Three lines of lettering, as dark dashes.
  for (const [v, w] of [[1.2, 0.95], [0.72, 1.15], [0.24, 0.7]]) for (const j of range(6)) front((a + b) / 2 - w + (j * w) / 3 + 0.04, (a + b) / 2 - w + ((j + 1) * w) / 3 - 0.05, v, v + 0.26, 0.095, BLACK);
  for (const z of [a + 0.35, b - 0.35]) bar(out, 'steel', [x, y - 0.5, z], [x, y + 1.6, z], 0.1, 0.1, [1, 0, 0], RUST);
}

/** Lamp standards along the downstream railing, where the laser survey found them. */
function lamps(out, L) {
  for (const x of [-162, -128, -68, -32, 3, 35, 70, 105, 140, 175]) {
    const y = deck(x),
      z = wide(x) + 0.28,
      n = L > 2 ? 4 : 1;
    bar(out, 'steel', [x, y - 0.7, z], [x, y + 7.6, z], 0.17, 0.17, [1, 0, 0], STEEL2);
    const arm = range(n + 1).map((i) => [x, y + 7.6 + 0.85 * Math.sin(((i / n) * Math.PI) / 2), z - 2.5 * (1 - Math.cos(((i / n) * Math.PI) / 2))]);
    for (let i = 0; i < n; i++) bar(out, 'steel', arm[i], arm[i + 1], 0.1, 0.1, [1, 0, 0], STEEL2);
    block(out, 'steel', x - 0.16, z - 3.2, x + 0.16, z - 2.4, y + 8.32, y + 8.5, STEEL2, { bottom: true });
  }
}

function build(out, L) {
  road(out, L);
  piers(out, L);
  abutments(out, L);
  for (const [i, A] of ARCHES.entries()) if (L || i < 3) concreteArch(out, A, L);
  steelArch(out, L);
  if (L < 2) return;
  railings(out, L);
  floor(out, L);
  lamps(out, L);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['steel', 'concrete', 'road', 'paint'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
