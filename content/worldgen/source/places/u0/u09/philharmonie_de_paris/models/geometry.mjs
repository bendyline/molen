/** The folded aluminium hill, its great screen, the polished foyer and the raised forecourt of the Philharmonie. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

// Local frame: x east, z south, y above 51.3 m NGF. Plan and heights are read from the IGN LiDAR HD
// surface grid (Licence Ouverte 2.0); the south front is measured in an open photograph of July 2026.

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.78 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.2, roughness: 0.52 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.3, roughness: 0.3 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.81 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark recessed concert-hall glazing',
    roughness: 0.35,
    metallic: 0.31,
  },
};

const paving = rgb('cfcabd');
const path = rgb('dcd7ca');
const stone = rgb('b3afa5');
const stair = rgb('b9bbb9');
const riser = rgb('7e8385');
const pearl = rgb('c4c8c9');
const slate = rgb('5d646b');
const shade = rgb('24282c');
const ribs = rgb('4a5056');
const doors = rgb('4d4a42');
const glass = rgb('33434d');
const solar = rgb('38475c');
const bird = rgb('2d333a');
const mixed = [rgb('45403b'), rgb('8f8c86'), rgb('6b6762')];
const pale = rgb('dfe2e2');

/** Roof corners, fitted to the LiDAR surface (median error 0.2 m); the first twenty-four go round the edge. */
const NET = [
  [30.5, 12.4, -72.5],
  [33.6, 16, -56],
  [36.6, 22.1, -38],
  [38.6, 27.9, -16],
  [40.6, 33.4, 0],
  [42.6, 35.1, 18],
  [43, 33.4, 32],
  [43.2, 32, 47],
  [22, 38.6, 53.4],
  [0, 35.9, 60.6],
  [-13, 35.6, 65.4],
  [-31, 35.8, 66],
  [-32.4, 35.9, 58],
  [-36, 33.5, 50],
  [-40.2, 30.3, 38],
  [-43, 32.2, 22],
  [-43, 31.6, 0],
  [-42.2, 33.5, -13.5],
  [-35, 32.2, -19.5],
  [-20, 29.8, -31.5],
  [-9.5, 27.1, -40],
  [-2, 23.5, -47.5],
  [8, 18.8, -54.5],
  [18, 15, -62.5],
  [-37, 32.3, -12],
  [-36, 34.3, 24],
  [-6, 36.7, -4.5],
  [-20, 37.1, 8],
  [24, 37.8, 8.5],
  [29, 38.4, 30],
  [22, 37.8, 48],
  [-10, 37.9, 46],
  [14.5, 32.1, -29],
  [29.5, 36, -1],
  [3, 34, -19],
  [-15, 31.6, -26],
  [12, 26.3, -40],
  [-8, 30.3, -34],
  [22, 19, -52],
  [24, 25.6, -38],
  [14, 20.6, -50],
  [-30, 35, 14],
  [-31, 35.7, 48],
  [2, 31.2, -31],
];
const FACETS = [
  [10, 11, 12],
  [0, 1, 23],
  [16, 17, 24],
  [17, 18, 24],
  [14, 15, 25],
  [16, 24, 27],
  [24, 26, 27],
  [4, 5, 28],
  [26, 27, 28],
  [6, 7, 29],
  [5, 6, 29],
  [5, 28, 29],
  [7, 8, 30],
  [7, 29, 30],
  [8, 9, 30],
  [9, 10, 31],
  [27, 28, 31],
  [28, 29, 31],
  [9, 30, 31],
  [29, 30, 31],
  [3, 4, 33],
  [4, 28, 33],
  [3, 32, 33],
  [26, 28, 34],
  [28, 33, 34],
  [32, 33, 34],
  [18, 19, 35],
  [18, 24, 35],
  [24, 26, 35],
  [26, 34, 35],
  [21, 22, 36],
  [19, 20, 37],
  [19, 35, 37],
  [1, 2, 38],
  [1, 23, 38],
  [2, 3, 39],
  [3, 32, 39],
  [32, 36, 39],
  [2, 38, 39],
  [22, 23, 40],
  [23, 38, 40],
  [22, 36, 40],
  [38, 39, 40],
  [36, 39, 40],
  [15, 16, 41],
  [15, 25, 41],
  [16, 27, 41],
  [27, 31, 41],
  [25, 31, 41],
  [10, 12, 42],
  [10, 31, 42],
  [12, 13, 42],
  [13, 14, 42],
  [14, 25, 42],
  [25, 31, 42],
  [34, 35, 43],
  [35, 37, 43],
  [20, 21, 43],
  [20, 37, 43],
  [21, 36, 43],
  [32, 34, 43],
  [32, 36, 43],
];
const EDGE = 24;
/** Corners of the paved belvedere and of the paved strip before the screen. */
const PAVED = new Set([8, 9, 10, 11, 26, 27, 28, 29, 30, 31]);

// ---------------------------------------------------------------- small helpers

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const atY = ([x, , z], y) => [x, y, z];
const lift = ([x, y, z], d) => [x, y + d, z];
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const UV = [
  [0, 0],
  [1, 0],
  [1, 1],
];

/** One triangle that looks along `toward`. */
function tri(out, slot, a, b, c, toward, color) {
  const n = normalFor(a, b, c);
  const p = dot(n, toward) >= 0 ? [a, b, c] : [a, c, b];
  out.addTriangle(slot, 'palette:#ffffff', p, normalFor(...p), UV, color);
}

/** Two triangles with one common winding, so that a bent plate never shows its back in one half. */
function quad(out, slot, a, b, c, d, toward, color) {
  const n = normalFor(a, b, c).map((v, i) => v + normalFor(a, c, d)[i]);
  const p = dot(n, toward) >= 0 ? [a, b, c, d] : [d, c, b, a];
  tri(out, slot, p[0], p[1], p[2], normalFor(p[0], p[1], p[2]), color);
  tri(out, slot, p[0], p[2], p[3], normalFor(p[0], p[2], p[3]), color);
}

function cap(out, slot, points, toward, color) {
  const index = earcut(points.flatMap(([x, , z]) => [x, z]));
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => points[index[i + k]]);
    // Clipped outlines can leave a hairline between three points in a row.
    if (Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])) < 0.01) continue;
    tri(out, slot, a, b, c, toward, color);
  }
}

/** Horizontal direction that leaves the outline between two neighbouring corners. */
function outOf(points, a, b) {
  let cx = 0;
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const q = points[(i + 1) % points.length];
    area += p[0] * q[2] - q[0] * p[2];
  }
  cx = area > 0 ? 1 : -1;
  return [(b[2] - a[2]) * cx, 0, (a[0] - b[0]) * cx];
}

/** Walls round an outline from its own heights down to `base` (a number or one height a corner). */
function skirt(out, slot, points, base, color, skip = []) {
  for (let i = 0; i < points.length; i++) {
    if (skip.includes(i)) continue;
    const j = (i + 1) % points.length;
    const a = points[i];
    const b = points[j];
    const lo = (k) => (typeof base === 'number' ? base : base[k]);
    quad(out, slot, atY(a, lo(i)), atY(b, lo(j)), b, a, outOf(points, a, b), color);
  }
}

/** Repeatable numbers for the scattered birds. */
function dice(seed) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** How the bird pattern steps with the detail level: wing span, share of birds drawn, distance from the plate. */
const FLOCK = [
  null,
  { size: 3.4, share: 0.1, off: 0.12 },
  { size: 1.9, share: 0.7, off: 0.07 },
  { size: 1.15, share: 3, off: 0.05 },
];

/** Scatter dark (or pale) birds over triangles that look along `toward`; `rate` is birds a square metre. */
function birds(out, detail, seed, triangles, toward, rate, colors = [bird], crowd = 1) {
  const f = FLOCK[detail];
  if (!f) return;
  const roll = dice(seed);
  const flock = [];
  for (const [a, b, c, inner] of triangles) {
    let n = normalFor(a, b, c);
    if (dot(n, toward) < 0) n = n.map((v) => -v);
    const ab = sub(b, a);
    const ac = sub(c, a);
    const cross = [
      ab[1] * ac[2] - ab[2] * ac[1],
      ab[2] * ac[0] - ab[0] * ac[2],
      ab[0] * ac[1] - ab[1] * ac[0],
    ];
    const area = Math.sqrt(dot(cross, cross)) / 2;
    const length = (p, q) => Math.sqrt(dot(sub(p, q), sub(p, q)));
    const heights = [
      (2 * area) / length(b, c),
      (2 * area) / length(a, c),
      (2 * area) / length(a, b),
    ];
    // Up the plate: world up on walls, north on flat roofs.
    const lead = Math.abs(n[1]) > 0.95 ? [0, 0, -1] : UP;
    const k = dot(lead, n);
    let v = lead.map((q, i) => q - n[i] * k);
    const vl = Math.sqrt(dot(v, v));
    v = v.map((q) => q / vl);
    const u = [v[1] * n[2] - v[2] * n[1], v[2] * n[0] - v[0] * n[2], v[0] * n[1] - v[1] * n[0]];
    for (let i = 0; i < f.share * area * crowd; i++) {
      let p = roll();
      let q = roll();
      const chance = roll();
      const turn = (roll() - 0.5) * 1.5;
      const grow = 0.8 + 0.4 * roll();
      if (p + q > 1) {
        p = 1 - p;
        q = 1 - q;
      }
      const w = [1 - p - q, p, q];
      const s = (f.size * grow) / 2;
      // Keep clear of the edges, but not of the seam between the two halves of one plate.
      if (w.some((x, j) => j !== inner && x * heights[j] < s * 0.85)) continue;
      // Tones lie a few centimetres apart, so that wings that touch never flicker.
      const tone = i % colors.length;
      const off = f.off + tone * 0.03;
      const at = a.map((x, j) => x * w[0] + b[j] * w[1] + c[j] * w[2] + n[j] * off);
      if (chance > rate(at) || flock.some((o) => length(o, at) < f.size * 0.78)) continue;
      flock.push(at);
      const put = (dx, dy) =>
        at.map((x, j) => x + (u[j] * (dx - dy * turn) + v[j] * (dy + dx * turn)) * s);
      const color = colors[tone];
      const nose = put(0, 0.62);
      const notch = put(0, 0.05);
      tri(out, 'metal', nose, put(-1, -0.35), notch, n, color);
      tri(out, 'metal', nose, notch, put(1, -0.35), n, color);
    }
  }
}

const even = (r) => () => r;

/** Height of the folded roof over a point of the plan. */
function roofY(x, z) {
  let best = 0;
  let miss = -Infinity;
  for (const f of FACETS) {
    const [a, b, c] = f.map((i) => NET[i]);
    const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
    const p = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d;
    const q = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d;
    const r = 1 - p - q;
    const inside = Math.min(p, q, r);
    if (inside > miss) {
      miss = inside;
      best = p * a[1] + q * b[1] + r * c[1];
    }
  }
  return best;
}

// ---------------------------------------------------------------- the parts

/** Along and across the great screen: s runs from its west tip to the east end, o to the south. */
const P = (s, o, y) => [-40 + 0.94152 * s + 0.33696 * o, y, 79 - 0.33696 * s + 0.94152 * o];
const SOUTH = [0.33696, 0, 0.94152];
const NORTH = [-0.33696, 0, -0.94152];
const WEST = [-1, 0, 0];

const podium = [
  [-57, 10.8, -23],
  [33, 7, -91],
  [35, 7, -70],
  [38, 9.6, -36],
  [46, 10.2, -4],
  [46.4, 10.6, 18],
  [45.8, 10.9, 44],
  [44.6, 11.2, 60],
  [30, 9.6, 80],
  [3, 9.6, 90],
  [-5, 9.6, 90],
  [-22, 10.4, 80.5],
  [-29.5, 12.9, 79.5],
  [-43, 12.9, 68],
  [-46, 12, 42],
  [-51.4, 11.2, 22],
  [-54.8, 10.3, 0],
];

function base(out, detail) {
  cap(out, 'roof', podium, UP, paving);
  skirt(out, 'wall', podium, -1.25, stone, [8, 9, 10, 11]);
  for (let i = 8; i < 12; i++)
    quad(
      out,
      'metal',
      atY(podium[i], -1.25),
      atY(podium[i + 1], -1.25),
      podium[i + 1],
      podium[i],
      outOf(podium, podium[i], podium[i + 1]),
      shade,
    );
  // The low wall of the walk along the park.
  const rim = [podium[14], podium[15], podium[16], podium[0], podium[1]];
  if (detail)
    for (let i = 0; i + 1 < rim.length; i++)
      beam(out, 'wall', lift(rim[i], 0.5), lift(rim[i + 1], 0.5), 0.5, 1, paving);
  // Doors of the park level under the west walk.
  const a = lerp(podium[15], podium[14], 0.04);
  const b = lerp(podium[15], podium[14], 0.96);
  const e = [-0.12, 0, -0.03];
  const g = (t, y) =>
    atY(
      lerp(a, b, t).map((v, i) => v + e[i]),
      y,
    );
  quad(out, 'glass', g(0, 0.4), g(1, 0.4), g(1, 5.6), g(0, 5.6), WEST, glass);
  if (detail > 1)
    for (let i = 0; i <= 14; i++)
      beam(out, 'metal', g(i / 14, 0.4), g(i / 14, 5.6), 0.18, 0.18, ribs);
}

/** Triangles of a wall quad, for the birds. */
const two = (a, b, c, d) => [
  [a, b, c, 1],
  [a, c, d, 2],
];

function hill(out, detail) {
  const tones = ['8f989f', '9aa3a9', '868f97', 'a3abb0', '7f8890'].map(rgb);
  for (const [i, f] of FACETS.entries()) {
    const [a, b, c] = f.map((k) => NET[k]);
    const paved = f.every((k) => PAVED.has(k));
    const mid = lerp(lerp(a, b, 0.5), c, 1 / 3);
    // The north-west slope is the dark one, the east slope the light one.
    const tone = mid[0] + mid[2] * 0.4 < -14 ? tones[4] : tones[i % 4];
    tri(out, paved ? 'roof' : 'metal', a, b, c, UP, paved ? path : tone);
    if (!paved) birds(out, detail, 100 + i, [[a, b, c]], UP, even(mid[0] < 14 ? 0.32 : 0.16));
  }
  // Folded sides from the podium to the roof edge.
  const walls = ['a7afb4', '949da4', 'b2b8bb', '9da6ac'].map(rgb);
  const foot = NET.slice(0, EDGE).map(([x, , z], i) => {
    const inset = i >= 12 && i <= 17 ? 0.93 : i > 17 ? 0.96 : 0.985;
    return [x * inset, i < 4 || i > 20 ? 6 : 8.8, z < 0 ? z * inset : z];
  });
  const ring = NET.slice(0, EDGE);
  for (let i = 0; i < EDGE; i++) {
    const j = (i + 1) % EDGE;
    const toward = outOf(ring, ring[i], ring[j]);
    const color = walls[i % walls.length];
    quad(out, 'metal', foot[i], foot[j], ring[j], ring[i], toward, color);
    if (i < 7 || i > 10)
      birds(
        out,
        detail,
        200 + i,
        two(foot[i], foot[j], ring[j], ring[i]),
        toward,
        (p) => 0.18 + 0.02 * Math.max(0, p[1] - 20),
      );
  }
  if (!detail) return;
  // Zigzag of the public way up the north slope, then round the west side to the belvedere.
  const way = [
    [20.8, -64.6],
    [31, -60.6],
    [31.4, -56.2],
    [12.8, -57.6],
    [33.8, -46.4],
    [8, -52],
    [29, -39.6],
    [-5.4, -43.2],
    [20.8, -33.6],
    [-17.4, -34.4],
    [10.8, -30.8],
    [-13.3, -26.4],
    [-39.6, -14.6],
    [-40.8, 6],
    [-38.6, 30],
    [-35, 40],
    [-31.4, 12],
    [-22, 9],
  ];
  const half = detail === 1 ? 1.5 : 1.25;
  const rise = detail === 1 ? 0.7 : 0.4;
  const pitch = [0, 12, 6, 3][detail];
  for (let i = 0; i + 1 < way.length; i++) {
    const [a, b] = [way[i], way[i + 1]];
    const len = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
    const d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const n = Math.max(1, Math.ceil(len / pitch));
    const at = (t, e) => {
      const x = a[0] + (b[0] - a[0]) * t - d[1] * half * e;
      const z = a[1] + (b[1] - a[1]) * t + d[0] * half * e;
      const y = Math.max(roofY(x, z), roofY(x + d[1] * half * e, z - d[0] * half * e));
      return [x, y + rise + (i % 2) * 0.04, z];
    };
    for (let k = 0; k < n; k++) {
      const [p, q, r, s] = [at(k / n, -1), at((k + 1) / n, -1), at((k + 1) / n, 1), at(k / n, 1)];
      quad(out, 'roof', p, q, r, s, UP, path);
      if (detail === 1) continue;
      if (k === 0) quad(out, 'metal', lift(p, -1.1), lift(s, -1.1), s, p, [-d[0], 0, -d[1]], slate);
      if (k === n - 1)
        quad(out, 'metal', lift(q, -1.1), lift(r, -1.1), r, q, [d[0], 0, d[1]], slate);
      quad(out, 'metal', lift(p, -1.1), lift(q, -1.1), q, p, [d[1], 0, -d[0]], slate);
      quad(out, 'metal', lift(s, -1.1), lift(r, -1.1), r, s, [-d[1], 0, d[0]], slate);
    }
  }
  if (detail < 2) return;
  // Lift house on the belvedere and the parapet round it.
  const house = [
    [-27, 40.4, 17.6],
    [-21.4, 40.4, 17.2],
    [-21, 40.4, 22.4],
    [-26.6, 40.4, 22.8],
  ];
  cap(out, 'metal', house, UP, pearl);
  skirt(out, 'metal', house, 34, slate);
  const rail = [NET[27], NET[26], NET[28], NET[29]];
  for (let i = 0; i + 1 < rail.length; i++)
    beam(out, 'metal', lift(rail[i], 0.9), lift(rail[i + 1], 0.9), 0.14, 0.14, slate);
}

/** The flat awning over the north-west corner and the fold along the ring road. */
function folds(out, detail) {
  const awning = [
    [-53.5, 22.6, -16],
    [-18.5, 22.6, -42.5],
    [-14.6, 22.6, -38.4],
    [-42, 22.6, -13.6],
    [-44.4, 22.8, -3.2],
  ];
  cap(out, 'roof', awning, UP, path);
  cap(
    out,
    'metal',
    awning.map((p) => atY(p, 20.9)),
    DOWN,
    shade,
  );
  skirt(out, 'metal', awning, 20.9, pearl);
  const under = [
    [-47.2, 21.2, -11.6],
    [-18.6, 21.2, -36.6],
    [-15, 21.2, -34.5],
    [-41, 21.2, -9],
  ];
  skirt(out, 'glass', under, 8, glass, [2]);
  const fold = [
    [38.4, 20, -34],
    [45.5, 18.2, -4],
    [46, 19, 12],
    [45.4, 18.4, 24],
    [44.6, 13, 38],
  ];
  const inner = [
    [36.6, 21, -34],
    [40.4, 21, -4],
    [42, 21, 12],
    [42.4, 20, 24],
    [42.6, 13.4, 38],
  ];
  for (let i = 0; i + 1 < fold.length; i++) {
    const toward = [1, 0, 0];
    quad(out, 'metal', inner[i], inner[i + 1], fold[i + 1], fold[i], UP, pearl);
    const lo = (p) => atY([p[0] - 1.4, 0, p[2]], 8.6);
    quad(
      out,
      'metal',
      lo(fold[i]),
      lo(fold[i + 1]),
      fold[i + 1],
      fold[i],
      toward,
      rgb(i % 2 ? '9aa3a9' : '868f97'),
    );
    birds(
      out,
      detail,
      300 + i,
      two(lo(fold[i]), lo(fold[i + 1]), fold[i + 1], fold[i]),
      toward,
      even(0.3),
    );
  }
  tri(out, 'metal', inner[0], fold[0], atY([37, 0, -34], 8.6), [0, 0, -1], slate);
}

/** Top edges of the screen, south and north, with the foot of its south face where the ledge or the forecourt meets it. */
const SOUTHTOP = [
  P(-1, 1.7, 47.6),
  P(18, 4.7, 49.1),
  P(31, 4.4, 50.2),
  P(50, 4.4, 51),
  P(62, 3.5, 51.6),
  P(75, 3, 52),
  P(90, 3.2, 51.9),
  P(99.5, 3, 51.6),
];
const NORTHTOP = [
  P(-2.6, -0.8, 47.4),
  P(13.3, -6.3, 48.4),
  P(28, -3.8, 50.1),
  P(58, -3.4, 51.2),
  P(75, -2.7, 52),
  P(99.5, -0.6, 51.6),
];

function screen(out, detail) {
  const toneA = rgb('929da7');
  const toneB = rgb('b9bfc1');
  const toneC = rgb('a3aeb8');
  const toneD = rgb('97a2ab');
  const [w, apex, c2, c3, c4, c5, c6, end] = SOUTHTOP;
  const [nw, bend, n2, n3, n4, nEnd] = NORTHTOP;
  // West plate, narrow plate with its apex at the top, and the big plate above the ledge.
  const footW = P(-1.6, 1.8, -1.25);
  const foot1 = P(1.6, 3.2, -1.25);
  const foot2 = P(11.6, 6.6, 11);
  const a = [
    [w, apex, foot1],
    [w, foot1, footW],
  ];
  for (const t of a) tri(out, 'metal', ...t, SOUTH, toneA);
  birds(out, detail, 1, a, SOUTH, (p) => (p[1] > 41 ? 0.85 : p[1] < 24 ? 0.6 : 0.34));
  const low1 = P(1.6, 3.24, 11);
  tri(out, 'metal', apex, foot2, low1, SOUTH, toneB);
  tri(out, 'metal', low1, foot2, foot1, SOUTH, toneB);
  const inside = [-29.5, -1.25, 79.5];
  tri(out, 'metal', foot2, foot1, inside, [0.6, -0.3, 0.8], slate);
  tri(out, 'metal', foot2, inside, atY(inside, 12.9), [0.8, 0, 0.6], slate);
  birds(out, detail, 2, [[apex, foot2, low1]], SOUTH, (p) => (p[1] < 20 ? 0.6 : 0.3), [p2]);
  // Lower edge of the big plate: the foyer opens under it from the forecourt up to the ledge.
  const mouth = P(14.4, 6.2, 11);
  const crown = P(33, 5, 31);
  const j3 = P(50, 4.4, 34);
  const j4 = P(62, 3.5, 34);
  const j5 = P(75, 3, 30.5);
  const j6 = P(88, 3.1, 11);
  const jEnd = P(99.5, 3, 27);
  const plate = [
    [apex, mouth, foot2],
    [apex, crown, mouth],
    [apex, c2, crown],
    [c2, c3, crown],
    [c3, j3, crown],
  ];
  const plate2 = [
    [c3, c4, j3],
    [c4, j4, j3],
    [c4, c5, j4],
    [c5, j5, j4],
    [c5, c6, j5],
    [c6, j6, j5],
    [c6, end, j6],
    [end, jEnd, j6],
  ];
  for (const t of plate) tri(out, 'metal', ...t, SOUTH, toneC);
  for (const t of plate2) tri(out, 'metal', ...t, SOUTH, toneD);
  birds(out, detail, 3, plate, SOUTH, (p) => (p[1] < 31 ? 0.62 : 0.4));
  birds(out, detail, 4, plate2, SOUTH, (p) => (p[1] > 45 ? 0.7 : 0.4));
  // Returns of the opening.
  const deep = (p) => [p[0] - 1.5, p[1], p[2] - 4.2];
  quad(out, 'metal', mouth, crown, deep(crown), deep(mouth), [0.9, -0.4, 0], shade);
  quad(out, 'metal', j6, j5, deep(j5), deep(j6), [-0.9, -0.4, 0], shade);
  // Back, ends and top.
  const heel = P(1.7, -10.4, 11);
  const back = [
    [nw, bend, heel],
    [bend, P(11.6, -12.6, 11), heel],
  ];
  const slope = [-0.8, 0.5, -0.6];
  for (const t of back) tri(out, 'metal', ...t, slope, rgb('7f8a93'));
  birds(out, detail, 5, back, slope, even(0.4));
  const slopeFoot = P(-3.2, -1, -1.25);
  quad(out, 'metal', nw, heel, atY(heel, -1.25), slopeFoot, [-1, 0, -0.4], rgb('7f8a93'));
  quad(out, 'metal', w, nw, slopeFoot, footW, [-1, 0, 0.3], pearl);
  quad(
    out,
    'metal',
    bend,
    P(13.3, -6.3, 11),
    P(13, -9, 11),
    P(11.6, -12.6, 11),
    [0.9, 0.2, -0.3],
    slate,
  );
  const lowN = [P(13.3, -6.3, 20), P(28, -3.8, 20), P(58, -3.4, 24), P(75, -2.7, 24)];
  const topN = [bend, n2, n3, n4];
  const face = [];
  for (let i = 0; i + 1 < topN.length; i++)
    face.push(...two(topN[i], topN[i + 1], lowN[i + 1], lowN[i]));
  face.push(
    [n4, P(88, -1.6, 11), lowN[3]],
    [n4, nEnd, P(88, -1.6, 11)],
    [nEnd, P(99.5, -0.6, 27), P(88, -1.6, 11)],
  );
  for (const [i, t] of face.entries())
    tri(out, 'metal', ...t.slice(0, 3), NORTH, i % 4 < 2 ? toneD : toneC);
  birds(out, detail, 6, face, NORTH, even(0.4));
  quad(out, 'metal', end, nEnd, P(99.5, -0.6, 27), jEnd, [1, 0, -0.3], toneB);
  quad(out, 'metal', jEnd, P(99.5, -0.6, 27), P(88, -1.6, 11), j6, [0.6, -0.7, 0], slate);
  cap(out, 'roof', [...SOUTHTOP, ...[...NORTHTOP].reverse()], UP, path);
  if (detail < 2) return;
  for (const [s0, s1, half] of [
    [4, 17, 1.6],
    [21, 29, 2.6],
    [31.5, 47, 2.5],
    [48.5, 60, 2.4],
    [62, 74, 2],
    [77, 88, 1.6],
  ]) {
    const y0 = 47.75 + Math.min(s0, 75) * 0.058;
    const y1 = 47.75 + Math.min(s1, 75) * 0.058;
    const mid = (s) => (s < 18 ? -0.4 - s * 0.03 : 0.3);
    const box = [
      P(s0, mid(s0) - half * (s0 < 18 ? 0.45 : 1), y0 + 0.45),
      P(s1, mid(s1) - half, y1 + 0.45),
      P(s1, mid(s1) + half, y1 + 0.45),
      P(s0, mid(s0) + half * (s0 < 18 ? 0.6 : 1), y0 + 0.45),
    ];
    cap(out, 'glass', box, UP, solar);
    skirt(out, 'metal', box, y0 - 0.6, slate);
  }
}
const p2 = rgb('4a5158');

/** Places along the screen where the ledge changes direction. */
const LEDGE_S = [8.6, 20, 25, 31, 40.5, 50, 60, 70, 84, 90];
/** Outer edge of the ledge that runs out over the forecourt. */
const LEDGE = [
  P(8.6, 5.7, 30.4),
  P(20, 8.3, 33.3),
  P(25, 12, 33.9),
  P(31, 15.6, 34.5),
  P(40.5, 19.2, 35.2),
  P(50, 19.2, 34.4),
  P(60, 17.3, 32.7),
  P(70, 15, 31.2),
  P(84, 9.5, 28.9),
  P(90, 3.2, 27),
];
const INNER = [
  P(8.6, 4.4, 30.6),
  P(20, 4.6, 33.9),
  P(25, 4.5, 35),
  P(31, 4.3, 35.9),
  P(40.5, 4.3, 35.9),
  P(50, 4.3, 35.9),
  P(60, 3.5, 35.5),
  P(70, 3, 33.3),
  P(84, 3, 29.4),
  P(90, 3, 27),
];

function ledge(out, detail) {
  const deep = 2.1;
  const under = LEDGE.map((p) => lift(p, -deep));
  // The soffit rises toward the hall, so that the foyer stays in view below it.
  const root = INNER.map((p, i) => [p[0] - 1.3, p[1] - (i < 3 ? deep : deep + 0.6), p[2] - 3.6]);
  for (let i = 0; i + 1 < LEDGE.length; i++) {
    const j = i + 1;
    quad(out, 'metal', INNER[i], INNER[j], LEDGE[j], LEDGE[i], UP, i % 2 ? pearl : pale);
    quad(out, 'metal', root[i], root[j], under[j], under[i], DOWN, shade);
    const toward = sub(LEDGE[i], INNER[i]).map((v, k) => v + LEDGE[j][k] - INNER[j][k]);
    quad(out, 'metal', under[i], under[j], LEDGE[j], LEDGE[i], toward, pearl);
    birds(
      out,
      detail,
      20 + i,
      two(under[i], under[j], LEDGE[j], LEDGE[i]),
      toward,
      even(1),
      mixed,
      2.4,
    );
    birds(
      out,
      detail,
      40 + i,
      two(INNER[i], INNER[j], LEDGE[j], LEDGE[i]),
      UP,
      even(i > 4 ? 0.5 : 0.25),
    );
    if (detail === 3)
      beam(
        out,
        'metal',
        lift(lerp(LEDGE[i], INNER[i], 0.12), 1.1),
        lift(lerp(LEDGE[j], INNER[j], 0.12), 1.1),
        0.1,
        0.1,
        slate,
      );
  }
  quad(out, 'metal', INNER[0], LEDGE[0], under[0], root[0], [-0.9, 0, 0.3], pearl);
}

/** The polished steel folds that wrap the foyer between the forecourt and the ledge. */
function foyer(out, detail) {
  const cols = [8, 14, 26, 44][detail];
  const rows = [3, 6, 12, 20][detail];
  const front = [
    [13, 3],
    [20, 4.4],
    [30, 7.4],
    [40, 10.4],
    [50, 12],
    [60, 11.6],
    [72, 9],
    [84, 5.4],
    [90, 2.8],
  ];
  const at = (list, s) => {
    let i = 0;
    while (i + 2 < list.length && s > list[i + 1][0]) i++;
    const [a, b] = [list[i], list[i + 1]];
    return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0])));
  };
  const floor = (s) => 13.9 - s * 0.034 - 0.7;
  const top = INNER.map((p, i) => [LEDGE_S[i], p[1] - 2.4]);
  const point = (i, j) => {
    const s = 13 + (74.5 * i) / cols;
    const v = j / rows;
    // Four folds one above the other; they swell toward the middle and slide east as they rise.
    const swell = Math.sin(Math.PI * Math.min(1, Math.max(0, (s - 13) / 77)));
    const wave = Math.sin(v * 3.6 * 2 * Math.PI);
    const belly = Math.sin(Math.PI * Math.min(1, v * 1.15 + 0.12));
    const o =
      at(front, s) * (0.52 + 0.48 * belly) +
      swell * (wave * 0.85 - 3.6 * Math.max(0, v - 0.72) * 3);
    return P(s, o, floor(s) + (at(top, s) - floor(s)) * v);
  };
  // Each row keeps one tone, so that the bands run through; bright rows are the sky in the crest of a fold.
  const dark = ['262b30', '31373c', '3f3d37', '2a2f34', '4a463d', '343a40'].map(rgb);
  const gleam = [rgb('8fa3b2'), rgb('c3d2dc')];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const s = 13 + (74.5 * (i + 0.5)) / cols;
      const phase = (((j + 0.5) / rows) * 3.6 + 0.02) % 1;
      const reach = 24 + ((j * 7) % 13);
      const lit =
        detail > 1 && phase > 0.08 && phase < 0.08 + 3.6 / rows && s > reach && s < 108 - reach;
      const color = lit ? gleam[Math.abs(s - 55) < 20 ? 1 : 0] : dark[(j * 5) % dark.length];
      quad(
        out,
        'steel',
        point(i, j),
        point(i + 1, j),
        point(i + 1, j + 1),
        point(i, j + 1),
        SOUTH,
        color,
      );
    }
  const wall = (y) => P(87, -1.4, y);
  for (let j = 0; j < rows; j++) {
    const [a, b] = [point(cols, j), point(cols, j + 1)];
    quad(out, 'steel', a, wall(a[1]), wall(b[1]), b, [1, 0, 0], dark[(j * 5) % dark.length]);
  }
}

/** Raised forecourt before the upper doors: a plate with a deep edge over the lower entrance. */
const plate = [
  [-28.6, 13.9, 79.6],
  [-14, 14, 91.2],
  [0, 13.4, 104],
  [20, 12.9, 94.8],
  [39.5, 11, 86.7],
  [47.6, 10.75, 86.2],
  [44.6, 11.4, 60],
  [43, 11.3, 48],
  [-20, 13, 66],
  [-32, 13.4, 72],
];

function forecourt(out, detail) {
  cap(out, 'roof', plate, UP, paving);
  cap(
    out,
    'metal',
    plate
      .slice(0, 5)
      .concat([
        [30, 9.2, 78],
        [2, 9.2, 88],
        [-22, 10, 78.6],
      ])
      .map((p, i) => (i < 5 ? lift(p, [-2.9, -2.9, -2.9, -2.6, -0.9][i]) : p)),
    DOWN,
    shade,
  );
  const deep = [2.9, 2.9, 2.9, 2.6, 0.9];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [plate[i], plate[i + 1]];
    const lo = [lift(a, -deep[i]), lift(b, -deep[i + 1])];
    const toward = i < 2 ? [-0.65, 0, 0.75] : [0.42, 0, 0.9];
    quad(out, 'metal', lo[0], lo[1], b, a, toward, pale);
    birds(out, detail, 60 + i, two(lo[0], lo[1], b, a), toward, even(1), mixed, 2.4);
  }
  // The plate meets the ramp here; toward the street a wall carries its edge.
  quad(
    out,
    'metal',
    lift(plate[4], -1.3),
    lift(plate[5], -1.3),
    plate[5],
    plate[4],
    [0, 0, 1],
    pale,
  );
  quad(
    out,
    'wall',
    atY(plate[5], -1.25),
    atY(plate[6], -1.25),
    plate[6],
    plate[5],
    [1, 0, 0],
    stone,
  );
  if (!detail) return;
  // Lower entrance under the plate: dark ribbed walls, glass doors and a light landing between.
  const g = (k, y) => [-21.9 + 16.9 * k - 0.2, y, 80.55 + 9.45 * k + 0.36];
  quad(out, 'glass', g(0.52, 0.4), g(0.94, 0.4), g(0.94, 5), g(0.52, 5), [-0.5, 0, 0.87], doors);
  if (detail > 1) {
    for (let i = 0; i <= 6; i++)
      beam(out, 'metal', g(0.52 + i * 0.07, 0.4), g(0.52 + i * 0.07, 5), 0.12, 0.12, slate);
    const n = detail === 3 ? 22 : 11;
    for (let i = 0; i <= n; i++) {
      const p = g((0.48 * i) / n, 0);
      beam(
        out,
        'metal',
        atY(p, -0.5),
        [p[0] - 0.4, 11, p[2] + 0.7],
        detail === 3 ? 0.22 : 0.4,
        0.3,
        ribs,
      );
    }
    for (let i = 1; i <= n; i++) {
      const p = g(0.48 + (0.5 * i) / n, 7.6);
      beam(out, 'metal', p, [p[0] - 0.3, 11, p[2] + 0.5], detail === 3 ? 0.22 : 0.4, 0.3, ribs);
    }
  }
  const landing = [
    [-22, 7.4, 81.5],
    [-20, 7.4, 84.5],
    [-9.4, 7.4, 94.6],
    [-6.5, 7.4, 90.4],
  ];
  cap(out, 'roof', landing, UP, paving);
  cap(
    out,
    'metal',
    landing.map((p) => lift(p, -1.8)),
    DOWN,
    shade,
  );
  skirt(out, 'metal', landing, 5.6, pearl, [3]);
  birds(
    out,
    detail,
    70,
    two(atY(landing[1], 5.6), atY(landing[2], 5.6), landing[2], landing[1]),
    [-0.65, 0, 0.75],
    even(0.9),
    mixed,
    2,
  );
  if (detail > 2) {
    const rail = plate.slice(0, 5);
    for (let i = 0; i + 1 < rail.length; i++)
      beam(out, 'metal', lift(rail[i], 1), lift(rail[i + 1], 1), 0.08, 0.08, slate);
  }
}

/** The long ramp to the Porte de Pantin, level with the forecourt at its east corner. */
const ramp = [
  [17.4, 9.4, 102.9],
  [13.4, 9.5, 101],
  [2, 9.55, 91],
  [30, 9.6, 80],
  [47.6, 10.7, 86.2],
  [50.4, 9.9, 110],
  [53.4, 9.2, 130],
  [60.4, 8, 157],
  [73.8, 6.3, 201],
  [74.8, 5.8, 214],
  [76, 4.3, 226],
  [71.4, 4.3, 226],
  [69.4, 5.9, 216],
  [59.4, 7.5, 195],
  [43.4, 8.3, 163],
  [30, 9.05, 133],
];

function approach(out, detail) {
  cap(out, 'roof', ramp, UP, paving);
  skirt(out, 'wall', ramp, -1.25, stone);
  if (detail)
    for (const chain of [
      [4, 5, 6, 7, 8, 9],
      [12, 13, 14, 15, 0],
    ])
      for (let i = 0; i + 1 < chain.length; i++)
        beam(
          out,
          'wall',
          lift(ramp[chain[i]], 0.45),
          lift(ramp[chain[i + 1]], 0.45),
          0.4,
          1.1,
          path,
        );
  // Wide steps between the yard and the head of the ramp; the treads lie square to the climb.
  const field = [
    [-13.5, 110],
    [-5, 114.5],
    [17.35, 103.1],
    [13.4, 101],
    [2, 91],
    [-8.6, 96.8],
  ];
  const climb = [0.64, -0.768];
  const along = ([x, z]) => (x + 13.5) * climb[0] + (z - 110) * climb[1];
  const last = 25;
  const count = [6, 10, 20, 34][detail];
  const clip = (points, limit, keep) => {
    const next = [];
    for (let i = 0; i < points.length; i++) {
      const [p, q] = [points[i], points[(i + 1) % points.length]];
      const [a, b] = [(along(p) - limit) * keep, (along(q) - limit) * keep];
      if (a >= 0) next.push(p);
      if (a >= 0 !== b >= 0)
        next.push([p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)]);
    }
    return next;
  };
  for (let k = 0; k < count; k++) {
    const [d0, d1] = [(last * k) / count, (last * (k + 1)) / count];
    const y = 0.8 + ((9.4 - 0.8) * (k + 1)) / count;
    const strip = clip(clip(field, d0, 1), d1, -1);
    if (strip.length < 3) continue;
    const tread = strip.map(([x, z]) => [x, y, z]);
    cap(out, 'roof', tread, UP, stair);
    const drop = (9.4 - 0.8) / count;
    for (let i = 0; i < tread.length; i++) {
      const [a, b] = [tread[i], tread[(i + 1) % tread.length]];
      const low =
        Math.abs(along([a[0], a[2]]) - d0) < 1e-6 && Math.abs(along([b[0], b[2]]) - d0) < 1e-6;
      const high =
        Math.abs(along([a[0], a[2]]) - d1) < 1e-6 && Math.abs(along([b[0], b[2]]) - d1) < 1e-6;
      if (high) continue;
      if (low)
        quad(out, 'wall', lift(a, -drop), lift(b, -drop), b, a, [-climb[0], 0, -climb[1]], riser);
      else quad(out, 'wall', atY(a, -1), atY(b, -1), b, a, outOf(tread, a, b), stone);
    }
  }
  if (detail) {
    beam(out, 'metal', [-13.6, 1.2, 110.2], [-8.8, 6.2, 97.2], 0.4, 1.6, pearl);
    if (detail > 1)
      for (const t of [0.34, 0.67]) {
        const p = lerp([-13.5, 0, 110], [-5, 0, 114.5], t);
        const q = [p[0] + climb[0] * 20, 0, p[2] + climb[1] * 20];
        beam(out, 'metal', atY(p, 1.9), atY(q, 8.8), 0.09, 0.09, slate);
      }
  }
}

function hall(out, detail) {
  base(out, detail);
  hill(out, detail);
  folds(out, detail);
  screen(out, detail);
  ledge(out, detail);
  foyer(out, detail);
  forecourt(out, detail);
  approach(out, detail);
}

export const buildSkyline = (out) => hall(out, 0);
export const buildDistrict = (out) => hall(out, 1);
export const buildStreet = (out) => hall(out, 2);
export const buildCloseup = (out) => hall(out, 3);
