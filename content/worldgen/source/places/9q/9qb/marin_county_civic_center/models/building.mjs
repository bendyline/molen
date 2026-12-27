/**
 * Marin County Civic Center, San Rafael, by Frank Lloyd Wright (Administration Building 1962, Hall of Justice 1969): two long wings under
 * sky-blue vaulted roofs with a glazed slot between, bridging the valleys between three hills on arches that widen storey by storey toward
 * the ground, a low blue dome where they meet, a terrace garden with a pool, and the gold spire at its prow.
 *
 * Frame (footprint.json): +X runs along the Hall of Justice from the dome (north-west), +Z is the lagoon side (north-east).
 * Y = 0 is 12.4 m above sea level, the road under the Hall of Justice. Heights are written as `A(metres above sea level)`, read from the
 * public lidar survey of 2018; the ground under the wings is the national elevation model's. A wing has its own frame: s along it from the
 * dome, t across it. The bays (2.44, 4.88 and 14.63 m) are 8, 16 and 48 feet, measured from photographs and the orthophoto.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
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
/** The outward direction of a wall. */
const look = (F) => [F.normal[0], 0, F.normal[1]];
/** An arched opening's outline on a wall, [u, y], from its left foot over the head to its right foot; `rise` 0 is flat. */
function head(u, half, low, spring, rise, n) {
  const p = [[u - half, low], [u - half, spring]];
  if (rise > 0) for (let i = 1; i < n; i++) { const a = Math.PI * (1 - i / n); p.push([u + half * Math.cos(a), spring + rise * Math.sin(a)]); }
  p.push([u + half, spring], [u + half, low]);
  return p;
}
const GLYPH = {
  A: '0026 2640 1232', B: '0006 0636 3645 4544 4433 3303 3342 4241 4130 3000', C: '4536 3616 1605 0501 0110 1030 3041', D: '0006 0626 2644 4442 4220 2000',
  E: '4000 0006 0646 0333', F: '0006 0646 0333', G: '4536 3616 1605 0501 0110 1030 3041 4143 4323', H: '0006 4046 0343', I: '2026', J: '4641 4130 3010 1001', K: '0006 0246 1340',
  L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '1030 3041 4145 4536 3616 1605 0501 0110', P: '0006 0636 3645 4544 4433 3303', Q: '1030 3041 4145 4536 3616 1605 0501 0110 2240',
  R: '0006 0636 3645 4544 4433 3303 2340', S: '4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001', T: '2026 0646', U: '0601 0110 1030 3041 4146', V: '0620 2046', W: '0610 1023 2330 3046', X: '0046 0640', Y: '0623 2346 2320', Z: '0646 4600 0040',
  '1': '2026 2615', '8': '1030 3041 4142 4233 3313 1304 0405 0516 1636 3645 4544 4433 1302 0201 0110', '.': '2021', '-': '1333', "'": '2624',
};

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A window or door: flat- or round-headed, framed, with a sash of glazing bars and an optional cornice or pediment over it. */
function light(out, F, { u, low, half, top, round, frame = 0.24, bars = [1, 2], head, glass = GLASS, trim = PALE, bar = SASH, sill = true, d = 0.05, key }, detail) {
  const steps = [1, 2, 3, 6][detail];
  const at = (h, extra, foot = 0) => (round ? arch({ u, half: h, low: low - foot, spring: top - half, round }, steps) : [[u - h, low - foot], [u - h, top + extra], [u + h, top + extra], [u + h, low - foot]]);
  const o = at(half, 0);
  pane(out, 'glass', F, o, d, glass);
  if (detail < 2) return;
  if (frame) {
    const w = at(half + frame, frame);
    band(out, 'trim', F, o, w, d + 0.14, trim);
    if (detail === 3) {
      reveal(out, 'trim', F, w, w, 0, d + 0.14, trim);
      reveal(out, 'trim', F, o, o, d + 0.14, d, trim);
    }
  }
  if (sill) course(out, F, u - half - frame - 0.06, u + half + frame + 0.06, low - 0.24, low, d + 0.24, trim);
  const [nx, ny] = bars,
    t = detail === 3 ? 0.07 : 0.09;
  const crown = round ? top - half : top;
  for (let i = 1; i <= nx; i++) {
    const m = u - half + (2 * half * i) / (nx + 1);
    const rise = round ? Math.sqrt(Math.max(0, half * half - (m - u) * (m - u))) : 0;
    flat(out, 'trim', F, m - t / 2, m + t / 2, low, crown + rise * 0.97, d + 0.04, bar);
  }
  for (let i = 1; i <= ny; i++) {
    const y = low + ((crown - low) * i) / (ny + (round ? 0 : 1));
    flat(out, 'trim', F, u - half, u + half, y - t / 2, y + t / 2, d + 0.06, bar);
  }
  if (key) fbox(out, 'trim', F, u - 0.17, u + 0.17, top - 0.05, top + frame + 0.22, 0, d + 0.28, trim, { bottom: true });
  if (!head) return;
  const w = half + frame + 0.18,
    y = top + frame + 0.12;
  course(out, F, u - w, u + w, y, y + 0.2, 0.42, trim);
  if (head === 'pediment') gable(out, F, u, w, y + 0.2, w * 0.42, 0.42, trim);
  if (head === 'curve') {
    const p = Array.from({ length: 7 }, (_, i) => [u - w + (2 * w * i) / 6, y + 0.2 + w * 0.36 * Math.sin((i / 6) * Math.PI)]);
    for (let i = 0; i < 6; i++) {
      quad4(out, 'trim', F.P(p[i][0], y + 0.19, 0.36), F.P(p[i + 1][0], y + 0.19, 0.36), F.P(...p[i + 1], 0.36), F.P(...p[i], 0.36), trim);
      quad4(out, 'trim', F.P(...p[i], 0.36), F.P(...p[i + 1], 0.36), F.P(...p[i + 1], 0), F.P(...p[i], 0), trim);
    }
  }
}

/** A solid gable prism on a wall (a small pediment). */
function gable(out, F, u, w, y, rise, d, color = PALE, slot = 'trim', back = -0.05) {
  const a = [u - w, y],
    b = [u + w, y],
    c = [u, y + rise];
  tri(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), color);
  quad4(out, slot, F.P(...b, d), F.P(...b, back), F.P(...c, back), F.P(...c, d), color);
  quad4(out, slot, F.P(...a, back), F.P(...a, d), F.P(...c, d), F.P(...c, back), color);
  quad4(out, slot, F.P(...a, back), F.P(...b, back), F.P(...b, d), F.P(...a, d), color);
}

/** A bar h high laid from a to b ([u, y] of its lower edge) on a wall, between depths d0 and d1: a raking cornice. */
function rake(out, slot, F, a, b, h, d0, d1, color) {
  const [p, q] = a[0] < b[0] ? [a, b] : [b, a];
  const v = (c, up, d) => F.P(c[0], c[1] + up, d);
  quad4(out, slot, v(p, 0, d1), v(q, 0, d1), v(q, h, d1), v(p, h, d1), color);
  quad4(out, slot, v(p, h, d1), v(q, h, d1), v(q, h, d0), v(p, h, d0), color);
  quad4(out, slot, v(p, 0, d0), v(q, 0, d0), v(q, 0, d1), v(p, 0, d1), color);
  quad4(out, slot, v(p, 0, d0), v(p, 0, d1), v(p, h, d1), v(p, h, d0), color);
  quad4(out, slot, v(q, 0, d1), v(q, 0, d0), v(q, h, d0), v(q, h, d1), color);
}

/** A pediment standing on a cornice: a tympanum set back and two raking cornices with blocks under them. */
function pediment(out, F, u, w, y, rise, { d = 0, out: o = 1, back = -1, h = 0.8, color = PALE, field = color, blocks = 0, slot = 'trim' }, detail) {
  gable(out, F, u, w - o * 0.4, y, rise * (1 - (o * 0.4) / w), d, field, slot, back);
  for (const s of [-1, 1]) {
    const k = rise / w;
    rake(out, slot, F, [u + s * w, y], [u, y + rise], h, back, d + o, color);
    if (detail > 1) rake(out, slot, F, [u + s * (w - h / k * 0.6), y], [u, y + rise - h * 0.6], h * 0.62, d - 0.05, d + o * 0.45, color);
    if (detail < 3 || !blocks) continue;
    const n = Math.round(w / blocks);
    for (let i = 1; i < n; i++) {
      const c = w - ((w - 0.2) * (i + 0.3)) / n;
      rake(out, slot, F, [u + s * (c + blocks * 0.2), y + rise - k * (c + blocks * 0.2) - 0.26], [u + s * (c - blocks * 0.2), y + rise - k * (c - blocks * 0.2) - 0.26], 0.3, d, d + o * 0.85, color);
    }
  }
}

export const surfaces = {
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
};
const PALE = rgb('d6c2b1'),
  GREY = rgb('c9c6bf'),
  GLASS = rgb('3b3330'),
  SASH = rgb('a98a49');
const WALL = PALE,
  INSIDE = rgb('b99b86'),
  BLUE = rgb('78aecb'),
  RIM = rgb('86bad5'),
  SHADE = rgb('4c7f9c'),
  SKY = rgb('a9cbdc'),
  GOLD = rgb('b8964f'),
  DEEP = rgb('8d6f38'),
  HOLE = GLASS,
  RED = rgb('7c3b35'),
  LIGHT = rgb('9fb4bd'),
  RIB = rgb('d5dadb'),
  PAVE = rgb('a87468'),
  LAWN = rgb('7f8a55'),
  WATER = rgb('7fb3c4');
const OVER = ['dark', 'gold', 'paving', 'roof', 'stucco'];
const A = (y) => y - 12.4;
const BAY = 2.44;

/** A wing's frame: point(s, t) in plan and the outward facades of its two sides. */
const wing = (o, u) => { const v = [-u[1], u[0]], at = (s, t) => [o[0] + u[0] * s + v[0] * t, o[1] + u[1] * s + v[1] * t]; return { u, v, at, P: (s, y, t) => { const p = at(s, t); return [p[0], y, p[1]]; }, side: (g, t) => facade(at(0, t), g > 0 ? u : u.map((x) => -x)) }; };
/** Each vault is cut across its crest at `t`: heights by the distance from the crest toward +t (`p`) and -t (`m`). Bays start from `grid`. */
const NORTH = {
  W: wing([0, 30.2], [1, 0]), up: 0, grid: 2.4, arches: [{ s: 46.3, h: 19.2, foot: 12.4, crown: 21.3 }, { s: 126.7, h: 19.2, foot: 13.2, crown: 21.3 }],
  a: { t: -10.2, s0: -49.5, s1: 176.4, p: [[0, 35.53], [2.5, 35.4], [4, 35.05], [5.5, 34.6], [7, 33.8]], m: [[0, 35.53], [3, 35.3], [5.5, 34.85], [7.5, 34], [9.6, 32.9]] },
  b: { t: 10.9, s0: -49.5, s1: 201.9, p: [[0, 35.53], [3, 35.25], [5.2, 34.72], [7.3, 33.9], [9.1, 32.95]], m: [[0, 35.53], [2.8, 35.35], [4.6, 34.97], [6.4, 34.5], [8.1, 33.8]] },
  light: { t: [-3.2, 2.8], y: 33.8, top: 34.62, s: [-49.5, 177.5], glazed: [[-48, -28], [-21, 16], [22, 60], [67, 103], [109, 118]] },
  walls: [{ g: -1, t: -17.8, s: [-46.5, 176.4], ground: [[-60, 31], [-48, 30.2], [-36, 26.8], [-24, 23], [-12, 20.5], [0, 16], [12, 15], [24, 13.8], [36, 12.7], [60, 12.5], [72, 15.7], [84, 21], [96, 19], [108, 15.8], [120, 13.4], [132, 13.4], [144, 15.1], [156, 19.3], [168, 24.1], [180, 29], [192, 30.7]] },
    { g: 1, t: 18, s: [-37, 201.9], ground: [[-40, 28], [-24, 27.2], [-12, 21.4], [0, 13.5], [12, 8.8], [24, 8.5], [34, 12.3], [60, 12.4], [72, 15.6], [84, 20.5], [96, 18.7], [108, 15.5], [120, 13.1], [132, 13.1], [144, 13.7], [156, 15.9], [168, 19], [180, 23], [192, 27], [204, 29.5]] }],
};
const SOUTH = {
  W: wing([-72, 22], [-0.7468, -0.6653]), up: 7.75, grid: 64.5, arches: [{ s: 64.5, h: 18, foot: 24.6, crown: 29.2 }],
  a: { t: 1.9, s0: 8, s1: 142, p: [[0, 43.42], [3, 43.15], [5, 42.5], [7, 41.6], [9, 40.6]], m: [[0, 43.42], [3, 43.15], [5, 42.8], [6.8, 42.3], [8.3, 41.75]] },
  b: { t: -17.9, s0: 1, s1: 139.5, p: [[0, 42.88], [1.8, 42.75], [3, 42.5], [4.2, 42.1], [5.2, 41.75]], m: [[0, 42.88], [2.5, 42.45], [4.2, 41.9], [5.7, 41.2], [7, 40.6]] },
  light: { t: [-12.7, -6.4], y: 41.75, top: 42.5, s: [14, 138.5], glazed: [[15, 38], [49, 80], [86, 109], [114.5, 136.5]] },
  walls: [{ g: 1, t: 8.9, s: [9, 142], ground: [[10, 30.5], [30, 30.2], [40, 28.3], [50, 26.3], [60, 25], [70, 25], [80, 27.3], [90, 30], [100, 31.4], [110, 33.2], [120, 34.4], [130, 36], [140, 37.8], [150, 39]] },
    { g: -1, t: -22.9, s: [2.9, 139.5], ground: [[0, 26.5], [10, 27.6], [30, 28.9], [40, 28.3], [50, 26], [60, 24.9], [70, 24.9], [80, 27.2], [90, 30], [100, 32], [110, 33.2], [120, 34.8], [130, 36.3], [140, 37.9], [150, 39.1]] }],
};
const DOME = { c: [-72.5, 24.2], prof: [[0, 45.6], [3.5, 45.45], [7, 44.75], [10, 43.95], [12.5, 43], [15, 41.75], [17.5, 40.25], [19.5, 39], [21, 38]] };
const height = (g, s) => { for (let i = 0; i + 1 < g.length; i++) if (s <= g[i + 1][0]) { const [a, b] = [g[i], g[i + 1]]; return a[1] + ((b[1] - a[1]) * (Math.max(s, a[0]) - a[0])) / (b[0] - a[0]); } return g.at(-1)[1]; };

/** The lunettes over the eaves and the ring ornament higher up, laid on a strip of roof: Q(u along the eave, d up the slope, off it). */
function ornament(out, detail, Q, dir, dirDown, rings) {
  const n = detail > 1 ? 4 : 2, h = 0.96, arc = range(n + 1).map((i) => { const a = (Math.PI * i) / n; return [h * Math.cos(a), 0.4 + (detail > 1 ? 1.35 : 1.1) * Math.sin(a)]; });
  if (detail === 1) { face(out, 'dark', [[-0.8, 0.4], [0.8, 0.4], [0.55, 1.6], [-0.55, 1.6]].map(([u, d]) => Q(u, d, 0.08)), dir, SHADE); return; }
  face(out, 'dark', arc.map(([u, d]) => Q(u, d, 0.06)), dir, SHADE);
  if (detail < 3) return;
  // The raised rim: a ridge between the opening and the roof.
  const out1 = (f) => arc.map(([u, d]) => [u * (1 + 0.2 * f), 0.4 + (d - 0.4) * (1 + 0.16 * f)]), mid = out1(0.45), o = out1(1), c = Q(0, 0.4, 0);
  for (let i = 0; i < n; i++) {
    const q = Q((arc[i][0] + arc[i + 1][0]) / 2, (arc[i][1] + arc[i + 1][1]) / 2, 0), away = q.map((x, j) => x - c[j]);
    face(out, 'roof', [Q(...arc[i], 0.04), Q(...arc[i + 1], 0.04), Q(...mid[i + 1], 0.22), Q(...mid[i], 0.22)], away.map((x, j) => dir[j] * 1.5 - x), RIM);
    face(out, 'roof', [Q(...mid[i], 0.22), Q(...mid[i + 1], 0.22), Q(...o[i + 1], 0), Q(...o[i], 0)], away.map((x, j) => dir[j] + x), RIM);
  }
  face(out, 'roof', [Q(-1.15, 0.2, 0.02), Q(1.15, 0.2, 0.02), Q(1.15, 0.4, 0.24), Q(-1.15, 0.4, 0.24)], dir, RIM);
  if (rings) for (const i of range(6)) { const p = (k, r) => { const a = (k * Math.PI) / 3; return Q(r * Math.cos(a), rings + r * Math.sin(a), 0.08); }; face(out, 'roof', [p(i, 0.8), p(i + 1, 0.8), p(i + 1, 1.12), p(i, 1.12)], dir, RIM); }
}

/** The edge of a roof from p to q (plan points, the outside on the right hand of n): gold fascia, soffit back to the wall, balls and lunettes. */
function eave(out, detail, p, q, n, y, slope, wall, rings) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], at = (u, o, Y) => [p[0] + d[0] * u + n[0] * o, Y, p[1] + d[1] * u + n[1] * o], N = [n[0], 0, n[1]];
  face(out, 'gold', [at(0, 0, y - 0.5), at(l, 0, y - 0.5), at(l, 0, y), at(0, 0, y)], N, GOLD);
  face(out, 'gold', [at(0, 0, y - 0.5), at(l, 0, y - 0.5), at(l, -wall, y + 0.6), at(0, -wall, y + 0.6)], DOWN, detail > 1 ? INSIDE : DEEP);
  if (!detail) return;
  const c = 1 / Math.hypot(1, slope), m = Math.max(1, Math.round(l / BAY)), w = l / m, Q = (k) => (u, s, off) => at(w * (k + 0.5) + (u * w) / BAY, -s * c + off * slope * c, y + s * c * slope + off * c);
  for (const k of range(m)) {
    if (detail > 1 || k % 2 === 0 || l < 6) ornament(out, detail, Q(k), [n[0] * slope, 1, n[1] * slope], null, rings);
    if (detail > 2) {
      const f = (u, s) => at(w * (k + 0.5) + u, -s, y - 0.5 + (s * 1.1) / wall - 0.04);
      face(out, 'dark', [[-0.9, 0.45], [0.9, 0.45], [0.5, 1.5], [-0.5, 1.5]].map(([u, s]) => f(u, s)), DOWN, SKY);
      for (const e of [0.25, 0.75]) { const b = at(w * (k + e), 0.02, y - 0.55); lathe(out, 'gold', [b[0], b[2]], [[b[1] - 0.22, 0, 0], [b[1], 0.24, 0.24]], 4, GOLD); }
    }
  }
}

/** One vault: a long shell with rounded ends. */
function vault(out, detail, { W }, S, start) {
  const pick4 = detail > 1 ? [0, 1, 2, 3, 4] : detail ? [0, 1, 3, 4] : [0, 2, 4], P = pick4.map((i) => S.p[i]), M = pick4.map((i) => S.m[i]);
  const s0 = S.s0;
  for (const [H, g, a] of [[P, 1, start ?? s0], [M, -1, s0]]) for (let i = 0; i + 1 < H.length; i++) face(out, 'roof', [W.P(a, A(H[i][1]), S.t + g * H[i][0]), W.P(S.s1, A(H[i][1]), S.t + g * H[i][0]), W.P(S.s1, A(H[i + 1][1]), S.t + g * H[i + 1][0]), W.P(a, A(H[i + 1][1]), S.t + g * H[i + 1][0])], UP, BLUE);
  // The rounded end turns from the +t side to the -t side.
  const lobe = (sc, from, to, n) => {
    const at = (i, k) => { const f = from + ((to - from) * k) / n, w = (1 + Math.sin(f)) / 2, r = P[i][0] * w + M[i][0] * (1 - w), y = P[i][1] * w + M[i][1] * (1 - w); return W.P(sc + r * Math.cos(f), A(y), S.t + r * Math.sin(f)); };
    for (const k of range(n)) for (let i = 0; i + 1 < P.length; i++) face(out, 'roof', i ? [at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k)] : [at(0, k), at(1, k + 1), at(1, k)], UP, BLUE);
    return range(n + 1).map((k) => at(P.length - 1, k));
  };
  const n = [4, 6, 10, 12][detail], rim = lobe(S.s1, Math.PI / 2, -Math.PI / 2, n);
  const edge = (R, wall) => { for (let i = 0; i + 1 < R.length; i++) { const [a, b] = [R[i], R[i + 1]], l = Math.hypot(b[0] - a[0], b[2] - a[2]); eave(out, detail, [a[0], a[2]], [b[0], b[2]], [-(b[2] - a[2]) / l, (b[0] - a[0]) / l], (a[1] + b[1]) / 2, 0.5, wall, 0); } };
  edge(rim, 2);
  if (start !== undefined) edge(lobe(start, Math.PI, Math.PI / 2, Math.ceil(n / 2)), 1.6);
}

/** The glazed slot between the vaults, with blue bridges between its lengths. */
function slot(out, detail, { W, light: L }) {
  const n = [1, 2, 4, 6][detail], [a, b] = L.t, at = (s, i, o = 0) => { const f = i / n; return W.P(s, A(L.y + (n === 1 ? 0.5 : (L.top - L.y) * Math.sin(Math.PI * f)) + o), a + (b - a) * f); };
  let s = L.s[0];
  const run = (p, q, slotName, color) => { for (const i of range(n)) face(out, slotName, [at(p, i), at(q, i), at(q, i + 1), at(p, i + 1)], UP, color); };
  for (const [p, q] of detail ? L.glazed : [[L.glazed[0][0], L.glazed.at(-1)[1]]]) {
    run(s, p, 'roof', BLUE);
    run(p, q, 'dark', LIGHT);
    if (detail > 1) { const m = Math.round((q - p) / (detail > 2 ? BAY : BAY * 2)); for (const k of range(m + 1)) for (const i of range(n)) { const x = p + ((q - p) * k) / m; face(out, 'gold', [at(x - 0.09, i, 0.07), at(x + 0.09, i, 0.07), at(x + 0.09, i + 1, 0.07), at(x - 0.09, i + 1, 0.07)], UP, RIB); } }
    s = q;
  }
  run(s, L.s[1], 'roof', BLUE);
}

/** A piece of wall [a, b] by [y, Y] with one arched or oval opening over it. */
function around(out, F, a, b, y, Y, outline, color = WALL) {
  const l = outline[0][0], r = outline.at(-1)[0];
  if (l > a + 0.01) flat(out, 'stucco', F, a, l, y, Y, 0, color);
  if (b > r + 0.01) flat(out, 'stucco', F, r, b, y, Y, 0, color);
  for (let i = 0; i + 1 < outline.length; i++) if (outline[i + 1][0] - outline[i][0] > 1e-6) quad4(out, 'stucco', F.P(...outline[i], 0), F.P(...outline[i + 1], 0), F.P(outline[i + 1][0], Y, 0), F.P(outline[i][0], Y, 0), color);
}
/** The top storey's oval openings on the balcony. */
function oval(out, detail, F, a, b, up) {
  const u = (a + b) / 2, k = (b - a) / BAY, y = A(32.12 + up), Y0 = A(29.75 + up), Y1 = A(33.5 + up), n = 5, at = (i, g) => { const f = Math.PI * (1 - i / n); return [u + 1.02 * k * Math.cos(f), y + g * 1.24 * Math.sin(f)]; };
  if (detail < 3) {
    if (detail === 1) flat(out, 'dark', F, u - 0.86 * k, u + 0.86 * k, y - 1, y + 1.1, 0.07, HOLE);
    else pane(out, 'dark', F, range(8).map((i) => { const f = ((i + 0.5) * Math.PI) / 4; return [u + 1.08 * k * Math.cos(f), y + 1.3 * Math.sin(f)]; }), 0.05, HOLE);
    return;
  }
  const top = range(n + 1).map((i) => at(i, 1)), low = range(n + 1).map((i) => at(i, -1));
  around(out, F, a, b, y, Y1, top);
  flat(out, 'stucco', F, a, top[0][0], Y0, y, 0, WALL);
  flat(out, 'stucco', F, top[n][0], b, Y0, y, 0, WALL);
  for (const i of range(n)) quad4(out, 'stucco', F.P(low[i][0], Y0, 0), F.P(low[i + 1][0], Y0, 0), F.P(...low[i + 1], 0), F.P(...low[i], 0), WALL);
  reveal(out, 'stucco', F, top, top, 0, -0.35, INSIDE);
  reveal(out, 'stucco', F, low.slice().reverse(), low.slice().reverse(), 0, -0.35, INSIDE);
  flat(out, 'gold', F, u - 0.98 * k, u + 0.98 * k, y - 0.44, y - 0.34, -0.16, GOLD);
  for (const e of [-0.32, 0.32]) flat(out, 'gold', F, u + e * k - 0.035, u + e * k + 0.035, y - 1.16, y - 0.4, -0.16, GOLD);
}

/** One long side of a wing: ovals on top, arches of 16 feet, arches of 48 feet, and the road arches. */
function flank(out, detail, V, { g, t, s: [s0, s1], ground }) {
  const F = V.W.side(g, t), up = V.up, G = (s) => height(ground, s), y = (v) => A(v + up), foot = (s) => A(G(s) - 3);
  const rect = (a, b, p, q, d, color, slotName = 'stucco') => flat(out, slotName, F, Math.min(g * a, g * b), Math.max(g * a, g * b), p, q, d, color);
  /** A plain wall whose foot follows the ground. */
  const plain = (a, b, Y) => { if (b - a < 0.02) return; const m = Math.max(1, Math.round((b - a) / 15)); for (const k of range(m)) { const p = a + ((b - a) * k) / m, q = a + ((b - a) * (k + 1)) / m, [yp, yq] = [Math.min(foot(p), Y - 0.1), Math.min(foot(q), Y - 0.1)]; face(out, 'stucco', [F.P(g * p, yp, 0), F.P(g * q, yq, 0), F.P(g * q, Y, 0), F.P(g * p, Y, 0)], look(F), WALL); } };
  const bays = (w) => { const k0 = Math.ceil((s0 - V.grid) / w - 1e-6), r = []; for (let k = k0; V.grid + (k + 1) * w <= s1 + 1e-6; k++) r.push([V.grid + k * w, V.grid + (k + 1) * w]); return r; };
  const near = detail > 2, back = -1.9;
  // The top storey.
  const top = bays(BAY);
  if (!detail) rect(s0, s1, y(31.1), y(33.1), 0.12, mix(HOLE, WALL, 0.25), 'dark');
  else for (const [a, b] of top) oval(out, detail, F, Math.min(g * a, g * b), Math.max(g * a, g * b), up);
  if (near) {
    rect(s0, top[0][0], y(29.75), y(33.5), 0, WALL);
    rect(top.at(-1)[1], s1, y(29.75), y(33.5), 0, WALL);
    rect(s0, s1, y(30.6), y(33.7), back, HOLE, 'dark');
    for (const [a, b] of top) rect((a + b) / 2 - 0.06, (a + b) / 2 + 0.06, y(30.6), y(33.6), back + 0.06, GOLD, 'gold');
    face(out, 'paving', [F.P(g * s0, y(30.65), 0), F.P(g * s1, y(30.65), 0), F.P(g * s1, y(30.65), back), F.P(g * s0, y(30.65), back)], UP, PAVE);
  }
  else rect(s0, s1, y(29.75), y(33.5), 0, WALL);
  // The storeys under it: rows of arches as far as they stand out of the hill.
  let floor = [[s0, s1]];
  for (const { w, half, sill, spring, rise, base, Y, n } of [{ w: BAY * 2, half: 2.36, sill: 27.9, spring: 28.0, rise: 1.45, base: 26.1, Y: 29.75, n: 8 }, { w: BAY * 6, half: 7.05, sill: 24, spring: 24.15, rise: 1.65, base: 21.9, Y: 26.1, n: 14 }]) {
    const open = bays(w).filter(([a, b]) => Math.max(G(a), G((a + b) / 2), G(b)) < sill + up - 0.15), a0 = open[0][0], b0 = open.at(-1)[1];
    // Beside the open bays the wall goes straight into the hill.
    for (const [p, q] of floor) { if (a0 > p) plain(p, a0, y(Y)); if (q > b0) plain(b0, q, y(Y)); }
    floor = [[a0, b0]];
    if (!detail) { rect(a0, b0, y(base), y(Y), 0, WALL); rect(a0, b0, y(sill), y(sill + 1.2), 0.12, mix(HOLE, WALL, 0.35), 'dark'); continue; }
    if (near) { rect(a0, b0, y(base), y(sill), 0, WALL); rect(a0, b0, y(sill - 1.1), y(Y), back, HOLE, 'dark'); face(out, 'paving', [F.P(g * a0, y(sill - 1), 0), F.P(g * b0, y(sill - 1), 0), F.P(g * b0, y(sill - 1), back), F.P(g * a0, y(sill - 1), back)], UP, PAVE); }
    else rect(a0, b0, y(base), y(Y), 0, WALL);
    open.forEach(([a, b], k) => {
      const u = (g * (a + b)) / 2, o = head(u, half, y(sill), y(spring), rise, near ? n : detail > 1 ? Math.ceil(n * 0.6) : 4);
      if (near) {
        around(out, F, u - w / 2, u + w / 2, y(sill), y(Y), o);
        reveal(out, 'stucco', F, o, o, 0, back, INSIDE);
        for (const e of range(w > 6 ? 5 : 1)) { const x = u + (w > 6 ? (e - 2) * 2.5 : 0); flat(out, 'gold', F, x - 0.06, x + 0.06, y(sill - 0.4), y(spring + rise) - 0.1 - Math.abs(x - u) * 0.12, back + 0.06, GOLD); }
      } else pane(out, 'dark', F, o, 0.06, HOLE);
      if (detail > 1 && k) { const x = g > 0 ? u - w / 2 : u + w / 2; if (near) { rib(out, 'gold', F, x - 0.09, x + 0.09, y(sill - 0.55), y(spring), 0, 0.14, GOLD); face(out, 'gold', [F.P(x - 0.3, y(spring + 0.42), 0.1), F.P(x + 0.3, y(spring + 0.42), 0.1), F.P(x, y(spring - 0.1), 0.17)], look(F), GOLD); } else flat(out, 'gold', F, x - 0.13, x + 0.13, y(sill - 0.55), y(spring), 0.1, GOLD); }
    });
  }
  // The foot of the wall with the arches over the roads, vaulted through the whole wing from one side.
  const Y = y(21.9);
  let at = floor[0][0];
  for (const { s, h, foot: f, crown } of V.arches) {
    plain(at, s - h, Y);
    const o = head(g * s, h, A(f - 4), A(f), crown - f, [6, 8, 14, 20][detail]);
    for (let i = 0; i + 1 < o.length; i++) if (o[i + 1][0] - o[i][0] > 1e-6) quad4(out, 'stucco', F.P(...o[i], 0), F.P(...o[i + 1], 0), F.P(o[i + 1][0], Y, 0), F.P(o[i][0], Y, 0), WALL);
    if (g > 0) reveal(out, 'stucco', F, o, o, 0, V.walls.find((w) => w.g < 0).t - t, mix(WALL, INSIDE, 0.6));
    at = s + h;
  }
  plain(at, floor[0][1], Y);
}

/** The walls under the rounded ends, one oval to each piece; the row starts at the angle `from` and may run on straight along `tail`. */
function turn(out, detail, V, S, r, from, to, foot, tail = 0) {
  const { W, up } = V, n = detail > 1 ? Math.max(3, Math.round((r * Math.abs(to - from)) / BAY)) : 5, P = range(n + 1).map((k) => { const f = from + ((to - from) * k) / n; return W.at(S.s1 + r * Math.cos(f), S.t + r * Math.sin(f)); });
  if (tail) { const m = detail > 1 ? Math.round(tail / BAY) : 1; for (const k of range(m)) P.push(W.at(S.s1 + r * Math.cos(to) - (tail * (k + 1)) / m, S.t + r * Math.sin(to))); }
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), F = facade(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]);
    if (detail > 2) { oval(out, detail, F, 0, l, up); flat(out, 'dark', F, -0.6, l + 0.6, A(29.9 + up), A(33.6 + up), -1.1, HOLE); flat(out, 'stucco', F, 0, l, A(foot), A(29.75 + up), 0, WALL); }
    else { flat(out, 'stucco', F, 0, l, A(foot), A(33.5 + up), 0, WALL); if (detail > 1) oval(out, detail, F, 0, l, up); else flat(out, 'dark', F, 0.2, l - 0.2, A(31.1 + up), A(33.1 + up), 0.1, mix(HOLE, WALL, 0.2)); }
  }
}

function building(out, detail, V, startB) {
  const { W } = V, near = detail > 2;
  vault(out, detail, V, V.a);
  vault(out, detail, V, V.b, startB);
  slot(out, detail, V);
  const [N, M] = V.walls, plus = N.g > 0 ? N : M, minus = N.g > 0 ? M : N;
  // Straight eaves; the inner edges of the vaults meet the glazed slot.
  const hi = V.a.t > V.b.t ? V.a : V.b, lo = hi === V.a ? V.b : V.a;
  for (const [S, H, g, a] of [[hi, hi.p, 1, startB ?? hi.s0], [lo, lo.m, -1, lo.s0]]) {
    const t = S.t + g * H[4][0], slope = (H[3][1] - H[4][1]) / (H[4][0] - H[3][0]), p = W.at(a, t), q = W.at(S.s1, t);
    eave(out, detail, ...(g > 0 ? [p, q] : [q, p]), W.v.map((x) => x * g), A(H[4][1]), slope, 1.9, H[4][0] - H[3][0] + 2.1);
  }
  flank(out, detail, V, plus);
  flank(out, detail, V, minus);
  // Ends: the +t vault turns the corner and runs back along the slot; the -t vault does the same from its side.
  const foot = V.up ? 35 : 25, rh = plus.t - hi.t, rl = lo.t - minus.t, long = hi.s1 > lo.s1;
  turn(out, detail, V, hi, rh, Math.PI / 2, -Math.PI / 2, foot, long ? hi.s1 - lo.s1 - 1 : 0);
  turn(out, detail, V, lo, rl, long ? Math.PI / 3 : Math.PI / 2, -Math.PI / 2, foot);
  const [ta, tb] = V.light.t, e = V.light.s[1];
  face(out, 'stucco', [W.P(e, A(foot), ta - 2.5), W.P(e, A(foot), tb + 2.5), W.P(e, A(V.light.y), tb + 2.5), W.P(e, A(V.light.top), (ta + tb) / 2), W.P(e, A(V.light.y), ta - 2.5)], [W.u[0], 0, W.u[1]], WALL);
  // Where the wing meets the dome.
  for (const S of [V.a, V.b]) { const half = S === V.b && startB !== undefined, P = half ? [S.p[0]] : S.p.slice().reverse(), low = A(30 + V.up * 0.7), end = P[0][0]; face(out, 'stucco', [W.P(S.s0, low, S.t + end), ...P.map(([r, y]) => W.P(S.s0, A(y), S.t + r)), ...S.m.slice(1).map(([r, y]) => W.P(S.s0, A(y), S.t - r)), W.P(S.s0, low, S.t - S.m[4][0])], [-W.u[0], 0, -W.u[1]], WALL); }
}

/** The dome over the library, its glass wall and posts. */
function dome(out, detail) {
  const c = DOME.c, n = [16, 24, 40, 54][detail], at = (r, a, y) => [c[0] + r * Math.cos(a), y, c[1] + r * Math.sin(a)];
  const prof = DOME.prof.filter((_, i) => detail > 1 || i % 2 === 0);
  for (let i = 0; i + 1 < prof.length; i++) for (const k of range(n)) { const [a, b] = [(k / n) * 2 * Math.PI, ((k + 1) / n) * 2 * Math.PI], [r, y] = prof[i], [R, Y] = prof[i + 1]; face(out, 'roof', i ? [at(r, a, A(y)), at(r, b, A(y)), at(R, b, A(Y)), at(R, a, A(Y))] : [at(0, a, A(y)), at(R, a, A(Y)), at(R, b, A(Y))], UP, BLUE); }
  for (const k of range(n)) {
    const [a, b] = [(k / n) * 2 * Math.PI, ((k + 1) / n) * 2 * Math.PI], m = (a + b) / 2;
    if (m > 2.35 && m < 4.65) continue; // inside the south wing
    const p = at(21, b, 0), q = at(21, a, 0);
    eave(out, detail, [p[0], p[2]], [q[0], q[2]], [Math.cos(m), Math.sin(m)], A(38), 0.66, 3.4, 4.4);
    const w = (r, x) => at(r, x, 0), f = (r) => { const s = w(r, b), e = w(r, a), l = Math.hypot(e[0] - s[0], e[2] - s[2]); return [facade([s[0], s[2]], [(e[0] - s[0]) / l, (e[2] - s[2]) / l]), l]; }, [F, l] = f(17.6);
    const deck = m < 2.35;
    if (!detail) { flat(out, 'dark', F, 0, l, A(deck ? 34 : 31), A(38.6), 0, HOLE); if (!deck) flat(out, 'stucco', F, 0, l, A(25), A(34.8), 0.1, WALL); continue; }
    flat(out, 'dark', F, 0, l, A(34.9), A(38.5), 0, HOLE);
    if (!deck) flat(out, 'stucco', F, 0, l, A(24), A(35.8), 0.12, WALL);
    else if (detail > 1) flat(out, 'dark', F, 0, l, A(34.9), A(35.7), 0.05, RED);
    if (detail > 1) flat(out, 'gold', F, 0, 0.14, A(deck ? 34.9 : 35.8), A(38.4), 0.08, GOLD);
    if (detail > 2 && deck && k % 2 === 0) { const [x, , z] = at(19.4, m, 0); lathe(out, 'stucco', [x, z], [[A(35), 0.36, 0.36], [A(36.1), 0.17, 0.17], [A(36.2), 0, 0]], 4, rgb('c99c86')); bar(out, 'gold', [x, A(36), z], [x, A(37.6), z], 0.16, GOLD, 4); lathe(out, 'gold', [x, z], [[A(37.1), 0.08, 0.08], [A(38.05), 0.5, 0.5]], 4, GOLD); }
  }
}

/** A stretch of parapet along plan points: two faces and a cap. */
function parapet(out, pts, y, Y, color = WALL, w = 0.4) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w];
    face(out, 'stucco', [[a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]]], [-n[0], 0, -n[1]], color);
    face(out, 'stucco', [[a[0] + n[0], y, a[1] + n[1]], [b[0] + n[0], y, b[1] + n[1]], [b[0] + n[0], Y, b[1] + n[1]], [a[0] + n[0], Y, a[1] + n[1]]], [n[0], 0, n[1]], color);
    face(out, 'stucco', [[a[0], Y, a[1]], [b[0], Y, b[1]], [b[0] + n[0], Y, b[1] + n[1]], [a[0] + n[0], Y, a[1] + n[1]]], UP, color);
  }
}
/** The prow under the spire at the library's level, and the terrace garden with its round pool a storey lower. */
function terraces(out, detail) {
  const c = DOME.c, m = [4, 6, 10, 14][detail], ring = (r, a, b, n) => range(n + 1).map((k) => { const f = a + ((b - a) * k) / n; return [c[0] + r * Math.cos(f), c[1] + r * Math.sin(f)]; });
  const TIP = [-69.3, 54.8], WEST = [-89.4, 37.2], EAST = [-53.6, 41.6], arc = ring(24.2, 0.75, -0.42, m);
  const wallDown = (pts, y, Y) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]]; face(out, 'stucco', [[a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]]], [b[1] - a[1], 0, -(b[0] - a[0])], WALL); } };
  const edge = [WEST, TIP, EAST, ...arc];
  const y = A(35);
  face(out, 'paving', [WEST, TIP, EAST, c].map((p) => [p[0], y, p[1]]), UP, PAVE);
  for (let i = 0; i + 1 < arc.length + 1; i++) { const [a, b] = [edge[i + 2], edge[i + 3]]; face(out, 'paving', [[c[0], y, c[1]], [a[0], y, a[1]], [b[0], y, b[1]]], UP, PAVE); }
  wallDown([TIP, WEST], A(18), y);
  wallDown([...edge.slice(1)].reverse(), A(24), y);
  if (detail) parapet(out, edge.slice().reverse().map((p) => p), y - 0.02, A(36), WALL);
  // The garden terrace.
  const q = A(30.6), T = [TIP, [-40, 87.8], [-37.6, 84.5], [-34.5, 63], [-33.4, 49.5]], T2 = [...T, [-37, 47], [-46, 41], EAST];
  face(out, 'paving', T2.map((p) => [p[0], q, p[1]]), UP, LAWN);
  wallDown([...T].reverse(), A(17), q);
  if (!detail) return;
  parapet(out, [...T].reverse(), q - 0.02, A(31.7), WALL);
  // Paving along the cafeteria and round the pool.
  face(out, 'paving', [[-60.5, 47.6], [-57.6, 50.6], [-47.5, 51.6], [-34, 51.4], [-34, 48.4], [-45, 40.8], [-53.3, 41.8]].map((p) => [p[0], q + 0.05, p[1]]), UP, PAVE);
  const p = [-46, 59.6], N = [0, 10, 18, 28][detail], disc = (r, Y, slotName, color) => face(out, slotName, range(N).map((k) => [p[0] + r * Math.cos((k / N) * 2 * Math.PI), Y, p[1] + r * Math.sin((k / N) * 2 * Math.PI)]), UP, color);
  disc(6.9, q + 0.1, 'paving', PAVE);
  disc(5.8, q + 0.16, 'dark', WATER);
}

/** The spire: a three-sided gold tower of louvres in three lengths on a stucco foot, and its mast. */
function spire(out, detail) {
  const B = [[-73.1, 51.7], [-65.6, 51.7], [-69.3, 55.4]], top = [-69.3, 52.75], y0 = A(36), y1 = A(68), at = (y, e = 0) => { const f = Math.max(0, (y - y0) / (y1 - y0)), k = 1 - f * 0.93; return B.map(([x, z]) => { const p = [top[0] + (x - top[0]) * k, top[1] + (z - top[1]) * k], d = [x - top[0], z - top[1]], l = Math.hypot(...d); return [p[0] + (d[0] / l) * e, y, p[1] + (d[1] / l) * e]; }); };
  const c = [B[0], B[1], B[2]].reduce((s, p) => [s[0] + p[0] / 3, s[1] + p[1] / 3], [0, 0]);
  const skirt = (lo, hi, slotName, color, only) => { for (const i of range(3)) { const j = (i + 1) % 3, n = [(lo[i][0] + lo[j][0]) / 2 - c[0], 0.05, (lo[i][2] + lo[j][2]) / 2 - c[1]]; face(out, slotName, [lo[i], lo[j], hi[j], hi[i]], only ?? n, color); } };
  skirt(at(A(30), 0.25), at(A(37.9), 0.25), 'stucco', WALL);
  skirt(at(A(37.8), 0.2), at(A(37.9), 0.2), 'stucco', WALL);
  skirt(at(A(37.6)), at(y1), 'gold', detail > 1 ? DEEP : GOLD);
  face(out, 'gold', at(y1), UP, GOLD);
  bar(out, 'gold', [top[0], y1 - 0.2, top[1]], [top[0], A(72.5), top[1]], detail ? 0.34 : 0.5, RIB, detail > 1 ? 6 : 3);
  bar(out, 'gold', [top[0], A(72.4), top[1]], [top[0], A(78.4), top[1]], detail ? 0.2 : 0.34, RIB, detail > 1 ? 6 : 3);
  if (detail < 2) { if (detail) for (const [a, b] of [[38.9, 46.2], [48, 53.6], [55.2, 67.6]]) for (const e of range(3)) { const Y = a + ((b - a) * (e + 0.5)) / 3; skirt(at(A(Y), 0.32), at(A(Y + 0.7), 0.05), 'gold', GOLD); } return; }
  // Louvres: plates that stand out from the shaft, wide ones and narrow ones in turn.
  const step = detail > 2 ? 0.82 : 1.64;
  for (const [a, b] of [[38.9, 46.4], [48.1, 53.9], [55.4, 67.8]]) for (const k of range(Math.round((b - a) / step))) {
    const y = A(a + k * step), f = 1 - ((a + k * step - 36) / 32) * 0.55, e = (k % 2 && detail > 2 ? 0.34 : 0.62) * f, lo = at(y, 0), out1 = at(y + 0.28, e), out2 = at(y + 0.4, e), hi = at(y + 0.42, 0);
    skirt(lo, out1, 'gold', mix(GOLD, DEEP, 0.4), DOWN);
    skirt(out1, out2, 'gold', GOLD);
    skirt(out2, hi, 'gold', GOLD, UP);
  }
  for (const [y, Y] of [[46.8, 47.8], [54.2, 55.1]]) for (const i of range(3)) { const j = (i + 1) % 3, lo = at(A(y), 0.06), hi = at(A(Y), 0.06), m = (p, q, f) => p.map((v, x) => v + (q[x] - v) * f), n = [(lo[i][0] + lo[j][0]) / 2 - c[0], 0, (lo[i][2] + lo[j][2]) / 2 - c[1]]; face(out, 'dark', [m(lo[i], lo[j], 0.3), m(lo[i], lo[j], 0.7), m(hi[i], hi[j], 0.7), m(hi[i], hi[j], 0.3)], n, HOLE); }
}

/** Doors of the service court under the north wing, and the glass front of the cafeteria on the terrace. */
function details(out, detail) {
  const F = NORTH.W.side(1, 18);
  for (const x of [3, 10.5, 18]) flat(out, 'dark', F, x, x + 5, A(6.5), A(12.6), 0.07, HOLE);
  const R = range(6).map((k) => { const f = Math.PI - (k / 5) * (Math.PI / 2); return [-37 + 7.2 * Math.cos(f), 41.1 + 7.2 * Math.sin(f)]; });
  for (let i = 0; i + 1 < R.length; i++) {
    const [a, b] = [R[i], R[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), G = facade(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]);
    flat(out, 'dark', G, 0, l, A(30.6), A(33.6), 0, HOLE);
    if (detail > 1) for (const e of [0, 0.5]) flat(out, 'gold', G, l * e, l * e + 0.12, A(30.6), A(33.4), 0.06, GOLD);
  }
  // The end of the inner half-vault beside the terrace.
  face(out, 'stucco', [[-54, A(30), 41.1], [-37, A(30), 41.1], [-37, A(35.5), 41.1], [-49.5, A(35.5), 41.1], [-54, A(35), 41.1]], [0, 0, 1], WALL);
}

/** Two plain neighbours the map holds without a height: the county jail on the hill behind the Hall of Justice and the shed of the service yard. */
function neighbours(out, detail) {
  const block = (P, y, Y, color) => {
    P.forEach((p, i) => { const q = P[(i + 1) % P.length]; face(out, 'stucco', [[p[0], y, p[1]], [q[0], y, q[1]], [q[0], Y, q[1]], [p[0], Y, p[1]]], [(p[0] + q[0]) / 2 - P.reduce((s, v) => s + v[0], 0) / P.length, 0, (p[1] + q[1]) / 2 - P.reduce((s, v) => s + v[1], 0) / P.length], color); });
    face(out, 'paving', P.map((p) => [p[0], Y, p[1]]), UP, GREY);
  };
  block([[201, -61], [242, -61], [263, -27], [242, 10], [200, 11], [180, -25]], A(18), A(32.7), mix(WALL, GREY, 0.35));
  if (detail) block([[-1.5, 52], [6.5, 52], [6.5, 71], [-1.5, 71]], A(5), A(13), mix(WALL, GREY, 0.5));
}

function build(out, detail) {
  building(out, detail, NORTH, -37);
  building(out, detail, SOUTH);
  dome(out, detail);
  terraces(out, detail);
  spire(out, detail);
  neighbours(out, detail);
  if (detail) details(out, detail);
}
const skyline = (out) => build(out, 0);

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

