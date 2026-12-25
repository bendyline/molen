/**
 * Pura Luhur Uluwatu, Bali: the temple on the tip of a limestone headland some 60 m over the Indian Ocean.
 * The recipe builds the headland itself, since the World's ground slopes evenly to the sea where the real
 * rock stands almost upright: cream and brown beds hung with green. On top, from west to east, the innermost
 * court with the meru of three black roofs, the winged gate of dark coral stone with its two elephant-headed
 * guardians, the long paved court between low walls, and the tiled pavilions beside it.
 *
 * Frame (footprint.json): heading 0, +X east, +Z south, origin under the gate, Y = 0 the sea; the paved court lies at 62.
 * The top of the rock follows the mapped cliff line; the gate's and the meru's sizes come from photographs.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { blob, limb } from './figure.mjs';
import { around, box, frame, lathe, patch, pick, quad, rgb, side, tri } from './wa.mjs';

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.97 },
  thatch: { slot: 'roof', graph: 'thatch', roughness: 0.98 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  leaf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
};

// The beds of the limestone from dark to pale, close together: seen from the sea the face is one warm gray.
const BEDS = [rgb('817669'), rgb('948874'), rgb('a4967f'), rgb('b8aa91')],
  TAN = rgb('9c8c74'),
  GRAY = rgb('8d867a'),
  GREENS = [rgb('566a32'), rgb('4b5f2d'), rgb('61733a'), rgb('546637'), rgb('6b7140')],
  HANG = rgb('66703f'), // creepers and scrub over the rock
  EARTH = rgb('857a5e'),
  GRASS = rgb('747b4c'),
  CORAL = rgb('9a9282'),
  CORAL2 = rgb('867f70'),
  DARK = rgb('5d5950'),
  ARCH = rgb('b0a897'),
  WALL = rgb('cfc4a8'),
  COPE = rgb('ddd3b8'),
  PAVE = rgb('c9bfa6'),
  GUARD = rgb('a69e8d'),
  IJUK = rgb('4d4640'),
  IJUK2 = rgb('423c37'),
  EDGE = rgb('332e2a'),
  WOOD = rgb('4d3828'),
  BLACK = rgb('2d2825'),
  RED = rgb('9c3a34'),
  GOLD = rgb('d8a02c'),
  WHITE = rgb('ece8dd'),
  CLAY = rgb('a9553a'),
  TILE = rgb('c0633a'),
  TILE2 = rgb('8f4b39'),
  PLASTER = rgb('d8d0bd');

const G = frame(0, 0, 0);
const chance = (i, k = 0, s = 0) => ((Math.imul(i + 11, 73856093) ^ Math.imul(k + 5, 19349663) ^ Math.imul(s + 3, 83492791)) >>> 7) % 1000 / 1000;
/** Smooth uneven numbers over a plane, 0 to 1. */
function noise(u, v, s) {
  const i = Math.floor(u), k = Math.floor(v), e = (t) => t * t * (3 - 2 * t), a = e(u - i), b = e(v - k),
    q = (m, n) => chance(i + m, k + n, s);
  return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b;
}

// ---------------------------------------------------------------------------------- the headland

/** The cliff's edge from the tip eastward, [x, z] above and at the foot: the south side and the north side. */
const SOUTH = [[[-25.6, -0.6], [-41, 2]], [[-22.5, 3.3], [-33, 13]], [[-18.4, 4.6], [-22, 16.5]], [[-12.5, 5.6], [-13, 18]], [[-6.3, 6.2], [-4, 19]], [[9.3, 9.8], [8, 22]], [[22, 11.5], [19, 25]], [[38.2, 19.5], [34, 31]], [[48, 23], [46, 35]], [[64, 26.7], [64, 38]]],
  NORTH = [[[-25.6, -2.6], [-41, -4]], [[-24.4, -4.7], [-38, -10]], [[-21.6, -5.9], [-28, -17]], [[-10.1, -6], [-11, -18]], [[12, -5.8], [7, -20]], [[23.5, -16.2], [18, -27]], [[38.5, -21.2], [33, -32]], [[48.3, -26.2], [43, -38]], [[55, -30.6], [53, -44]], [[58.3, -30], [58.3, -43]], [[58.5, -15.7], [58.5, -15.7]], [[64, -15.7], [64, -15.7]]];
/** The point of an edge at x: above and below. */
function edgeAt(line, x) {
  let i = 0;
  while (i < line.length - 2 && x > line[i + 1][0][0]) i++;
  const [a, b] = [line[i], line[i + 1]], t = Math.max(0, Math.min(1, (x - a[0][0]) / (b[0][0] - a[0][0])));
  return [0, 1].map((k) => [a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t]);
}
const zS = (x) => edgeAt(SOUTH, x)[0][1],
  zN = (x) => edgeAt(NORTH, x)[0][1];
const FOOT = 64,
  EAST = 64;

function cliff(out, detail) {
  const m = pick(detail, 9, 20, 40, 74),
    W = -25.6,
    // Closer together towards the tip, which stands free on three sides.
    // and always one at each side of the notch in the north-east, where a mapped building stands.
    xs = Array.from({ length: m + 1 }, (_, i) => (i === m ? EAST : i === m - 1 ? 58.5 : i === m - 2 ? 58.3 : W + (58.3 - W) * Math.pow(i / (m - 2), 1.25))),
    ring = [...xs.map((x) => edgeAt(SOUTH, x)), ...xs.slice().reverse().map((x) => edgeAt(NORTH, x))],
    n = ring.length,
    away = ring.map((_, i) => {
      const a = ring[Math.max(0, i - 1)][0], b = ring[Math.min(n - 1, i + 1)][0], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    }),
    depths = pick(detail, [0, 14, 36, FOOT], [0, 5, 12, 20, 30, 44, FOOT], [0, 2, 4.5, 7, 10, 13, 17, 21, 25.5, 30, 36, 43, 52, FOOT], [0, 1, 2.2, 3.6, 4.8, 6.4, 7.8, 9.6, 11, 12.8, 14.4, 16.4, 18, 20, 21.6, 23.6, 25.4, 27.6, 29.6, 32, 34.4, 37.4, 40.4, 44, 48, 53, 58, FOOT]),
    P = depths.map((d, k) => ring.map(([a, b], i) => {
      const t = Math.pow(Math.max(0, d - 11) / (FOOT - 11), 1.15),
        x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t,
        s = a[0] * 0.5 + (i >= n / 2 ? 500 : 0),
        // Beds that stand out and fall back, hollows between spurs, an overhang under the tip.
        r = detail && k ? (noise(s * 0.45, d * 0.12, 1) - 0.5) * 4 + (noise(s * 1.3, d * 0.5, 2) - 0.5) * pick(detail, 0, 0.8, 1.8, 2) + (detail > 1 ? (k % 2 ? 0.28 : -0.28) : 0) - (d > 3 && d < 17 ? 0.8 : 0) : 0;
      return [x + away[i][0] * r, -d + (k && detail > 1 ? (chance(i, k, 4) - 0.5) * 0.5 : 0), z + away[i][1] * r];
    }));
  // What a piece of the face is made of: bare beds or hanging green, more of it to the north.
  const make = (i, k) => {
    const d = (depths[k] + depths[k + 1]) / 2, x = ring[i][0][0], north = i >= n / 2, s = x * 0.5 + (north ? 500 : 0),
      wet = noise(s * 0.62, d * 0.085, 7) * 0.7 + noise(s * 1.7, d * 0.24, 8) * 0.3,
      g = wet + (north ? 0.05 : -0.01) + (d < 5 ? 0.12 : 0) + (d > 34 && x > -12 ? 0.14 : 0) - (x < -16 && d > 26 ? 0.16 : 0);
    // Beds run level round the whole head; the green thins out into the rock instead of ending at a line.
    const v = noise(s * 0.05, d * 0.42, 11) * 0.75 + noise(s * 0.3, d * 0.9, 12) * 0.25,
      q = Math.max(0, Math.min(2.999, (v - 0.22) * 5.2)), b = Math.floor(q),
      rock = BEDS[b].map((c, j) => c + (BEDS[b + 1][j] - c) * (q - b)),
      t = Math.max(0, Math.min(1, (g - 0.44) / 0.24)) * pick(detail, 0.2, 0.3, 0.65, 0.9);
    // From afar the pieces are large, so their colours keep closer together, about the mean of rock and green.
    const mean = BEDS[1].map((c, j) => c + (HANG[j] - c) * pick(detail, 0.35, 0.3, 0.1, 0)), calm = pick(detail, 0.7, 0.55, 0.25, 0);
    return ['rock', rock.map((c, j) => { const w = c + (mean[j] - c) * calm; return w + (HANG[j] * (0.94 + 0.12 * chance(i, k, 9)) - w) * t; }), g > 0.55];
  };
  for (let k = 0; k + 1 < depths.length; k++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, [slot, c] = make(i, k);
    if (i === m) continue;
    tri(out, slot, P[k + 1][i], P[k + 1][j], P[k][j], c);
    tri(out, slot, P[k + 1][i], P[k][j], P[k][i], c);
  }
  // The end inside the hill, and the top.
  for (let k = 0; k + 1 < depths.length; k++) patch(out, 'rock', G, P[k + 1][m], P[k + 1][m + 1], P[k][m + 1], P[k][m], TAN);
  for (let i = 0; i < m; i++) {
    const a = P[0][i], b = P[0][i + 1], c = P[0][n - 2 - i], d = P[0][n - 1 - i], bands = detail > 1 ? 3 : 1;
    for (let q = 0; q < bands; q++) {
      const w = (p, r, t) => [p[0] + (r[0] - p[0]) * t, 0, p[2] + (r[2] - p[2]) * t];
      patch(out, 'leaf', G, w(a, d, q / bands), w(b, c, q / bands), w(b, c, (q + 1) / bands), w(a, d, (q + 1) / bands), noise(i * 0.4, q * 0.9, 15) > 0.5 ? EARTH : GRASS);
    }
  }
  if (detail < 2) return;
  // Bushes and creepers standing out from the green parts.
  const step = detail === 3 ? 1 : 2;
  for (let k = 1; k + 1 < depths.length; k += 1) for (let i = 1; i < n - 1; i += step) {
    if (i === m || i === m + 1 || !make(i, k)[2] || depths[k] > 46 || chance(i, k, 20) > pick(detail, 0, 0, 0.27, 0.32)) continue;
    const p = P[k][i], r = 0.9 + 1.1 * chance(i, k, 21);
    blob(out, 'leaf', [p[0] + away[i][0] * 0.15, p[1] - r * 0.3, p[2] + away[i][1] * 0.15], [r * (0.8 + 0.5 * chance(i, k, 24)), r * (0.6 + 0.8 * chance(i, k, 22)), r * (0.8 + 0.5 * chance(i, k, 25))], GREENS[Math.floor(chance(i, k, 23) * 5)], { seg: 5, lat: 4, yaw: i + k });
  }
}

/** A tree with a round crown of leafy heaps on a few crooked stems. */
function tree(out, x, z, h, r, detail, seed, y = 0) {
  const n = pick(detail, 1, 2, 5, 18), stem = Math.max(0.2, h - r * 1.5);
  if (detail > 1) for (let i = 0; i < 3; i++) {
    const a = seed + i * 2.1, d = r * 0.5;
    limb(out, 'paint', [[x, y - 0.2, z, 0.13, 0.13], [x + Math.cos(a) * d * 0.35, y + stem * 0.6, z + Math.sin(a) * d * 0.35, 0.1, 0.1], [x + Math.cos(a) * d, y + stem + r * 0.6, z + Math.sin(a) * d, 0.05, 0.05]], WOOD, { sides: 4, steps: 1, end: false });
  }
  if (n < 3) {
    for (let i = 0; i < n; i++) blob(out, 'leaf', [x + i * r * 0.5, y + stem + r * 0.7, z - i * r * 0.3], [r * (1 - 0.2 * i), r * 0.8, r * (1 - 0.2 * i)], GREENS[(seed + i) % 5], { seg: 5, lat: 4, yaw: seed });
    return;
  }
  for (let i = 0; i < n; i++) {
    const v = (i + 0.5) / n, a = 2.399963 * i + seed, d = r * (detail === 3 ? 0.8 : 0.7) * Math.sqrt(1 - Math.pow(2 * v - 1, 2)), k = r * ((detail === 3 ? 0.34 : 0.44) + 0.2 * chance(i, seed));
    blob(out, 'leaf', [x + Math.cos(a) * d, y + stem + r * (0.25 + 1.05 * v), z + Math.sin(a) * d], [k, k * 0.8, k], GREENS[(i + seed) % 5], { seg: pick(detail, 5, 5, 5, 6), lat: 4, yaw: a });
  }
}

// ---------------------------------------------------------------------------------- roofs

/** A square roof of black palm fibre with a thick edge and a bulging slope; dark underneath. */
function cap(out, f, { hx, hz = hx, tx, tz = tx, yE, yT, low, seat = 0.6 }, detail, seed = 0) {
  const n = pick(detail, 1, 2, 4, 8),
    thick = Math.min(0.42, 0.12 + hx * 0.13),
    us = Array.from({ length: n + 1 }, (_, i) => -1 + (2 * i) / n),
    slope = pick(detail, [0, 1], [0, 0.45, 1], [0, 0.22, 0.6, 1], [0, 0.1, 0.28, 0.5, 0.76, 1]),
    rows = [
      { w: [hx * seat, hz * seat], y: low, c: BLACK, slot: 'paint' },
      { w: [hx - 0.16, hz - 0.16], y: yE - thick, c: EDGE, slot: 'thatch' },
      ...slope.map((s, k) => ({ w: [hx + (tx - hx) * s, hz + (tz - hz) * s], y: yE + (yT - yE) * (1 - Math.pow(1 - s, 1.55)), c: k % 2 ? IJUK2 : IJUK, slot: 'thatch' })),
    ];
  // Rounded corners: the points near a corner draw in a little.
  const soft = (u) => 1 - 0.07 * Math.pow(Math.abs(u), 6);
  for (let q = 0; q < 4; q++) {
    const at = (r, i, k) => {
      const u = us[i], [a, b] = q % 2 ? [r.w[1], r.w[0]] : r.w,
        rough = detail === 3 && k > 1 && k < rows.length - 1 && i > 0 && i < n ? (chance(i + q * 9, k + seed) - 0.5) * 0.08 : 0,
        p = [u * a * soft(u), r.y + rough, b * soft(u)];
      return [[p[0], p[1], p[2]], [p[2], p[1], -p[0]], [-p[0], p[1], -p[2]], [-p[2], p[1], p[0]]][q];
    };
    for (let k = detail ? 0 : 1; k + 1 < rows.length; k++) for (let i = 0; i < n; i++)
      patch(out, rows[k].slot, f, at(rows[k], i, k), at(rows[k], i + 1, k), at(rows[k + 1], i + 1, k + 1), at(rows[k + 1], i, k + 1), rows[k].c);
  }
  patch(out, 'thatch', f, [-tx, yT - 0.01, tz], [tx, yT - 0.01, tz], [tx, yT - 0.01, -tz], [-tx, yT - 0.01, -tz], IJUK);
}
function pot(out, f, y, r, h, detail, color = CLAY) {
  if (detail) lathe(out, 'paint', f.xz(0, 0), [[f.y + y - 0.1, r, r], [f.y + y + h * 0.45, r * 1.25, r * 1.25], [f.y + y + h * 0.7, r * 0.7, r * 0.7], [f.y + y + h, 0, 0]], pick(detail, 4, 4, 5, 8), color);
}
/** A hipped tile roof with its ridge and hips. */
function tiled(out, f, hx, hz, yE, yT, detail, color, ridgeColor = color) {
  const t = Math.max(0.1, hx - hz), u = 0.16,
    E = [[-hx, yE, hz], [hx, yE, hz], [hx, yE, -hz], [-hx, yE, -hz]], R = [[-t, yT, 0], [t, yT, 0]];
  patch(out, 'paint', f, E[0], E[1], R[1], R[0], color);
  patch(out, 'paint', f, E[2], E[3], R[0], R[1], color);
  patch(out, 'paint', f, E[1], E[2], R[1], R[1], color);
  patch(out, 'paint', f, E[3], E[0], R[0], R[0], color);
  E.forEach((a, i) => {
    const b = E[(i + 1) % 4], low = (p) => [p[0], p[1] - u, p[2]];
    patch(out, 'paint', f, low(a), low(b), b, a, WOOD);
  });
  if (detail) patch(out, 'paint', f, [-hx, yE - u, -hz], [hx, yE - u, -hz], [hx, yE - u, hz], [-hx, yE - u, hz], WOOD);
  if (detail < 2) return;
  const bar = (a, b, w) => {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]), nx = (-(b[2] - a[2]) / l) * w, nz = ((b[0] - a[0]) / l) * w, up = (p, s, h) => [p[0] + nx * s, p[1] + h, p[2] + nz * s];
    patch(out, 'paint', f, up(a, 1, -0.05), up(b, 1, -0.05), up(b, 0.6, 0.18), up(a, 0.6, 0.18), ridgeColor);
    patch(out, 'paint', f, up(b, -1, -0.05), up(a, -1, -0.05), up(a, -0.6, 0.18), up(b, -0.6, 0.18), ridgeColor);
    patch(out, 'paint', f, up(a, 0.6, 0.18), up(b, 0.6, 0.18), up(b, -0.6, 0.18), up(a, -0.6, 0.18), ridgeColor);
    patch(out, 'paint', f, up(a, -1, -0.05), up(a, 1, -0.05), up(a, 0.6, 0.18), up(a, -0.6, 0.18), ridgeColor);
  };
  if (t > 0.2) bar(R[0], R[1], 0.16);
  bar(E[0], R[0], 0.13);
  bar(E[3], R[0], 0.13);
  bar(E[1], R[1], 0.13);
  bar(E[2], R[1], 0.13);
  if (detail < 3) return;
  // Courses of tiles.
  for (const s of [1, -1]) for (let i = 1; i < 9; i++) {
    const a = i / 9, y = yE + (yT - yE) * a + 0.025, z = s * hz * (1 - a), w = hx + (t - hx) * a, k = 0.05;
    patch(out, 'paint', f, [-w * s, y - k * 0.3, z + s * k], [w * s, y - k * 0.3, z + s * k], [w * s, y + 0.03, z], [-w * s, y + 0.03, z], ridgeColor);
  }
}

// ---------------------------------------------------------------------------------- the gate

const H = 0.7, SPRING = 2.35, TOP = 3.4;
const rise = (a, h = H, y0 = SPRING, y1 = TOP) => y0 + (y1 - y0) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(a) / h, 2.1)));

/** Stages of a stepped pinnacle: [half width, from, to]. */
function steps(out, f, x, z, list, detail, seed = 0) {
  const g = frame(...f.xz(x, z), f.y);
  list.forEach(([r, y0, y1, d = r], i) => box(out, 'rock', g, [-d, y0, -r], [d, y1, r], (i + seed) % 2 ? CORAL2 : CORAL, { bottom: detail > 1 && i > 0 }));
  return g;
}
function knob(out, g, y, r, detail) {
  if (detail) lathe(out, 'rock', g.xz(0, 0), [[g.y + y - 0.05, r * 0.7, r * 0.7], [g.y + y + r * 0.7, r * 1.05, r * 1.05], [g.y + y + r * 1.6, r, r], [g.y + y + r * 1.9, r * 0.5, r * 0.5]], pick(detail, 4, 4, 6, 9), CORAL2);
}
/** A carved leaf standing on a wall: a flat curl of stone. */
function leafage(out, f, a, y, b, w, h, way, color) {
  const p = (u, v, d) => f.p(a + u * w * way, y + v * h, b + d);
  const e = [[0, 0], [0.6, 0.12], [1, 0.5], [0.85, 1], [0.45, 0.8], [0.05, 0.6]], m = p(0.5, 0.45, 0.085);
  e.forEach(([u, v], i) => {
    const [x, y1] = e[(i + 1) % e.length];
    tri(out, 'rock', p(u, v, 0.005), p(x, y1, 0.005), m, color);
  });
}

function gate(out, detail) {
  // Along +a north, +b the front, to the east.
  const f = frame(0, 0, 0, [1, 0]);
  const PIERS = pick(detail,
      [[-1, 3.5, 2.2, 0.95]],
      [[-1, 0.5, 2.42, 1.1], [0.5, 2.7, 2.18, 0.95], [2.7, 3.5, 2.02, 0.88]],
      [[-1, 0.45, 2.45, 1.12], [0.45, 1.5, 2.18, 0.96], [1.5, 1.66, 2.3, 1.02], [1.66, 2.6, 2.12, 0.94], [2.6, 2.8, 2.26, 1.02], [2.8, 3.5, 2.02, 0.9]],
      [[-1, 0.3, 2.5, 1.16], [0.3, 0.5, 2.38, 1.08], [0.5, 1.45, 2.16, 0.95], [1.45, 1.54, 2.24, 1], [1.54, 1.68, 2.32, 1.04], [1.68, 2.55, 2.12, 0.93], [2.55, 2.66, 2.2, 0.98], [2.66, 2.82, 2.28, 1.03], [2.82, 3.5, 2.02, 0.9]]);
  PIERS.forEach(([y0, y1, w, d], i) => {
    for (const s of [-1, 1]) box(out, 'rock', f, [s > 0 ? H : -w, y0, -d], [s > 0 ? w : -H, y1, d], i % 2 ? CORAL : CORAL2, { bottom: detail > 1 && i > 0 });
  });
  // Over the opening.
  const n = pick(detail, 2, 4, 8, 14), d = 0.9;
  for (let i = 0; i < n; i++) {
    const a = -H + (2 * H * i) / n, b = a + (2 * H) / n, ya = rise(a), yb = rise(b);
    for (const s of [1, -1]) patch(out, 'rock', f, [s > 0 ? a : b, s > 0 ? ya : yb, s * d], [s > 0 ? b : a, s > 0 ? yb : ya, s * d], [s > 0 ? b : a, 3.5, s * d], [s > 0 ? a : b, 3.5, s * d], CORAL);
    patch(out, 'rock', f, [a, ya, -d - 0.12], [b, yb, -d - 0.12], [b, yb, d + 0.12], [a, ya, d + 0.12], detail > 1 && i % 2 ? CORAL2 : DARK);
  }
  // The pale arch of dressed blocks round it, standing a hand's breadth proud, on both faces.
  if (detail) {
    const curve = (h, y1, m) => [[-h, -0.2], ...(detail > 1 ? [[-h, 0.8], [-h, 1.6]] : []), ...Array.from({ length: m + 1 }, (_, i) => { const a = -h * Math.cos((Math.PI * i) / m); return [a, rise(a, h, SPRING, y1)]; }), ...(detail > 1 ? [[h, 1.6], [h, 0.8]] : []), [h, -0.2]],
      m = pick(detail, 0, 6, 10, 16), I = curve(H, TOP, m), O = curve(1.24, 3.95, m), z0 = 0.85, z1 = 1.08;
    for (const s of [1, -1]) for (let i = 0; i + 1 < I.length; i++) {
      const c = detail > 1 && i % 2 ? rgb('a39b8a') : ARCH;
      patch(out, 'rock', f, [I[i][0], I[i][1], s * z1], [O[i][0], O[i][1], s * z1], [O[i + 1][0], O[i + 1][1], s * z1], [I[i + 1][0], I[i + 1][1], s * z1], c);
      patch(out, 'rock', f, [O[i][0], O[i][1], s * z0], [O[i + 1][0], O[i + 1][1], s * z0], [O[i + 1][0], O[i + 1][1], s * z1], [O[i][0], O[i][1], s * z1], c);
      patch(out, 'rock', f, [I[i][0], I[i][1], s * z0], [I[i][0], I[i][1], s * z1], [I[i + 1][0], I[i + 1][1], s * z1], [I[i + 1][0], I[i + 1][1], s * z0], c);
    }
  }
  // The body closes above the arch; two shoulders and the crowned block in the middle.
  box(out, 'rock', f, [-2.12, 3.48, -0.98], [2.12, 3.72, 0.98], CORAL2, { bottom: detail > 1 });
  box(out, 'rock', f, [-1.86, 3.7, -0.84], [1.86, 4.3, 0.84], CORAL);
  for (const s of [-1, 1]) {
    const g = steps(out, f, s * 1.45, 0, pick(detail, [[0.45, 4.2, 5]], [[0.52, 4.25, 4.62, 0.66], [0.36, 4.6, 5.05]], [[0.6, 4.26, 4.42, 0.8], [0.46, 4.4, 4.72, 0.66], [0.4, 4.7, 4.86], [0.28, 4.84, 5.06]], [[0.62, 4.26, 4.4, 0.82], [0.5, 4.38, 4.54, 0.7], [0.44, 4.52, 4.7, 0.62], [0.5, 4.68, 4.75, 0.56], [0.34, 4.73, 4.9, 0.42], [0.4, 4.88, 4.95, 0.46], [0.24, 4.93, 5.06, 0.28]]), detail);
    knob(out, g, 5.02, 0.18, detail);
  }
  const tower = pick(detail, [[0.95, 4.2, 5.4]], [[0.86, 4.25, 4.95], [1.06, 4.9, 5.4]], [[0.95, 4.26, 4.4], [0.84, 4.38, 4.92], [0.98, 4.9, 5.02], [1.08, 5, 5.22], [0.94, 5.2, 5.38]], [[0.98, 4.26, 4.38], [0.86, 4.36, 4.84], [0.94, 4.82, 4.9], [1.02, 4.88, 4.98], [1.1, 4.96, 5.14], [1.02, 5.12, 5.22], [0.9, 5.2, 5.4]]);
  tower.forEach(([r, y0, y1], i) => box(out, 'rock', f, [-r, y0, -r * 0.78], [r, y1, r * 0.78], i % 2 ? CORAL2 : CORAL, { bottom: detail > 1 }));
  // The crest: leaves of stone in an openwork fan, tallest in the middle.
  const crest = (r, y, h, c) => {
    const k = pick(detail, 1, 3, 5, 7);
    for (let i = 0; i < k; i++) {
      const u = k === 1 ? 0 : (2 * i) / (k - 1) - 1, w = (r * 1.5) / k, tall = h * (1 - 0.52 * u * u), x = u * r * 0.82;
      if (detail < 2) {
        for (const s of [1, -1]) patch(out, 'rock', f, [x - s * w, y, s * 0.24], [x + s * w, y, s * 0.24], [x + s * w * 0.25, y + tall, 0], [x - s * w * 0.25, y + tall, 0], c);
        for (const s of [1, -1]) patch(out, 'rock', f, [x + s * w, y, s * 0.24], [x + s * w, y, -s * 0.24], [x + s * w * 0.25, y + tall, 0], [x + s * w * 0.25, y + tall, 0], c);
        continue;
      }
      const o = f.p(x, y, 0), t = f.p(x + u * 0.12, y + tall, 0), md = f.p(x + u * 0.16, y + tall * 0.55, 0);
      limb(out, 'rock', [[o[0], o[1] - 0.05, o[2], w * 0.72, 0.24], [md[0], md[1], md[2], w * 0.62, 0.2], [md[0] * 0.3 + t[0] * 0.7, md[1] * 0.3 + t[1] * 0.7, md[2] * 0.3 + t[2] * 0.7, w * 0.56, 0.17], [t[0], t[1], t[2], 0.03, 0.03]], i % 2 ? CORAL2 : c, { sides: pick(detail, 4, 4, 5, 6), steps: detail === 3 ? 2 : 1, flat: [0, 0, 1] });
    }
  };
  crest(0.78, 5.36, 1.2, CORAL);
  if (!detail) return;
  // The low walls to either side and their stepped corner pillars.
  for (const s of [-1, 1]) {
    const x = (a, b) => (s > 0 ? [a, b] : [-b, -a]), rows = detail < 2 ? [[-1.4, 2.7, 0.42]] : [[-1.4, 0.4, 0.55], [0.4, 0.55, 0.48], [0.55, 2.15, 0.38], [2.15, 2.3, 0.46], [2.3, 2.5, 0.52], [2.5, 2.7, 0.36]];
    rows.forEach(([y0, y1, w], i) => box(out, 'rock', f, [x(2.05, 3.75)[0], y0, -w], [x(2.05, 3.75)[1], y1, w], i % 2 ? CORAL2 : CORAL, { bottom: detail > 1 && i > 0 }));
    const g = steps(out, f, s * 3.95, 0, detail < 2 ? [[0.5, -1.4, 2.9], [0.34, 2.85, 3.8]] : [[0.62, -1.4, 0.45], [0.5, 0.43, 2.2], [0.6, 2.18, 2.38], [0.66, 2.36, 2.5], [0.5, 2.48, 2.82], [0.56, 2.8, 2.9], [0.4, 2.88, 3.18], [0.46, 3.16, 3.25], [0.3, 3.23, 3.5], [0.36, 3.48, 3.56], [0.2, 3.54, 3.76]], detail, 1);
    knob(out, g, 3.72, 0.16, detail);
  }
  if (detail > 1) {
    // Carving: leaves over the walls and up the edges of the body, the face of Bhoma over the arch.
    const big = detail === 3;
    for (const s of [-1, 1]) {
      const cols = big ? 5 : 3, rows = big ? 4 : 2;
      for (const front of [1, -1]) {
        const g = front > 0 ? f : frame(0, 0, 0, [-1, 0]);
        for (let i = 0; i < cols; i++) for (let k = 0; k < rows; k++) leafage(out, g, s * (2.42 + (i * 1.05) / (cols - 1)), 0.62 + (k * 1.5) / rows, 0.38, 0.3, 1.3 / rows, (i + k) % 2 ? 1 : -1, (i + k) % 2 ? GUARD : CORAL2);
        for (const [y, w, d2] of [[0.6, 2.12, 0.95], [1.75, 2.08, 0.93], [2.9, 1.98, 0.9]]) for (let i = 0; i < (big ? 3 : 2); i++) leafage(out, g, s * (w - 0.06 - i * 0.27), y + 0.05 + 0.1 * i, d2, 0.26, 0.55, -s, i % 2 ? GUARD : CORAL2);
        if (big) for (let i = 0; i < 4; i++) leafage(out, g, s * (0.95 + i * 0.24), 3.76, 0.84, 0.2, 0.46, i % 2 ? s : -s, i % 2 ? GUARD : CORAL2);
      }
    }
    for (const front of [1, -1]) {
      const g = front > 0 ? f : frame(0, 0, 0, [-1, 0]), at = (a, y, b) => g.p(a, y, b), o = { seg: big ? 8 : 5, lat: big ? 5 : 4 };
      blob(out, 'rock', at(0, 4.42, 0.7), [0.3, 0.34, 0.4], GUARD, o);
      blob(out, 'rock', at(0, 4.36, 1.02), [0.09, 0.1, 0.09], CORAL, { seg: 5, lat: 4 });
      for (const s of [-1, 1]) {
        blob(out, 'rock', at(s * 0.17, 4.54, 0.98), [0.09, 0.08, 0.08], big ? WHITE : ARCH, { seg: 5, lat: 4 });
        blob(out, 'rock', at(s * 0.56, 4.44, 0.66), [0.16, 0.24, 0.16], CORAL2, { seg: 5, lat: 4 });
      }
      box(out, 'rock', g, [-0.22, 4.2, 0.9], [0.22, 4.27, 1.12], ARCH, { bottom: true });
    }
    // Two broad low steps up to the threshold.
    box(out, 'rock', f, [-1.2, -0.4, -1.3], [1.2, 0.12, 1.75], WALL);
    box(out, 'rock', f, [-1.4, -0.4, -1.6], [1.4, 0.06, 2.05], PAVE);
  }
  for (const s of [-1, 1]) guardian(out, f, s, detail);
}

/** An elephant-headed guardian seated on a tall flared pedestal. */
function guardian(out, f, s, detail) {
  const g = frame(...f.xz(s * 1.72, 1.72), 0, [1, 0]), big = detail === 3,
    base = detail < 2 ? [[0.46, -0.3, 1.25]] : [[0.56, -0.3, 0.22], [0.48, 0.2, 0.36], [0.36, 0.34, 0.86], [0.44, 0.84, 0.98], [0.54, 0.96, 1.12], [0.48, 1.1, 1.25]];
  base.forEach(([r, y0, y1], i) => box(out, 'rock', g, [-r, y0, -r], [r, y1, r], i % 2 ? CORAL2 : CORAL, { bottom: i > 0 }));
  const p = (a, y, b) => g.p(a, y, b), o = { seg: pick(detail, 4, 5, 6, 10), lat: pick(detail, 3, 4, 5, 7), yaw: Math.PI / 2 };
  blob(out, 'rock', p(0, 1.72, 0), [0.33, 0.42, 0.28], GUARD, o);
  blob(out, 'rock', p(0, 2.32, 0.08), [0.25, 0.27, 0.25], GUARD, o);
  if (detail < 2) return;
  const L = (path, sides) => limb(out, 'rock', path.map(([a, y, b, r]) => [...p(a, y, b), r, r]), GUARD, { sides, steps: big ? 3 : 1 });
  L([[0, 2.28, 0.3, 0.12], [0.02, 2.02, 0.4, 0.1], [0.05, 1.76, 0.38, 0.08], [0.16, 1.62, 0.36, 0.06], [0.24, 1.7, 0.34, 0.04]], big ? 8 : 5);
  for (const t of [-1, 1]) {
    blob(out, 'rock', p(t * 0.32, 2.32, -0.02), [0.07, 0.24, 0.17], ARCH, { ...o, lat: 4 });
    L([[t * 0.12, 1.42, 0.1, 0.17], [t * 0.36, 1.44, 0.3, 0.15], [t * 0.2, 1.34, 0.44, 0.1]], big ? 7 : 5);
    L([[t * 0.3, 1.96, 0, 0.11], [t * 0.44, 1.72, 0.08, 0.1], [t * 0.34, 1.6, 0.3, 0.08]], big ? 7 : 5);
    if (big) L([[t * 0.1, 2.16, 0.28, 0.035], [t * 0.16, 2.06, 0.42, 0.02]], 5);
  }
  if (big) lathe(out, 'rock', g.xz(0, 0.04), [[2.5, 0.2, 0.2], [2.62, 0.17, 0.17], [2.66, 0.1, 0.1], [2.8, 0, 0]], 8, CORAL2);
}

// ---------------------------------------------------------------------------------- the inner court

const INNER = 0.5;
/** A flat panel standing out from a wall. */
function panel(out, f, s, a, b, y0, y1, d, color, slot = 'paint') {
  quad(out, slot, f, s.q(a, y0, d), s.q(b, y0, d), s.q(b, y1, d), s.q(a, y1, d), color);
  quad(out, slot, f, s.q(a, y1, d), s.q(b, y1, d), s.q(b, y1, 0), s.q(a, y1, 0), color);
  quad(out, slot, f, s.q(b, y0, d), s.q(b, y0, 0), s.q(b, y1, 0), s.q(b, y1, d), color);
  quad(out, slot, f, s.q(a, y0, 0), s.q(a, y0, d), s.q(a, y1, d), s.q(a, y1, 0), color);
}
function meru(out, detail) {
  const f = frame(-17.6, 0, INNER, [1, 0]);
  const plinth = pick(detail, [[1.8, -1, 1.9]], [[1.95, -1, 0.5], [1.65, 0.5, 1.9]], [[2, -1, 0.35], [1.72, 0.35, 1.5], [1.86, 1.48, 1.68], [1.66, 1.66, 1.9]], [[2.05, -1, 0.22], [1.92, 0.2, 0.4], [1.7, 0.38, 0.62], [1.62, 0.6, 1.36], [1.72, 1.34, 1.5], [1.88, 1.48, 1.7], [1.68, 1.68, 1.9]]);
  plinth.forEach(([r, y0, y1], i) => box(out, 'rock', f, [-r, y0, -r], [r, y1, r], i % 2 ? CORAL : WALL, { bottom: detail > 1 && i > 0 }));
  const B = 1.02;
  box(out, 'paint', f, [-B, 1.8, -B], [B, 4, B], WOOD, { top: false });
  if (detail) for (const s of around(f, B, B)) {
    panel(out, f, s, 0.02, s.length - 0.02, 2, 2.95, 0.06, RED);
    if (detail > 1) {
      panel(out, f, s, 0.02, s.length - 0.02, 2, 2.16, 0.09, GOLD);
      panel(out, f, s, 0.02, s.length - 0.02, 2.8, 2.95, 0.09, GOLD);
    }
    if (detail === 3) for (let i = 0; i < 6; i++) {
      const u = 0.2 + (i * (s.length - 0.4)) / 5, k = 0.1;
      patch(out, 'paint', f, s.q(u - k, 2.48, 0.075), s.q(u, 2.3, 0.075), s.q(u + k, 2.48, 0.075), s.q(u, 2.66, 0.075), GOLD);
    }
  }
  if (detail) for (const a of [-1, 1]) for (const b of [-1, 1]) lathe(out, 'paint', f.xz(a * 1.5, b * 1.5), [[f.y + 1.8, 0.075, 0.075], [f.y + 3.9, 0.075, 0.075]], pick(detail, 4, 4, 4, 6), WOOD, { capTop: false });
  // The three roofs.
  const T = [[2.15, 3.95, 5, 3.68], [1.5, 5.25, 6.2, 4.95], [1.12, 6.42, 7.92, 6.12]];
  T.forEach(([h, yE, yT, low], i) => {
    const next = T[i + 1];
    cap(out, f, { hx: h, tx: next ? h * 0.42 : 0.12, yE, yT, low, seat: 0.72 }, detail, i * 7);
    if (detail) box(out, 'paint', f, [-h * 0.74, low - 0.14, -h * 0.74], [h * 0.74, low + 0.03, h * 0.74], detail > 1 && i === 0 ? RED : WOOD, { bottom: true });
    if (!next) return;
    const w = next[0] * 0.5;
    box(out, 'paint', f, [-w, yT - 0.35, -w], [w, next[3] + 0.02, w], WOOD, { top: false });
    if (detail > 1) for (const s of around(f, w, w)) panel(out, f, s, s.length * 0.15, s.length * 0.85, yT - 0.06, next[3] - 0.16, 0.03, GOLD);
  });
  pot(out, f, 7.88, 0.15, 0.45, detail);
  if (detail < 2) return;
  // Nine steps up from the east between low cheeks.
  for (let i = 0; i < 9; i++) box(out, 'rock', f, [-0.6, -0.4, 1.6], [0.6, 1.88 - i * 0.21, 1.86 + i * 0.27], i % 2 ? WALL : PAVE);
  for (const s of [-1, 1]) for (const [y, z] of detail === 3 ? [[1.7, 2.2], [1.25, 2.8], [0.8, 3.4], [0.45, 4]] : [[1.4, 2.6], [0.6, 3.8]]) box(out, 'rock', f, [s * 0.75 - 0.16, -0.4, 1.6], [s * 0.75 + 0.16, y, z], CORAL);
}

/** A single thatched cap on a tall stone base wrapped in cloth. */
function shrine(out, x, z, h, detail, seed) {
  const f = frame(x, z, INNER, [1, 0]);
  if (detail < 2) box(out, 'rock', f, [-0.72, -1, -0.72], [0.72, 1.5, 0.72], CORAL);
  else [[0.9, -1, 0.3], [0.74, 0.28, 1.1], [0.84, 1.08, 1.26], [0.92, 1.24, 1.5]].forEach(([r, y0, y1], i) => box(out, 'rock', f, [-r, y0, -r], [r, y1, r], i % 2 ? CORAL : CORAL2, { bottom: i > 0 }));
  box(out, 'paint', f, [-0.6, 1.4, -0.6], [0.6, h * 0.62, 0.6], detail ? RED : WOOD, { top: false });
  if (detail > 1) for (const s of around(f, 0.6, 0.6)) panel(out, f, s, 0, s.length, 1.52, 1.66, 0.04, GOLD);
  cap(out, f, { hx: 1.32, tx: 0.16, yE: h * 0.62, yT: h, low: h * 0.56, seat: 0.55 }, detail, seed);
  pot(out, f, h - 0.04, 0.16, 0.46, detail);
}
/** A shrine tower of dark stone, stepping in to a knob. */
function candi(out, x, z, y, h, r, detail) {
  const f = frame(x, z, y, [1, 0]), rows = detail < 2 ? [[1, -0.1, 0.32], [0.72, 0.32, 0.6], [0.8, 0.6, 0.8]] : [[1.1, -0.1, 0.06], [1, 0.05, 0.12], [0.8, 0.11, 0.4], [0.92, 0.39, 0.45], [1.05, 0.44, 0.5], [0.78, 0.49, 0.58], [0.92, 0.57, 0.62], [0.64, 0.61, 0.7], [0.76, 0.69, 0.735], [0.46, 0.73, 0.81], [0.56, 0.8, 0.84], [0.3, 0.83, 0.9]];
  rows.forEach(([w, a, b], i) => box(out, 'rock', f, [-r * w, h * a, -r * w], [r * w, h * b, r * w], i % 2 ? DARK : CORAL2, { bottom: detail > 1 && i > 0 }));
  if (detail) lathe(out, 'rock', f.xz(0, 0), [[y + h * (detail < 2 ? 0.78 : 0.89), r * 0.2, r * 0.2], [y + h * 0.95, r * 0.3, r * 0.3], [y + h, 0, 0]], pick(detail, 4, 4, 5, 8), DARK);
  if (detail > 1) for (const s of around(f, r * 0.8, r * 0.8)) panel(out, f, s, s.length * 0.3, s.length * 0.7, h * 0.14, h * 0.36, 0.04, CORAL2, 'rock');
}
function umbrella(out, x, z, y, r, color, detail) {
  if (detail < 2) return;
  lathe(out, 'paint', [x, z], [[y, 0.035, 0.035], [y + 2.3, 0.035, 0.035]], 4, WOOD, { capTop: false });
  lathe(out, 'paint', [x, z], [[y + 1.85, r, r], [y + 2.05, r * 0.96, r * 0.96], [y + 2.35, 0, 0]], detail === 3 ? 12 : 6, color, { capBottom: true });
  if (detail === 3) lathe(out, 'paint', [x, z], [[y + 1.72, r * 0.99, r * 0.99], [y + 1.87, r, r]], 12, color === WHITE ? GOLD : WHITE, { capTop: false });
}

/** A low wall of pale blocks with a sloping coping. */
function run(out, a, b, y0, y1, w, detail, wall = WALL, cope = COPE) {
  const s = side(G, a, b),
    rows = detail < 2 ? [[w, y0], [w, y1 - 0.12], [w * 0.2, y1]] : [[w, y0], [w, y1 - 0.42], [w * 1.5, y1 - 0.38], [w * 1.5, y1 - 0.3], [w * 0.3, y1]];
  for (const k of [1, -1]) for (let i = 0; i + 1 < rows.length; i++) {
    const u = k > 0 ? [0, s.length] : [s.length, 0], [d0, h0] = rows[i], [d1, h1] = rows[i + 1];
    patch(out, 'rock', G, s.q(u[0], h0, d0 * k), s.q(u[1], h0, d0 * k), s.q(u[1], h1, d1 * k), s.q(u[0], h1, d1 * k), i > 0 ? cope : wall);
  }
  const t = rows.at(-1)[0];
  quad(out, 'rock', G, s.q(0, y1, t), s.q(s.length, y1, t), s.q(s.length, y1, -t), s.q(0, y1, -t), cope);
  for (const [u, k] of [[0, 1], [s.length, -1]]) for (let i = 0; i + 1 < rows.length; i++) {
    const [d0, h0] = rows[i], [d1, h1] = rows[i + 1];
    patch(out, 'rock', G, s.q(u, h0, -d0 * k), s.q(u, h0, d0 * k), s.q(u, h1, d1 * k), s.q(u, h1, -d1 * k), i > 0 ? cope : wall);
  }
}
const line = (out, pts, y0, y1, w, detail, wall, cope) => { for (let i = 0; i + 1 < pts.length; i++) run(out, pts[i], pts[i + 1], y0, y1, w, detail, wall, cope); };

function innerCourt(out, detail) {
  // The raised floor behind the gate, and the wall round it on the cliff's edge.
  const floor = [[-24.4, 0], [-22.2, 2.6], [-18, 4], [-12.5, 4.9], [-6.3, 5.5], [-1.2, 5.6], [-1.2, -5.3], [-10.1, -5.3], [-21.4, -5.2], [-24, -3.6]];
  const c = [-12, 0];
  floor.forEach((a, i) => {
    const b = floor[(i + 1) % floor.length];
    patch(out, 'rock', G, [a[0], -0.5, a[1]], [b[0], -0.5, b[1]], [b[0], INNER, b[1]], [a[0], INNER, a[1]], WALL);
    tri(out, 'rock', [a[0], INNER, a[1]], [b[0], INNER, b[1]], [c[0], INNER, c[1]], PAVE);
  });
  if (detail) line(out, [[-0.9, -4.5], [-10.1, -5.5], [-21.6, -5.4], [-24.3, -4.2], [-25, -1.6], [-22.3, 2.9], [-18.2, 4.2], [-12.5, 5.1], [-6.3, 5.7], [-0.9, 4.5]].slice(0, 10), -1.6, 1.45, 0.24, detail, GRAY, CORAL);
  meru(out, detail);
  shrine(out, -13.4, 2.9, 3.9, detail, 21);
  shrine(out, -13.8, -3.1, 3.8, detail, 28);
  if (!detail) return;
  candi(out, -10.6, -2.5, INNER, 3.7, 0.8, detail);
  // The thatched pavilion by the north wall.
  const f = frame(-4.7, -2.9, INNER);
  box(out, 'rock', f, [-1.7, -1, -1.5], [1.7, 0.45, 1.5], WALL);
  for (const a of [-1, 1]) for (const b of [-1, 1]) lathe(out, 'paint', f.xz(a * 1.4, b * 1.2), [[f.y + 0.4, 0.08, 0.08], [f.y + 2, 0.08, 0.08]], 4, WOOD, { capTop: false });
  box(out, 'paint', f, [-1.35, 0.4, -1.3], [1.35, 1.8, -1.1], WOOD);
  cap(out, f, { hx: 2.05, hz: 1.85, tx: 0.4, tz: 0.16, yE: 1.95, yT: 3.5, low: 1.8, seat: 0.76 }, detail, 40);
  pot(out, f, 3.46, 0.15, 0.4, detail);
  if (detail < 2) return;
  // The small shingled shrine before the stairs, and the cloths and umbrellas about it.
  const g = frame(-9.4, 0.3, INNER, [1, 0]);
  box(out, 'paint', g, [-0.42, -0.1, -0.36], [0.42, 0.3, 0.36], BLACK);
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(out, 'paint', g, [a * 0.36 - 0.04, 0.25, b * 0.3 - 0.04], [a * 0.36 + 0.04, 1.4, b * 0.3 + 0.04], BLACK);
  box(out, 'paint', g, [-0.36, 0.55, -0.3], [0.36, 1, 0.1], BLACK);
  box(out, 'paint', g, [-0.5, 1.2, -0.44], [0.5, 1.42, 0.44], GOLD, { bottom: true });
  tiled(out, g, 0.72, 0.62, 1.5, 2.1, 1, rgb('6a635b'));
  box(out, 'paint', frame(-12.4, 1.5, INNER), [-0.4, -0.1, -0.6], [0.4, 0.95, 0.6], GOLD);
  box(out, 'paint', frame(-11.6, 3.4, INNER), [-0.36, -0.1, -0.36], [0.36, 0.8, 0.36], GOLD);
  umbrella(out, -12.2, 1.2, INNER, 0.62, GOLD, detail);
  umbrella(out, -14.6, 1.3, INNER, 0.55, WHITE, detail);
  umbrella(out, -12.6, -1.2, INNER, 0.55, WHITE, detail);
  umbrella(out, -11.6, -4, INNER, 0.5, WHITE, detail);
}

// ---------------------------------------------------------------------------------- the long court and its pavilions

/** An open pavilion on a stone floor: pillars with feet and heads under a tiled hip roof. */
function pavilion(out, x0, x1, z0, z1, y, { floor = 0.5, eave = 3.05, ridge = 5, bays = 4, color = TILE, over = 0.7, back = 0 }, detail) {
  const f = frame((x0 + x1) / 2, (z0 + z1) / 2, y), hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
  box(out, 'rock', f, [-hx, -1, -hz], [hx, floor, hz], WALL, { topColor: rgb('9c9280') });
  if (detail === 3) box(out, 'rock', f, [-hx - 0.12, floor - 0.14, -hz - 0.12], [hx + 0.12, floor - 0.02, hz + 0.12], COPE, { bottom: true });
  tiled(out, f, hx + over, hz + over, eave, ridge, detail, color, rgb(color === TILE ? 'a85532' : '7a3f30'));
  if (!detail) { box(out, 'paint', f, [-hx + 0.4, 0.2, -hz + 0.4], [hx - 0.4, eave, hz - 0.4], PLASTER, { top: false }); return; }
  const n = detail < 2 ? Math.max(1, Math.round(bays / 2)) : bays, r = 0.15;
  for (const s of [-1, 1]) for (let i = 0; i <= n; i++) {
    const u = -hx + 0.35 + (i * (2 * hx - 0.7)) / n, v = s * (hz - 0.35), g = frame(...f.xz(u, v), y);
    box(out, 'paint', g, [-r, floor - 0.05, -r], [r, eave - 0.2, r], PLASTER, { top: false });
    if (detail < 2) continue;
    box(out, 'paint', g, [-0.26, floor - 0.05, -0.26], [0.26, floor + 0.45, 0.26], PLASTER);
    box(out, 'paint', g, [-0.24, eave - 0.5, -0.24], [0.24, eave - 0.32, 0.24], PLASTER, { bottom: true });
  }
  for (const s of around(f, hx - 0.35, hz - 0.35)) panel(out, f, s, -0.1, s.length + 0.1, eave - 0.34, eave - 0.12, 0.1, WOOD);
  if (back) {
    const z = back * (hz - 0.35), w = [z - 0.08, z + 0.08];
    box(out, 'paint', f, [-hx + 0.3, floor - 0.05, w[0]], [hx - 0.3, back === 1 ? floor + 1 : eave - 0.15, w[1]], PLASTER);
  }
}

function courts(out, detail) {
  // Paving from the gate eastwards.
  box(out, 'rock', G, [0.6, -0.5, -3.6], [46, 0.07, 4.6], PAVE);
  if (detail === 3) for (let i = 0; i < 22; i++) patch(out, 'rock', G, [2 + i * 2, 0.085, 4.5], [2.12 + i * 2, 0.085, 4.5], [2.12 + i * 2, 0.085, -3.5], [2 + i * 2, 0.085, -3.5], rgb('b3a88f'));
  pavilion(out, 18.5, 31, -9.4, -4, 0, { bays: 4, ridge: 5.1, back: -1 }, detail);
  // The long hall, the pavilion on the court, and two more to the south, as mapped.
  const h = frame(47.4, -10.9, 0);
  box(out, 'paint', h, [-12.6, -1, -2.7], [12.6, 3.2, 2.7], PLASTER, { top: false });
  tiled(out, h, 13.3, 3.6, 3.25, 5.5, detail, TILE2, rgb('7a3f30'));
  if (detail > 1) for (const s of [1, -1]) for (let i = 0; i < 8; i++) {
    const S = around(h, 12.6, 2.7)[s > 0 ? 0 : 2], u = 1.4 + i * 3.1;
    panel(out, h, S, u - 0.1, u + 1.6, 0.9, 2.5, 0.04, i % 3 === 1 ? WOOD : rgb('5b6463'));
  }
  pavilion(out, 35, 45, -4.6, -0.3, 0, { bays: 3, ridge: 4.7, eave: 2.9 }, detail);
  pavilion(out, 41.5, 50.5, 11.4, 17.8, 0, { bays: 3, ridge: 4.9, back: 1 }, detail);
  pavilion(out, 56.4, 63.4, 17.2, 22.8, 0, { bays: 2, ridge: 4.6, color: TILE2 }, detail);
  if (!detail) return;
  line(out, [[1.2, 4.7], [36, 4.7]], -0.6, 1.5, 0.22, detail);
  line(out, [[1.2, -3.7], [17.6, -3.7]], -0.6, 1.5, 0.22, detail);
  line(out, [[17.6, -9.6], [12, -5.2], [3, -5.2]], -1.4, 0.9, 0.2, detail, GRAY, CORAL);
  // The planted terrace on the south side with its dark shrines.
  box(out, 'leaf', G, [6, -1, 4.9], [30, 0.8, 9], EARTH);
  candi(out, 13.5, 6.9, 0.8, 3.4, 0.75, detail);
  candi(out, 18.6, 7.1, 0.8, 2.4, 0.5, detail);
  if (detail < 2) return;
  // The little offering house right of the gate.
  const g = frame(7.2, -1.9, 0, [1, 0]);
  box(out, 'paint', g, [-0.55, 0.05, -0.45], [0.55, 0.3, 0.45], CLAY);
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(out, 'paint', g, [a * 0.48 - 0.06, 0.28, b * 0.38 - 0.06], [a * 0.48 + 0.06, 1.55, b * 0.38 + 0.06], CLAY);
  box(out, 'paint', g, [-0.46, 0.7, -0.36], [0.46, 0.95, 0.2], WOOD, { bottom: true });
  tiled(out, g, 0.95, 0.85, 1.6, 2.5, 2, rgb('8f5b45'), TILE);
  // The mast that stands over the trees.
  lathe(out, 'paint', [16, -4.6], [[-0.5, 0.08, 0.08], [9.6, 0.05, 0.05]], detail === 3 ? 6 : 4, rgb('9ba0a2'));
}

const TREES = [[0.6, -5.1, 5.4, 1.7, 0], [-7.6, -3.7, 4.3, 1.7, 0.5], [-9, 3.6, 4.2, 1.6, 0.5], [-3.4, 3.4, 4, 1.6, 0.5], [4.6, 7.2, 4.4, 1.9, 0], [9.6, 7.3, 4.6, 1.8, 0.8], [23.5, 7.2, 5, 2.1, 0.8], [28, 7, 4.6, 1.9, 0.8], [8.6, -5.3, 3.4, 1.4, 0], [14.6, -6.6, 4.2, 1.7, 0], [33.4, -15.4, 5.4, 2.3, 0], [36, 10.6, 5.6, 2.5, 0], [54.4, 14, 6, 2.7, 0], [54, 4.4, 5.6, 2.5, 0], [60.4, 9.4, 6, 2.6, 0], [51, -20.6, 5.6, 2.5, 0], [-24.4, -2.8, 2, 1.7, -1.4], [-23.4, 1.6, 2, 1.1, -0.6]];

function build(out, detail) {
  cliff(out, detail);
  innerCourt(out, detail);
  gate(out, detail);
  courts(out, detail);
  TREES.slice(0, pick(detail, 0, 18, 18, 18)).forEach(([x, z, h, r, y], i) => tree(out, x, z, h, r, detail, i, y));
}
function skyline(out) {
  cliff(out, 0);
  innerCourt(out, 0);
  gate(out, 0);
  courts(out, 0);
  TREES.forEach(([x, z, h, r, y], i) => { if (i % 2 === 0) tree(out, x, z, h, r * 1.2, 0, i, y); });
}

/** Everything above is drawn from the court down; the finished model stands on the sea, the court at 62 m. */
const COURT = 62,
  up = (points) => points.map((p) => [p[0], p[1] + COURT, p[2]]),
  raised = (draw) => (out) => draw({
    addTriangle: (slot, ref, points, ...rest) => out.addTriangle(slot, ref, up(points), ...rest),
    addQuad: (slot, ref, points, ...rest) => out.addQuad(slot, ref, up(points), ...rest),
    addConvexPolygon: (slot, ref, points, ...rest) => out.addConvexPolygon(slot, ref, up(points), ...rest),
  });
const wrap = (draw, maxTriangles) => layered(outward(raised(draw), { maxTriangles }), { over: ['rock', 'leaf', 'thatch', 'paint'] });
export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
