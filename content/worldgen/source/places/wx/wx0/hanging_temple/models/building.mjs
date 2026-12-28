/**
 * The Hanging Temple (Xuankong Si) near Datong: a chain of small timber halls held on a cliff by beams and thin
 * posts. From the left (south): a walled court on a stone base with two gilded pavilions and a long hall between
 * them, the three-storeyed south tower, a plank walk past two shrines, and the three-storeyed north tower with its
 * platforms.
 *
 * Frame (footprint.json): +X runs along the cliff (northwest), +Z out over the gorge; y = 0 is the floor of the court.
 * The body of rock is part of the model: a band of cliff standing out of the World's smoother slope, its foot, back
 * and ends buried in it. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
/** A flat ring standing d proud of the wall, with its outer edge. */
function hoop(out, slot, F, u, y, r, h, w, d, n, color, base = 0) {
  const a = ring(u, y, r, h, n),
    b = ring(u, y, r + w, h + w, n);
  a.push(a[0]);
  b.push(b[0]);
  reveal(out, slot, F, b, a, d, d, color);
  reveal(out, slot, F, b, b, base, d, color);
}
/** Stairs climbing toward -d in front of a wall: `n` steps between two heights. */
function stairs(out, slot, F, a, b, y, Y, d0, d1, n, color) {
  for (const i of range(n)) {
    const lo = y + ((Y - y) * i) / n,
      hi = y + ((Y - y) * (i + 1)) / n,
      dA = d1 + ((d0 - d1) * i) / n,
      dB = d1 + ((d0 - d1) * (i + 1)) / n;
    flat(out, slot, F, a, b, i ? lo : lo - 1.2, hi, dA, color);
    quad4(out, slot, F.P(a, hi, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(a, hi, dB), color);
    face(out, slot, [F.P(a, y - 1.2, dA), F.P(a, hi, dA), F.P(a, hi, dB), F.P(a, y - 1.2, dB)], [-F.along[0], 0, -F.along[1]], color);
    face(out, slot, [F.P(b, y - 1.2, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(b, y - 1.2, dB)], [F.along[0], 0, F.along[1]], color);
  }
}
/** A bar along Z with cross-section `points` [x, y], left to right over the top; ends at z0 and z1, open below. */
function ridge(out, slot, points, z0, z1, color, { endSlot = slot, endColor = color, front = true, back = true } = {}) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [[x, y], [X, Y]] = [points[i], points[i + 1]];
    quad4(out, slot, [x, y, z1], [X, Y, z1], [X, Y, z0], [x, y, z0], color);
  }
  if (front) face(out, endSlot, points.map(([x, y]) => [x, y, z1]), [0, 0, 1], endColor);
  if (back) face(out, endSlot, points.map(([x, y]) => [x, y, z0]), [0, 0, -1], endColor);
}
/** A light three-sided bar between two points, open at its hidden ends. */
function strut(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const e = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
  let u = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const at = (p, i) => {
    const c = Math.cos((i * 2 * Math.PI) / 3) * w * 0.6,
      s = Math.sin((i * 2 * Math.PI) / 3) * w * 0.6;
    return p.map((q, k) => q + u[k] * c + v[k] * s);
  };
  for (const i of range(3)) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
}
export const surfaces = {
  rock: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
  masonry: { slot: 'wall', graph: 'stone_drywall', roughness: 0.92 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.75 },
  tile: { slot: 'roof', graph: 'tile_glazed', roughness: 0.5 },
};

// Ochre close round the halls, the neutral dark gray-brown of the World's cliff everywhere else.
const OCHRE = [rgb('9e8a71'), rgb('97846b'), rgb('a38f76'), rgb('927f67'), rgb('9b876f')],
  CLIFF = [rgb('6a6569'), rgb('656064'), rgb('6e696c'), rgb('615c60'), rgb('686367')];
const STONE = rgb('ac937a'),
  STONES = [rgb('b8a086'), rgb('a88f74'), rgb('9f8870'), rgb('b39b80'), rgb('9a8670')];
const RED = rgb('94544a'),
  COPING = rgb('8d8578'),
  PAVE = rgb('9f968a'),
  GATE = rgb('5f6a74');
const WOOD = rgb('5e302b'),
  RAIL = rgb('7a3c34'),
  DARK = rgb('3b2621'),
  PANEL = rgb('7a5348'),
  LATTICE = rgb('a58c78'),
  PLANK = rgb('7d6353');
const GOLD = { tile: rgb('96703a'), rib: rgb('ab874c'), edge: rgb('6d7750'), under: rgb('4d2f27'), ridge: rgb('a98a50') };
const GREY = { tile: rgb('6f7d76'), rib: rgb('84928a'), edge: rgb('55635c'), under: rgb('4d2f27'), ridge: rgb('7f8f80') };

/** Value of a broken line given as [x, value] pairs. */
function along(table, x) {
  if (x <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++)
    if (x <= table[i][0]) {
      const [a, p] = table[i - 1],
        [b, q] = table[i];
      return p + ((q - p) * (x - a)) / (b - a);
    }
  return table[table.length - 1][1];
}
/** A fixed "random" number in 0..1 for a pair of whole numbers. */
const chance = (i, j) => {
  const v = Math.sin(i * 127.1 + j * 311.7 + 4.2) * 43758.5453;
  return v - Math.floor(v);
};

// The rock: the ledge under the posts (its height and front edge), the foot of the wall behind it, the ledge the
// halls lean on, and the top of the wall.
const LEDGE = [[-48, -10], [-37, -10], [-28.4, -9], [-20, -8.4], [-10, -3.4], [-6.4, -0.9], [1.6, -0.5], [6, 2], [11, 3.4], [16, 3.6], [18.5, 7], [22, 7.6], [26, 6.6], [33, 5]],
  EDGE = [[-37, 4.6], [-28.4, 6.2], [-10, 6], [-5, 3.4], [2, 1.9], [12, 1.5], [18, 1.1], [24, 1.6], [30, 2.6], [40, 1]],
  FOOT = [[-29, 1.8], [-28, 2.6], [-7.4, 2.6], [-6, -2.2], [13, -2], [15, -1.7], [28, -1.6], [30, 0.8], [40, 0]],
  SHELF = [[-48, -4], [-37.2, -2.4], [-29, -2.2], [-28, -0.2], [-7, -0.2], [-6.2, 2.9], [1.4, 3.1], [2.4, 4.6], [13.2, 8.9], [24, 9], [28, 8.8], [30, 7.4], [40, 5]],
  CREST = [[-46, 7], [-36, 13], [-28, 15], [-12, 17], [-4, 19.6], [4, 20.4], [14, 23.4], [23, 23], [30, 18.5], [42, 10]];
// Heights of the World's ground above the court, every 10 m from x = -70 and z = -60: what the band melts into.
const SLOPE = [
  [95, 100, 103, 108, 112, 110, 106, 100, 98, 99, 103, 101, 91, 74, 62],
  [86, 91, 91, 87, 85, 84, 82, 77, 77, 78, 82, 78, 69, 54, 48],
  [67, 64, 63, 62, 59, 56, 57, 57, 58, 59, 60, 57, 50, 39, 36],
  [44, 39, 37, 38, 38, 38, 38, 38, 40, 41, 40, 38, 32, 26, 25],
  [25, 18, 15, 17, 19, 20, 20, 20, 20, 20, 19, 17, 13, 10, 8],
  [13, 5, -1, -3, 0, 3, 4, 4, 2, 1, -3, -7, -11, -12, -12],
  [1, -6, -14, -20, -18, -14, -11, -12, -14, -18, -21, -25, -29, -31, -33],
  [-10, -14, -20, -25, -26, -25, -25, -26, -29, -32, -34, -38, -42, -45, -45],
  [-18, -19, -23, -28, -32, -34, -35, -37, -40, -42, -44, -45, -47, -50, -53],
  [-26, -27, -28, -31, -35, -39, -42, -45, -48, -50, -51, -52, -53, -54, -57],
  [-34, -37, -38, -39, -41, -44, -47, -50, -53, -56, -59, -60, -59, -60, -60],
];
function ground(x, z) {
  const u = Math.min(13.999, Math.max(0, (x + 70) / 10)),
    v = Math.min(9.999, Math.max(0, (z + 60) / 10));
  const [i, j] = [Math.floor(u), Math.floor(v)],
    [s, t] = [u - i, v - j];
  return (SLOPE[j][i] * (1 - s) + SLOPE[j][i + 1] * s) * (1 - t) + (SLOPE[j + 1][i] * (1 - s) + SLOPE[j + 1][i + 1] * s) * t;
}
/** How far a point stands out of the ground, measured square to the slope. */
function proud([x, y, z]) {
  let lo = -30,
    hi = 40;
  for (let i = 0; i < 18; i++) {
    const t = (lo + hi) / 2;
    if (y - 0.5 * t > ground(x, z - 0.866 * t)) lo = t;
    else hi = t;
  }
  return lo;
}
const ease = (t) => {
  const v = Math.min(1, Math.max(0, t));
  return v * v * (3 - 2 * v);
};
/** Slow waves in 0..1 along the band, so that its rim wanders. */
const wander = (x, k) => 0.5 + 0.36 * Math.sin(x * 0.17 + k * 1.7) + 0.14 * Math.sin(x * 0.47 + k * 2.9);

function rock(out, detail) {
  const xs = pick(
    detail,
    [-55, -39, -28.2, -7, 2, 14, 29, 45],
    [-60, -52, -45, -38, -33, -28.2, -20, -12, -7, -4, 2, 8, 14, 20, 29, 34, 40, 47, 54],
    [-62, -57, -52, -47, -43, -40, ...range(26).map((i) => -37.2 + (68.4 * i) / 25), 34, 37, 41, 46, 51, 56],
    [-63, -60, -57, -54, -51, -48, -45, -42.5, -40, ...range(38).map((i) => -37.2 + (68.4 * i) / 37), 33, 35, 37.5, 40, 43, 46, 49, 52, 55, 58],
  );
  const [nA, nC, nE, nF] = pick(detail, [2, 1, 1, 2], [4, 1, 3, 4], [9, 2, 6, 8], [13, 3, 10, 13]);
  const rough = pick(detail, 0, 0.35, 0.8, 1);
  const near = [];
  const columns = xs.map((x, c) => {
    const edge = along(EDGE, x),
      ledge = along(LEDGE, x),
      foot = along(FOOT, x),
      shelf = along(SHELF, x),
      crest = along(CREST, x) + (0.9 * Math.sin(x * 0.42) + 0.4 * Math.sin(x * 1.05 + 2)) * Math.min(1, detail);
    const line = [],
      tones = [];
    // `n` pushes the rock in and out in beds that follow the ledges. Past the two ends the band sinks into the slope,
    // each row over a length of its own.
    const add = (z, y, row, amount, bed = 0) => {
      const n = (chance(c, row) - 0.5) * 1.1 * amount * rough,
        m = (chance(c + 40, row) - 0.5) * 0.8 * amount * rough;
      const past = Math.max(-37.4 - x, x - 31.4, 0),
        keep = 1 - ease(past / (x < 0 ? 15 + 9 * wander(y * 1.3, 1) : 12 + 11 * wander(y * 1.3, 2)));
      const q = [x + (c && c < xs.length - 1 ? m * 0.7 : 0), y + m * 0.5, z + n + bed * amount * rough];
      const back = keep < 1 ? (proud(q) + 1.8) * (1 - keep) : 0;
      line.push([q[0], q[1] - 0.5 * back, q[2] - 0.866 * back]);
      const away = Math.hypot(past * 1.1, Math.max(0, ledge - y - 0.5) * 1.25, Math.max(0, y - shelf - 8.5) * 1.3);
      tones.push(1 - ease((away + 4 * (wander(x * 1.6 + y, 3) - 0.5)) / 9.5));
    };
    const bed = (row) => (row % 2 ? 0.32 : -0.24) * (0.2 + 1.7 * chance(Math.floor((c + row) / pick(detail, 1, 1, 3, 5)), row + 17));
    // The apron: steep under the ledge, running out along the slope at a foot that wanders.
    const reach = 13 + 13 * (detail ? wander(x, 4) : 0.5),
      drop = ledge - ground(x, edge);
    for (const i of range(nA)) {
      const u = Math.pow(1 - i / nA, 1.5),
        z = edge + reach * u;
      add(z, ground(x, z) + drop * Math.pow(1 - u, 2.1) - 1.3 * u, i, 0.15 + 0.85 * (1 - u), i ? bed(i) : 0);
    }
    add(edge, ledge, 40, 0.5);
    for (const i of range(nC)) {
      const t = i / nC;
      add(foot + 0.5 * (1 - t), ledge + (shelf - ledge) * t + (i ? 0 : 0.15), 50 + i, 0.25);
    }
    add(foot, shelf, 60, 0.15);
    for (const i of range(nE)) {
      const t = i / nE;
      add(-5 + 1.3 * Math.sin(Math.PI * t) - 1.6 * t * t, shelf + (crest - shelf) * t + (i ? 0 : 0.05), 70 + i, i ? 0.6 + 0.5 * t : 0, i ? bed(i) : 0);
    }
    // The top climbs back to the slope and runs out along it.
    const far = 20 + 9 * (detail ? wander(x, 7) : 0.5),
      rise = crest - ground(x, -6.6);
    for (const i of range(nF + 1)) {
      const u = Math.pow(i / nF, 1.15),
        z = -6.6 - far * u;
      add(z, ground(x, z) + rise * Math.pow(1 - u, 1.5) - 1.3 * u, 110 + i, 1.1 * Math.pow(1 - u, 0.8), i ? bed(i + 3) : 0);
    }
    // Extend the hidden margins past the second elevation grid.
    for (const point of c === 0 || c === xs.length - 1 ? line : [line[0], line.at(-1)]) point[1] -= 3;
    near.push(tones);
    return line;
  });
  const rows = columns[0].length;
  const tint = (c, r) => {
    const t = ((near[c][r] + near[c + 1][r] + near[c][r + 1] + near[c + 1][r + 1]) / 4) * pick(detail, 0.7, 0.85, 1, 1),
      i = Math.floor(chance(Math.floor(c / 2) + r * 3, r) * 5),
      [a, b] = [OCHRE[i], CLIFF[i]];
    return a.map((v, j) => v * t + b[j] * (1 - t));
  };
  for (let c = 0; c + 1 < xs.length; c++)
    for (let r = 0; r + 1 < rows; r++) {
      const [a, b, d, e] = [columns[c][r], columns[c + 1][r], columns[c + 1][r + 1], columns[c][r + 1]];
      if (chance(c, r + 200) > 0.5) {
        tri(out, 'rock', a, b, d, tint(c, r));
        tri(out, 'rock', a, d, e, tint(c, r));
      } else {
        tri(out, 'rock', a, b, e, tint(c, r));
        tri(out, 'rock', b, d, e, tint(c, r));
      }
    }
  // The back and ends close the body, bent so as to stay under the ground.
  const deep = columns.map((line) => [line[0][0], ground(line[0][0], 0) - 22, 0]);
  for (let c = 0; c + 1 < xs.length; c++)
    for (const [r, k] of [[0, 1], [rows - 1, 0]]) {
      const q = [columns[c][r], columns[c + 1][r], deep[c + 1], deep[c]];
      const [u, v, w, h] = k ? q : [q[1], q[0], q[3], q[2]];
      tri(out, 'rock', u, h, w, CLIFF[3]);
      tri(out, 'rock', u, w, v, CLIFF[3]);
    }
  for (const [c, flip] of [[0, false], [xs.length - 1, true]])
    for (let r = 0; r + 1 < rows; r++) flip ? tri(out, 'rock', deep[c], columns[c][r + 1], columns[c][r], CLIFF[3]) : tri(out, 'rock', deep[c], columns[c][r], columns[c][r + 1], CLIFF[3]);
}

/** Highest point of a set of triangles over (x, z). */
function over(list, x, z) {
  let best = -Infinity;
  for (const [a, b, c] of list) {
    const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
    if (Math.abs(d) < 1e-9) continue;
    const p = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d,
      q = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d,
      r = 1 - p - q;
    if (Math.min(p, q, r) > -0.02) best = Math.max(best, p * a[1] + q * b[1] + r * c[1]);
  }
  return best;
}

/**
 * Tiled slopes between an eave line [x0, z0, x1, z1] at height y (its corners turned up) and an inner line at Y, with
 * the edge of the tiles and the boards under them back to the wall. `only` lists the sides: 0 front, 1 right, 2 back,
 * 3 left.
 */
function slopes(out, E, K, y, Y, look, detail, { lift = 0.45, only = [0, 1, 3, 2] } = {}) {
  const [x0, z0, x1, z1] = E,
    [a0, c0, a1, c1] = K;
  const eave = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]],
    knee = [[a0, c1], [a1, c1], [a1, c0], [a0, c0]];
  const list = [];
  for (const s of only) {
    const [p, q] = [eave[s], eave[(s + 1) % 4]],
      [k, l] = [knee[s], knee[(s + 1) % 4]].map(([x, z]) => [x, Y, z]);
    const n = [[0, 1], [1, 0], [0, -1], [-1, 0]][s];
    const at = (t, up) => [p[0] + (q[0] - p[0]) * t, y + up, p[1] + (q[1] - p[1]) * t];
    const top = detail < 1 ? [at(0, 0), at(1, 0)] : [at(0, lift), at(0.2, 0.04), at(0.8, 0.04), at(1, lift)];
    const dir = [n[0] * 0.6, 1, n[1] * 0.6];
    const add = (...t) => {
      list.push(t);
      face(out, 'tile', t, dir, look.tile);
    };
    if (detail < 1) {
      add(top[0], top[1], l);
      add(top[0], l, k);
    } else {
      add(top[0], top[1], k);
      add(top[1], top[2], l);
      add(top[1], l, k);
      add(top[2], top[3], l);
    }
    const t = pick(detail, 0.3, 0.3, 0.24, 0.24),
      low = top.map((v) => [v[0], v[1] - t, v[2]]);
    const under = [k, l].map((v) => [v[0], y - t + 0.1, v[2]]);
    for (let i = 0; i + 1 < top.length; i++) face(out, 'tile', [low[i], low[i + 1], top[i + 1], top[i]], [n[0], 0, n[1]], look.edge);
    if (detail < 1) face(out, 'wood', [low[0], low[1], under[1], under[0]], DOWN, look.under);
    else {
      face(out, 'wood', [low[0], low[1], under[0]], DOWN, look.under);
      face(out, 'wood', [low[1], low[2], under[1], under[0]], DOWN, look.under);
      face(out, 'wood', [low[2], low[3], under[1]], DOWN, look.under);
    }
    if (detail < 3 || s === 2) continue;
    // Ribs of round tiles running down the slope, ending on the hips.
    const w = s === 0 ? x1 - x0 : z1 - z0,
      m = Math.round(w / 0.48),
      deep = s === 0 ? z1 - c1 : s === 1 ? x1 - a1 : a0 - x0,
      cut = s === 0 ? a0 - x0 : z1 - c1;
    for (const i of range(m)) {
      const u = ((i + 0.5) * w) / m,
        side = Math.min(u, w - u),
        reach = deep * Math.min(1, side / Math.max(0.01, cut));
      const spot = (v, d) => (s === 0 ? [x0 + v, z1 - d] : s === 1 ? [x1 - d, z1 - v] : [x0 + d, z0 + v]);
      rib(out, list, spot(u, 0.01), spot(u, reach), look.rib);
    }
  }
  return list;
}

/** One rib of round tiles over the slopes in `list`, from plan point a up to b. */
function rib(out, list, a, b, color) {
  const w = 0.09,
    [dx, dz] = [b[0] - a[0], b[1] - a[1]],
    l = Math.hypot(dx, dz);
  if (l < 0.25) return;
  const [ex, ez] = [(-dz / l) * w, (dx / l) * w];
  const [ya, yb] = [over(list, a[0], a[1]), over(list, a[0] + dx * 0.985, a[1] + dz * 0.985)];
  if (!Number.isFinite(ya) || !Number.isFinite(yb)) return;
  const P = (p, y, k, h) => [p[0] + ex * k, y + h, p[1] + ez * k];
  for (const k of [-1, 1]) face(out, 'tile', [P(a, ya, k, 0), P(b, yb, k, 0), P(b, yb, 0, 0.1), P(a, ya, 0, 0.1)], [ex * k * 4, 0.5, ez * k * 4], color);
  face(out, 'tile', [P(a, ya, -1, 0), P(a, ya, 1, 0), P(a, ya, 0, 0.1)], [-dx, 0.2, -dz], color);
}

/** A hip-and-gable roof over an eave rectangle, its ridge along X. */
function gabled(out, E, y, H, look, detail, { inset = 0.24, lift = 0.5 } = {}) {
  const [x0, z0, x1, z1] = E,
    w = x1 - x0,
    d = z1 - z0,
    a = Math.min(w, d) * inset;
  const K = [x0 + a, z0 + d * 0.24, x1 - a, z1 - d * 0.24],
    Y = y + H * 0.36,
    top = y + H,
    m = (z0 + z1) / 2;
  slopes(out, E, K, y, Y, look, detail, { lift, only: [0, 1, 3, 2] });
  const upper = [];
  for (const [z, k] of [[K[3], 1], [K[1], -1]]) {
    const q = [[K[0], Y, z], [K[2], Y, z], [K[2], top, m], [K[0], top, m]];
    face(out, 'tile', q, [0, 1, k], look.tile);
    if (k > 0) upper.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]);
  }
  for (const [x, k] of [[K[0], -1], [K[2], 1]]) face(out, 'tile', [[x, Y, K[1]], [x, Y, K[3]], [x, top, m]], [k, 0, 0], look.edge);
  if (detail < 1) return;
  // Ridge with the dragon heads at its ends, and the ridges down the gables and hips.
  block(out, 'tile', K[0] - 0.06, m - 0.13, K[2] + 0.06, m + 0.13, top - 0.1, top + 0.3, look.ridge);
  if (detail < 2) return;
  for (const x of [K[0], K[2]]) {
    const s = x === K[0] ? 1 : -1;
    block(out, 'tile', Math.min(x - 0.1 * s, x + 0.32 * s), m - 0.16, Math.max(x - 0.1 * s, x + 0.32 * s), m + 0.16, top + 0.28, top + 0.85, look.ridge);
    strut(out, 'tile', [x, Y + 0.1, K[3]], [x, top + 0.1, m], 0.24, look.ridge);
  }
  for (const [ex, kx] of [[x0, K[0]], [x1, K[2]]]) {
    strut(out, 'tile', [kx, Y + 0.08, K[3]], [ex + (kx - ex) * 0.06, y + lift * 0.86 + 0.1, z1 - (z1 - K[3]) * 0.06], 0.24, look.ridge);
    if (detail > 2) block(out, 'tile', ex - 0.12 + (kx - ex) * 0.08, z1 - 0.42, ex + 0.12 + (kx - ex) * 0.08, z1 - 0.18, y + lift, y + lift + 0.5, look.ridge);
  }
  if (detail < 3) return;
  const n = Math.round((K[2] - K[0]) / 0.48);
  for (const i of range(n)) {
    const x = K[0] + ((i + 0.5) * (K[2] - K[0])) / n;
    rib(out, upper, [x, K[3]], [x, m + 0.05], look.rib);
  }
}

/** A railing: three bars and small posts; a thin board from the district level. */
function fence(out, a, b, detail, { h = 0.95, color = RAIL, gap = 1.1 } = {}) {
  if (detail < 1) return;
  const lift = (p, y) => [p[0], p[1] + y, p[2]];
  if (detail === 1) {
    for (const k of [-1, 1]) face(out, 'wood', [a, b, lift(b, h), lift(a, h)], [k * (b[2] - a[2]), 0, k * (a[0] - b[0])], color);
    return;
  }
  for (const y of detail > 2 ? [h, h * 0.62, 0.16] : [h, 0.4]) strut(out, 'wood', lift(a, y), lift(b, y), detail > 2 ? 0.13 : 0.2, color);
  if (detail < 3) return;
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]),
    n = Math.max(1, Math.round(l / gap));
  for (const i of range(n + 1)) {
    const p = a.map((v, k) => v + ((b[k] - v) * i) / n);
    strut(out, 'wood', p, lift(p, h + 0.06), 0.13, color);
  }
}

/** A round post drawn as a slim box. */
const post = (out, x, z, y, Y, detail, w = 0.12, color = WOOD) => block(out, 'wood', x - w, z - w, x + w, z + w, y, Y, color, { top: false });

/**
 * One storey of a hall: floor, the room set back behind a gallery, posts, railing and the beam under the eaves.
 * R = [x0, z0, x1, z1] is the line of the posts, `bays` their places along the front as fractions.
 */
function storey(out, R, y, Y, bays, detail, { back = 0.95, side = 0.9, closed = false, slab = 0.34 } = {}) {
  const [x0, z0, x1, z1] = R;
  if (detail < 1) {
    block(out, 'wood', x0, z0, x1, z1 - 0.2, y - slab, Y, WOOD, { bottom: true });
    return;
  }
  block(out, 'wood', x0 - 0.3, z0, x1 + 0.3, z1 + 0.3, y - slab, y, WOOD, { bottom: true });
  const [a, b, c] = closed ? [x0 + 0.12, x1 - 0.12, z1 - 0.12] : [x0 + side, x1 - side, z1 - back];
  block(out, 'wood', a, z0, b, c, y, Y, DARK, { top: false });
  const F = facade([0, c], [1, 0]);
  const at = bays.map((t) => x0 + (x1 - x0) * t);
  // Doors and lattice windows of the room.
  if (detail > 1)
    for (let i = 0; i + 1 < at.length; i++) {
      const [p, q] = [Math.max(at[i], a) + 0.16, Math.min(at[i + 1], b) - 0.16];
      if (q - p < 0.5) continue;
      const door = i === Math.floor((at.length - 1) / 2) && !closed;
      flat(out, 'wood', F, p, q, y + 0.05, Y - 0.5, 0.05, door ? DARK : PANEL);
      const n = Math.max(2, Math.round((q - p) / 0.62));
      if (detail > 2 && !door)
        for (const k of range(n)) {
          const u = p + ((k + 0.5) * (q - p)) / n;
          flat(out, 'wood', F, u - 0.21, u + 0.21, y + 0.95, Y - 0.62, 0.1, LATTICE);
          flat(out, 'wood', F, u - 0.21, u + 0.21, y + 0.18, y + 0.8, 0.1, WOOD);
        }
    }
  // The beam under the eaves, and brackets on it.
  const beam = [[x0, z1, x1, z1], [x0, z0, x0, z1], [x1, z0, x1, z1]];
  const d = detail > 1 ? 0.14 : 0.16;
  for (const [p, r, q, s] of beam) block(out, 'wood', p - d, r - d, q + d, s + d, Y - 0.42, Y, WOOD, { bottom: true, top: false });
  if (detail > 1) {
    for (const x of at) post(out, x, z1, y, Y - 0.4, detail);
    for (const x of [x0, x1]) post(out, x, (z0 + z1) / 2 + 0.3, y, Y - 0.4, detail);
  }
  if (detail > 2) {
    const n = Math.round((x1 - x0) / 0.72);
    for (const i of range(n + 1)) {
      const x = x0 + ((x1 - x0) * i) / n;
      block(out, 'wood', x - 0.13, z1 + 0.1, x + 0.13, z1 + 0.62, Y - 0.3, Y - 0.04, i % 2 ? LATTICE : WOOD, { bottom: true });
    }
    // The scalloped boards hanging between the posts.
    const V = facade([0, z1], [1, 0]);
    for (let i = 0; i + 1 < at.length; i++) {
      const [p, q] = [at[i] + 0.12, at[i + 1] - 0.12];
      face(out, 'wood', [V.P(p, Y - 0.85, 0.02), V.P(p + (q - p) * 0.22, Y - 0.55, 0.02), V.P(p, Y - 0.42, 0.02)], [0, 0, 1], PANEL);
      face(out, 'wood', [V.P(q, Y - 0.85, 0.02), V.P(q - (q - p) * 0.22, Y - 0.55, 0.02), V.P(q, Y - 0.42, 0.02)], [0, 0, 1], PANEL);
    }
  }
  if (closed) return;
  const f = z1 + 0.12;
  fence(out, [x0, y, f], [x1, y, f], detail);
  fence(out, [x0 - 0.12, y, z0], [x0 - 0.12, y, z1], detail);
  fence(out, [x1 + 0.12, y, z1], [x1 + 0.12, y, z0], detail);
}

/** A tower of three galleried storeys: floors[i] the floor levels, `eave` the last eaves. */
function pagoda(out, R, floors, eave, H, bays, detail) {
  const [x0, z0, x1, z1] = R;
  floors.forEach((y, i) => {
    const last = i === floors.length - 1;
    const s = i * 0.12,
      Q = [x0 + s, z0, x1 - s, z1 - s];
    const Y = last ? eave : floors[i + 1] - 0.95;
    storey(out, Q, y, Y, bays, detail);
    const o = 1.25,
      E = [Q[0] - o, z0 - 0.4, Q[2] + o, Q[3] + o];
    if (last) gabled(out, E, eave + 0.12, H, GOLD, detail);
    else slopes(out, E, [Q[0] - 0.05, z0, Q[2] + 0.05, Q[3] + 0.05], Y + 0.12, floors[i + 1] - 0.3, GOLD, detail, { only: [0, 1, 3] });
  });
}

/** A small pavilion of one storey. */
function kiosk(out, R, y, eave, H, look, detail, { o = 0.8, closed = true } = {}) {
  const [x0, z0, x1, z1] = R;
  storey(out, R, y, eave, [0, 0.27, 0.73, 1], detail, { closed, back: 0.7, side: 0.6, slab: 0.3 });
  if (closed) fence(out, [x0 - 0.1, y, z1 + 0.2], [x1 + 0.1, y, z1 + 0.2], detail, { h: 0.8 });
  gabled(out, [x0 - o, z0 - o, x1 + o, z1 + o], eave + 0.1, H, look, detail, { inset: 0.26, lift: 0.4 });
}

/** A sloping deck between two points of the walk. */
function deck(out, [x, y], [X, Y], z0, z1, t, color) {
  const P = (u, v, z, k = 0) => [u, v - k, z];
  face(out, 'wood', [P(x, y, z1), P(X, Y, z1), P(X, Y, z0), P(x, y, z0)], UP, PLANK);
  face(out, 'wood', [P(x, y, z1, t), P(X, Y, z1, t), P(X, Y, z0, t), P(x, y, z0, t)], DOWN, color);
  face(out, 'wood', [P(x, y, z1, t), P(X, Y, z1, t), P(X, Y, z1), P(x, y, z1)], [0, 0, 1], color);
  face(out, 'wood', [P(x, y, z0, t), P(X, Y, z0, t), P(X, Y, z0), P(x, y, z0)], [0, 0, -1], color);
}

/** A lean-to slope of tile from the eave [z, y] up to [Z, Y], its edge and underside. */
function slant(out, a, b, [z, y], [Z, Y], detail, look = GOLD) {
  const q = [[a, y, z], [b, y, z], [b, Y, Z], [a, Y, Z]];
  face(out, 'tile', q, [0, 1, 0.5], look.tile);
  face(out, 'tile', [[a, y - 0.2, z], [b, y - 0.2, z], [b, y, z], [a, y, z]], [0, 0, 1], look.edge);
  face(out, 'wood', [[a, y - 0.2, z], [b, y - 0.2, z], [b, Y - 0.2, Z], [a, Y - 0.2, Z]], DOWN, look.under);
  for (const [x, k] of [[a, -1], [b, 1]]) face(out, 'tile', [[x, y - 0.2, z], [x, y, z], [x, Y, Z], [x, Y - 0.2, Z]], [k, 0, 0], look.edge);
  if (detail < 3) return;
  const n = Math.round((b - a) / 0.48),
    list = [[q[0], q[1], q[2]], [q[0], q[2], q[3]]];
  for (const i of range(n)) rib(out, list, [a + ((i + 0.5) * (b - a)) / n, z], [a + ((i + 0.5) * (b - a)) / n, Z], look.rib);
}

/** The court on its base of stone, the hall between the two pavilions, the terrace below and the gate. */
function court(out, detail) {
  const L = -28.4,
    R = -6.6,
    Z = 4;
  // The battered wall, let into the rock, and the red parapet on it.
  const low = -13,
    lean = 1.5;
  face(out, 'masonry', [[L - 0.9, low, Z + lean], [R, low, Z + lean], [R, 0, Z], [L, 0, Z]], [0, 0.2, 1], STONE);
  face(out, 'masonry', [[L - 0.9, low, -6], [L - 0.9, low, Z + lean], [L, 0, Z], [L, 0, -6]], [-1, 0.1, 0], STONE);
  face(out, 'masonry', [[R, low, -6], [R, low, Z + lean], [R, 0, Z], [R, 0, -6]], [1, 0, 0], STONE);
  if (detail > 2) {
    const z = (v) => Z + (v / low) * lean + 0.05;
    for (const r of range(20)) {
      const y = -10.4 + r * 0.52;
      let x = L - 0.4 + chance(r, 1) * 0.9;
      for (let k = 0; x < R - 1.2; k++) {
        const w = 0.55 + chance(r, k) * 0.95;
        if (chance(k, r + 9) > 0.22 && y + 0.45 < -0.05) quad4(out, 'masonry', [x, y, z(y)], [x + w - 0.09, y, z(y)], [x + w - 0.09, y + 0.43, z(y + 0.43)], [x, y + 0.43, z(y + 0.43)], STONES[Math.floor(chance(r + 3, k + 5) * 5)]);
        x += w;
      }
    }
  }
  block(out, 'plaster', L, Z - 0.45, R, Z, -0.02, 1.05, RED, { topColor: COPING });
  face(out, 'plaster', [[L, 0.06, Z - 0.4], [R, 0.06, Z - 0.4], [R, 0.06, -5.4], [L, 0.06, -5.4]], UP, PAVE);
  // The wall to the south with the gate, on the stair from the lower terrace.
  block(out, 'plaster', L - 0.1, -5.5, L + 0.4, Z, 0, 2.3, RED);
  block(out, 'plaster', L - 0.1, -1.2, L + 0.4, 0.4, 2.3, 4.8, RED);
  // Pavilions on red blocks with round windows.
  for (const [a, b] of [[-27.7, -24], [-12.9, -9.2]]) {
    block(out, 'plaster', a - 0.25, -0.1, b + 0.25, Z + 0.02, 0.02, 2.4, RED);
    if (detail > 1) {
      const F = facade([(a + b) / 2, Z + 0.02], [1, 0]);
      hoop(out, 'plaster', F, 0, 1.2, 0.62, 0.62, 0.2, 0.08, detail > 2 ? 14 : 8, rgb('83392f'));
      pane(out, 'plaster', F, ring(0, 1.2, 0.46, 0.46, detail > 2 ? 14 : 8), 0.05, DARK);
    }
    kiosk(out, [a, 0.2, b, 3.9], 2.75, 5.45, 1.75, GOLD, detail);
    if (detail > 1) flat(out, 'wood', facade([(a + b) / 2, 3.78], [1, 0]), -0.75, 0.75, 3.55, 4.95, 0.15, DARK);
  }
  // The long hall: rooms below, a gallery above under a slope of gilded tile, the paved deck behind it.
  const [a, b] = [-23.7, -13.2];
  block(out, 'wood', a, -5.4, b, 0.5, 0, 5.4, DARK, { topSlot: 'plaster', topColor: PAVE });
  if (detail > 1) {
    const F = facade([0, 0.5], [1, 0]);
    for (const i of range(8)) {
      const u = a + ((i + 0.5) * (b - a)) / 8;
      flat(out, 'wood', F, u - 0.52, u + 0.52, 0.75, 1.9, 0.06, i === 3 ? DARK : LATTICE);
      flat(out, 'wood', F, u - 0.5, u + 0.5, 3.1, 4.5, 0.06, i % 3 === 1 ? DARK : PANEL);
    }
  }
  slant(out, a, b, [1.95, 2.25], [0.5, 2.6], detail);
  if (detail > 0) {
    block(out, 'wood', a, 0.5, b, 1.5, 2.6, 2.85, WOOD, { bottom: true });
    fence(out, [a, 2.85, 1.45], [b, 2.85, 1.45], detail);
    if (detail > 1) for (const i of range(5)) post(out, a + ((b - a) * i) / 4, 1.35, 2.85, 4.7, detail);
    block(out, 'wood', a, 1.2, b, 1.5, 4.6, 4.95, WOOD, { bottom: true, top: false });
  }
  slant(out, a - 0.2, b + 0.2, [2.25, 4.95], [-1.2, 6.05], detail);
  face(out, 'plaster', [[a - 0.2, 5.4, -1.2], [b + 0.2, 5.4, -1.2], [b + 0.2, 6.05, -1.2], [a - 0.2, 6.05, -1.2]], [0, 0, -1], RED);
  // The red wall under the terrace before the south tower.
  block(out, 'plaster', -9, 0.6, R, Z - 0.1, 0.02, 2.75, RED, { topColor: PAVE });
  slant(out, -8.95, R + 0.15, [Z + 0.55, 2.25], [Z - 0.12, 2.75], detail);
  if (detail > 1) for (const u of [-8.4, -7.35]) flat(out, 'wood', facade([0, Z - 0.1], [1, 0]), u - 0.42, u + 0.42, 1.15, 2.1, 0.06, LATTICE);
  if (detail > 0) fence(out, [-9, 2.75, Z - 0.25], [R, 2.75, Z - 0.25], detail);
  block(out, 'plaster', -8.9, -1.6, -6.5, 0.6, 0, 3.5, rgb('c2a062'), { topColor: PAVE });
  // Halls on the deck, against the cliff.
  kiosk(out, [-24.4, -4.6, -21.6, -2.2], 5.75, 7.2, 1.3, GREY, detail, { o: 0.7 });
  kiosk(out, [-15.2, -4.8, -11.7, -1.6], 5.6, 7.7, 1.5, GREY, detail);
  kiosk(out, [-11, -4.8, -8.2, -2], 7.1, 9.2, 1.3, GREY, detail);
  if (detail > 0) for (const x of [-11, -8.2]) post(out, x, -2.1, 3.4, 6.9, detail, 0.13);
  // A shrine on posts south of the wall.
  kiosk(out, [-30.6, -4.8, -27.6, -2], 6.1, 8.1, 1.2, GREY, detail);
  if (detail > 0) for (const x of [-30.5, -29.1, -27.7]) post(out, x, -2.1, -0.5, 5.9, detail, 0.13);
  // The lower terrace, its stair up to the gate.
  const T = -38;
  block(out, 'masonry', T, -4.8, L - 0.2, 2.6, -13, -2.1, STONE, { topSlot: 'plaster', topColor: PAVE });
  block(out, 'plaster', T, 2.2, L - 0.6, 2.62, -2.1, -1.15, RED, { topColor: COPING });
  if (detail > 2)
    for (const k of range(13)) {
      let x = T + 0.1 + chance(k, 31) * 0.8;
      for (let i = 0; x < L - 1.6; i++) {
        const w = 0.6 + chance(k + 50, i) * 0.9;
        if (chance(i, k + 60) > 0.25) flat(out, 'masonry', facade([0, 2.6], [1, 0]), x, x + w - 0.09, -9.3 + k * 0.54, -8.86 + k * 0.54, 0.05, STONES[Math.floor(chance(k + 3, i + 5) * 5)]);
        x += w;
      }
    }
  if (detail > 1) {
    // The gate faces along the cliff.
    const F = facade([L - 0.1, -3.2], [0, 1]),
      G = F.normal[0] < 0 ? F : facade([L - 0.1, -3.2], [0, -1]);
    stairs(out, 'plaster', G, -1.1, 1.1, -2.1, 0.05, 0.3, 4.2, detail > 2 ? 12 : 5, COPING);
    stud(out, 'plaster', G, -1, 1, 0, 2.9, 0, 0.35, GATE);
    pane(out, 'plaster', G, [[-0.55, 0.05], [0.55, 0.05], [0.55, 1.5], [0.3, 1.95], [-0.3, 1.95], [-0.55, 1.5]], 0.4, DARK);
    slopes(out, [L - 0.95, -4.5, L + 0.3, -1.9], [L - 0.35, -4.3, L - 0.25, -2.1], 2.9, 3.4, GREY, 1, { lift: 0.2 });
  }
}

/** The posts under a floor: down to the rock and a little into it. */
function legs(out, list, z, y, detail) {
  if (detail < 1) return;
  for (const x of list) post(out, x, z, along(LEDGE, x) - 1.4, y, detail, detail > 1 ? 0.11 : 0.16);
}

function build(out, detail) {
  rock(out, detail);
  court(out, detail);
  const five = [0, 0.125, 0.375, 0.625, 0.875, 1];
  // South tower.
  pagoda(out, [-6.4, -4.8, 1.6, -0.45], [3.5, 7.1, 10.35], 12.7, 1.95, five, detail);
  legs(out, detail > 1 ? [-6.2, -5.4, -3.4, -1.4, 0.6, 1.5] : [-6, -3.4, -1, 1.4], -0.3, 3.2, detail);
  // The plank walk, level, then climbing.
  const walk = [[1.9, 10.35], [5, 10.35], [9.2, 12.35], [13.4, 13]];
  walk.slice(1).forEach((p, i) => {
    deck(out, walk[i], p, -2.6, -0.5, 0.36, WOOD);
    for (const z of [-0.5, ...(detail > 2 ? [-2.5] : [])]) fence(out, [walk[i][0], walk[i][1], z], [p[0], p[1], z], detail);
  });
  if (detail > 0) for (const x of [3.4, 5, 7.1, 9.2, 11.3]) post(out, x, -0.65, along(LEDGE, x) - 1.4, along(walk, x) - 0.3, detail, detail > 1 ? 0.11 : 0.16);
  // Two shrines over the walk.
  storey(out, [4.2, -4.9, 8.4, -2.9], 10.35, 12.9, [0, 0.3, 0.7, 1], detail, { closed: true });
  slopes(out, [3.5, -5.2, 9.1, -2], [4.2, -4.9, 8.4, -3.2], 13, 13.5, GREY, detail, { lift: 0.25, only: [0, 1, 3] });
  kiosk(out, [6, -4.9, 8.6, -2.8], 13.75, 15.5, 1, GREY, detail, { o: 0.6 });
  // North tower.
  pagoda(out, [14, -4.8, 22.6, -0.45], [9.5, 12.6, 15.1], 17.2, 1.75, five, detail);
  legs(out, detail > 1 ? [14.2, 15.1, 16.3, 18.6, 20.9, 22.5] : [14.3, 16.3, 20], -0.3, 9.2, detail);
  // Its platforms, one over the other, and the steep stair between them.
  for (const [a, b, y, z] of [[22.9, 27.7, 9.6, -0.1], [23.9, 26.4, 14, -1.4]]) {
    block(out, 'wood', a, -4.8, b, z, y - 0.34, y, WOOD, { bottom: true, topColor: PLANK });
    fence(out, [a, y, z], [b, y, z], detail);
    fence(out, [b, y, z], [b, y, -4.4], detail);
  }
  if (detail > 0) {
    for (const x of [25.4, 27.4]) post(out, x, -0.25, along(LEDGE, x) - 1.4, 9.3, detail, detail > 1 ? 0.11 : 0.16);
    for (const x of [24.1, 26.2]) post(out, x, -1.5, 9.6, 13.7, detail);
  }
  if (detail > 1) {
    deck(out, [22.9, 9.7], [25.2, 13.9], -2.6, -1.7, 0.2, WOOD);
    fence(out, [22.9, 9.7, -1.7], [25.2, 13.9, -1.7], detail);
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['rock', 'masonry', 'plaster', 'wood', 'tile'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
