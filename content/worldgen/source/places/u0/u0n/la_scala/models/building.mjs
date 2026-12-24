/**
 * La Scala, the opera house of Milan: Giuseppe Piermarini, 1776-1778. The front on Piazza della Scala with its
 * carriage porch, paired orders, attic and pediment; the long side on Via Verdi; the theatre museum in the
 * Casino Ricordi to the left; and Mario Botta's additions behind: the white fly tower and the elliptical
 * dressing-room drum (2002-2004) and the stepped tower on Via Verdi (2019-2023).
 *
 * Frame (footprint.json): x = 0 is the front's axis, +Z runs out to the piazza, +X to Via Verdi. Plan from the
 * mapped outlines; heights from Piermarini's own elevation (1779) scaled to the mapped width; the modern parts
 * placed and scaled by resection from photographs on the piazza and in Via Verdi. y = 0 is the pavement.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  white: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const CREAM = rgb('ddd5c1'),
  PALE = rgb('cdc2aa'),
  WARM = rgb('ab9c80'),
  SHADE = rgb('8d8269'),
  DARK = rgb('6f6553'),
  BROWN = rgb('b59b76'),
  COURSE = rgb('8b7454'),
  PLASTER = rgb('ece7dc'),
  OLD = rgb('d9c694');
const TILE = rgb('84503c'),
  RIDGE = rgb('9a6149'),
  WHITE = rgb('e6e4df'),
  JOINT = rgb('c4c3bf'),
  SLIT = rgb('6b6d70'),
  FLAT = rgb('a5a29b');
const GLASS = rgb('41474c'),
  VOID = rgb('2a2824'),
  LEAD = rgb('4a4b4c'),
  SHUTTER = rgb('5d6158'),
  POSTER = rgb('d8cfae');

// Storeys of the front.
const FOOT = -1.8,
  BASE = 6.3,
  RAIL = 7.3,
  CAPS = 13.9,
  CORNICE = 15.5,
  ATTIC = 19,
  PARAPET = 20,
  APEX = 22.6;
const EAVES = 16; // the museum wing
const TOWER = 38;

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const block = (out, slot, x0, z0, x1, z1, y, Y, color) =>
  abox(out, slot, [Math.min(x0, x1), y, Math.min(z0, z1)], [Math.max(x0, x1), Y, Math.max(z0, z1)], color, { bottom: false });
/** A box growing out of a wall: front, ends, top and underside, but no back against the wall. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = true, top = true } = {}) {
  const Q = F.P;
  quad4(out, slot, Q(a, y, d1), Q(b, y, d1), Q(b, Y, d1), Q(a, Y, d1), color);
  quad4(out, slot, Q(a, y, d0), Q(a, y, d1), Q(a, Y, d1), Q(a, Y, d0), color);
  quad4(out, slot, Q(b, y, d1), Q(b, y, d0), Q(b, Y, d0), Q(b, Y, d1), color);
  if (top) quad4(out, slot, Q(a, Y, d1), Q(b, Y, d1), Q(b, Y, d0), Q(a, Y, d0), color);
  if (bottom) quad4(out, slot, Q(a, y, d0), Q(b, y, d0), Q(b, y, d1), Q(a, y, d1), color);
}
const rect = (x0, z0, x1, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];
const lid = (out, slot, ring, y, color) => fan(out, slot, ring.map(([x, z]) => [x, y, z]), color);
/** The wall between two points of a plan, seen from outside (the plan runs counterclockwise from above). */
function along(a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { L, ...facade(a, [(b[0] - a[0]) / L, (b[1] - a[1]) / L]) };
}
/** The wall facing east (e = 1) or west (e = -1) at x = e * X; `at(z)` is its u. */
const sideOf = (e, X) => ({ ...facade([e * X, 0], [0, -e]), at: (z) => -e * z });

/** Moves a path outward by `d` metres, mitring its corners. */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}

/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const a = rings[k][i],
        b = rings[k][j],
        c = rings[k + 1][j],
        e = rings[k + 1][i];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}

function arch(u, half, low, spring, steps) {
  return [[u - half, low], ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** A wall panel with an arched hole through it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  flat(out, slot, F, u0, left, y0, y1, d, color);
  flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}
/** A wall of revolution with alternating radii: fluting, or the leaves of a capital. */
function starred(out, slot, [cx, cz], layers, sides, color) {
  const at = ([y, r, dip = 0, turn = 0], i) => {
    const a = (i / sides) * 2 * Math.PI,
      q = r - ((i + turn) % 2 ? dip : 0);
    return [cx + q * Math.cos(a), y, cz + q * Math.sin(a)];
  };
  for (let j = 0; j + 1 < layers.length; j++)
    for (let i = 0; i < sides; i++)
      quad4(out, slot, at(layers[j], i), at(layers[j + 1], i), at(layers[j + 1], i + 1), at(layers[j], i + 1), layers[j + 1][4] ?? color);
}

/** A Corinthian column from y to Y, shaft radius r. */
function column(out, [x, z], y, Y, r, detail, { fluted = false, color = PALE, leaf = WARM} = {}) {
  const h = r * 2.3;
  const cap = 'trim',
    tint = leaf;
  if (detail < 2) return lathe(out, 'trim', [x, z], [[y, r * 1.05, r * 1.05], [Y - h, r * 0.9, r * 0.9], [Y, r * 1.35, r * 1.35]], 4, color, { capTop: false, rotation: Math.PI / 4 });
  if (detail === 2) {
    const n = fluted ? 6 : 4;
    lathe(out, 'trim', [x, z], [...(fluted ? [[y, r * 1.35, r * 1.35]] : []), [y + (fluted ? r * 0.6 : 0), r * 1.02, r * 1.02], [Y - h, r * 0.86, r * 0.86]], n, color, { capTop: false });
    lathe(out, cap, [x, z], [[Y - h, r * 0.9, r * 0.9], [Y, r * 1.4, r * 1.4]], n, tint, { capTop: false });
    return;
  }
  const q = r * 1.38;
  block(out, 'trim', x - q, z - q, x + q, z + q, y - 0.02, y + r * 0.35, color);
  if (fluted) {
    lathe(out, 'trim', [x, z], [[y + r * 0.35, r * 1.34, r * 1.34], [y + r, r * 1.04, r * 1.04]], 8, color, { capTop: false });
    // The lower drum is carved; the shaft above it is fluted.
    lathe(out, 'trim', [x, z], [[y + r, r * 1.04, r * 1.04], [y + (Y - y) * 0.25, r * 1.03, r * 1.03]], 8, WARM, { capTop: false });
    starred(out, 'trim', [x, z], [[y + (Y - y) * 0.25, r, r * 0.09], [Y - h, r * 0.86, r * 0.08]], 14, color);
  } else lathe(out, 'trim', [x, z], [[y + r * 0.35, r * 1.34, r * 1.34], [y + r, r * 1.02, r * 1.02], [Y - h, r * 0.85, r * 0.85]], 6, color, { capTop: false });
  starred(out, cap, [x, z], [[Y - h, r * 0.9, 0], [Y - h * 0.62, r * 1.18, r * 0.24, 0], [Y - h * 0.55, r * 0.95, r * 0.05], [Y - h * 0.16, r * 1.36, r * 0.3, 1]], fluted ? 10 : 6, tint);
  abox(out, cap, [x - r * 1.28, Y - h * 0.16, z - r * 1.28], [x + r * 1.28, Y, z + r * 1.28], color);
}

/** A stone balustrade between two points; `rail` is its height. */
function balustrade(out, F, a, b, y, Y, d, detail, { color = PALE, step = 0.7, thick = 0.4 } = {}) {
  if (detail < 2) return fbox(out, 'trim', F, a, b, y, Y, d - thick, d, color);
  fbox(out, 'trim', F, a, b, y - 0.02, y + 0.2, d - thick, d, color);
  fbox(out, 'trim', F, a, b, Y - 0.2, Y, d - thick - 0.03, d + 0.03, color, { bottom: true });
  const n = Math.max(2, Math.round((b - a) / (detail === 3 ? step : step * 4)));
  const w = (detail === 3 ? 0.2 : 0.3) * ((b - a) / n);
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    flat(out, 'trim', F, u - w, u + w, y + 0.18, Y - 0.18, d - thick * 0.3, color);
    quad4(out, 'trim', F.P(u + w, y + 0.18, d - thick * 0.7), F.P(u - w, y + 0.18, d - thick * 0.7), F.P(u - w, Y - 0.18, d - thick * 0.7), F.P(u + w, Y - 0.18, d - thick * 0.7), color);
  }
}


/** A roof plane from its four corners, turned to face up. */
function slope(out, slot, a, b, c, d, color) {
  const n = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  const p = n > 0 ? [a, b, c, d] : [d, c, b, a];
  if (n > 0) {
    tri(out, slot, p[0], p[1], p[2], color);
    if (d) tri(out, slot, p[0], p[2], p[3], color);
  } else if (d) {
    tri(out, slot, d, c, b, color);
    tri(out, slot, d, b, a, color);
  } else tri(out, slot, c, b, a, color);
}
/** A hipped roof over a rectangle; the ridge runs along the longer side, `hip` metres in from both ends. */
function hipped(out, x0, z0, x1, z1, eave, ridge, detail, { hip = null, color = TILE } = {}) {
  const alongX = x1 - x0 > z1 - z0;
  const cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2,
    h = hip ?? Math.min(x1 - x0, z1 - z0) / 2;
  const r0 = alongX ? [x0 + h, ridge, cz] : [cx, ridge, z0 + h],
    r1 = alongX ? [x1 - h, ridge, cz] : [cx, ridge, z1 - h];
  const A = [x0, eave, z1],
    B = [x1, eave, z1],
    C = [x1, eave, z0],
    D = [x0, eave, z0];
  if (alongX) {
    slope(out, 'tile', A, B, r1, r0, color);
    slope(out, 'tile', C, D, r0, r1, color);
    slope(out, 'tile', B, C, r1, null, color);
    slope(out, 'tile', D, A, r0, null, color);
  } else {
    slope(out, 'tile', B, C, r0, r1, color);
    slope(out, 'tile', D, A, r1, r0, color);
    slope(out, 'tile', A, B, r1, null, color);
    slope(out, 'tile', C, D, r0, null, color);
  }
  if (detail === 3) {
    const w = 0.22;
    if (alongX) block(out, 'tile', r0[0], cz - w, r1[0], cz + w, ridge - 0.1, ridge + 0.14, RIDGE);
    else block(out, 'tile', cx - w, r0[2], cx + w, r1[2], ridge - 0.1, ridge + 0.14, RIDGE);
  }
}

// ------------------------------------------------------------------------------------ the theatre
const SIDE = 19.2,
  BACK = -53.5;
/** The plan above the ground floor, from the front's left corner (three planes) round the back. */
const UPPER = [
  [-SIDE, 41.3],
  [-13.2, 41.3],
  [-13.2, 43.9],
  [-8.2, 43.9],
  [-8.2, 44.3],
  [8.2, 44.3],
  [8.2, 43.9],
  [13.2, 43.9],
  [13.2, 41.3],
  [SIDE, 41.3],
  [SIDE, BACK],
  [-SIDE, BACK],
];
const UPPERPLAIN = [
  [-SIDE, 41.3],
  [-13.2, 41.3],
  [-13.2, 44.2],
  [13.2, 44.2],
  [13.2, 41.3],
  [SIDE, 41.3],
  [SIDE, BACK],
  [-SIDE, BACK],
];
const FRONT = 44.7,
  HALF = 19.45;
/** The ground floor's plan, from the front's right corner round the back to its left corner. */
const LOWER = [
  [HALF, FRONT],
  [HALF, 41],
  [SIDE, 41],
  [SIDE, BACK],
  [-SIDE, BACK],
  [-SIDE, 41],
  [-HALF, 41],
  [-HALF, FRONT],
];
const F0 = facade([0, FRONT], [1, 0]),
  F1 = facade([0, 41.3], [1, 0]),
  F2 = facade([0, 43.9], [1, 0]),
  F3 = facade([0, 44.3], [1, 0]);
const PORCH = { x0: -7.7, x1: 7.9, z: 50.4, t: 0.9, ceiling: 5.5 };
const NICHES = [-15.7, -10.1, 10.1, 15.7];

const TOPS = [
  [0, CAPS],
  [0.12, CAPS + 0.03],
  [0.16, 14.35],
  [0.06, 14.4],
  [0.06, 14.85],
  [0.35, 15, SHADE],
  [0.9, 15.2, DARK],
  [1, CORNICE],
  [0.1, 15.62],
  [0.1, 16.1],
  [0, 16.15],
  [0, 18.45],
  [0.14, 18.55],
  [0.42, 18.8, SHADE],
  [0.5, ATTIC],
  [-0.4, ATTIC + 0.05],
];
const TOPS2 = [
  [0, CAPS],
  [0.12, 14.8],
  [0.95, 15.15, DARK],
  [1, CORNICE],
  [0.08, 15.62],
  [0, 18.5],
  [0.45, 18.8, SHADE],
  [0.45, ATTIC],
  [-0.4, ATTIC + 0.05],
];

function theatre(out, detail) {
  if (detail === 0) return;
  const upper = detail < 2 ? UPPERPLAIN : UPPER;
  sweep(out, 'stone', upper, pick(detail, [], [[0, BASE - 0.1], [0, 14.9], [0.95, 15.2, DARK], [0, CORNICE + 0.1], [0, ATTIC], [-0.4, ATTIC]], [[0, BASE - 0.1], ...TOPS2], [[0, BASE - 0.1], ...TOPS]), CREAM);
  if (!out.addCap('tile', 'palette:#ffffff', offset(upper, -0.3), [], () => ATTIC + 0.02, [0, 1, 0], (p) => p, FLAT)) throw new Error('deck');
  // The rusticated ground floor and its cornice, which carries the balcony.
  const foot = detail === 1 ? [[0, FOOT], [0, BASE]] : [[0.2, FOOT], [0.2, 0.9], [0, 1], [0, 5.65]];
  const rail = [[0, 5.65], [0.12, 5.7], [0.35, 6, SHADE], [0.42, BASE], [-0.5, BASE + 0.02]];
  sweep(out, 'stone', LOWER, foot, CREAM, { closed: false });
  const ring = [LOWER[7], LOWER[0], ...LOWER.slice(1, 7)];
  if (detail > 1) sweep(out, 'trim', ring, rail, PALE);
  out.addCap('stone', 'palette:#ffffff', offset(ring, detail === 1 ? 0 : -0.3), [], () => BASE, [0, 1, 0], (p) => p, PALE);
  out.addCap('stone', 'palette:#ffffff', offset(ring, detail === 1 ? 0 : 0.2), [], () => FOOT, [0, -1, 0], (p) => p, SHADE);
  // The brown stone returns at both corners.
  for (const e of [-1, 1]) {
    const F = sideOf(e, HALF + (detail === 1 ? 0.12 : 0.03));
    flat(out, 'stone', F, Math.min(F.at(41), F.at(FRONT)), Math.max(F.at(41), F.at(FRONT)), 1, 5.65, 0, BROWN);
  }
  ground(out, detail);
  porch(out, detail);
  order(out, detail);
  attic(out, detail);
  verdi(out, detail);
}

/** Course joints of the rustication across a stretch of wall. */
function courses(out, F, a, b, y, Y, d, step = 0.62) {
  for (let q = y; q < Y - 0.1; q += step) flat(out, 'stone', F, a, b, q, q + 0.07, d, COURSE);
}

/** The ground floor's front: four arched niches with doors, two on either side of the porch. */
function ground(out, detail) {
  const spans = [[-HALF, -12.9], [-12.9, PORCH.x0], [PORCH.x1, 12.9], [12.9, HALF]];
  const F = F0;
  if (detail === 1) {
    flat(out, 'stone', F, -HALF, HALF, FOOT, BASE, 0, BROWN);
    for (const u of NICHES) {
      pane(out, 'white', F, arch(u, 1.3, 0.3, 3.7, 3), 0.12, PLASTER);
      flat(out, 'door', F, u - 0.7, u + 0.7, 0.3, 3, 0.24, LEAD);
    }
    return;
  }
  flat(out, 'stone', F, PORCH.x0, PORCH.x1, FOOT, 5.7, 0, BROWN);
  NICHES.forEach((u, i) => {
    const hole = arch(u, 1.35, 0.3, 3.75, detail === 3 ? 9 : 5);
    pierced(out, 'stone', F, spans[i], [FOOT, 5.65], hole, 0, BROWN);
    reveal(out, 'stone', F, hole, hole, -0.45, 0, SHADE);
    quad4(out, 'trim', F.P(u - 1.35, 0.3, 0), F.P(u + 1.35, 0.3, 0), F.P(u + 1.35, 0.3, -0.45), F.P(u - 1.35, 0.3, -0.45), PALE);
    pane(out, 'white', F, hole, -0.45, PLASTER);
    flat(out, 'door', F, u - 0.72, u + 0.72, 0.3, 2.9, -0.36, LEAD);
    flat(out, 'glass', F, u - 0.72, u + 0.72, 3.1, 3.5, -0.36, VOID);
    pane(out, 'glass', F, arch(u, 0.68, 3.9, 4.15, detail === 3 ? 6 : 3), -0.36, GLASS);
    if (detail < 3) return;
    for (const e of [-1, 1]) stud(out, 'trim', F, u + (e > 0 ? 0.72 : -0.95), u + (e > 0 ? 0.95 : -0.72), 0.3, 3.6, -0.45, -0.28, PALE, { bottom: false });
    flat(out, 'door', F, u - 0.04, u + 0.04, 0.3, 2.9, -0.3, VOID);
    for (const k of [-0.36, 0.36]) flat(out, 'door', F, u + k - 0.25, u + k + 0.25, 1.5, 2.6, -0.31, SHUTTER);
    flat(out, 'trim', F, u - 0.04, u + 0.04, 3.9, 4.8, -0.3, PALE);
    // Fan-shaped joints and the keystone over the niche.
    stud(out, 'trim', F, u - 0.24, u + 0.24, 5.05, 5.68, 0, 0.16, BROWN);
    const [a, b] = spans[i];
    for (let q = 1.55; q < 3.7; q += 0.62) {
      flat(out, 'stone', F, a, u - 1.42, q, q + 0.07, 0.05, COURSE);
      flat(out, 'stone', F, u + 1.42, b, q, q + 0.07, 0.05, COURSE);
    }
    for (const q of [4.03, 4.65, 5.27]) {
      const w = q < 5.1 ? Math.sqrt(Math.max(0, 1.4 ** 2 - (q - 3.75) ** 2)) + 0.3 : 0.4;
      flat(out, 'stone', F, a, u - w, q, q + 0.07, 0.05, COURSE);
      flat(out, 'stone', F, u + w, b, q, q + 0.07, 0.05, COURSE);
    }
  });
  if (detail < 3) return;
  // The playbills.
  for (const [u, w, y, Y] of [[-12.9, 1.05, 1.1, 3.8], [12.9, 1.05, 1.1, 3.8], [-18.3, 0.85, 1.4, 2.9], [18.3, 0.85, 1.4, 2.9]]) {
    stud(out, 'door', F, u - w / 2 - 0.09, u + w / 2 + 0.09, y - 0.09, Y + 0.09, 0, 0.12, LEAD);
    flat(out, 'white', F, u - w / 2, u + w / 2, y, Y, 0.17, POSTER);
  }
}

/** The carriage porch: three open arches in front, one at each end, a terrace above. */
function porch(out, detail) {
  const { x0, x1, z, t, ceiling } = PORCH;
  const F = facade([0, z], [1, 0]),
    L = facade([x0, 0], [0, 1]), // u = z
    R = facade([x1, 0], [0, -1]); // u = -z
  const fronts = [-4.65, -0.05, 4.6];
  if (detail === 1) {
    block(out, 'stone', x0, FRONT, x1, z, FOOT, BASE, BROWN);
    for (const u of fronts) pane(out, 'glass', F, arch(u, 1.25, 0.1, 3.85, 3), 0.12, VOID);
    pane(out, 'glass', L, arch(47.5, 1.5, 0.1, 3.6, 3), 0.12, VOID);
    pane(out, 'glass', R, arch(-47.5, 1.5, 0.1, 3.6, 3), 0.12, VOID);
    return;
  }
  const n = detail === 3 ? 10 : 5;
  const edges = [x0, -2.35, 2.28, x1];
  const inner = facade([0, z - t], [-1, 0]); // u = -x
  fronts.forEach((u, i) => {
    const h = arch(u, 1.25, 0.05, 3.85, n);
    pierced(out, 'stone', F, [edges[i], edges[i + 1]], [0.05, ceiling + 0.2], h, 0, BROWN);
    reveal(out, 'stone', F, h, h, -t, 0, SHADE);
    const a = Math.max(edges[i], x0 + t),
      b = Math.min(edges[i + 1], x1 - t);
    pierced(out, 'stone', inner, [-b, -a], [0.05, ceiling], h.map(([p, q]) => [-p, q]).reverse(), 0, SHADE);
    if (detail === 3) {
      stud(out, 'trim', F, u - 0.22, u + 0.22, 5, 5.7, 0, 0.18, BROWN);
      for (let q = 1.55; q < 5.6; q += 0.62) {
        const w = q < 3.9 ? 1.33 : q < 5.1 ? Math.sqrt(Math.max(0, 1.3 ** 2 - (q - 3.85) ** 2)) + 0.3 : 0.4;
        flat(out, 'stone', F, edges[i], u - w, q, q + 0.07, 0.05, COURSE);
        flat(out, 'stone', F, u + w, edges[i + 1], q, q + 0.07, 0.05, COURSE);
      }
    }
  });
  for (const [W, s, back] of [[L, 1, facade([x0 + t, 0], [0, -1])], [R, -1, facade([x1 - t, 0], [0, 1])]]) {
    const u = s * 47.5,
      h = arch(u, 1.5, 0.05, 3.55, n);
    const a = Math.min(s * FRONT, s * z),
      b = Math.max(s * FRONT, s * z);
    pierced(out, 'stone', W, [a, b], [0.05, ceiling + 0.2], h, 0, BROWN);
    reveal(out, 'stone', W, h, h, -t, 0, SHADE);
    const c = Math.min(-s * FRONT, -s * (z - t)),
      d = Math.max(-s * FRONT, -s * (z - t));
    pierced(out, 'stone', back, [c, d], [0.05, ceiling], h.map(([p, q]) => [-p, q]).reverse(), 0, SHADE);
    if (detail === 3) {
      stud(out, 'trim', W, u - 0.22, u + 0.22, 5, 5.7, 0, 0.18, BROWN);
      for (let q = 1.55; q < 5.6; q += 0.62) {
        const w = q < 3.6 ? 1.58 : q < 5.1 ? Math.sqrt(Math.max(0, 1.55 ** 2 - (q - 3.55) ** 2)) + 0.3 : 0.4;
        flat(out, 'stone', W, a, u - w, q, q + 0.07, 0.05, COURSE);
        flat(out, 'stone', W, u + w, b, q, q + 0.07, 0.05, COURSE);
      }
    }
  }
  // Piers and floor stand on one plinth; the ceiling closes the wall tops.
  abox(out, 'trim', [x0 - 0.12, FOOT, FRONT], [x1 + 0.12, 0.05, z + 0.12], PALE, { bottom: true });
  quad4(out, 'white', [x0 + t, ceiling, FRONT], [x1 - t, ceiling, FRONT], [x1 - t, ceiling, z - t], [x0 + t, ceiling, z - t], CREAM);
  // Three doors under the ceiling.
  for (const u of fronts) {
    flat(out, 'door', F0, u - 1.05, u + 1.05, 0.05, 3.4, 0.08, LEAD);
    if (detail === 3) {
      flat(out, 'glass', F0, u - 0.9, u + 0.9, 3.6, 4.7, 0.08, GLASS);
      stud(out, 'trim', F0, u - 1.25, u + 1.25, 3.4, 3.58, 0, 0.2, PALE);
    }
  }
  // Cornice and terrace.
  const edge = [[x0, FRONT], [x0, z], [x1, z], [x1, FRONT]];
  sweep(out, 'trim', edge, [[0, 5.65], [0.12, 5.7], [0.35, 6, SHADE], [0.42, BASE], [-0.5, BASE + 0.02]], PALE, { closed: false });
  lid(out, 'trim', rect(x0 + 0.3, FRONT - 0.3, x1 - 0.3, z - 0.3), BASE, PALE);
}

/** A tall window of the first floor under a gabled hood on scroll brackets. */
function hooded(out, F, u, detail, { w = 1.55, y = 7.3, Y = 10.7, d = 0 } = {}) {
  const h = w / 2;
  flat(out, 'glass', F, u - h, u + h, y - 0.7, Y, d + (detail === 1 ? 0.12 : 0.06), GLASS);
  if (detail === 1) return;
  const H = h + 0.62,
    T = Y + 1;
  if (detail === 2) {
    flat(out, 'trim', F, u - h - 0.4, u - h, y - 0.7, T, d + 0.14, WARM);
    flat(out, 'trim', F, u + h, u + h + 0.4, y - 0.7, T, d + 0.14, WARM);
    flat(out, 'trim', F, u - h, u + h, Y, T, d + 0.14, WARM);
  } else {
    for (const e of [-1, 1]) {
      const a = u + e * h,
        b = u + e * (h + 0.34),
        c = u + e * (h + 0.56);
      stud(out, 'trim', F, Math.min(a, b), Math.max(a, b), y - 0.7, Y, 0, d + 0.16, WARM, { bottom: false, top: false });
      // Scroll bracket beside the architrave.
      stud(out, 'trim', F, Math.min(b, c), Math.max(b, c), Y - 1.3, Y - 0.2, 0, d + 0.2, WARM);
      stud(out, 'trim', F, Math.min(b, c) - 0.04, Math.max(b, c) + 0.04, Y - 0.2, T, 0, d + 0.42, WARM);
    }
    stud(out, 'trim', F, u - h - 0.34, u + h + 0.34, Y, Y + 0.32, 0, d + 0.2, WARM);
    flat(out, 'trim', F, u - h - 0.34, u + h + 0.34, Y + 0.32, T, d + 0.1, PALE);
    for (const k of [-1, 1]) flat(out, 'door', F, u + k * (h - 0.16) - 0.16, u + k * (h - 0.16) + 0.16, y - 0.7, Y, d + 0.1, SHUTTER);
    flat(out, 'trim', F, u - 0.04, u + 0.04, y - 0.7, Y, d + 0.11, CREAM);
    flat(out, 'trim', F, u - h + 0.3, u + h - 0.3, 9.4, 9.5, d + 0.11, CREAM);
  }
  // The hood.
  const q = d + 0.72;
  stud(out, 'trim', F, u - H, u + H, T, T + 0.2, 0, q, WARM);
  const a = F.P(u - H, T + 0.2, q),
    b = F.P(u + H, T + 0.2, q),
    c = F.P(u, T + 0.95, q);
  tri(out, 'trim', a, b, c, detail === 3 ? SHADE : WARM);
  quad4(out, 'trim', a, c, F.P(u, T + 0.95, 0), F.P(u - H, T + 0.2, 0), WARM);
  quad4(out, 'trim', c, b, F.P(u + H, T + 0.2, 0), F.P(u, T + 0.95, 0), WARM);
  if (detail === 3)
    for (const e of [-1, 1]) {
      const p = [u + e * (H + 0.02), T + 0.2],
        r = [u, T + 0.98],
        s = [u, T + 0.74],
        t = [u + e * (H - 0.42), T + 0.2];
      const g = e < 0 ? [p, t, s, r] : [t, p, r, s];
      quad4(out, 'trim', ...g.map(([m, n]) => F.P(m, n, q + 0.06)), WARM);
    }
}

/** A flat pilaster with base and capital between the balcony and the entablature. */
function pilaster(out, F, u, w, detail, d = 0.28, foot = BASE) {
  const a = u - w / 2,
    b = u + w / 2;
  if (detail === 2) {
    stud(out, 'trim', F, a, b, foot, CAPS - 1.2, 0, d, PALE, { bottom: false, top: false });
    return stud(out, 'trim', F, a - 0.08, b + 0.08, CAPS - 1.2, CAPS, 0, d + 0.12, WARM);
  }
  stud(out, 'trim', F, a - 0.07, b + 0.07, foot, foot + 1.3, 0, d + 0.09, PALE, { bottom: false });
  stud(out, 'trim', F, a, b, foot + 1.3, CAPS - 1.2, 0, d, PALE, { bottom: false, top: false });
  capital(out, F, u, w, d);
}
/** A Corinthian pilaster capital: leaves in two rows, volutes and abacus. */
function capital(out, F, u, w, d, Y = CAPS) {
  const a = u - w / 2,
    b = u + w / 2,
    y = Y - 1.2;
  stud(out, 'trim', F, a - 0.03, b + 0.03, y - 0.06, y + 0.06, 0, d + 0.08, WARM, { top: false });
  stud(out, 'trim', F, a, b, y + 0.06, Y - 0.2, 0, d + 0.03, SHADE, { bottom: false, top: false });
  for (let i = 0; i < 3; i++) {
    const p = a + (w * (i + 0.12)) / 3,
      q = a + (w * (i + 0.88)) / 3;
    stud(out, 'trim', F, p, q, y + 0.06, y + 0.48, 0, d + 0.13, WARM, { bottom: false });
  }
  for (let i = 0; i < 2; i++) {
    const p = a + (w * (i + 0.2)) / 2,
      q = a + (w * (i + 0.8)) / 2;
    stud(out, 'trim', F, p, q, y + 0.48, y + 0.8, 0, d + 0.17, WARM);
  }
  for (const e of [-1, 1]) stud(out, 'trim', F, Math.min(u + e * w * 0.24, u + e * w * 0.62), Math.max(u + e * w * 0.24, u + e * w * 0.62), y + 0.78, Y - 0.18, 0, d + 0.26, WARM);
  stud(out, 'trim', F, a - 0.14, b + 0.14, Y - 0.18, Y, 0, d + 0.24, WARM);
}

/** A garland of leaves hung between two points. */
function festoon(out, F, u, half, y, d) {
  const n = 7;
  const at = (i) => {
    const k = (2 * i) / n - 1;
    return [u + k * half, y - 0.55 * (1 - k * k)];
  };
  flat(out, 'trim', F, u - half - 0.1, u + half + 0.1, y - 0.85, y + 0.2, d + 0.05, PALE);
  for (let i = 0; i < n; i++) {
    const [a, p] = at(i),
      [b, q] = at(i + 1),
      t = 0.11 + 0.05 * (1 - Math.abs((2 * i + 1) / n - 1));
    quad4(out, 'trim', F.P(a, p - t, d + 0.12), F.P(b, q - t, d + 0.12), F.P(b, q + t, d + 0.12), F.P(a, p + t, d + 0.12), WARM);
  }
  for (const e of [-1, 1]) flat(out, 'trim', F, u + e * half - 0.08, u + e * half + 0.08, y - 0.6, y + 0.12, d + 0.13, WARM);
}

const COLUMNS = [-7.35, -6.25, -2.8, -1.75, 1.75, 2.8, 6.25, 7.35];
const WINDOWS = [
  [F1, -15.75],
  [F2, -9.6],
  [F3, -4.55],
  [F3, 0],
  [F3, 4.55],
  [F2, 9.6],
  [F1, 15.75],
];
/** The giant order of the first floor with its windows, and the balcony in front. */
function order(out, detail) {
  for (const [F, u] of WINDOWS) {
    hooded(out, F, u, detail);
    if (detail === 3) {
      festoon(out, F, u, 0.95, 13.45, 0);
      // The sunk panel over the hood.
      for (const [a, b, c, d] of [[-1.35, 1.35, 12.42, 12.5], [-1.35, -1.27, 7.4, 12.42], [1.27, 1.35, 7.4, 12.42]]) flat(out, 'trim', F, u + a, u + b, c, d, 0.05, PALE);
    }
  }
  if (detail === 1) {
    for (const u of COLUMNS) flat(out, 'trim', F3, u - 0.4, u + 0.4, BASE, CAPS, 0.35, PALE);
    for (const e of [-1, 1]) {
      flat(out, 'trim', F1, e * 18 - 0.9, e * 18 + 0.9, BASE, CAPS, 0.3, PALE);
      flat(out, 'trim', F2, e * 11.9 - 0.9, e * 11.9 + 0.9, BASE, CAPS, 0.5, PALE);
    }
    fbox(out, 'trim', F0, -HALF, PORCH.x0, BASE - 0.05, RAIL, -0.5, 0.2, PALE);
    fbox(out, 'trim', F0, PORCH.x1, HALF, BASE - 0.05, RAIL, -0.5, 0.2, PALE);
    block(out, 'trim', PORCH.x0 - 0.2, FRONT, PORCH.x1 + 0.2, PORCH.z + 0.2, BASE - 0.05, RAIL, PALE);
    return;
  }
  for (const u of COLUMNS) {
    if (detail === 2) stud(out, 'trim', F3, u - 0.46, u + 0.46, CAPS - 1.1, CAPS, 0, 1.05, WARM);
    column(out, [u, 44.3 + 0.52], BASE, CAPS, 0.44, detail, { color: PALE, leaf: WARM });
  }
  // The entablature breaks forward over the columns.
  const fronts = [[-8.05, -5.55], [-3.5, -1.05], [1.05, 3.5], [5.55, 8.05]];
  void fronts;
  stud(out, 'trim', F3, -8.05, 8.05, CAPS, 14.4, 0.1, 1.02, PALE);
  stud(out, 'trim', F3, -8.05, 8.05, 14.4, 15.1, 0.05, 0.94, detail === 3 ? WARM : PALE, { bottom: false, top: false });
  stud(out, 'trim', F3, -8.5, 8.5, 15.1, CORNICE + 0.02, 0.05, 1.7, PALE);
  for (const e of [-1, 1]) {
    for (const u of [11.35, 12.55]) pilaster(out, F2, e * u, 0.92, detail);
    for (const u of [17.45, 18.65]) pilaster(out, F1, e * u, 0.92, detail);
    if (detail < 3) continue;
    pilaster(out, F1, e * 13.75, 0.7, detail);
    pilaster(out, F2, e * 8.6, 0.5, detail, 0.2);
    // The corners' other faces.
    const S = sideOf(e, SIDE);
    pilaster(out, S, S.at(40.6), 0.92, detail);
  }
  balcony(out, detail);
}

function pedestal(out, F, u, w, y, Y, d, detail, thick = 0.5) {
  fbox(out, 'trim', F, u - w / 2, u + w / 2, y - 0.02, Y + 0.04, d - thick, d + 0.06, PALE);
  if (detail === 3 && w > 0.5) flat(out, 'trim', F, u - w / 2 + 0.14, u + w / 2 - 0.14, y + 0.25, Y - 0.25, d + 0.11, WARM);
}
/** The balustrade along the ground floor's cornice and round the porch's terrace. */
function balcony(out, detail) {
  const run = (F, a, b, d, solid) => {
    for (const [u, w] of solid) pedestal(out, F, u, w, BASE, RAIL, d, detail);
    const cuts = [a, ...solid.flatMap(([u, w]) => [u - w / 2, u + w / 2]), b];
    for (let i = 0; i < cuts.length; i += 2) if (cuts[i + 1] - cuts[i] > 0.3) balustrade(out, F, cuts[i], cuts[i + 1], BASE, RAIL, d, detail, { step: 0.42 });
  };
  run(F0, -HALF, PORCH.x0 - 0.1, 0.2, [[-18.4, 2], [-12.2, 4.6], [-8.3, 1]]);
  run(F0, PORCH.x1 + 0.1, HALF, 0.2, [[8.5, 1], [12.2, 4.6], [18.4, 2]]);
  const P = facade([0, PORCH.z], [1, 0]);
  run(P, PORCH.x0, PORCH.x1, 0.15, [[-7, 1.5], [-2.35, 1.6], [2.4, 1.6], [7.2, 1.5]]);
  const L = facade([PORCH.x0, 0], [0, 1]),
    R = facade([PORCH.x1, 0], [0, -1]);
  run(L, 45.3, PORCH.z - 0.4, 0.1, [[45.5, 0.5], [49.6, 0.8]]);
  run(R, -PORCH.z + 0.4, -45.3, 0.1, [[-49.6, 0.8], [-45.5, 0.5]]);
  for (const e of [-1, 1]) {
    const S = sideOf(e, HALF);
    const a = Math.min(S.at(41.4), S.at(FRONT - 0.3)),
      b = Math.max(S.at(41.4), S.at(FRONT - 0.3));
    run(S, a, b, 0.15, []);
  }
}

/** A stone urn with a flame. */
function urn(out, x, z, y, detail) {
  const k = 1.05;
  const p = detail === 3
    ? [[0, 0.3], [0.12, 0.3], [0.2, 0.16], [0.42, 0.2], [0.6, 0.44], [0.86, 0.46], [0.95, 0.26], [1.2, 0.2], [1.3, 0.3], [1.65, 0.27], [1.78, 0.08]]
    : [[0, 0.28], [0.35, 0.18], [0.75, 0.46], [1, 0.22], [1.45, 0.3], [1.75, 0.06]];
  lathe(out, 'trim', [x, z], p.map(([h, r]) => [y + h * k, r, r]), detail === 3 ? 8 : 5, SHADE, { capBottom: false });
}

/** Attic windows and pilasters, the pediment with Apollo's chariot, balustrades and urns. */
function attic(out, detail) {
  for (const [F, u] of WINDOWS) {
    flat(out, 'glass', F, u - 0.55, u + 0.55, 16.35, 18.2, detail === 1 ? 0.12 : 0.06, GLASS);
    if (detail < 3) continue;
    for (const e of [-1, 1]) flat(out, 'trim', F, u + e * 0.66 - 0.11, u + e * 0.66 + 0.11, 16.15, 18.4, 0.1, WARM);
    flat(out, 'trim', F, u - 0.03, u + 0.03, 16.35, 18.2, 0.11, CREAM);
    for (const e of [-1, 1]) for (const [a, b] of [[0.95, 1.02]]) flat(out, 'trim', F, u + e * a - 0.03, u + e * b + 0.03, 16.3, 18.2, 0.05, PALE);
  }
  const strips = [
    ...COLUMNS.map((u) => [F3, u, 0.82]),
    ...[11.35, 12.55].flatMap((u) => [[F2, u, 0.92], [F2, -u, 0.92]]),
    ...[17.45, 18.65].flatMap((u) => [[F1, u, 0.92], [F1, -u, 0.92]]),
  ];
  if (detail > 1) for (const [F, u, w] of strips) stud(out, 'trim', F, u - w / 2, u + w / 2, 15.6, 18.5, 0, 0.2, PALE, { bottom: false, top: false });
  // The pediment, standing on the attic's cornice in front of a short roof.
  const H = 8.75,
    d = 0.5,
    Y = ATTIC,
    Q = F3.P,
    back = -5.5;
  const p = [[-H, Y], [H, Y], [0, APEX]];
  if (detail < 3) tri(out, 'trim', Q(-H, Y, d), Q(H, Y, d), Q(0, APEX, d), CREAM);
  else {
    const t = 0.62; // the raking cornice
    const inner = [[-H + 1.9, Y + 0.25], [H - 1.9, Y + 0.25], [0, APEX - t]];
    const q = [[-H, Y + 0.02], [H, Y + 0.02], [0, APEX]];
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3;
      quad4(out, 'trim', Q(...q[i], d), Q(...q[j], d), Q(...inner[j], d), Q(...inner[i], d), i ? WARM : PALE);
      quad4(out, 'trim', Q(...inner[i], d), Q(...inner[j], d), Q(...inner[j], 0.05), Q(...inner[i], 0.05), SHADE);
    }
    tri(out, 'trim', ...inner.map((v) => Q(...v, 0.05)), CREAM);
    chariot(out);
  }
  quad4(out, 'tile', Q(...p[2], d), Q(...p[2], back), Q(...p[0], back), Q(...p[0], d), LEAD);
  quad4(out, 'tile', Q(...p[1], d), Q(...p[1], back), Q(...p[2], back), Q(...p[2], d), LEAD);
  tri(out, 'stone', Q(...p[1], back), Q(...p[0], back), Q(...p[2], back), CREAM);
  // Parapets.
  if (detail === 1) {
    for (const e of [-1, 1]) {
      const [a, b] = e < 0 ? [-13.4, -8.8] : [8.8, 13.4];
      fbox(out, 'trim', facade([0, 44.2], [1, 0]), a, b, ATTIC - 0.05, PARAPET, -0.5, 0.2, PALE);
      const [c, f] = e < 0 ? [-19.4, -13.2] : [13.2, 19.4];
      fbox(out, 'trim', F1, c, f, ATTIC - 0.05, PARAPET, -0.5, 0.2, PALE);
    }
    return;
  }
  for (const e of [-1, 1]) {
    const put = (F, us, a, b) => {
      for (const [u, w] of us) pedestal(out, F, u, w, ATTIC, PARAPET, 0.22, detail, 0.7);
      balustrade(out, F, Math.min(a, b), Math.max(a, b), ATTIC, PARAPET, 0.15, detail, { step: 0.42 });
    };
    put(F2, [[e * 11.95, 2.3], [e * 8.55, 1.1]], e * 9.1, e * 10.8);
    put(F1, [[e * 18.05, 2.5]], e * 13.3, e * 16.8);
    const S = sideOf(e, 13.2);
    balustrade(out, S, Math.min(S.at(41.4), S.at(43.2)), Math.max(S.at(41.4), S.at(43.2)), ATTIC, PARAPET, 0.1, detail, { step: 0.42 });
    for (const [x, z] of [[8.25, 43.7], [9, 43.7], [11.35, 43.7], [12.55, 43.7], [17.45, 41.1], [18.65, 41.1]]) if (detail === 3 || x > 9) urn(out, e * x, z, PARAPET + 0.03, detail);
    // The end of the parapet on the flank.
    const E = sideOf(e, SIDE);
    pedestal(out, E, (E.at(38.6) + E.at(41.1)) / 2, 2.5, ATTIC, PARAPET, 0.22, detail, 0.7);
    if (detail === 3) urn(out, e * 18.9, 39.2, PARAPET + 0.03, detail);
  }
}

/** The relief in the pediment: Apollo in his chariot, Night fleeing behind, clouds below. */
function chariot(out) {
  const F = F3,
    y = ATTIC + 0.3;
  const shape = (points, d, color) => fan(out, 'trim', points.map(([u, v]) => F.P(u, y + v, d)), color);
  const disc = (u, v, r, d, n = 8, k = 1) => shape(Array.from({ length: n }, (_, i) => [u + r * Math.cos((i / n) * 2 * Math.PI), v + k * r * Math.sin((i / n) * 2 * Math.PI)]), d, PALE);
  for (const [u, r] of [[-3.9, 0.35], [-3.2, 0.42], [-2.3, 0.36], [-1.3, 0.4], [-0.3, 0.34], [0.8, 0.38], [1.8, 0.42], [2.8, 0.36], [3.7, 0.33]]) disc(u, 0.28, r, 0.12, 7, 0.62);
  // Night, the wheel, the car, Apollo.
  shape([[-3.3, 0.5], [-2.7, 0.55], [-2.3, 1.05], [-1.95, 1.45], [-2.25, 1.5], [-2.8, 1.1]], 0.2, WARM);
  disc(-2.05, 1.55, 0.14, 0.22, 6);
  disc(-1.2, 0.75, 0.4, 0.22, 9);
  disc(-1.2, 0.75, 0.16, 0.27, 6);
  shape([[-1.5, 0.7], [-0.3, 0.6], [0.1, 1.15], [-0.7, 1.2], [-1.4, 1.3]], 0.17, WARM);
  shape([[-0.85, 1.1], [-0.3, 1.1], [-0.2, 1.75], [0.1, 1.95], [-0.05, 2.1], [-0.45, 2.05], [-0.85, 1.8]], 0.24, PALE);
  disc(-0.4, 2.28, 0.19, 0.26, 7);
  // Four horses, one behind another.
  for (let i = 0; i < 3; i++) {
    const u = 1 + i * 0.75,
      v = 0.62 + i * 0.06,
      d = 0.26 - i * 0.03;
    shape([[u - 0.65, v + 0.1], [u + 0.35, v], [u + 0.5, v + 0.45], [u - 0.1, v + 0.55], [u - 0.7, v + 0.5]], d, i % 2 ? WARM : PALE);
    shape([[u + 0.2, v + 0.35], [u + 0.5, v + 0.4], [u + 0.85, v + 0.9], [u + 0.6, v + 1], [u + 0.35, v + 0.8]], d + 0.02, i % 2 ? WARM : PALE);
    shape([[u + 0.3, v + 0.1], [u + 0.45, v + 0.2], [u + 1, v - 0.1], [u + 0.95, v - 0.22]], d + 0.02, i % 2 ? WARM : PALE);
  }
}

/** The long sides: Via Verdi (east) in full, and the short stretch beside the museum (west). */
function verdi(out, detail) {
  const rows = [[1.7, 1.2, 1.05], [4.2, 1.35, 1.05], [7.5, 3.2, 1.3], [12, 1.5, 1.15], [16.5, 1.6, 1.1]];
  const window = (F, u, [y, h, w], i, d = 0) => {
    if (detail === 1) return i > 1 && flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.12, GLASS);
    flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, d + 0.12, GLASS);
    if (detail < 3) return;
    flat(out, 'trim', F, u - w / 2 - 0.2, u + w / 2 + 0.2, y - 0.15, y + h + 0.2, d + 0.06, PALE);
    flat(out, 'trim', F, u - 0.03, u + 0.03, y, y + h, d + 0.17, CREAM);
    if (i === 2) stud(out, 'trim', F, u - w / 2 - 0.35, u + w / 2 + 0.35, y + h + 0.45, y + h + 0.68, 0, 0.38, WARM);
  };
  const E = sideOf(1, SIDE),
    W = sideOf(-1, SIDE);
  const bays = detail === 1 ? 14 : 22;
  for (let i = 0; i < bays; i++) {
    const z = 38 - ((38 + 51) * i) / (bays - 1);
    if (z < 0 && detail > 1 && i % 11 === 10) {
      // Gates to the stage and the courtyard.
      const o = arch(E.at(z), 1.35, 0.2, 3.4, detail === 3 ? 8 : 4);
      pane(out, 'door', E, o, 0.12, LEAD);
      rows.slice(2).forEach((r, k) => window(E, E.at(z), r, k + 2));
      continue;
    }
    rows.forEach((r, k) => window(E, E.at(z), r, k));
  }
  for (const z of [38.4, 34.6]) rows.slice(2).forEach((r, k) => window(W, W.at(z), r, k + 2));
  if (detail > 1) for (const z of [38.4, 34.6]) rows.slice(0, 2).forEach((r, k) => window(W, W.at(z), r, k));
  if (detail === 3)
    for (let q = 1.55; q < 5.5; q += 0.99) flat(out, 'stone', E, E.at(41), E.at(BACK), q, q + 0.07, 0.05, PALE);
}

// ------------------------------------------------------------------------------------ roofs and stage
const STAGE = { x0: -19.6, x1: 16.4, z0: -52.4, z1: -12 };
function roofs(out, detail) {
  if (!detail) return;
  // One roof across the foyers, a larger one along the auditorium.
  hipped(out, -18.8, 27.5, 18.8, 40.8, ATTIC + 0.05, 23.6, detail);
  hipped(out, -18.8, STAGE.z1, 18.8, 31, ATTIC + 0.05, 26, detail, { hip: 12 });
}

/** Botta's fly tower: a white stone block, slotted towards the back, with the two turrets of the old theatre in front. */
function flytower(out, detail) {
  const { x0, x1, z0, z1 } = STAGE,
    foot = detail ? ATTIC - 1 : FOOT;
  block(out, 'white', x0, z0, x1, z1, foot, TOWER, WHITE);
  if (detail === 0) return;
  lid(out, 'tile', rect(x0 + 0.5, z0 + 0.5, x1 - 0.5, z1 - 0.5), TOWER + 0.12, FLAT);
  const S = facade([0, z1], [1, 0]),
    N = facade([0, z0], [-1, 0]),
    E = sideOf(1, x1),
    W = sideOf(-1, -x0);
  // Dark coping.
  if (detail > 1)
    sweep(out, 'door', [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], [[0, TOWER - 0.25], [0.12, TOWER - 0.22], [0.12, TOWER + 0.1], [-0.6, TOWER + 0.14]], LEAD);
  // The rear: a corner pier, then deep slots between fins.
  const n = detail === 3 ? 9 : 5,
    from = -x1 + 4;
  for (let i = 0; i < n; i++) {
    const u = from + ((x1 - x0 - 5) * i) / n;
    flat(out, 'door', N, u, u + (detail === 3 ? 1.3 : 2), 22.5, TOWER - 1.5, 0.12, SLIT);
    if (detail === 3) stud(out, 'white', N, u + 1.3, u + 1.3 + 0.5, 22.5, TOWER - 1.5, 0, 0.7, WHITE);
  }
  if (detail === 3) {
    // Joints of the stone panels, and the small round holes of the fixings on Via Verdi.
    for (let y = 21; y < TOWER - 1; y += 2.1) {
      flat(out, 'white', E, E.at(z1), E.at(z0), y, y + 0.05, 0.05, JOINT);
      flat(out, 'white', W, W.at(z0), W.at(z1), y, y + 0.05, 0.05, JOINT);
      flat(out, 'white', S, x0, x1, y, y + 0.05, 0.05, JOINT);
    }
    for (let i = 1; i < 14; i++) {
      const z = z0 + ((z1 - z0) * i) / 14;
      flat(out, 'white', E, E.at(z) - 0.025, E.at(z) + 0.025, ATTIC, TOWER - 0.3, 0.05, JOINT);
      flat(out, 'white', W, W.at(z) - 0.025, W.at(z) + 0.025, ATTIC, TOWER - 0.3, 0.05, JOINT);
    }
    for (const [z, y] of [[-20, 33.6], [-27, 33.6], [-34, 33.6], [-41, 33.6], [-24, 29.4], [-38, 29.4], [-48, 25.2]]) flat(out, 'door', E, E.at(z) - 0.22, E.at(z) + 0.22, y - 0.22, y + 0.22, 0.12, VOID);
  }
  // The twin cream turrets of the old fire curtain's water tanks and the wall between them.
  block(out, 'stone', -11.4, z1 - 0.2, 11.4, z1 + 1.6, ATTIC + 0.5, 33.4, OLD);
  for (const e of [-1, 1]) {
    const c = e * 13.4;
    block(out, 'stone', c - 2, z1 - 0.2, c + 2, z1 + 3, ATTIC + 0.5, TOWER - 0.4, OLD);
    if (detail < 2) continue;
    sweep(out, 'trim', rect(c - 2, z1 + 0.1, c + 2, z1 + 3), [[0, 36], [0.35, 36.3, SHADE], [0.35, 36.6], [0, 36.65]], OLD);
    fbox(out, 'trim', S, c - 1.5, c + 1.5, TOWER - 0.45, TOWER + 0.6, 0.4, 2.6, OLD);
    stud(out, 'trim', S, c - 2.3, c + 2.3, 32.7, 33.1, 2.9, 3.3, OLD);
  }
  if (detail > 1) stud(out, 'trim', S, -11.4, 11.4, 32.7, 33.3, 1.55, 2, OLD);
}

/** The drum of the dressing rooms: an ellipse in slatted white stone. */
const DRUM = { x: -38.5, z: -12, a: 10.2, b: 13, top: 33.6 };
function drum(out, detail) {
  const { x, z, a, b, top } = DRUM,
    n = pick(detail, 6, 10, 20, 40);
  const ring = (y, k = 0) => [y, a + k, b + k];
  if (detail < 2) {
    lathe(out, 'white', [x, z], [ring(detail ? EAVES - 1 : FOOT), ring(top)], n, WHITE);
    if (detail) lathe(out, 'door', [x, z], [ring(29.2, 0.12), ring(31.2, 0.12)], n, JOINT, { capTop: false });
    return;
  }
  lathe(out, 'white', [x, z], [ring(EAVES - 1), ring(top)], n, WHITE, { capTop: false });
  lathe(out, 'door', [x, z], [ring(top - 0.15), ring(top - 0.12, 0.14), ring(top + 0.12, 0.14), ring(top + 0.13, -0.7), ring(top - 0.5, -0.75)], n, LEAD, { capTop: false });
  const lid2 = Array.from({ length: n }, (_, i) => [x + (a - 0.7) * Math.cos((-i / n) * 2 * Math.PI), top - 0.5, z + (b - 0.7) * Math.sin((-i / n) * 2 * Math.PI)]);
  fan(out, 'tile', lid2, FLAT);
  // The ring between the two floors of slats.
  lathe(out, 'door', [x, z], [ring(28.75), ring(28.76, 0.12), ring(28.96, 0.12), ring(28.97)], n, SLIT, { capTop: false });
  const m = detail === 3 ? 120 : 40;
  const at = (i, y, k) => {
    // Points on the faceted wall, so that the slats never sink into it.
    const f = (i / m) * n,
      j = Math.floor(f + 1e-9),
      t = f - j;
    const p = (q) => [x + (a + k) * Math.cos((q / n) * 2 * Math.PI), z + (b + k) * Math.sin((q / n) * 2 * Math.PI)];
    const [u, v] = [p(j), p(j + 1)];
    return [u[0] + (v[0] - u[0]) * t, y, u[1] + (v[1] - u[1]) * t];
  };
  const bands = [[29.35, 31.3], [26.3, 28.2], [22.9, 24.8], [19.6, 21.5]];
  for (const [y, Y] of bands)
    for (let i = 0; i < m; i++) {
      const A = at(i + 0.75, y, 0.08),
        B = at(i + 0.25, y, 0.08);
      quad4(out, 'door', A, B, [B[0], Y, B[2]], [A[0], Y, A[2]], SLIT);
    }
}

// ------------------------------------------------------------------------------------ Casino Ricordi and the west wing
const WING = [
  [-46.9, 32.1],
  [-19, 32.1],
  [-19, -41.4],
  [-44.1, -38.2],
  [-44.3, -41],
  [-56.3, -40],
  [-49.6, 12.6],
];
const YARD = [
  [-36, -0.9],
  [-36, 12.4],
  [-29.6, 12.4],
  [-29.6, -0.9],
];
function wing(out, detail) {
  if (detail === 0) return;
  const cornice = [[0, 14.6], [0.08, 14.65], [0.08, 15.1], [0.5, 15.5, SHADE], [0.65, 15.8], [0.65, EAVES], [-0.4, EAVES + 0.05]];
  const profile = pick(detail, [], [[0, FOOT], [0, EAVES - 0.5], [0.6, EAVES], [-0.4, EAVES]], [[0, FOOT], [0, 6.2], [0.15, 6.3], [0.15, 6.7], [0, 6.75], [0, 15], [0.6, 15.6, SHADE], [0.6, EAVES], [-0.4, EAVES + 0.05]], [[0.1, FOOT], [0.1, 0.8], [0, 0.85], [0, 6.2], [0.15, 6.3], [0.15, 6.7], [0, 6.75], ...cornice]);
  sweep(out, 'stone', WING, profile, PLASTER);
  const holes = detail > 1 ? [YARD] : [];
  if (!out.addCap('tile', 'palette:#ffffff', offset(WING, -0.3), holes, () => EAVES + 0.02, [0, 1, 0], (p) => p, FLAT)) throw new Error('wing deck');
  out.addCap('stone', 'palette:#ffffff', offset(WING, detail === 3 ? 0.1 : 0), [], () => FOOT, [0, -1, 0], (p) => p, SHADE);
  if (detail > 1) {
    const [x0, z0] = YARD[0],
      [x1, z1] = YARD[2];
    for (const [F, a, b] of [
      [facade([0, z0], [1, 0]), x0, x1],
      [facade([x1, 0], [0, 1]), z0, z1],
      [facade([0, z1], [-1, 0]), -x1, -x0],
      [facade([x0, 0], [0, -1]), -z1, -z0],
    ]) {
      flat(out, 'stone', F, a, b, 0.4, EAVES + 0.02, 0, CREAM);
      for (const y of [2, 7.2, 11.5]) for (let i = 0; i < 3; i++) {
        const u = a + ((b - a) * (i + 0.5)) / 3;
        flat(out, 'glass', F, u - 0.5, u + 0.5, y, y + 1.9, 0.12, GLASS);
      }
    }
    lid(out, 'stone', rect(x0, z0, x1, z1), 0.4, FLAT);
  }
  // Tiled roofs over the museum and along Via Filodrammatici.
  hipped(out, -47.3, 17.5, -19.1, 32.6, EAVES + 0.04, 19.7, detail);
  const e = EAVES + 0.04,
    r = 19.2;
  const O = [[-49.1, e, 17.5], [-50.1, e, 12.6], [-56.8, e, -40.4]],
    M = [[-43.6, r, 17.5], [-44, r, 12.6], [-49.9, r, -34.6]],
    I = [[-38, e, 17.5], [-38, e, 12.6], [-44.6, e, -40.4]];
  for (let i = 0; i < 2; i++) {
    slope(out, 'tile', O[i], O[i + 1], M[i + 1], M[i], TILE);
    slope(out, 'tile', M[i], M[i + 1], I[i + 1], I[i], TILE);
  }
  slope(out, 'tile', O[2], I[2], M[2], null, TILE);
  tri(out, 'tile', O[0], I[0], M[0], TILE);
  museum(out, detail);
  filodrammatici(out, detail);
}

const RICORDI = facade([0, 32.1], [1, 0]);
/** The museum's front: seven arches below, two floors of windows, six pilasters across the middle. */
function museum(out, detail) {
  const F = RICORDI,
    x0 = -46.9,
    step = 3.95;
  const us = Array.from({ length: 7 }, (_, i) => x0 + 2 + step * i);
  us.forEach((u, i) => {
    const o = arch(u, 1.15, 0.2, 4.2, pick(detail, 2, 3, 4, 8));
    pane(out, i % 3 ? 'glass' : 'door', F, o, 0.12, VOID);
    for (const [y, h] of [[7.7, 2.6], [11.5, 2]]) flat(out, 'glass', F, u - 0.55, u + 0.55, y, y + h, 0.12, GLASS);
    if (detail < 3) return;
    reveal(out, 'trim', F, arch(u, 1.5, 0.2, 4.2, 8), o, 0.16, 0.16, PALE);
    stud(out, 'trim', F, u - 0.2, u + 0.2, 5.3, 6.1, 0, 0.3, PALE);
    for (const [y, h] of [[7.7, 2.6], [11.5, 2]]) {
      flat(out, 'trim', F, u - 0.78, u + 0.78, y - 0.2, y + h + 0.24, 0.07, PALE);
      flat(out, 'trim', F, u - 0.03, u + 0.03, y, y + h, 0.17, CREAM);
      for (const e of [-1, 1]) flat(out, 'door', F, u + e * 0.42 - 0.13, u + e * 0.42 + 0.13, y, y + h, 0.16, SHUTTER);
    }
    stud(out, 'trim', F, u - 0.95, u + 0.95, 10.75, 10.98, 0, 0.42, WARM);
    flat(out, 'door', F, u - 0.58, u + 0.58, 11.5, 12.2, 0.21, LEAD);
  });
  if (detail < 2) return;
  for (let i = 0; i < 6; i++) {
    const u = x0 + 2 + step * (i + 0.5);
    stud(out, 'trim', F, u - 0.38, u + 0.38, 6.75, 13.6, 0, 0.22, PALE, { bottom: false, top: false });
    if (detail === 3) capital(out, F, u, 0.76, 0.22, 14.6);
    else stud(out, 'trim', F, u - 0.45, u + 0.45, 13.5, 14.6, 0, 0.32, WARM);
  }
  // The low attic over the middle bays.
  fbox(out, 'trim', F, x0 + 4, x0 + 23.7, EAVES - 0.1, EAVES + 0.85, -0.1, 0.35, PLASTER);
}

function filodrammatici(out, detail) {
  for (const [a, b, n] of [[WING[5], WING[6], 12], [WING[6], WING[0], 4], [[-44.3, -41], [-56.3, -40], 3]]) {
    const F = along(a, b);
    for (let i = 0; i < n; i++) {
      const u = (F.L * (i + 0.5)) / n;
      for (const [y, h, w] of [[1.6, 2.4, 1.2], [7.7, 2.6, 1.1], [11.5, 2, 1.1]]) {
        if (detail === 1 && (i % 2 || y < 3)) continue;
        flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, 0.12, GLASS);
        if (detail < 3) continue;
        flat(out, 'trim', F, u - w / 2 - 0.2, u + w / 2 + 0.2, y - 0.2, y + h + 0.22, 0.06, PALE);
        flat(out, 'trim', F, u - 0.03, u + 0.03, y, y + h, 0.17, CREAM);
      }
    }
  }
}

// ------------------------------------------------------------------------------------ the tower on Via Verdi
const NEW = { x0: -7.2, x1: 19.85, z0: -71, z1: BACK, low: 22.2, step: 10.5, high: 37.6 };
function verdiTower(out, detail) {
  const { x0, x1, z0, z1, low, step, high } = NEW;
  if (detail === 0) {
    block(out, 'white', x0, z0, x1, z1, FOOT, low, WHITE);
    block(out, 'white', x0, -66.6, step, z1, low, high, WHITE);
    return;
  }
  block(out, 'white', x0, z0, x1, z1, FOOT, low, WHITE);
  lid(out, 'white', rect(x0, z0, x1, z1).slice().reverse(), FOOT, SHADE);
  block(out, 'white', x0, -66.6, step, z1 + 0.6, low - 0.5, high, WHITE);
  // The link to the rear of the stage.
  block(out, 'stone', -15.1, -59.3, x0 + 0.3, BACK + 0.3, FOOT, 17, CREAM);
  lid(out, 'stone', rect(-15.1, -59.3, x0 + 0.3, BACK + 0.3).slice().reverse(), FOOT, SHADE);
  const E = sideOf(1, x1),
    N = facade([0, z0], [-1, 0]),
    M = facade([0, -66.6], [-1, 0]);
  if (detail > 1) {
    lid(out, 'tile', rect(x0 + 0.5, z0 + 0.5, x1 - 0.5, -67), low + 0.12, FLAT);
    lid(out, 'tile', rect(step + 0.4, -67, x1 - 0.5, z1 - 0.4), low + 0.12, FLAT);
    lid(out, 'tile', rect(x0 + 0.5, -66.1, step - 0.5, z1), high + 0.12, FLAT);
  }
  // Square windows set deep in black frames, over two rows of tall openings.
  const cols = 5,
    rows = 6,
    pitch = (z1 - z0) / cols;
  for (let c = 0; c < cols; c++) {
    const u = -z1 + pitch * (c + 0.5);
    const list = [[0.3, 2.7], [3.5, 2.3], ...Array.from({ length: rows }, (_, i) => [6.6 + 2.55 * i, 1.55])];
    for (const [y, h] of list) {
      if (detail === 1) {
        flat(out, 'glass', E, u - 1, u + 1, y, y + h, 0.12, GLASS);
        continue;
      }
      const w = 0.98;
      if (detail === 3) stud(out, 'door', E, u - w, u + w, y, y + h, 0, 0.12, VOID);
      else flat(out, 'door', E, u - w, u + w, y, y + h, 0.12, VOID);
      flat(out, 'glass', E, u - w + 0.24, u + w - 0.24, y + 0.2, y + h - 0.2, 0.2, rgb('6f8aa0'));
    }
  }
  // Tall slots under the roof on the side of Via Andegari.
  const n = detail === 1 ? 5 : 11;
  for (let i = 0; i < n; i++) {
    const u = -step + 2 + ((step - x0 - 4) * (i + 0.5)) / n;
    flat(out, 'door', M, u - (detail === 1 ? 0.5 : 0.28), u + (detail === 1 ? 0.5 : 0.28), 32, 36.4, 0.12, SLIT);
  }
  for (let i = 0; i < (detail === 1 ? 0 : 5); i++)
    for (const y of [9.15, 14.25, 19.35]) flat(out, 'glass', N, -17 + 4.6 * i, -15.6 + 4.6 * i, y, y + 1.5, 0.12, GLASS);
  if (detail < 3) return;
  for (let y = 24.4; y < high - 0.5; y += 2.1) {
    const S = sideOf(1, step);
    flat(out, 'white', S, S.at(z1), S.at(-66.6), y, y + 0.05, 0.05, JOINT);
    flat(out, 'white', M, -step, -x0, y, y + 0.05, 0.05, JOINT);
  }
}

// ------------------------------------------------------------------------------------ far away
function skyline(out) {
  const B = (slot, x0, z0, x1, z1, y, Y, c) => abox(out, slot, [x0, y, z0], [x1, Y, z1], c, { bottom: false });
  B('stone', -SIDE, BACK, SIDE, 41.3, FOOT, ATTIC, CREAM);
  B('stone', -13.2, 41, 13.2, 44.3, FOOT, ATTIC, CREAM);
  B('stone', -HALF, 41, HALF, FRONT, FOOT, RAIL, BROWN);
  B('stone', PORCH.x0, FRONT - 0.2, PORCH.x1, PORCH.z, FOOT, RAIL, BROWN);
  const Q = F3.P;
  tri(out, 'trim', Q(-8.7, ATTIC, 0.5), Q(8.7, ATTIC, 0.5), Q(0, APEX, 0.5), CREAM);
  quad4(out, 'tile', Q(0, APEX, 0.5), Q(0, APEX, -6), Q(-8.7, ATTIC, -6), Q(-8.7, ATTIC, 0.5), LEAD);
  quad4(out, 'tile', Q(8.7, ATTIC, 0.5), Q(8.7, ATTIC, -6), Q(0, APEX, -6), Q(0, APEX, 0.5), LEAD);
  hipped(out, -SIDE, STAGE.z1, SIDE, 41, ATTIC, 27, 0, { hip: 12 });
  for (const u of [-6.8, -2.3, 2.3, 6.8]) flat(out, 'trim', F3, u - 0.7, u + 0.7, RAIL, CAPS, 0.5, WARM);
  for (const [F, u] of WINDOWS) {
    flat(out, 'glass', F, u - 0.8, u + 0.8, RAIL, 11, 0.4, GLASS);
    flat(out, 'glass', F, u - 0.6, u + 0.6, 16.3, 18.3, 0.4, GLASS);
  }
  for (const u of [-4.65, 0, 4.6]) flat(out, 'glass', facade([0, PORCH.z], [1, 0]), u - 1.25, u + 1.25, 0, 5, 0.4, VOID);
  fbox(out, 'trim', F1, -20.1, 20.1, 14.9, CORNICE, -1, 0.9, SHADE);
  fbox(out, 'trim', F3, -14.1, 14.1, 14.9, CORNICE, -1, 1, SHADE);
  // The west wing.
  out.addCap('tile', 'palette:#ffffff', WING, [], () => EAVES, [0, 1, 0], (p) => p, TILE);
  sweep(out, 'stone', WING, [[0, FOOT], [0, EAVES]], PLASTER);
  hipped(out, -47, 18, -19, 32.2, EAVES, 19.7, 0);
  const E = sideOf(1, SIDE);
  for (let i = 0; i < 9; i++) for (const [y, h] of [[7.5, 3.2], [16.4, 1.8]]) flat(out, 'glass', E, E.at(36 - 10 * i), E.at(36 - 10 * i) + 2.4, y, y + h, 0.4, GLASS);
  for (let i = 0; i < 6; i++) flat(out, 'glass', RICORDI, -45.6 + 4.4 * i, -43.8 + 4.4 * i, 7.7, 13.4, 0.4, GLASS);
  flytower(out, 0);
  drum(out, 0);
  lathe(out, 'door', [DRUM.x, DRUM.z], [[29, DRUM.a + 0.3, DRUM.b + 0.3], [31.4, DRUM.a + 0.3, DRUM.b + 0.3]], 6, SLIT, { capTop: false });
  verdiTower(out, 0);
  const V = sideOf(1, NEW.x1);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) flat(out, 'glass', V, 55 + 4.2 * c, 57 + 4.2 * c, 2 + 4.8 * r, 4.6 + 4.8 * r, 0.4, VOID);
}

function build(out, detail) {
  theatre(out, detail);
  roofs(out, detail);
  flytower(out, detail);
  wing(out, detail);
  drum(out, detail);
  verdiTower(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'white', 'trim', 'tile', 'glass', 'door'] });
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
export const parts = { theatre, roofs, flytower, wing, drum, verdiTower };
