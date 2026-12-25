/**
 * Virgilio Barco Library, Bogotá: rings of brick roof terraces round a drum, two smaller fans, a
 * pool court and a curved basin. The plan was read from the city orthophoto of 2025 (x right,
 * z down in its picture, meters from the middle of the drum); heights come from four photographs
 * whose cameras were solved with points of that plan.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.89, metallic: 0 },
  paving: { slot: 'foundation', graph: 'brick', roughness: 0.91, metallic: 0 },
  gravel: { slot: 'roof', localRef: 'palette:#655a50', roughness: 0.97, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.14 },
  grass: { slot: 'foundation', localRef: 'palette:#6f8050', roughness: 0.97, metallic: 0 },
  water: { slot: 'foundation', localRef: 'palette:#73928f', roughness: 0.28, metallic: 0.11 },
  glass: { slot: 'window', localRef: 'palette:#708482', roughness: 0.32, metallic: 0.14 },
};

const brick = rgb('c89874');
const deck = rgb('c6a18e');
const promenade = rgb('c29186');
const herring = rgb('b08d7e');
const line = rgb('7d625a');
const coping = rgb('e4ddcf');
const concrete = rgb('c6beb1');
const gravel = rgb('655a50');
const metal = rgb('b9bfc0');
const lawn = rgb('74864f');
const hedge = rgb('4c5f3c');
const basin = rgb('75857a');
const pond = rgb('8fa09f');
const glass = rgb('5d6e6e');
const lamp = rgb('eceae2');

export const base = -2.6;
const C = [-0.5, 0];
/** Middle of the round hall in the east and of the fan in the southeast. */
const D = [24.2, -7.2];
const E = [42.4, 22.3];
const RAD = Math.PI / 180;

const polar = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const v3 = ([x, z], y) => [x, y, z];

/** A flat quad turned so that it faces `dir`. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]);
  const w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const facing = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2];
  quad4(out, slot, ...(facing < 0 ? points.toReversed() : points), color);
}

/** Prism over a plan ring from the foot of the model up. */
function solid(out, ring, top, slot, color, { wall = 'brick', wallColor = brick, from = base, holes = [] } = {}) {
  extrude(out, wall, ring, from, top, wallColor, { topSlot: slot, topColor: color, holes });
}

const box = (out, x0, z0, x1, z1, top, slot, color, options) =>
  solid(out, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], top, slot, color, options);

/**
 * Block with a stepped or sloping top: `line` lists [u, height] points. It runs along z between the
 * two x values, or with `across` along x between two z values.
 */
function wedge(out, w0, w1, line, slot, color, { across = false, from = base, wall = 'brick', wallColor = brick } = {}) {
  const p = (u, w, y) => (across ? [u, y, w] : [w, y, u]);
  const normal = (n) => (across ? [0, 0, n] : [n, 0, 0]);
  for (let i = 1; i < line.length; i++) {
    const [[a, ya], [b, yb]] = [line[i - 1], line[i]];
    if (b > a) {
      face(out, slot, [p(a, w0, ya), p(b, w0, yb), p(b, w1, yb), p(a, w1, ya)], [0, 1, 0], color);
      for (const [w, n] of [[w0, -1], [w1, 1]]) face(out, wall, [p(a, w, from), p(b, w, from), p(b, w, yb), p(a, w, ya)], normal(n), wallColor);
    } else {
      const d = Math.sign(ya - yb);
      face(out, wall, [p(a, w0, ya), p(a, w1, ya), p(a, w1, yb), p(a, w0, yb)], across ? [d, 0, 0] : [0, 0, d], wallColor);
    }
  }
  for (const [[u, y], d] of [[line[0], -1], [line.at(-1), 1]])
    face(out, wall, [p(u, w0, from), p(u, w1, from), p(u, w1, y), p(u, w0, y)], across ? [d, 0, 0] : [0, 0, d], wallColor);
}

/** Water or lawn: a level sheet. */
function sheet(out, ring, y, slot, color) {
  out.addCap(slot, 'palette:#ffffff', ring[0][0] === undefined ? [] : ccw(ring), [], () => y, [0, 1, 0], (p) => p, color);
}
function ccw(ring) {
  const area = ring.reduce((s, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return s + x * v - u * z;
  }, 0);
  return area > 0 ? ring.toReversed() : ring;
}

/**
 * Part of a ring round `c` between radii r0 and r1. `from` and `to` are angles, or functions of the
 * radius when the ring is cut off along a straight wall. `y` is one height or [inner, outer].
 * `inside` and `outside` leave out a wall that a higher neighbor covers.
 */
function ring(out, c, r0, r1, from, to, n, y, slot, color, { wall = 'brick', wallColor = brick, foot = base, inside = true, outside = true, ends = true } = {}) {
  const at = (f, r) => (typeof f === 'function' ? f(r) : f);
  const [yi, yo] = Array.isArray(y) ? y : [y, y];
  const angle = (r, t) => at(from, r) + (at(to, r) - at(from, r)) * t;
  for (let i = 0; i < n; i++) {
    const [s, t] = [i / n, (i + 1) / n];
    const a = polar(c, r0, angle(r0, s));
    const b = polar(c, r0, angle(r0, t));
    const e = polar(c, r1, angle(r1, t));
    const f = polar(c, r1, angle(r1, s));
    if (r0 > 0.01) face(out, slot, [v3(a, yi), v3(b, yi), v3(e, yo), v3(f, yo)], [0, 1, 0], color);
    else tri(out, slot, v3(a, yi), v3(e, yo), v3(f, yo), color);
    const mid = angle(r1, (s + t) / 2);
    const d = [Math.cos(mid), 0, Math.sin(mid)];
    if (outside) face(out, wall, [v3(f, foot), v3(e, foot), v3(e, yo), v3(f, yo)], d, wallColor);
    if (inside && r0 > 0.01) face(out, wall, [v3(a, foot), v3(b, foot), v3(b, yi), v3(a, yi)], d.map((v) => -v), wallColor);
    if (!ends) continue;
    for (const [q, p, hit, sign] of [
      [a, f, i === 0, -1],
      [b, e, i === n - 1, 1],
    ])
      if (hit) face(out, wall, [v3(q, foot), v3(p, foot), v3(p, yo), v3(q, yi)], [-(p[1] - q[1]) * sign, 0, (p[0] - q[0]) * sign], wallColor);
  }
}

/** Options of a ring sunk between two higher ones. */
const covered = { inside: false, outside: false };

/** Concrete gable at the cut end of a sloping ring: peak over the outer edge, run down to the inner one. */
function gable(out, c, r0, r1, angle, inner, outer, foot, side) {
  const lift = 0.35;
  const p = (r) => polar(c, r, typeof angle === 'function' ? angle(r) : angle);
  const [a, m, b, e] = [p(r0), p(r1 - 1.1), p(r1 + 0.05), p(r1 + 0.45)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = [(-(b[1] - a[1]) * side) / l, ((b[0] - a[0]) * side) / l];
  const off = ([x, z], k) => [x + n[0] * k, z + n[1] * k];
  const shape = [[a, foot], [e, foot], [b, outer + lift], [m, outer + lift], [a, inner + lift]];
  const [front, back] = [0.32, -0.06].map((k) => shape.map(([q, y]) => v3(off(q, k), y)));
  for (const [pts, sign] of [[front, 1], [back, -1]]) {
    face(out, 'base', [pts[0], pts[1], pts[2], pts[3]], [n[0] * sign, 0, n[1] * sign], coping);
    tri(out, 'base', ...(side * sign > 0 ? [pts[0], pts[3], pts[4]] : [pts[0], pts[4], pts[3]]), coping);
  }
  const along = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  for (const [i, j, d] of [[1, 2, [along[0], 0, along[1]]], [2, 3, [0, 1, 0]], [3, 4, [0, 1, 0]], [4, 0, [-along[0], 0, -along[1]]]])
    face(out, 'base', [front[i], front[j], back[j], back[i]], d, coping);
}

/** Wall round the middle `c`, drawn as a thin ring with a pale coping. */
const parapet = (out, c, r, from, to, n, y0, y1, w = 0.32) =>
  ring(out, c, r - w / 2, r + w / 2, from, to, n, y1, 'base', coping, { foot: y0 });

/** Radial beam between two radii. */
function spoke(out, c, r0, r1, a, y, w = 0.32, h = 0.4, color = coping) {
  const [p, q] = [polar(c, r0, a), polar(c, r1, a)];
  beam(out, 'base', v3(p, y - h / 2), v3(q, y - h / 2), w, h, color);
}

/** Zigzag of dark bricks on a terrace between two radii. */
function chevrons(out, c, r0, r1, from, to, n, y0, y1) {
  const w = 0.11;
  const y = (r) => y0 + ((y1 - y0) * (r - r0)) / (r1 - r0) + 0.045;
  for (const [lo, hi] of [
    [r0 + 0.5, (r0 + r1) / 2 - 0.1],
    [(r0 + r1) / 2 + 0.3, r1 - 0.4],
  ])
    for (let i = 0; i < n; i++) {
      const a = from + ((to - from) * i) / n;
      const b = from + ((to - from) * (i + 1)) / n;
      const [ra, rb] = i % 2 ? [lo, hi] : [hi, lo];
      const p = polar(c, ra, a);
      const q = polar(c, rb, b);
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const [nx, nz] = [(-(q[1] - p[1]) * w) / l, ((q[0] - p[0]) * w) / l];
      face(out, 'paving', [[p[0] - nx, y(ra), p[1] - nz], [q[0] - nx, y(rb), q[1] - nz], [q[0] + nx, y(rb), q[1] + nz], [p[0] + nx, y(ra), p[1] + nz]], [0, 1, 0], line);
    }
}

function drum(out, x, z, r, y0, y1, slot, color, n) {
  const pts = Array.from({ length: n }, (_, i) => polar([x, z], r, (2 * Math.PI * i) / n));
  extrude(out, slot, pts, y0, y1, color);
}

/** Band of windows between piers on a curved wall; `lean` draws its head back toward the middle. */
function glazing(out, c, r, from, to, n, y0, y1, lean = 0) {
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * (i + 0.08)) / n;
    const b = from + ((to - from) * (i + 0.92)) / n;
    const [p, q] = [polar(c, r, a), polar(c, r, b)];
    const m = (a + b) / 2;
    const [e, f] = [polar(c, r - lean, a), polar(c, r - lean, b)];
    face(out, 'glass', [v3(p, y0), v3(q, y0), v3(f, y1), v3(e, y1)], [Math.cos(m), 0, Math.sin(m)], glass);
  }
}

// The rings stop in the west on a straight wall and in the east on the slanting wall of the round hall.
const westEnd = (r) => -Math.PI + Math.asin(1.2 / r);
function eastEnd(r) {
  const m = [13.5, -7.2];
  const d = [0.921, -0.39];
  const k = m[0] * d[0] + m[1] * d[1];
  const s = -k + Math.sqrt(k * k - m[0] * m[0] - m[1] * m[1] + r * r);
  return Math.atan2(m[1] + s * d[1], m[0] + s * d[0]);
}

function readingRooms(out, tier) {
  const n = [8, 16, 36, 48][tier];
  const R = (r0, r1, y, slot, color, options, to = eastEnd) => ring(out, C, r0, r1, westEnd, to, n, y, slot, color, options);
  const inner = -58 * RAD;
  if (!tier) {
    R(37.9, 41.4, 8.6, 'gravel', gravel);
    R(29.4, 37.9, 12.1, 'paving', deck);
    R(22.4, 29.4, [10.9, 15.2], 'paving', herring);
    R(13.1, 22.4, [10.6, 12.2], 'paving', herring, {}, inner);
  } else {
    R(40.6, 41.4, 9.0, 'base', coping);
    R(38, 40.6, 7.3, 'paving', deck, covered);
    R(33.7, 38, 11.9, 'gravel', gravel, { inside: false });
    R(30.7, 33.7, 12.1, 'paving', deck);
    R(29.4, 30.7, 11.8, 'gravel', gravel, covered);
    R(22.4, 29.4, [10.9, 15.2], 'paving', herring);
    R(20.6, 22.4, 10.8, 'paving', deck);
    R(18.4, 20.6, 10.2, 'gravel', gravel, covered);
    R(13.1, 18.4, [10.7, 13.9], 'paving', herring, {}, inner);
    for (const [r, y0, y1] of [
      [37.85, 11.8, 12.4],
      ...(tier > 1 ? [[22.25, 10.7, 11.5], [30.85, 12.0, 12.6], [20.75, 10.7, 11.4]] : []),
    ])
      parapet(out, C, r, westEnd(r), eastEnd(r), n, y0, y1);
    // Leaning clerestories below the outer edges of the tiled roofs, under a concrete rim.
    glazing(out, C, 29.95, westEnd(29.4) + 0.02, eastEnd(29.4) - 0.02, [0, 12, 34, 44][tier], 12.2, 14.7, 0.4);
    glazing(out, C, 18.85, westEnd(18.4) + 0.03, inner - 0.03, [0, 8, 20, 26][tier], 10.9, 13.4, 0.35);
    R(29.4, 29.95, 15.25, 'base', coping, { foot: 14.7 });
    R(18.4, 18.9, 13.95, 'base', coping, { foot: 13.4 }, inner);
  }
  // Two rows of windows toward the water.
  glazing(out, C, 41.44, westEnd(41.4) + 0.03, eastEnd(41.4) - 0.02, [7, 20, 46, 56][tier], 3, 6.6);
  if (tier) glazing(out, C, 38.04, westEnd(38) + 0.03, eastEnd(38) - 0.02, [7, 16, 36, 44][tier], 8.9, 11);
  if (tier >= 2) {
    const west = westEnd(38);
    const east = eastEnd(38);
    const k = 13;
    for (let i = 1; i < k; i++) {
      const a = west + ((east - west) * i) / k;
      spoke(out, C, 37.9, 40.7, a, 8.85);
      spoke(out, C, 33.6, 37.9, a, 12.2, 0.26, 0.4);
      if (a < -40 * RAD) spoke(out, C, 18.9, 20.7, a, 10.9, 0.26, 0.4);
    }
    chevrons(out, C, 22.4, 29.4, westEnd(26) + 0.03, eastEnd(26) - 0.05, 34, 10.9, 15.2);
    if (tier === 3) chevrons(out, C, 13.4, 18.4, westEnd(16) + 0.05, -60 * RAD, 22, 10.9, 13.9);
  }
  // Straight wall along the west side of the rings, then the slanting wall in the east.
  solid(out, [[-41.9, -1.2], [-37.9, -1.2], [-37.9, 1.6], [-41.9, 1.6]], 9, 'base', coping);
  solid(out, [[-37.9, -1.2], [-13, -1.2], [-13, 0.7], [-37.9, 1.5]], 12.4, 'base', coping);
  solid(out, [[13.2, -8.1], [35, -17.4], [35.3, -16.6], [13.4, -7.2]], 12.4, 'base', coping);
  if (tier) solid(out, [[35, -17.4], [38.3, -18.8], [38.6, -18], [35.3, -16.6]], 9, 'base', coping);
  if (!tier) return;
  gable(out, C, 22.4, 29.4, westEnd, 10.9, 15.2, 12, -1);
  gable(out, C, 13.1, 18.4, westEnd, 10.7, 13.9, 10, -1);
  gable(out, C, 22.4, 29.4, eastEnd, 10.9, 15.2, 12, 1);
}

function middleDrum(out, tier) {
  const n = [8, 16, 32, 44][tier];
  const full = [0, 2 * Math.PI];
  ring(out, C, 8.3, 13.2, ...full, n, 10.6, 'paving', herring, { ends: false });
  ring(out, C, 0, 8.3, ...full, n, 11.2, 'gravel', gravel, { ends: false });
  if (tier) parapet(out, C, 13.05, ...full, n, 10.5, 11.3);
  if (tier > 1) parapet(out, C, 8.2, ...full, n, 11.1, 11.7);
  // Ring of roof glass, open to the north.
  const k = [5, 10, 22, 26][tier];
  const [from, to] = [-62 * RAD, 242 * RAD];
  ring(out, C, 4.1, 6.7, from, to, k, [12.7, 11.8], 'glass', metal, { wall: 'trim', wallColor: metal, foot: 11.1 });
  if (tier >= 2)
    for (let i = 0; i <= k; i += 2) {
      const a = from + ((to - from) * i) / k;
      const [p, q] = [polar(C, 4.1, a), polar(C, 6.7, a)];
      beam(out, 'trim', v3(p, 12.75), v3(q, 11.85), 0.1, 0.1, coping);
    }
  // Brick machine tower with its mast, and a round light between the drum and the round hall.
  const [ux, uz] = [0.82, -0.57];
  const m = [11.2, -9.2];
  const corner = (a, b) => [m[0] + ux * a - uz * b, m[1] + uz * a + ux * b];
  solid(out, [corner(-2.2, -2.4), corner(2.2, -2.4), corner(2.2, 2.4), corner(-2.2, 2.4)], 16.6, 'trim', metal);
  solid(out, [[6.3, -11.1], [9, -15.7], [13, -14], [19.5, -12.4], [17.8, 2.5], [9.5, 9]], 11.4, 'paving', deck);
  if (tier) drum(out, 14.2, -3.9, 1.05, 11.4, 12.1, 'base', lamp, tier === 1 ? 8 : 14);
  if (tier > 1) beam(out, 'trim', [...corner(1.4, 1.4).slice(0, 1), 16.6, corner(1.4, 1.4)[1]], [corner(1.4, 1.4)[0], 21.4, corner(1.4, 1.4)[1]], 0.09, 0.09, metal);
}

function roundHall(out, tier) {
  const n = [6, 11, 24, 32][tier];
  // Each ring starts at the slanting wall, 4.4 m from the middle, and ends at the deck by the drum.
  const cut = (r) => (r > 4.4 ? Math.acos(4.4 / r) : 0);
  const start = (r) => -113 * RAD + cut(r);
  const to = 158 * RAD;
  const R = (r0, r1, y, slot, color, options) => ring(out, D, r0, r1, start, to, n, y, slot, color, options);
  // The gravel roof in the middle reaches the wall on both sides.
  const middle = (r, y, slot, color) => {
    const end = (q) => 247 * RAD - cut(q);
    ring(out, D, 0, r, () => start(r), () => end(r), n, y, slot, color, { outside: !tier });
    tri(out, slot, v3(D, y), v3(polar(D, r, start(r)), y), v3(polar(D, r, end(r)), y), color);
  };
  if (!tier) {
    R(13.2, 17, 8.4, 'gravel', gravel);
    R(5.6, 13.2, [9.2, 11.3], 'paving', herring);
    middle(5.6, 9.2, 'gravel', gravel);
    return;
  }
  R(7.6, 13.2, [9.5, 11.3], 'paving', herring);
  R(5.6, 7.6, 9.7, 'paving', deck);
  middle(5.65, 9.4, 'gravel', gravel);
  if (tier > 1) parapet(out, D, 5.75, start(5.75), 200 * RAD, n, 9.3, 10.2);
  if (tier > 1) parapet(out, D, 7.45, start(7.45), to, n, 9.6, 10.1);
  // Glass ring under a concrete rim.
  glazing(out, D, 13.6, start(13.24) + 0.03, to - 0.03, [0, 12, 26, 34][tier], 8.4, 10.8, 0.3);
  R(13.1, 13.65, 11.55, 'base', coping, { foot: 10.8 });
  R(13.2, 16.4, 8.1, 'gravel', gravel, covered);
  // Plain brick drum. Toward the pond it stands on columns in front of a glazed ground floor.
  const [open, soffit] = [50 * RAD, 3.1];
  if (tier < 2) {
    R(16.4, 17, 8.6, 'base', coping);
    glazing(out, D, 17.04, start(17) + 0.02, open, 5, -0.3, soffit);
  } else {
    const k = Math.round(n * 0.4);
    ring(out, D, 16.4, 17, start, open, k, 8.6, 'base', coping, { foot: soffit, inside: false, ends: false });
    ring(out, D, 16.4, 17, open, to, n - k, 8.6, 'base', coping);
    ring(out, D, 13.6, 14.4, start, open, k, soffit, 'glass', glass, { wall: 'glass', wallColor: glass, inside: false, ends: false });
    const a = (r, i) => start(r) + ((open - start(r)) * i) / k;
    for (let i = 0; i < k; i++)
      face(out, 'brick', [v3(polar(D, 14.4, a(14.4, i)), soffit), v3(polar(D, 14.4, a(14.4, i + 1)), soffit), v3(polar(D, 17, a(17, i + 1)), soffit), v3(polar(D, 17, a(17, i)), soffit)], [0, -1, 0], brick);
    for (let i = 0; i < 7; i++) {
      const [x, z] = polar(D, 16.2, start(16.2) + 0.1 + ((open - start(16.2) - 0.16) * i) / 6);
      box(out, x - 0.24, z - 0.24, x + 0.24, z + 0.24, soffit, 'base', coping, { wall: 'base', wallColor: coping, from: -0.6 });
    }
  }
  // Walk round the south side: level at the roof terrace, then steps down to the brick drum.
  const walk = (a, b, k, y0, y1) => {
    for (let i = 0; i < k; i++) {
      const [p, q] = [a + ((b - a) * i) / k, a + ((b - a) * (i + 1)) / k];
      const y = y0 + ((y1 - y0) * (i + 0.5)) / k;
      ring(out, D, 17, 20.1, p * RAD, q * RAD, 1, y, 'paving', deck, { inside: false });
      ring(out, D, 20.1, 20.4, p * RAD, q * RAD, 1, y + 0.9, 'base', coping);
    }
  };
  walk(48, 62, [1, 1, 3, 4][tier], 8.55, 8.55);
  walk(62, 90, [1, 4, 10, 14][tier], 8.55, 11.6);
  walk(90, 150, [1, 4, 8, 11][tier], 11.6, 11.6);
  // Round window under the steps.
  if (tier) {
    const m = tier < 2 ? 8 : 16;
    const [r, a0] = [20.47, 70.5 * RAD];
    const eye = (t) => {
      const [x, z] = polar(D, r, a0);
      const u = 1.9 * Math.cos(t);
      return [x - Math.sin(a0) * u, 3.05 + 1.9 * Math.sin(t), z + Math.cos(a0) * u];
    };
    const mid = v3(polar(D, r, a0), 3.05);
    for (let i = 0; i < m; i++) tri(out, 'glass', mid, eye((2 * Math.PI * (i + 1)) / m), eye((2 * Math.PI * i) / m), glass);
  }
  if (tier < 2) return;
  for (let i = 0; i < 9; i++) spoke(out, D, 13.6, 16.5, start(17) + ((to - start(17)) * (i + 0.5)) / 9, 8.5, 0.26, 0.4);
  chevrons(out, D, 7.6, 13.1, start(9) + 0.12, to - 0.05, 22, 9.5, 11.3);
  for (const [r, k, s] of [
    [1.25, 3, 0.5],
    [3.6, 9, 0.1],
  ])
    for (let i = 0; i < k; i++) {
      const a = s + (2 * Math.PI * i) / k;
      const [x, z] = polar(D, r, a);
      // The slanting wall cuts the disc: lights behind it are left out.
      if ((x - 13.4) * 0.39 + (z + 7.2) * 0.921 < 0.8) continue;
      drum(out, x, z, 0.62, 9.4, 10.05, 'base', lamp, tier === 3 ? 9 : 7);
    }
}

function fanHall(out, tier) {
  const n = [4, 9, 18, 24][tier];
  const [from, to] = [55 * RAD, 171 * RAD];
  const R = (r0, r1, y, slot, color, options) => ring(out, E, r0, r1, from, to, n, y, slot, color, options);
  // High plain wall along the walkways and the lower pond.
  const along = [Math.cos(from), Math.sin(from)];
  const p = (u, w) => [E[0] + along[0] * u + along[1] * w, E[1] + along[1] * u - along[0] * w];
  const top = 10.3;
  solid(out, [p(-0.3, -0.1), p(21.5, -0.1), p(21.5, 0.4), p(-0.3, 0.4)], top, 'brick', brick);
  if (!tier) {
    R(16, 21.4, 8.6, 'gravel', gravel);
    R(0, 16, [9.4, 11.2], 'paving', herring);
    return;
  }
  R(21, 21.5, 9.1, 'base', coping);
  R(16, 21, 8.6, 'gravel', gravel, covered);
  R(11.7, 16, [9.3, 11.6], 'paving', herring);
  R(10, 11.7, 9.1, 'gravel', gravel, covered);
  R(7.7, 10, [9.8, 11.4], 'paving', herring);
  R(5.6, 7.7, 9.6, 'gravel', gravel, covered);
  R(3, 5.6, [9.8, 11.2], 'paving', herring);
  R(0, 3, 9.7, 'gravel', gravel);
  for (const [r0, r1, y0, y1] of [[11.7, 16, 9.3, 11.6], [7.7, 10, 9.8, 11.4], [3, 5.6, 9.8, 11.2]]) {
    gable(out, E, r0, r1, from, y0, y1, 9.2, 1);
    if (tier > 1) gable(out, E, r0, r1, to, y0, y1, 9.2, -1);
  }
  glazing(out, E, 16.4, from + 0.04, to - 0.04, [0, 7, 14, 18][tier], 9, 11.2, 0.36);
  glazing(out, E, 10.35, from + 0.05, to - 0.05, [0, 5, 10, 12][tier], 9.4, 11.1, 0.31);
  if (tier < 2) return;
  parapet(out, E, 18.7, from, to, n, 8.5, 8.9, 0.26);
  for (let i = 0; i <= 8; i++) {
    const a = from + 0.01 + ((to - from - 0.02) * i) / 8;
    spoke(out, E, 16.4, 21.1, a, 8.9, 0.26, 0.4);
  }
  chevrons(out, E, 11.7, 16, from + 0.06, to - 0.06, 18, 9.3, 11.6);
  // Course of dark bricks, doors to the two walkways and the garden door.
  const out3 = [along[1], 0, -along[0]];
  const panel = (u0, u1, y0, y1, slot, color) =>
    face(out, slot, [v3(p(u0, 0.44), y0), v3(p(u1, 0.44), y0), v3(p(u1, 0.44), y1), v3(p(u0, 0.44), y1)], out3, color);
  panel(0, 21.4, 7.95, 8.15, 'brick', line);
  for (const [u0, u1, y0, y1] of [[13.3, 14.9, 3.8, 6], [13.3, 14.9, -0.3, 2.2], [10.4, 11.1, -0.4, 1.9]]) panel(u0, u1, y0, y1, 'glass', glass);
}

/** Two walkways of white concrete, one over the other, from the fan to the round hall. */
function walkways(out, tier) {
  const [a, b] = [[32.9, 4.7], [55.2, 38.2]];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const p = (u, w) => [a[0] + dx * u - dz * w, a[1] + dz * u + dx * w];
  const [h, w, end] = [1.3, 0.22, 35.6];
  const pale = { wall: 'base', wallColor: coping };
  for (const [y0, floor, y1] of [[3, 3.6, 4.7], [6.4, 6.6, 7.1]]) {
    const plan = [p(0, -h), p(end, -h), p(end, h), p(0, h)];
    if (tier < 2) {
      solid(out, plan, y1, 'base', coping, { ...pale, from: y0 });
      face(out, 'base', plan.map((q) => v3(q, y0)), [0, -1, 0], coping);
      continue;
    }
    solid(out, [p(0, w - h), p(end, w - h), p(end, h - w), p(0, h - w)], floor, 'base', concrete, { ...pale, from: y0 });
    for (const s of [-1, 1]) solid(out, [p(0, s * h), p(end, s * h), p(end, s * (h - w)), p(0, s * (h - w))], y1, 'base', coping, { ...pale, from: y0 });
    solid(out, [p(end - w, w - h), p(end, w - h), p(end, h - w), p(end - w, h - w)], y1, 'base', coping, { ...pale, from: y0 });
    face(out, 'base', plan.map((q) => v3(q, y0)), [0, -1, 0], coping);
  }
}

const pondRing = [
  [43, -16.6], [55.6, -21.9], [57.9, -12], [58.9, -2], [58.7, 8], [57.3, 17], [55, 24.5], [52.4, 29.6],
  [37.2, 6.6], [41.4, -1.2], [43.1, -9],
];

function water(out, tier) {
  const n = [9, 18, 44, 60][tier];
  const west = Math.PI - 4.1 / 60 - 2 * Math.PI;
  const cascade = -36.5 * RAD;
  const last = -21.4 * RAD;
  const S = (r0, r1, a, b, k, y, slot, color, options) => ring(out, C, r0, r1, a, b, k, y, slot, color, options);
  // Curved basin on the upper level with its inner and outer promenades.
  S(48, 60, west, cascade, n, 1.72, 'water', basin, covered);
  S(60, tier ? 62.7 : 63.1, west, cascade, n, 2.1, 'paving', promenade, { outside: !tier });
  S(41.2, tier ? 47.5 : 48, west, cascade, n, 2.12, 'paving', deck, { inside: false, outside: !tier });
  if (tier) {
    S(47.5, 48, west, cascade, n, 2.25, 'base', coping);
    S(62.7, 63.1, west, cascade, n, 2.5, 'base', coping);
  }
  // Four steps of water down to the lower pond.
  const levels = [1.1, 0.5, -0.1, -0.6];
  const lines = [-36.5, -31, -26.4, -23.6, -21.4].map((a) => a * RAD);
  const m = [1, 1, 3, 4][tier];
  for (let i = 0; i < 4; i++) {
    S(48, 60, lines[i], lines[i + 1], m, levels[i], 'water', pond, covered);
    if (tier) S(48, 60, lines[i] - 0.004, lines[i] + 0.004, 1, (levels[i - 1] ?? 1.72) + 0.12, 'base', coping);
  }
  const e = Math.max(2, m * 3);
  S(60, 62.7, cascade, last, e, 1.3, 'paving', promenade, { outside: !tier });
  if (tier) {
    S(62.7, 63.1, cascade, last, e, 2.4, 'base', coping);
    S(47.5, 48, cascade, last, e, 2.2, 'base', coping);
  }
  // Upper walk to the slanting wall, and the stair down beside it.
  S(41.2, 45, cascade, -25.4 * RAD, e, 2.12, 'paving', deck);
  const treads = [1, 4, 12, 12][tier];
  for (let i = 0; i < treads; i++) S(45, 47.5, cascade + ((last - cascade) * i) / treads, cascade + ((last - cascade) * (i + 1)) / treads, 1, 2.1 - (2.5 * (i + 1)) / treads, 'paving', deck);
  // Lower pond, its concrete island and the broad brick apron.
  solid(out, [[33.7, 4.2], [37.3, 6.7], [52.5, 29.7], [55.2, 37.2], [55.9, 37.4]], -0.36, 'paving', promenade);
  if (tier) solid(out, [[37.6, -19.2], [41, -20.6], [44.6, -17.6], [43.5, -9], [41.8, -1], [37.5, 6.9], [32, 6], [36, -6]], -0.4, 'paving', deck);
  solid(out, pondRing, -0.85, 'water', pond);
  const edge = (a, b, w = 0.5) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nx, nz] = [(-(b[1] - a[1]) * w) / l, ((b[0] - a[0]) * w) / l];
    solid(out, [a, b, [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]], -0.32, 'base', coping);
  };
  if (tier) for (let i = 0; i < pondRing.length; i++) edge(pondRing[i], pondRing[(i + 1) % pondRing.length], -0.45);
  if (tier) solid(out, [[49.2, 6.3], [59, 8.6], [58.1, 12.6], [48.6, 10]], -0.3, 'base', concrete);
  if (tier > 1)
    for (const [x, z] of [[50.5, 8.5], [53.9, 9.1], [57, 9.7]]) drum(out, x, z, 0.52, -0.3, 0.15, 'base', lamp, 12);
  const outer = [[56.6, -22.5], [62, -23.4], [64.6, -14], [65.9, -2], [65.6, 9], [63.6, 20], [60, 29.8], [57.2, 34.5], [54.2, 37.6], [52.4, 29.6], [55, 24.5], [57.3, 17], [58.7, 8], [58.9, -2], [57.9, -12], [55.6, -21.9]];
  solid(out, outer, -0.45, 'paving', promenade);
  if (!tier) return;
  // The park stands higher round the apron, so its wall rises toward both ends.
  const rise = [1.7, 1.2, 0.4, -0.1, 0, 0.8, 2, 2.4, 2.6];
  for (let i = 0; i < 8; i++) {
    const [p, q] = [outer[i], outer[i + 1]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const [nx, nz] = [((q[1] - p[1]) * 0.4) / l, (-(q[0] - p[0]) * 0.4) / l];
    const [P, Q] = [[p[0] + nx, p[1] + nz], [q[0] + nx, q[1] + nz]];
    face(out, 'brick', [v3(p, base), v3(q, base), v3(q, rise[i + 1]), v3(p, rise[i])], [-nx, 0, -nz], brick);
    face(out, 'brick', [v3(P, base), v3(Q, base), v3(Q, rise[i + 1]), v3(P, rise[i])], [nx, 0, nz], brick);
    face(out, 'base', [v3(p, rise[i]), v3(q, rise[i + 1]), v3(Q, rise[i + 1]), v3(P, rise[i])], [0, 1, 0], coping);
  }
}

function westWing(out, tier) {
  // Retaining wall between the basin and the lawns, stair and upper walk.
  if (tier) solid(out, [[-62.9, 3.6], [-48.2, 3.1], [-48.2, 4.7], [-62.9, 4.4]], 4.6, 'base', coping);
  const steps = [1, 3, 10, 10][tier];
  for (let i = 0; i < steps; i++) box(out, -48.2 + (7 * i) / steps, 1.9, -48.2 + (7 * (i + 1)) / steps, 4.7, 2.12 + (2.2 * (i + 1)) / steps, 'paving', deck);
  if (tier) box(out, -48.2, 4.7, -41.2, 5.2, 4.6, 'base', coping);
  box(out, -41.2, 1.4, -38, 12.6, 4.32, 'paving', deck);
  if (tier) {
    box(out, -61.4, 5.2, -52.9, 12.6, 4.3, 'grass', lawn);
    box(out, -52, 5.2, -41.2, 12.6, 4.3, 'grass', lawn);
    if (tier > 1) box(out, -52.9, 4.4, -52, 20.8, 4.45, 'base', coping);
  }
  // Paved terrace with its long basin.
  const terrace = [[-53.4, 12.6], [-37.9, 12.6], [-36, 43.9], [-51.8, 43.9]];
  solid(out, terrace, 4.35, 'paving', deck, { wallColor: brick });
  if (tier) box(out, -56.9, 20.8, -50.6, 36.4, 4.6, 'base', coping);
  if (tier) sheet(out, [[-56.4, 21.3], [-53.8, 21.3], [-53.2, 35.9], [-55.8, 35.9]], 4.65, 'gravel', gravel);
  sheet(out, [[-53.6, 21.3], [-51.3, 21.3], [-50.9, 35.9], [-53, 35.9]], 4.65, 'water', pond);
  if (tier >= 2) {
    const y = 4.4;
    for (let i = 0; i < 6; i++)
      for (const s of [0, 1]) {
        const z0 = 13 + i * 5.1;
        const [p, q] = s ? [[-52.2, z0], [-39.2, z0 + 5.1]] : [[-52.2, z0 + 5.1], [-39.2, z0]];
        face(out, 'paving', [[p[0], y, p[1] - 0.07], [q[0], y, q[1] - 0.07], [q[0], y, q[1] + 0.07], [p[0], y, p[1] + 0.07]], [0, 1, 0], line);
      }
  }
  // Half-round terrace, sunken bed, concrete stair and gravel roofs north of the wing.
  if (tier) box(out, -38, 1.4, -35.2, 12.2, 3.2, 'grass', hedge);
  if (tier) ring(out, [-35.2, 7], 0, 5.3, -90 * RAD, 90 * RAD, tier < 2 ? 5 : 12, 7.3, 'paving', deck);
  solid(out, [[-35.2, 1.4], [-9.2, 1], [-11.5, 6.6], [-22.3, 6.9], [-22.3, 12.2], [-35.2, 12.2]], 7.1, 'gravel', gravel);
  if (tier) solid(out, [[-26, 3.2], [-11, 2.6], [-12.4, 5.3], [-24.2, 5.7], [-24.2, 12.2], [-26, 12.2]], 7.5, 'paving', deck, { from: 7 });
  if (tier) wedge(out, 10.9, 12.2, [[-38.6, 7.2], [-33.4, 10.3], [-32.2, 10.3]], 'base', coping, { across: true, wall: 'base', wallColor: coping });
  // Low wing with a grid of planted roofs, its long tiled roof and the round room.
  box(out, -37.8, 12.2, tier ? -24.7 : -22.2, 43.4, 7.6, 'gravel', gravel);
  if (tier) box(out, -24.7, 12.2, -22.2, 43.4, 6.7, 'paving', deck);
  // Tiled roof that rises to the west over a long leaning window between concrete gables.
  wedge(out, 14.4, 39.8, [[-32.2, 10.4], [-31.2, 10.4], [-26.9, 8]], 'paving', herring, { across: true, from: 7.5 });
  box(out, -41.3, 43.4, -22.2, 48.6, 7.5, 'paving', deck);
  if (tier) {
    for (const [z0, z1] of [[14, 14.4], [39.8, 40.2]]) wedge(out, z0, z1, [[-32.6, 10.7], [-31.2, 10.7], [-26.6, 8.1]], 'base', coping, { across: true, wall: 'base', wallColor: coping, from: 7.5 });
    face(out, 'glass', [[-32.6, 7.9, 14.4], [-32.6, 7.9, 39.8], [-32.25, 10.2, 39.8], [-32.25, 10.2, 14.4]], [-1, 0, 0], glass);
  }
  if (tier >= 2) {
    for (const z of [12.4, 14.2, 17, 19.8, 22.4, 32.6, 35.4, 38, 40.4, 43.1]) {
      beam(out, 'base', [-37.6, 7.8, z], [-32.7, 7.8, z], 0.34, 0.4, coping);
      beam(out, 'base', [-26.6, 7.8, z], [-24.7, 7.8, z], 0.34, 0.4, coping);
    }
    for (const [x, z0, z1] of [[-37.55, 12.3, 23], [-37.55, 32.2, 43.3], [-32.9, 12.3, 43.3], [-26.3, 12.3, 43.3]]) beam(out, 'base', [x, 7.85, z0], [x, 7.85, z1], 0.4, 0.5, coping);
    for (let i = 0; i < 10; i++) {
      const z = 14.6 + i * 2.5;
      const [p, q] = i % 2 ? [-31, -27.2] : [-27.2, -31];
      const y = (x) => 10.45 - ((x + 31.2) * 2.4) / 4.3;
      face(out, 'paving', [[p, y(p), z - 0.1], [q, y(q), z + 2.4], [q, y(q), z + 2.6], [p, y(p), z + 0.1]], [0, 1, 0], line);
    }
  }
  const room = [-37, 27.5];
  const n = [6, 10, 20, 26][tier];
  ring(out, room, 0, 4.4, 0, 2 * Math.PI, n, 7.9, 'paving', deck, { ends: false });
  if (tier) parapet(out, room, 4.6, 0, 2 * Math.PI, n, 4, 8.5, 0.5);
  if (tier) ring(out, room, 0, 4.1, -174 * RAD, -6 * RAD, Math.max(4, n >> 1), [9.3, 8.2], 'glass', metal, { wall: 'trim', wallColor: metal, foot: 7.8 });
}

const court = [[-22.2, 6.6], [-11.6, 6.4], [-9, 9.2], [-3.2, 12.6], [-1.9, 45], [-22.2, 45]];
const entrance = [[-22.2, 6.6], [-11.6, 6.4], [-9, 9.2], [-3.2, 12.6], [-3.1, 14.6], [-22.2, 14.6]];
/** Edges of the pool: left and right x at a given z. */
const poolLeft = (z) => -17.4 + ((z - 14.6) * 1.4) / 30;
const poolRight = (z) => -7 + ((z - 14.6) * 1.5) / 30;
/** The sills between the eight basins, and the water that falls from one to the next toward the forecourt. */
const sills = [14.6, 18.9, 22.8, 26.7, 30.6, 34.5, 38.4, 42.3, 46.3];
const waterAt = (i) => 4 - 0.36 * i;

/** Block over a four-sided plan whose top runs through a height at each corner. */
function ramp(out, plan, heights, slot, color, { wall = 'brick', wallColor = brick, from = base } = {}) {
  const top = plan.map((q, i) => v3(q, heights[i]));
  const [cx, cz] = [0, 1].map((k) => plan.reduce((sum, q) => sum + q[k] / 4, 0));
  face(out, slot, top, [0, 1, 0], color);
  plan.forEach((q, i) => {
    const r = plan[(i + 1) % 4];
    const normal = [q[1] - r[1], 0, r[0] - q[0]];
    const side = Math.sign(normal[0] * (q[0] - cx) + normal[2] * (q[1] - cz)) || 1;
    face(out, wall, [v3(q, from), v3(r, from), top[(i + 1) % 4], top[i]], normal.map((n) => n * side), wallColor);
  });
}

function poolCourt(out, tier) {
  if (tier) {
    // The terrace at the entrance, the falling walk in the west, the level walk with its two flights in the east.
    solid(out, entrance, 4.05, 'paving', deck);
    ramp(out, [[-22.2, 14.6], [poolLeft(14.6) - 0.4, 14.6], [poolLeft(44.4) - 0.4, 44.4], [-22.2, 44.4]], [4.05, 4.05, 1.15, 1.15], 'paving', deck);
    solid(out, [[poolRight(14.6) + 0.4, 14.6], [-3.1, 14.6], [-2.2, 36], [poolRight(36) + 0.4, 36]], 4.05, 'paving', deck);
    const flight = [1, 1, 9, 9][tier];
    for (let i = 0; i < flight; i++) {
      const [a, b] = [36 + (8.4 * i) / flight, 36 + (8.4 * (i + 1)) / flight];
      const y = tier > 1 ? 3.73 - i * 0.32 : 2.4;
      solid(out, [[poolRight(a) + 0.4, a], [-3.9, a], [-3.9, b], [poolRight(b) + 0.4, b]], y, 'paving', deck);
    }
  } else solid(out, court, 2.4, 'paving', deck);
  // Walk on the roof east of the court, and two bridges of white concrete, one over the other, between it and the wing.
  const pale = { wall: 'base', wallColor: coping };
  solid(out, [[-3.3, 10.6], [-0.7, 10.6], [0.9, 47.4], [-1.9, 47.4]], 6.6, 'paving', deck);
  const [west, east] = [-17.5, -2.6];
  for (const [y0, floor, y1] of [[3.5, 3.8, 4.7], [6.3, 6.6, 7.4]]) {
    const plan = [[west, 44.4], [east, 44.4], [east, 47.6], [west, 47.6]];
    solid(out, plan, tier ? floor : y1, 'paving', deck, { ...pale, from: y0 });
    face(out, 'base', plan.map((q) => v3(q, y0)), [0, -1, 0], coping);
    if (tier) for (const z of [44.4, 47.35]) box(out, west, z, east, z + 0.25, y1, 'base', coping, { ...pale, from: y0 });
  }
  box(out, -22.2, 44.4, west, 47.6, 7.4, 'base', coping, pale);
  box(out, east, 44.4, -1.6, 47.6, 7.4, 'base', coping, pale);
  if (tier) {
    solid(out, [[-3.45, 10.6], [-3.2, 10.6], [-2, 44.4], [-2.25, 44.4]], 7.4, 'base', coping, { from: 6.5 });
    solid(out, [[-22.4, 7], [-22.1, 7], [-22.1, 44.4], [-22.4, 44.4]], 7.3, 'base', coping, { from: 6.5 });
    face(out, 'glass', [[-22.15, 4.4, 17.6], [-22.15, 4.4, 32.4], [-22.15, 6, 32.4], [-22.15, 6, 17.6]], [1, 0, 0], glass);
  }
  // Pool: eight basins with curved sills, each lower than the one before.
  const basins = tier > 1 ? 8 : tier ? 4 : 1;
  for (let i = 0; i < basins; i++) {
    const k = 8 / basins;
    const [z0, z1] = [sills[i * k], sills[(i + 1) * k]];
    const y = tier ? waterAt(i * k) : 2.6;
    solid(out, [[poolLeft(z0), z0], [poolRight(z0), z0], [poolRight(z1), z1], [poolLeft(z1), z1]], y, 'water', z0 < 30 && tier ? basin : pond, tier ? { wall: 'base', wallColor: concrete } : {});
    if (tier < 2 || !i) continue;
    const arc = tier === 3 ? 6 : 4;
    const above = waterAt(i - 1);
    const q = (n) => {
      const t = (2 * n) / arc - 1;
      return [poolLeft(z0) + ((poolRight(z0) - poolLeft(z0)) * n) / arc, above - 0.02, z0 - 0.8 * (1 - t * t)];
    };
    for (let n = 0; n < arc; n++) beam(out, 'base', q(n), q(n + 1), 0.24, 0.3, coping);
  }
  if (tier) {
    for (const [f, d] of [[poolLeft, -0.45], [poolRight, 0.45]])
      ramp(out, [[f(14.3), 14.3], [f(14.3) + d, 14.3], [f(44.4) + d, 44.4], [f(44.4), 44.4]], [4.3, 4.3, 1.7, 1.7], 'base', coping, { wall: 'base', wallColor: coping });
    box(out, -17.8, 14.2, -6.6, 14.7, 4.3, 'base', coping);
    ramp(out, [[-21.9, 18.5], [-19.6, 18.5], [-18.4, 44.2], [-21.4, 44.2]], [4.4, 4.4, 4.3, 4.3], 'grass', hedge, { wall: 'grass', wallColor: hedge });
    solid(out, [[-21.9, 7], [-11.7, 6.9], [-9.2, 9.6], [-6, 11.4], [-21.9, 11.4]], 4.3, 'grass', lawn);
    solid(out, [[-4.5, 22.4], [-2.9, 22.4], [-1.9, 44.4], [-3.8, 44.4]], 4.3, 'gravel', gravel);
    if (tier > 1) for (let i = 0; i < 7; i++) drum(out, -3.3 + i * 0.09, 28.6 + i * 1.82, 0.5, 4.2, 4.85, 'base', lamp, 10);
  }
  // The lower bridge swells to the south; behind the garden wall with its door lies the forecourt with two lawns.
  const F = 1.15;
  box(out, -17.4, 47.6, -2.9, 54.4, F, 'paving', deck);
  if (tier) ring(out, [-10, 38], 9.6, 10.9, 62 * RAD, 118 * RAD, tier < 2 ? 4 : 8, 4.72, 'base', coping, { ...pale, foot: 3.5 });
  solid(out, [[-21.3, 54.6], [1.5, 54.6], [1.5, 76.4], [-21.3, 76.4]], 1.02, 'paving', promenade);
  const g = 3.75;
  const bushes = { wall: 'grass', wallColor: hedge };
  box(out, -22.4, 48.6, -17.4, 54.4, g, 'grass', hedge);
  box(out, -2.9, 47.6, 2.5, 54.4, g, 'grass', hedge);
  if (tier) {
    box(out, -22.4, 54.4, -12.3, 54.9, g, 'brick', brick);
    box(out, -7.3, 54.4, 2.5, 54.9, g, 'brick', brick);
    box(out, -13.6, 54.36, -5.6, 54.96, g + 0.04, 'base', coping, { ...pale, from: g - 0.4 });
    face(out, 'base', [[-12.3, g - 0.4, 54.36], [-7.3, g - 0.4, 54.36], [-7.3, g - 0.4, 54.96], [-12.3, g - 0.4, 54.96]], [0, -1, 0], coping);
    if (tier > 1)
      for (const y of [2, 3.55])
        for (const [x0, x1] of [[-21.2, -13.8], [-5.4, 1.4]]) face(out, 'brick', [[x0, y - 0.05, 54.94], [x1, y - 0.05, 54.94], [x1, y + 0.05, 54.94], [x0, y + 0.05, 54.94]], [0, 0, 1], line);
    for (const [x0, x1] of [[-18.1, -12.5], [-6.8, -1.3]]) {
      box(out, x0, 59.3, x1, 75, 1.16, 'brick', brick);
      sheet(out, [[x0 + 0.3, 59.6], [x1 - 0.3, 59.6], [x1 - 0.3, 74.7], [x0 + 0.3, 74.7]], 1.22, 'grass', lawn);
    }
  }
  // Two steps up to the path of the park, and the walls and hedges that hold the beds on both sides.
  box(out, -21.2, 75.6, 1.4, 76.9, 1.3, 'paving', promenade);
  if (!tier) return;
  box(out, -21.2, 75.3, 1.4, 75.6, 1.16, 'base', coping);
  box(out, -21.6, 54.9, -21.2, 74, g, 'brick', brick);
  box(out, -22.4, 54.9, -21.6, 74, g + 0.6, 'grass', hedge, bushes);
  box(out, 1.4, 54.9, 2.5, 76.9, 2.2, 'grass', hedge, bushes);
}

function southSide(out, tier) {
  // Lower roofs between the pool court and the hall terraces.
  solid(out, [[-1, 8.6], [9.2, 8.1], [7.4, 16], [7.6, 24.6], [5.6, 31], [5.6, 47], [0.6, 47.4]], 8.8, 'paving', deck);
  const terrace = [[9, 8.4], [17.4, 2.6], [19.9, 9.6], [21.6, 18], [23.3, 25.4], [20.9, 25.8], [20.9, 24.4], [7.4, 24.4], [7.2, 16]];
  solid(out, terrace, 11.6, 'paving', deck);
  const round = Array.from({ length: tier < 2 ? 8 : 20 }, (_, i) => polar([12.7, 17.8], 2.55, (i * Math.PI) / (tier < 2 ? 4 : 10)));
  if (tier) sheet(out, round, 11.65, 'grass', hedge);
  // Upper terrace and hall: one brick block whose roof climbs to the south in two flights.
  wedge(out, 5.4, 20.9, [[24.4, 12.4], [30.9, 13.3]], 'paving', deck);
  if (tier >= 2)
    for (let i = 0; i < 6; i++) box(out, 8.6 + i * 1.64, 22.3, 8.6 + (i + 1) * 1.64, 24.4, 11.6 + ((i + 1) * 0.8) / 6, 'paving', deck, { from: 11.5 });
  const hall = [[30.9, 14], [33.4, 14.1], [43.6, 17.6], [47.3, 17.6]];
  wedge(out, 5.3, 22.3, hall, 'base', concrete);
  if (tier) {
    for (const [a, b, y] of [
      [[7.35, 16.2], [7.55, 24.3], 12.5],
      [[19.9, 9.8], [21.7, 18.2], 12.5],
      [[21.7, 18.2], [23.3, 25.3], 12.5],
      // 5 cm proud of the brick wall below it, which ends at 20.9.
      [[20.8, 24.5], [20.8, 30.8], 13.6],
    ])
      beam(out, 'base', [a[0], y - 0.55, a[1]], [b[0], y - 0.55, b[1]], 0.3, 1.1, coping);
    // Brick rim, ribs of the sloping roof and the bow over its foot.
    const y = (z) => 14.1 + ((z - 33.4) * 3.5) / 10.2;
    for (const [x0, x1] of [[5.3, 5.8], [21.8, 22.3]]) wedge(out, x0, x1, hall.map(([z, h]) => [z, h + 0.18]), 'brick', brick, { from: 13.5 });
    box(out, 5.3, 46.8, 22.3, 47.3, 17.8, 'brick', brick, { from: 17.4 });
    if (tier >= 2) for (let i = 0; i < 9; i++) beam(out, 'base', [7.4, y(34.6 + i) + 0.12, 34.6 + i], [20.4, y(34.6 + i) + 0.12, 34.6 + i], 0.42, 0.34, coping);
    // Windows: a tall slit and two long rows in the west, a tall window and a sloping row in the south.
    const pane = (points, dir) => face(out, 'glass', points, dir, glass);
    for (const [z0, z1, a, b, c, d] of [[45.2, 46.5, 11.6, 11.6, 15, 15], [33.7, 43.6, 12.5, 12.6, 13.5, 13.6], [32, 43.6, 8.7, 8, 10.2, 9.7]]) pane([[5.25, a, z0], [5.25, b, z1], [5.25, d, z1], [5.25, c, z0]], [-1, 0, 0]);
    pane([[16, 11.6, 47.35], [19.1, 11.6, 47.35], [19.1, 14.9, 47.35], [16, 14.9, 47.35]], [0, 0, 1]);
    pane([[8.6, 7.8, 47.35], [20.8, 6.6, 47.35], [20.8, 8.1, 47.35], [8.6, 9.3, 47.35]], [0, 0, 1]);
  }
  // Open-air theater behind it.
  box(out, 7.8, 47.3, 19.8, 51.6, 2.15, 'paving', promenade);
  const rows = [1, 3, 5, 6][tier];
  for (let i = 0; i < rows; i++)
    ring(out, [13.8, 45.5], 6.2 + (6.6 * i) / rows, 6.2 + (6.6 * (i + 1)) / rows, 58 * RAD, 122 * RAD, tier < 2 ? 3 : 8, 2.05 + (1.2 * (i + 1)) / rows, 'base', coping);
  // Garden court between the round hall, the fan and the walkways.
  solid(out, [[19.7, 9.4], [33.6, 7], [43.4, 22.5], [23.2, 26], [21.4, 18]], -0.35, 'grass', lawn);
  if (tier) {
    for (const [x0, z0, x1, z1, h] of [[26.4, 11, 31.4, 13.6, 0.9], [33.2, 14.6, 37.6, 19.2, 0.7], [24.6, 19.6, 38, 22, 0.6], [24.4, 13, 27.6, 18, 0.8]])
      solid(out, [[x0, z0], [x1 - 0.8, z0 + 0.2], [x1, z1], [x0 + 0.5, z1 - 0.2]], h, 'grass', hedge, { wall: 'grass', wallColor: hedge });
    if (tier > 1) drum(out, 31.2, 17.4, 2.2, -0.4, 0.05, 'grass', lawn, 16);
    if (tier > 1) solid(out, [[21.4, 10], [23, 10], [25, 18], [25.8, 25], [24.4, 25.3], [23.2, 18]], 1.6, 'grass', hedge);
  }
}

function build(out, tier) {
  water(out, tier);
  readingRooms(out, tier);
  middleDrum(out, tier);
  roundHall(out, tier);
  fanHall(out, tier);
  walkways(out, tier);
  westWing(out, tier);
  poolCourt(out, tier);
  southSide(out, tier);
}

const grade = -0.5;
export const buildSkyline = outward((out) => build(out, 0), { grade, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade, maxTriangles: 4000 });
export const buildModel = outward((out) => build(out, 3), { grade, maxTriangles: 16000 });
