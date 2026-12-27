/**
 * Lions Gate Bridge (First Narrows Bridge), Vancouver (Monsarrat & Pratley, 1937-1938): a green suspension bridge from the
 * bluff of Stanley Park to the flat north shore. Two steel towers with crossed bracing stand 473 m apart, the south one on
 * a pier in the tide; the road climbs from both ends to the middle of the span. Cables and hangers are pale, the deck of
 * 2000-2001 rides on two shallow trusses. A viaduct of plate girders on battered bents comes down over 660 m in the north,
 * past the concrete block that holds the cables; two fluted concrete pylons with Charles Marega's lions mark the south end.
 *
 * Frame (footprint.json): origin on the road's line in the middle of the bridge, +X along it to North Vancouver, +Z towards
 * the harbour (south-east), Y = 0 the survey's sea level. Everything was read from the province's open lidar of 2025.
 * `deck(x)` is the road's height, `cable(x)` the cables'; the model's road runs from S0 to S1. `sweep` carries a section
 * along the road, `tower`, `bent` and `pair` stand under it. Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.08 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.93 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  granite: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.93 },
  rope: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
};
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  lathe,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const pick = (d, ...values) => values[d];
const minus = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mean = (points) => [0, 1, 2].map((i) => points.reduce((s, p) => s + p[i], 0) / points.length);

/** A convex polygon turned so that it faces `want`; a slightly bent one keeps a normal for each of its triangles. */
function face(out, slot, points, want, color) {
  let n = [0, 0, 0];
  for (let i = 1; i + 1 < points.length; i++) n = n.map((v, k) => v + cross(minus(points[i], points[0]), minus(points[i + 1], points[0]))[k]);
  const p = dot(n, want) < 0 ? points.toReversed() : points;
  for (let i = 1; i + 1 < p.length; i++) if (Math.hypot(...cross(minus(p[i], p[0]), minus(p[i + 1], p[0]))) > 1e-4) tri(out, slot, p[0], p[i], p[i + 1], color);
}

/** Rings of equal length joined into a convex tube whose faces look away from its axis. A function gives each side its color (-1 = the ends). */
function tube(out, slot, rings, color, { a = true, b = true } = {}) {
  const tint = typeof color === 'function' ? color : () => color;
  for (let j = 0; j + 1 < rings.length; j++) {
    const c = mean([...rings[j], ...rings[j + 1]]),
      axis = minus(mean(rings[j + 1]), mean(rings[j])),
      l = dot(axis, axis) || 1;
    rings[j].forEach((_, i) => {
      const k = (i + 1) % rings[j].length,
        q = [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]];
      const w = minus(mean(q), c),
        t = dot(w, axis) / l;
      face(out, slot, q, w.map((v, m) => v - axis[m] * t), tint(i));
    });
  }
  const along = minus(mean(rings.at(-1)), mean(rings[0]));
  if (a) face(out, slot, rings[0], along.map((v) => -v), tint(-1));
  if (b) face(out, slot, rings.at(-1), along, tint(-1));
}

/** A straight bar of square section between two points; its ends stay open unless asked for. */
function rod(out, slot, p, q, w, color, { h = w, caps = false } = {}) {
  const axis = minus(q, p),
    l = Math.hypot(...axis),
    e = axis.map((v) => v / l);
  let u = Math.abs(e[1]) > 0.95 ? [1, 0, 0] : cross(e, [0, 1, 0]);
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = cross(u, e);
  const ring = (c) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => c.map((x, i) => x + (u[i] * s * w) / 2 + (v[i] * t * h) / 2));
  tube(out, slot, [ring(p), ring(q)], color, { a: caps, b: caps });
}

const box = (out, slot, x0, x1, y0, y1, z0, z1, color, bottom = true) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });

/** Posts and rails along a line of [x, y, z] points. */
function railing(out, slot, path, h, d, { pitch = 2, rails = 2, w = 0.07, color } = {}) {
  if (d < 2) return;
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      l = Math.hypot(b[0] - a[0], b[2] - a[2]),
      n = Math.max(1, Math.round(l / (d > 2 ? pitch : pitch * 2)));
    const at = (k, up) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + up, a[2] + (b[2] - a[2]) * k];
    for (let r = 1; r <= (d > 2 ? rails : 1); r++) rod(out, slot, at(0, (h * r) / (d > 2 ? rails : 1)), at(1, (h * r) / (d > 2 ? rails : 1)), w, color);
    for (let k = 0; k <= n; k++) if (k < n || i === path.length - 2) rod(out, slot, at(k / n, 0), at(k / n, h), w, color);
  }
}

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

const GREEN = rgb('437d69'),
  DARK = rgb('335f52'),
  LIGHT = rgb('50917b');
const CABLE = rgb('cfd2cb'),
  ROPE = rgb('c0c4bc'),
  LAMP = rgb('2f5a4b'),
  GLOW = rgb('e9e4d2'),
  BLACK = rgb('2b2e2d');
const ASPHALT = rgb('83827d'),
  WALK = rgb('aaa89f'),
  YELLOW = rgb('d8b044'),
  WHITE = rgb('dedcd2');
const CONCRETE = rgb('b3ada0'),
  CONCRETE_DARK = rgb('98928a'),
  GRANITE = rgb('b0a999'),
  WET = rgb('6f6a5e');

export const S0 = -803, // on the causeway, 3 m over the end of the mapped road
  S1 = 767;
const SOUTH = -553, // the towers
  NORTH = -80.3,
  MID = (SOUTH + NORTH) / 2,
  BENT = 106.5, // where the cables bend down to the north anchorage
  PANEL = 9.854; // between the hangers
const CZ = 6.1; // cables and trusses from the road's middle

const KNOTS = [
  [S0, 52.46], [-800, 52.46], [-790, 52.02], [-780, 51.56], [-772, 51.31], [-767.5, 51.24], [-757, 51.2], [-745, 51.4], [-735, 51.72], [-720, 52.4], [-700, 53.3], [SOUTH, 59.86], [-520, 61.22], [-480, 62.8],
  [-440, 64.27], [-400, 65.6], [-370, 66.42], [-345, 66.84], [-320, 66.95], [-295, 66.85], [-265, 66.4], [-235, 65.58], [-200, 64.39], [NORTH, 59.86],
  [60, 53.63], [BENT + 12, 50.86], [400, 37.37], [S1, 19.65], [777, 19.17],
];
/** Height of the road. */
export const deck = (x) => {
  let i = 1;
  while (i < KNOTS.length - 1 && KNOTS[i][0] < x) i++;
  const [a, b] = [KNOTS[i - 1], KNOTS[i]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
};
/** Middle of the cables. */
const cable = (x) => {
  if (x >= SOUTH && x <= NORTH) return 72.3 + 47.7 * ((x - MID) / (NORTH - MID)) ** 2;
  const d = x < SOUTH ? SOUTH - x : x - NORTH;
  if (d <= 187.5) return 120 - 0.5115 * d + 0.00091 * d * d;
  return x < SOUTH ? 56.09 + (x + 740.5) * 0.36 : 56.09 - (x - 107.2) * 0.436;
};
/** Stations of the road between a and b: every knot near, only the bends that show from far away. */
const KEEP = [-767.5, -720, SOUTH, -400, -320, -235, NORTH, 60, 400];
export const stations = (a, b, d) => [a, ...KNOTS.map((k) => k[0]).filter((x) => x > a + 0.5 && x < b - 0.5 && (d > 1 || KEEP.includes(x) || (d && x === -480))), b];

/** A section [[height over the road, z]…] carried along the road; a function gives the section (or the side's color) by station. */
function sweep(out, slot, xs, section, color, ends = false) {
  const at = typeof section === 'function' ? section : () => section;
  tube(out, slot, xs.map((x) => at(x).map(([y, z]) => [x, deck(x) + y, z])), color, { a: ends, b: ends });
}
const rect = (y0, y1, z0, z1) => [[y0, z0], [y1, z0], [y1, z1], [y0, z1]];
/** Straight piece between knots, clamped outside them. */
const lerp = (knots, x) => {
  if (x <= knots[0][0]) return knots[0][1];
  for (let i = 1; i < knots.length; i++) if (x <= knots[i][0]) return knots[i - 1][1] + ((knots[i][1] - knots[i - 1][1]) * (x - knots[i - 1][0])) / (knots[i][0] - knots[i - 1][0]);
  return knots.at(-1)[1];
};

// The walks lie outside the cables; they go round the towers' legs, and round the anchor blocks at the south end.
const SPLIT = BENT + 12;
const WALKS = [
  [[-758, 10.6, 13], [-753, 9.4, 11.7], [-738, 6.35, 8.45], [SOUTH - 7.2, 6.35, 8.45]],
  [[SOUTH - 7.2, 6.35, 8.45], [SOUTH - 5.2, 6.35, 12.35], [SOUTH + 5.2, 6.35, 12.35], [SOUTH + 7.2, 6.35, 8.45]],
  [[SOUTH + 7.2, 6.35, 8.45], [NORTH - 7.2, 6.35, 8.45]],
  [[NORTH - 7.2, 6.35, 8.45], [NORTH - 5.2, 6.35, 12.35], [NORTH + 5.2, 6.35, 12.35], [NORTH + 7.2, 6.35, 8.45]],
  [[NORTH + 7.2, 6.35, 8.45], [SPLIT, 6.35, 8.45], [SPLIT + 3, 6.35, 7.65], [S1, 6.35, 7.65]],
];
const walk = (part, x, k) => lerp(part.map((p) => [p[0], p[k]]), x);

function road(out, d) {
  const xs = stations(S0, S1, d);
  if (d === 0) {
    sweep(out, 'road', xs, rect(-2.9, 0, -7.4, 7.4), (i) => (i === 1 ? ASPHALT : DARK), true);
    return;
  }
  sweep(out, 'road', stations(S0, -767.5, d), rect(-0.9, 0, -6.35, 6.35), ASPHALT, true);
  sweep(out, 'road', stations(-767.5, S1, d), rect(-0.42, 0, -6.35, 6.35), (i) => (i === 1 ? ASPHALT : DARK), true);
  for (const s of [-1, 1]) {
    for (const part of d === 1 ? [[[-740, 6.35, 8.45], [S1, 6.35, 8]]] : WALKS) {
      const ks = [...new Set([...part.map((p) => p[0]), ...stations(part[0][0], part.at(-1)[0], d)])].sort((a, b) => a - b);
      const sec = (x) => rect(-0.36, 0.02, s * walk(part, x, 1), s * walk(part, x, 2));
      sweep(out, 'road', ks, sec, (i) => (i === 1 ? WALK : DARK), true);
      if (d < 2) continue;
      // The outer railing: a dark band from afar, posts and rails near.
      const edge = (x) => s * (walk(part, x, 2) - 0.1);
      const bar = (y0, y1, w, color) => sweep(out, 'steel', ks, (x) => rect(y0, y1, edge(x) - w, edge(x) + w), color);
      if (d === 2) bar(0.25, 1.38, 0.06, DARK);
      else {
        bar(1.26, 1.4, 0.07, GREEN);
        for (const y of [0.24, 0.58, 0.92]) bar(y, y + 0.09, 0.035, GREEN);
        for (let i = 0; i + 1 < ks.length; i++) {
          const n = Math.max(1, Math.round((ks[i + 1] - ks[i]) / 3.2));
          for (let k = 0; k < n; k++) {
            const x = ks[i] + ((ks[i + 1] - ks[i]) * k) / n;
            rod(out, 'steel', [x, deck(x) - 0.1, edge(x)], [x, deck(x) + 1.3, edge(x)], 0.12, GREEN);
          }
        }
      }
    }
    // The barrier between road and walk, and the girder's edge.
    if (d > 1) sweep(out, 'steel', stations(-752, S1, d), rect(-0.05, 0.68, s * 5.86, s * 6.16), (i) => (i === 1 ? GREEN : DARK));
  }
  // The causeway through Stanley Park up to the lions: kerbs with a pavement behind them, narrow between the pylons.
  for (const s of [-1, 1])
    for (const [a, b, w] of d > 1 ? [[S0, -776.6, 8.4], [-776.6, -759.3, 6.92]] : [[S0, -776.6, 8.4]])
      sweep(out, 'road', stations(a, b, d), rect(-0.9, 0.13, s * 6.3, s * w), (i) => (i === 1 ? WALK : CONCRETE), true);
  if (d < 2) return;
  const flat = (x0, x1, z0, z1, color) => face(out, 'road', [[x0, deck(x0) + 0.05, z0], [x1, deck(x1) + 0.05, z0], [x1, deck(x1) + 0.05, z1], [x0, deck(x0) + 0.05, z1]], [0, 1, 0], color);
  // Three lanes whose middle one changes its direction: double broken yellow lines on both sides of it.
  const step = d > 2 ? 12 : 30;
  for (let x = S0 + 3; x < S1 - 5; x += step)
    for (const z of [-1.85, 1.85]) for (const o of d > 2 ? [-0.13, 0.13] : [0]) flat(x, x + (d > 2 ? 3.4 : 11), z + o - 0.07, z + o + 0.07 + (d > 2 ? 0 : 0.1), YELLOW);
  if (d > 2) for (let i = 0; i + 1 < xs.length; i++) for (const z of [-5.55, 5.45]) flat(xs[i], xs[i + 1], z, z + 0.12, WHITE);
}

/** The suspended deck's two trusses with their floor beams, and the viaduct's girders. */
function girders(out, d) {
  if (d === 0) return;
  const a = -741,
    mid = SPLIT + 1;
  const n = Math.round((mid - a) / PANEL) * (d > 2 ? 2 : 1),
    p = (mid - a) / n;
  const xs = stations(a, mid, d);
  for (const s of [-1, 1]) {
    if (d === 1) {
      sweep(out, 'steel', xs, rect(-3.2, -0.4, s * (CZ - 0.25), s * (CZ + 0.25)), DARK);
      continue;
    }
    sweep(out, 'steel', xs, rect(-0.95, -0.36, s * (CZ - 0.22), s * (CZ + 0.22)), GREEN);
    sweep(out, 'steel', xs, rect(-3.25, -2.8, s * (CZ - 0.22), s * (CZ + 0.22)), GREEN);
    for (let i = 0; i < n; i++) {
      const [x, q] = [a + i * p, a + (i + 1) * p],
        z = s * CZ,
        up = i % 2 === 0;
      rod(out, 'steel', [x, deck(x) - (up ? 3 : 0.8), z], [q, deck(q) - (up ? 0.8 : 3), z], 0.26, GREEN, { h: 0.34 });
      if (d > 2) rod(out, 'steel', [x, deck(x) - 2.9, z], [x, deck(x) - 0.8, z], 0.22, DARK);
    }
  }
  const beams = (x0, x1, step, w, y0, color) => {
    const k = Math.round((x1 - x0) / step);
    for (let i = 0; i <= k; i++) {
      const x = x0 + ((x1 - x0) * i) / k;
      box(out, 'steel', x - 0.18, x + 0.18, deck(x) + y0, deck(x) - 0.45, -w, w, color);
    }
  };
  if (d > 1) {
    beams(a, mid, d > 2 ? p : p * 3, 8.1, -1.35, DARK);
    if (d > 2)
      for (let i = 0; i < n; i++) {
        const [x, q] = [a + i * p, a + (i + 1) * p],
          s = i % 2 ? 1 : -1;
        rod(out, 'steel', [x, deck(x) - 3, s * 5.9], [q, deck(q) - 3, -s * 5.9], 0.3, DARK, { h: 0.2 });
      }
  }
  // Plate girders on the viaduct, with the brackets that carry the walks.
  const vs = stations(mid, S1, d);
  for (const s of [-1, 1]) sweep(out, 'steel', vs, rect(-2.7, -0.4, s * 3.95, s * 4.4), (i) => (i === 3 ? DARK : GREEN), d > 1);
  if (d > 1) beams(mid + 3, S1 - 4, d > 2 ? 6.2 : 18.6, 7.4, -0.95, GREEN);
}

function cables(out, d) {
  const w = pick(d, 1.1, 0.8, 0.56, 0.44);
  const run = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  const xs = [-753.5, -740.5, ...run(-740.5, SOUTH, pick(d, 3, 6, 10, 19)).slice(1), ...run(SOUTH, NORTH, pick(d, 8, 16, 28, 48)).slice(1), ...run(NORTH, 107.2, pick(d, 3, 6, 10, 19)).slice(1), 211.8];
  const sides = d > 2 ? 6 : 3;
  for (const s of [-1, 1]) {
    const ring = (x, k) => Array.from({ length: sides }, (_, i) => { const t = ((i + 0.5) / sides) * 2 * Math.PI; return [x, cable(x) + (w / 2) * Math.cos(t) * k, s * CZ + (w / 2) * Math.sin(t)]; });
    tube(out, 'rope', xs.map((x, i) => { const [p, q] = [xs[Math.max(0, i - 1)], xs[Math.min(xs.length - 1, i + 1)]]; return ring(x, Math.hypot(1, (cable(q) - cable(p)) / (q - p))); }), CABLE);
    if (d === 0) continue;
    const at = [];
    for (let k = 1; k < 19; k++) at.push(SOUTH - k * PANEL, NORTH + k * PANEL);
    for (let k = -23; k <= 23; k++) at.push(MID + k * PANEL);
    for (const [i, x] of at.entries()) {
      if (d === 1 && i % 2) continue;
      const [y0, y1] = [deck(x) - 0.4, cable(x)];
      if (y1 - y0 < 1.5) continue;
      for (const o of d > 2 ? [-0.3, 0.3] : [0]) {
        const r = pick(d, 0, 0.14, 0.09, 0.055);
        tube(out, 'rope', [y0, y1].map((y) => [0, 1, 2].map((j) => [x + o + r * Math.cos(j * 2.0944), y, s * CZ + r * Math.sin(j * 2.0944)])), ROPE, { a: false, b: false });
      }
      if (d > 2) {
        box(out, 'steel', x - 0.42, x + 0.42, y1 - 0.34, y1 + 0.3, s * CZ - 0.3, s * CZ + 0.3, DARK); // cable band
        box(out, 'rope', x - 0.2, x + 0.2, y1 + 0.3, y1 + 0.78, s * CZ - 0.2, s * CZ + 0.2, GLOW, false); // its lamp
      }
    }
    // Ropes that tie cable and deck together in the middle of each span.
    if (d > 1) for (const [x, half] of [[MID, 6.6], [-730, 6.6], [97, 6]]) for (const o of [-half, half]) rod(out, 'rope', [x + Math.sign(o) * 0.5, cable(x) - 0.2, s * CZ], [x + o, deck(x + o) - 0.3, s * CZ], 0.2, ROPE);
  }
}

// Legs of the towers by height: outer and inner face from the axis, half their depth along the bridge.
const OUTER = [[7.4, 12.1], [10.8, 11.35], [20, 10.85], [61, 9.1], [115.4, 7.1]],
  INNER = [[7.4, 8.8], [10.8, 9], [20, 8.55], [61, 6.85], [115.4, 5.1]],
  DEPTH = [[7.4, 3.2], [10.8, 2.65], [20, 2.5], [40, 2.35], [64, 1.95], [115.4, 1.15]];
/** An arched cross-beam between the legs, `top` and `low` heights by u (-1…1): a plate from afar, chords and posts near. */
function beamBetween(out, X, half, top, low, n, t, d) {
  const us = Array.from({ length: n + 1 }, (_, i) => (2 * i) / n - 1);
  const bar = (y0, y1) => tube(out, 'steel', us.map((u) => [[X - t, y0(u), u * half], [X + t, y0(u), u * half], [X + t, y1(u), u * half], [X - t, y1(u), u * half]]), GREEN, { a: false, b: false });
  if (d < 2) return bar(low, top);
  const c = 0.55;
  bar((u) => top(u) - c, top);
  bar(low, (u) => low(u) + c);
  for (const [i, u] of us.entries()) if (i && i < n) box(out, 'steel', X - t + 0.05, X + t - 0.05, low(u) + c - 0.1, top(u) - c + 0.1, u * half - 0.32, u * half + 0.32, GREEN, false);
}

function tower(out, X, d) {
  const ys = pick(d, [7.4, 61, 115.4], [7.4, 10.8, 61, 115.4], [7.4, 10.8, 20, 61, 115.4], [7.4, 8.8, 10.8, 20, 40, 61, 64, 115.4]);
  for (const s of [-1, 1]) {
    const leg = (k, inset, color) => tube(out, 'steel', ys.map((y) => { const [o, i, h] = [lerp(OUTER, y) - inset, lerp(INNER, y) + inset, lerp(DEPTH, y) * k]; return [[X - h, y, s * i], [X + h, y, s * i], [X + h, y, s * o], [X - h, y, s * o]]; }), color, { a: false });
    leg(1, d > 1 ? 0.45 : 0, GREEN);
    if (d > 1) leg(0.45, 0, LIGHT); // the middle cell stands proud of the outer ones
    // Head of the leg: platform, saddle housing.
    const z = s * CZ;
    if (d) box(out, 'steel', X - 1.25, X + 1.25, 115.3, 118.7, z - 0.95, z + 0.95, GREEN);
    if (d) box(out, 'steel', X - 2.3, X + 2.3, 118.7, 119.5, z - 0.7, z + 0.7, DARK);
    if (d) box(out, 'steel', X - 1.3, X + 1.3, 119.5, 120.7, z - 0.6, z + 0.6, GREEN, false);
    if (d > 1) {
      box(out, 'steel', X - 2.2, X + 2.2, 115.2, 115.4, z - 2, z + 2, DARK);
      railing(out, 'steel', [[X - 2.1, 115.4, z - 1.9], [X - 2.1, 115.4, z + 1.9], [X + 2.1, 115.4, z + 1.9], [X + 2.1, 115.4, z - 1.9], [X - 2.1, 115.4, z - 1.9]], 1.1, d, { pitch: 1.4, w: 0.08, color: GREEN });
      if (d > 2) for (const o of [-0.7, 0.7]) rod(out, 'steel', [X + o, 120.7, z], [X + o * 1.6, 121.7, z], 0.14, GREEN, { caps: true });
    }
    // Stepped granite and concrete pedestal.
    const block = (hx, hz, c, y0, y1, color) => tube(out, 'granite', [y0, y1].map((y) => [[-hx, -hz + c], [-hx + c, -hz], [hx - c, -hz], [hx, -hz + c], [hx, hz - c], [hx - c, hz], [-hx + c, hz], [-hx, hz - c]].map(([x, w]) => [X + x, y, s * 10.65 + w])), color, { a: false });
    if (d === 0) box(out, 'granite', X - 6.7, X + 6.7, -2, 7.4, s * 10.65 - 5.1, s * 10.65 + 5.1, GRANITE, false);
    else {
      block(6.7, 5.15, 2.4, -2, 6, GRANITE);
      block(6.15, 4.6, 2.2, 5.9, 7.42, CONCRETE);
    }
    // The walk's brackets where it goes round the leg.
    if (d > 1) for (const o of [-5, 0, 5]) box(out, 'steel', X + o - 0.25, X + o + 0.25, deck(X + o) - (o ? 1.9 : 1.4), deck(X + o) - 0.35, Math.min(s * 5.9, s * 12.2), Math.max(s * 5.9, s * 12.2), DARK);
  }
  // Crossed bracing: two panels over the road, two under it.
  const w = pick(d, 1.5, 1.2, 1, 0.95);
  for (const [y0, y1] of d ? [[95.9, 113], [77.6, 95.1], [36.2, 55.8], [13.4, 34.6]] : [[77.6, 113], [13.4, 55.8]])
    for (const s of [-1, 1]) rod(out, 'steel', [X, y0, s * (lerp(INNER, y0) + 0.4)], [X, y1, -s * (lerp(INNER, y1) + 0.4)], s > 0 ? 1.4 : 1.2, s > 0 ? GREEN : DARK, { h: w });
  if (d > 2) for (const y of [104.4, 86.3, 24.1]) box(out, 'steel', X - 0.75, X + 0.75, y - 1.2, y + 1.2, -1, 1, GREEN);
  const arch = (u) => 1 - u * u;
  beamBetween(out, X, 5.5, (u) => 117.6 - 0.25 * arch(u), (u) => (d ? 112.7 : 114) + 2.8 * arch(u), d ? 8 : 1, 0.9, d);
  beamBetween(out, X, 6.7, (u) => 76 - 0.5 * arch(u), (u) => (d ? 70.7 : 72.3) + 2.9 * arch(u), d ? 8 : 1, 0.95, d);
  beamBetween(out, X, 9, () => 11.9, () => 9.9, d > 1 ? 7 : 1, 0.9, d);
  if (d) lathe(out, 'steel', [X, 0], [[117.3, 1, 1], [119, 0.55, 0.55], [120.3, 0.5, 0.5], [121.6, 0.1, 0.1]], 4, LIGHT);
}

/** The pier in the tide under the south tower, round at both ends. */
function pier(out, d) {
  const plan = (r, y) => {
    const n = d > 1 ? 6 : 2;
    return [1, -1].flatMap((s) => Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * Math.PI; return [SOUTH + s * r * Math.cos(t), y, s * (11.4 + r * Math.sin(t))]; }));
  };
  if (d === 0) return box(out, 'granite', SOUTH - 10, SOUTH + 10, -12, 3.5, -21, 21, GRANITE, false);
  tube(out, 'granite', [plan(10.35, -12), plan(10.35, 0.6)], WET, { a: false, b: false });
  tube(out, 'granite', [plan(10.2, 0.4), plan(10.2, 2.9)], GRANITE, { a: false });
  tube(out, 'granite', [plan(10.4, 2.8), plan(10.4, 3.5)], CONCRETE, { a: false });
  if (d > 2)
    for (const [x, z] of [[-7.4, -15], [7.4, -15], [-7.4, 15], [7.4, 15]]) {
      rod(out, 'steel', [SOUTH + x, 3.4, z], [SOUTH + x, 9.4, z], 0.22, LAMP);
      box(out, 'steel', SOUTH + x - 0.5, SOUTH + x + 0.5, 9.3, 9.7, z - 0.3, z + 0.3, LAMP);
    }
}

// Level of the ground in the World along the viaduct, over Y = 0: the footings show a metre over it.
const GROUND = [[100, 3.6], [144, 3.6], [181, 4.4], [240, 5.8], [266, 6.6], [300, 5.8], [332, 4.8], [415, 5.2], [458, 4.8], [512, 5.9], [563, 6.5], [601, 6.9], [651, 7.6], [701, 7.7], [726, 8.4], [751, 11.4]];
const TOPS = 2.7;
const HALF = (top, y, k) => (k ? 6.45 : 4.15) + (top - y) * 0.05;
/** One bent of the viaduct: two battered legs, struts, and a V in each panel. `k` marks the tall one under the cables. */
function bent(out, x, d, { k = 0, foot = lerp(GROUND, x) + 0.9 } = {}) {
  const top = deck(x) - (k ? 3.2 : TOPS),
    h = top - foot,
    half = (y) => HALF(top, y, k),
    wx = k ? 0.95 : 0.72,
    wz = k ? 0.6 : 0.48;
  if (h < 2) return;
  for (const s of [-1, 1]) {
    const ring = (y, a, b) => [[x - a, y, s * half(y) - b], [x + a, y, s * half(y) - b], [x + a, y, s * half(y) + b], [x - a, y, s * half(y) + b]];
    if (d === 0) { rod(out, 'steel', [x, foot - 2, s * half(foot)], [x, top + 0.3, s * half(top)], 1.3, GREEN); continue; }
    const flare = d > 1 && h > 6;
    tube(out, 'steel', [ring(flare ? foot : foot - 1, wx * (flare ? 1.55 : 1), wz * (flare ? 1.4 : 1)), ...(flare ? [ring(foot + 2.4, wx, wz)] : []), ring(top, wx * 0.92, wz)], GREEN, { a: false, b: false });
    if (d > 1) box(out, 'concrete', x - wx - 1, x + wx + 1, foot - 5, foot, s * half(foot) - 1.5, s * half(foot) + 1.5, CONCRETE, false);
  }
  if (d === 0) return;
  box(out, 'steel', x - wx, x + wx, top - 0.9, top + 0.05, -half(top) - wz, half(top) + wz, GREEN);
  if (d === 1) { if (h > 9) box(out, 'steel', x - 0.4, x + 0.4, foot + h * 0.45, foot + h * 0.45 + 0.8, -half(foot + h * 0.45), half(foot + h * 0.45), DARK); return; }
  const n = Math.max(1, Math.round(h / (k ? 11 : 9))),
    ys = Array.from({ length: n + 1 }, (_, i) => foot + 0.7 + ((h - 1.4) * i) / n);
  for (let i = 0; i <= n; i++) {
    if (i < n) rod(out, 'steel', [x, ys[i], -half(ys[i])], [x, ys[i], half(ys[i])], 0.5, DARK, { h: 0.5 });
    if (i) for (const s of [-1, 1]) rod(out, 'steel', [x, ys[i] - 0.1, s * (half(ys[i]) - 0.2)], [x, ys[i - 1] + 0.1, s * 0.2], 0.4, DARK, { h: 0.42 });
  }
}
/** Two bents braced together along the bridge. */
function pair(out, a, b, d, opts = {}) {
  bent(out, a, d, opts);
  if (d < 1) return;
  bent(out, b, d, opts);
  const foot = opts.foot ?? lerp(GROUND, (a + b) / 2) + 0.9,
    top = Math.min(deck(a), deck(b)) - TOPS - 1.2,
    n = Math.max(1, Math.round((top - foot) / (b - a))),
    ys = Array.from({ length: n + 1 }, (_, i) => foot + 0.8 + ((top - foot - 0.8) * i) / n);
  const z = (x, y) => HALF(deck(x) - TOPS, y, 0);
  for (const s of [-1, 1])
    for (let i = 0; i <= n; i++) {
      if (i || d > 1) rod(out, 'steel', [a, ys[i], s * z(a, ys[i])], [b, ys[i], s * z(b, ys[i])], 0.4, DARK, { h: 0.55 });
      if (i && d > 1) for (const [p, q] of [[a, b], [b, a]]) rod(out, 'steel', [p, ys[i - 1], s * z(p, ys[i - 1])], [q, ys[i], s * z(q, ys[i])], 0.36, GREEN, { h: 0.45 });
    }
}

function viaduct(out, d) {
  bent(out, BENT, d, { k: 1 });
  if (d) for (const s of [-1, 1]) box(out, 'steel', BENT - 0.55, BENT + 0.55, deck(BENT) - 3.2, 56.3, s * CZ - 0.42, s * CZ + 0.42, GREEN);
  for (const x of [144.3, 181.8, 265.5, 298.5, 382.5, 415.5, 487.5, 512.5, 537.5, 562.5, 625.5, 651, 676, 701, 726]) if (d || (x < 640 && x !== 415.5)) bent(out, x, d);
  for (const [a, b] of [[332, 350], [445, 458.5], [587.5, 601]]) pair(out, a, b, d);
  // North anchorage: the concrete block the cables run into, with two bents on its top.
  const [x0, x1, y] = [211.3, 235.9, 11.4];
  if (d < 2) box(out, 'concrete', x0, x1, -1.5, 12.6, -11, 11, CONCRETE, false);
  else {
    box(out, 'concrete', x0, x1, -1.5, y, -11, 11, CONCRETE, false);
    for (const s of [-1, 1]) box(out, 'concrete', x0 - 0.12, x1 + 0.12, y - 0.3, 12.9, s * 10.72 - 0.4, s * 10.72 + 0.4, CONCRETE);
    for (const [a, b] of [[x0 - 0.12, x0 + 0.6], [x1 - 0.6, x1 + 0.12]]) box(out, 'concrete', a, b, y - 0.3, 12.9, -10.32, 10.32, CONCRETE);
    for (const s of [-1, 1]) {
      box(out, 'concrete', x0 - 1.1, x0 + 1, 7.6, 12.4, s * CZ - 1.5, s * CZ + 1.5, CONCRETE_DARK); // where the cable goes in
      for (const x of [215.4, 232.1]) box(out, 'concrete', x - 2, x + 2, y - 0.2, 13.6, s * 5.85 - 1.5, s * 5.85 + 1.5, CONCRETE);
    }
    for (let i = 1; i < (d > 2 ? 5 : 0); i++) for (const s of [-1, 1]) box(out, 'concrete', x0 + i * 4.92 - 0.16, x0 + i * 4.92 + 0.16, -1.5, y - 0.3, s * 11.04 - 0.08, s * 11.04 + 0.08, CONCRETE_DARK, false);
  }
  pair(out, 215.4, 232.1, d, { foot: 13.4 });
  // The end of the viaduct against the embankment.
  box(out, 'concrete', 752, S1 - 0.02, 2, deck(S1) - 0.43, -7.3, 7.3, CONCRETE, false);
  if (d > 1) for (const s of [-1, 1]) box(out, 'concrete', 752.2, S1 - 0.02, 6, deck(S1) + 0.02, s * 7.75 - 0.3, s * 7.75 + 0.3, CONCRETE, false);
}

/** One of Marega's concrete lions: lying on its forelegs, head up, looking at whoever drives in from the park. */
function lion(out, x, y, z, d) {
  const c = CONCRETE,
    n = d > 2 ? 8 : 5;
  ball(out, 'concrete', [x + 0.95, y + 0.62, z], [1.15, 0.62, 0.62], n, 5, c); // hindquarters
  ball(out, 'concrete', [x - 0.25, y + 0.85, z], [0.85, 0.85, 0.6], n, 5, c); // chest
  ball(out, 'concrete', [x - 0.55, y + 1.62, z], [0.52, 0.66, 0.62], n, 5, CONCRETE_DARK); // mane
  ball(out, 'concrete', [x - 0.98, y + 1.6, z], [0.34, 0.36, 0.3], n, 4, c); // muzzle
  for (const s of [-1, 1]) box(out, 'concrete', x - 1.7, x - 0.2, y, y + 0.36, z + s * 0.4 - 0.18, z + s * 0.4 + 0.18, c, false);
}

/** The south end: abutment, the blocks over the anchorages, the pylons and their lions. */
function entrance(out, d) {
  box(out, 'concrete', -757, -741.5, 36, 50.9, -9, 9, CONCRETE_DARK, false);
  for (const s of [-1, 1]) {
    const z = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    const part = (x0, x1, y0, y1, a, b, color = CONCRETE, bottom = false) => box(out, 'concrete', x0, x1, y0, y1, ...z(a, b), color, bottom);
    part(-772.4, -767.9, 47, 58.5, 7.25, 10.35);
    if (d === 0) continue;
    part(-771.7, -768.6, 58.4, 59.6, 7.75, 9.85);
    if (d < 2) continue;
    // Stepped shoulders and flutes.
    part(-773.1, -767.2, 47, 52.3, 7, 10.6);
    part(-772.75, -767.55, 47, 55.8, 7.6, 10);
    part(-771.4, -768.9, 47, 57.6, 6.95, 10.65);
    if (d > 2) {
      for (let i = 0; i < 4; i++) part(-771.05 + i * 0.6, -770.8 + i * 0.6, 52.6, 57.2, 6.87, 10.73, CONCRETE_DARK);
      for (let i = 0; i < 4; i++) part(-772.83, -767.47, 52.6, 55.5, 7.85 + i * 0.52, 8.07 + i * 0.52, CONCRETE_DARK);
    }
    const [a, b] = z(8.8, 8.8);
    lathe(out, 'steel', [-770.15, (a + b) / 2], [[59.5, 0.55, 0.55], [59.9, 0.95, 0.95], [60.8, 0.95, 0.95], [61.2, 0.35, 0.35]], d > 2 ? 10 : 6, LAMP);
    part(-776.3, -772.2, 47, 53.2, 7.6, 10);
    part(-776.5, -772.1, 53, 53.35, 7.4, 10.2);
    lion(out, -774.1, 53.35, s * 8.8, d);
    // Low walls to the blocks where the cables go down.
    part(-767.9, -758.9, 47, 54.1, 8.75, 9.35);
    part(-759, -756.4, 47, 54.5, 6.45, 9.35);
    part(-759.2, -756.2, 54.3, 54.7, 6.25, 9.5);
    part(-756.4, -752.6, 47, 52.7, 6.4, 9.2);
  }
}

/** Lamp standards in turn on both sides, and the signals over the three lanes. */
function furniture(out, d) {
  if (d < 2) return;
  for (let k = 0, x = -735; x < S1 - 6; k++, x += 34.3) {
    if (Math.abs(x - SOUTH) < 8 || Math.abs(x - NORTH) < 8) continue;
    const s = k % 2 ? 1 : -1,
      y = deck(x),
      z = s * 6.55;
    rod(out, 'steel', [x, y - 0.1, z], [x, y + 7.6, z], 0.2, LAMP);
    rod(out, 'steel', [x, y + 7.5, z], [x, y + 8.4, z - s * 1.2], 0.14, LAMP);
    if (d > 2) rod(out, 'steel', [x, y + 8.4, z - s * 1.1], [x, y + 8.4, z - s * 2.4], 0.14, LAMP, { caps: true });
    if (d > 2) lathe(out, 'steel', [x, z - s * 2.3], [[y + 7.75, 0.42, 0.42], [y + 8.05, 0.3, 0.3], [y + 8.4, 0.1, 0.1]], 6, LAMP);
  }
  for (const x of [-713, -540.4, -373, -201, 5.5, 177, 378, 579, 747]) {
    const y = deck(x) + 6.1;
    for (const s of [-1, 1]) rod(out, 'steel', [x, deck(x) - 0.1, s * 6.75], [x, y + 0.4, s * 6.75], 0.24, LAMP);
    rod(out, 'steel', [x, y + 0.3, -6.8], [x, y + 0.3, 6.8], 0.26, LAMP, { caps: true });
    for (const [i, z] of [-3.7, 0, 3.7].entries()) {
      box(out, 'steel', x - 0.22, x + 0.22, y - 0.45, y + 0.45, z - 0.75, z + 0.75, BLACK);
      if (d > 2) for (const s of [-1, 1]) box(out, 'rope', x + s * 0.24 - 0.05, x + s * 0.24 + 0.05, y - 0.26, y + 0.26, z - 0.26, z + 0.26, i === (s > 0 ? 2 : 0) || i === 1 && s > 0 ? rgb('c23a2e') : rgb('4fae62'));
    }
  }
}

function build(out, d) {
  road(out, d);
  girders(out, d);
  cables(out, d);
  for (const X of [SOUTH, NORTH]) tower(out, X, d);
  pier(out, d);
  viaduct(out, d);
  entrance(out, d);
  furniture(out, d);
}
const skyline = (out) => build(out, 0);
const OVER = undefined;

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

