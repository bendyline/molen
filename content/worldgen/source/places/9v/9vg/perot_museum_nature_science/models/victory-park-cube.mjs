/**
 * Perot Museum of Nature and Science: a pale concrete cube with thin shingled ridges, a cut-away
 * corner and a glass escalator box that climbs across its southeast face, over a curved plinth.
 * The plan is the mapped outline; heights and the cut are read from public-domain photographs.
 * Units are metres. +Z is the escalator face (southeast), +X is northeast, y = 0 is the plaza.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.87 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.24, roughness: 0.62 },
  garden: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.97 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Perot museum glazing',
    slot: 'window',
    metallic: 0.2,
    roughness: 0.25,
  },
};

const concrete = rgb('bdb9b0');
const ridgeTop = rgb('cbc8c0');
const ridgeUnder = rgb('8b8880');
const joint = rgb('98948b');
const roofTint = rgb('aba89f');
const lining = rgb('c3c4c1');
const lattice = rgb('55544d');
const window = rgb('262b2e');
const atrium = rgb('4b6470');
const tubeGlass = rgb('5f8388');
const tubeTop = rgb('7fa09f');
const tubeEnd = rgb('a9c3bf');
const steel = rgb('6b6d6c');
const frame = rgb('8f9896');
const lobby = rgb('2f373b');
const planting = rgb('9a9678');

const TOP = 44;
const SOFFIT = 3.2;
const DECK = 7.8;
const DEEP = -2;
const X = 23.8;
const Z = 22.65;
/** Right edge of the concrete on the escalator face, from the plinth to the roof. */
const CUT = [
  [10.2, DECK],
  [8.4, 14.1],
  [10.75, 25.3],
  [18.15, TOP],
];
const CUT_BACK = Z - 13;
const FIN = 20.6;
/** Glazed side of the plinth around the entrance court, from the cube to the covered walk. */
const COURT = [[-3.1, 22.65], [-2.8, 23.1], [1.7, 30.4], [4, 34.3], [6.9, 40.7], [6.7, 43.4], [4.7, 46.6], [1.5, 49.8], [-10.4, 57.5], [-14.4, 58.3], [-18.3, 56.8], [-24.1, 51.1]];
const STREET = [[-24.9, 56.6], [-21.7, 59.7], [-15.4, 65.4], [-3.1, 65], [18.1, 64.1], [24.6, 67], [35.3, 72.2], [38.5, 54.2], [39.9, 48.3], [42.7, 40.6], [44.9, 27.2], [48.2, 17.2], [48.3, 7.5], [48.7, 3.1], [51.1, -0.4], [57.1, -7], [63.5, -14.3], [61.1, -17.9], [45.8, -12.8], [41.9, -12.8], [36.8, -14], [23.8, -13.9]];

/** Triangle or quad whose visible side looks toward `dir`. */
function face(out, key, points, dir, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] >= 0 ? points : [...points].reverse();
  if (p.length === 4) quad(out, key, p, normalFor(p[0], p[1], p[2]), color);
  else
    out.addTriangle(key, 'palette:#ffffff', p, normalFor(p[0], p[1], p[2]), [[0, 0], [1, 0], [1, 1]], color);
}

/** Triangles of a simple plan polygon (ear clipping). */
function ears(ring) {
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const area = ring.reduce((s, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const left = area > 0 ? [...ring] : [...ring].reverse();
  const done = [];
  while (left.length > 3) {
    const i = left.findIndex((b, k) => {
      const a = left[(k + left.length - 1) % left.length];
      const c = left[(k + 1) % left.length];
      if (cross(a, b, c) <= 1e-9) return false;
      return !left.some(
        (p) => p !== a && p !== b && p !== c && cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0,
      );
    });
    if (i < 0) throw new Error('A plan outline crosses itself');
    done.push([left[(i + left.length - 1) % left.length], left[i], left[(i + 1) % left.length]]);
    left.splice(i, 1);
  }
  return [...done, left];
}

/** Upright block over a plan outline; `low` and `high` are heights or functions of a plan point. */
function block(out, key, ring, low, high, color, { topKey = key, topColor = color, bottom = false } = {}) {
  const lo = typeof low === 'function' ? low : () => low;
  const hi = typeof high === 'function' ? high : () => high;
  const area = ring.reduce((s, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const turn = area > 0 ? 1 : -1;
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-3) continue;
    face(
      out,
      key,
      [
        [a[0], lo(a), a[1]],
        [b[0], lo(b), b[1]],
        [b[0], hi(b), b[1]],
        [a[0], hi(a), a[1]],
      ],
      [(b[1] - a[1]) * turn, 0, (a[0] - b[0]) * turn],
      typeof color === 'function' ? color(i) : color,
    );
  }
  for (const t of ears(ring)) {
    face(out, topKey, t.map((p) => [p[0], hi(p), p[1]]), [0, 1, 0], topColor);
    if (bottom) face(out, key, t.map((p) => [p[0], lo(p), p[1]]), [0, -1, 0], typeof color === 'function' ? color(0) : color);
  }
}

/** Fixed sequence in 0..1, so that every build places the ridges alike. */
function sequence(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

/** The four cube faces: a point at `u` from the left end, height `y`, `d` in front of the wall. */
const SIDES = [
  { width: 2 * X, at: (u, y, d) => [u - X, y, Z + d], dir: [0, 0, 1] },
  { width: 2 * Z, at: (u, y, d) => [X + d, y, Z - u], dir: [1, 0, 0] },
  { width: 2 * X, at: (u, y, d) => [X - u, y, -Z - d], dir: [0, 0, -1] },
  { width: 2 * Z, at: (u, y, d) => [-X - d, y, u - Z], dir: [-1, 0, 0] },
];

/** Thin concrete lip: a light sloping top over a dark underside, tapered at both ends. */
function ridge(out, at, dir, a, b, y, depth) {
  const taper = Math.min(1.3, (b - a) * 0.28);
  const [p0, p1] = [at(a, y + 0.3, 0), at(b, y + 0.3, 0)];
  const [q0, q1] = [at(a + taper, y, depth), at(b - taper, y, depth)];
  const [r0, r1] = [at(a, y - 0.05, 0), at(b, y - 0.05, 0)];
  const up = [dir[0], 1, dir[2]];
  const down = [dir[0] * 0.2, -1, dir[2] * 0.2];
  face(out, 'concrete', [q0, q1, p1, p0], up, ridgeTop);
  face(out, 'concrete', [q0, q1, r1, r0], down, ridgeUnder);
  face(out, 'concrete', [p0, q0, r0], dir, ridgeTop);
  face(out, 'concrete', [p1, q1, r1], dir, ridgeTop);
}

/** Right end of the concrete at height `y` on the escalator face, as a distance from its left end. */
function cutAt(y) {
  for (let i = 0; i < CUT.length - 1; i++) {
    const [[x0, y0], [x1, y1]] = [CUT[i], CUT[i + 1]];
    if (y <= y1) return X + x0 + ((x1 - x0) * Math.max(0, y - y0)) / (y1 - y0);
  }
  return X + CUT[CUT.length - 1][0];
}

function relief(out, d) {
  SIDES.forEach(({ width, at, dir }, k) => {
    const end = (y) => (k === 0 ? cutAt(y) : width);
    const start = (y) => (k === 1 && y < 21.4 ? 13 : 0);
    if (d.joints) {
      const rows = 17;
      const h = (TOP - SOFFIT) / rows;
      const next = sequence(71 + k);
      for (let r = 0; r < rows; r++) {
        const y = SOFFIT + r * h;
        const [a, b] = [start(y), Math.min(end(y), end(y + h))];
        if (r) face(out, 'concrete', [at(a, y - 0.035, 0.03), at(b, y - 0.035, 0.03), at(b, y + 0.035, 0.03), at(a, y + 0.035, 0.03)], dir, joint);
        const lean = r % 2 ? 0.9 : -0.9;
        for (let u = a + 3 + (r % 2) * 4.6; u < b - 2; u += 8.6 + next() * 1.6)
          face(out, 'concrete', [at(u, y + 0.035, 0.03), at(u + 0.08, y + 0.035, 0.03), at(u + 0.08 + lean, y + h - 0.035, 0.03), at(u + lean, y + h - 0.035, 0.03)], dir, joint);
      }
    }
    const next = sequence(1907 + 37 * k);
    // Ridges crowd the lower half and thin out toward the roof.
    for (let i = 0; i < d.low; i++) {
      const y = SOFFIT + 0.7 + (18 * (i + 0.2 + 0.6 * next())) / d.low;
      const [a, b] = [start(y) + 0.2, end(y) - 0.3];
      let u = a + next() * 5;
      while (u < b - 2) {
        const w = Math.min(b - u, 5 + next() * 10);
        if (w > 1.8) ridge(out, at, dir, u, u + w, y + (next() - 0.5) * 0.5, 0.28 + next() * 0.24);
        u += w + 1 + next() * 7;
      }
    }
    for (let i = 0; i < d.high; i++) {
      const y = 21.5 + (21 * (i + next())) / d.high;
      const b = end(y) - 1;
      const u = start(y) + 1 + next() * (b - start(y) - 8);
      if (k === 0 && y > 32 && y < 35.4) continue;
      ridge(out, at, dir, u, u + 3 + next() * 3.4, y, 0.3 + next() * 0.2);
    }
  });
}

function cube(out, d) {
  const [front, right, back, left] = SIDES;
  // Escalator face with its leaning right edge.
  const ring = [[-X, SOFFIT], [CUT[0][0] + 0.6, SOFFIT], ...CUT, [-X, TOP]];
  for (const t of ears(ring)) face(out, 'concrete', t.map(([x, y]) => [x, y, Z]), front.dir, concrete);
  for (const s of [back, left])
    face(out, 'concrete', [s.at(0, SOFFIT, 0), s.at(s.width, SOFFIT, 0), s.at(s.width, TOP, 0), s.at(0, TOP, 0)], s.dir, concrete);
  // Northeast face: glass at the foot of the cut corner, concrete elsewhere.
  face(out, 'concrete', [right.at(13, SOFFIT, 0), right.at(45.3, SOFFIT, 0), right.at(45.3, TOP, 0), right.at(13, TOP, 0)], right.dir, concrete);
  face(out, 'concrete', [right.at(0, 21, 0), right.at(13, 21, 0), right.at(13, TOP, 0), right.at(0, TOP, 0)], right.dir, concrete);
  face(out, 'glass', [right.at(0, SOFFIT, -0.05), right.at(13, SOFFIT, -0.05), right.at(13, 21, -0.05), right.at(0, 21, -0.05)], right.dir, atrium);
  face(out, 'concrete', [right.at(13, SOFFIT, 0), right.at(13, 21, 0), right.at(13, 21, -0.05), right.at(13, SOFFIT, -0.05)], front.dir, ridgeUnder);
  // Glass front of the atrium, set back behind the concrete edge.
  const paneTop = CUT[1][0] + ((CUT[2][0] - CUT[1][0]) * (25 - CUT[1][1])) / (CUT[2][1] - CUT[1][1]);
  const pane = [[CUT[0][0] - 0.3, SOFFIT], [X - 0.05, SOFFIT], [X - 0.05, 25], [paneTop, 25], CUT[1], CUT[0]];
  for (const t of ears(pane)) face(out, 'glass', t.map(([x, y]) => [x, y, Z - 0.5]), front.dir, atrium);
  for (let i = 0; i < 2; i++) {
    const [a, b] = [CUT[i], CUT[i + 1]];
    face(out, 'concrete', [[...a, Z], [...b, Z], [...b, Z - 0.5], [...a, Z - 0.5]], [1, 0, 0], ridgeUnder);
  }
  // The side glass stands half a metre in front of it: its inner side at the corner.
  face(out, 'glass', [[X - 0.05, DECK, Z], [X - 0.05, DECK, Z - 0.5], [X - 0.05, 21, Z - 0.5], [X - 0.05, 21, Z]], [-1, 0, 0], atrium);
  // Cut corner: a lining wall that leans with the cut, a sloping skylight and the tall fin.
  const [low, high] = [CUT[2], CUT[3]];
  const rise = 30.5;
  const xAt = (y) => low[0] + ((high[0] - low[0]) * (y - low[1])) / (high[1] - low[1]);
  face(out, 'trim', [[...low, Z], [...high, Z], [...high, CUT_BACK], [xAt(rise), rise, CUT_BACK]], [1, 0, 0], lining);
  face(out, 'trim', [[...low, Z], [paneTop, 25, Z - 0.5], [xAt(rise), rise, CUT_BACK]], [1, 0, 0], lining);
  face(out, 'glass', [[paneTop, 25, Z - 0.5], [FIN, 25, Z - 0.5], [FIN, rise, CUT_BACK], [xAt(rise), rise, CUT_BACK]], [0, 1, 0], tubeGlass);
  face(out, 'trim', [[xAt(rise), rise, CUT_BACK], [FIN, rise, CUT_BACK], [FIN, TOP, CUT_BACK], [high[0], TOP, CUT_BACK]], [0, 0, 1], lining);
  face(out, 'concrete', [[FIN, 21, Z], [X, 21, Z], [X, TOP, Z], [FIN, TOP, Z]], [0, 0, 1], concrete);
  face(out, 'trim', [[FIN, 21, Z], [FIN, TOP, Z], [FIN, TOP, CUT_BACK], [FIN, 21, CUT_BACK]], [-1, 0, 0], lattice);
  face(out, 'concrete', [[FIN, 21, Z], [X, 21, Z], [X, 21, Z - 0.5], [FIN, 21, Z - 0.5]], [0, -1, 0], ridgeUnder);
  const plan = [[-X, Z], [high[0], Z], [high[0], CUT_BACK], [FIN, CUT_BACK], [FIN, Z], [X, Z], [X, -Z], [-X, -Z]];
  for (const t of ears(plan)) face(out, 'concrete', t.map(([x, z]) => [x, TOP, z]), [0, 1, 0], roofTint);
  face(out, 'concrete', [[-X, SOFFIT, Z], [X, SOFFIT, Z], [X, SOFFIT, -Z], [-X, SOFFIT, -Z]], [0, -1, 0], ridgeUnder);
  // Dark glass ground floor under the cube.
  block(out, 'glass', [[-X + 2.2, Z - 2], [X - 2, Z - 2], [X - 2, -Z + 2], [-X + 2.2, -Z + 2]], DEEP, SOFFIT, lobby);
  // Strip windows with leaning ends.
  const strips = [
    [[6.4, 33.1], [23.2, 33.1], [24.4, 33.7], [26.9, 33.9], [27, 34.2], [6.9, 34.1]],
    [[31, 33.3], [35.6, 33.3], [35, 34.4], [30.7, 34.4]],
    [[4, 22.1], [7.4, 22.1], [6.9, 23.5], [3.5, 23.5]],
  ];
  for (const s of strips)
    for (const t of ears(s)) face(out, 'glass', t.map(([u, y]) => front.at(u, y, 0.05)), front.dir, window);
  if (!d.mullions) return;
  for (let x = 13; x < X; x += 2.7) box(out, 'trim', [x - 0.06, DECK, Z - 0.48], [x + 0.06, 21, Z - 0.36], frame);
  for (const y of [11.2, 14.6, 18]) box(out, 'trim', [9.6, y - 0.05, Z - 0.48], [X, y + 0.05, Z - 0.4], frame);
  for (let z = Z - 2.6; z > Z - 13; z -= 2.6) box(out, 'trim', [X - 0.03, DECK, z - 0.06], [X + 0.05, 21, z + 0.06], frame);
}

/** Glass box of the long escalator, square to its own slope. */
function escalator(out, d) {
  const [ax, ay] = [-2.15, 8.3];
  const [dx, dy] = [0.8933, 0.4495];
  const length = 36.7;
  const tall = 6.7;
  const [zb, zf] = [Z + 0.1, Z + 5];
  const P = (s, t, z) => [ax + dx * s - dy * t, ay + dy * s + dx * t, z];
  const up = [-dy, dx, 0];
  const down = [dy, -dx, 0];
  const n = d.bays;
  for (let i = 0; i < n; i++) {
    const [a, b] = [(length * i) / n, (length * (i + 1)) / n];
    const last = i >= n * 0.8;
    face(out, 'glass', [P(a, 0, zf), P(b, 0, zf), P(b, tall, zf), P(a, tall, zf)], [0, 0, 1], last ? tubeTop : tubeGlass);
    face(out, 'glass', [P(a, tall, zb), P(b, tall, zb), P(b, tall, zf), P(a, tall, zf)], up, tubeTop);
    if (b * dx + ax > X - 1) face(out, 'glass', [P(a, 0, zb), P(b, 0, zb), P(b, tall, zb), P(a, tall, zb)], [0, 0, -1], tubeGlass);
  }
  face(out, 'trim', [P(0, 0, zb), P(length, 0, zb), P(length, 0, zf), P(0, 0, zf)], down, steel);
  face(out, 'glass', [P(0, 0, zb), P(0, 0, zf), P(0, tall, zf), P(0, tall, zb)], [-dx, -dy, 0], tubeGlass);
  face(out, 'glass', [P(length, 0, zb), P(length, 0, zf), P(length, tall, zf), P(length, tall, zb)], [dx, dy, 0], tubeEnd);
  /** Straight bar in the box's own axes. */
  const bar = (s0, s1, t0, t1, z0, z1, color, back = false) => {
    const c = (i, j, z) => P(i ? s1 : s0, j ? t1 : t0, z);
    face(out, 'trim', [c(0, 0, z1), c(1, 0, z1), c(1, 1, z1), c(0, 1, z1)], [0, 0, 1], color);
    if (back) face(out, 'trim', [c(0, 0, z0), c(1, 0, z0), c(1, 1, z0), c(0, 1, z0)], [0, 0, -1], color);
    face(out, 'trim', [c(0, 1, z0), c(1, 1, z0), c(1, 1, z1), c(0, 1, z1)], up, color);
    face(out, 'trim', [c(0, 0, z0), c(1, 0, z0), c(1, 0, z1), c(0, 0, z1)], down, color);
    face(out, 'trim', [c(0, 0, z0), c(0, 1, z0), c(0, 1, z1), c(0, 0, z1)], [-dx, -dy, 0], color);
    face(out, 'trim', [c(1, 0, z0), c(1, 1, z0), c(1, 1, z1), c(1, 0, z1)], [dx, dy, 0], color);
  };
  bar(-0.25, length + 0.25, -0.35, 0.05, zf - 0.2, zf + 0.12, steel, true);
  bar(-0.25, length + 0.25, tall - 0.05, tall + 0.3, zf - 0.2, zf + 0.12, steel, true);
  bar(-0.25, 0.1, 0.05, tall - 0.05, zf - 0.2, zf + 0.12, steel);
  if (d.mullions) {
    for (let i = 1; i < n; i++) bar((length * i) / n - 0.05, (length * i) / n + 0.05, 0.05, tall - 0.05, zf - 0.02, zf + 0.06, frame);
    for (const t of [1.7, 3.35, 5]) bar(0.1, length, t - 0.04, t + 0.04, zf - 0.02, zf + 0.05, frame);
  }
  // Steel bracket that carries the box where it leaves the corner.
  const wedge = [[15, -0.3], [28.6, -0.3], [27.2, -2], [24.5, -2]];
  const w = (q, z) => P(q[0], q[1], z);
  for (const [z, dir] of [[zf - 0.9, [0, 0, 1]], [zb, [0, 0, -1]]]) face(out, 'trim', wedge.map((q) => w(q, z)), dir, steel);
  for (let i = 1; i < 4; i++) {
    const [p, q] = [wedge[i], wedge[(i + 1) % 4]];
    face(out, 'trim', [w(p, zb), w(q, zb), w(q, zf - 0.9), w(p, zf - 0.9)], i === 1 ? [dx, dy, 0] : down, rgb('5a5c5b'));
  }
}

function plinth(out, d) {
  const court = d.court ? COURT : COURT.filter((_, i) => i % 2 === 0 || i === COURT.length - 1);
  const street = STREET;
  const ring = [...court, ...street, [X, Z - 0.6], [-3.1, Z - 0.6]];
  // Planted roof and concrete street walls.
  for (const t of ears(ring)) face(out, 'garden', t.map(([x, z]) => [x, DECK, z]), [0, 1, 0], planting);
  const wall = (a, b, y0, y1, key, color, inset = 0) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = [(-(b[1] - a[1]) / l), 0, (b[0] - a[0]) / l];
    const q = (p, y) => [p[0] - n[0] * inset, y, p[1] - n[2] * inset];
    face(out, key, [q(a, y0), q(b, y0), q(b, y1), q(a, y1)], n, color);
  };
  const last = court[court.length - 1];
  const outer = [last, ...street, [X, Z - 0.6]];
  for (let i = 0; i < outer.length - 1; i++) wall(outer[i], outer[i + 1], DEEP, DECK, 'concrete', concrete);
  // Around the court a concrete band hangs over a glass wall.
  for (let i = 0; i < court.length - 1; i++) {
    const [a, b] = [court[i], court[i + 1]];
    wall(a, b, SOFFIT, DECK, 'concrete', concrete);
    if (!d.band) continue;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 2) continue;
    const [tx, tz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const dir = [-tz, 0, tx];
    const at = (u, y, depth) => [a[0] + tx * u + dir[0] * depth, y, a[1] + tz * u + dir[2] * depth];
    for (const y of [4.1, 5.3, 6.4]) ridge(out, at, dir, 0.1 + ((i * 7 + y * 10) % 3) * 0.3, l - 0.2, y, 0.3);
  }
  const inner = court.map(([x, z], i) => {
    const p = court[Math.max(0, i - 1)];
    const q = court[Math.min(court.length - 1, i + 1)];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [x + ((q[1] - p[1]) / l) * 1.6, z - ((q[0] - p[0]) / l) * 1.6];
  });
  // At the street end the recess stops against the end wall, which also shows inside it.
  const along = Math.hypot(STREET[0][0] - last[0], STREET[0][1] - last[1]);
  inner[inner.length - 1] = [0, 1].map((k) => last[k] + ((STREET[0][k] - last[k]) * 1.6) / along);
  wall(inner[inner.length - 1], last, DEEP, SOFFIT, 'concrete', concrete);
  for (let i = 0; i < court.length - 1; i++) {
    const [a, b, c, e] = [court[i], court[i + 1], inner[i + 1], inner[i]];
    wall(e, c, DEEP, SOFFIT, 'glass', lobby);
    face(out, 'concrete', [[a[0], SOFFIT, a[1]], [b[0], SOFFIT, b[1]], [c[0], SOFFIT, c[1]]], [0, -1, 0], ridgeUnder);
    face(out, 'concrete', [[a[0], SOFFIT, a[1]], [c[0], SOFFIT, c[1]], [e[0], SOFFIT, e[1]]], [0, -1, 0], ridgeUnder);
    if (d.mullions) {
      const n = Math.max(1, Math.round(Math.hypot(c[0] - e[0], c[1] - e[1]) / 2.4));
      for (let j = 0; j < n; j++) {
        const [x, z] = [e[0] + ((c[0] - e[0]) * j) / n, e[1] + ((c[1] - e[1]) * j) / n];
        box(out, 'trim', [x - 0.06, 0, z - 0.06], [x + 0.06, SOFFIT, z + 0.06], frame);
      }
    }
  }
}

function build(out, d) {
  cube(out, d);
  relief(out, d);
  escalator(out, d);
  plinth(out, d);
}
export const buildSkyline = (out) => build(out, { bays: 1, low: 0, high: 0 });
export const buildDistrict = (out) => build(out, { bays: 10, low: 14, high: 7, court: true });
export const buildMaster = (out) =>
  build(out, { bays: 14, low: 26, high: 16, court: true, joints: true, mullions: true, band: true });
