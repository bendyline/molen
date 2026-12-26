/**
 * Estadio Akron. +Z points along the pitch to the north end, +X to the west; y=0 is the plaza at the
 * main entrance and the grass lies below it.
 *
 * Everything runs round the pitch in rings. A point is given by its direction `a` (degrees, 0 = +Z,
 * 90 = +X) and its distance `d` outward from the front wall of the stands (0) to the mapped outline of
 * the roof (66.2). Rings, heights and columns were measured in open photographs fitted to the pitch.
 */
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.89, metallic: 0 },
  seats: { slot: 'trim', graph: 'concrete_plain', roughness: 0.84, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.7, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.2 },
  lawn: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'grass bank, pitch and field markings',
    roughness: 0.94,
    metallic: 0,
  },
};

const srgb = (hex) =>
  [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
const SEAT = srgb('#b5313b');
const SEAT_DEEP = srgb('#a92c36');
const RISER = srgb('#7f2a31');
const STAIR = srgb('#c9bca4');
const WHITE = srgb('#d9dad6');
const PALE = srgb('#cbc6b9');
const CONCRETE = srgb('#aaa498');
const SHADE = srgb('#3c3d3e');
const HEDGE = srgb('#3d5232');
const BANK = [srgb('#6c8c45'), srgb('#688842')];
const GREEN = srgb('#5d7f56');
const PITCH = srgb('#5c8c42');
const MOWN = srgb('#64954a');
const LINE = srgb('#eeeee4');
const SHELL = srgb('#e8e8e3');
const BELLY = srgb('#d6d6cf');
const SEAM = srgb('#6d6f6e');
const RIB = srgb('#c9cac5');
const COLUMN = srgb('#a9adad');
const PANEL = srgb('#4b5458');

const RAD = Math.PI / 180;
const GRASS = -9.6;
const SKIRT = -9;
/** Rings [d, y]. */
const LOWER = [[0, -7.8], [18.5, 0.8]];
const UPPER = [[24.6, 10.9], [40.5, 21.2]];
const CROWN = 44.5;
const FOOT = 70;
const slope = 21.2 / (FOOT - CROWN - 0.8);
const bank = (d) => (FOOT - d) * slope;
const rake = (d) => UPPER[0][1] + ((d - UPPER[0][0]) * (UPPER[1][1] - UPPER[0][1])) / (UPPER[1][0] - UPPER[0][0]);
/** The upper stand is cut back over the lounge on the west side: from here, and level from there. */
const CUT = [90, 19.5, 15.2, 33];
/** The canopy over the main entrance. */
const DOOR = [33.5, 61];

function P(a, d, y) {
  const n = 3.2 - (0.7 * d) / 66.2;
  const [s, c] = [Math.sin(a * RAD), Math.cos(a * RAD)];
  const r = (Math.abs(s / (50.5 + d)) ** n + Math.abs(c / (68.5 + d * 0.985)) ** n) ** (-1 / n);
  return [r * s, y, r * c];
}
const LOOK = {
  up: () => [0, 1, 0],
  down: () => [0, -1, 0],
  in: ([x, , z]) => [-x, 0, -z],
  out: ([x, , z]) => [x, 0, z],
  left: ([x, , z]) => [-z, 0, x],
  right: ([x, , z]) => [z, 0, -x],
};
function face(out, slot, points, way, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const want = LOOK[way](points[0]);
  const turned = n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0;
  quad(out, slot, turned ? [...points].reverse() : points, turned ? n.map((v) => -v) : n, color);
}
/** A band round the bowl between two rings. */
function band(out, slot, cells, [d0, y0], [d1, y1], way, color) {
  cells.forEach(([a, b], i) => {
    face(out, slot, [P(a, d0, y0), P(b, d0, y0), P(b, d1, y1), P(a, d1, y1)], way, Array.isArray(color[0]) ? color[i % color.length] : color);
  });
}
/** Directions round the ring: `n` equal steps, with `extra` ones in place of their nearest. */
function circle(n, extra) {
  const at = Array.from({ length: n }, (_, i) => (360 * i) / n);
  for (const e of extra) {
    const v = (e + 360) % 360;
    let best = 0;
    at.forEach((x, i) => {
      if (Math.abs(x - v) < Math.abs(at[best] - v)) best = i;
    });
    at[best] = v;
  }
  return at.map((a, i) => [a, at[i + 1] ?? at[0] + 360]);
}
const within = ([a, b], lo, hi) => a > lo - 1e-6 && b < hi + 1e-6;

/** Stepped seating between two rings. */
function seats(out, cells, [d0, y0], [d1, y1], rows, [seat, deep, riser]) {
  if (rows < 2) return band(out, 'seats', cells, [d0, y0], [d1, y1], 'up', seat);
  for (let r = 0; r < rows; r++) {
    const [u, v] = [r / rows, (r + 1) / rows].map((k) => d0 + (d1 - d0) * k);
    const [y, next] = [r, r + 1].map((k) => y0 + ((y1 - y0) * k) / (rows - 1));
    band(out, 'seats', cells, [u, y], [v, y], 'up', r % 2 ? deep : seat);
    if (r < rows - 1) band(out, 'seats', cells, [v, y], [v, next], 'in', riser);
  }
}
const RED = [SEAT, SEAT_DEEP, RISER];
const GRAY = [WHITE, WHITE, CONCRETE];
/** A pale stair laid over the steps of a stand. */
function stair(out, a, [d0, y0], [d1, y1], rows, width) {
  const last = d0 + ((d1 - d0) * (rows - 1)) / rows;
  beam(out, 'concrete', P(a, d0 + 0.1, y0 + 0.02), P(a, last, y1 + 0.02), width, 0.3, STAIR);
}
/** A block along a radius; `low` and `high` give its heights at a distance. */
function block(out, slot, a, width, [d0, d1], low, high, color, front = color) {
  const [x, , z] = P(a, d0, 0);
  const l = Math.hypot(x, z);
  const [u, v] = [(-z / l) * (width / 2), (x / l) * (width / 2)];
  const at = (s, d, y) => {
    const [px, , pz] = P(a, d, y);
    return [px + s * u, y, pz + s * v];
  };
  for (const [s, way] of [[-1, 'right'], [1, 'left']])
    face(out, slot, [at(s, d0, low(d0)), at(s, d1, low(d1)), at(s, d1, high(d1)), at(s, d0, high(d0))], way, color);
  face(out, slot, [at(-1, d0, high(d0)), at(1, d0, high(d0)), at(1, d1, high(d1)), at(-1, d1, high(d1))], 'up', color);
  face(out, slot, [at(-1, d0, low(d0)), at(1, d0, low(d0)), at(1, d0, high(d0)), at(-1, d0, high(d0))], 'in', front);
  face(out, slot, [at(-1, d1, low(d1)), at(1, d1, low(d1)), at(1, d1, high(d1)), at(-1, d1, high(d1))], 'out', color);
}

/** The bank of grass, the main entrance under its canopy and the small doors in the bank. */
function hill(out, cells, detail) {
  const door = cells.filter((c) => within(c, ...DOOR));
  const rest = cells.filter((c) => !within(c, ...DOOR));
  const lintel = 62.5;
  band(out, 'lawn', rest, [FOOT - SKIRT / slope, SKIRT], [detail > 1 ? 57 : CROWN + 0.8, detail > 1 ? bank(57) : 21.2], 'out', BANK);
  if (detail > 1) band(out, 'lawn', rest, [57, bank(57)], [CROWN + 0.8, 21.2], 'out', BANK);
  band(out, 'lawn', door, [lintel, bank(lintel)], [detail > 1 ? 57 : CROWN + 0.8, detail > 1 ? bank(57) : 21.2], 'out', BANK);
  if (detail > 1) band(out, 'lawn', door, [57, bank(57)], [CROWN + 0.8, 21.2], 'out', BANK);
  band(out, 'concrete', cells, [UPPER[1][0], 21.2], [CROWN, 21.5], 'up', CONCRETE);
  band(out, 'concrete', cells, [CROWN, 21.5], [CROWN + 0.8, 21.2], 'out', PALE);
  // Canopy: a pale lip along the foot of the bank, dark glass set back below it.
  const [edge, top] = [74, bank(lintel)];
  band(out, 'concrete', door, [lintel, top], [edge, top - 0.4], 'up', WHITE);
  band(out, 'concrete', door, [edge, top - 2.1], [edge, top - 0.4], 'out', WHITE);
  if (detail) band(out, 'concrete', door, [lintel, top - 2.1], [edge, top - 2.1], 'down', PALE);
  band(out, 'steel', door, [lintel, 0], [lintel, top - 2.1], 'out', SHADE);
  band(out, 'concrete', door, [lintel, 0], [77, 0], 'up', PALE);
  band(out, 'concrete', door, [77, SKIRT], [77, 0], 'out', CONCRETE);
  for (const [a, way] of [[DOOR[0], 'left'], [DOOR[1], 'right']])
    face(out, 'concrete', [P(a, lintel, SKIRT), P(a, 79.5, SKIRT), P(a, 77, 0), P(a, lintel, top)], way, WHITE);
  if (!detail) return;
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const a = DOOR[0] + ((DOOR[1] - DOOR[0]) * (i + 0.5)) / 8;
      tube(out, 'steel', P(a, 71, 0), P(a, 71, top - 2.05), 0.45, COLUMN, 8);
    }
  // The mapped paths end at these places; the doors stand in pale frames.
  for (const a of [5.7, 101.5, 161.8, 172.3, -35.8, -83, -119.7, -145.1]) {
    block(out, 'concrete', a, 10, [63, 71.5], () => SKIRT, (d) => (d < 65 ? 6 : 4.6), WHITE);
    block(out, 'steel', a, 7.4, [71, 71.6], () => 0, () => 3.4, SHADE);
  }
}

/** Seating: lower stand, open walk, two white galleries, upper stand, and the lounge on the west side. */
function stands(out, cells, detail) {
  const rows = [1, 3, 8, 17][detail];
  const high = [1, 3, 9, 20][detail];
  band(out, 'lawn', cells, [0, GRASS], [0, -8.7], 'in', HEDGE);
  band(out, 'concrete', cells, [0, -8.7], [0, LOWER[0][1]], 'in', PALE);
  seats(out, cells, LOWER[0], LOWER[1], rows, RED);
  const [lo, wide, level, back] = CUT;
  const lounge = detail ? cells.filter((c) => within(c, lo - level, lo + level)) : [];
  const ramps = detail ? cells.filter((c) => within(c, lo - wide, lo + wide) && !lounge.includes(c)) : [];
  const plain = cells.filter((c) => !lounge.includes(c) && !ramps.includes(c));
  if (!detail) {
    // From afar the walk and the galleries are one pale band over a dark one.
    band(out, 'concrete', cells, [18.5, 0.8], [20, 3.4], 'in', SHADE);
    band(out, 'concrete', cells, [20, 3.4], [24.6, 10.9], 'in', WHITE);
    return seats(out, cells, UPPER[0], UPPER[1], 1, RED);
  }
  band(out, 'concrete', cells, [18.5, 0.8], [22.5, 0.8], 'up', CONCRETE);
  band(out, 'concrete', cells, [22.5, 0.8], [22.5, 2.9], 'in', SHADE);
  for (const [d, y, deep, wall] of [[20, 2.9, 23.8, 6.4], [21, 6.4, 25.4, 9.5]]) {
    const part = y > 6 ? [...plain, ...ramps] : cells;
    if (detail > 1) band(out, 'concrete', cells, [d, y], [23.8, y], 'down', PALE);
    band(out, 'concrete', cells, [d, y], [d, y + 1], 'in', WHITE);
    seats(out, part, [d + 0.1, y + 0.8], [deep, y + 2.3], detail > 1 ? 3 : 1, GRAY);
    band(out, 'concrete', part, [deep, y + 2.3], [deep, wall], 'in', SHADE);
  }
  // The lounge: rows of white boxes with a red block at the middle, seats at both ends.
  if (lounge.length) {
    const steps = detail > 1 ? 5 : 2;
    lounge.forEach((c, i) => {
      const k = Math.abs(i - (lounge.length - 1) / 2) / lounge.length;
      seats(out, [c], [21.1, 7.2], [31.5, 13.4], steps, k > 0.36 ? RED : k < 0.12 ? RED : GRAY);
    });
    band(out, 'concrete', lounge, [31.5, 13.4], [31.5, 14.8], 'in', SHADE);
    for (const s of [-1, 1])
      block(out, 'concrete', lo + s * level, 0.6, [21.1, back + 0.3], () => 7.2, (d) => 8.4 + (d - 21.1) * 0.54, PALE);
  }
  // Upper stand behind its pale lip.
  const lip = (part, d) => {
    if (detail > 1) band(out, 'concrete', part, [d - 0.4, rake(d) - 1.6], [d + 1.2, rake(d) - 1.6], 'down', PALE);
    band(out, 'concrete', part, [d - 0.4, rake(d) - 1.6], [d - 0.4, rake(d) + 0.4], 'in', PALE);
    band(out, 'concrete', part, [d - 0.4, rake(d) + 0.4], [d, rake(d) + 0.4], 'up', PALE);
  };
  lip(plain, UPPER[0][0]);
  seats(out, plain, UPPER[0], UPPER[1], high, RED);
  if (lounge.length) {
    lip(lounge, back);
    seats(out, lounge, [back, rake(back)], UPPER[1], Math.max(2, Math.round(high * 0.47)), RED);
  }
  // Between the two the lip runs down at a slant over a dark recess.
  for (const [a, b] of ramps) {
    const near = Math.abs(a - lo) < Math.abs(b - lo);
    const share = (v) => Math.min(1, Math.max(0, (wide - Math.abs(v - lo)) / (wide - level)));
    const dist = (v) => UPPER[0][0] + (back - UPPER[0][0]) * share(v);
    const [p, q] = [dist(a), dist(b)];
    const step = (k) => [a, b].map((v, i) => P(v, [p, q][i] + (UPPER[1][0] - [p, q][i]) * k, rake([p, q][i] + (UPPER[1][0] - [p, q][i]) * k)));
    const [f0, f1] = step(0);
    const [t0, t1] = step(1);
    face(out, 'seats', [f0, f1, t1, t0], 'up', near ? SEAT_DEEP : SEAT);
    const drop = ([x, y, z], h) => [x, y + h, z];
    face(out, 'concrete', [drop(f0, -1.6), drop(f1, -1.6), drop(f1, 0.4), drop(f0, 0.4)], 'in', PALE);
  }
  if (ramps.length) {
    band(out, 'concrete', ramps, [25.4, 9.5], [back + 0.2, 9.5], 'up', PALE);
    band(out, 'concrete', ramps, [back + 0.2, 9.5], [back + 0.2, rake(back) - 0.4], 'in', SHADE);
  }
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    stair(out, lo + s * wide, UPPER[0], UPPER[1], high, 1.4);
    stair(out, lo + s * level, [back, rake(back)], UPPER[1], 9, 1.4);
  }
  for (let i = 0; i < 44; i++) {
    const a = (360 * i) / 44;
    stair(out, a, LOWER[0], LOWER[1], rows, 1);
    if (Math.abs(a - lo) < wide && Math.abs(a - lo) > level - 1) continue;
    const cut = Math.abs(a - lo) < wide ? back : UPPER[0][0];
    stair(out, a, [cut, rake(cut)], UPPER[1], cut === back ? 9 : high, 1);
    if (cut === back || Math.abs(a - lo) < wide + 2) continue;
    // Doors in the upper stand.
    block(out, 'concrete', a, 3.4, [28.4, 32], (d) => rake(d) - 0.6, () => rake(32) + 0.5, STAIR);
    block(out, 'steel', a, 2, [28.25, 28.6], () => rake(28.4) - 0.3, () => rake(28.4) + 2, SHADE);
  }
}

/** The white ring of the roof on sixteen columns, seamed below. */
function roof(out, cells, detail) {
  const inner = [[9.4, 31.9], [5.3, 32.5], [3.5, 34.9], [5.2, 37.2], [9.4, 38.1]];
  const outer = [[64.6, 40], [66.2, 38.2], [65.6, 36.2], [63.5, 34.9]];
  const top = detail ? [[32, 39.6], [54, 41]] : [[54, 41]];
  const below = [[43, 30.2], [28, 30.3]];
  const ring = detail ? [...inner, ...top, ...outer, [53, 32], ...below] : [[9.4, 31.9], [3.5, 34.9], [9.4, 38.1], ...top, [66.2, 38.2], [63.5, 34.9], [35, 30.2]];
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length];
    const down = p[0] > q[0] && p[1] < 36.3 && q[0] > 9;
    const nose = p[0] > 60;
    const way = down && !(nose && q[0] > 60) ? 'down' : q[1] < p[1] || nose ? 'out' : p[0] < 9.6 && q[0] < 9.6 && p[1] < 37 ? 'in' : 'up';
    band(out, 'roof', cells, p, q, way, way === 'down' ? BELLY : SHELL);
  });
  for (const side of [0, 180])
    for (const a of [11, 32.7, 53.7, 77])
      for (const s of [-1, 1])
        tube(out, 'steel', P(side + s * a, 42.5, 20.8), P(side + s * a, 42.5, 30.4), 1.35, COLUMN, [3, 6, 10, 16][detail]);
  if (detail < 2) return;
  const strip = (a, [d0, y0], [d1, y1], width, way, color) => {
    const [p, q] = [P(a, d0, y0), P(a, d1, y1)];
    const l = Math.hypot(q[0] - p[0], q[2] - p[2]);
    const [u, v] = [(-(q[2] - p[2]) / l) * (width / 2), ((q[0] - p[0]) / l) * (width / 2)];
    face(out, 'roof', [[p[0] + u, y0, p[2] + v], [p[0] - u, y0, p[2] - v], [q[0] - u, y1, q[2] - v], [q[0] + u, y1, q[2] + v]], way, color);
  };
  // Seams lie on the edges between cells, where the ring is highest and lowest.
  const every = Math.round(cells.length / 36);
  cells.forEach(([a], i) => {
    if (i % every) return;
    const under = [[9.4, 31.9], [28, 30.3], [43, 30.2], [53, 32], [63.5, 34.9]];
    for (let k = 1; k < under.length; k++)
      strip(a, [under[k - 1][0], under[k - 1][1] - 0.07], [under[k][0], under[k][1] - 0.07], 0.32, 'down', SEAM);
    const over = [[9.4, 38.1], [32, 39.6], [54, 41], [64.6, 40]];
    for (let k = 1; k < over.length; k++)
      strip(a, [over[k - 1][0], over[k - 1][1] + 0.07], [over[k][0], over[k][1] + 0.07], 0.4, 'up', RIB);
  });
}

function field(out, cells, detail) {
  for (const [a, b] of cells)
    out.addTriangle('lawn', 'palette:#ffffff', [[0, GRASS, 0], P(a, 0.4, GRASS), P(b, 0.4, GRASS)], [0, 1, 0], [[0, 0], [1, 0], [1, 1]], GREEN);
  const flat = (x0, z0, x1, z1, h, color) =>
    face(out, 'lawn', [[x0, GRASS + h, z0], [x1, GRASS + h, z0], [x1, GRASS + h, z1], [x0, GRASS + h, z1]], 'up', color);
  flat(-36.5, -56, 36.5, 56, 0.05, PITCH);
  // Scoreboards over both ends.
  for (const z of [-105.4, 105.4]) box(out, 'steel', [-12, 22.3, z - 0.5], [12, 29.1, z + 0.5], PANEL);
  if (!detail) return;
  for (let i = 0; i < 7; i++) flat(-34, -52.5 + i * 15, 34, -45 + i * 15, 0.09, MOWN);
  const w = detail > 1 ? 0.08 : 0.15;
  for (const z of [-52.5, 0, 52.5]) flat(-34, z - w, 34, z + w, 0.14, LINE);
  for (const x of [-34, 34]) flat(x - w, -52.5, x + w, 52.5, 0.14, LINE);
  if (detail < 2) return;
  for (const side of [-1, 1]) {
    for (const [half, deep] of [[20.16, 16.5], [9.16, 5.5]]) {
      const z = side * (52.5 - deep);
      flat(-half, z - w, half, z + w, 0.14, LINE);
      for (const x of [-half, half]) flat(x - w, Math.min(z, side * 52.4), x + w, Math.max(z, side * 52.4), 0.14, LINE);
    }
    const goal = (x, y) => [x, GRASS + y, side * 52.6];
    for (const [a, b] of [[goal(-3.66, 0), goal(-3.66, 2.44)], [goal(3.66, 0), goal(3.66, 2.44)], [goal(-3.72, 2.44), goal(3.72, 2.44)]])
      tube(out, 'steel', a, b, 0.08, LINE, 6);
    // Dark boards round the grass, benches on the west side.
    box(out, 'steel', [-37, GRASS, side * 57 - 0.15], [37, GRASS + 0.95, side * 57 + 0.15], SHADE);
    box(out, 'steel', [-37.3, GRASS, side * 28 - 27], [-37, GRASS + 0.95, side * 28 + 27], SHADE);
    box(out, 'concrete', [41, GRASS, side * 14 - 6], [43, GRASS + 2, side * 14 + 6], WHITE);
  }
  const at = (t, r) => [Math.sin(t) * r, GRASS + 0.14, Math.cos(t) * r];
  for (let i = 0; i < 36; i++) {
    const [a, b] = [(i * Math.PI) / 18, ((i + 1) * Math.PI) / 18];
    face(out, 'lawn', [at(a, 9.07), at(b, 9.07), at(b, 9.23), at(a, 9.23)], 'up', LINE);
  }
}

function stadium(out, detail) {
  const [lo, wide, level] = CUT;
  const extra = detail ? [...DOOR, lo - wide, lo - level, lo + level, lo + wide] : DOOR;
  const cells = circle([22, 40, 64, 108][detail], extra);
  field(out, cells, detail);
  stands(out, cells, detail);
  hill(out, cells, detail);
  roof(out, cells, detail);
}

const LAYERS = { over: ['concrete', 'seats', 'steel', 'roof'], grade: SKIRT };
const level = (detail, maxTriangles) =>
  layered(outward((out) => stadium(out, detail), { bowl: true, ground: ['lawn'], grade: SKIRT, maxTriangles }), LAYERS);
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
