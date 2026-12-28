/**
 * Wilshire Grand Center, Los Angeles (AC Martin, 2017): a 73-storey tower whose long south-western face is one bowed sheet of pale blue glass,
 * whose two narrow ends lean in and are banded with light metal round a projecting spine, with a sail of teal glass for a crown and a spire
 * standing on its south-eastern end; behind a plaza the long low block of the hotel's ballrooms with a pool on its roof.
 *
 * Frame (footprint.json): +Z looks south-east over Figueroa Street, +X north-east to Wilshire Boulevard, -Z to Francisco Street, -X to Seventh
 * Street. The numbers below are measured from the corner of the plaza and moved by `MOVE`, so that the origin lies in the middle of the ground
 * the building covers. Y = 0 is 88.0 m, the ground of the World at the plaza. Heights were read in the public lidar survey of 2016, taken while the crown was going up, as metres
 * over 83.93 m (`L`); `y()` turns them into the model's. The crown and the spire come from photographs and the published height.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, facade, fan, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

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
/** A color taken down. */
const dim = (c, f) => c.map((v, i) => (i < 3 ? v * f : v));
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

export const surfaces = {
  panel: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
  paint: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
};
const PAINT = ['roof', 'paving', 'stone'],
  PANEL = ['mark', 'mark2'];
const MOVE = [4, 0, 27];
const go = (p) => p.map((v, i) => v + MOVE[i]);
const folded = (draw) => (out) => {
  const to = {},
    name = (slot) => (PAINT.includes(slot) ? 'paint' : PANEL.includes(slot) ? 'panel' : slot);
  for (const how of ['addQuad', 'addTriangle', 'addConvexPolygon']) to[how] = (slot, ref, points, ...rest) => out[how](name(slot), ref, points.map(go), ...rest);
  const flat = (ring) => ring.map(([x, z]) => [x + MOVE[0], z + MOVE[2]]);
  to.addCap = (slot, ref, outer, holes, ...rest) => out.addCap(name(slot), ref, flat(outer), holes.map(flat), ...rest);
  return draw(to);
};
const SKY = rgb('93b7ca'),
  SKY2 = rgb('86abc0'),
  LINE = rgb('5f7f92'),
  SLOT = rgb('3d5564'),
  BANDDARK = rgb('3f5563'),
  METAL = rgb('bfc5c8'),
  METAL2 = rgb('a9b1b5'),
  WINDOW = rgb('3f5562'),
  LOUVRE = rgb('565d61'),
  RECESS = rgb('3a454c'),
  TEAL = rgb('6c979c'),
  TEAL2 = rgb('5c868d'),
  PALE = rgb('b3d3d2'),
  WHITE = rgb('eef0ef'),
  RED = rgb('c4303a'),
  BLUE = rgb('2d5aa8'),
  STONE = rgb('9a9d9e'),
  PODGLASS = rgb('4c6470'),
  ROOF = rgb('b9bab6'),
  ROOF2 = rgb('6d7174'),
  DECK = rgb('c9c1b2'),
  POOL = rgb('4fc3d3'),
  PAVE = rgb('8f9294'),
  STEP = rgb('a5a7a7'),
  HEDGE = rgb('5b7043');
const y = (L) => L - 4.07;
const FOOT = -3;

// ----------------------------------------------------------------------------------- the plan of the tower at a height
const TOP = 242.7,
  LOW = 12.6;
const q = (L) => (L / 243) ** 2;
const NW = { sw: (L) => -40.4 + 16 * q(L), sp: (L) => -40.8 + 12.5 * q(L), ne: (L) => -40.6 + 13.5 * q(L) };
const SE = { sw: (L) => 31.6 - (5.6 * L) / 243, sp: (L) => 36.4 - (8.9 * L) / 243, ne: (L) => 36 - (8.8 * L) / 243 };
const east = (L) => 47.6 - (1.9 * L) / 243;
/** The bowed face: s runs from -1 at Francisco Street to 1 at Figueroa Street. */
const bow = (s, L, push = 0) => [12.8 - 0.75 * s + 1.85 * s * s - push, ((NW.sw(L) + SE.sw(L)) + s * (SE.sw(L) - NW.sw(L))) / 2];
/** The stretches of an end wall, each from p to q as seen from outside, left to right. */
const northwest = (d) =>
  d < 1
    ? [{ p: (L) => [east(L), NW.ne(L)], q: (L) => bow(-1, L), kind: 'wing' }]
    : [
        { p: (L) => [east(L), NW.ne(L)], q: (L) => [33.4, NW.ne(L)], kind: 'wing' },
        { p: (L) => [33.4, NW.ne(L)], q: (L) => [33.4, NW.ne(L) + 2.6], kind: 'dark' },
        { p: (L) => [33.4, NW.ne(L) + 2.6], q: (L) => [32.2, NW.ne(L) + 2.6], kind: 'dark' },
        { p: (L) => [32.2, NW.ne(L) + 2.6], q: (L) => [32.2, NW.sp(L)], kind: 'dark' },
        { p: (L) => [32.2, NW.sp(L)], q: (L) => [25.4, NW.sp(L)], kind: 'spine' },
        { p: (L) => [25.4, NW.sp(L)], q: (L) => [25.4, NW.sw(L) + 2.4], kind: 'side' },
        { p: (L) => [25.4, NW.sw(L) + 2.4], q: (L) => bow(-1, L), kind: 'wing' },
      ];
const southeast = (d) =>
  d < 1
    ? [{ p: (L) => bow(1, L), q: (L) => [east(L), SE.ne(L)], kind: 'wing' }]
    : [
        { p: (L) => bow(1, L), q: (L) => [22.4, SE.sw(L) - 0.4], kind: 'wing' },
        { p: (L) => [22.4, SE.sw(L) - 0.4], q: (L) => [22.4, SE.sp(L) - 1.6], kind: 'side', from: 45 },
        { p: (L) => [22.4, SE.sp(L) - 1.6], q: (L) => [25.4, SE.sp(L) - 1.6], kind: 'bay', from: 45 },
        { p: (L) => [25.4, SE.sp(L) - 1.6], q: (L) => [25.4, SE.sp(L)], kind: 'side', from: 30 },
        { p: (L) => [25.4, SE.sp(L)], q: (L) => [32.2, SE.sp(L)], kind: 'spine', from: 30 },
        { p: (L) => [32.2, SE.sp(L)], q: (L) => [32.2, SE.ne(L) - 2.6], kind: 'dark' },
        { p: (L) => [32.2, SE.ne(L) - 2.6], q: (L) => [33.4, SE.ne(L) - 2.6], kind: 'dark' },
        { p: (L) => [33.4, SE.ne(L) - 2.6], q: (L) => [33.4, SE.ne(L)], kind: 'dark' },
        { p: (L) => [33.4, SE.ne(L)], q: (L) => [east(L), SE.ne(L)], kind: 'wing' },
      ];
const COLOR = { wing: METAL, dark: RECESS, spine: METAL2, side: WINDOW, bay: SKY2 };
/** The point a share `f` along a stretch at height L, `push` metres before it. */
function on(seg, f, L, push = 0) {
  const [a, b] = [seg.p(L), seg.q(L)],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
    n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  return [a[0] + (b[0] - a[0]) * f + n[0] * push, y(L), a[1] + (b[1] - a[1]) * f + n[1] * push];
}
function patch(out, slot, seg, f0, f1, L0, L1, color, push = 0) {
  const [a, b] = [on(seg, f0, L0), on(seg, f1, L0)],
    N = [-(b[2] - a[2]), 0, b[0] - a[0]];
  face(out, slot, [on(seg, f0, L0, push), on(seg, f1, L0, push), on(seg, f1, L1, push), on(seg, f0, L1, push)], N, color);
}
const FLOOR = 3.9;
const BRACED = [
  [112.1, 123.8],
  [227.1, 242.7],
];

function ends(out, d) {
  const stations = pick(d, [LOW, 130, 244.6], [LOW, 80, 140, 190, 244.6], [LOW, 45, 80, 112, 140, 165, 190, 215, 244.6], [LOW, 45, 80, 112, 140, 165, 190, 215, 244.6]);
  for (const seg of [...northwest(d), ...southeast(d)]) {
    const low = seg.from ?? LOW;
    for (let i = 1; i < stations.length; i++) if (stations[i] > low) patch(out, 'panel', seg, 0, 1, Math.max(low, stations[i - 1]), stations[i], d < 1 ? dim(METAL, 0.78) : COLOR[seg.kind]);
    if (d < 1 || seg.kind === 'dark') continue;
    const step = pick(d, 0, 4, 1, 1),
      a = seg.p(100),
      b = seg.q(100),
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      m = seg.kind === 'wing' ? 0.8 / l : 0;
    if (l < 2.2 && d < 3) continue;
    for (let f = 0; f < 59; f += step) {
      const L = LOW + f * FLOOR,
        H = FLOOR * step;
      if (L < low - 0.1) continue;
      const braced = seg.kind === 'wing' && BRACED.some(([p, r]) => L + 0.5 > p && L + FLOOR < r + 0.6);
      if (seg.kind === 'side' || seg.kind === 'bay') patch(out, 'mark', seg, 0, 1, L + H * 0.02, L + H * 0.2, METAL2, 0.05);
      else if (seg.kind === 'spine') {
        patch(out, 'glass', seg, 0.05, 0.95, L + H * 0.42, L + H * 0.97, WINDOW, 0.06);
        if (d > 1) patch(out, 'mark', seg, 0.05, 0.95, L + H * 0.06, L + H * 0.38, LOUVRE, 0.06);
      } else {
        patch(out, 'glass', seg, m, 1 - m, L + H * (braced ? 0.1 : 0.32), L + H, WINDOW, 0.06);
        // The sill of every floor stands out a little.
        if (d > 2 && !braced) {
          const at = (g, h, k) => on(seg, g, L + h, k);
          face(out, 'mark', [at(0, 0.3, 0.22), at(1, 0.3, 0.22), at(1, 1.1, 0.22), at(0, 1.1, 0.22)], [on(seg, 0.5, L, 1)[0] - on(seg, 0.5, L)[0], 0, on(seg, 0.5, L, 1)[2] - on(seg, 0.5, L)[2]], METAL);
          face(out, 'mark', [at(0, 1.1, 0), at(1, 1.1, 0), at(1, 1.1, 0.22), at(0, 1.1, 0.22)], UP, METAL);
          face(out, 'mark', [at(0, 0.3, 0), at(1, 0.3, 0), at(1, 0.3, 0.22), at(0, 0.3, 0.22)], [0, -1, 0], METAL2);
          const n = Math.round(l / 3);
          for (const i of range(n - 1)) patch(out, 'mark', seg, m + ((1 - 2 * m) * (i + 1)) / n - 0.05 / l, m + ((1 - 2 * m) * (i + 1)) / n + 0.05 / l, L + 1.25, L + FLOOR, LOUVRE, 0.12);
        }
      }
    }
    if (d > 1 && seg.kind === 'wing')
      for (const [p, r] of BRACED) {
        const w = 0.45 / l,
          flip = seg.p(100)[0] > 30 || seg.q(100)[0] > 30;
        const [f0, f1] = flip === seg.p(100)[1] < 0 ? [0.08, 0.92] : [0.92, 0.08];
        const N = [on(seg, 0.5, p, 1)[0] - on(seg, 0.5, p)[0], 0, on(seg, 0.5, p, 1)[2] - on(seg, 0.5, p)[2]];
        face(out, 'mark2', [on(seg, f0 - w, p, 0.28), on(seg, f0 + w, p, 0.28), on(seg, f1 + w, r, 0.28), on(seg, f1 - w, r, 0.28)], N, WHITE);
      }
  }
  if (d < 2) return;
  // Under the spine and the bay beside it.
  const under = (L, x0, x1, z0) => face(out, 'panel', [[x0, y(L), z0], [x1, y(L), z0], [x1, y(L), SE.sp(L) + 0.01], [x0, y(L), SE.sp(L) + 0.01]], [0, -1, 0], RECESS);
  under(30, 25.4, 32.2, SE.ne(30) - 2.6);
  under(45, 22.4, 25.4, SE.sw(45) - 2);
  const back = (x0, x1, z, L0, L1) => face(out, 'panel', [[x0, y(L0), z(L0)], [x1, y(L0), z(L0)], [x1, y(L1), z(L1)], [x0, y(L1), z(L1)]], [0, 0, 1], RECESS);
  back(22.4, 25.4, (L) => SE.sw(L) - 0.4, LOW, 45);
  back(25.4, 32.2, (L) => SE.ne(L) - 2.6, LOW, 30);
  const cheek = (z0, z1, L0, L1, color) => face(out, 'panel', [[25.4, y(L0), z0(L0)], [25.4, y(L0), z1(L0)], [25.4, y(L1), z1(L1)], [25.4, y(L1), z0(L1)]], [-1, 0, 0], color);
  cheek((L) => SE.sw(L) - 0.4, (L) => SE.ne(L) - 2.6, LOW, 30, RECESS);
  cheek((L) => SE.sw(L) - 0.4, SE.sp, 30, 45, METAL2);
}

/** The two long faces: the bowed one to the south-west and the flat one to the north-east. */
function sides(out, d) {
  const n = pick(d, 3, 4, 10, 16),
    S = pick(d, [LOW, 130, 244.6], [LOW, 80, 140, 190, 244.6], [LOW, 45, 80, 112, 140, 165, 190, 215, 244.6], [LOW, 45, 80, 112, 140, 165, 190, 215, 244.6]);
  const s = (i) => -1 + (2 * i) / n,
    P = (e, L, k = 0) => { const [x, z] = bow(e, L, k); return [x, y(L), z]; };
  const strip = (slot, s0, s1, L0, L1, color, k) => face(out, slot, [P(s0, L0, k), P(s1, L0, k), P(s1, L1, k), P(s0, L1, k)], [-1, 0, 0], color);
  const flat = { p: (L) => [east(L), SE.ne(L)], q: (L) => [east(L), NW.ne(L)] };
  for (let j = 1; j < S.length; j++) {
    for (const i of range(n)) strip('glass', s(i), s(i + 1), S[j - 1], S[j], (i + j) % 2 && d > 1 ? SKY2 : SKY, 0);
    patch(out, 'glass', flat, 0, 1, S[j - 1], S[j], SKY2);
  }
  if (d < 1) return;
  // Every floor shows as a line, twice over at the ground.
  const step = pick(d, 0, 5, 2, 1),
    w = pick(d, 0, 0.7, 0.3, 0.16);
  for (let f = 1; f < 60; f += step) {
    const L = LOW + f * FLOOR;
    for (const i of range(n)) strip('mark', s(i), s(i + 1), L - w, L + w, LINE, 0.06);
    patch(out, 'mark', flat, 0, 1, L - w, L + w, LINE, 0.06);
  }
  // The floor of machines a third of the way up, behind darker glass.
  const m = pick(d, 2, 2, 5, 8);
  for (const i of range(m)) strip('mark2', s(i) + (i ? 0 : 0.02), s(i + 1), 112.1, 123.8, BANDDARK, 0.09);
  if (d < 2) return;
  for (const i of range(pick(d, 0, 0, 11, 23))) {
    const c = -1 + (2 * (i + 1)) / pick(d, 1, 1, 12, 24);
    for (let j = 1; j < S.length; j++) {
      strip('mark', c - 0.0022, c + 0.0022, S[j - 1], S[j], LINE, 0.07);
      patch(out, 'mark', flat, (c + 1) / 2 - 0.0011, (c + 1) / 2 + 0.0011, S[j - 1], S[j], LINE, 0.07);
    }
  }
  for (const i of range(m)) {
    const [a, b] = i % 2 ? [123.8, 112.1] : [112.1, 123.8],
      e = 0.013;
    face(out, 'mark2', [P(s(i) - e, a, 0.16), P(s(i) + e, a, 0.16), P(s(i + 1) + e, b, 0.16), P(s(i + 1) - e, b, 0.16)], [-1, 0, 0], METAL);
  }
  // Five pairs of dark slots under the top.
  range(5).forEach((i) => {
    const c = -0.74 + i * 0.37;
    for (const k of [-0.022, 0.022]) for (const [a, b] of [[177, 200], [200, 222]]) strip('mark2', c + k - 0.006, c + k + 0.006, a, b, SLOT, 0.13);
  });
  // The sheet of glass runs on past both ends.
  for (const e of [-1, 1])
    for (let j = 1; j < S.length; j++) {
      const F = (k, L, x = 0) => { const p = P(e, L); return [p[0] + x, p[1], p[2] + e * k]; };
      face(out, 'glass', [F(0, S[j - 1]), F(1, S[j - 1]), F(1, S[j]), F(0, S[j])], [-1, 0, 0], SKY);
      face(out, 'panel', [F(0, S[j - 1], 0.35), F(1, S[j - 1], 0.35), F(1, S[j], 0.35), F(0, S[j], 0.35)], [1, 0, 0], METAL2);
      face(out, 'panel', [F(1, S[j - 1]), F(1, S[j - 1], 0.35), F(1, S[j], 0.35), F(1, S[j])], [0, 0, e], METAL);
    }
}

/** A floor of the tower as level pieces, looking up or down. */
function plate(out, d, slot, L, dir, color, within = 0) {
  const h = y(L),
    n = pick(d, 3, 4, 10, 16),
    arc = range(n + 1).map((i) => { const [x, z] = bow(-1 + (2 * i) / n, L); return [x + within, h, z * (1 - within / 30)]; });
  const g = (v) => v * (1 - within / 30);
  if (d < 1) { face(out, slot, [...arc, [east(L), h, SE.ne(L)], [east(L), h, NW.ne(L)]], dir, color); return; }
  face(out, slot, [...arc, [25.4, h, g(SE.sw(L) - 0.5)], [25.4, h, g(NW.sw(L) + 2.4)]], dir, color);
  face(out, slot, [[25.4, h, g(NW.sp(L))], [32.2, h, g(NW.sp(L))], [32.2, h, g(SE.sp(L) - (L < 40 ? 2.6 : 0))], [25.4, h, g(SE.sp(L) - (L < 40 ? 2.6 : 0))]], dir, color);
  face(out, slot, [[32.2, h, g(NW.ne(L) + 2.6)], [33.4, h, g(NW.ne(L) + 2.6)], [33.4, h, g(SE.ne(L) - 2.6)], [32.2, h, g(SE.ne(L) - 2.6)]], dir, color);
  face(out, slot, [[33.4, h, g(NW.ne(L))], [east(L) - within, h, g(NW.ne(L))], [east(L) - within, h, g(SE.ne(L))], [33.4, h, g(SE.ne(L))]], dir, color);
  if (L > 40) face(out, slot, [[22.4, h, g(SE.sw(L) - 0.5)], [25.4, h, g(SE.sw(L) - 0.5)], [25.4, h, g(SE.sp(L) - 1.6)], [22.4, h, g(SE.sp(L) - 1.6)]], dir, color);
}

/** The storey on the ground: dark glass set back behind round columns. */
function lobby(out, d) {
  const Z = [-37.5, 28.4], X = [15.4, 45.4], T = y(LOW);
  if (d < 1) { extrude(out, 'panel', [[14, -39], [47, -39], [47, 34], [14, 30]], FOOT, T, RECESS, { top: false }); return; }
  plate(out, d, 'panel', LOW, [0, -1, 0], METAL2);
  extrude(out, 'panel', [[X[0], Z[0]], [X[1], Z[0]], [X[1], Z[1] + 3], [32, Z[1] + 3], [25, Z[1]], [X[0], Z[1]]], FOOT, T, RECESS, { top: false });
  if (d < 2) return;
  for (const i of range(9)) {
    const [x, z] = bow(-0.92 + i * 0.23, LOW, -1.1);
    bar(out, 'panel', [x, FOOT, z], [x, T, z], 0.95, METAL2, pick(d, 4, 4, 6, 10));
    if (i < 8) { const f = facade([X[0], -36 + i * 8], [0, 1]); fbox(out, 'glass', f, 0.5, 7.5, 1.8, T - 0.6, 0, 0.08, PODGLASS); }
  }
  for (const i of range(8)) bar(out, 'panel', [46.6, FOOT, -36 + i * 9.8], [46.6, T, -36 + i * 9.8], 0.95, METAL2, pick(d, 4, 4, 6, 10));
  for (const x of [16.5, 23.4, 34.2, 40.2]) bar(out, 'panel', [x, FOOT, x < 30 ? 29.9 : 34], [x, T, x < 30 ? 29.9 : 34], 0.95, METAL2, pick(d, 4, 4, 6, 10));
  for (const [x0, x1, z] of [[16.4, 24, Z[1]], [33, 44.8, Z[1] + 3]]) fbox(out, 'glass', facade([x0, z], [1, 0]), 0, x1 - x0, 1.8, T - 0.6, 0, 0.08, PODGLASS);
  for (const i of range(7)) fbox(out, 'glass', facade([X[1], 31 - i * 9.5], [0, -1]), 0.6, 8.9, 3.4, T - 0.6, 0, 0.08, PODGLASS);
}

// ----------------------------------------------------------------------------------------------------- crown and spire
const crest = (z) => (z < -9 ? 261 + ((z + 28.5) / 19.5) * 9 : z < 1 ? 270 + ((z + 9) / 10) * 4 : 274);
function crown(out, d) {
  const n = pick(d, 3, 4, 10, 16),
    zs = [-28.5, 24],
    z = (i) => zs[0] + ((zs[1] - zs[0]) * i) / n;
  /** The sail leans back toward the north-east as it climbs. */
  const P = (i, L, k = 0) => { const s = -1 + (2 * i) / n; return [21.9 + 3.6 * s * s + 0.4 * s + 3 * ((L - TOP) / 31) ** 1.5 - k, y(L), z(i)]; };
  const E = 35.8;
  for (const i of range(n)) {
    const [a, b] = [crest(z(i)), crest(z(i + 1))],
      N = [-1, 0.1, 0];
    const rows = pick(d, 1, 2, 4, 4);
    for (const r of range(rows)) { const at = (j, f, t) => P(j, TOP + (t - TOP) * f); const [p, u, v, w] = [at(i, r / rows, a), at(i + 1, r / rows, b), at(i + 1, (r + 1) / rows, b), at(i, (r + 1) / rows, a)], c = (i + r) % 2 && d > 1 ? TEAL2 : TEAL; face(out, 'glass', [p, u, v], N, c); face(out, 'glass', [p, v, w], N, c); }
    if (d) for (let L = TOP + pick(d, 0, 6, 3.3, 2.6); L < Math.min(a, b) - 0.6; L += pick(d, 0, 8, 3.9, 2.6)) { const w = pick(d, 0, 0.6, 0.3, 0.22); face(out, 'mark', [P(i, L - w, 0.07), P(i + 1, L - w, 0.07), P(i + 1, L + w, 0.07), P(i, L + w, 0.07)], N, PALE); }
    face(out, 'panel', [[E, y(TOP), z(i)], [E, y(TOP), z(i + 1)], [E, y(b), z(i + 1)], [E, y(a), z(i)]], [1, 0, 0], TEAL2);
    if (d > 1) for (let L = TOP + 3.9; L < Math.min(a, b) - 0.6; L += 3.9) face(out, 'mark', [[E + 0.06, y(L - 0.3), z(i)], [E + 0.06, y(L - 0.3), z(i + 1)], [E + 0.06, y(L + 0.3), z(i + 1)], [E + 0.06, y(L + 0.3), z(i)]], [1, 0, 0], PALE);
    face(out, 'roof', [P(i, a), P(i + 1, b), [E, y(b), z(i + 1)], [E, y(a), z(i)]], UP, ROOF2);
  }
  for (const [i, e] of [[0, -1], [n, 1]]) {
    const T = crest(z(i)), k = pick(d, 1, 2, 4, 4);
    for (const r of range(k)) { const [a, b] = [TOP + ((T - TOP) * r) / k, TOP + ((T - TOP) * (r + 1)) / k]; face(out, 'glass', [P(i, a), [E, y(a), z(i)], [E, y(b), z(i)], P(i, b)], [0, 0, e], r % 2 && d > 1 ? TEAL2 : TEAL); }
    if (d > 1) for (let L = TOP + 3.9; L < T - 0.6; L += 3.9) { const Q = (l) => { const p = P(i, l); return [p[0], p[1], p[2] + e * 0.06]; }; face(out, 'mark', [Q(L - 0.3), [E, y(L - 0.3), z(i) + e * 0.06], [E, y(L + 0.3), z(i) + e * 0.06], Q(L + 0.3)], [0, 0, e], PALE); }
  }
  // The spire on its south-eastern end.
  const c = [32.6, 25.6], m = pick(d, 3, 4, 8, 12);
  for (const [a, b, r0, r1] of pick(d, [[TOP, 336.7, 1, 0.45]], [[TOP, 336.7, 1, 0.45]], [[TOP, 264, 1.15, 1.05], [264, 300, 0.85, 0.7], [300, 332, 0.7, 0.5], [332, 336.7, 0.32, 0.25]], [[TOP, 264, 1.15, 1.05], [264, 300, 0.85, 0.7], [300, 331, 0.7, 0.5], [331, 332.2, 0.8, 0.8], [332.2, 336.7, 0.32, 0.22]])) {
    const R = (i, r, L) => [c[0] + r * Math.cos((2 * Math.PI * i) / m), y(L), c[1] + r * Math.sin((2 * Math.PI * i) / m)];
    for (const i of range(m)) { const e = (2 * Math.PI * (i + 0.5)) / m; face(out, 'panel', [R(i, r0, a), R(i + 1, r0, a), R(i + 1, r1, b), R(i, r1, b)], [Math.cos(e), 0, Math.sin(e)], WHITE); }
    if (d > 1) face(out, 'panel', range(m).map((i) => R(i, r1, b)), UP, WHITE);
    if (d > 2 && b === 332.2) face(out, 'panel', range(m).map((i) => R(i, r0, a)), [0, -1, 0], WHITE);
  }
  if (d < 1) return;
  // A round sign in two colors toward Seventh Street, and the landing square on the roof.
  const k = pick(d, 0, 8, 16, 24), C = [0, 262.5, 13.5];
  const at = (t, r) => { const L = C[1] + r * Math.sin(t), w = C[2] + r * Math.cos(t), s = (2 * (w - zs[0])) / (zs[1] - zs[0]) - 1; return [21.9 + 3.6 * s * s + 0.4 * s + 3 * ((L - TOP) / 31) ** 1.5 - 0.35, y(L), w]; };
  for (const [from, color] of [[0, RED], [Math.PI, BLUE]]) for (const i of range(k / 2)) { const [a, b] = [from + (2 * Math.PI * i) / k, from + (2 * Math.PI * (i + 1)) / k]; face(out, 'mark2', [at(0, 0), at(a, 6.4), at(b, 6.4)], [-1, 0, 0], color); }
  const top = y(274), Q = (x, z0, w, h, col, slot = 'mark') => face(out, slot, [[x - w, top + h, z0 - w], [x + w, top + h, z0 - w], [x + w, top + h, z0 + w], [x - w, top + h, z0 + w]], UP, col);
  Q(31, 9, 4.4, 0.4, RED);
  Q(31, 9, 3.7, 0.46, WHITE);
  if (d > 1) { extrude(out, 'panel', [[26.6, 4.6], [35.4, 4.6], [35.4, 13.4], [26.6, 13.4]], top, top + 0.39, METAL2, { top: false }); Q(31, 9, 2.4, 0.53, RED); Q(31, 9, 1.7, 0.6, WHITE); }
}

/** Parapet and deck. */
function deck(out, d) {
  if (d < 2) { plate(out, d, 'roof', 244.6, UP, ROOF2); return; }
  const n = pick(d, 3, 4, 10, 16);
  plate(out, d, 'roof', TOP, UP, ROOF2);
  // The inner side of the glass that stands over the deck.
  const T = y(244.6), B = y(TOP);
  const wall = (a, b, dir) => {
    const k = 0.35, m = [a[0] + dir[0] * k, a[1] + dir[2] * k], w = [b[0] + dir[0] * k, b[1] + dir[2] * k];
    face(out, 'panel', [[m[0], B, m[1]], [w[0], B, w[1]], [w[0], T, w[1]], [m[0], T, m[1]]], dir, METAL2);
    face(out, 'panel', [[a[0], T, a[1]], [b[0], T, b[1]], [w[0], T, w[1]], [m[0], T, m[1]]], UP, METAL);
  };
  for (const i of range(n)) wall(bow(-1 + (2 * i) / n, 244.6), bow(-1 + (2 * (i + 1)) / n, 244.6), [1, 0, 0]);
  wall([east(244.6), NW.ne(244.6)], [east(244.6), SE.ne(244.6)], [-1, 0, 0]);
  for (const s of northwest(d)) if (s.kind !== 'dark' && s.kind !== 'side') wall(s.p(244.6), s.q(244.6), [0, 0, 1]);
  for (const s of southeast(d)) if (s.kind !== 'dark' && s.kind !== 'side') wall(s.p(244.6), s.q(244.6), [0, 0, -1]);
}

// ------------------------------------------------------------------------------------------ the hotel's block and the plaza
const A = [-57.3, -87.4], B = [48.4, -87.4], D = [48.4, -41.5], C2 = [-34, -9.4];
const west = (z) => A[0] + ((z - A[1]) * (C2[0] - A[0])) / (C2[1] - A[1]);
function podium(out, d) {
  const HIGH = y(34.4), MID = y(27.8), BASE = y(14.5);
  // The curve between the high roof and the terrace with the pool.
  const curve = pick(d, [[west(-60), -60], [-14, -45], [0, -30]], [[west(-60), -60], [-14, -45], [0, -30]], [[west(-60), -60], [-36, -56.5], [-24, -51.5], [-13.5, -45], [-6, -38.4], [0.4, -30]], [[west(-60), -60], [-42, -58.6], [-36, -56.5], [-30, -54.2], [-24, -51.5], [-18.5, -48.4], [-13.5, -45], [-9.4, -41.7], [-6, -38.4], [-2.6, -34.4], [0.4, -30]]);
  const high = [A, B, D, [16, -41.5], [0.4, -30], ...curve.slice(0, -1).reverse()], low = [...curve, [2, -11], [-10, -8.4], [-22, -7.8], C2];
  if (d < 1) { extrude(out, 'panel', high, FOOT, HIGH, dim(PODGLASS, 1.25), { topSlot: 'roof', topColor: ROOF }); extrude(out, 'panel', low, FOOT, MID, PODGLASS, { topSlot: 'roof', topColor: DECK }); return; }
  extrude(out, 'panel', high, FOOT, HIGH, STONE, { topSlot: 'roof', topColor: ROOF });
  extrude(out, 'panel', low, FOOT, MID, STONE, { topSlot: 'roof', topColor: DECK });
  const line = (a, b) => ({ F: facade(a, [b[0] - a[0], b[1] - a[1]]), l: Math.hypot(b[0] - a[0], b[1] - a[1]) });
  const curtain = (F, u0, u1, y0, y1, w, floors) => {
    fbox(out, 'glass', F, u0, u1, y0, y1, 0, 0.3, PODGLASS, { bottom: d > 1 });
    if (d < 2) return;
    const n = Math.max(1, Math.round((u1 - u0) / w)), t = pick(d, 0, 0, 0.12, 0.07);
    const strip = (a, b, c, e) => face(out, 'mark', [F.P(a, c, 0.36), F.P(b, c, 0.36), F.P(b, e, 0.36), F.P(a, e, 0.36)], [F.normal[0], 0, F.normal[1]], METAL2);
    for (const i of range(n - 1)) { const u = u0 + ((u1 - u0) * (i + 1)) / n; strip(u - t, u + t, y0, y1); }
    for (const i of range(floors - 1)) { const h = y0 + ((y1 - y0) * (i + 1)) / floors; strip(u0, u1, h - t * 1.6, h + t * 1.6); }
  };
  // Francisco Street and Wilshire Boulevard: dark glass on a gray foot.
  const N = line(B, A), E = line(D, B), S = line(A, C2);
  curtain(N.F, 0.4, N.l - 0.2, BASE, HIGH - 1.2, pick(d, 0, 0, 7, 3.5), 5);
  curtain(E.F, 0.4, E.l - 0.4, BASE, HIGH - 1.2, pick(d, 0, 0, 7, 3.5), 5);
  if (d > 1) for (const [w, from] of [[N, y(10.5)], [E, y(9.6)]]) for (const i of range(Math.floor(w.l / 7.6))) fbox(out, 'mark2', w.F, 1.4 + i * 7.6, 6.6 + i * 7.6, from, BASE - 1, 0, 0.08, i % 3 === 1 ? LOUVRE : WINDOW);
  // Seventh Street: glass round the corner, then white panels with a long opening over a deep terrace.
  const zk = 28.6; // where the roof steps down, along the wall
  curtain(S.F, 0.2, 6.4, BASE, HIGH - 1.2, 3.1, 5);
  fbox(out, 'panel', S.F, 6.4, zk, y(26), HIGH - 0.4, 0, 0.34, WHITE, { bottom: true });
  fbox(out, 'panel', S.F, zk, S.l - 12, y(24), y(31.3), 0, 0.34, WHITE, { bottom: true });
  fbox(out, 'mark', S.F, 9.5, zk - 1, y(28.6), y(31), 0.34, 0.42, WINDOW);
  fbox(out, 'mark2', S.F, 6.6, S.l - 12.4, y(15.2), y(23.8), 0, 0.06, WINDOW);
  fbox(out, 'panel', S.F, 6.4, S.l - 12, BASE - 0.5, BASE + 1.1, 0, 0.34, METAL2, { bottom: true });
  curtain(S.F, S.l - 11.6, S.l - 0.2, y(8), MID - 0.6, 3.6, 4);
  if (d > 1) {
    for (const i of range(6)) fbox(out, 'panel', S.F, 11.5 + i * 9.6, 12.5 + i * 9.6, BASE, y(24.4), 0, 0.3, METAL);
    for (const i of range(7)) fbox(out, 'mark2', S.F, 2 + i * 9.8, 9 + i * 9.8, i < 3 ? y(9.4) : y(7.6 - i * 0.4), BASE - 1.6, 0, 0.08, i % 2 ? LOUVRE : WINDOW);
    // The back of the white wall that stands over the terrace.
    const p = S.F;
    face(out, 'panel', [p.P(zk, MID, -0.4), p.P(S.l - 12, MID, -0.4), p.P(S.l - 12, y(31.3), -0.4), p.P(zk, y(31.3), -0.4)], [-p.normal[0], 0, -p.normal[1]], WHITE);
    face(out, 'panel', [p.P(zk, y(31.3), -0.4), p.P(S.l - 12, y(31.3), -0.4), p.P(S.l - 12, y(31.3), 0.34), p.P(zk, y(31.3), 0.34)], UP, WHITE);
    face(out, 'panel', [p.P(S.l - 12, MID - 3.8, -0.4), p.P(S.l - 12, MID - 3.8, 0.34), p.P(S.l - 12, y(31.3), 0.34), p.P(S.l - 12, y(31.3), -0.4)], [p.along[0], 0, p.along[1]], WHITE);
  }
  // The glass front on the plaza and the roof of the hall behind it.
  const front = [C2, [-22, -7.8], [-10, -8.4], [2, -11]];
  for (let i = 1; i < front.length; i++) { const w = line(front[i - 1], front[i]); curtain(w.F, 0, w.l, y(6.6), MID - 0.5, 3, 5); }
  const hall = [[0.4, -30], [2, -11], [14, -14], [14, -39]];
  extrude(out, 'glass', hall, FOOT, y(19), PODGLASS, { topSlot: 'glass', topColor: SKY2 });
  // An eave of slats round the high roof, and what stands on it.
  const eave = (w, u0, u1, h, k) => { fbox(out, 'mark2', w.F, u0, u1, h, h + 0.35, -0.2, k, LOUVRE, { bottom: true }); };
  eave(N, -1.6, N.l + 1.4, HIGH + 0.25, 1.9);
  eave(E, -1, E.l + 1.6, HIGH + 0.25, 1.5);
  eave(S, -1.6, zk, HIGH + 0.25, 2.2);
  for (const [x0, z0, x1, z1, L] of [[-10, -69.5, 21, -64, 42.6], [-14, -81, 8, -75, 38.6], [-8, -58, 20, -52, 38.9], [22, -76, 40, -56, 38], [-38, -70, -22, -62, 37]]) extrude(out, 'panel', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], HIGH, y(L), METAL2, { topSlot: 'roof', topColor: ROOF2 });
  // The pool.
  face(out, 'glass', [[-33.6, -45], [-24.4, -45], [-19.6, -14.6], [-26.6, -14.6]].map(([x, z]) => [x, MID + 0.12, z]), UP, POOL);
  if (d > 1) {
    for (const i of range(7)) extrude(out, 'panel', [[-16, -42 + i * 4.2], [-13, -42 + i * 4.2], [-13, -39.8 + i * 4.2], [-16, -39.8 + i * 4.2]], MID, MID + 2.4, WHITE);
    extrude(out, 'roof', [[-12, -37], [-9, -34], [-7, -14], [-10, -14]], MID, MID + 1, HEDGE);
    const w = line([2, -11], [0.4, -30]);
    for (const p of [...front.slice(1).map((v, i) => line(front[i], v)), w]) fbox(out, 'mark', p.F, 0, p.l, MID, MID + 1.1, -0.25, -0.15, SKY2);
  }
}

function plaza(out, d) {
  const h = y(5.7), edge = [[-34.5, -9], [-30.6, 9], [-25.5, 19], [-14, 26.5], [0, 30], [13, 31], [26, 37], [47, 37], [47, -39], [2, -39], [2, -11]];
  extrude(out, 'paving', edge, FOOT, h, PAVE);
  if (d < 2) return;
  // Steps down to the corner of Seventh and Figueroa Streets.
  const run = [[-30.6, 9], [-25.5, 19], [-14, 26.5], [0, 30]], N = [[-0.95, 0.3], [-0.72, 0.7], [-0.4, 0.92], [-0.12, 0.99]], ST = pick(d, 0, 0, 4, 9), rise = 2.6 / ST;
  for (const k of range(ST)) {
    const T = h - rise * (k + 1), at = (i, e) => [run[i][0] + N[i][0] * e, run[i][1] + N[i][1] * e], [e0, e1] = [(4 * k) / ST, (4 * (k + 1)) / ST];
    for (const i of range(3)) {
      const [a, b, c, e] = [at(i, e0), at(i + 1, e0), at(i + 1, e1), at(i, e1)], out3 = [N[i][0] + N[i + 1][0], 0, N[i][1] + N[i + 1][1]];
      face(out, 'paving', [a, b, c].map(([x, z]) => [x, T, z]), UP, STEP);
      face(out, 'paving', [a, c, e].map(([x, z]) => [x, T, z]), UP, STEP);
      const low = k === ST - 1 ? FOOT : T - rise;
      face(out, 'paving', [[e[0], low, e[1]], [c[0], low, c[1]], [c[0], T, c[1]], [e[0], T, e[1]]], out3, STEP);
    }
    for (const [i, s] of [[0, -1], [3, 1]]) { const [a, b] = [at(i, e0), at(i, e1)]; face(out, 'paving', [[a[0], FOOT, a[1]], [b[0], FOOT, b[1]], [b[0], T, b[1]], [a[0], T, a[1]]], [N[i][1] * s, 0, -N[i][0] * s], STEP); }
  }
  // Beds along the walk.
  for (const [a, b] of [[[-22, 14], [-12, 21]], [[3, 26.6], [12, 27.6]], [[-28, -2], [-26, 8]], [[17, 32.6], [21, 34.4]], [[35, 34.9], [45, 36.6]]]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], r = [a, b, [b[0] - n[0] * 1.8, b[1] - n[1] * 1.8], [a[0] - n[0] * 1.8, a[1] - n[1] * 1.8]];
    extrude(out, 'stone', r, h, h + 0.55, STONE, { topSlot: 'roof', topColor: HEDGE });
  }
  // The net of steel and glass that sweeps from the hall to the tower's door.
  const n = pick(d, 0, 0, 6, 12), m = pick(d, 0, 0, 3, 5), G = (i, j) => { const u = i / n, v = j / m, x = -6 + 18.4 * u; return [x, y(17.4 - 5.4 * Math.sin(Math.PI * (0.15 + 0.62 * u)) + 1.6 * v), -10.4 + (13 + 4 * u) * v - 2.4 * u]; };
  for (const i of range(n)) for (const j of range(m)) for (const t of [[[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]]) { const p = t.map(([a, b]) => G(a, b)); face(out, 'glass', p, UP, SKY2); face(out, 'glass', p.map((v) => [v[0], v[1] - 0.06, v[2]]), [0, -1, 0], SKY2); }
  for (const j of range(m + 1)) for (const i of range(n)) bar(out, 'panel', G(i, j), G(i + 1, j), 0.22, WHITE, 3);
  for (const i of range(n + 1)) for (const j of range(m)) bar(out, 'panel', G(i, j), G(i, j + 1), 0.16, WHITE, 3);
  for (const [i, j] of [[0, m], [Math.round(n / 2), m]]) { const p = G(i, j); bar(out, 'panel', [p[0], h, p[2]], p, 0.4, METAL2, 6); }
}

function build(out, d) {
  ends(out, d);
  sides(out, d);
  lobby(out, d);
  deck(out, d);
  crown(out, d);
  podium(out, d);
  plaza(out, d);
}

const wrap = (draw, maxTriangles) => folded(layered(outward(draw, { maxTriangles }), { over: ['panel', 'glass', 'roof', 'paving', 'stone', 'mark', 'mark2'] }));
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
