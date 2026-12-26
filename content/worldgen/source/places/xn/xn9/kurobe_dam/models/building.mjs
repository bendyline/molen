/**
 * Kurobe Dam on the Kurobe River, Japan (1963): a concrete arch 186 m high whose crest road bends round a circle of
 * 314 m radius, with ten open spillway bays under the road, catwalks across the downstream face, a straight gravity
 * wing at each end, and the concrete-faced rock of both banks.
 *
 * Frame: the origin is the crown of the crest road, +Z downstream (north) and +X to the west bank. Y = 0 is the floor of
 * the gorge at 1300 m; the road stands at Y = 154 (1454 m). `h` is always the height over the road, `a` the bearing in
 * degrees about the centre of the crest circle, 0 at the crown and positive to the west. `faceRadius` is the
 * downstream face: the arch tightens with depth and its crown leans out over its foot. Its table was fitted to four
 * photographs whose cameras were solved from the mapped crest. Each wing meets the face in a hip (`hip`).
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { RAD, bar, ladder, line, pick, range } from './dome.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.96 },
  steel: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const TOP = 154,
  RADIUS = 314.1,
  FLOOR = -157,
  SHELF = -62;
const PALE = rgb('b8b2a4'),
  GREY = rgb('8d8a83'),
  WEST = rgb('73716e'),
  SOOT = rgb('4c4a48'),
  WING = rgb('7b7974'),
  LAKE = rgb('a6a299'),
  PIER = rgb('95938c'),
  OGEE = rgb('5f5c57'),
  EDGE = rgb('999790'),
  ROAD = rgb('9a918d'),
  WALK = rgb('c8bfad'),
  BLUE = rgb('9ccbd2'),
  PLANK = rgb('9aa9ae'),
  GREEN = rgb('7f9c90'),
  PATCH = rgb('5e636c'),
  WHITE = rgb('c9c9c4'),
  SLAB = rgb('a5a39a'),
  BENCH = rgb('6d6a65'),
  RUST = rgb('6a5e4b'),
  LIP = rgb('b2aa96'),
  BLACK = rgb('35332f');

const shade = (c, k) => c.map((v) => Math.min(1, v * k));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
const noise = (i, j) => {
  const v = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
/** Rows of a table by their first number, which falls; values between rows are mixed. */
function row(table, h) {
  let i = 0;
  while (i + 2 < table.length && h < table[i + 1][0]) i++;
  const [a, b] = [table[i], table[i + 1]],
    t = Math.max(0, Math.min(1, (a[0] - h) / (a[0] - b[0])));
  return a.map((v, k) => v + (b[k] - v) * t);
}
const at = (r, a, h) => [r * Math.sin(a * RAD), TOP + h, RADIUS - r * Math.cos(a * RAD)];

/** Downstream face: height over the road, how far the crown is undercut, how fast the face closes in to the banks. */
const FACE = [
  [0, 0, 0],
  [-12, 0, 0.0026],
  [-25, 2.8, 0.0094],
  [-35, 5, 0.0146],
  [-56, 9, 0.0285],
  [-75, 10, 0.034],
  [-100, 7, 0.037],
  [-130, -2, 0.041],
  [-157, -12, 0.043],
];
const faceRadius = (a, h) => {
  const [, crown, close] = row(FACE, h);
  return 310 + crown - close * (a - 4) * (a - 4);
};
const face = (a, h, d = 0) => at(faceRadius(a, h) - d, a, h);
/** Lake face: height over the road and radius; it leans under the lake until the foot is some 40 m thick. */
const LAKESIDE = [
  [-1.2, 318.4],
  [-20, 323.5],
  [SHELF, 336],
  [FLOOR, 337.7],
];
const lake = (a, h) => at(row(LAKESIDE, h)[1], a, h);
/** Where the arch meets the rock below the wings: [height, east, west]. */
const ROCK = [
  [SHELF, -22.5, 32.5],
  [-86, -20.5, 31],
  [-110, -17, 27.5],
  [-134, -13.5, 23.5],
  [FLOOR, -10, 20],
];
const SPILL = [-7.2, 16.4],
  BAYS = 10;

/** The straight wings: k the bend of the road's centreline, d the way outward, n downstream. */
const EAST = { k: [-152, 39], d: [-0.656, -0.755], n: [-0.755, 0.656], end: 59, side: -1 };
const WESTW = { k: [179.7, 56.5], d: [0.806, -0.592], n: [0.592, 0.806], end: 68.4, side: 1 };
const BATTER = 0.7;
const onWing = (w, s, o, h) => [w.k[0] + w.d[0] * s + w.n[0] * o, TOP + h, w.k[1] + w.d[1] * s + w.n[1] * o];
const wingFace = (w, s, h, d = 0) => onWing(w, s, 4.6 - BATTER * Math.min(0, h) + d, h);
const across = (w, p) => (p[0] - w.k[0]) * w.n[0] + (p[2] - w.k[1]) * w.n[1];
const along = (w, p) => (p[0] - w.k[0]) * w.d[0] + (p[2] - w.k[1]) * w.d[1];
/** The bearing at which a curve round the circle reaches the offset `o` of a wing. */
function meet(w, radius, o) {
  let lo = 20,
    hi = 80;
  for (const _ of range(40)) {
    const m = (lo + hi) / 2;
    if (across(w, at(radius(w.side * m), w.side * m, 0)) < o) lo = m;
    else hi = m;
  }
  return (w.side * (lo + hi)) / 2;
}
/** Where a wing's face ends: the east one's foot steps back as it goes down, under the plaza beside the dam. */
const tip = (w, h) => w.end - (w.side < 0 ? 0.36 * Math.max(0, -12 - h) : 0);
const hip = (w, h) => meet(w, (a) => faceRadius(a, h), 4.6 - BATTER * Math.min(0, h));

/** The colour of the arch: beige in the middle, dark and streaked to the west, black over the outlets. */
function weathered(a, h, i, j) {
  let c = mix(PALE, GREY, (h + 8) / 10 + 0.4);
  if (h < -10) c = mix(c, PALE, 0.9);
  if (a > 15) c = mix(c, WEST, (a - 15) / 7);
  if (a < -9) c = mix(c, GREY, (-9 - a) / 9);
  if (a > 24 && h > -14) c = mix(c, WEST, 0.6);
  const share = (v) => Math.max(0, Math.min(1, v));
  if (h < -40) c = mix(c, SOOT, share((-40 - h) / 12) * share((13 - Math.abs(a + 2)) / 6));
  if (h < -58) c = mix(c, SOOT, share((-58 - h) / 16));
  const side = share((a - 13) / 6) + share((-12 - a) / 6),
    streak = noise(i, 3) > 0.62 ? 0.78 : 1.04;
  return shade(c, (0.96 + 0.08 * noise(i, j)) * (1 + (streak - 1) * side));
}

/** A wall between two rows of points that go the same way. */
const strip = (out, slot, low, high, color) =>
  range(low.length - 1).forEach((i) => quad4(out, slot, low[i], low[i + 1], high[i + 1], high[i], typeof color === 'function' ? color(i) : color));
const steps = (a, b, n) => range(n + 1).map((i) => a + ((b - a) * i) / n);
const joined = (...lists) => lists.flatMap((l, i) => (i ? l.slice(1) : l));

/** Bearings of the face's columns at height h, from the east hip to the west one. */
function columns(detail, h, low) {
  const n = pick(detail, [1, 2, 4, 2, 1], [2, 4, 10, 4, 2], [4, 8, 20, 9, 5], [9, 22, 50, 26, 12]);
  const [, east, west] = row(ROCK, h);
  const middle = [steps(low ? east : -22.5, SPILL[0], n[1]), steps(...SPILL, n[2]), steps(SPILL[1], low ? west : 32.5, n[3])];
  return low ? joined(...middle) : joined(steps(hip(EAST, h), -22.5, n[0]), ...middle, steps(32.5, hip(WESTW, h), n[4]));
}

/** Bearings (arch) and stations (wings) of the plan's two edges, from the east end to the west one. */
function plan(detail, ds, us, back = RADIUS - us) {
  const k = pick(detail, 2, 3, 6, 10),
    n = pick(detail, [1, 3, 5, 2], [1, 5, 10, 4], [3, 8, 20, 8], [8, 14, 40, 16]);
  const out = [];
  const bend = (w, s, a) => {
    const dc = meet(w, () => ds, RADIUS - ds + 0.4),
      uc = meet(w, () => us, back);
    const [p, c, q] = [onWing(w, s, back, 0), at(us, uc, 0), at(us, a, 0)],
      corner = at(ds, dc, 0),
      sc = along(w, corner);
    return range(k + 1).map((i) => {
      const t = i / k,
        U = p.map((v, m) => v * (1 - t) * (1 - t) + 2 * c[m] * t * (1 - t) + q[m] * t * t);
      const D = t <= 0.5 ? onWing(w, s + (sc - s) * t * 2, RADIUS - ds + 0.4, 0) : at(ds, dc + (a - dc) * (t * 2 - 1), 0);
      return { D, U, a: t >= 1 ? a : null, bend: w.side * Math.sin(Math.PI * t) };
    });
  };
  const straight = (w, s0, s1, m) => steps(s0, s1, m).map((s) => ({ D: onWing(w, s, RADIUS - ds + 0.4, 0), U: onWing(w, s, back, 0), a: null, bend: 0 }));
  const curve = (a0, a1, m) => steps(a0, a1, m).map((a) => ({ D: at(ds, a, 0), U: at(us, a, 0), a, bend: 0 }));
  const reach = Math.max(7, along(WESTW, at(us, meet(WESTW, () => us, back), 0)) + 4);
  out.push(...straight(EAST, EAST.end, 26, n[0]));
  out.push(...bend(EAST, 26, -22.5).slice(1));
  out.push(...joined(curve(-22.5, SPILL[0], n[1]), curve(...SPILL, n[2]), curve(SPILL[1], 32.5, n[3])).slice(1));
  out.push(...bend(WESTW, reach, 32.5).reverse().slice(1));
  out.push(...straight(WESTW, reach, WESTW.end, n[0]).slice(1));
  return out;
}
const lift = (p, h) => [p[0], TOP + h, p[2]];

/** The arch and its wings as one closed body under the road. */
function body(out, detail) {
  const upper = pick(
      detail,
      [-1.2, -11.6, SHELF],
      [-1.2, -11.6, -28, -45, SHELF],
      [-1.2, -11.6, -17, -24, -34, -45, -54, SHELF],
      [-1.2, -6, -11.6, -14, -18, -24, -29, -34, -39, -44, -48, -52, -56, SHELF],
    ),
    lower = pick(detail, [SHELF, -110, FLOOR], [SHELF, -86, -110, FLOOR], [SHELF, -72, -86, -98, -110, -122, -134, FLOOR], [SHELF, -68, -74, -80, -86, -92, -98, -104, -110, -118, -126, -134, -145, FLOOR]);
  const sheet = (rows, low) => {
    const grid = rows.map((h) => columns(detail, h, low));
    for (const j of range(rows.length - 1))
      for (const i of range(grid[j].length - 1)) {
        const mid = (grid[j][i] + grid[j][i + 1]) / 2;
        if (rows[j + 1] >= -11.6 && mid > SPILL[0] && mid < SPILL[1]) continue;
        const P = (n, m) => face(grid[m][n], rows[m]);
        quad4(out, 'concrete', P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), weathered(mid, (rows[j] + rows[j + 1]) / 2, i, j));
      }
    return grid;
  };
  const top = sheet(upper, false),
    foot = sheet(lower, true);
  const [edge, middle, deep] = [-1.2, -20, SHELF].map((h) => plan(detail, 310, row(LAKESIDE, h)[1], -4.3).map((e) => ({ ...e, U: lift(e.U, h) })));
  // The lake side, open over the spillway sill.
  for (const i of range(edge.length - 1)) {
    const [p, q] = [edge[i], edge[i + 1]],
      open = p.a !== null && q.a !== null && p.a >= SPILL[0] - 1e-6 && q.a <= SPILL[1] + 1e-6,
      tint = shade(LAKE, 0.94 + 0.1 * noise(i, 9));
    const head = (e) => (open ? lake(e.a, -6) : e.U);
    quad4(out, 'concrete', middle[i + 1].U, middle[i].U, head(p), head(q), tint);
    quad4(out, 'concrete', deep[i + 1].U, deep[i].U, middle[i].U, middle[i + 1].U, tint);
  }
  for (const j of range(lower.length - 1)) {
    const [h, k] = [lower[j], lower[j + 1]],
      [p, q] = [foot[j], foot[j + 1]];
    for (const i of range(p.length - 1)) quad4(out, 'concrete', lake(q[i + 1], k), lake(q[i], k), lake(p[i], h), lake(p[i + 1], h), LAKE);
    quad4(out, 'concrete', lake(q[0], k), face(q[0], k), face(p[0], h), lake(p[0], h), GREY);
    quad4(out, 'concrete', face(q.at(-1), k), lake(q.at(-1), k), lake(p.at(-1), h), face(p.at(-1), h), GREY);
  }
  const last = foot.at(-1);
  strip(out, 'concrete', last.map((a) => face(a, FLOOR)), last.map((a) => lake(a, FLOOR)), GREY);
  // Wings: the sloping face from the hip outward, the end and the shelf underneath.
  for (const w of [EAST, WESTW]) {
    const n = pick(detail, 1, 2, 6, 14),
      rows = upper.map((h, j) => {
        const s = along(w, face(w.side < 0 ? top[j][0] : top[j].at(-1), h));
        return steps(s, tip(w, h), n).map((v, i) => (i ? wingFace(w, v, h) : face(w.side < 0 ? top[j][0] : top[j].at(-1), h)));
      });
    for (const j of range(rows.length - 1)) {
      strip(out, 'concrete', rows[j + 1], rows[j], (i) => shade(WING, (0.92 + 0.12 * noise(i, w.side + 7)) * (0.96 + 0.08 * noise(j, i))));
      const [p, q] = [upper[j], upper[j + 1]];
      quad4(out, 'concrete', rows[j + 1].at(-1), onWing(w, w.end, -4.3, q), onWing(w, w.end, -4.3, p), rows[j].at(-1), WING);
    }
    const cut = edge.findIndex((e) => e.a !== null && Math.abs(e.a - (w.side < 0 ? -22.5 : 32.5)) < 1e-6),
      ring = (w.side < 0 ? deep.slice(0, cut + 1) : deep.slice(cut)).map((e) => e.U);
    if (w.side < 0) ring.reverse();
    const bearings = top.at(-1).filter((a) => (w.side < 0 ? a <= -22.5 + 1e-6 : a >= 32.5 - 1e-6)).map((a) => face(a, SHELF));
    if (w.side < 0) bearings.reverse();
    zip(out, ring, joined(bearings, rows.at(-1)), WING);
  }
}
/** Closes the gap between two lines that start and end side by side. */
function zip(out, a, b, color) {
  let [i, j] = [0, 0];
  while (i + 1 < a.length || j + 1 < b.length) {
    const t = (k, l) => k / (l.length - 1);
    if (j + 1 >= b.length || (i + 1 < a.length && t(i + 1, a) <= t(j + 1, b))) tri(out, 'concrete', a[i], b[j], a[++i], color);
    else tri(out, 'concrete', a[i], b[j], b[++j], color);
  }
}

/** Ten open bays: the sill with its curved fall, the lip under it and the piers that carry the road. */
function spillway(out, detail) {
  const n = pick(detail, 1, 1, 2, 5),
    profile = pick(
      detail,
      [
        [-6, row(LAKESIDE, -6)[1]],
        [-6, 314.5],
        [-10.2, 308.8],
        [-11.6, 308.8],
        [-11.6, 310],
      ],
      [
        [-6, row(LAKESIDE, -6)[1]],
        [-6, 314.5],
        [-10.2, 308.8],
        [-11.6, 308.8],
        [-11.6, 310],
      ],
      [
        [-6, row(LAKESIDE, -6)[1]],
        [-6, 314.8],
        [-7.4, 311.6],
        [-10.2, 308.8],
        [-11.6, 308.8],
        [-11.6, 310],
      ],
      [
        [-6, row(LAKESIDE, -6)[1]],
        [-6, 315.6],
        [-6.4, 313.6],
        [-7.4, 311.8],
        [-8.7, 310.2],
        [-10.2, 308.8],
        [-11.6, 308.8],
        [-11.6, 310],
      ],
    );
  const bearings = steps(...SPILL, (detail ? BAYS : 5) * n);
  for (const j of range(profile.length - 1)) {
    const [[h0, r0], [h1, r1]] = [profile[j], profile[j + 1]],
      color = h1 <= -11 ? EDGE : j ? OGEE : LAKE;
    for (const i of range(bearings.length - 1)) {
      const [p, q] = [bearings[i], bearings[i + 1]];
      quad4(out, 'concrete', at(r1, p, h1), at(r1, q, h1), at(r0, q, h0), at(r0, p, h0), shade(color, 0.94 + 0.12 * noise(i, j)));
    }
  }
  // The lip stands out from the wall beside it: its two ends are closed.
  const k = profile.findIndex(([, r]) => r < 310),
    [[h0, r0], [h1, r1]] = [profile[k - 1], profile[k]],
    end = [[h0 + ((h1 - h0) * (r0 - 310)) / (r0 - r1), 310], ...profile.slice(k)];
  for (const a of SPILL) {
    const loop = end.map(([h, r]) => at(r, a, h));
    fan(out, 'concrete', a === SPILL[0] ? loop : loop.reverse(), EDGE);
  }
  const pitch = (SPILL[1] - SPILL[0]) / BAYS;
  for (const i of detail ? range(BAYS + 1) : [0, 5, 10]) {
    const w = 0.15,
      mid = SPILL[0] + i * pitch + (i === 0 ? w : i === BAYS ? -w : 0),
      P = (r, k, h) => at(r, mid + k * w, h);
    const [f, b, l, t] = [309.4, 317.6, -10.4, -1.2];
    quad4(out, 'concrete', P(f, -1, l), P(f, 1, l), P(f, 1, t), P(f, -1, t), PIER);
    quad4(out, 'concrete', P(b, 1, -6), P(b, -1, -6), P(b, -1, t), P(b, 1, t), LAKE);
    for (const k of [-1, 1])
      quad4(out, 'concrete', P(k < 0 ? b : f, k, k < 0 ? -6.1 : l), P(k < 0 ? f : b, k, k < 0 ? l : -6.1), P(k < 0 ? f : b, k, t), P(k < 0 ? b : f, k, t), shade(PIER, 0.86));
  }
  // The plain wall ends beside the first and the last bay.
  for (const [a, s] of [
    [SPILL[0], 1],
    [SPILL[1], -1],
  ]) {
    const q = [at(310, a, -11.6), at(318.4, a, -11.6), at(318.4, a, -1.2), at(310, a, -1.2)];
    quad4(out, 'concrete', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), PIER);
  }
}

/** The road on the crest, its walkway along the lake, kerbs, fascias and light blue railings. */
function crest(out, detail) {
  const path = plan(detail, 309.4, 319.1),
    P = (e, f, h) => lift(e.D.map((v, i) => v + (e.U[i] - v) * f), h);
  const depth = -1.3,
    kerb = detail > 1 ? 0.22 : 0;
  for (const i of range(path.length - 1)) {
    const [p, q] = [path[i], path[i + 1]];
    const wide = (e, m) => m / Math.hypot(e.U[0] - e.D[0], e.U[2] - e.D[2]),
      edge = (e) => wide(e, 0.5),
      pale = (e) => wide(e, 0.6) + (e.bend < 0 ? -e.bend * 0.4 : 0),
      walk = (e) => 1 - wide(e, 1.6);
    const lane = (f0, f1, h0, h1, color) => quad4(out, 'road', P(p, f0(p), h0), P(q, f0(q), h0), P(q, f1(q), h1), P(p, f1(p), h1), color);
    lane(() => 0, edge, kerb, kerb, EDGE);
    if (kerb) lane(edge, edge, kerb, 0, EDGE);
    lane(edge, pale, 0, 0, WALK);
    lane(pale, walk, 0, 0, shade(ROAD, 0.985 + 0.03 * noise(i, 1)));
    if (kerb) lane(walk, walk, 0, kerb, WALK);
    lane(walk, () => 1, kerb, kerb, WALK);
    quad4(out, 'concrete', P(p, 0, depth), P(q, 0, depth), P(q, 0, kerb), P(p, 0, kerb), shade(EDGE, 0.92 + 0.14 * noise(i, 2)));
    quad4(out, 'concrete', P(q, 1, depth), P(p, 1, depth), P(p, 1, kerb), P(q, 1, kerb), shade(LAKE, 0.92 + 0.14 * noise(i, 4)));
    quad4(out, 'concrete', P(p, 1, depth), P(q, 1, depth), P(q, 0, depth), P(p, 0, depth), PIER);
  }
  for (const [e, s] of [
    [path[0], 1],
    [path.at(-1), -1],
  ]) {
    const q = [P(e, 1, depth), P(e, 0, depth), P(e, 0, kerb), P(e, 1, kerb)];
    quad4(out, 'concrete', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), EDGE);
  }
  for (const f of [0.025, 0.985]) railing(out, detail, path.map((e) => P(e, f, kerb)), 24);
}

/** A railing: posts and three bars close up, a thin see-through band further off; concrete posts now and then. */
function railing(out, detail, points, blocks = 0) {
  if (!detail) return;
  const h = 1.15;
  if (detail === 3) {
    for (const k of [h, 0.8, 0.45]) line(out, 'steel', points.map((p) => [p[0], p[1] + k, p[2]]), 0.05, BLUE, 3);
  } else line(out, 'steel', points.map((p) => [p[0], p[1] + h - 0.2, p[2]]), detail > 1 ? 0.12 : 0.2, BLUE, 3);
  let [left, next] = [0, blocks / 2];
  for (const i of range(points.length - 1)) {
    const [a, b] = [points[i], points[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      p = (t) => a.map((v, k) => v + ((b[k] - v) * t) / l);
    if (detail === 3) for (let t = 1.2; t < l; t += 2.6) bar(out, 'steel', p(t), [p(t)[0], p(t)[1] + h, p(t)[2]], 0.06, BLUE, 3);
    for (; blocks && detail > 1 && next < left + l; next += blocks) {
      const [c, d] = [p(Math.max(0, next - left - 0.8)), p(Math.min(l, next - left + 0.8))];
      for (const [q, r] of [
        [c, d],
        [d, c],
      ]) {
        const o = [((r[2] - q[2]) / 1.6) * -0.2, 0, ((r[0] - q[0]) / 1.6) * 0.2];
        quad4(out, 'concrete', [q[0] + o[0], q[1], q[2] + o[2]], [r[0] + o[0], r[1], r[2] + o[2]], [r[0] + o[0], r[1] + 1.2, r[2] + o[2]], [q[0] + o[0], q[1] + 1.2, q[2] + o[2]], PIER);
      }
    }
    left += l;
  }
}

/** A shelf standing out from the dam along points [foot, outward], with brackets under it. */
function shelf(out, detail, points, width, color, slot = 'steel') {
  const t = detail > 1 ? 0.3 : 0.5,
    P = ([p, n], d, y) => [p[0] + n[0] * d, p[1] + y, p[2] + n[1] * d];
  for (const i of range(points.length - 1)) {
    const [p, q] = [points[i], points[i + 1]];
    quad4(out, slot, P(p, width, 0), P(q, width, 0), P(q, -0.8, 0), P(p, -0.8, 0), color);
    quad4(out, slot, P(p, width, -t), P(q, width, -t), P(q, width, 0), P(p, width, 0), shade(color, 0.9));
    quad4(out, slot, P(p, -0.8, -t), P(q, -0.8, -t), P(q, width, -t), P(p, width, -t), shade(color, 0.6));
  }
  for (const [e, s] of [
    [points[0], 1],
    [points.at(-1), -1],
  ]) {
    const q = [P(e, -0.8, -t), P(e, width, -t), P(e, width, 0), P(e, -0.8, 0)];
    quad4(out, slot, ...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), shade(color, 0.8));
  }
  if (detail === 3)
    points.forEach((e, i) => {
      if (i % 2 === 0) bar(out, 'steel', P(e, -0.4, -1.3), P(e, width * 0.85, -t), 0.07, shade(color, 0.8), 3);
    });
}
const radial = (a) => [-Math.sin(a * RAD), Math.cos(a * RAD)];
const onFace = (h, a0, a1, n) => steps(a0, a1, n).map((a) => [face(a, h), radial(a)]);

function catwalks(out, detail) {
  if (!detail) return;
  const n = (k) => Math.max(2, Math.round(k * pick(detail, 0, 0.25, 0.6, 1.6)));
  for (const [h, west, wide] of [
    [-12.1, 36.5, 1.5],
    [-23.8, 38.5, 1.5],
  ]) {
    const corner = hip(EAST, h),
      s0 = along(EAST, face(corner, h)),
      both = [EAST.n[0] + radial(corner)[0], EAST.n[1] + radial(corner)[1]],
      l = Math.hypot(...both),
      grow = 1 / Math.max(0.4, (both[0] * EAST.n[0] + both[1] * EAST.n[1]) / l);
    const wing = steps(14, s0, n(16)).map((s) => [wingFace(EAST, s, h), EAST.n]);
    wing[wing.length - 1] = [face(corner, h), both.map((v) => (v / l) * grow)];
    const east = [...wing, ...onFace(h, corner, corner + 7, n(8)).slice(1)];
    shelf(out, detail, east, wide, PLANK);
    railing(out, detail, east.map(([p, v]) => [p[0] + v[0] * wide * 0.95, p[1], p[2] + v[1] * wide * 0.95]));
    shelf(out, detail, onFace(h, corner + 7, SPILL[0], n(14)), 2.6, PLANK, 'concrete');
    if (h < -13) shelf(out, detail, onFace(h, ...SPILL, n(24)), 1.4, PLANK);
    const far = onFace(h, SPILL[1], west, n(20));
    shelf(out, detail, far, wide, PLANK);
    railing(out, detail, far.map(([p, v]) => [p[0] + v[0] * wide * 0.95, p[1], p[2] + v[1] * wide * 0.95]));
  }
  for (const [h, a, b] of [
    [-56, -13.5, 34],
    [-68, -13, 31],
  ]) {
    const path = onFace(h, a, b, n(44));
    shelf(out, detail, path, 1.8, GREEN);
    if (detail > 1) line(out, 'steel', path.map(([p, v]) => [p[0] + v[0] * 1.7, p[1] + 1.1, p[2] + v[1] * 1.7]), 0.06, GREEN, 3);
  }
}

/** What marks the great face: dark joints, light ones, the lift shaft's ladder, the stairs and the outlets. */
function marks(out, detail) {
  if (!detail) return;
  const rows = (h0, h1, k) => steps(h0, h1, Math.max(1, Math.round(((h0 - h1) / 60) * pick(detail, 0, 2, 5, 9)))).map((h) => [h, k]);
  const seam = (a, width, h0, h1, color, d = 0.12) => {
    const list = rows(h0, h1),
      half = width / 2 / 310 / RAD;
    strip(out, 'dark', list.map(([h]) => face(a - half, h, d)), list.map(([h]) => face(a + half, h, d)), color);
  };
  const joints = [
    [21.3, 1.1, -1.6, -55.5, BLACK],
    [15.5, 0.8, -12.5, -55.5, BLACK],
    [19, 1.2, -12.8, -38, SOOT],
    [-19.2, 0.6, -1.6, -23, SOOT],
    [-15.1, 0.6, -1.6, -55, SOOT],
    [-11, 0.6, -1.6, -50, SOOT],
    [27, 0.5, -1.6, -11.8, SOOT],
    [24.4, 0.9, -24.5, -50, SOOT],
    [29, 0.8, -12.8, -40, SOOT],
  ];
  for (const j of detail > 1 ? joints : joints.slice(0, 2)) seam(...j);
  if (detail === 3)
    for (const [a, h0, h1] of [
      [-4.5, -24.6, -46],
      [7.6, -24.6, -52],
      [10.2, -24.6, -52],
      [12.8, -24.6, -55],
      [18, -24.6, -55],
      [26.2, -24.6, -54],
      [31.2, -24.6, -55],
      [23, -57, -67],
    ])
      seam(a, 0.3, h0, h1, WALK, 0.1);
  if (detail < 2) return;
  // The ladder on the middle of the face and the stairs on its west end.
  const width = 1.5,
    side = (a) => [Math.cos(a * RAD), 0, Math.sin(a * RAD)];
  ladder(out, 'steel', steps(-12.3, -67, pick(detail, 0, 0, 4, 10)).map((h) => face(2.6, h, 0.4)), GREEN, { width, r: 0.12, step: pick(detail, 0, 0, 5, 1.6), side: side(2.6), sides: 3 });
  ladder(out, 'steel', steps(-1.6, -61, pick(detail, 0, 0, 4, 10)).map((h) => face(33.6, h, 0.35)), PLANK, { width: 0.8, r: 0.09, step: pick(detail, 0, 0, 5, 1.2), side: side(33.6), sides: 3 });
  for (const h of steps(-5, -59, pick(detail, 0, 0, 6, 12))) shelf(out, 2, onFace(h, 33.4, 33.9, 1), 1.3, PLANK);
  shelf(out, 2, onFace(-37, 34.6, 35.7, 1), 1.5, PLANK);
  shelf(out, 2, onFace(-33, -0.2, 5.4, 3), 0.9, GREEN);
  // Between the two lower catwalks: green steel and the mouths of the three outlets.
  for (const a of steps(-13, 13.5, pick(detail, 0, 0, 7, 14))) bar(out, 'steel', face(a, -67.8, 1.6), face(a, -56.4, 1.6), 0.2, GREEN, 4);
  for (const [a, r] of [
    [-3, 2.1],
    [10.8, 2.1],
    [4.4, 1.5],
  ]) {
    const [c, n, u] = [face(a, -62, 0), radial(a), side(a)],
      k = pick(detail, 0, 0, 6, 12);
    const P = (i, d, q) => {
      const t = ((i + 0.5) / k) * 2 * Math.PI;
      return [c[0] + n[0] * d + u[0] * Math.cos(t) * q, c[1] + Math.sin(t) * q, c[2] + n[1] * d + u[2] * Math.cos(t) * q];
    };
    const o = [c[0] + n[0] * 3.2, c[1], c[2] + n[1] * 3.2];
    for (const i of range(k)) {
      quad4(out, 'steel', P(i + 1, -1, r), P(i, -1, r), P(i, 5, r), P(i + 1, 5, r), GREEN);
      quad4(out, 'steel', P(i, 5, r), P(i + 1, 5, r), P(i + 1, 5, r * 0.8), P(i, 5, r * 0.8), shade(GREEN, 0.8));
      quad4(out, 'dark', P(i, 3.2, r * 0.8), P(i + 1, 3.2, r * 0.8), P(i + 1, 5, r * 0.8), P(i, 5, r * 0.8), BLACK);
      tri(out, 'dark', o, P(i, 3.2, r * 0.8), P(i + 1, 3.2, r * 0.8), BLACK);
    }
  }
}

/** The east wing's face: a light upright strip, dark patched joints and a ladder with landings. */
function eastWing(out, detail) {
  if (!detail) return;
  const band = (s, width, h0, h1, color) => {
    const P = (v, h) => wingFace(EAST, v, h, 0.12);
    quad4(out, 'dark', P(s + width / 2, h1), P(s - width / 2, h1), P(s - width / 2, h0), P(s + width / 2, h0), color);
  };
  band(14.8, 1.5, -1.5, -40, WHITE);
  for (const s of [24.3, 33.4, 42.2]) band(s, 1, -1.5, -34, PATCH);
  if (detail < 2) return;
  const P = (v, h) => wingFace(EAST, v, h, 0.11);
  quad4(out, 'dark', P(41.7, -5.2), P(33.9, -5.2), P(33.9, -4.2), P(41.7, -4.2), PATCH);
  ladder(out, 'steel', [wingFace(EAST, 1, -12.2, 0.3), wingFace(EAST, 1, -34, 0.3)], BLUE, { width: 0.8, r: 0.08, step: pick(detail, 0, 0, 4, 0.9), side: [EAST.d[0], 0, EAST.d[1]], sides: 3 });
  for (const h of [-15.5, -19, -22, -27.5, -31]) {
    const path = [2.4, -0.4].map((s) => [wingFace(EAST, s, h), EAST.n]);
    shelf(out, 2, path, 1.5, BLUE);
    if (detail === 3) railing(out, 3, path.map(([p, v]) => [p[0] + v[0] * 1.4, p[1], p[2] + v[1] * 1.4]));
  }
}

/** A solid stood on its stepped front: rows [h, points] from the top down, carried back into the hill. */
function rockwork(out, rows, back, colors, ledge) {
  const P = (h, [x, z]) => [x, TOP + h, z];
  const ring = ([h, front]) => [...front, ...back].map((p) => P(h, p));
  rows.slice(1).forEach((r, j) => {
    const [a, b] = [ring(rows[j]), ring(r)];
    for (const i of range(a.length)) {
      const k = (i + 1) % a.length;
      const tint = shade(colors(j, i), 0.93 + 0.12 * noise(i, j + 11));
      tri(out, 'concrete', b[i], b[k], a[k], tint);
      tri(out, 'concrete', b[i], a[k], a[i], tint);
    }
  });
  if (ledge)
    rows.slice(2).forEach(([h, front]) => {
      line(out, 'concrete', front.slice(1).map((p) => P(h, p)), 0.28, LIP, 3);
    });
  const cap = (r, up) => {
    const p = ring(r),
      n = rows[0][1].length;
    zip(out, p.slice(0, n), [p.at(-1), ...p.slice(n, -1).reverse()], up ? SLAB : BENCH);
  };
  cap(rows[0], true);
  cap(rows.at(-1), false);
}
/** The west bank below the crest, cast in lifts of some nine metres; plan corners read from two photographs. */
const BUTTRESS = [
  [-53, [181, 78], [179, 82.5], [177, 86.5], [177, 91]],
  [-64, [184, 70], [172, 76], [171, 83], [172, 90.5]],
  [-73.2, [176, 65.5], [162, 71.5], [161, 81.5], [164, 91.5]],
  [-82.4, [168, 57], [153, 62], [149, 77], [153, 90]],
  [-91.6, [150, 54], [141, 66], [141, 81], [143, 95]],
  [-100.8, [141, 50], [131, 65], [128, 84], [133, 100]],
  [-110, [137, 44], [125, 63], [123, 88], [127, 103]],
  [-119.2, [130, 42.5], [119, 65], [117.5, 90], [121, 105]],
  [-128.4, [123, 42.5], [113, 67], [111, 91], [114, 107]],
  [-137.6, [115, 43], [105, 70], [103, 93], [106, 107]],
  [-146.8, [106, 44], [97, 73], [95, 94], [98, 106]],
  [FLOOR, [98, 46], [90, 73], [88, 93], [91, 105]],
];
/** A concrete skin on a slope: rows of [x, h, z] from the top down, `deep` metres thick. */
function skin(out, detail, rows, deep, color) {
  const down = (p) => [p[0], TOP + p[1] - deep, p[2]],
    up = (p) => [p[0], TOP + p[1], p[2]],
    n = pick(detail, 1, 1, 2, 4);
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  for (const j of range(rows.length - 1))
    for (const k of range(n)) {
      const [a, b] = [rows[j].map((p, i) => lerp(p, rows[j + 1][i], k / n)), rows[j].map((p, i) => lerp(p, rows[j + 1][i], (k + 1) / n))];
      for (const i of range(a.length - 1)) {
        const tint = shade(color, 0.9 + 0.16 * noise(j * 5 + k, i));
        tri(out, 'concrete', up(a[i]), up(b[i]), up(b[i + 1]), tint);
        tri(out, 'concrete', up(a[i]), up(b[i + 1]), up(a[i + 1]), tint);
        tri(out, 'concrete', down(b[i]), down(a[i]), down(b[i + 1]), color);
        tri(out, 'concrete', down(a[i]), down(a[i + 1]), down(b[i + 1]), color);
      }
      quad4(out, 'concrete', down(a[0]), down(b[0]), up(b[0]), up(a[0]), color);
      quad4(out, 'concrete', down(b.at(-1)), down(a.at(-1)), up(a.at(-1)), up(b.at(-1)), color);
    }
  const [t, b] = [rows[0], rows.at(-1)];
  for (const i of range(t.length - 1)) {
    quad4(out, 'concrete', down(t[i + 1]), down(t[i]), up(t[i]), up(t[i + 1]), color);
    quad4(out, 'concrete', down(b[i]), down(b[i + 1]), up(b[i + 1]), up(b[i]), color);
  }
}
const WEST_SLAB = [
  [[263, 14, 96], [250, 15, 117], [235, 16, 137]],
  [[236, 7, 91], [223, 6, 108], [211, 2, 127]],
  [[205, 2, 81], [203, -5, 98], [202, -4, 118]],
  [[186, -14, 69], [184, -26, 88], [182, -27, 109]],
  [[182, -50, 77], [180, -52, 84], [178, -52, 92]],
];
const EAST_SLAB = [
  [[-184, 7, 87], [-189, 7, 97], [-176, 2, 109]],
  [[-168, -13, 86], [-166, -11, 97], [-158, -15, 108]],
  [[-143, -39, 84], [-140, -39, 91], [-138, -41, 98]],
];

function banks(out, detail) {
  const rows = BUTTRESS.filter((_, i) => detail > 1 || i % (detail ? 2 : 4) === 0).map(([h, ...front]) => {
    const inner = h > SHELF ? face(35.5, h, -5) : at(313, Math.min(32, row(ROCK, h)[2]) - 1.5, h);
    return [h, [[inner[0], inner[2]], ...front]];
  });
  rockwork(out, rows, [[222, 118], [222, 60]], (j) => mix(BENCH, RUST, detail > 1 ? (j - 4) / 6 : (j * (detail ? 2 : 4) - 4) / 6), detail === 3);
  skin(out, detail, WEST_SLAB, 12, SLAB);
  skin(out, detail, EAST_SLAB, 11, SLAB);
}

/** The square mouth of the road tunnel at the west end. */
function portal(out, detail) {
  const s = WESTW.end,
    P = (o, h, t) => onWing(WESTW, s + t, o, h);
  const [l, r, t, b] = [-6, 6, 7.4, -16],
    [il, ir, it] = [-4.2, 4.2, 5.4];
  const quad = (p, q, color, slot = 'concrete') => quad4(out, slot, P(p[0], p[1], p[2]), P(q[0], p[1], q[2]), P(q[0], q[1], q[2]), P(p[0], q[1], p[2]), color);
  quad([r, b, 0], [ir, t, 0], LAKE);
  quad([il, b, 0], [l, t, 0], LAKE);
  quad([ir, it, 0], [il, t, 0], LAKE);
  quad([ir, b, 0], [il, 0, 0], LAKE);
  quad([l, b, 0], [l, t, 9], PIER);
  quad([r, b, 9], [r, t, 0], PIER);
  quad([l, b, 9], [r, t, 9], PIER);
  quad4(out, 'concrete', P(r, t, 0), P(l, t, 0), P(l, t, 9), P(r, t, 9), SLAB);
  quad([ir, 0, 0], [ir, it, 5], shade(PIER, 0.6));
  quad([il, 0, 5], [il, it, 0], shade(PIER, 0.6));
  quad([ir, 0, 5], [il, it, 5], BLACK, 'dark');
  quad4(out, 'concrete', P(ir, it, 0), P(ir, it, 5), P(il, it, 5), P(il, it, 0), shade(PIER, 0.6));
  quad4(out, 'road', P(ir, 0, 0), P(il, 0, 0), P(il, 0, 5), P(ir, 0, 5), ROAD);
  if (detail > 1) for (const o of [-3.9, 3.9]) bar(out, 'steel', P(o, 0, 0.4), P(o, it, 0.4), 0.15, BLUE, 4);
}

function draw(out, detail) {
  body(out, detail);
  spillway(out, detail);
  crest(out, detail);
  catwalks(out, detail);
  marks(out, detail);
  eastWing(out, detail);
  banks(out, detail);
  portal(out, detail);
}

const level = (detail, maxTriangles) => layered(outward((out) => draw(out, detail), { maxTriangles }), { over: ['concrete', 'road', 'dark', 'steel'] });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
