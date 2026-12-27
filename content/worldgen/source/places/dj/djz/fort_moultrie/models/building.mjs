/**
 * Fort Moultrie on Sullivan's Island, at the mouth of Charleston harbour, South Carolina: the third fort
 * of 1809 as it stands today. Brick scarps hold a turfed rampart; inside are the restored parade with its
 * cream walls and powder magazine, the black bombproof over the sally port, the big Rodman guns, the
 * black concrete of Batteries Jasper and McCorkle (1898-1899) and, on its mound, the Harbor Entrance
 * Control Post of 1943.
 *
 * Frame (footprint.json): the origin lies at the edge of the parade, +X runs along the sally port wall to
 * the east-south-east, +Z to the harbour, Y 0 is the level lawn round the fort. The World's ground is flat
 * here, so ramparts and mounds belong to the model. Plan from public-domain aerial photographs, heights
 * from photographs. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, outwardRing, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  turf: { slot: 'foundation', graph: 'stucco', roughness: 1 },
  concrete: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  paint: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const BRICK = rgb('967466'),
  BRICK2 = rgb('8f6d62'),
  COPING = rgb('b19a8c'),
  PAVE = rgb('b9978a'),
  STONE = rgb('b9b3a7');
const TURF = rgb('78845d'),
  TURF2 = rgb('7c875f'),
  TURF3 = rgb('808265'),
  LAWN = rgb('75875a');
const CREAM = rgb('ebdca6'),
  WHITE = rgb('ecebe4'),
  PATH = rgb('c9c6bb'),
  PATH2 = rgb('b9b5a8');
const TAR = rgb('45474d'),
  TAR2 = rgb('3b3d43'),
  TILE = rgb('5a4148'),
  IRON = rgb('2e3033'),
  RUST = rgb('8c4a3a'),
  DOOR = rgb('2c2b2a');
const YELLOW = rgb('e3bf45'),
  OLIVE = rgb('9aa07a'),
  RED = rgb('b23a40'),
  BLUE = rgb('303f70');
const GLASS = rgb('3c4346'),
  PALE = COPING,
  SHADE = PATH2;

// ------------------------------------------------------------------------------ helpers

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const box = (out, slot, lo, hi, color, bottom = false) => abox(out, slot, lo, hi, color, { bottom });

/** A convex flat polygon turned to face `dir`. */
function facing(out, slot, points, dir, color) {
  const [a, b, c] = points,
    u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (list.length === 3) tri(out, slot, ...list, color);
  else if (list.length === 4) quad4(out, slot, ...list, color);
  else fan(out, slot, list, color);
}

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, steps, rise = 1) {
  const head = roundArch(half, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y * rise]), [u + half, low]];
}

/** The reveal between two outlines of one opening: front at dA, back at dB; the sill closes it. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    if (Math.hypot(a[i][0] - a[j][0], a[i][1] - a[j][1]) < 1e-4) continue;
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[j], dB), F.P(...a[j], dA), color);
  }
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A band between two outlines, standing on a wall. */
function band(out, slot, F, a, b, d, color, edge = false) {
  for (let i = 0; i + 1 < a.length; i++) {
    quad4(out, slot, F.P(...b[i], d), F.P(...a[i], d), F.P(...a[i + 1], d), F.P(...b[i + 1], d), color);
    if (edge) quad4(out, slot, F.P(...b[i], 0), F.P(...b[i], d), F.P(...b[i + 1], d), F.P(...b[i + 1], 0), color);
  }
}

/** A classical column: base, shaft with entasis and a flaring capital; a plain shaft at low detail. */
const column = (out, slot, x, z, y, Y, r, sides, color) =>
  lathe(out, slot, [x, z], sides > 7
    ? [[y, r * 1.38, r * 1.38], [y + r * 0.5, r * 1.38, r * 1.38], [y + r * 0.75, r, r], [Y - r * 2.4, r * 0.86, r * 0.86], [Y - r * 2.3, r * 0.98, r * 0.98], [Y - r * 1.2, r * 1.02, r * 1.02], [Y - r * 0.3, r * 1.42, r * 1.42], [Y, r * 1.42, r * 1.42]]
    : sides > 4
      ? [[y, r * 1.25, r * 1.25], [y + r * 0.6, r, r], [Y - r * 1.8, r * 0.88, r * 0.88], [Y, r * 1.3, r * 1.3]]
      : [[y, r, r], [Y, r, r]], sides, color, { capTop: false, rotation: Math.PI / sides });

/** Four walls, open above and below. */
function walls(out, slot, [x0, z0, x1, z1], y, Y, color) {
  for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]])
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
}
/** A roof over [x0, z0, x1, z1] running along `axis`; each end is a hip of that run, or a gable (0)
 * closed with `gable` [slot, color]. */
function roof(out, slot, [x0, z0, x1, z1], y, Y, axis, color, { hips = [null, null], over = 0.35, ridge, gable } = {}) {
  const P = (a, h, c) => (axis === 'x' ? [a, h, c] : [c, h, a]);
  const [A, B, C, D] = axis === 'x' ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  const m = ridge ?? (C + D) / 2,
    [ha, hb] = hips.map((v) => (v === null ? Math.min((D - C) / 2, (B - A) / 2 - 0.05) : v)),
    a0 = ha ? A - over : A,
    b0 = hb ? B + over : B,
    c = C - over,
    d = D + over,
    side = (s) => P(0, 0.7, s);
  const ra = P(A + ha, Y, m),
    rb = P(B - hb, Y, m);
  facing(out, slot, [P(a0, y, d), P(b0, y, d), rb, ra], side(1), color);
  facing(out, slot, [P(a0, y, c), P(b0, y, c), rb, ra], side(-1), color);
  if (ha) facing(out, slot, [P(a0, y, c), P(a0, y, d), ra], P(-1, 0.7, 0), color);
  else if (gable) facing(out, gable[0], [P(A, y, C), P(A, y, D), ra], P(-1, 0, 0), gable[1]);
  if (hb) facing(out, slot, [P(b0, y, c), P(b0, y, d), rb], P(1, 0.7, 0), color);
  else if (gable) facing(out, gable[0], [P(B, y, C), P(B, y, D), rb], P(1, 0, 0), gable[1]);
}

/** A wall plane at x or z = `at` facing `dir`, between a and b on the other axis: the facade and its u span. */
function front(plane, at, dir, a, b) {
  const F = plane === 'x' ? facade([at, 0], [0, -dir]) : facade([0, at], [dir, 0]);
  const k = plane === 'x' ? -dir : dir;
  return { F, u0: Math.min(k * a, k * b), u1: Math.max(k * a, k * b), k };
}

/** Edges of an outward ring as facades, with how far each end may run on: +1 at an outer corner, -1 at an inner one. */
function edges(ring) {
  const r = outwardRing(ring),
    n = r.length;
  const turn = (i) => {
    const a = r[(i + n - 1) % n],
      b = r[i],
      c = r[(i + 1) % n];
    return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < 0 ? 1 : -1;
  };
  return r.map((p, i) => ({ ...wallFace(p, r[(i + 1) % n]), a: turn(i), b: turn((i + 1) % n) }));
}

const FLOOR = 0.35,
  WALK = 3.4,
  CREST = 4.6;
const hash = (a, b) => {
  const h = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return h - Math.floor(h);
};

/** The scarp's top edge from the north-west bastion clockwise; `brick` tells how many edges are walls. */
const NW = [-53.6, -50.2],
  NW2 = [-21.1, -41.9],
  CUR1 = [-20.1, -27.9],
  CUR2 = [32.6, -27.2],
  NE1 = [35.1, -41.1],
  NE = [67.4, -48.3],
  NE2 = [60.5, -28.7],
  E1 = [73.5, -28],
  E2 = [77, -2],
  E3 = [67, 16.5],
  B1 = [58.5, 10.6],
  B2 = [62.8, 23.7],
  S1 = [37.5, 49.6],
  S2 = [5, 49.1],
  SW = [-39.3, 48.7],
  W1 = [-74.5, 9.7],
  W2 = [-66.7, -9.8],
  W3 = [-55.5, -11.4];
const SCARP = [[NW, NW2], [NW2, CUR1], [CUR1, CUR2], [CUR2, NE1], [NE1, NE], [NE, NE2], [B1, B2], [B2, S1], [S1, SW], [SW, W1], [W1, W2], [W2, W3], [W3, NW]];

// ------------------------------------------------------------------------------ the earth
/** Banks of earth: plan, height of the flat top, and how many metres of slope per metre of fall. */
const BANKS = [
  [[[-20, -28], [33, -28], [33, -20], [-20, -20]], 4.1, 1.9],
  [[[-20, -17], [-14, -18], [-14, -26], [-20, -26]], WALK, 1.6],
  [[[-7, -13], [15, -13], [15, -4], [-3, -5]], 5.3, 1.9],
  [[[15, -5], [28, -4], [29, 8], [21, 16], [15, 13]], 7.5, 1.7],
  [[[33, -27], [61, -28], [62, 4], [56, 8], [40, 4], [33, 2]], WALK, 1.8],
  [[[46, -11], [59, -12], [61, 0], [51, 3]], 6.6, 1.9],
  [[[33, -27], [35, -41], [67, -48], [60, -29]], 4.35, 1.6],
  [[[5, 25.5], [27, 25.5], [46, 7], [50, 9], [28, 30], [5, 30]], 1.9, 1.5],
  [[[-69, 15], [-46, 19], [-35, 29], [-39, 49], [-75, 10]], WALK, 1.7],
  [[[-36, 29.5], [6, 29.5], [6, 50], [-39, 49]], 3.1, 1.7],
  [[[-66, 13], [-74.5, 9.7], [-39.3, 48.8], [-37, 43]], 4.45, 1.2],
  [[[-40, 43.6], [6, 43.8], [6, 50], [-40, 49]], 4.45, 1.2],
  [[[-56, 18], [-51.5, 18], [-51, 23], [-54, 23]], 6.1, 1.1],
  [[[-40, 23], [-35, 21], [-32.5, 31], [-36, 36], [-40, 33]], 6.7, 1.5],
  [[[-5, 28], [0, 27], [2, 41], [-4, 42]], 7.1, 1.5],
];
function off(poly, x, z) {
  let inside = false,
    best = 1e9;
  for (let i = 0; i < poly.length; i++) {
    const [ax, az] = poly[i],
      [bx, bz] = poly[(i + 1) % poly.length];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    best = Math.min(best, Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)));
  }
  return inside ? 0 : best;
}
function ground(x, z) {
  let y = FLOOR;
  for (const [poly, top, run] of BANKS) {
    const t = Math.max(0, 1 - off(poly, x, z) / (run * (top - FLOOR)));
    y = Math.max(y, FLOOR + (top - FLOOR) * t * t * (3 - 2 * t));
  }
  return y;
}
const STEP = [14, 8, 3.2, 1.5];
/** The ground as drawn at one detail: heights at the grid's corners, straight between them. */
function drawn(detail, x, z) {
  const s = STEP[detail],
    i = Math.floor(x / s),
    j = Math.floor(z / s),
    u = x / s - i,
    v = z / s - j;
  const h = (a, b) => ground((i + a) * s, (j + b) * s);
  return u > v ? h(0, 0) + (h(1, 0) - h(0, 0)) * u + (h(1, 1) - h(1, 0)) * v : h(0, 0) + (h(1, 1) - h(0, 1)) * u + (h(0, 1) - h(0, 0)) * v;
}
/** A convex polygon cut to one grid cell. */
function clip(poly, x0, z0, x1, z1) {
  let list = poly;
  for (const [axis, at, keep] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) {
    const next = [];
    for (let i = 0; i < list.length; i++) {
      const a = list[i],
        b = list[(i + 1) % list.length],
        da = (a[axis] - at) * keep,
        db = (b[axis] - at) * keep;
      if (da >= 0) next.push(a);
      if (da > 1e-9 !== db > 1e-9 && Math.abs(da - db) > 1e-9) { const t = da / (da - db); if (t > 1e-6 && t < 1 - 1e-6) next.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    list = next;
    if (list.length < 3) return [];
  }
  return list;
}
function grass(out, a, b, c) {
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
    L = Math.hypot(...n);
  if (L < 1e-3) return;
  const up = Math.abs(n[1]) / L,
    low = (a[1] + b[1] + c[1]) / 3 < 0.9;
  const color = low && a[0] < 6 ? LAWN : up > 0.955 ? (hash(Math.round(a[0]), Math.round(a[2])) > 0.6 ? TURF2 : TURF) : up > 0.85 ? TURF2 : TURF3;
  facing(out, 'turf', [a, b, c], [0, 1, 0], color);
}
/** One convex piece of the fort's ground: turf at the height `level`, or over the banks where it is null. */
function plot(out, detail, poly, level = null) {
  if (level !== null) { facing(out, 'turf', poly.map(([x, z]) => [x, level, z]), [0, 1, 0], TURF); return; }
  const s = STEP[detail];
  const xs = poly.map((p) => p[0]),
    zs = poly.map((p) => p[1]);
  for (let i = Math.floor(Math.min(...xs) / s); i * s < Math.max(...xs); i++)
    for (let j = Math.floor(Math.min(...zs) / s); j * s < Math.max(...zs); j++) {
      const part = clip(poly, i * s, j * s, (i + 1) * s, (j + 1) * s).map(([x, z]) => [x, ground(x, z), z]);
      if (part.length < 3) continue;
      if (part.length === 4 && Math.abs((part[2][0] - part[0][0]) * (part[2][2] - part[0][2])) > s * s * 0.99) {
        const k = part.findIndex(([x, , z]) => Math.abs(x - i * s) < 1e-6 && Math.abs(z - j * s) < 1e-6);
        const [a, b, c, d] = [0, 1, 2, 3].map((m) => part[(m + k) % 4]);
        grass(out, a, b, c);
        grass(out, a, c, d);
      } else for (let k = 1; k + 1 < part.length; k++) grass(out, part[0], part[k], part[k + 1]);
    }
}
/** An upright face along a line on the ground, seen from its right side when walking from a to b. */
function sheer(out, slot, a, b, y, Y, color) {
  const n = [b[1] - a[1], 0, a[0] - b[0]];
  facing(out, slot, [[...a, y], [...b, y], [...b, Y], [...a, Y]].map(([x, z, h]) => [x, h, z]), n, color);
}
/** A closed column over a convex plan. */
function block(out, slot, plan, y, Y, color, top = color, topSlot = slot) {
  const c = plan.reduce((s, p) => [s[0] + p[0] / plan.length, s[1] + p[1] / plan.length], [0, 0]);
  plan.forEach((a, i) => {
    const b = plan[(i + 1) % plan.length],
      m = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]];
    let n = [b[1] - a[1], a[0] - b[0]];
    if (n[0] * m[0] + n[1] * m[1] < 0) n = n.map((v) => -v);
    facing(out, slot, [[a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]]], [n[0], 0, n[1]], color);
  });
  facing(out, topSlot, plan.map(([x, z]) => [x, Y, z]), [0, 1, 0], top);
}
/** A ribbon of path laid over the ground, or at a fixed height. */
function ribbon(out, detail, points, width, color = PATH, level = null) {
  const list = [];
  const step = detail === 3 ? 1.1 : 3;
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]],
      n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = i ? 1 : 0; k <= n; k++) list.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  const rows = list.map(([x, z], i) => {
    const p = list[Math.max(0, i - 1)],
      q = list[Math.min(list.length - 1, i + 1)],
      L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const n = [(-(q[1] - p[1]) / L) * (width / 2), ((q[0] - p[0]) / L) * (width / 2)];
    const y = (u, v) => (level ?? Math.max(drawn(detail, u, v), drawn(detail, x, z))) + 0.12;
    return [[x - n[0], y(x - n[0], z - n[1]), z - n[1]], [x + n[0], y(x + n[0], z + n[1]), z + n[1]]];
  });
  for (let i = 0; i + 1 < rows.length; i++) {
    facing(out, 'concrete', [rows[i][0], rows[i][1], rows[i + 1][1]], [0, 1, 0], color);
    facing(out, 'concrete', [rows[i][0], rows[i + 1][1], rows[i + 1][0]], [0, 1, 0], color);
  }
}

function earth(out, detail) {
  // The west half: a level terreplein round the sunken magazine court and the parade.
  plot(out, detail, [NW, NW2, [-20.5, -33.2], [-54.4, -33.2]], WALK);
  plot(out, detail, [[-54.4, -33.2], [-42.7, -33.2], [-42.7, -19.8], [-55.1, -19.8]], WALK);
  plot(out, detail, [[-29.3, -33.2], [-20.5, -33.2], CUR1, [-20.1, -19.8], [-29.3, -19.8]], WALK);
  plot(out, detail, [[-55.1, -19.8], [-42.7, -19.8], [-42.7, -11.4], W3], WALK);
  plot(out, detail, [[-42.7, -19.8], [-20.1, -19.8], [-20.1, -16.4], [-42.7, -16.4]], WALK);
  plot(out, detail, [W1, W2, W3, [-42.7, -11.4], [-42.7, 16], [-68.8, 16]], WALK);
  // The rest follows the banks.
  plot(out, detail, [CUR1, CUR2, [32.6, -16.4], [-20.1, -16.4]]);
  plot(out, detail, [[-42.7, -16.4], [5, -16.4], [5, 16], [-42.7, 16]]);
  plot(out, detail, [[-68.8, 16], [5, 16], S2, SW]);
  plot(out, detail, [[5, -16.4], [32.6, -16.4], [32.6, 22.7], [27.4, 27.4], [5, 28.4]]);
  plot(out, detail, [CUR2, NE2, E1, E2, [71.3, 8.6], [32.6, 8.6]]);
  plot(out, detail, [[32.6, 8.6], [48.3, 8.6], [32.6, 22.7]]);
  plot(out, detail, [[71.3, 8.6], E3, [60.5, 16.8], B1, [57.9, 8.6]]);
  const pit = [[44, -39.5], [55, -40.4], [55.5, -32], [44.5, -31]];
  const nb = [CUR2, NE1, NE, NE2];
  if (detail > 1) nb.forEach((a, i) => plot(out, detail, [a, nb[(i + 1) % 4], pit[(i + 1) % 4 === 0 ? 3 : i], pit[(i + 3) % 4]]));
  else plot(out, detail, nb);
  if (detail > 1) {
    facing(out, 'brick', pit.map(([x, z]) => [x, 2.8, z]), [0, 1, 0], PAVE);
    pit.forEach((a, i) => sheer(out, 'brick', pit[(i + 1) % 4], a, 2.8, 4.62, BRICK));
    pit.forEach((a, i) => { const F = wallFace(pit[(i + 1) % 4], a), w = Math.hypot(a[0] - pit[(i + 1) % 4][0], a[1] - pit[(i + 1) % 4][1]); if (i < 3) fbox(out, 'brick', F, -0.2, w + 0.2, 3.9, 4.62, 0, 0.5, COPING); });
  }
  // The mound's low edge on the east.
  for (const [a, b] of [[NE2, E1], [E1, E2], [E2, E3], [E3, [60.5, 16.8]]])
    if (detail > 0) { const F = wallFace(b, a), w = Math.hypot(b[0] - a[0], b[1] - a[1]); if (a !== NE2) fbox(out, 'brick', F, 0, w, -1.2, 0.5, -0.4, 0.05, COPING); else { const n = detail > 1 ? 4 : 2; for (let i = 0; i < n; i++) { const p = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], q = [a[0] + ((b[0] - a[0]) * (i + 1)) / n, a[1] + ((b[1] - a[1]) * (i + 1)) / n]; facing(out, 'brick', [[p[0], -1.2, p[1]], [q[0], -1.2, q[1]], [q[0], ground(...q) + 0.2, q[1]], [p[0], ground(...p) + 0.2, p[1]]], [0, 0, -1], BRICK); } } }
    else sheer(out, 'brick', a, b, -1.2, Math.max(ground(...a), ground(...b)), BRICK);
}

// ------------------------------------------------------------------------------ brick walls and the sally port
function scarps(out, detail) {
  SCARP.forEach(([a, b], i) => {
    const F = wallFace(b, a),
      w = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const gate = i === 2 && detail > 1;
    const color = i % 2 ? BRICK2 : BRICK;
    if (!gate) flat(out, 'brick', F, 0, w, -1.2, CREST, 0, color);
    else {
      const m = w - Math.hypot(6.4 - a[0], 0);
      flat(out, 'brick', F, 0, m - 1.35, -1.2, CREST, 0, color);
      flat(out, 'brick', F, m + 1.35, w, -1.2, CREST, 0, color);
      flat(out, 'brick', F, m - 1.35, m + 1.35, 3.1, CREST, 0, color);
      sallyPort(out, detail, F, m);
    }
    if (detail > 0) fbox(out, 'brick', F, -0.05, w + 0.05, CREST - 0.34, CREST + 0.06, -0.75, 0.13, COPING, { bottom: true });
    if (detail > 0) flat(out, 'brick', wallFace(a, b), 0, w, WALK - 0.4, CREST, -0.75, BRICK2);
    if (detail === 3) fbox(out, 'brick', F, 0, w, CREST - 0.62, CREST - 0.34, 0, 0.07, BRICK, { bottom: true });
  });
}
function sallyPort(out, detail, F, m) {
  const hole = [[m - 1.35, -1.2], [m - 1.35, 3.1], [m + 1.35, 3.1], [m + 1.35, -1.2]];
  reveal(out, 'paint', F, hole, hole, 0.28, -3.2, rgb('6e6a62'));
  pane(out, 'dark', F, hole, -3.2, DOOR);
  flat(out, 'concrete', F, m - 1.35, m + 1.35, -1.2, 0.02, -3.1, DOOR);
  const D = 0.28;
  for (const s of [-1, 1]) {
    fbox(out, 'paint', F, Math.min(m + s * 1.35, m + s * 2.75), Math.max(m + s * 1.35, m + s * 2.75), -1.2, 4.1, 0, D, STONE);
    // The stone round a barred window, with quoins that step into the brick.
    fbox(out, 'paint', F, m + s * 3.8 - 1.1, m + s * 3.8 + 1.1, 1.75, 2.85, 0, 0.1, STONE, { bottom: true });
    flat(out, 'dark', F, m + s * 3.8 - 0.45, m + s * 3.8 + 0.45, 2, 2.6, 0.16, DOOR);
    if (detail === 3) for (let y = 0; y < 4; y += 0.94) fbox(out, 'paint', F, Math.min(m + s * 2.75, m + s * 3.15), Math.max(m + s * 2.75, m + s * 3.15), y, y + 0.47, 0, 0.12, STONE, { bottom: true });
    if (detail === 3) for (const u of [-0.2, 0, 0.2]) flat(out, 'dark', F, m + s * 3.8 + u - 0.03, m + s * 3.8 + u + 0.03, 2, 2.6, 0.2, STONE);
  }
  fbox(out, 'paint', F, m - 1.35, m + 1.35, 3.1, 4.1, 0, D, STONE, { bottom: true });
  fbox(out, 'paint', F, m - 2.95, m + 2.95, 4.1, 4.85, -0.8, 0.45, STONE, { bottom: true });
}
/** The parapets of the west half: turf on a brick edge, with a cream breast-height wall inside. */
function parapets(out, detail) {
  const inner = [[-49.8, -44.6], [-24.9, -38.2], [-23.6, -25.4], [-6, -24.6]],
    outer = [NW, NW2, CUR1, [-6, -27.7]];
  const west = [[-50.6, -10.2], [-49.8, -44.6]],
    westOut = [W3, NW];
  const salient = [[-50.6, -8.6], [-63.4, -6.7], [-69.2, 7.2], [-58.4, 19.4]],
    salientOut = [W3, W2, W1, [-61.2, 24.5]];
  const bank = (I, O) => {
    for (let i = 0; i + 1 < I.length; i++) {
      facing(out, 'turf', [[O[i][0], CREST - 0.05, O[i][1]], [O[i + 1][0], CREST - 0.05, O[i + 1][1]], [I[i + 1][0], CREST - 0.1, I[i + 1][1]], [I[i][0], CREST - 0.1, I[i][1]]], [0, 1, 0], TURF2);
      const c = [(O[i][0] + O[i + 1][0]) / 2, (O[i][1] + O[i + 1][1]) / 2],
        m = [(I[i][0] + I[i + 1][0]) / 2, (I[i][1] + I[i + 1][1]) / 2];
      const n = [m[0] - c[0], 0, m[1] - c[1]];
      facing(out, 'paint', [[I[i][0], WALK - 0.4, I[i][1]], [I[i + 1][0], WALK - 0.4, I[i + 1][1]], [I[i + 1][0], CREST - 0.1, I[i + 1][1]], [I[i][0], CREST - 0.1, I[i][1]]], n, CREAM);
      if (detail > 1) {
        const L = Math.hypot(I[i + 1][0] - I[i][0], I[i + 1][1] - I[i][1]);
        const k = [n[0], n[2]].map((v) => v / Math.hypot(n[0], n[2]));
        const e = [(I[i + 1][0] - I[i][0]) / L, (I[i + 1][1] - I[i][1]) / L];
        block(out, 'paint', [[I[i][0] - k[0] * 0.6, I[i][1] - k[1] * 0.6], [I[i + 1][0] - k[0] * 0.6 + e[0] * 0.1, I[i + 1][1] - k[1] * 0.6 + e[1] * 0.1], [I[i + 1][0] + k[0] * 0.08, I[i + 1][1] + k[1] * 0.08], [I[i][0] + k[0] * 0.08, I[i][1] + k[1] * 0.08]], CREST - 0.3, CREST + 0.05, WHITE);
      }
    }
  };
  bank(inner, outer);
  bank(west, westOut);
  bank(salient, salientOut);
  // The banks' ends.
  for (const [a, b] of [[[-6, -27.7], [-6, -24.6]], [[-61.2, 24.5], [-58.4, 19.4]], [W3, [-50.6, -8.6]]]) { sheer(out, 'turf', a, b, WALK - 0.4, CREST - 0.1, TURF3); sheer(out, 'turf', b, a, WALK - 0.4, CREST - 0.1, TURF3); }
}

// ------------------------------------------------------------------------------ the parade and its buildings
function parade(out, detail) {
  // Cream walls that hold up the terreplein, round the parade and the magazine court.
  const wall = (a, b, y = -0.5) => sheer(out, 'paint', a, b, y, WALK, CREAM);
  wall([-42.7, 16], [-42.7, -11.4]);
  wall([-42.7, -11.4], [-42.7, -16.4]);
  wall([-42.7, -16.4], [-20.1, -16.4]);
  wall([-42.7, -19.8], [-42.7, -33.2], FLOOR - 0.5);
  wall([-42.7, -33.2], [-29.3, -33.2]);
  wall([-29.3, -33.2], [-29.3, -19.8]);
  wall([-29.3, -19.8], [-42.7, -19.8]);
  sheer(out, 'turf', [-20.1, -16.4], [-20.1, -19.8], 2, WALK, TURF3);
  sheer(out, 'turf', [-68.8, 16], [-42.7, 16], 2.5, WALK, TURF3);
  box(out, 'brick', [-42.7, -1, -33.2], [-29.3, FLOOR, -19.8], PAVE);
  // The powder magazine: cream walls under a steep tiled roof.
  const [x0, z0, x1, z1, eave, ridge] = [-39.6, -31.2, -32.4, -21.4, 4.2, 6.7];
  const xm = (x0 + x1) / 2;
  walls(out, 'paint', [x0, z0, x1, z1], FLOOR - 0.3, eave, CREAM);
  for (const [z, d] of [[z0, -1], [z1, 1]]) facing(out, 'paint', [[x0, eave, z], [x1, eave, z], [xm, ridge, z]], [0, 0, d], CREAM);
  for (const s of [-1, 1]) {
    const xe = s < 0 ? x0 - 0.35 : x1 + 0.35;
    facing(out, 'concrete', [[xm, ridge + 0.15, z0 - 0.2], [xm, ridge + 0.15, z1 + 0.2], [xe, eave - 0.05, z1 + 0.2], [xe, eave - 0.05, z0 - 0.2]], [s, 1, 0], TILE);
    if (detail > 1) for (const [z, d] of [[z0 - 0.2, -1], [z1 + 0.2, 1]]) facing(out, 'paint', [[xm, ridge + 0.15, z], [xe, eave - 0.05, z], [xe, eave - 0.3, z], [xm, ridge - 0.1, z]], [0, 0, d], WHITE);
    if (detail > 1) facing(out, 'paint', [[xe, eave - 0.05, z0 - 0.2], [xe, eave - 0.05, z1 + 0.2], [xe, eave - 0.3, z1 + 0.2], [xe, eave - 0.3, z0 - 0.2]], [s, 0, 0], WHITE);
  }
  if (detail > 1) {
    const f = front('z', z1, 1, x0, x1).F;
    pane(out, 'dark', f, [[xm - 0.6, FLOOR], [xm - 0.6, 2.5], [xm + 0.6, 2.5], [xm + 0.6, FLOOR]], 0.08, DOOR);
    const e = front('x', x1, 1, z0, z1);
    for (const z of [-29, -26.3, -23.6]) flat(out, 'dark', e.F, e.k * z - 0.25, e.k * z + 0.25, 1.2, 2.4, 0.08, DOOR);
  }
  // Copings of the court and of the parade's walls.
  if (detail > 0) {
    for (const [a, b] of [[[-43.1, -33.6], [-28.9, -33.2]], [[-43.1, -33.2], [-42.7, -19.8]], [[-29.3, -33.2], [-28.9, -19.8]], [[-43.1, -19.8], [-28.9, -19.4]], [[-43.1, -11.2], [-42.7, 16]], [[-34, -16.8], [-13.4, -16.4]]]) box(out, 'paint', [a[0], WALK - 0.2, a[1]], [b[0], WALK + 0.28, b[1]], WHITE, true);
    box(out, 'paint', [-20.1, 1.6, -16.8], [-13.4, WALK - 0.2, -16.4], CREAM);
  }
  if (detail > 1) {
    const f = front('x', -42.7, 1, -16.4, 16);
    for (const z of [-7, 1.5, 10]) { pane(out, 'dark', f.F, arch(f.k * z, 0.6, FLOOR, 1.7, 5), 0.08, DOOR); band(out, 'paint', f.F, arch(f.k * z, 0.6, FLOOR, 1.7, 5), arch(f.k * z, 0.8, FLOOR, 1.7, 5), 0.12, WHITE, true); }
  }
  // The little vaulted block beside the wall.
  const v = arch(-13, 1.55, 0, 2.3, detail > 1 ? 6 : 2, 0.75);
  const [a, b] = [-41.2, -34.3];
  for (const [x, d] of [[a, -1], [b, 1]]) facing(out, 'paint', v.map(([z, y]) => [x, y, z]), [d, 0, 0], CREAM);
  for (let i = 0; i + 1 < v.length; i++) facing(out, 'paint', [[a, v[i][1], v[i][0]], [b, v[i][1], v[i][0]], [b, v[i + 1][1], v[i + 1][0]], [a, v[i + 1][1], v[i + 1][0]]], [0, v[i][1] + v[i + 1][1] - 3, v[i][0] + v[i + 1][0] + 26], CREAM);
  if (detail === 0) return;
  // Brick paving and the outlines of the barracks.
  const at = (y, x0, z0, x1, z1, color) => facing(out, 'brick', [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, 1, 0], color);
  at(FLOOR + 0.07, -42.7, -9, -35.2, 12, PAVE);
  at(FLOOR + 0.07, -29.4, -16.3, -22.5, -9, PAVE);
  at(FLOOR + 0.08, -28, -9, -26.6, 15, PAVE);
  if (detail < 2) return;
  for (const [p, q] of [[[-35.2, -8.4], [-34.6, 13.2]], [[-29.1, -8.4], [-28.4, 13.2]], [[-34.6, -8.4], [-29.1, -7.8]], [[-23.2, -10.4], [-22.6, -3.4]], [[-22.6, -10.4], [-17, -9.8]], [[-22.6, -4.2], [-17, -3.6]]]) box(out, 'brick', [p[0], 0, p[1]], [q[0], FLOOR + 0.45, q[1]], COPING);
  // A stair from the terreplein, beside the magazine court.
  for (let i = 0; i < (detail === 3 ? 10 : 5); i++) { const n = detail === 3 ? 10 : 5, y = WALK - ((WALK - FLOOR) * (i + 1)) / (n + 1); box(out, 'concrete', [-28.6, 0, -16.4 + i * (3.6 / n)], [-26.8, y, -16.4 + (i + 1) * (3.6 / n)], PATH2); }
}

/** The black bombproof over the sally port's passage: a gabled asphalt roof, a stepped wall and its slab. */
function bombproof(out, detail) {
  const [L, R, m] = [2.7, 9.6, 6.15];
  for (const s of [-1, 1]) facing(out, 'concrete', [[m, 6.1, -18], [m, 4.95, -27.2], [s < 0 ? L : R, 4.5, -27.2], [s < 0 ? L : R, 4.6, -18]], [s * 0.3, 1, 0], TAR);
  facing(out, 'concrete', [[L, 4.5, -26.4], [R, 4.5, -26.4], [m, 4.95, -26.4]], [0, 0, -1], TAR);
  for (const [x, d] of [[L, -1], [R, 1]]) facing(out, 'concrete', [[x, 3.6, -27.2], [x, 3.6, -18], [x, 4.6, -18], [x, 4.5, -27.2]], [d, 0, 0], TAR2);
  // The wall stands across the passage, level in the middle with raking shoulders.
  const crest = [[-3.6, 5], [-0.6, 5], [3, 7], [10.2, 7], [13.8, 5], [16.4, 5]];
  for (const [z, d] of [[-18.6, -1], [-17.9, 1]]) facing(out, 'concrete', [[-3.6, 3, z], ...crest.map(([x, y]) => [x, y, z]), [16.4, 3, z]], [0, 0, d], TAR2);
  for (let i = 0; i + 1 < crest.length; i++) facing(out, 'concrete', [[...crest[i], -18.6], [...crest[i + 1], -18.6], [...crest[i + 1], -17.9], [...crest[i], -17.9]], [0, 1, 0], TAR);
  for (const [x, d] of [[-3.6, -1], [16.4, 1]]) facing(out, 'concrete', [[x, 3, -18.6], [x, 5, -18.6], [x, 5, -17.9], [x, 3, -17.9]], [d, 0, 0], TAR2);
  // The slab leans back into the turf.
  const slab = [[-2.4, 6.35, -16.8], [14.8, 6.35, -16.8], [14.8, 4.9, -12.4], [-2.4, 4.9, -12.4]];
  facing(out, 'concrete', slab, [0, 1, 0.3], TAR);
  facing(out, 'concrete', [slab[0], slab[1], [14.8, 3.4, -16.8], [-2.4, 3.4, -16.8]], [0, 0, -1], TAR2);
  facing(out, 'concrete', [slab[2], slab[3], [-2.4, 3.4, -12.4], [14.8, 3.4, -12.4]], [0, 0, 1], TAR2);
  for (const [i, j, x, d] of [[0, 3, -2.4, -1], [1, 2, 14.8, 1]]) facing(out, 'concrete', [slab[i], slab[j], [x, 3.4, -12.4], [x, 3.4, -16.8]], [d, 0, 0], TAR2);
  if (detail > 1) for (const x of [1, 6.2, 11.4]) box(out, 'concrete', [x - 0.9, 5, -15.4], [x + 0.9, 6.35, -14.2], TAR2);
}

// ------------------------------------------------------------------------------ the black batteries
function batteries(out, detail) {
  const TOP = 4.9;
  const tar = (plan, y = -1.2, Y = TOP) => block(out, 'concrete', plan, y, Y, TAR2, TAR);
  if (detail === 0) { tar([[5, 28.4], [27.4, 27.4], S1, S2]); tar([[27.4, 27.4], [48.3, 8.6], B1, B2, S1]); return; }
  tar([[5, 37.3], [33.5, 37.3], S1, S2]);
  tar([[33.5, 37.3], [33.5, 21.9], [48.3, 8.6], B1, B2, S1]);
  for (const [a, b] of [[5, 10.2], [15.6, 19.2], [24.6, 27.8]]) tar([[a, 28.2], [b, 28.2 - (b - a) * 0.03], [b, 37.3], [a, 37.3]]);
  for (const [a, b, z] of [[10.2, 15.6, 28], [19.2, 24.6, 27.7], [27.8, 33.5, 27]]) {
    box(out, 'concrete', [a, 1, z + 2.6], [b, 2.7, 37.3], PATH2);
    const n = detail === 3 ? 4 : 2;
    for (let i = 0; i < n; i++) box(out, 'concrete', [a, 0.5, z + (2.6 * i) / n], [b, 1.9 + (0.8 * (i + 0.5)) / n, z + (2.6 * (i + 1)) / n], PATH2);
    // Rounded back corners of the pit.
    if (detail > 1) for (const [x, s] of [[a, 1], [b, -1]]) {
      const arcs = Array.from({ length: detail === 3 ? 6 : 3 }, (_, i, ) => { const t = (Math.PI / 2) * (i / (detail === 3 ? 5 : 2)); return [x + s * 2.6 * (1 - Math.cos(t)), 34.7 + 2.6 * Math.sin(t)]; });
      for (let i = 0; i + 1 < arcs.length; i++) {
        const [p, q] = [arcs[i], arcs[i + 1]];
        facing(out, 'concrete', [[p[0], 2.6, p[1]], [q[0], 2.6, q[1]], [q[0], TOP, q[1]], [p[0], TOP, p[1]]], [s, 0, -1], TAR2);
        facing(out, 'concrete', [[p[0], TOP, p[1]], [q[0], TOP, q[1]], [x, TOP, 37.3]], [0, 1, 0], TAR);
      }
    }
  }
  if (detail < 2) return;
  // McCorkle's two emplacements and hatches, lying in the roof.
  for (const [x, z, r] of [[47.6, 16.4, 2.6], [36.6, 27, 2.2]]) {
    const n = detail === 3 ? 14 : 8;
    lathe(out, 'dark', [x, z], [[TOP - 0.2, r, r], [TOP + 0.08, r, r]], n, IRON);
    lathe(out, 'concrete', [x, z], [[TOP, r * 0.55, r * 0.55], [TOP + 0.16, r * 0.55, r * 0.55]], n, PATH2);
  }
  for (const [x0, z0, x1, z1] of [[40, 18, 42.6, 20], [51.5, 13, 53.6, 14.6], [33.8, 30, 36, 31.2]]) box(out, 'concrete', [x0, TOP - 0.1, z0], [x1, TOP + 0.5, z1], TAR2);
  // White signs on the piers.
  if (detail === 3) for (const x of [7.6, 17.4, 26.2]) { const F = front('z', 28 - 0.02 * (x - 7), -1, x - 2, x + 2); flat(out, 'paint', F.F, F.k * x - 0.75, F.k * x + 0.75, 3.9, 4.4, 0.16, WHITE); }
}

// ------------------------------------------------------------------------------ guns, flag and the control post
/** A round body along a line: [distance from the breech, radius] rings. */
function barrel(out, slot, from, dir, rings, sides, color) {
  const L = Math.hypot(...dir),
    d = dir.map((v) => v / L);
  const side = [-d[2], 0, d[0]],
    s = side.map((v) => v / Math.hypot(...side)),
    up = [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]];
  const at = ([t, r], i) => { const a = (2 * Math.PI * i) / sides; return from.map((v, k) => v + d[k] * t + r * (Math.cos(a) * s[k] + Math.sin(a) * up[k])); };
  const mid = (t) => from.map((v, k) => v + d[k] * t);
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < sides; i++) {
    const q = [at(rings[k], i), at(rings[k], i + 1), at(rings[k + 1], i + 1), at(rings[k + 1], i)];
    const c = q.reduce((m, p) => m.map((v, j) => v + p[j] / 4), [0, 0, 0]),
      o = mid((rings[k][0] + rings[k + 1][0]) / 2);
    facing(out, slot, [q[0], q[1], q[2]], c.map((v, j) => v - o[j]), color);
    facing(out, slot, [q[0], q[2], q[3]], c.map((v, j) => v - o[j]), color);
  }
  for (const [r, sgn] of [[rings[0], -1], [rings.at(-1), 1]]) facing(out, slot, Array.from({ length: sides }, (_, i) => at(r, i)), d.map((v) => v * sgn), color);
}
/** A muzzle-loader on its carriage: k scales it, `dir` is where it points on the ground. */
function gun(out, detail, x, z, y, dir, k, color = IRON, frame = IRON) {
  const n = detail === 3 ? 12 : 6;
  const L = Math.hypot(...dir),
    [dx, dz] = dir.map((v) => v / L);
  const P = (a, b) => [x + dx * a - dz * b, z + dz * a + dx * b];
  const h = y + 1.75 * k;
  barrel(out, 'dark', [x - dx * 2 * k, h, z - dz * 2 * k], [dx, 0.05, dz], [[-0.35 * k, 0.2 * k], [0, 0.56 * k], [0.3 * k, 0.62 * k], [1.7 * k, 0.6 * k], [3 * k, 0.4 * k], [4.7 * k, 0.33 * k], [4.8 * k, 0.33 * k]], n, color);
  for (const s of [-1, 1]) {
    // The two cheeks of the carriage: a triangle under the trunnions.
    const [a, b, c] = [P(-1.9 * k, s * 0.75 * k), P(1.1 * k, s * 0.75 * k), P(-0.1 * k, s * 0.75 * k)];
    const w = [-dz * s, 0, dx * s];
    for (const e of [0.14 * k, -0.14 * k]) facing(out, 'dark', [[a[0] + w[0] * e, y + 0.6 * k, a[1] + w[2] * e], [b[0] + w[0] * e, y + 0.6 * k, b[1] + w[2] * e], [c[0] + w[0] * e, h, c[1] + w[2] * e]], w.map((v) => v * Math.sign(e)), frame);
    const [f, g, i, j] = [P(-2.9 * k, s * 0.62 * k), P(1.9 * k, s * 0.62 * k), P(1.9 * k, s * 0.92 * k), P(-2.9 * k, s * 0.92 * k)];
    block(out, 'dark', [f, g, i, j], y, y + 0.62 * k, frame);
  }
}
function weapons(out, detail) {
  if (detail < 2) return;
  const south = [[-24.8, 37.4], [-16.3, 37.4]];
  for (const [x, z] of south) {
    const y = Math.max(ground(x, z), 3.1);
    lathe(out, 'concrete', [x, z - 0.5], [[y - 0.6, 3.9, 3.9], [y + 0.14, 3.9, 3.9]], detail === 3 ? 20 : 10, PATH2);
    gun(out, detail, x, z, y + 0.14, [0.05, 1], 1.15);
  }
  // The breast wall before them, with wings that spread to the mounds.
  for (const [a, b] of [[[-29.5, 42.3], [-14.6, 42.6]], [[-36, 36], [-29.5, 42.3]], [[-14.6, 42.6], [-7, 37]]]) { const F = wallFace(a, b), w = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const s of [0, 1]) fbox(out, 'concrete', s ? wallFace(b, a) : F, 0, w, 2.6, 4.75, s ? -0.35 : -0.35, 0.35, PATH2); }
  gun(out, detail, -59, 13.6, WALK + 0.1, [-0.62, 0.78], 1, IRON, RUST);
  gun(out, detail, -46.6, 26, ground(-46.6, 26) + 0.1, [-0.75, 0.66], 1.05);
  for (const z of [-33.4, -26.6, -20.2, -13.6]) {
    if (z < -14 && z > -34) gun(out, detail, -47.4, z, WALK + 0.08, [-1, 0], z > -30 ? 0.62 : 0.7);
    const ring = Array.from({ length: detail === 3 ? 9 : 5 }, (_, i, ) => { const a = -Math.PI / 2 + (Math.PI * i) / (detail === 3 ? 8 : 4); return [-49 + 3.2 * Math.cos(a), z + 2.8 * Math.sin(a)]; });
    facing(out, 'concrete', ring.map(([x, q]) => [x, WALK + 0.06, q]), [0, 1, 0], PATH);
  }
  // The shielded gun in the western pit and McCorkle's long three-inch gun.
  lathe(out, 'dark', [12.9, 34], [[2.6, 0.9, 0.9], [3.3, 0.6, 0.6], [4.2, 0.5, 0.5]], detail === 3 ? 10 : 6, IRON);
  barrel(out, 'dark', [12.9, 4.4, 33.4], [0, 0.04, 1], [[0, 0.24], [1.6, 0.22], [5, 0.12]], detail === 3 ? 10 : 6, OLIVE);
  facing(out, 'dark', [[11.8, 3.5, 34.9], [14, 3.5, 34.9], [13.8, 5.7, 34.5], [12, 5.7, 34.5]], [0, 0, 1], OLIVE);
  facing(out, 'dark', [[11.8, 3.5, 34.7], [14, 3.5, 34.7], [13.8, 5.7, 34.3], [12, 5.7, 34.3]], [0, 0, -1], OLIVE);
  lathe(out, 'dark', [47.6, 16.4], [[4.9, 0.55, 0.55], [5.9, 0.35, 0.35]], detail === 3 ? 10 : 6, IRON);
  barrel(out, 'paint', [46.6, 6, 15.4], [0.72, 0.1, 0.69], [[0, 0.2], [1.2, 0.18], [5, 0.09]], detail === 3 ? 10 : 6, WHITE);
}
function flag(out, detail) {
  const [x, z] = [6, -1.6];
  const y = ground(x, z);
  lathe(out, 'paint', [x, z], [[y - 0.5, 0.18, 0.18], [y + 9, 0.14, 0.14], [y + 17.4, 0.07, 0.07]], detail === 3 ? 8 : 4, WHITE);
  if (detail > 1) { box(out, 'paint', [x - 1.1, y + 8.7, z - 0.07], [x + 1.1, y + 8.85, z + 0.07], WHITE, true); lathe(out, 'paint', [x, z], [[y + 17.35, 0.18, 0.18], [y + 17.65, 0.12, 0.12]], 6, YELLOW); }
  const [u0, v0, w, h] = [x + 0.1, y + 14.6, 4.2, 2.4];
  const rows = detail > 1 ? 13 : 1;
  for (const s of [-1, 1]) {
    const Z = z + s * 0.03;
    for (let i = 0; i < rows; i++) facing(out, 'paint', [[u0, v0 + (h * i) / rows, Z], [u0 + w, v0 - 0.25 + (h * i) / rows, Z], [u0 + w, v0 - 0.25 + (h * (i + 1)) / rows, Z], [u0, v0 + (h * (i + 1)) / rows, Z]], [0, 0, s], i % 2 ? WHITE : RED);
    if (detail > 1) facing(out, 'paint', [[u0, v0 + (h * 6) / 13, Z + s * 0.06], [u0 + w * 0.4, v0 + (h * 6) / 13 - 0.1, Z + s * 0.06], [u0 + w * 0.4, v0 + h - 0.1, Z + s * 0.06], [u0, v0 + h, Z + s * 0.06]], [0, 0, s], BLUE);
  }
  // The brick wall sunk in the turf behind the staff.
  if (detail > 1) { box(out, 'brick', [17, 4, -1.4], [26.4, 7.75, -0.9], COPING); box(out, 'brick', [17, 4, -4.2], [17.5, 7.75, -1.4], COPING); box(out, 'brick', [26.8, 3, -5.2], [34, 6, -4.7], COPING); }
}
/** The Harbor Entrance Control Post: a signal station of two floors, turned on the mound, in yellow and black. */
function post(out, detail) {
  const c = [56, -5],
    a = 0.6;
  const at = (u, v) => [c[0] + u * Math.cos(a) - v * Math.sin(a), c[1] + u * Math.sin(a) + v * Math.cos(a)];
  const plan = (u, v, x = 0, y = 0) => [at(x - u, y - v), at(x + u, y - v), at(x + u, y + v), at(x - u, y + v)];
  const Y = 6.6;
  const body = (p, y, h, color, slot = 'paint', top = color) => block(out, slot, p, y, h, color, top);
  body(plan(2.9, 4.1), 4, Y + 2.7, OLIVE);
  if (detail > 0) block(out, 'concrete', plan(3.4, 4.6), Y + 2.7, Y + 2.95, PATH2, TAR);
  body(plan(2.1, 2.7, 0, 0.4), Y + 2.9, Y + 5.5, YELLOW);
  if (detail > 0) block(out, 'concrete', plan(2.5, 3.1, 0, 0.4), Y + 5.45, Y + 5.7, YELLOW, PATH2);
  // Yellow ventilators of the bunker under the mound.
  if (detail > 0) for (const [x, z] of [[51.4, -19.6], [54.2, -19.4], [57.2, -19.2], [61.6, -17.6], [55.8, -15.6], [57.2, -11.8]]) { const y = ground(x, z); box(out, 'paint', [x - 0.8, y - 0.6, z - 0.8], [x + 0.8, y + 1.3, z + 0.8], YELLOW); }
  if (detail < 2) return;
  const rail = (u, v, y, x = 0, w = 0) => {
    const p = plan(u, v, x, w);
    p.forEach((s, i) => {
      const e = p[(i + 1) % 4];
      beam(out, 'dark', [s[0], y + 1.05, s[1]], [e[0], y + 1.05, e[1]], 0.07, 0.07, IRON);
      if (detail === 3) beam(out, 'dark', [s[0], y + 0.55, s[1]], [e[0], y + 0.55, e[1]], 0.05, 0.05, IRON);
      const n = detail === 3 ? 4 : 2;
      for (let k = 0; k < n; k++) { const q = [s[0] + ((e[0] - s[0]) * k) / n, s[1] + ((e[1] - s[1]) * k) / n]; beam(out, 'dark', [q[0], y - 0.05, q[1]], [q[0], y + 1.05, q[1]], 0.06, 0.06, IRON); }
    });
  };
  rail(3.3, 4.5, Y + 2.95);
  rail(2.4, 3, Y + 5.7, 0, 0.4);
  // Bands of windows.
  const glaze = (u, v, x, w, y0, y1) => {
    const p = plan(u, v, x, w);
    p.forEach((s, i) => {
      const e = p[(i + 1) % 4],
        F = wallFace(s, e),
        G = wallFace(e, s),
        L = Math.hypot(e[0] - s[0], e[1] - s[1]);
      const mid = F.P(L / 2, 0, 1),
        use = Math.hypot(mid[0] - c[0], mid[2] - c[1]) > Math.hypot((s[0] + e[0]) / 2 - c[0], (s[1] + e[1]) / 2 - c[1]) ? F : G;
      const n = Math.round(L / 1.35);
      for (let k = 0; k < n; k++) flat(out, 'dark', use, ((k + 0.18) * L) / n, ((k + 0.82) * L) / n, y0, y1, 0.07, GLASS);
    });
  };
  glaze(2.9, 4.1, 0, 0, Y + 1.2, Y + 2.2);
  glaze(2.1, 2.7, 0, 0.4, Y + 4, Y + 5);
  for (const [u, v, h] of [[-1.6, -2, 12.5], [1.6, -1.4, 11.4], [0.6, 2.4, 9]]) { const p = at(u, v); beam(out, 'dark', [p[0], Y + 5.6, p[1]], [p[0], Y + h, p[1]], 0.1, 0.1, PATH2); }
  // Its brick chimney.
  box(out, 'brick', [49, 4, -9.4], [50.1, 9.4, -8.3], BRICK);
}
function paths(out, detail) {
  if (detail < 2) return;
  ribbon(out, detail, [[-43.8, -11.2], [-44.2, -30.5], [-43, -34.4], [-39.5, -35.6], [-32.5, -35.4], [-29.8, -33.8], [-28.2, -26], [-27.7, -16.8]], 1.7, PATH, WALK);
  ribbon(out, detail, [[-52, -5.2], [-47, -5.8], [-44.6, -8], [-43.8, -11.2]], 1.6, PATH, WALK - 0.01);
  // The concrete gun platform of the west salient.
  facing(out, 'concrete', [[-63, -7], [-52.4, -8.6], [-52.4, -1.6], [-58.9, -0.4], [-60.6, 5], [-69, 7]].map(([x, z]) => [x, WALK + 0.09, z]), [0, 1, 0], PATH2);
  facing(out, 'concrete', [[-69, 7], [-60.6, 5], [-52.6, 14.4], [-59.2, 15.9]].map(([x, z]) => [x, WALK + 0.09, z]), [0, 1, 0], PATH2);
  ribbon(out, detail, [[-46.5, 20.4], [-42, 18.2], [-37, 18], [-32.5, 20.6], [-30, 26], [-27.4, 28.8], [-20, 29.8], [-12, 30.2], [-9.6, 28.6], [-7, 24.6], [-3, 22.4], [4, 22], [7.4, 23.4], [11, 26.2]], 1.7);
  ribbon(out, detail, [[27.5, 25.8], [35, 19.5], [42, 12.4], [44, 10.6], [40.6, 7.4], [38.6, -1], [38.4, -9]], 1.7);
  ribbon(out, detail, [[40, -3], [51, -3.6]], 1.5);
  ribbon(out, detail, [[3.6, 21.5], [5.8, 14], [5.6, 7], [0.5, 4.6]], 1.3, PAVE);
  // The round lookout beside the hollow.
  const n = detail === 3 ? 14 : 8;
  lathe(out, 'concrete', [37.6, -15.4], [[2.6, 3.4, 3.4], [WALK + 0.16, 3.4, 3.4]], n, PATH2);
}

function build(out, detail) {
  earth(out, detail);
  scarps(out, detail);
  parapets(out, detail);
  parade(out, detail);
  bombproof(out, detail);
  batteries(out, detail);
  flag(out, detail);
  post(out, detail);
  weapons(out, detail);
  paths(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['paint', 'dark', 'concrete', 'brick', 'turf'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
