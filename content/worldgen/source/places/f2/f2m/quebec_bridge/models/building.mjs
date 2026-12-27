/**
 * Quebec Bridge (Pont de Québec, 1904-1917): the longest cantilever span in the world, 549 m between its
 * main piers, over the St. Lawrence above Quebec City.
 *
 * Two K-braced trusses 26.8 m apart carry a road, a railway track and a footway: anchor arms of 157 m,
 * cantilever arms of 177 m and a hung span of 195 m in the middle, on masonry piers. The northern arm has
 * its grey paint; the rest is rust with the last of an older tan coat.
 *
 * Frame: the origin is the middle of the hung span on the World's river (4.7 m above sea level), +X to the
 * south shore (Lévis), +Z upstream. Every panel point was read from Canada's one-metre surface model
 * (HRDEM); `deck` and `track` give the heights of the road and of the rails, NORTH and SOUTH their ends.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.94 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
};
const OVER = ['steel', 'stone', 'road'];

const GREY = rgb('827d76'),
  GREY_DARK = rgb('68645f'),
  RUST = rgb('957d70'),
  RUST_DARK = rgb('77604f'),
  TAN = rgb('9f9078'),
  GIRDER = rgb('838a78'),
  UNDER = rgb('565350');
const GRANITE = rgb('9a9287'),
  COPING = rgb('aba498'),
  ASPHALT = rgb('63656a'),
  WALK = rgb('9d9c97'),
  BALLAST = rgb('6b645d'),
  RAIL = rgb('a09a92'),
  LINE = rgb('dcdad0'),
  YELLOW = rgb('d6b23e');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const lerp = (a, b, t) => a + (b - a) * t;
/** Height above the World's river of a height above sea level. */
const up = (abs) => abs - 4.7;

export const NORTH = -513,
  SOUTH = 477;
const ROAD = [[-513, 52], [-432, 52.7], [-353, 53.5], [-274, 54.3], [-186, 55.3], [-98, 56.1], [-49, 56.45], [0, 56.6], [49, 56.45], [98, 56.1], [186, 55.3], [274, 54.3], [353, 53.5], [432, 52.7], [477, 52.3]];
/** The road's surface at a station. */
export function deck(x) {
  const i = Math.max(1, ROAD.findIndex(([s]) => s >= x));
  const [a, b] = [ROAD[i - 1], ROAD[i]];
  return up(lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])));
}
/** The tops of the rails. */
export const track = (x) => deck(x) - 1;

/** Panel points of half a truss from the portal to the middle: station, top chord, bottom chord. */
const POINTS = [
  [431, 73, 49], [409.5, 76.2, 47.6], [391, 80.6, 45.4], [371.5, 85.6, 40.6], [349, 91.1, 35.6], [324, 97.5, 30], [298, 104.3, 23.7], [273.5, 110.2, 16.6],
  [248, 104.3, 21.9], [222, 99.3, 27.9], [196.5, 94.6, 33.8], [171, 89.5, 39.7], [150, 85.3, 44.6], [131.5, 80.8, 48.4], [117, 77, 50.2], [97.5, 71, 50.6],
  [73.1, 72.7, 50.8], [48.8, 79.5, 51.1], [24.4, 84.3, 51.4], [0, 86, 51.6],
].map(([x, t, b]) => [x, up(t), up(b)]);
const MAIN = 7,
  TIP = 15;
const SIDE = 13.4;

/** The paint of a member: grey on the northern arm, rust with tan patches on the rest. */
function paint(x, seed, detail) {
  if (x < -98) return seed % 5 === 0 && detail > 1 ? GREY_DARK : GREY;
  return detail > 0 && (seed * 7 + Math.round(Math.abs(x) / 24)) % 6 === 0 ? TAN : RUST;
}
const darker = (c) => c.map((v) => v * 0.62);

/** A member of a truss between two points of the plane z: `d` deep in the plane, `w` thick across it. */
function member(out, z, a, b, d, w, color, detail, { flatly = false, holes = true } = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
    n = [-t[1], t[0]];
  const p = (u, v, q) => [a[0] + t[0] * u + n[0] * v, a[1] + t[1] * u + n[1] * v, z + q];
  const h = d / 2,
    k = w / 2;
  if (detail === 3) {
    quad4(out, 'steel', p(0, -h, -k), p(0, -h, k), p(0, h, k), p(0, h, -k), color);
    quad4(out, 'steel', p(l, -h, k), p(l, -h, -k), p(l, h, -k), p(l, h, k), color);
  }
  for (const s of [-1, 1]) {
    const f = (u0, u1, v, q, c) => (s > 0 ? quad4(out, 'steel', p(u0, -v, q), p(u1, -v, q), p(u1, v, q), p(u0, v, q), c) : quad4(out, 'steel', p(u1, -v, -q), p(u0, -v, -q), p(u0, v, -q), p(u1, v, -q), c));
    f(0, l, h, k, color);
    if (!flatly) {
      if (s > 0) quad4(out, 'steel', p(0, h, k), p(l, h, k), p(l, h, -k), p(0, h, -k), color);
      else quad4(out, 'steel', p(l, -h, k), p(0, -h, k), p(0, -h, -k), p(l, -h, -k), color);
    }
    if (detail === 2 && holes && l > 9 && d > 0.9) f(1.6, l - 1.6, h * 0.4, k + 0.05, darker(color));
    if (detail === 3 && holes && l > 6 && d > 0.9) {
      const m = Math.max(2, Math.round((l - 2.4) / 2.7)),
        step = (l - 2.4) / m;
      for (const i of range(m)) f(1.2 + step * (i + 0.18), 1.2 + step * (i + 0.82), h * 0.42, k + 0.035, darker(color));
    }
  }
}
/** A bar across the bridge, or any bar in space. */
function bar(out, a, b, w, d, color) {
  const t = b.map((v, i) => v - a[i]),
    l = Math.hypot(...t);
  const flat = Math.hypot(t[0], t[2]);
  const u = [-t[2] / flat, 0, t[0] / flat],
    v = [(-t[1] * t[0]) / flat / l, flat / l, (-t[1] * t[2]) / flat / l];
  const at = (p, i, j) => p.map((q, k) => q + (u[k] * i * w) / 2 + (v[k] * j * d) / 2);
  const ring = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % 4];
    quad4(out, 'steel', at(a, ...p), at(b, ...p), at(b, ...q), at(a, ...q), color);
  });
}

/** One truss: both halves of the plane at z. */
function truss(out, z, detail) {
  for (const s of [-1, 1]) {
    const P = POINTS.map(([x, t, b]) => [s * x, t, b]);
    const thin = detail < 2;
    const put = (a, b, d, w, seed, more) => member(out, z, a, b, d, w, paint((a[0] + b[0]) / 2, seed, detail), detail, { flatly: thin, ...more });
    const T = (i) => [P[i][0], P[i][1]],
      B = (i) => [P[i][0], P[i][2]],
      // The node of the K, half-way up the traffic's clearance.
      M = (i) => [P[i][0], deck(P[i][0]) + (i > MAIN ? 8 : 8.6)];
    const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
    const last = P.length - 1;
    // Chords. The far view takes every third or fourth panel.
    const nodes = detail === 0 ? [0, 3, MAIN, 11, TIP, 17, last] : range(last + 1);
    nodes.slice(1).forEach((j, q) => {
      const i = nodes[q];
      if (!(i === TIP - 1 && j === TIP)) put(T(i), T(j), i < TIP ? 1.9 : 1.5, 1.7, i, { flatly: detail === 0 });
      put(B(i), B(j), i < TIP ? 2.2 : 1.6, 2.2, i + 3, { flatly: detail === 0 });
    });
    if (detail > 0) put(T(TIP - 1), T(TIP), 1.4, 1.5, 2);
    // Posts at the piers.
    put(B(MAIN), [P[MAIN][0], P[MAIN][1] + 0.6], 3.3, 2.8, 5, { flatly: detail === 0 });
    for (const i of detail === 0 ? [3, 11] : range(last).slice(1)) {
      if (i === MAIN) continue;
      put(B(i), T(i), i < TIP ? 1.45 : 1, i < TIP ? 1.4 : 1, i + 1, { holes: i < TIP });
    }
    put(B(last), T(last), 0.9, 0.9, 4, { holes: false });
    // The K's of the two arms, open towards the main pier.
    const panels = detail === 0 ? [[0, 3], [3, MAIN], [11, MAIN], [TIP, 11]] : range(TIP).map((i) => (i < MAIN ? [i, i + 1] : [i + 1, i]));
    for (const [a, b] of panels) {
      const i = Math.min(a, b);
      const foot = a === TIP ? B(a) : M(a);
      put(foot, T(b), 1.35, 1.2, i);
      if (a !== TIP && a !== 0) put(foot, B(b), 1.35, 1.2, i + 2);
      if (a === 0) put([P[0][0], P[0][1]], [P[1][0], deck(P[1][0]) + 0.5], 1.35, 1.2, 1);
      if (thin || a === 0 || a >= TIP - 2) continue;
      // Sub-struts that halve the panels.
      const half = mix(M(a), B(b), 0.5),
        high = mix(M(a), T(b), 0.5);
      put(half, M(b), 0.8, 0.8, i, { holes: false });
      put(half, [half[0], deck(half[0]) - 2.6], 0.6, 0.7, i, { holes: false });
      if (detail === 3) put(high, [P[b][0], high[1]], 0.6, 0.7, i, { holes: false });
    }
    if (detail > 1) for (const i of range(TIP - 1)) {
      put(M(i), M(i + 1), 0.7, 0.8, 0, { holes: false });
    }
    // The hung span: inclined end posts are its first top chord; diagonals fall towards the middle.
    for (let i = TIP; i < last; i++) {
      const [a, b] = [i, i + 1];
      if (i === TIP) {
        put(B(a), T(b), 1.5, 1.5, 3);
        if (detail > 1) put(mix(B(a), T(b), 0.5), B(b), 0.8, 0.8, 1, { holes: false });
        continue;
      }
      put(T(a), B(b), 1.1, 1, i);
      if (detail > 0) put(B(a), T(b), 0.75, 0.9, i + 1, { holes: false });
    }
  }
}

/** Bracing between the trusses: sway frames, struts and the lateral systems of both chords. */
function bracing(out, detail) {
  const q = SIDE - 0.7;
  for (const s of [-1, 1])
    POINTS.forEach(([X, t, b], i) => {
      const x = s * X;
      if (s < 0 && X === 0) return;
      const c = paint(x, i, 1),
        m = deck(x) + 8.6;
      const main = i === MAIN;
      if (i === 0 || (detail === 0 && !main)) return;
      if (i !== TIP) bar(out, [x, t - 0.4, -q], [x, t - 0.4, q], 0.9, 1.1, c);
      if (detail === 0) return;
      const tall = t - m;
      if (main) {
        const tiers = [m, m + 14, m + 28, t - 0.4],
          low = [b + 3, deck(x) - 4];
        tiers.slice(1).forEach((y, k) => {
          if (detail > 1) for (const e of [-1, 1]) bar(out, [x, tiers[k], -q * e], [x, y, q * e], 0.9, 0.9, c);
          bar(out, [x, tiers[k], -q], [x, tiers[k], q], 1, 1.2, c);
        });
        for (const e of [-1, 1]) bar(out, [x, low[0], -q * e], [x, low[1], q * e], 1.2, 1.2, c);
        bar(out, [x, low[0], -q], [x, low[0], q], 1.6, 1.8, c);
      } else if (detail > 1) {
        if (tall > 6 && i !== TIP) {
          bar(out, [x, m, -q], [x, m, q], 0.7, 0.9, c);
          const steps = tall > 30 ? 2 : 1;
          for (const k of range(steps)) for (const e of [-1, 1]) bar(out, [x, lerp(m, t - 0.6, k / steps), -q * e], [x, lerp(m, t - 0.6, (k + 1) / steps), q * e], 0.6, 0.6, c);
          if (steps > 1) bar(out, [x, lerp(m, t - 0.6, 0.5), -q], [x, lerp(m, t - 0.6, 0.5), q], 0.6, 0.6, c);
        }
        const room = deck(x) - 4.4 - b;
        if (room > 3) {
          bar(out, [x, b, -q], [x, b, q], 0.9, 1.1, c);
          if (room > 6) for (const e of [-1, 1]) bar(out, [x, b, -q * e], [x, deck(x) - 4.4, q * e], 0.7, 0.7, c);
        }
      }
      // Laterals in the planes of the chords, to the next panel point.
      const next = POINTS[i + 1];
      if (detail > 1 && next) {
        const X2 = s * next[0];
        if (i !== TIP && i !== TIP - 1) for (const e of [-1, 1]) bar(out, [x, t, -q * e], [X2, next[1], q * e], 0.55, 0.55, c);
        if (i < TIP - 2) for (const e of [-1, 1]) bar(out, [x, b, -q * e], [X2, next[2], q * e], 0.6, 0.6, c);
      }
    });
}

/** The portal over an anchor pier: two capped legs and a braced frame over the traffic. */
function portal(out, s, detail) {
  const x = s * 432.4,
    [, t, b] = POINTS[0];
  for (const z of [-SIDE, SIDE]) {
    abox(out, 'steel', [x - 1.35, b - 1, z - 1.35], [x + 1.35, t + 1, z + 1.35], GREY);
    if (detail === 0) continue;
    abox(out, 'steel', [x - 1.75, t + 1, z - 1.75], [x + 1.75, t + 2.1, z + 1.75], GREY, { bottom: true });
    if (detail === 3) for (const e of [-1, 1]) for (const y of [b + 1, b + 9, b + 15]) {
      quad4(out, 'steel', [x - e * 0.55, y, z + e * 1.39], [x + e * 0.55, y, z + e * 1.39], [x + e * 0.55, y + 4.4, z + e * 1.39], [x - e * 0.55, y + 4.4, z + e * 1.39], GREY_DARK);
    }
  }
  const low = deck(x) + 7.2,
    q = SIDE - 1.2;
  abox(out, 'steel', [x - 0.6, t - 1.4, -q], [x + 0.6, t + 0.4, q], GREY, { bottom: true });
  if (detail < 1) return;
  abox(out, 'steel', [x - 0.6, low, -q], [x + 0.6, low + 1.4, q], GREY, { bottom: true });
  const n = 3,
    step = (2 * q) / n;
  for (const i of range(n)) for (const e of [0, 1]) bar(out, [x, low + 1.2, -q + step * (i + e)], [x, t - 1.2, -q + step * (i + 1 - e)], 0.6, 0.6, GREY);
}

/** Road, footway and track with what carries them. */
function floor(out, detail) {
  const stations = detail === 0 ? [NORTH, -274, 0, 274, SOUTH] : detail === 1 ? [NORTH, -274, -98, 0, 98, 274, SOUTH] : [...new Set([NORTH, -472, ...POINTS.flatMap(([x]) => [-x, x]), 454, SOUTH])].sort((a, b) => a - b);
  const strip = (z0, z1, y0, y1, slot, color, h = 0) =>
    stations.slice(1).forEach((b, i) => {
      const a = stations[i];
      quad4(out, slot, [a, y0(a) + h, z0], [a, y1(a) + h, z1], [b, y1(b) + h, z1], [b, y0(b) + h, z0], color);
    });
  const wall = (z, y0, y1, slot, color, dir) =>
    stations.slice(1).forEach((q, i) => {
      const [a, b] = dir > 0 ? [stations[i], q] : [q, stations[i]];
      quad4(out, slot, [a, y0(a), z], [b, y0(b), z], [b, y1(b), z], [a, y1(a), z], color);
    });
  const at = (h) => (x) => deck(x) + h;
  const low = -3.3;
  // The road between its guards, the footway downstream, the track upstream.
  strip(-7.9, 1.5, at(0), at(0), 'road', ASPHALT);
  strip(-11.8, -8.3, at(0.15), at(0.15), 'road', WALK);
  strip(3.1, 9, at(-1.15), at(-1.15), 'road', BALLAST);
  strip(9, -11.8, at(low), at(low), 'steel', UNDER);
  wall(-11.8, at(low), at(0.15), 'steel', GIRDER, -1);
  wall(9, at(low), at(-1.15), 'steel', GIRDER, 1);
  // The cut ends over the abutments.
  for (const [x, s] of [[NORTH, -1], [SOUTH, 1]])
    for (const [z0, z1, h] of [[-11.8, 1.7, 0], [1.7, 9, -1.15]]) {
      const [a, b] = s > 0 ? [z1, z0] : [z0, z1];
      quad4(out, 'steel', [x, deck(x) + low, a], [x, deck(x) + low, b], [x, deck(x) + h, b], [x, deck(x) + h, a], UNDER);
    }
  if (detail === 0) {
    strip(-8.3, -7.9, at(0.15), at(0), 'road', WALK);
    strip(1.5, 3.1, at(0), at(-1.15), 'road', BALLAST);
  } else
    // Guards on both sides of the road, solid seen from afar.
    for (const [a, b, ya, yb] of [[-8.3, -7.9, 0.15, 0], [1.5, 1.9, 0, -1.15]]) {
      wall(a, at(ya), at(0.95), 'steel', GIRDER, -1);
      wall(b, at(yb), at(0.95), 'steel', GIRDER, 1);
      strip(a, b, at(0.95), at(0.95), 'steel', GIRDER);
    }
  if (detail > 0) strip(1.9, 3.1, at(-1.15), at(-1.15), 'road', BALLAST);
  if (detail < 2) return;
  for (const z of [5.3, 6.74]) {
    strip(z - 0.09, z + 0.09, at(-1), at(-1), 'steel', RAIL);
    if (detail === 3) for (const s of [-1, 1]) wall(z + 0.09 * s, at(-1.15), at(-1), 'steel', RUST_DARK, s);
  }
  for (const [z, c] of [[-7.55, LINE], [-3.35, YELLOW], [-3.05, YELLOW], [1.15, LINE]]) strip(z - 0.09, z + 0.09, at(0.02), at(0.02), 'road', c);
  // Railings: a rail along the footway and one beyond the track, with posts.
  for (const [z, h, y] of [[-11.7, 0.15, 1.35], [8.9, -1.15, 0.1]]) {
    for (const k of detail === 3 ? [1, 0.55] : [1]) {
      const m = at(lerp(h, y, k));
      strip(z - 0.06, z + 0.06, m, m, 'steel', GIRDER);
      wall(z - 0.06, (x) => m(x) - 0.1, m, 'steel', GIRDER, -1);
      wall(z + 0.06, (x) => m(x) - 0.1, m, 'steel', GIRDER, 1);
    }
    if (detail < 3) continue;
    const n = 247;
    for (const i of range(n + 1)) {
      const x = lerp(NORTH + 0.3, SOUTH - 0.3, i / n);
      for (const s of [-1, 1]) quad4(out, 'steel', [x - 0.08 * s, deck(x) + h, z + 0.05 * s], [x + 0.08 * s, deck(x) + h, z + 0.05 * s], [x + 0.08 * s, deck(x) + y, z + 0.05 * s], [x - 0.08 * s, deck(x) + y, z + 0.05 * s], GIRDER);
    }
  }
  // Floor beams out to the trusses, at the panel points and half-way.
  const xs = POINTS.map(([x]) => x);
  const all = detail === 3 ? xs.flatMap((x, i) => (i ? [x, (x + xs[i - 1]) / 2] : [x])) : xs;
  for (const x of [...new Set(all.flatMap((v) => [v, -v]))]) {
    const y = deck(x) + low;
    const reach = xs.includes(Math.abs(x)) ? SIDE : 11.8;
    abox(out, 'steel', [x - 0.35, y - 1.2, -reach], [x + 0.35, y + 0.05, reach], UNDER, { bottom: true, top: false });
    if (reach > 12 && detail === 3) {
      abox(out, 'steel', [x - 0.35, y + 0.05, -reach], [x + 0.35, y + 1.6, -11.8], UNDER);
      abox(out, 'steel', [x - 0.35, y + 0.05, 9], [x + 0.35, y + 1.6, reach], UNDER);
    }
  }
}

/** The deck trusses between the portals and the banks. */
function approaches(out, detail) {
  for (const [a, b] of [[NORTH + 0.4, -475], [-469, -434.6], [434.6, SOUTH - 0.6]]) {
    const n = Math.max(4, Math.round((b - a) / 5.6)),
      h = (b - a) / n;
    for (const z of [-9.8, 7]) {
      const y0 = (x) => deck(x) - 7.8,
        y1 = (x) => deck(x) - 3.4;
      const c = a < 0 ? GREY_DARK : RUST_DARK;
      if (detail < 2) {
        for (const s of [-1, 1]) {
          const [p, q] = s > 0 ? [a, b] : [b, a];
          quad4(out, 'steel', [p, y0(p), z + s * 0.4], [q, y0(q), z + s * 0.4], [q, y1(q), z + s * 0.4], [p, y1(p), z + s * 0.4], c);
        }
        quad4(out, 'steel', [a, y0(a), z - 0.4], [b, y0(b), z - 0.4], [b, y0(b), z + 0.4], [a, y0(a), z + 0.4], c);
        continue;
      }
      member(out, z, [a, y0(a)], [b, y0(b)], 0.8, 0.9, c, detail, { holes: false });
      for (const i of range(n)) {
        const x = a + i * h;
        for (const e of [0, 1]) member(out, z, [x + e * h, y0(x + e * h)], [x + (1 - e) * h, y1(x + (1 - e) * h)], 0.5, 0.6, c, detail, { holes: false });
        if (i) member(out, z, [x, y0(x)], [x, y1(x)], 0.5, 0.6, c, detail, { holes: false });
      }
    }
    if (detail > 1) for (const i of range(n + 1)) {
      const x = lerp(a + 0.3, b - 0.3, i / n);
      bar(out, [x, deck(x) - 7.8, -9.4], [x, deck(x) - 7.8, 6.6], 0.5, 0.6, UNDER);
    }
  }
}

/** A masonry pier: battered shaft, plinth and coping over a rectangle of half-sizes hx, hz at the top. */
function pier(out, [x, z], hx, hz, y0, y1, detail, { batter = 0.035, step } = {}) {
  const slope = (y) => (y1 - y) * batter;
  const at = (y, g = 0) => [x - hx - slope(y) - g, z - hz - slope(y) - g, x + hx + slope(y) + g, z + hz + slope(y) + g];
  const side = (ya, yb, g, color) => {
    const [a0, b0, a1, b1] = at(ya, g),
      [c0, d0, c1, d1] = at(yb, g);
    quad4(out, 'stone', [a0, ya, b1], [a1, ya, b1], [c1, yb, d1], [c0, yb, d1], color);
    quad4(out, 'stone', [a1, ya, b0], [a0, ya, b0], [c0, yb, d0], [c1, yb, d0], color);
    quad4(out, 'stone', [a1, ya, b1], [a1, ya, b0], [c1, yb, d0], [c1, yb, d1], color);
    quad4(out, 'stone', [a0, ya, b0], [a0, ya, b1], [c0, yb, d1], [c0, yb, d0], color);
  };
  const top = (y, g, color) => {
    const [a0, b0, a1, b1] = at(y, g);
    quad4(out, 'stone', [a0, y, b1], [a1, y, b1], [a1, y, b0], [a0, y, b0], color);
  };
  side(y0, y1, 0, GRANITE);
  top(y1, detail > 0 ? 0.45 : 0, COPING);
  if (detail === 0) return;
  const [a0, b0, a1, b1] = at(y1, 0.45);
  abox(out, 'stone', [a0, y1 - 1.1, b0], [a1, y1, b1], COPING, { bottom: true, top: false });
  if (step === undefined) return;
  side(y0, step, 0.7, GRANITE);
  top(step, 0.7, COPING);
}

function masonry(out, detail) {
  // Main piers in the river.
  for (const s of [-1, 1]) {
    pier(out, [s * 273.6, 0], 5.6, 24, -12, up(12), detail, { batter: 0.04, step: detail > 1 ? 1.2 : undefined });
    // Shoes under the posts.
    if (detail > 0) for (const z of [-SIDE, SIDE]) {
      abox(out, 'steel', [s * 273.5 - 3.6, up(12), z - 2.4], [s * 273.5 + 3.6, up(13.6), z + 2.4], paint(s * 273.5, 1, 0));
      abox(out, 'steel', [s * 273.5 - 2.2, up(13.6), z - 1.8], [s * 273.5 + 2.2, up(17.5), z + 1.8], paint(s * 273.5, 1, 0));
    }
    // Anchor piers: a wall between two broader ends.
    const [x, top] = [s * 429.9, up(45.6)];
    if (detail < 2) pier(out, [x, 0], 4.4, 19.8, -6, top, detail);
    else {
      pier(out, [x, 0], 3.5, 9.6, -6, top - 1.4, detail, { batter: 0.02 });
      for (const z of [-14.4, 14.4]) pier(out, [x, z], 4.4, 5.4, -6, top, detail, { step: up(12) });
    }
    for (const z of detail > 0 ? [-SIDE, SIDE] : []) abox(out, 'stone', [s * 432.4 - 2.1, top, z - 2.1], [s * 432.4 + 2.1, up(48.4), z + 2.1], GRANITE);
  }
  // The pier on the northern bank and the abutments.
  pier(out, [-472, -1.4], 2.3, 11, -2, up(44), detail);
  for (const [x, s, foot] of [[-514.4, -1, 28], [478.4, 1, 30]]) {
    const y = deck(s < 0 ? NORTH : SOUTH);
    if (detail === 0) {
      abox(out, 'stone', [x - 1.45, foot, -14.2], [x + 1.45, y - 1.3, 11.6], GRANITE);
      continue;
    }
    abox(out, 'stone', [x - 1.45, foot, -14.2], [x + 1.45, y - 0.12, 2.4], GRANITE);
    abox(out, 'stone', [x - 1.45, foot, 2.4], [x + 1.45, y - 1.3, 11.6], GRANITE);
    for (const [z0, z1, h] of [[-14.2, -12, 1.1], [9.4, 11.6, 0]]) abox(out, 'stone', [x - 1.45, y + (h ? -0.12 : -1.3), z0], [x + 1.45, y + h, z1], COPING);
  }
}

function build(out, detail) {
  for (const z of [-SIDE, SIDE]) truss(out, z, detail);
  bracing(out, detail);
  for (const s of [-1, 1]) portal(out, s, detail);
  floor(out, detail);
  approaches(out, detail);
  masonry(out, detail);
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

