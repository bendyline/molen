/**
 * National Library of Indonesia (Perpustakaan Nasional), Jakarta, 2017: the tallest library building in the world. A
 * dark glass tower with white panelled shafts on its short sides and a huge white splayed picture frame on each long
 * one, under a flat canopy whose underside tapers down to a ring of posts. At its foot a white portal of the same splayed shape
 * opens onto a court under a glass roof, with curved balconies stepping up over the entrance.
 *
 * Frame (footprint.json): origin at the middle of the portal's front, +Z out of the front (north, toward Merdeka
 * Square), +X west, Y = 0 the paving. The plan follows the mapped outlines; heights come from three photographs whose
 * cameras were solved together against the plan and the published 126.3 m.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, TAU, UP, block, dash, face, flat, lid, looking, mix, mould, outOf, pick, range, rect, rod, shift, stud, turn } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'metal_painted', roughness: 0.6 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
  clear: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.15 },
};
const WHITE = rgb('dde0df'),
  PANEL = rgb('cdd6d9'),
  JOINT = rgb('b9c1c3'),
  LINE = rgb('dfe3e4'),
  GLASS = rgb('364250'),
  BAND = rgb('29333f'),
  PALE = rgb('56646e'),
  SOFFIT = rgb('8e9ca2'),
  SLATS = rgb('4c4744'),
  DECK = rgb('a9a6a0'),
  SAND = rgb('b9a68b'),
  PAVE = rgb('7d6a62'),
  RAIL = rgb('9fb1b8'),
  SKY = rgb('88a4b4'),
  GOLD = rgb('d9d3b4'),
  GREEN = rgb('2f9a7c'),
  BLUE = rgb('27499a'),
  INK = rgb('343638');

const C = -1, // the tower's axis
  E = -22.5,
  W = 20.5,
  N = -27.1,
  S = -58.9,
  MID = (N + S) / 2,
  TOP = 115.4,
  ROOF = 114.4,
  PITCH = 4.72,
  LINES = range(24).map((k) => 110.85 - PITCH * k), // upper line of each pair; the lower is 0.93 m below
  FLOORS = [6.5, 11.2, 15.95, 20.65, 25.4],
  BAY = 16.3, // half the framed bay
  OUT = 2.5, // how far the bay stands out
  POD = 30.3;

/** Joints between the white panels: n uprights and rows on the flat patch a, b, c, e (corners in order), sinking nothing. */
function joints(out, F, a, b, y, Y, columns, step, d = 0.012, w = 0.035) {
  for (let i = 1; i < columns; i++) dash(out, 'wall', F, [mix(a, b, i / columns), y], [mix(a, b, i / columns), Y], w, d, JOINT);
  const n = Math.round((Y - y) / step);
  for (let i = 1; i < n; i++) dash(out, 'wall', F, [a, mix(y, Y, i / n)], [b, mix(y, Y, i / n)], w, d, JOINT);
}
/** The same on a sloping four-cornered face; `n` lines across p-q, `m` lines between p-s and q-r. */
function seams(out, [p, q, r, s], dir, n, m, lift = 0.02, w = 0.035) {
  const at = (a, b, t) => a.map((v, i) => mix(v, b[i], t)),
    up = (v) => v.map((t, i) => t + dir[i] * lift);
  const thin = (a, b, k) => {
    const l = b.map((v, i) => v - a[i]),
      side = [l[1] * dir[2] - l[2] * dir[1], l[2] * dir[0] - l[0] * dir[2], l[0] * dir[1] - l[1] * dir[0]],
      h = Math.hypot(...side) || 1,
      o = side.map((v) => (v / h) * k);
    face(out, 'wall', [up(a.map((v, i) => v - o[i])), up(b.map((v, i) => v - o[i])), up(b.map((v, i) => v + o[i])), up(a.map((v, i) => v + o[i]))], dir, JOINT);
  };
  for (let i = 1; i < n; i++) thin(at(p, q, i / n), at(s, r, i / n), w);
  for (let i = 1; i < m; i++) thin(at(p, s, i / m), at(q, r, i / m), w);
}
/** Dark glass with a pair of white lines and a darker band at every floor. */
function glazing(out, F, a, b, y, Y, d) {
  flat(out, 'glass', F, a, b, y, Y, 0, GLASS);
  if (!d) return;
  for (const t of LINES) {
    if (t - 0.93 < y || t > Y) continue;
    if (d === 1) { flat(out, 'trim', F, a, b, t - 0.65, t - 0.3, 0.05, LINE); continue; }
    flat(out, 'glass', F, a, b, t - 0.93, t, 0.01, BAND);
    for (const v of [t, t - 0.93]) {
      if (d === 2) flat(out, 'trim', F, a, b, v - 0.09, v + 0.09, 0.05, LINE);
      else stud(out, 'trim', F, a, b, v - 0.08, v + 0.08, 0, 0.22, LINE, { bottom: true });
    }
  }
}

// Capitals drawn with strokes on a grid 4 wide and 6 high.
const GLYPHS = {
  A: [[[0, 0], [2, 6]], [[2, 6], [4, 0]], [[0.8, 2], [3.2, 2]]],
  B: [[[0, 0], [0, 6]], [[0, 6], [3, 6]], [[3, 6], [3.6, 4.6]], [[3.6, 4.6], [3, 3.2]], [[0, 3.2], [3, 3.2]], [[3, 3.2], [4, 1.6]], [[4, 1.6], [3, 0]], [[3, 0], [0, 0]]],
  D: [[[0, 0], [0, 6]], [[0, 6], [2.4, 6]], [[2.4, 6], [4, 4]], [[4, 4], [4, 2]], [[4, 2], [2.4, 0]], [[2.4, 0], [0, 0]]],
  E: [[[0, 0], [0, 6]], [[0, 6], [3.6, 6]], [[0, 3], [3.2, 3]], [[0, 0], [3.6, 0]]],
  I: [[[0.6, 0], [0.6, 6]]],
  K: [[[0, 0], [0, 6]], [[0, 2.4], [3.8, 6]], [[1.4, 3.6], [4, 0]]],
  L: [[[0, 6], [0, 0]], [[0, 0], [3.5, 0]]],
  N: [[[0, 0], [0, 6]], [[0, 6], [4, 0]], [[4, 0], [4, 6]]],
  O: [[[1.3, 0], [0, 1.8]], [[0, 1.8], [0, 4.2]], [[0, 4.2], [1.3, 6]], [[1.3, 6], [2.7, 6]], [[2.7, 6], [4, 4.2]], [[4, 4.2], [4, 1.8]], [[4, 1.8], [2.7, 0]], [[2.7, 0], [1.3, 0]]],
  P: [[[0, 0], [0, 6]], [[0, 6], [3, 6]], [[3, 6], [4, 4.5]], [[4, 4.5], [3, 2.8]], [[3, 2.8], [0, 2.8]]],
  R: [[[0, 0], [0, 6]], [[0, 6], [3, 6]], [[3, 6], [4, 4.5]], [[4, 4.5], [3, 2.8]], [[3, 2.8], [0, 2.8]], [[2, 2.8], [4, 0]]],
  S: [[[3.8, 5.2], [2.8, 6]], [[2.8, 6], [1, 6]], [[1, 6], [0.1, 4.6]], [[0.1, 4.6], [3.8, 1.6]], [[3.8, 1.6], [2.9, 0]], [[2.9, 0], [1, 0]], [[1, 0], [0, 0.9]]],
  T: [[[0, 6], [4, 6]], [[2, 6], [2, 0]]],
  U: [[[0, 6], [0, 1.6]], [[0, 1.6], [1.2, 0]], [[1.2, 0], [2.8, 0]], [[2.8, 0], [4, 1.6]], [[4, 1.6], [4, 6]]],
};
const widthOf = (c) => (c === ' ' ? 3 : c === 'I' ? 2.6 : 5.4);
/** A line of lettering between two points along a wall; `P(u)` gives the facade and u for a distance along the line. */
function letters(out, F, text, u0, u1, y, high, w, d, color) {
  const units = [...text].reduce((s, c) => s + widthOf(c), 0) - 1.4,
    k = (u1 - u0) / units;
  let u = u0;
  for (const c of text) {
    for (const [[a, b], [e, f]] of GLYPHS[c] ?? []) {
      const l = Math.hypot((e - a) * k, ((f - b) * high) / 6),
        [p, q] = [((e - a) * k * w) / l / 2, ((f - b) * high * w) / 6 / l / 2];
      dash(out, 'trim', F, [u + a * k - p, y + (b * high) / 6 - q], [u + e * k + p, y + (f * high) / 6 + q], w, d, color);
    }
    u += widthOf(c) * k;
  }
}
/** The library's five-pointed star, a little askew, standing d0 to d1 off a wall. */
function star(out, F, u, y, r, d0, d1, colors) {
  const pts = range(10).map((i) => {
    const t = TAU / 4 + 0.12 + (i / 10) * TAU,
      q = i % 2 ? r * 0.46 : r;
    return [u + q * Math.cos(t), y + q * Math.sin(t)];
  });
  for (const i of range(5)) {
    const [a, b, c] = [pts[(i * 2 + 9) % 10], pts[i * 2], pts[(i * 2 + 1) % 10]];
    for (const [d, k] of [[d1, 1], [d0, -1]]) {
      if (k < 0 && d1 - d0 < 0.1) continue;
      face(out, 'trim', [F.P(...a, d), F.P(...b, d), F.P(...c, d), F.P(u, y, d)], outOf(F, k), colors[i % colors.length]);
    }
    if (d1 - d0 >= 0.1) for (const [p, q] of [[a, b], [b, c]]) {
      const m = [q[1] - p[1], p[0] - q[0]],
        s = (p[0] + q[0] - 2 * u) * m[0] + (p[1] + q[1] - 2 * y) * m[1] < 0 ? -1 : 1;
      face(out, 'trim', [F.P(...p, d0), F.P(...q, d0), F.P(...q, d1), F.P(...p, d1)], [F.along[0] * m[0] * s, m[1] * s, F.along[1] * m[0] * s], colors[i % colors.length]);
    }
  }
}

/** One long side of the tower: the glass wall, the bay standing out of it, the white frame round a tall window. */
function framed(out, k, d) {
  const F = k > 0 ? looking.front(N) : looking.back(S),
    at = (x) => k * x, // from the model's x to the facade's u
    [a, b] = [at(k > 0 ? E : W), at(k > 0 ? W : E)],
    c = at(C + 0.1),
    G = shift(F, OUT),
    [l, r, low, high] = [c - BAY, c + BAY, 39.3, 107.7],
    [il, ir, il2, ih] = [c - 6.7, c + 6.7, 47.7, 101.1];
  // Glass either side of the bay and above it, and the bay's own flanks and foot.
  glazing(out, F, a, l, 0, TOP, d);
  glazing(out, F, r, b, 0, TOP, d);
  glazing(out, F, l, r, high, TOP, d > 1 ? d : 0);
  if (k > 0) glazing(out, G, l, r, POD, low, d);
  else glazing(out, G, l, r, 26, low, d);
  for (const s of SIDES) {
    const u = s < 0 ? l : r,
      p = F.P(u, 0, 0),
      q = F.P(u, 0, OUT),
      H = wallFace(...(s < 0 ? [[p[0], p[2]], [q[0], q[2]]] : [[q[0], q[2]], [p[0], p[2]]]));
    const T = H.normal[0] * F.along[0] * s + H.normal[1] * F.along[1] * s > 0 ? H : wallFace(...(s < 0 ? [[q[0], q[2]], [p[0], p[2]]] : [[p[0], p[2]], [q[0], q[2]]]));
    glazing(out, T, 0, OUT, 0, high, d);
  }
  quad4(out, 'roof', F.P(l, high, OUT + 1), F.P(r, high, OUT + 1), F.P(r, high, 0), F.P(l, high, 0), DECK);
  // The frame: a rim a metre deep, then four faces sloping in to the window.
  const o = OUT + 1,
    i = OUT - 1,
    R = [[l, low], [r, low], [r, high], [l, high]],
    I = [[il, il2], [ir, il2], [ir, ih], [il, ih]],
    dirs = [[0, 1], [-1, 0], [0, -1], [1, 0]];
  for (const j of range(4)) {
    const n = (j + 1) % 4,
      q = [F.P(...R[j], o), F.P(...R[n], o), F.P(...I[n], i), F.P(...I[j], i)],
      t = dirs[j],
      dir = [F.normal[0] * 3.4 + F.along[0] * t[0], t[1], F.normal[1] * 3.4 + F.along[1] * t[0]],
      len = Math.hypot(...dir);
    face(out, 'wall', q, dir, j === 0 ? rgb('e6e7e2') : WHITE);
    face(out, 'wall', [F.P(...R[j], o), F.P(...R[n], o), F.P(...R[n], OUT), F.P(...R[j], OUT)], [-F.along[0] * t[0], -t[1], -F.along[1] * t[0]], WHITE);
    face(out, 'wall', [F.P(...I[j], i), F.P(...I[n], i), F.P(...I[n], i - 0.7), F.P(...I[j], i - 0.7)], [F.along[0] * t[0], t[1], F.along[1] * t[0]], PANEL);
    if (d === 3) seams(out, q, dir.map((v) => v / len), j % 2 ? 29 : 14, 4);
  }
  const V = shift(F, i - 0.7);
  flat(out, 'glass', V, il, ir, il2, ih, 0, GLASS);
  if (d) {
    for (const t of LINES) if (t < ih && t - 2 > il2) flat(out, 'glass', V, il, ir, t - 2.0, t, 0.015, PALE);
    if (d === 3) {
      for (const j of range(9)) dash(out, 'glass', V, [mix(il, ir, (j + 1) / 10), il2], [mix(il, ir, (j + 1) / 10), ih], 0.03, 0.03, BAND);
      for (const t of range(22)) dash(out, 'glass', V, [il, 48.9 + t * 2.36], [ir, 48.9 + t * 2.36], 0.03, 0.03, BAND);
    }
  }
  // Name and star on the parapet.
  if (d > 1) letters(out, F, 'PERPUSTAKAAN NASIONAL RI', c - 14.6, c + 14.6, 112.6, 1.6, d === 3 ? 0.11 : 0.14, 0.14, rgb('f2f3f0'));
  if (d) star(out, F, c, 118.6, 2.5, -0.35, 0.1, [GOLD, rgb('cfd8c4')]);
  if (d === 3) for (const s of SIDES) rod(out, 'trim', F.P(c + s * 0.6, ROOF, -0.2), F.P(c + s * 0.6, 117.6, -0.2), 0.12, 0.12, INK);
}

/** A short side: a white panelled shaft between two strips of glass. */
function shaft(out, s, d) {
  const F = s > 0 ? looking.right(W) : looking.left(E),
    u = (z) => (s > 0 ? -z : z),
    run = (p, q) => [u(p), u(q)].sort((m, n) => m - n),
    [z0, z1] = [-35.4, -50.5];
  glazing(out, F, ...run(N, z0), 0, TOP, d);
  glazing(out, F, ...run(z1, S), 0, TOP, d);
  const [a, b] = run(z0, z1);
  stud(out, 'wall', F, a, b, -1.5, 117.9, 0, 1, PANEL, { top: false });
  // Its head runs back over the roof as a white box.
  const [x0, x1] = s > 0 ? [W - 6, W + 1] : [E - 1, E + 6];
  block(out, 'wall', x0, z1, x1, z0, ROOF - 0.5, 117.9, PANEL, { topSlot: 'roof', topColor: DECK });
  if (d > 1) joints(out, shift(F, 1), a, b, 2, 117.9, d === 3 ? 10 : 5, d === 3 ? 2.36 : 4.72);
}

/** The canopy: a thin flat slab, its underside drawn down to a band on twelve posts. */
function canopy(out, d) {
  const rim = rect(E, S + 1, W, N - 0.7),
    base = rect(-13.5, -50, 11.5, -35.4);
  mould(out, 'trim', rim, [[0, 125.1], [0, 126.3]], WHITE);
  lid(out, 'roof', rim, 126.3, DECK);
  for (const i of range(4)) {
    const j = (i + 1) % 4,
      p = ([x, z], y) => [x, y, z],
      q = [p(rim[i], 125.1), p(rim[j], 125.1), p(base[j], 122), p(base[i], 122)],
      m = [(rim[i][0] + rim[j][0]) / 2 - C, 0, (rim[i][1] + rim[j][1]) / 2 - MID],
      dir = [m[0] * 0.15, -8, m[2] * 0.15];
    face(out, 'wall', q, dir, SOFFIT);
    if (d === 3) seams(out, q, dir.map((v) => v / Math.hypot(...dir)), i % 2 ? 12 : 16, 4);
  }
  mould(out, 'wall', base, [[0, 120.4], [0, 122]], WHITE);
  face(out, 'wall', base.map(([x, z]) => [x, 120.4, z]), DOWN, SOFFIT);
  const w = 0.55;
  for (const x of [-13, -4.95, 2.95, 11]) for (const z of [-49.5, -42.7, -35.9]) {
    if (z === -42.7 && Math.abs(x + 1) < 6) continue;
    if (!d && (z === -42.7 || Math.abs(x + 1) < 6)) continue;
    block(out, 'wall', x - w, z - w, x + w, z + w, ROOF - 0.3, 120.4, WHITE, { top: false });
  }
  if (d) {
    block(out, 'glass', -9, -46.5, 7, -39, ROOF - 0.3, 117.2, PALE, { topSlot: 'roof', topColor: DECK });
    rod(out, 'trim', [4, 126.3, -44], [4, 131, -44], 0.08, 0.03, LINE);
  }
}

// The court's side: from the portal back to the balconies, half a plan.
const FUNNEL = [[24.4, -4], [22.6, -9], [11.4, -21], [9.9, N + OUT], [5.8, -33]];
const PC = 0.5; // the portal's axis
const px = (s, x, z) => mix(PC, C + 0.1, Math.min(1, (z + 4) / (N + OUT + 4))) + s * x;

/** The portal: a white frame 58 m wide, splayed in to the opening of the court. */
function portal(out, d) {
  const F = looking.front(0),
    [a, b, h] = [-28.5, 29.5, 31.5],
    [p, q, m] = [PC - 24.4, PC + 24.4, 23],
    back = -4,
    foot = -1.5;
  const parts = [
    [[F.P(a, h, 0), F.P(b, h, 0), F.P(q, m, back), F.P(p, m, back)], [0, -0.42, 0.9], 40, 5],
    [[F.P(a, foot, 0), F.P(a, h, 0), F.P(p, m, back), F.P(p, foot, back)], [0.65, 0, 0.76], 13, 3],
    [[F.P(b, foot, 0), F.P(b, h, 0), F.P(q, m, back), F.P(q, foot, back)], [-0.65, 0, 0.76], 13, 3],
  ];
  for (const [quad, dir, n, k] of parts) {
    face(out, 'wall', quad, dir, WHITE);
    if (d > 1) seams(out, quad, dir, d === 3 ? n : Math.ceil(n / 2), k);
  }
  // The beam behind its face, and the short jambs behind the splay.
  face(out, 'wall', [[p, m, back], [q, m, back], [q, m, back - 1.2], [p, m, back - 1.2]], DOWN, PANEL);
  face(out, 'wall', [[p, m, back - 1.2], [q, m, back - 1.2], [q, POD, back - 1.2], [p, POD, back - 1.2]], [0, 0, -1], PANEL);
  face(out, 'wall', [[a, h, 0], [b, h, 0], [b, h, -1.6], [a, h, -1.6]], UP, WHITE);
  face(out, 'wall', [[a, h, -1.6], [b, h, -1.6], [b, POD - 0.1, -1.6], [a, POD - 0.1, -1.6]], [0, 0, -1], PANEL);
  face(out, 'roof', [[p, POD, -1.6], [q, POD, -1.6], [q, POD, back - 1.2], [p, POD, back - 1.2]], UP, DECK);
}

/** The two arms of the podium, their outer walls, roof and the glass walls that line the court. */
function arms(out, d) {
  for (const s of SIDES) {
    const xo = s > 0 ? 29.5 : -28.5,
      xt = s > 0 ? W : E,
      F = s > 0 ? looking.right(xo) : looking.left(xo),
      u = (z) => (s > 0 ? -z : z),
      run = (p, q) => [u(p), u(q)].sort((m, n) => m - n),
      line = FUNNEL.map(([x, z]) => [px(s, x, z), z]);
    flat(out, 'wall', F, ...run(-1.6, -39.3), -1.5, POD, 0, PANEL);
    flat(out, 'wall', F, ...run(0, -1.6), -1.5, 31.5, 0, WHITE);
    const B = looking.back(-39.3),
      [m, n] = s > 0 ? [-xo, -xt] : [-xt, -xo];
    flat(out, 'wall', B, m, n, -1.5, POD, 0, PANEL);
    if (d > 1) {
      joints(out, F, ...run(-1.6, -39.3), 2, POD - 1.2, d === 3 ? 16 : 8, d === 3 ? 2.36 : 4.72);
      for (const i of range(9)) flat(out, 'glass', F, ...run(-3 - i * 4, -6 - i * 4), 28.2, 28.8, 0.03, GLASS);
    }
    // Roof between the outer wall, the tower and the court.
    lid(out, 'roof', [[xo, -1.6], [xo, -39.3], [xt, -39.3], [xt, N], [px(s, BAY, N), N], [px(s, BAY, N), N + OUT], line[3], line[2], line[1], line[0], [line[0][0], -1.6]], POD, DECK);
    for (const i of range(4)) {
      const [p, q] = [line[i], line[i + 1]];
      let G = wallFace(p, q);
      const mid = G.P(G.length / 2, 0, 1);
      if (Math.abs(mid[0] - C) > Math.abs((p[0] + q[0]) / 2 - C)) G = wallFace(q, p);
      const top = i === 3 ? 28.3 : POD,
        L = G.length;
      flat(out, 'glass', G, 0, L, 6.2, top, 0, GLASS);
      flat(out, 'clear', G, 0, L, -1.5, 6.2, 0, BAND);
      if (d === 1) flat(out, 'wall', G, 0, L, 5.7, i === 1 ? 11.2 : 6.7, 0.05, WHITE);
      if (d < 2) continue;
      for (const y of FLOORS) flat(out, 'glass', G, 0, L, y - 0.9, y + 0.7, 0.012, BAND);
      if (i === 1) {
        stud(out, 'wall', G, 0, L, 5.7, 11.2, 0, 0.5, WHITE, { bottom: true });
        const o = shift(G, 0.5);
        if (d === 3) joints(out, o, 0, L, 5.7, 11.2, 8, 1.8);
        star(out, o, L / 2, 8.9, 1.1, 0.01, 0.03, [BLUE, GREEN]);
      } else stud(out, 'wall', G, 0, L, 5.7, 6.4, 0, 0.3, WHITE, { bottom: true });
      if (d === 3) {
        const n = Math.max(2, Math.round(L / 1.5));
        for (let j = 1; j < n; j++) dash(out, 'glass', G, [(L * j) / n, 6.4], [(L * j) / n, top], 0.03, 0.03, PALE);
        for (const y of range(9)) dash(out, 'glass', G, [0, 8.6 + y * 2.36], [L, 8.6 + y * 2.36], 0.03, 0.03, PALE);
      }
    }
    if (d) {
      // Round columns under the walls' corners, and the leaning tube that carries the end of the roof trusses.
      const n = pick(d, 6, 6, 10, 18);
      const foot = [px(s, 12.6, -19.6), -19.6];
      turn(out, 'wall', foot, [[-1.5, 1.15], [6.3, 1.15]], n, WHITE, { capTop: true });
      turn(out, 'wall', [px(s, 21.6, -7.6), -7.6], [[-1.5, 1.15], [6.3, 1.15]], n, WHITE, { capTop: true });
      if (d > 1) {
        const [p, q] = [[foot[0], 6.2, foot[1]], [px(s, 9.9, -22.6), 28.2, -22.6]],
          m = d === 3 ? 12 : 6,
          at = (o, i) => [o[0] + 0.5 * Math.cos((i / m) * TAU), o[1], o[2] + 0.5 * Math.sin((i / m) * TAU)];
        for (const i of range(m)) face(out, 'wall', [at(p, i), at(p, i + 1), at(q, i + 1), at(q, i)], [Math.cos(((i + 0.5) / m) * TAU), 0, Math.sin(((i + 0.5) / m) * TAU)], WHITE);
      }
    }
  }
}

/** A slab edge bowed out over the entrance between x = c - half and c + half: points from left to right. */
const bow = (half, z, bulge, n) => range(n + 1).map((i) => {
  const t = (i / n) * 2 - 1;
  return [C + 0.1 + half * t, z + bulge * (1 - t * t)];
});

/** The court under its glass roof: trusses, balconies one over another, the curved canopy and glass of the entrance. */
function court(out, d) {
  const c = C + 0.1,
    [l, r] = [px(-1, 9.9, N + OUT), px(1, 9.9, N + OUT)],
    front = N + OUT,
    soffit = 28.3;
  // The tower's edge over the balconies, with its slatted ceiling.
  flat(out, 'wall', looking.front(front), l, r, soffit, POD + 1, 0.03, WHITE);
  face(out, 'trim', [[l, soffit, front], [r, soffit, front], [c + 5.8, soffit, -33], [c - 5.8, soffit, -33]], DOWN, SLATS);
  face(out, 'trim', [[c - 5.8, soffit, -33], [c + 5.8, soffit, -33], [c + 5.8, soffit, -34.6], [c - 5.8, soffit, -34.6]], DOWN, SLATS);
  for (const s of SIDES) face(out, 'glass', [[c + s * 5.8, -0.5, -33], [c + s * 5.8, -0.5, -34.6], [c + s * 5.8, soffit, -34.6], [c + s * 5.8, soffit, -33]], [-s, 0, 0], BAND);
  flat(out, 'glass', looking.front(-34.6), c - 7, c + 7, -0.5, soffit, 0, BAND);
  if (d === 3) for (const i of range(26)) {
    const t = (i + 0.5) / 26;
    rod(out, 'trim', [mix(l, r, t), soffit - 0.06, front - 0.1], [mix(c - 5.8, c + 5.8, t), soffit - 0.06, -33], 0.05, 0.05, rgb('6b655f'));
  }
  // Paving.
  const floor = [[px(-1, 24.4, -4), 0.4], [px(1, 24.4, -4), 0.4], ...FUNNEL.map(([x, z]) => [px(1, x, z), z]), ...FUNNEL.slice().reverse().map(([x, z]) => [px(-1, x, z), z])];
  lid(out, 'stone', floor, 0.15, PAVE);
  if (d) mould(out, 'stone', floor, [[0, -1.2], [0, 0.15]], PAVE);
  // The roof.
  const [a, b, z0, z1] = [PC - 24.4, PC + 24.4, -5.2, front];
  const sheet = [[a, z0], [b, z0], ...FUNNEL.slice(1, 4).map(([x, z]) => [px(1, x, z), z]), ...FUNNEL.slice(1, 4).reverse().map(([x, z]) => [px(-1, x, z), z])];
  lid(out, 'clear', sheet, POD - 0.1, SKY);
  if (!d) return;
  face(out, 'clear', sheet.map(([x, z]) => [x, POD - 0.25, z]), DOWN, SKY);
  const half = (z) => {
    for (let i = 0; i < 3; i++) if (z <= FUNNEL[i][1] && z >= FUNNEL[i + 1][1]) return mix(FUNNEL[i][0], FUNNEL[i + 1][0], (z - FUNNEL[i][1]) / (FUNNEL[i + 1][1] - FUNNEL[i][1]));
    return FUNNEL[0][0];
  };
  if (d > 1) {
    const w = d === 3 ? 0.11 : 0.14;
    for (const z of [-6, -10.5, -15, -19.5]) {
      const [p, q] = [px(-1, half(z), z), px(1, half(z), z)],
        n = Math.max(4, Math.round((q - p) / (d === 3 ? 3.4 : 6)));
      for (const y of [POD - 0.45, 27.4]) rod(out, 'trim', [p, y, z], [q, y, z], w, w, WHITE);
      for (const i of range(n)) {
        const [u, v] = [mix(p, q, i / n), mix(p, q, (i + 1) / n)],
          m = (u + v) / 2;
        rod(out, 'trim', [u, POD - 0.45, z], [m, 27.4, z], w * 0.7, w * 0.7, WHITE);
        rod(out, 'trim', [m, 27.4, z], [v, POD - 0.45, z], w * 0.7, w * 0.7, WHITE);
      }
    }
    const bays = [[-6, -10.5], [-10.5, -15], [-15, -19.5], [-19.5, front]];
    for (const x of [-18, -12, -6, 0, 6, 12, 18]) for (const [z, y] of bays) {
      if (Math.abs(x) > half(y) - 0.4) continue;
      rod(out, 'trim', [c + x, 27.4, z], [c + x, 27.4, y], w, w, WHITE);
      if (d === 3) {
        rod(out, 'trim', [c + x, 27.4, z], [c + x, POD - 0.45, (z + y) / 2], w * 0.7, w * 0.7, WHITE);
        rod(out, 'trim', [c + x, POD - 0.45, (z + y) / 2], [c + x, 27.4, y], w * 0.7, w * 0.7, WHITE);
      }
    }
    // Glazing bars on the glass itself.
    for (const x of range(d === 3 ? 25 : 9)) {
      const t = d === 3 ? -24 + x * 2 : -24 + x * 6,
        end = range(78).map((i) => z0 - i * 0.25).findLast((z) => z > front && half(z) > Math.abs(t) + 0.3);
      if (end !== undefined && end < z0 - 0.5) stud(out, 'trim', looking.front(0), c + t - 0.06, c + t + 0.06, POD - 0.1, POD + 0.02, end, z0, LINE);
    }
  }
  // Balconies.
  const n = pick(d, 2, 3, 6, 14);
  for (const [i, y] of FLOORS.entries()) {
    const line = i ? bow(5.9, -32.6, 1.3, n) : bow(10.6, -23.6, 3.2, n),
      z = i ? -34.6 : -33,
      [y0, y1] = i ? [y - 0.95, y + 0.95] : [y - 0.8, y + 1.2],
      len = line.slice(1).reduce((s, p, j) => s + Math.hypot(p[0] - line[j][0], p[1] - line[j][1]), 0);
    let run = 0;
    for (const j of range(line.length - 1)) {
      const G = wallFace(line[j], line[j + 1]).normal[1] > 0 ? wallFace(line[j], line[j + 1]) : wallFace(line[j + 1], line[j]),
        L = G.length;
      flat(out, 'wall', G, 0, L, y0, y1, 0, WHITE);
      if (d > 1) {
        flat(out, 'clear', shift(G, -0.25), 0, L, y1, y1 + 0.95, 0, RAIL);
        stud(out, 'trim', shift(G, -0.25), 0, L, y1 + 0.95, y1 + 1.05, -0.05, 0.05, LINE, { bottom: true });
        if (d === 3) stud(out, 'trim', shift(G, -0.25), 0, 0.06, y1, y1 + 0.95, -0.04, 0.04, LINE, { top: false });
      }
      run += L / len;
    }
    const ends = [[line.at(-1)[0], z], [line[0][0], z]];
    lid(out, 'wall', [...line, ...ends], y1 - 0.1, DECK);
    face(out, 'trim', [...line, ...ends].map(([x, w]) => [x, y0, w]), DOWN, i ? SLATS : PANEL);
    if (d > 1 && i === 0) bowed(out, line, 'PERPUSTAKAAN NASIONAL REPUBLIK INDONESIA', 0.2, 0.86, y - 0.2, 0.8, d === 3 ? 0.045 : 0.06);
    if (d > 1 && i === 0) star(out, frontOf(line, 0.155), 0, y + 0.2, 0.75, 0.02, 0.05, [BLUE, GREEN]);
  }
  if (d < 2) return;
  // Glass of the entrance hall set back under the canopy, with its door.
  const glassLine = bow(10.2, -25.4, 3.2, n);
  for (const j of range(glassLine.length - 1)) {
    const G = wallFace(glassLine[j], glassLine[j + 1]).normal[1] > 0 ? wallFace(glassLine[j], glassLine[j + 1]) : wallFace(glassLine[j + 1], glassLine[j]);
    flat(out, 'clear', G, 0, G.length, 0.15, 5.7, 0, rgb('4d6468'));
    flat(out, 'clear', G, 0, G.length, 0.5, 2.2, 0.01, rgb('7c9a98'));
    stud(out, 'trim', G, 0, 0.06, 0.15, 5.7, 0, 0.05, JOINT, { top: false });
  }
  const D = looking.front(-22);
  stud(out, 'glass', D, c - 1.1, c + 1.1, 0.15, 2.9, -0.6, 0, INK, { top: false });
  stud(out, 'wall', D, c - 2.5, c + 2.5, 2.9, 3.2, -0.8, 0.5, WHITE, { bottom: true });
}
/** A facade at a fraction of the way along a bowed edge, u = 0 there. */
function frontOf(line, t) {
  const i = Math.min(line.length - 2, Math.floor(t * (line.length - 1))),
    f = t * (line.length - 1) - i,
    G = wallFace(line[i], line[i + 1]).normal[1] > 0 ? wallFace(line[i], line[i + 1]) : wallFace(line[i + 1], line[i]);
  const u = wallFace(line[i], line[i + 1]).normal[1] > 0 ? f * G.length : (1 - f) * G.length;
  return { ...G, P: (a, y, d) => G.P(a + u, y, d) };
}
/** Lettering bent round a bowed edge, letter by letter. */
function bowed(out, line, text, t0, t1, y, high, w) {
  const units = [...text].reduce((s, c) => s + widthOf(c), 0) - 1.4,
    span = Math.abs(line.at(-1)[0] - line[0][0]) * (t1 - t0) * 1.03,
    k = span / units;
  let at = 0;
  for (const c of text) {
    const mid = at + 2;
    if (c !== ' ') {
      const F = frontOf(line, mix(t0, t1, mid / units));
      letters(out, F, c, -2 * k, -2 * k + (widthOf(c) - 1.4) * k, y, high, w, 0.04, INK);
    }
    at += widthOf(c);
  }
}

/** The lower block behind the tower: glass floors under a white top storey with a row of openings. */
function rear(out, d) {
  const [x0, x1, z0, z1] = [-19.1, 20.4, -73.9, S],
    // Each side with the free corners it has at its left and right end: the top storey stands out round them.
    sides = [[looking.back(z0), -x1, -x0, 1, 1], [looking.left(x0), z0, z1, 1, 0], [looking.right(x1), -z1, -z0, 0, 1]];
  for (const [F, a, b, p, q] of sides) {
    glazing(out, F, a, b, -1.5, 25.9, d);
    const e = d > 1 ? 0.35 : 0.1;
    flat(out, 'wall', F, a - p * e, b + q * e, 25.9, 31.3, e, WHITE);
    if (d > 1) {
      stud(out, 'wall', F, a - p * e, b + q * e, 25.9, 27.2, 0, e, WHITE, { bottom: true, top: false });
      const n = Math.round((b - a) / 2.6);
      for (const i of range(n)) flat(out, 'glass', F, mix(a, b, (i + 0.14) / n), mix(a, b, (i + 0.86) / n), 27.9, 30.3, 0.38, i % 4 === 3 ? SAND : GLASS);
      stud(out, 'wall', F, a - p * 0.6, b + q * 0.6, 31, 31.4, 0, 0.6, WHITE, { bottom: true });
    }
  }
  lid(out, 'roof', rect(x0, z0, x1, z1), 31.2, SAND);
}

function build(out, d) {
  for (const s of SIDES) {
    framed(out, s, d);
    shaft(out, s, d);
  }
  lid(out, 'roof', rect(E, S, W, N), ROOF, DECK);
  canopy(out, d);
  portal(out, d);
  arms(out, d);
  court(out, d);
  rear(out, d);
}

const wrap = (d, maxTriangles) => layered(outward((out) => build(out, d), { maxTriangles }), { over: ['stone', 'roof', 'glass', 'clear', 'wall', 'trim'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
