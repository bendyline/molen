/**
 * USS Arizona Memorial, Pearl Harbor (Alfred Preis, 1962): the white concrete hall, 184 ft long, that stands on two piers
 * across the sunken battleship without touching her. Its roof sags from two high ends to a low middle; seven openings in
 * each wall and seven in the roof light the assembly room, and each wall of the shrine at the northern end is pierced by
 * the "Tree of Life". Round it stand what belongs to the picture: the boat landing with its gangway, the rusted barbette
 * of the ship's third turret and the flagpole on her hull above the water, and her two white mooring quays.
 *
 * Frame (footprint.json): +X along the hall from the landing to the shrine (north-north-west), +Z to the channel, Y = 0
 * the water. `skin(u, y, side)` is the outer wall: u runs along its foot and both ends lean inwards. The hull itself lies
 * under water and is not drawn. Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  white: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  rust: { slot: 'trim', graph: 'metal_painted', roughness: 0.9 },
};

import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const WHITE_WALL = rgb('eeeeea'),
  INSIDE = rgb('dcdbd6'),
  FLOOR = rgb('b9b6ae'),
  DARK = rgb('3b4042'),
  SHADED = rgb('8d9594'),
  PIER = rgb('8b8c88'),
  BLACK = rgb('3a3b3b'),
  DOCK = rgb('a9a69c'),
  GRASS = rgb('8f8460'),
  RUST = rgb('6a4a39'),
  RUST_DARK = rgb('4f3428'),
  RAIL = rgb('4a4c4d'),
  STEEL = rgb('c9cbcb'),
  LETTER = rgb('9d9f9d');

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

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

/** Letters as strokes on a grid 4 wide and 6 high. */
const GLYPHS = {
  A: ['0,0 0,4 2,6 4,4 4,0', '0,2.6 4,2.6'], B: ['0,0 0,6 3,6 4,5 4,4 3,3.1 0,3.1', '3,3.1 4,2.2 4,1 3,0 0,0'], C: ['4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5'],
  D: ['0,0 0,6 2.6,6 4,4.6 4,1.4 2.6,0 0,0'], E: ['4,0 0,0 0,6 4,6', '0,3.1 3.2,3.1'], F: ['0,0 0,6 4,6', '0,3.1 3.2,3.1'], G: ['4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2.8 2.4,2.8'], H: ['0,0 0,6', '4,0 4,6', '0,3.1 4,3.1'],
  I: ['2,0 2,6'], L: ['0,6 0,0 4,0'], M: ['0,0 0,6 2,3 4,6 4,0'], N: ['0,0 0,6 4,0 4,6'], O: ['1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0'], R: ['0,0 0,6 3,6 4,5 4,4 3,3.1 0,3.1', '2,3.1 4,0'],
  S: ['0,1 1,0 3,0 4,1 4,2.2 3,3.1 1,3.1 0,4 0,5 1,6 3,6 4,5'], T: ['2,0 2,6', '0,6 4,6'], U: ['0,6 0,1 1,0 3,0 4,1 4,6'], V: ['0,6 2,0 4,6'], Y: ['0,6 2,3 4,6', '2,3 2,0'], Z: ['0,6 4,6 0,0 4,0'],
  4: ['3,0 3,6 0,1.6 4,1.6'],
  3: ['0,5 1,6 3,6 4,5 4,4 3,3.1 1.4,3.1', '3,3.1 4,2.2 4,1 3,0 1,0 0,1'], 6: ['4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2.4 3,3.3 0,3.3'], 9: ['0,1 1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,3.7 1,2.8 4,2.8'],
};
/** A line of lettering h high whose middle stands at u on a wall. */
function letters(out, slot, F, text, u, y, h, d, color, { wide = 0.62, weight = 0.15, gap = 0.3 } = {}) {
  const w = h * wide,
    step = w + h * gap;
  let at = u - (text.length * step - h * gap) / 2;
  for (const c of text) {
    for (const line of GLYPHS[c] ?? []) {
      const p = line.split(' ').map((q) => q.split(',').map(Number)).map(([a, b]) => [at + (a / 4) * w, y + (b / 6) * h]);
      for (let i = 0; i + 1 < p.length; i++) strip(out, slot, F, p[i], p[i + 1], d, h * weight, color);
    }
    at += step;
  }
}

/** A flag of the United States flying from a pole towards `dir` ([x, z], length 1). */
function flag(out, slot, [x, y, z], w, h, dir, d) {
  const RED = rgb('9f3038'),
    WHITE = rgb('e4e2de'),
    BLUE = rgb('2e3a5c');
  const n = d > 2 ? 6 : 2,
    bend = (k) => 0.09 * w * Math.sin(k * 5.2) * k;
  const at = (k, v, off) => [x + dir[0] * w * k - dir[1] * (bend(k) + off), y - h * v - 0.05 * w * k, z + dir[1] * w * k + dir[0] * (bend(k) + off)];
  const rows = d > 2 ? 13 : 1;
  for (const s of [1, -1])
    for (let i = 0; i < n; i++)
      for (let r = 0; r < rows; r++) {
        const k0 = i / n,
          k1 = (i + 1) / n,
          canton = k1 < 0.42 && (r + 0.5) / rows < 0.54;
        const o = 0.012 * s;
        face(out, slot, [at(k0, r / rows, o), at(k1, r / rows, o), at(k1, (r + 1) / rows, o), at(k0, (r + 1) / rows, o)], [-dir[1] * s, 0, dir[0] * s], rows === 1 ? (k1 < 0.6 ? BLUE : RED) : canton ? BLUE : r % 2 ? WHITE : RED);
      }
}

const LONG = 28.05, // half the length along the foot
  SILL = 1.95; // the floor of the assembly room
const bottom = (u) => 0.75 + 0.6 * (u / LONG) ** 2,
  roof = (u) => 5.95 + 2.5 * Math.pow(Math.abs(u) / LONG, 1.8),
  foot = (u) => 4.35 + 0.9 * (u / LONG) ** 2,
  soft = (u) => 0.03 + 0.5 * (1 - (u / LONG) ** 2); // the rounded shoulder between wall and roof
/** A point of the wall over u at height y; `deep` meters inside its outer face. */
const skin = (u, y, side, deep = 0) => {
  const v = (y - bottom(u)) / (roof(u) - bottom(u));
  return [u * (1 - 0.032 * v), y, side * (foot(u) - 0.45 * v - deep)];
};
const eave = (u) => foot(u) - 0.45 - 0.9 * soft(u);
const top = (u, z, down = 0) => [u * 0.968, roof(u) - down, z];
const BAYS = [-3, -2, -1, 0, 1, 2, 3].map((k) => k * 3);
const HALL = 10.5; // the openings end here

/** Half of the shell's outside between u0 and u1: wall and shoulder on both sides, roof and underside. */
function shell(out, u0, u1, { wall = true, deck = true } = {}) {
  const line = (f) => [f(u0), f(u1)];
  for (const s of [1, -1]) {
    const lo = line((u) => skin(u, bottom(u), s)),
      hi = line((u) => skin(u, roof(u) - soft(u), s)),
      ed = line((u) => top(u, s * eave(u)));
    if (wall) face(out, 'white', [...lo, hi[1], hi[0]], [0, 0, s], WHITE_WALL);
    face(out, 'white', [...hi, ed[1], ed[0]], [0, 1, s], WHITE_WALL);
  }
  if (deck) face(out, 'white', [...line((u) => top(u, eave(u))), ...line((u) => top(u, -eave(u))).reverse()], [0, 1, 0], WHITE_WALL);
  face(out, 'white', [...line((u) => skin(u, bottom(u), 1)), ...line((u) => skin(u, bottom(u), -1)).reverse()], [0, -1, 0], SHADED);
}

/** One bay of the assembly room at c: a tall opening in each wall, one in the roof, all through the thick shell. */
function bay(out, c, d) {
  const u0 = c - 1.5,
    u1 = c + 1.5,
    thick = 0.5;
  const T = roof(c) - soft(c) - 0.1,
    W = SILL + 1.15;
  const hole = [[c - 1.02, SILL], [c - 1.16, W], [c - 0.86, T], [c + 0.86, T], [c + 1.16, W], [c + 1.02, SILL]];
  shell(out, u0, u1, { wall: false, deck: false });
  for (const s of [1, -1]) {
    const wall = (deep, want, low, high, color) => {
      const q = (pts) => face(out, 'white', pts.map(([u, y]) => skin(u, y, s, deep)), want, color);
      q([[u0, low(u0)], [u1, low(u1)], [u1, SILL], [u0, SILL]]);
      q([[u0, T], [u1, T], [u1, high(u1)], [u0, high(u0)]]);
      q([[u0, SILL], hole[0], hole[1], [u0, W]]);
      q([[u0, W], hole[1], hole[2], [u0, T]]);
      q([hole[5], [u1, SILL], [u1, W], hole[4]]);
      q([hole[4], [u1, W], [u1, T], hole[3]]);
    };
    wall(0, [0, 0, s], bottom, (u) => roof(u) - soft(u), WHITE_WALL);
    wall(thick, [0, 0, -s], () => SILL - 0.02, (u) => roof(u) - 0.5, INSIDE);
    hole.forEach((p, i) => {
      const q = hole[(i + 1) % 6],
        m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      face(out, 'white', [skin(...p, s), skin(...q, s), skin(...q, s, thick), skin(...p, s, thick)], [c - m[0], (SILL + T) / 2 - m[1], 0], WHITE_WALL);
    });
    if (d > 2) for (const h of [0.55, 1.05]) rod(out, 'rust', skin(c - 1.1, SILL + h, s, 0.25), skin(c + 1.1, SILL + h, s, 0.25), 0.05, STEEL);
  }
  // the roof with its opening
  const a = c - 1.02,
    b = c + 1.02,
    z = 2.7;
  for (const [down, want, color] of [[0, 1, WHITE_WALL], [0.5, -1, INSIDE]]) {
    const q = (pts) => face(out, 'white', pts.map(([u, w]) => top(u, w, down)), [0, want, 0], color);
    const e = (u) => (down ? foot(u) - 0.9 : eave(u));
    for (const s of [1, -1]) q([[u0, s * z], [u1, s * z], [u1, s * e(u1)], [u0, s * e(u0)]]);
    q([[u0, -z], [a, -z], [a, z], [u0, z]]);
    q([[b, -z], [u1, -z], [u1, z], [b, z]]);
  }
  const rim = [[a, -z], [b, -z], [b, z], [a, z]];
  rim.forEach((p, i) => {
    const q = rim[(i + 1) % 4];
    face(out, 'white', [top(...p), top(...q), top(...q, 0.5), top(...p, 0.5)], [c - (p[0] + q[0]) / 2, 0, -(p[1] + q[1]) / 2], WHITE_WALL);
  });
}

/** The pierced pattern of the shrine's walls: [left, right, low, high] as shares of its panel. */
const TREE = [
  [0, 0.3, 0.93, 1], [0.42, 0.68, 0.93, 1], [0.02, 0.33, 0.77, 0.89], [0.44, 0.7, 0.77, 0.89], [0.08, 0.38, 0.54, 0.73], [0.5, 0.78, 0.54, 0.67], [0.14, 0.44, 0.36, 0.49],
  [0.54, 0.7, 0.38, 0.49], [0.74, 0.9, 0.29, 0.45], [0.2, 0.52, 0.16, 0.25], [0.62, 0.95, 0.16, 0.25], [0.26, 0.48, 0, 0.12], [0.58, 0.74, 0, 0.12], [0.82, 1, 0, 0.12],
];

function hall(out, d) {
  const ends = pick(d, [HALL, LONG], [HALL, 20, LONG], [HALL, 14.5, 19, 24, LONG], [HALL, 13, 16, 19, 22, 25, LONG]);
  for (let i = 0; i + 1 < ends.length; i++) for (const [a, b] of [[ends[i], ends[i + 1]], [-ends[i + 1], -ends[i]]]) shell(out, a, b);
  if (d > 1) for (const c of BAYS) bay(out, c, d);
  else {
    const mid = pick(d, [-HALL, 0, HALL], [-HALL, -5, 0, 5, HALL]);
    for (let i = 0; i + 1 < mid.length; i++) shell(out, mid[i], mid[i + 1]);
    for (const c of BAYS) {
      const T = roof(c) - soft(c) - 0.1;
      for (const s of [1, -1]) face(out, 'white', [[c - 1.05, SILL], [c + 1.05, SILL], [c + 0.9, T], [c - 0.9, T]].map(([u, y]) => skin(u, y, s, -0.09)), [0, 0, s], SHADED);
      face(out, 'white', [[c - 1, -2.6], [c + 1, -2.6], [c + 1, 2.6], [c - 1, 2.6]].map(([u, z]) => top(u, z, -0.12)), [0, 1, 0], SHADED);
    }
  }
  // the end walls; the door is in the one at the landing
  const edge = (k, s) => [skin(k * LONG, bottom(LONG), s), skin(k * LONG, roof(LONG), s)];
  face(out, 'white', [...edge(1, 1), ...edge(1, -1).reverse()], [1, 0, 0], WHITE_WALL);
  const plane = (y, z) => [-LONG * (1 - (0.032 * (y - bottom(LONG))) / (roof(LONG) - bottom(LONG))), y, z];
  const [b0, b1] = [bottom(LONG), roof(LONG)],
    half = (y) => foot(LONG) - (0.45 * (y - b0)) / (b1 - b0);
  const DOOR = 5.05;
  if (d < 1) face(out, 'white', [plane(b0, half(b0)), plane(b0, -half(b0)), plane(b1, -half(b1)), plane(b1, half(b1))], [-1, 0, 0], WHITE_WALL);
  else {
    face(out, 'white', [plane(b0, half(b0)), plane(b0, -half(b0)), plane(SILL, -half(SILL)), plane(SILL, half(SILL))], [-1, 0, 0], WHITE_WALL);
    face(out, 'white', [plane(DOOR, half(DOOR)), plane(DOOR, -half(DOOR)), plane(b1, -half(b1)), plane(b1, half(b1))], [-1, 0, 0], WHITE_WALL);
    for (const s of [1, -1]) {
      face(out, 'white', [plane(SILL, s * half(SILL)), plane(SILL, s * 1.45), plane(DOOR, s * 1), plane(DOOR, s * half(DOOR))], [-1, 0, 0], WHITE_WALL);
      const [p, q] = [plane(SILL, s * 1.45), plane(DOOR, s * 1)];
      face(out, 'white', [p, q, [q[0] + 1.6, q[1], q[2]], [p[0] + 1.6, p[1], p[2]]], [0, 0, -s], INSIDE);
    }
    const [p, q] = [plane(SILL, 1.45), plane(DOOR, 1)];
    face(out, 'white', [q, [q[0], q[1], -1], [q[0] + 1.6, q[1], -1], [q[0] + 1.6, q[1], 1]], [0, -1, 0], INSIDE);
    face(out, 'stone', [p, [p[0], p[1], -1.45], [p[0] + 1.6, p[1], -1.45], [p[0] + 1.6, p[1], 1.45]], [0, 1, 0], FLOOR);
    face(out, 'white', [[p[0] + 1.6, SILL, 1.45], [p[0] + 1.6, SILL, -1.45], [q[0] + 1.6, DOOR, -1], [q[0] + 1.6, DOOR, 1]], [-1, 0, 0], DARK);
  }
  // floor of the assembly room and the walls at its ends
  if (d > 1) {
    const z = foot(HALL) - 0.5;
    face(out, 'stone', [[-HALL, SILL, z], [HALL, SILL, z], [HALL, SILL, -z], [-HALL, SILL, -z]], [0, 1, 0], FLOOR);
    for (const s of [1, -1]) {
      const x = s * HALL * 0.99,
        h = roof(HALL) - 0.45;
      face(out, 'white', [[x, SILL, z], [x, h, z - 0.25], [x, h, 0.25 - z], [x, SILL, -z]], [-s, 0, 0], INSIDE);
      face(out, 'white', [[x - s * 0.06, SILL, 1.6], [x - s * 0.06, 4.7, 1.3], [x - s * 0.06, 4.7, -1.3], [x - s * 0.06, SILL, -1.6]], [-s, 0, 0], DARK);
    }
  }
  if (d > 0)
    for (const s of [1, -1])
      for (const [a, b, l, h] of d > 1 ? TREE : [[0.1, 0.8, 0, 1]]) {
        const at = (k, v) => skin(24.75 + 1.75 * k - 0.35 * v + 0.12, 2.55 + 4.35 * v, s, -0.05);
        face(out, 'white', [at(a, l), at(b, l), at(b + 0.03 * Math.sin(a * 9), h), at(a - 0.04 * Math.sin(b * 7), h)], [0, 0, s], d > 1 ? DARK : SHADED);
      }
  if (d > 0) for (const u of [-15, -18, -21.1]) lathe(out, 'white', [u * 0.968, 0], [[roof(u) - 0.25, 0.98, 0.98], [roof(u) + 0.12, 0.98, 0.98], [roof(u) + 0.42, 0.72, 0.72], [roof(u) + 0.62, 0.1, 0.1]], pick(d, 6, 6, 10, 18), INSIDE);
  if (d > 1) box(out, 'white', -25.9, -25.1, roof(25.5) - 0.3, roof(25.5) + 0.16, -3.6, -2.4, PIER, false);
  if (d > 2) letters(out, 'white', facade([-27.42, 0], [0, 1]), 'USS ARIZONA MEMORIAL', 0, 5.62, 0.34, 0.12, LETTER, { weight: 0.17 });
}

/** The two piers the hall rests on, and the block under its door. */
function piers(out, d) {
  for (const s of [1, -1]) {
    const ring = (y, k) => [[s * 14.3 + s * k, y, -4.3 - k], [s * 20.7 - s * k, y, -4.3 - k], [s * 20.7 - s * k, y, 4.3 + k], [s * 14.3 + s * k, y, 4.3 + k]];
    tube(out, 'stone', [ring(1.2, 0), ring(0.35, 0.3), ring(-3, 0.3)], PIER, { a: false, b: false });
  }
  if (d > 0) box(out, 'stone', -27.6, -24.4, -3, 1.5, -3.2, 3.2, INSIDE, false);
}

/** The boat landing, its rails and the gangway to the door. */
function landing(out, d) {
  box(out, 'stone', -43.3, -36.5, 0.4, 1.15, -15.8, 16.5, DOCK);
  if (d > 0) box(out, 'stone', -42.8, -37, -3, 0.45, -15.3, 16, BLACK, false);
  tube(out, 'stone', [[[-37.4, 0.9, -0.9], [-37.4, 0.9, 1.3], [-37.4, 1.3, 1.3], [-37.4, 1.3, -0.9]], [[-27.9, 1.62, -0.9], [-27.9, 1.62, 1.3], [-27.9, 1.93, 1.3], [-27.9, 1.93, -0.9]]], DOCK);
  if (d < 2) return;
  for (const z of [-0.8, 1.2]) railing(out, 'rust', [[-37.2, 1.3, z], [-28.2, 1.93, z]], 1.05, d, { pitch: 1.5, color: STEEL });
  railing(out, 'rust', [[-37, 1.15, 1.4], [-37, 1.15, 12]], 1.05, d, { color: RAIL });
  railing(out, 'rust', [[-39, 1.15, 3], [-39, 1.15, 12]], 1.05, d, { color: RAIL });
  for (const [z, s] of [[16.2, -1], [-15.5, 1]]) railing(out, 'rust', [[-42.6, 1.15, z + s * 2], [-42.6, 1.15, z], [-37, 1.15, z], [-37, 1.15, z + s * 2]], 1.05, d, { color: RAIL });
  if (d > 2) for (let z = -14.4; z < 16; z += 2.5) for (const x of [-43.42, -36.38]) box(out, 'stone', x - 0.14, x + 0.14, 0.1, 1, z - 0.18, z + 0.18, BLACK);
}

/** What of the ship stands above the water: the ring of her third turret, plates beside it, the stump of the mast. */
function wreck(out, d) {
  const n = pick(d, 8, 12, 24, 40),
    c = [1.1, 19.8];
  const ring = (r, y) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos((i / n) * 6.283185307), y, c[1] + r * Math.sin((i / n) * 6.283185307)]);
  for (const [r0, y0, r1, y1, want, color] of [[5.1, -2, 5.1, 1.35, 1, RUST], [5.1, 1.35, 5.28, 1.35, 0, RUST], [5.28, 1.35, 5.28, 1.8, 1, RUST], [5.28, 1.8, 4.5, 1.8, 0, RUST], [4.5, 1.8, 4.5, -0.6, -1, RUST_DARK]]) {
    const [a, b] = [ring(r0, y0), ring(r1, y1)];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        m = mean([a[i], a[j]]);
      face(out, 'rust', [a[i], a[j], b[j], b[i]], want ? [(m[0] - c[0]) * want, 0, (m[2] - c[1]) * want] : [0, r1 > r0 ? -1 : 1, 0], color);
    }
  }
  if (d < 1) return;
  extrude(out, 'stone', [[-7.3, 17.4], [-3.6, 17.2], [-3.6, 22], [-7.5, 21.8]], -2, 0.65, rgb('8c8068'), { top: true });
  if (d > 1) {
    for (const [x, z] of [[-5.3, 20.9], [-6.1, 18.7], [-5, 18.2]]) lathe(out, 'rust', [x, z], [[0.6, 0.24, 0.24], [1.15, 0.18, 0.18], [1.3, 0.26, 0.26]], 8, RUST_DARK);
    for (const [x, z] of [[1.4, 25.4], [5.2, 23.9]]) box(out, 'stone', x - 0.8, x + 0.8, -1.5, 0.35, z - 0.5, z + 0.5, rgb('8c8068'));
    box(out, 'rust', -2.2, -0.6, -1.5, 1.3, 13.3, 13.6, RUST_DARK);
  }
  // flagpole on the stump of the mainmast
  lathe(out, 'rust', [-3.2, 9.9], [[-2, 0.42, 0.42], [1.9, 0.42, 0.42]], pick(d, 4, 5, 8, 12), RUST_DARK);
  lathe(out, 'rust', [-3.2, 9.9], [[1.8, 0.13, 0.13], [20.4, 0.07, 0.07], [20.6, 0.01, 0.01]], pick(d, 3, 4, 6, 8), STEEL);
  if (d > 1) flag(out, 'rust', [-3.2, 20.1, 9.9], 3.2, 1.75, [-0.8, 0.6], d);
}

/** A mooring quay: white walls on a black slab over piles, turf on top. `name` stands on its side to the channel. */
function quay(out, [x, z], name, d) {
  const plan = [[-4.2, -4.6], [-2.2, 5.2], [1.6, 7.6], [4.4, 3], [3.8, -3], [-1.4, -7.6]].map(([a, b]) => [x + a, z + b]);
  const scaled = (k) => plan.map(([a, b]) => [x + (a - x) * k, z + (b - z) * k]);
  extrude(out, 'white', plan, 0.95, 2.85, WHITE_WALL, { top: d < 2, topSlot: 'stone', topColor: GRASS });
  extrude(out, 'stone', scaled(1.03), 0.4, 0.97, BLACK, { top: true, bottom: true });
  extrude(out, 'stone', scaled(0.9), -3, 0.42, BLACK, { top: false });
  const r = outwardRing(plan),
    inner = outwardRing(scaled(0.93));
  if (d < 2) return;
  r.forEach((p, i) => {
    const j = (i + 1) % r.length;
    face(out, 'white', [[p[0], 2.85, p[1]], [r[j][0], 2.85, r[j][1]], [inner[j][0], 2.85, inner[j][1]], [inner[i][0], 2.85, inner[i][1]]], [0, 1, 0], WHITE_WALL);
    face(out, 'white', [[inner[i][0], 2.85, inner[i][1]], [inner[j][0], 2.85, inner[j][1]], [inner[j][0], 2.5, inner[j][1]], [inner[i][0], 2.5, inner[i][1]]], [x - (inner[i][0] + inner[j][0]) / 2, 0, z - (inner[i][1] + inner[j][1]) / 2], WHITE_WALL);
  });
  face(out, 'stone', inner.map(([a, b]) => [a, 2.5, b]), [0, 1, 0], GRASS);
  for (const [a, b] of [[-2.1, 0.2], [-1.8, 1.5]]) lathe(out, 'stone', [x + a, z + b], [[2.45, 0.3, 0.3], [3.35, 0.3, 0.3], [3.4, 0.38, 0.38], [3.55, 0.38, 0.38]], pick(d, 6, 6, 8, 12), BLACK);
  if (d > 2) letters(out, 'white', wallFace(plan[0], plan[1]), name, 5, 1.6, 0.62, 0.06, DARK, { weight: 0.17, wide: 0.55, gap: 0.24 });
}

function build(out, d) {
  hall(out, d);
  piers(out, d);
  landing(out, d);
  wreck(out, d);
  quay(out, [35, 14], 'USS ARIZONA BB 39', d);
  quay(out, [30, -62], 'USS VESTAL AR 4', d);
}
const skyline = (out) => build(out, 0);
const OVER = ['stone', 'rust', 'white'];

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

