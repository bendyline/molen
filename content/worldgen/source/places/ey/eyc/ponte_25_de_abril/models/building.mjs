/**
 * Ponte 25 de Abril (Steinman, Boynton, Gronquist & London, 1966; railway deck and second pair of cables 1999), Lisbon:
 * a red suspension bridge over the Tagus with a main span of 1,013 m. Two steel towers 190 m high, each of two fluted
 * legs with five X braces, carry four main cables, one pair above the other; their ropes hold the panel points of a
 * Warren truss 10.7 m deep in turn, six lanes on top of it and two tracks inside. The truss runs from the anchorage at
 * Almada to Pilar 7 at Alcantara; from there a white concrete viaduct with haunched girders and twin columns takes the
 * road, and a red steel girder between the columns the railway, over Alcantara up to Alvito.
 *
 * Frame (footprint.json): origin at the middle between the towers, +X north (to Lisbon), +Z east, Y above sea level.
 * Everything along the road is placed by `at(x, u, dy)`: `x` is the station, `u` the offset to the right (east) of the
 * centreline, which bends east on the viaduct, `dy` the height over the road. `rat(x, u, dy)` is the same for the
 * railway. The model's road ends at S0 and S1.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */

import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
};

const RED = rgb('c1412f'),
  RED_LIGHT = rgb('cb4d39'),
  RED_SHADE = rgb('a53a2b'),
  CABLE = rgb('b43c2c'),
  HANGER = rgb('9a4a40');
const TRUSS = rgb('b07368'),
  WEB = rgb('ba8278'),
  FLOOR = rgb('80423b'),
  FASCIA = rgb('9c4639'),
  SOFFIT = rgb('5b3834'),
  GIRDER = rgb('a03a33'),
  DUCT = rgb('c98474');
const WHITE = rgb('d8d5cb'),
  WHITE_SHADE = rgb('c4c0b5'),
  UNDER = rgb('aaa599'),
  PLINTH = rgb('cfccc2'),
  BAND = rgb('2c2b2b');
const ROAD = rgb('595a5e'),
  GRATING = rgb('66686b'),
  TRACK = rgb('8a857c'),
  RAILS = rgb('6a5a50'),
  LINE = rgb('e6e5df'),
  BARRIER = rgb('a08c69'),
  LAMP = rgb('b9bcbc'),
  GLASS = rgb('6f8791'),
  FIN = rgb('a7adaf'),
  DARK = rgb('2b2523');

/** Ends of the model's road: the viaduct is drawn to Alvito, both ends about 10 m short of the mapped bridge's. */
export const S0 = -1121,
  S1 = 2068;
const TOWER = 507.1,
  BENT = 991, // piers 2 and 5, where the cables bend
  WALL = 1195, // middle of pier 7
  CABLE_Z = 11.9,
  TRUSS_Z = 10;
/** Smooth curve through [x, value] knots. */
function through(knots) {
  const slope = (k) => {
    if (k === 0 || k === knots.length - 1) {
      const [a, b] = k === 0 ? [knots[0], knots[1]] : [knots.at(-2), knots.at(-1)];
      return (b[1] - a[1]) / (b[0] - a[0]);
    }
    const [a, b, c] = [knots[k - 1], knots[k], knots[k + 1]];
    const [p, q] = [(b[1] - a[1]) / (b[0] - a[0]), (c[1] - b[1]) / (c[0] - b[0])];
    return (p * (c[0] - b[0]) + q * (b[0] - a[0])) / (c[0] - a[0]);
  };
  return (x) => {
    let i = 1;
    while (i < knots.length - 1 && knots[i][0] < x) i++;
    const [a, b] = [knots[i - 1], knots[i]],
      w = b[0] - a[0],
      q = Math.min(1, Math.max(0, (x - a[0]) / w)),
      [m0, m1] = [slope(i - 1) * w, slope(i) * w];
    const c2 = 3 * (b[1] - a[1]) - 2 * m0 - m1,
      c3 = 2 * (a[1] - b[1]) + m0 + m1;
    return { value: a[1] + m0 * q + c2 * q * q + c3 * q * q * q, slope: (m0 + 2 * c2 * q + 3 * c3 * q * q) / w };
  };
}
const HEIGHT = through([[S0, 70.2], [-1088, 71.5], [-991, 75], [-750, 79.2], [-507, 82], [0, 82.8], [507, 82], [750, 79.2], [991, 75], [1093, 73.6], [1195, 72], [1273, 69.9], [1347, 67.4], [1424, 65], [1499, 62.7], [1573, 60.3], [1641.5, 58.1], [1711, 55.8], [1777, 53.5], [1844, 51.2], [1912, 48.9], [1980, 46.6], [2004, 45.7], [2041, 44.5], [S1, 43.6]]);
const MIDDLE = through([[1100, 0], [1200, 0], [1273, 1.3], [1347, 3.9], [1424, 11.8], [1499, 26], [1573, 46.5], [1641.5, 73.4], [1711, 102], [1777, 136.6], [1844, 171], [1912, 205.7], [1980, 240.9], [2004, 254], [2041, 271.1], [2079, 283.4]]);
const TRACKS = through([[1844, 171], [1912, 205.7], [1980, 240.8], [2004, 253.6], [2025.5, 270.1], [2041, 283.2], [2055, 294.9]]);
const TRACK_HEIGHT = through([[1573, 50.3], [1641.5, 48.1], [1711, 45.8], [1777, 43.8], [1844, 41.9], [1912, 40.2], [1980, 38.9], [2004, 38.7], [2025, 39.4], [2041, 40.4], [2055, 41.5]]);
const bend = (line, x) => (x < 1100 ? { value: 0, slope: 0 } : line(x));
const beside = (line, x, y, u) => {
  const { value, slope } = bend(line, x),
    n = Math.hypot(1, slope);
  return [x - (u * slope) / n, y, value + u / n];
};
/** Road height at the centreline. */
export const deck = (x) => HEIGHT(x).value;
/** The point `u` to the right of the centreline at station x, `dy` over the road. */
export const at = (x, u, dy = 0) => beside(MIDDLE, x, deck(x) + dy, u);
/** Height of the rails: 10 m under the road, until they come up to the ground beside it at Alvito. */
export const tracks = (x) => (x < 1700 ? deck(x) - 10 : TRACK_HEIGHT(x).value);
/** The same as `at` for the railway. */
export const rat = (x, u, dy = 0) => beside(x < 1900 ? MIDDLE : TRACKS, x, tracks(x) + dy, u);
/** Ends of the railway in the model: the mouth of the tunnel at Almada, the ground at Alvito. */
export const R0 = -1089,
  R1 = 2052;

/** Main cables, upper and lower: height on the towers, at midspan and on piers 2 and 5; [x, y, z] of both ends. */
const CABLES = [
  { saddle: 187.6, low: 87.9, knee: 79.8, ends: [[-1092, 61, 12.4], [1247, 26.2, 28.8]] },
  { saddle: 182.2, low: 83.4, knee: 75.4, ends: [[-1092, 55.4, 12.4], [1192, 31.4, 12.8]] },
];
function cable({ saddle, low, knee, ends }, x) {
  const d = Math.abs(x);
  if (d <= TOWER) return low + (saddle - low) * (x / TOWER) ** 2;
  if (d <= BENT) {
    const span = BENT - TOWER,
      t = (d - TOWER) / span;
    return saddle + (knee - saddle) * t - ((saddle - low) / TOWER ** 2) * span * span * t * (1 - t);
  }
  const [end, y] = ends[x < 0 ? 0 : 1];
  return knee + ((y - knee) * (d - BENT)) / (Math.abs(end) - BENT);
}
const cableZ = ({ ends }, x) => {
  const [end, , z] = ends[x < 0 ? 0 : 1];
  return CABLE_Z + ((z - CABLE_Z) * Math.max(0, Math.abs(x) - BENT)) / (Math.abs(end) - BENT);
};
/** Panel points of the truss by number; the diagonals meet the top chord at the even ones. */
const FIRST = -95,
  LAST = 104;
const node = (i) => {
  const n = Math.abs(i),
    d = n <= 44 ? n * 11.51 : n <= 86 ? 506.44 + (n - 44) * 11.537 : BENT + (n - 86) * 10.96;
  return i < 0 ? -d : d;
};
/** Piers of the viaduct: [station, ground, depth of the girder over it]. */
const PIERS = [[1273, 13, 4.7], [1348, 12, 4.7], [1424, 14, 4.7], [1499, 18, 4.7], [1572.5, 26, 4.7], [1641.5, 28, 4.6], [1711, 26, 4.5], [1777, 30, 4.3], [1844, 30, 4], [1912, 30, 3.6], [1980, 33, 3]];
const line = (a, b, step) => {
  const n = Math.max(1, Math.round(Math.abs(b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};
/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    v = c.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  fan(out, key, n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? [...points].reverse() : points, color);
}
const middle = (ring) => ring.reduce((m, p) => m.map((v, i) => v + p[i] / ring.length), [0, 0, 0]);
/** A convex solid through rings of equal length, each face turned away from the axis between the rings. */
function solid(out, key, rings, color, { top = true, bottom = false } = {}) {
  for (let j = 1; j < rings.length; j++) {
    const [a, b] = [rings[j - 1], rings[j]];
    const [p, q] = [middle(a), middle(b)];
    for (let i = 0; i < a.length; i++) {
      const k = (i + 1) % a.length;
      const dir = [0, 1, 2].map((m) => (a[i][m] + a[k][m]) / 2 - p[m] + (b[i][m] + b[k][m]) / 2 - q[m]);
      const quad = [a[i], a[k], b[k], b[i]].filter((v, n, all) => n === 0 || v.some((w, m) => Math.abs(w - all[n - 1][m]) > 1e-6));
      face(out, key, quad, dir, color);
    }
  }
  const [first, last] = [rings[0], rings.at(-1)];
  const axis = middle(last).map((v, i) => v - middle(first)[i]);
  if (bottom) face(out, key, first, axis.map((v) => -v), color);
  if (top) face(out, key, last, axis, color);
}
/** A thin sheet seen from both sides. */
function sheet(out, key, points, color) {
  fan(out, key, points, color);
  fan(out, key, [...points].reverse(), color);
}
/** A closed member along the road: `corners(x)` gives [dy, u] clockwise seen from the negative end with +Z to the
 * right, `looks[i]` the [surface, color] of the side from corner i to the next, or null where it stays open. */
function tube(out, xs, corners, looks) {
  const rings = xs.map((x) => corners(x).map(([dy, u]) => at(x, u, dy)));
  for (let i = 1; i < rings.length; i++)
    looks.forEach((look, k) => {
      if (!look) return;
      const m = (k + 1) % looks.length;
      fan(out, look[0], [rings[i - 1][k], rings[i - 1][m], rings[i][m], rings[i][k]], look[1]);
    });
}
/** Section of the girder from its right half, listed from the middle below to the middle above. */
const mirrored = (half) => [...half.map(([y, u]) => [y, -u]), ...[...half].reverse()];
/** A box along the road from station a to b, between offsets u0 and u1 and heights y0 and y1 over the road. */
function block(out, key, a, b, u0, u1, y0, y1, color, options) {
  const ring = (y) => [at(a, u0, y), at(b, u0, y), at(b, u1, y), at(a, u1, y)];
  solid(out, key, [ring(y0), ring(y1)], color, options);
}
/** End faces of a member: convex pieces [dy, u] of its section at station x, looking along `dir`. */
function cap(out, x, dir, pieces, [key, color]) {
  for (const piece of pieces) face(out, key, piece.map(([dy, u]) => at(x, u, dy)), [dir, 0, 0], color);
}

/** A straight member of four sides from p to q; `h` is half its depth in the upright plane through it, `w` half its width. */
function bar(out, key, p, q, h, w, color) {
  const d = q.map((v, i) => v - p[i]),
    flat = Math.hypot(d[0], d[2]),
    n = Math.hypot(flat, d[1]);
  const side = flat < 1e-6 ? [0, 0, 1] : [-d[2] / flat, 0, d[0] / flat],
    up = flat < 1e-6 ? [1, 0, 0] : [(-d[1] * d[0]) / flat / n, flat / n, (-d[1] * d[2]) / flat / n];
  const ring = (c) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => c.map((v, i) => v + a * h * up[i] + b * w * side[i]));
  solid(out, key, [ring(p), ring(q)], color, { top: false });
}
/** The same as a flat strip seen from both sides, for the far levels. */
function strip(out, key, p, q, h, color) {
  const d = q.map((v, i) => v - p[i]),
    flat = Math.hypot(d[0], d[2]),
    n = Math.hypot(flat, d[1]);
  const up = flat < 1e-6 ? [h, 0, 0] : [(-h * d[1] * d[0]) / flat / n, (h * flat) / n, (-h * d[1] * d[2]) / flat / n];
  const move = (c, s) => c.map((v, i) => v + s * up[i]);
  sheet(out, key, [move(p, -1), move(q, -1), move(q, 1), move(p, 1)], color);
}
/** A closed member along the railway, as `tube` along the road. */
function trackTube(out, xs, corners, looks) {
  const rings = xs.map((x) => corners(x).map(([dy, u]) => rat(x, u, dy)));
  for (let i = 1; i < rings.length; i++)
    looks.forEach((look, k) => {
      if (!look) return;
      const m = (k + 1) % looks.length;
      fan(out, look[0], [rings[i - 1][k], rings[i - 1][m], rings[i][m], rings[i][k]], look[1]);
    });
}
const box = (out, key, x, y, z, a, b, c, color, options) => {
  const ring = (h) => [[x - a, h, z - c], [x + a, h, z - c], [x + a, h, z + c], [x - a, h, z + c]];
  solid(out, key, [ring(y), ring(b)], color, options);
};

const ZONES = [[S0, -1088, 12, 330, 330, 40, 40], [-1088, WALL, 10.55, 330, 165, 82, 41], [WALL, S1, 12, 220, 76, 38, 19]];
/** Half the width of the road: narrow on the truss, wider on the viaduct and the anchorage. */
const half = (x) => (x < -1088 || x > WALL ? 12 : 10.55);
const ends = [...PIERS.map(([x]) => x), 2056];
function stations(a, b, step) {
  const marks = [a, b, ...[-TOWER, 0, TOWER, -BENT, BENT, ...(step < 200 ? ends : [1348, 1499, 1641.5, 1777, 1912])].filter((x) => x > a + 1 && x < b - 1)].sort((p, q) => p - q);
  const out = [a];
  for (let i = 1; i < marks.length; i++) out.push(...line(marks[i - 1], marks[i], step).slice(1));
  return out;
}
/** Depth of the viaduct's girder: arched between the piers. */
function depth(x) {
  const rows = [[WALL, 0, 5], ...PIERS, [2056, 0, 1.7], [S1, 0, 1.7]];
  let i = 1;
  while (i < rows.length - 1 && rows[i][0] < x) i++;
  const [[a, , p], [b, , q]] = [rows[i - 1], rows[i]],
    t = (x - a) / (b - a),
    over = p + (q - p) * t;
  return over - 4 * t * (1 - t) * Math.max(0, over - 2.3);
}

function roadway(out, detail) {
  const top = ['road', ROAD],
    edge = ['steel', FASCIA],
    white = ['concrete', WHITE],
    under = ['concrete', UNDER];
  for (const [n, [a, b, h, ...steps]] of ZONES.entries()) {
    const xs = stations(a, b, steps[detail]);
    if (n === 1) {
      if (detail < 2) tube(out, xs, () => mirrored([[-1, h], [0, h]]), [edge, top, edge, ['steel', SOFFIT]]);
      else tube(out, xs, () => mirrored([[-1, h], [0, h], [0, 3.5]]), [edge, top, ['road', GRATING], top, edge, ['steel', SOFFIT]]);
      continue;
    }
    if (n === 0) tube(out, xs, () => mirrored([[-1, h], [0, h]]), [white, top, white, null]);
    else if (detail === 0) tube(out, xs, () => mirrored([[-3.4, 8.4], [0, h]]), [white, top, white, under]);
    else if (detail === 1) tube(out, xs, (x) => mirrored([[-depth(x), 8.3], [-0.9, h], [0, h]]), [under, white, top, white, under, under]);
    else tube(out, xs, (x) => mirrored([[-depth(x), 8.3], [-1.25, 8.6], [-0.75, h], [0, h]]), [white, under, white, top, white, under, white, under]);
  }
  cap(out, S0, -1, [mirrored([[-1, 12], [0, 12]])], white);
  cap(out, S1, 1, detail < 2 ? [mirrored([[-3.4, 8.4], [0, 12]])] : [mirrored([[-1.7, 8.3], [-1.25, 8.6]]), mirrored([[-1.25, 8.6], [-0.75, 12], [0, 12]])], white);
}

/** Markings, barriers, railings and lamps. */
function fittings(out, detail) {
  if (detail === 0) return;
  const flat = (x0, x1, u, w) => fan(out, 'paint', [at(x0, u + w, 0.05), at(x1, u + w, 0.05), at(x1, u - w, 0.05), at(x0, u - w, 0.05)], LINE);
  for (const [n, [a, b, h, ...steps]] of ZONES.entries()) {
    const xs = stations(a, b, steps[detail]);
    const color = n === 0 ? BARRIER : FASCIA;
    const strips = (u, y0, y1, c) => {
      for (let i = 1; i < xs.length; i++) sheet(out, 'steel', [at(xs[i - 1], u, y0), at(xs[i], u, y0), at(xs[i], u, y1), at(xs[i - 1], u, y1)], c);
    };
    const rail = (u, y, t, d, c) => tube(out, xs, () => [[y, u - d], [y + t, u - d], [y + t, u + d], [y, u + d]], Array.from({ length: 4 }, () => ['steel', c]));
    if (detail === 1) {
      if (n) for (const s of [-1, 1]) strips(s * (h - 0.1), 0, 1.2, color);
      continue;
    }
    const w = detail === 3 ? 0.08 : 0.14;
    for (const s of [-1, 1]) {
      for (const u of n === 1 ? [0.6, 9.75] : [0.9, 10.4]) for (let i = 1; i < xs.length; i++) flat(xs[i - 1], xs[i], s * u, w);
      if (detail === 2) {
        if (n) for (const [y0, y1] of [[0.34, 0.56], [1.02, 1.26]]) strips(s * (h - 0.1), y0, y1, color);
        strips(s * (h - 0.55), 0.42, 0.8, BARRIER);
      } else {
        if (n) {
          for (const y of [0.24, 0.66]) strips(s * (h - 0.1), y, y + 0.1, color);
          rail(s * (h - 0.1), 1.12, 0.12, 0.06, color);
        }
        rail(s * (h - 0.55), 0.46, 0.32, 0.06, BARRIER);
        rail(s * 0.28, 0.46, 0.32, 0.06, BARRIER);
      }
    }
    if (detail === 2) strips(0, 0.35, 0.8, BARRIER);
    if (n && detail === 3)
      for (let x = a + 1.5; x < b - 1; x += 9)
        for (const s of [-1, 1]) {
          const k = 0.08;
          sheet(out, 'steel', [at(x - k, s * (h - 0.1), -0.3), at(x + k, s * (h - 0.1), -0.3), at(x + k, s * (h - 0.1), 1.14), at(x - k, s * (h - 0.1), 1.14)], color);
        }
  }
  if (detail === 1) return;
  const [dash, gap] = detail === 3 ? [5, 12] : [12, 26];
  for (let x = S0 + 4; x + dash < S1 - 2; x += dash + gap) for (const u of [-6.75, -3.65, 3.65, 6.75]) flat(x, x + dash, u, detail === 3 ? 0.08 : 0.14);
  const pace = detail === 3 ? 46.04 : 138.12;
  for (let x = -1100; x < S1 - 4; x += pace)
    for (const s of [-1, 1]) {
      const h = half(x) + (Math.abs(Math.abs(x) - TOWER) < 5 ? 30 : 0);
      if (h > 20 || Math.abs(x - WALL) < 8) continue;
      const r = detail === 3 ? 0.11 : 0.18;
      const post = (y, k) => [at(x - k, s * h - k, y), at(x + k, s * h - k, y), at(x + k, s * h + k, y), at(x - k, s * h + k, y)];
      solid(out, 'paint', [post(-0.6, r), post(8.6, r * 0.7)], LAMP, { top: false });
      const arm = (u, y, k, t) => [at(x - k, s * u, y - t), at(x + k, s * u, y - t), at(x + k, s * u, y + t), at(x - k, s * u, y + t)];
      solid(out, 'paint', [arm(h, 8.5, r * 0.6, r * 0.6), arm(h - 1.9, 9.1, r * 0.5, r * 0.5)], LAMP, { top: false });
      if (detail === 3) solid(out, 'paint', [arm(h - 1.7, 9.1, 0.18, 0.09), arm(h - 2.6, 9.15, 0.18, 0.05)], LAMP, { bottom: true });
    }
}

const TOP = -1.9, // middle of the chords under the road
  BOTTOM = -12.1;
function truss(out, detail) {
  const P = (i, dy, z) => [node(i), deck(node(i)) + dy, z];
  if (detail === 0) {
    tube(out, stations(node(FIRST), node(LAST), 330), () => mirrored([[BOTTOM - 0.5, 9], [BOTTOM + 2, 9]]), [['steel', TRUSS], ['steel', TRACK], ['steel', TRUSS], ['steel', SOFFIT]]);
    for (let i = -92; i < 100; i += 12) {
      strip(out, 'steel', P(i, -3, 0), P(i + 6, BOTTOM + 2, 0), 1.6, TRUSS);
      strip(out, 'steel', P(i + 6, BOTTOM + 2, 0), P(i + 12, -3, 0), 1.6, TRUSS);
    }
    return;
  }
  const xs = stations(node(FIRST), node(LAST), [0, 165, 82, 41][detail]);
  const chord = (z, dy, h, w) => tube(out, xs, () => [[dy - h, z - w], [dy + h, z - w], [dy + h, z + w], [dy - h, z + w]], Array.from({ length: 4 }, () => ['steel', TRUSS]));
  for (const s of [-1, 1]) {
    const z = s * TRUSS_Z;
    chord(z, TOP, 0.42, detail === 1 ? 0.4 : 0.32);
    chord(z, BOTTOM, 0.42, detail === 1 ? 0.4 : 0.32);
    if (detail === 1) {
      for (let i = -94; i < LAST; i += 4) {
        strip(out, 'steel', P(i, TOP, z), P(i + 2, BOTTOM, z), 0.7, WEB);
        strip(out, 'steel', P(i + 2, BOTTOM, z), P(Math.min(LAST, i + 4), TOP, z), 0.7, WEB);
      }
      continue;
    }
    for (let i = FIRST; i <= LAST; i++) {
      const even = i % 2 === 0;
      if (i < LAST) {
        const [p, q] = even ? [P(i, TOP, z), P(i + 1, BOTTOM, z)] : [P(i, BOTTOM, z), P(i + 1, TOP, z)];
        if (detail === 3) bar(out, 'steel', p, q, 0.34, 0.27, WEB);
        else strip(out, 'steel', p, q, 0.42, WEB);
      }
      if (detail === 3) {
        bar(out, 'steel', P(i, BOTTOM, z), P(i, TOP, z), 0.2, 0.25, TRUSS);
        // The plates where the members meet.
        const [x, y] = P(i, even ? TOP : BOTTOM, z),
          d = even ? -1 : 1;
        for (const e of [-1, 1]) face(out, 'steel', [[x - 1.15, y, z + e * 0.35], [x + 1.15, y, z + e * 0.35], [x + 0.7, y + d * 1.3, z + e * 0.35], [x - 0.7, y + d * 1.3, z + e * 0.35]], [0, 0, e], TRUSS);
      } else if (![44, 86].includes(Math.abs(i))) strip(out, 'steel', P(i, BOTTOM, z + s * 0.08), P(i, TOP, z + s * 0.08), 0.28, TRUSS);
    }
  }
  if (detail === 1) return;
  // Cross-beams under the road and the railway, knee braces and the wind bracing between the bottom chords.
  for (let i = FIRST; i <= LAST; i++) {
    const across = (dy, h, w, color) => (detail === 3 ? bar(out, 'steel', P(i, dy, -TRUSS_Z), P(i, dy, TRUSS_Z), h, w, color) : strip(out, 'steel', P(i, dy, -TRUSS_Z), P(i, dy, TRUSS_Z), h, color));
    if (detail === 3) across(-1.65, 0.65, 0.18, FLOOR);
    across(-11.6, 0.65, 0.18, FLOOR);
    if (detail < 3) continue;
    for (const s of [-1, 1]) bar(out, 'steel', P(i, -5.6, s * TRUSS_Z), P(i, -2, s * 5.2), 0.16, 0.16, FLOOR);
    if (i === LAST) continue;
    const [a, b] = i % 2 ? [-1, 1] : [1, -1];
    const y = BOTTOM - 0.25;
    const under = (za, zb) => {
      const [p, q] = [P(i, y, za * TRUSS_Z), P(i + 1, y, zb * TRUSS_Z)];
      sheet(out, 'steel', [[p[0] - 0.22, p[1], p[2]], [p[0] + 0.22, p[1], p[2]], [q[0] + 0.22, q[1], q[2]], [q[0] - 0.22, q[1], q[2]]], TRUSS);
    };
    under(a, b);
  }
}

/** The railway: a slab inside the truss, then a steel girder between the columns of the viaduct, last a low bank. */
function railway(out, detail) {
  const slab = ['concrete', TRACK],
    side = ['steel', FLOOR],
    web = ['steel', GIRDER],
    dark = ['steel', SOFFIT],
    white = ['concrete', WHITE_SHADE];
  const from = 1201,
    bank = 2004;
  if (detail === 0) {
    trackTube(out, [from, 1424, 1573, 1711, R1], () => mirrored([[-2.6, 3.6], [0, 3.6]]), [web, slab, web, dark]);
    return;
  }
  const pace = [0, 150, 76, 38][detail];
  const inner = stations(R0, from, pace),
    outer = stations(from, bank, pace),
    last = line(bank, R1, detail === 1 ? 48 : 8);
  if (detail > 1) trackTube(out, inner, () => mirrored([[-0.55, 4.1], [0, 4.1]]), [side, slab, side, dark]);
  trackTube(out, outer, () => mirrored(detail === 1 ? [[-2.6, 3.4], [0, 4.1]] : [[-2.6, 3.2], [-0.62, 3.2], [-0.55, 4.1], [0, 4.1]]), detail === 1 ? [web, slab, web, dark] : [web, dark, white, slab, white, dark, web, dark]);
  trackTube(out, last, () => mirrored([[-6, 4.5], [0.5, 4.5], [0.5, 4.1], [0, 4.1]]), [white, white, white, slab, white, white, white, null]);
  for (const [x, dir] of [[bank, -1], [R1, 1]]) face(out, 'concrete', mirrored([[-6, 4.5], [0, 4.5]]).map(([dy, u]) => rat(x, u, dy)), [dir, 0, 0], WHITE_SHADE);
  if (detail === 1) return;
  const xs = [...outer, ...last.slice(1)];
  const strips = (list, u, y0, y1, color) => {
    for (let i = 1; i < list.length; i++) sheet(out, 'steel', [rat(list[i - 1], u, y0), rat(list[i], u, y0), rat(list[i], u, y1), rat(list[i - 1], u, y1)], color);
  };
  for (const s of [-1, 1]) {
    strips(outer, s * 4, 0, 0.75, DUCT);
    strips(outer, s * 4, 1.05, 1.17, GIRDER);
    strips(inner, s * 4, 0.95, 1.12, FLOOR);
  }
  // The rails of both tracks.
  for (const list of detail === 3 ? [inner, xs] : [xs])
    for (const u of [-2.9, -1.3, 1.3, 2.9])
      for (let i = 1; i < list.length; i++) {
        const [p, q] = [list[i - 1], list[i]],
          w = detail === 3 ? 0.06 : 0.09;
        fan(out, 'steel', [rat(p, u + w, 0.12), rat(q, u + w, 0.12), rat(q, u - w, 0.12), rat(p, u - w, 0.12)], RAILS);
      }
  // Masts of the overhead line on brackets beside the girder, and the bracing under it.
  for (let x = 1228; x < 1990; x += detail === 3 ? 37.4 : 74.8) {
    const post = (u0, u1, y0, y1, k, color) => {
      const ring = (y) => [rat(x - k, u0, y), rat(x + k, u0, y), rat(x + k, u1, y), rat(x - k, u1, y)];
      solid(out, 'steel', [ring(y0), ring(y1)], color, { bottom: true });
    };
    post(-5.2, -4.1, -0.5, 1, 1.3, DUCT);
    post(-4.75, -4.55, 0.95, 5, 0.1, GIRDER);
    post(-4.7, -1.4, 4.75, 4.9, 0.05, GIRDER);
  }
  if (detail < 3) return;
  for (let x = 1204; x < 1998; x += 6)
    for (const [a, b] of [[-3.1, 3.1], [3.1, -3.1]]) face(out, 'steel', [rat(x - 0.15, a, -2.64), rat(x + 0.15, a, -2.64), rat(x + 6.15, b, -2.64), rat(x + 5.85, b, -2.64)], [0, -1, 0], TRUSS);
}

function cables(out, detail) {
  const radius = [1.1, 0.55, 0.36, 0.31][detail],
    sides = [3, 3, 5, 6][detail];
  const rope = (list, height, side) => {
    const rings = list.map((x, i) => {
      const e = i === list.length - 1 ? -0.4 : 0.4,
        rise = (height(x + e) - height(x)) / e,
        n = Math.hypot(1, rise);
      return Array.from({ length: sides }, (_, k) => {
        const w = (2 * Math.PI * (k + 0.5)) / sides,
          r = radius * Math.cos(w);
        return [x - (rise / n) * r, height(x) + r / n, side(x) - radius * Math.sin(w)];
      });
    });
    solid(out, 'paint', rings, CABLE, { top: false });
  };
  const steps = [[170, 245], [79, 121], [60, 69], [28.2, 37.3]][detail];
  for (const [n, c] of (detail === 0 ? CABLES.slice(0, 1) : CABLES).entries())
    for (const s of [-1, 1]) {
      const [height, side] = [(x) => cable(c, x) - (detail === 0 ? 2.5 : 0), (x) => s * cableZ(c, x)];
      for (const list of [line(-TOWER, TOWER, steps[0]), line(-BENT, -TOWER, steps[1]), line(TOWER, BENT, steps[1]), [c.ends[0][0], -BENT], [BENT, c.ends[1][0]]]) rope(list, height, side);
      if (detail === 0) continue;
      const pace = detail === 1 ? 8 : 2,
        foot = n ? -6.2 : TOP;
      for (let i = -84 + (n ? 1 : 0) + (detail === 1 && n ? 4 : 0); i <= 84; i += pace) {
        if (Math.abs(i) === 44) continue;
        const x = node(i),
          [y0, y1] = [deck(x) + foot, height(x) - radius * 0.7],
          z = side(x);
        if (detail < 3) {
          const r = detail === 1 ? 0.22 : 0.13;
          sheet(out, 'steel', [[x - r, y0, z], [x + r, y0, z], [x + r, y1, z], [x - r, y1, z]], HANGER);
          continue;
        }
        for (const e of [-0.24, 0.24]) {
          const ring = (h) => [[x + e - 0.05, h, z + 0.045], [x + e + 0.05, h, z + 0.045], [x + e, h, z - 0.06]];
          solid(out, 'steel', [ring(y0), ring(y1)], HANGER, { top: false });
        }
        // The band on the cable, and the bracket on the truss that holds the ropes.
        const rise = (height(x + 0.3) - height(x - 0.3)) / 0.6;
        const band = (d) => [[-0.37, 0.37], [0.37, 0.37], [0.2, -0.5], [-0.2, -0.5]].map(([p, q]) => [x + d, height(x) + q + d * rise, z + p]);
        solid(out, 'paint', [band(-0.42), band(0.42)], RED_SHADE, { bottom: true });
        sheet(out, 'steel', [[x, y0 - 0.45, s * 10.3], [x, y0 + 0.05, s * 12.15], [x, y0 + 0.35, s * 12.15], [x, y0 + 0.45, s * 10.3]], TRUSS);
      }
    }
}

/** A leg with stepped corners: [half along the road, half across] at its widest, `notch` steps at every corner. */
function leg(out, x, z, a, c, y0, y1, notches, color) {
  const corner = [[a, c]];
  if (notches === 1) corner.splice(0, 1, [a, c * 0.6], [a * 0.72, c * 0.6], [a * 0.72, c]);
  if (notches === 2) corner.splice(0, 1, [a, c * 0.46], [a * 0.84, c * 0.46], [a * 0.84, c * 0.74], [a * 0.62, c * 0.74], [a * 0.62, c]);
  const back = [...corner].reverse();
  const ring = [...corner, ...back.map(([p, q]) => [-p, q]), ...corner.map(([p, q]) => [-p, -q]), ...back.map(([p, q]) => [p, -q])];
  const rows = (y) => ring.map(([p, q]) => [x + p, y, z + q]);
  solid(out, 'paint', [rows(y0), rows(y1)], color, { top: false });
}
/** An X between two legs. */
function cross(out, x, z, y0, y1, h, w, detail, color) {
  for (const [s, k] of [[1, 1], [-1, 0.9]]) {
    const [p, q] = [[x, y0, -s * z], [x, y1, s * z]];
    if (detail < 2) strip(out, 'paint', p, q, h, color);
    else bar(out, 'paint', p, q, h, w * k, color);
  }
  if (detail < 3) return;
  const y = (y0 + y1) / 2;
  for (const e of [-1, 1]) face(out, 'paint', [[x + e * w * 1.04, y - 1.9, 0], [x + e * w * 1.04, y, 1.7], [x + e * w * 1.04, y + 1.9, 0], [x + e * w * 1.04, y, -1.7]], [e, 0, 0], color);
}

const LEG_Z = 13.2,
  PIER_TOP = 8.2;
function tower(out, dir, detail) {
  const X = dir * TOWER;
  for (const s of [-1, 1]) {
    const z = s * LEG_Z;
    leg(out, X, z, 3.15, 2.4, detail < 2 ? 5 : PIER_TOP + 2.6, detail ? 185.5 : 190.2, Math.max(0, detail - 1), detail === 1 ? RED : RED_LIGHT);
    if (detail > 1) leg(out, X, z, 3.2, 2.45, PIER_TOP - 0.05, PIER_TOP + 2.65, detail - 1, BAND);
    // The head: a platform, the housing of the upper saddle and a small crown.
    if (detail === 1) box(out, 'paint', X, 185.4, z, 3.3, 190.3, 2.3, RED);
    else if (detail === 0) face(out, 'paint', [[X - 3.15, 190.2, z - 2.4], [X + 3.15, 190.2, z - 2.4], [X + 3.15, 190.2, z + 2.4], [X - 3.15, 190.2, z + 2.4]], [0, 1, 0], RED);
    else {
      box(out, 'paint', X, 185.4, z, 4.1, 185.9, 3.2, RED_SHADE, { bottom: true });
      box(out, 'paint', X, 185.8, z, 2.7, 189.2, 1.9, RED);
      box(out, 'paint', X, 189.1, z, 3.05, 189.6, 2.25, RED_SHADE, { bottom: true });
      solid(out, 'paint', [[189.5, 1.5], [190.5, 0.7], [190.6, 0.18], [192.2, 0.1]].map(([y, r]) => [[X - r, y, z - r], [X + r, y, z - r], [X + r, y, z + r], [X - r, y, z + r]]), RED);
    }
    if (detail === 3) {
      for (const e of [-1, 1]) {
        for (const y of [186.4, 186.95]) {
          bar(out, 'steel', [X + e * 4, y, z - 3.1], [X + e * 4, y, z + 3.1], 0.04, 0.04, RED_LIGHT);
          bar(out, 'steel', [X - 4, y, z + e * 3.1], [X + 4, y, z + e * 3.1], 0.04, 0.04, RED_LIGHT);
        }
        for (const k of [-1, 1]) box(out, 'steel', X + e * 4, 185.8, z + k * 3.1, 0.06, 187, 0.06, RED_LIGHT);
        // The openings of the housing over the saddle, and the hood where the lower cable goes through the leg.
        face(out, 'paint', [[X - 1.3, 186.3, z + e * 1.93], [X + 1.3, 186.3, z + e * 1.93], [X + 1.3, 188.4, z + e * 1.93], [X - 1.3, 188.4, z + e * 1.93]], [0, 0, e], DARK);
        const hood = (d, y0, y1, w) => [[X + e * d, y0, s * CABLE_Z - w], [X + e * d, y1, s * CABLE_Z - w], [X + e * d, y1, s * CABLE_Z + w], [X + e * d, y0, s * CABLE_Z + w]];
        solid(out, 'paint', [hood(2.5, 180.4, 184, 0.95), hood(3.9, 180.7, 182.9, 0.7)], RED_SHADE);
      }
    }
  }
  const inner = LEG_Z - 2.1;
  box(out, 'paint', X, 181.6, 0, 1.6, 184.4, inner, RED, { bottom: detail > 0 });
  if (detail === 3) for (const e of [-1, 1]) for (const y of [184.9, 185.4]) bar(out, 'steel', [X + e * 1.5, y, -inner], [X + e * 1.5, y, inner], 0.04, 0.04, RED_LIGHT);
  const tiers = detail === 0 ? [[104, 181], [16, 66]] : [[158.5, 181], [130.5, 154], [102.5, 126], [44.5, 67.5], [17.5, 40.5]];
  for (const [y0, y1] of tiers) cross(out, X, inner, y0, y1, detail < 2 ? 1 : 0.62, 0.5, detail, RED);
  // The pier in the river.
  box(out, 'concrete', X, -8, 0, 12, 5.2, 20.7, WHITE);
  if (detail === 0) return;
  if (detail === 1) return box(out, 'concrete', X, 5.1, 0, 5.4, PIER_TOP, 17.6, PLINTH);
  for (const s of [-1, 1]) {
    const round = (y) => [[-3.5, -4.9], [3.5, -4.9], [5.9, -2.4], [5.9, 2.4], [3.5, 4.9], [-3.5, 4.9], [-5.9, 2.4], [-5.9, -2.4]].map(([p, q]) => [X + p, y, s * LEG_Z + q]);
    solid(out, 'concrete', [round(5.1), round(PIER_TOP)], PLINTH);
  }
  box(out, 'concrete', X, 5.1, 0, 4.6, 6.6, LEG_Z - 4.8, PLINTH);
}

/** Piers 2 and 5 hold the bend of the cables above the road, pier 6 stands under the truss. */
function bent(out, x, detail, tall) {
  const y = deck(x),
    z = tall ? 12.05 : 10.2,
    top = tall ? y + 5.4 : y - 12.5;
  if (detail === 0) {
    for (const s of [-1, 1]) box(out, 'paint', x, -5, s * z, 1.8, top, 1.5, RED_SHADE);
    return tall ? box(out, 'paint', x, y + 3.9, 0, 0.8, y + 5.2, z - 1, RED) : undefined;
  }
  for (const s of [-1, 1]) {
    leg(out, x, s * z, 1.5, 1.2, 5.3, top, detail === 3 ? 1 : 0, RED_SHADE);
    box(out, 'concrete', x, -5, s * z, 3.9, 5.5, 4, WHITE_SHADE);
    box(out, 'paint', x, top - 0.1, s * z, 1.75, top + 0.5, 1.4, RED, { bottom: true });
  }
  if (tall) box(out, 'paint', x, y + 3.9, 0, 0.8, y + 5.2, z - 1, RED, { bottom: true });
  box(out, 'steel', x, y - 14.6, 0, detail > 1 ? 1.1 : 1.6, y - 12.7, z + (tall ? 1 : 3.4), RED_SHADE, { bottom: true });
  const low = 7,
    high = y - 14.8,
    mid = (low + high) / 2;
  if (detail === 1) return cross(out, x, z - 1, low, high, 0.7, 0.4, 1, RED_SHADE);
  cross(out, x, z - 1, mid + 0.6, high, 0.5, 0.42, detail, RED_SHADE);
  cross(out, x, z - 1, low, mid - 0.6, 0.5, 0.42, detail, RED_SHADE);
  if (detail < 3) return;
  // The maintenance platform round the top of the legs.
  for (const s of [-1, 1]) {
    abox(out, 'steel', [x - 4.4, y - 13, s * z - 2.6], [x + 4.4, y - 12.8, s * z + 2.6], RED_SHADE);
    bar(out, 'steel', [x - 4.3, y - 11.8, s * (z + 2.5)], [x + 4.3, y - 11.8, s * (z + 2.5)], 0.05, 0.05, RED);
  }
}

function viaduct(out, detail) {
  for (const [x, ground, d] of PIERS) {
    const foot = ground - 5 - deck(x),
      beam = tracks(x) - 2.6 - deck(x);
    if (detail === 0) {
      block(out, 'concrete', x - 2.5, x + 2.5, -8.35, 8.35, foot, -3.3, WHITE, { top: false });
      continue;
    }
    for (const s of [-1, 1]) block(out, 'concrete', x - 2.5, x + 2.5, Math.min(s * 4.15, s * 8.35), Math.max(s * 4.15, s * 8.35), foot, -d + 0.3, s < 0 ? WHITE : WHITE_SHADE, { top: false });
    block(out, 'concrete', x - 2.2, x + 2.2, -4.3, 4.3, x > 1900 && x < 1920 ? foot : beam - 2.3, beam, WHITE_SHADE, { bottom: true });
    if (detail === 3) block(out, 'concrete', x - 1.6, x + 1.6, -4.3, 4.3, -d - 0.1, -d + 0.6, UNDER, { bottom: true });
  }
  // The abutment at Alvito.
  block(out, 'concrete', 2056, S1 - 0.05, -11.6, 11.6, -9, detail === 0 ? -3.3 : -1.2, WHITE_SHADE);
}

function shores(out, detail) {
  // Almada: the anchorage, with the mouth of the railway tunnel under the road.
  const y = (x, dy) => deck(x) + dy;
  const slab = (x0, x1, z0, z1, foot, dy, color) => solid(out, 'concrete', [[[x0, foot(x0), z0], [x1, foot(x1), z0], [x1, foot(x1), z1], [x0, foot(x0), z1]], [[x0, y(x0, dy), z0], [x1, y(x1, dy), z0], [x1, y(x1, dy), z1], [x0, y(x0, dy), z1]]], color);
  slab(S0 + 0.05, -1088, -14.6, 14.6, () => 36, -0.9, WHITE);
  if (detail > 0) for (const s of [-1, 1]) slab(S0 + 0.05, -1088, Math.min(s * 12, s * 14.6), Math.max(s * 12, s * 14.6), (x) => y(x, -0.95), 1.7, WHITE);
  if (detail > 0) {
    const t = tracks(-1088);
    face(out, 'paint', [[-1087.94, t - 0.6, -4.8], [-1087.94, t - 0.6, 4.8], [-1087.94, t + 6.4, 4.8], [-1087.94, t + 6.4, -4.8]], [1, 0, 0], DARK);
  }
  // Pier 7, a white wall with a gate for the trains; its flanks stand beside the road.
  const [a, b] = [1188.8, 1201.2];
  const road = deck(WALL),
    rail = tracks(WALL);
  if (detail === 0) {
    abox(out, 'concrete', [a, 0, -14.6], [b, road + 0.4, 14.6], WHITE);
  } else {
    abox(out, 'concrete', [a, 0, -14.6], [b, rail - 0.7, 14.6], WHITE);
    for (const s of [-1, 1]) {
      abox(out, 'concrete', [a, rail - 0.75, Math.min(s * 4.7, s * 12.05)], [b, road - 1.1, Math.max(s * 4.7, s * 12.05)], WHITE);
      abox(out, 'concrete', [a, rail - 0.75, Math.min(s * 12, s * 14.6)], [b, road + 0.9, Math.max(s * 12, s * 14.6)], WHITE);
    }
    abox(out, 'concrete', [a, rail + 6, -4.8], [b, road - 1.1, 4.8], WHITE_SHADE);
  }
  // The anchorage of 1966 round its foot and the two outer ones of 1999: a sloping back, and a head that takes the cable.
  if (detail > 0) abox(out, 'concrete', [1201, 2, -18.8], [1236, 22, 18.8], WHITE_SHADE);
  for (const s of [-1, 1]) {
    const [p, q] = [Math.min(s * 21.4, s * 37.2), Math.max(s * 21.4, s * 37.2)];
    const ring = (x, top) => [[x, 2, p], [x, top, p], [x, top, q], [x, 2, q]];
    solid(out, 'concrete', detail === 0 ? [ring(1211, 26), ring(1257, 26)] : [ring(1211, 28.5), ring(1221, 28.5), ring(1243, 21.5)], WHITE, { bottom: true, top: detail === 0 });
    if (detail > 0) abox(out, 'concrete', [1241.8, 2, p - 0.3], [1257, 29, q + 0.3], WHITE_SHADE);
  }
  // The glass lift of the viewing platform on the west side of pier 7.
  if (detail === 0) return;
  const [x0, x1, z0, z1, top] = [1183.6, 1188.9, -18.2, -11.8, 78];
  abox(out, 'paint', [x0, 4, z0], [x1, top, z1], GLASS);
  if (detail < 2) return;
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1]]) abox(out, 'paint', [x - 0.2, 4, z - 0.2], [x + 0.2, top + 0.3, z + 0.2], FIN);
  for (let h = 12; h < top + 1; h += detail === 3 ? 8.25 : 16.5) for (const z of [z0]) abox(out, 'paint', [x0 - 0.12, h - 0.14, z - 0.12], [x1 - 0.1, h + 0.14, z1 + 0.12], FIN);
  abox(out, 'paint', [x0 - 3, 71.6, z0 + 0.6], [x0 + 0.1, 72, z0 + 3.4], FIN);
  if (detail === 3) {
    for (let k = 1; k < 4; k++) {
      abox(out, 'paint', [x0 + (k * (x1 - x0)) / 4 - 0.07, 4, z0 - 0.1], [x0 + (k * (x1 - x0)) / 4 + 0.07, top, z0 + 0.1], FIN);
      if (k < 3) abox(out, 'paint', [x0 - 0.1, 4, z0 + k * 2 - 0.07], [x0 + 0.1, top, z0 + k * 2 + 0.07], FIN);
    }
    for (const z of [z0 + 0.65, z0 + 3.35]) sheet(out, 'paint', [[x0 - 2.95, 72, z], [x0, 72, z], [x0, 73.2, z], [x0 - 2.95, 73.2, z]], GLASS);
    sheet(out, 'paint', [[x0 - 2.95, 72, z0 + 0.65], [x0 - 2.95, 72, z0 + 3.35], [x0 - 2.95, 73.2, z0 + 3.35], [x0 - 2.95, 73.2, z0 + 0.65]], GLASS);
  }
}

function build(out, detail) {
  roadway(out, detail);
  fittings(out, detail);
  truss(out, detail);
  railway(out, detail);
  cables(out, detail);
  for (const dir of [-1, 1]) tower(out, dir, detail);
  bent(out, -BENT, detail, true);
  bent(out, BENT, detail, true);
  bent(out, node(95), detail, false);
  viaduct(out, detail);
  shores(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: Object.keys(surfaces) });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
