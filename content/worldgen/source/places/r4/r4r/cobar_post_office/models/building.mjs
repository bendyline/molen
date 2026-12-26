/**
 * Cobar Post Office, New South Wales: a tall gabled postal hall of red brick (1885, office of James Barnet) behind a
 * parapeted screen of 1899 and 1907-09 (Walter Vernon) with a rendered arched frontispiece, a projecting room on the
 * left and an open porch for post boxes under a wide white arch on the right. At the back the postmaster's residence of
 * 1892; on the right the low link towards the council chambers.
 *
 * Frame (footprint.json): origin at the story's point, +Z towards Linsley Street (east), +X along the street (north),
 * Y = 0 the pavement at the foot of the arched porch. The front, the hall and its roof were fitted to five photographs
 * together, with the mapped length of the front for scale; brick courses come out at 84 to 86 mm. The residence follows
 * the mapped outline, its heights are estimates.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { write } from './letters.mjs';
import { DOWN, SIDES, TAU, UP, arch, block, dash, face, flat, frame, looking, mix, mould, outOf, pick, range, rod, shift, strip, stud, stud2, wall, wallTo } from './parts.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.9 },
  render: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.55 },
  base: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.9 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const BRICK = rgb('a85a3d'),
  BROWN = rgb('9a5538'),
  CREAM = rgb('e3dac2'),
  SHADE = rgb('cfc6ae'),
  BLUE = rgb('86a5cc'),
  ROOF = rgb('b6c1c3'),
  MAROON = rgb('592b27'),
  WHITE = rgb('ecebe4'),
  LETTER = rgb('3b2a26'),
  DOOR = rgb('40353c'),
  GLASS = rgb('323840'),
  MESH = rgb('8d9196'),
  LOCKER = rgb('25272b'),
  CABINET = rgb('b0aa94'),
  FLOOR = rgb('a9a49a'),
  RED = rgb('b8351f'),
  TIMBER = rgb('b98d55');

const FOOT = -1.4,
  /** Heights of the screen: string course and parapet, foot and top; thin string, sills. */
  S0 = 3.41,
  S1 = 3.76,
  P0 = 4.19,
  P1 = 4.35,
  SILL = 0.9,
  HEAD = 3.03;
/** The hall: x of its end walls, z of its long walls, eaves and ridge. */
const HALL = { x0: -13.05, x1: 5.5, z0: 7.6, z1: 16.55, zr: 12.08, eave: 4.76, ridge: 7.5, over: 0.52, verge: 0.47 };
/** The plan of the screen from its back left corner round the front to its back right corner. */
const SCREEN = [[-12.45, 16.55], [-12.45, 21], [-8.72, 21], [-8.72, 19.07], [-6.68, 19.07], [-6.68, 19.28], [-4.2, 19.28], [-4.2, 19.07], [-1.79, 19.07], [-1.79, 19.21], [1.29, 19.21], [1.29, 19.1], [5.5, 19.1], [5.5, 16.55]];
const MID = -5.44;

/** A tall window behind a white diamond mesh. */
function meshed(out, d, F, u, half, y, Y) {
  if (d < 2) return flat(out, 'glass', F, u - half, u + half, y, Y, 0.03, MESH);
  const [a, b] = [u - half, u + half],
    G = shift(F, -0.12);
  reveal(out, F, a, b, y, Y, 0.12, BRICK, 'brick');
  flat(out, 'glass', G, a, b, y, Y, 0, d > 2 ? GLASS : MESH);
  const W = shift(F, -0.04);
  frame(out, 'render', W, a, b, y, Y, 0.04, d > 2 ? 0.031 : 0.02, WHITE);
  if (d < 3) return;
  // Each wire is cut at the frame.
  const step = 0.115,
    w = b - a,
    lean = 1.55;
  for (const s of SIDES)
    for (let c = y - w * lean; c < Y; c += step * lean) {
      const lo = Math.max(y, c),
        hi = Math.min(Y, c + w * lean);
      if (hi - lo < 0.02) continue;
      const at = (v) => (s > 0 ? a + (v - c) / lean : b - (v - c) / lean);
      dash(out, 'render', W, [at(lo), lo], [at(hi), hi], 0.007, s > 0 ? 0.006 : 0.012, WHITE);
    }
}
/** The four sides of an opening cut `deep` into a wall. */
function reveal(out, F, a, b, y, Y, deep, color, slot) {
  const line = [[a, y], [a, Y], [b, Y], [b, y]];
  strip(out, slot, F, line, line, 0, -deep, color);
  quad4(out, slot, F.P(a, y, 0), F.P(b, y, 0), F.P(b, y, -deep), F.P(a, y, -deep), color);
}
/** A double-hung window: `up` [uprights, cross bars] in the upper sash, a single pane or as many below. */
function sash(out, d, F, u, half, y, Y, { up = [2, 2], low = [0, 0], mid = 0.51, deep = 0.13, slot = 'brick', tint = BRICK, near = false } = {}) {
  const [a, b] = [u - half, u + half];
  if (d < 2) return d || !near ? flat(out, 'glass', F, a, b, y, Y, 0.03, GLASS) : null;
  const G = shift(F, -deep);
  reveal(out, F, a, b, y, Y, deep, tint, slot);
  flat(out, 'glass', G, a, b, y, Y, 0, GLASS);
  frame(out, 'render', G, a, b, y, Y, 0.06, d > 2 ? 0.05 : 0.02, CREAM);
  const m = mix(y, Y, mid);
  (d > 2 ? stud : flat2)(out, 'render', G, a + 0.05, b - 0.05, m - 0.035, m + 0.035, 0, 0.045, CREAM, { bottom: true });
  for (const [[p, q], r, s] of [[up, m, Y], [low, y, m]]) {
    for (const i of range(p)) { const v = mix(a + 0.05, b - 0.05, (i + 1) / (p + 1)); flat(out, 'render', G, v - 0.014, v + 0.014, r + 0.03, s - 0.05, 0.022, CREAM); }
    for (const i of range(q)) { const v = mix(r, s, (i + 1) / (q + 1)); flat(out, 'render', G, a + 0.05, b - 0.05, v - 0.014, v + 0.014, 0.026, CREAM); }
  }
}
const flat2 = (out, slot, F, a, b, y, Y, d0, d1, color) => flat(out, slot, F, a, b, y, Y, d1, color);
const hole = (u, half, low, top) => ({ u, half, low, spring: top, kind: 'flat', rise: 0 });
const cut = (d, holes) => (d > 1 ? holes.map((h) => hole(...h)) : []);

/** The walls of the screen, front and sides, with what is let into them. */
function screen(out, d) {
  const F = (z) => looking.front(z),
    put = (G, a, b, y, Y, holes = [], color = BRICK, slot = 'brick') => wall(out, slot, G, a, b, y, Y, cut(d, holes), color);
  // Projecting room on the left: blank front, a window in its inner side, two in its outer side.
  put(F(21), -12.45, -8.72, FOOT, S0);
  const inner = [-19.57, 0.34, SILL, HEAD];
  put(looking.right(-8.72), -21, -19.07, FOOT, S0, [inner]);
  meshed(out, d, looking.right(-8.72), ...inner);
  const outer = [[17.3, 0.42, SILL, HEAD - 0.1], [19.2, 0.42, SILL, HEAD - 0.1]],
    L = looking.left(-12.45);
  put(L, 16.55, 21, FOOT, S0, outer);
  for (const h of outer) sash(out, d, L, ...h, { up: [1, 1], low: [1, 0] });
  // The bays either side of the frontispiece, rendered below the sills.
  for (const [a, b, w] of [[-8.72, -6.68, [-7.8, 0.315, SILL, HEAD]], [-4.2, -1.79, [-2.97, 0.31, SILL, HEAD]]]) {
    put(F(19.07), a, b, SILL - 0.18, S0, [w]);
    flat(out, 'render', F(19.07), a, b, FOOT, SILL - 0.18, 0, CREAM);
    meshed(out, d, F(19.07), ...w);
  }
  const east = [-0.31, 0.32, SILL, HEAD];
  put(F(19.21), -1.79, 1.29, FOOT, S0, [east]);
  meshed(out, d, F(19.21), ...east);
  for (const [x, a, b, k] of [[-1.79, 19.07, 19.21, -1], [1.29, 19.1, 19.21, 1]]) face(out, 'brick', [[x, FOOT, a], [x, FOOT, b], [x, S0, b], [x, S0, a]], [k, 0, 0], BRICK);
  porch(out, d);
  trims(out, d);
  frontispiece(out, d);
}

/** The bay with the open porch: its arch, the room behind it and the window on the right side. */
function porch(out, d) {
  const F = looking.front(19.1),
    R = looking.right(5.5),
    A = { u: 3.36, half: 1.21, low: 0.03, spring: 1.74, kind: 'round' },
    steps = pick(d, 2, 4, 6, 10),
    side = [-17.57, 0.42, SILL, HEAD];
  wall(out, 'brick', F, 1.29, 5.5, FOOT, S0, [A], BRICK, { steps });
  wall(out, 'brick', R, -19.1, -16.55, FOOT, S0, cut(d, [side]), BRICK);
  sash(out, d, R, ...side, { mid: 0.5 });
  if (d > 1) stud(out, 'render', R, -18.1, -17.04, SILL - 0.2, SILL, 0, 0.09, CREAM, { bottom: true });
  // White archivolt and jambs.
  const line = arch(A, steps),
    wide = arch({ ...A, half: 1.56, rise: 1.56, low: 1.74 }, steps),
    head = line.slice(1, -1);
  strip(out, 'render', F, wide, head, 0.02, 0.02, CREAM);
  if (d > 1) strip(out, 'render', F, wide, wide, 0, 0.02, CREAM);
  strip(out, 'render', F, line, line, 0.02, -0.36, CREAM);
  // The room: rendered walls, black post boxes, steel cabinets.
  const [x0, x1, z0, z1, top] = [1.65, 5.14, 16.6, 18.74, 3.3],
    back = looking.front(z0),
    left = looking.right(x0),
    right = looking.left(x1);
  flat(out, 'render', back, x0, x1, 0, top, 0, CREAM);
  flat(out, 'render', left, -z1, -z0, 0, top, 0, SHADE);
  flat(out, 'render', right, z0, z1, 0, top, 0, SHADE);
  face(out, 'render', [[x0, top, z0], [x1, top, z0], [x1, top, z1], [x0, top, z1]], DOWN, SHADE);
  face(out, 'base', [[x0, 0.03, z0], [x1, 0.03, z0], [x1, 0.03, z1], [x0, 0.03, z1]], UP, FLOOR);
  face(out, 'base', [[2.15, 0.03, z1], [4.57, 0.03, z1], [4.57, 0.03, 19.12], [2.15, 0.03, 19.12]], UP, FLOOR);
  flat(out, 'base', F, 2.1, 4.62, FOOT, 0.03, 0.02, FLOOR);
  for (const s of SIDES) face(out, 'render', [[3.36 + s * 1.2, 0, z1], [s < 0 ? x0 : x1, 0, z1], [s < 0 ? x0 : x1, top, z1], [3.36 + s * 1.2, top, z1]], [0, 0, -1], SHADE);
  if (d > 1) face(out, 'render', [[2.16, 2.9, z1], [4.56, 2.9, z1], [4.56, top, z1], [2.16, top, z1]], [0, 0, -1], SHADE);
  const boxes = (G, a, b) => {
    if (d < 2) return flat(out, 'dark', G, a, b, 0.72, 1.92, 0.04, LOCKER);
    stud(out, 'dark', G, a, b, 0.72, 1.92, 0, 0.05, LOCKER, { bottom: true });
    if (d < 3) return;
    for (const i of range(11)) flat(out, 'render', G, a, b, 0.72 + 0.109 * (i + 0.5), 0.723 + 0.109 * (i + 0.5), 0.053, MESH);
  };
  boxes(back, 1.9, 5.05);
  boxes(right, 16.75, 18.6);
  if (d > 0) block(out, 'dark', x0, 17.4, x0 + 0.42, 18.6, 0.03, 1.27, CABINET);
  if (d > 1) {
    boxes(left, -17.38, -16.75);
    sash(out, 2, shift(left, 0.1), -17.97, 0.32, 1.95, 2.97, { up: [2, 0], low: [2, 0], deep: 0.09, slot: 'render', tint: CREAM });
    for (const i of [1, 2]) flat(out, 'dark', looking.right(x0 + 0.42), -18.6 + 0.4 * i - 0.008, -18.6 + 0.4 * i + 0.008, 0.1, 1.2, 0.004, SHADE);
  }
}

/** Mouldings swept round the screen: plinths, sill courses, strings, parapet and its cap. */
function trims(out, d) {
  const path = SCREEN,
    run = (ring, rows, color, slot = 'render') => mould(out, slot, ring, rows, color, { closed: false });
  if (d === 0) {
    run(path, [[0.04, S0], [0.17, S0 + 0.19]], CREAM);
    run(path, [[0.17, S0 + 0.19], [0.15, S1]], CREAM);
  } else if (d === 1) run(path, [[0, S0], [0.12, S0 + 0.18], [0.12, S0 + 0.26, BLUE], [0.18, S1], [0, S1 + 0.02]], CREAM);
  else run(path, d > 2 ? [[0, S0], [0.03, S0], [0.035, S0 + 0.05], [0.055, S0 + 0.055], [0.075, S0 + 0.1], [0.12, S0 + 0.16], [0.135, S0 + 0.19], [0.115, S0 + 0.19], [0.115, S0 + 0.265, BLUE], [0.15, S0 + 0.27], [0.175, S0 + 0.3], [0.175, S1 - 0.01], [0, S1 + 0.02]] : [[0, S0], [0.035, S0 + 0.01], [0.055, S0 + 0.055], [0.13, S0 + 0.19], [0.115, S0 + 0.19], [0.115, S0 + 0.265, BLUE], [0.17, S0 + 0.28], [0.175, S1 - 0.01], [0, S1 + 0.02]], CREAM);
  // The parapet: brick outside and in, a cap that stops at the roundel of the frontispiece.
  const inner = [[-12.19, path[0][1]], [-12.19, 20.74], [-8.98, 20.74], [-8.98, 18.81], [5.24, 18.81], [5.24, path.at(-1)[1]]];
  mould(out, 'brick', path, [[0, S0], [0, P0 + 0.02]], BRICK, { closed: false });
  mould(out, 'brick', inner, [[0, 3.6], [0, P1]], BRICK, { closed: false });
  const rows = pick(d, [[0.05, P0], [0.07, P1]], [[0, P0], [0.05, P0], [0.07, P1]], [[0, P0], [0.03, P0], [0.07, P0 + 0.09], [0.07, P1]], [[0, P0], [0.03, P0], [0.035, P0 + 0.04], [0.06, P0 + 0.06], [0.07, P0 + 0.1], [0.07, P1 - 0.01], [0.055, P1]]),
    lefts = [...path.slice(0, 6), [MID - 0.6, 19.28]],
    rights = [[MID + 0.6, 19.28], ...path.slice(6)];
  for (const p of [lefts, rights]) mould(out, 'render', p, rows, CREAM, { closed: false });
  if (d > 1) for (const s of SIDES) face(out, 'render', [[MID + s * 0.6, P0, 19.28], [MID + s * 0.6, P0, 19.31], [MID + s * 0.6, P1, 19.35], [MID + s * 0.6, P1, 19.28]], [-s, 0, 0], CREAM);
  // Tops of the parapet walls.
  const top = (x0, z0, x1, z1) => face(out, 'render', [[x0, P1, z0], [x1, P1, z0], [x1, P1, z1], [x0, P1, z1]], UP, CREAM);
  top(-12.51, 16.55, -12.19, 21.06);
  top(-12.19, 20.74, -8.98, 21.06);
  top(-8.98, 18.81, -8.66, 21.06);
  top(-8.66, 18.81, -6.68, 19.13);
  top(-4.2, 18.81, -1.79, 19.13);
  top(-1.79, 18.81, 1.35, 19.27);
  top(1.35, 18.81, 5.24, 19.16);
  top(5.24, 16.55, 5.56, 19.16);
  // Low roof of the front rooms behind the parapet.
  face(out, 'roof', [[-12.3, 3.98, 16.55], [5.4, 3.98, 16.55], [5.4, 3.72, 18.95], [-12.3, 3.72, 18.95]], UP, ROOF);
  face(out, 'roof', [[-12.3, 3.72, 18.95], [-8.85, 3.72, 18.95], [-8.85, 3.64, 20.9], [-12.3, 3.64, 20.9]], UP, ROOF);
  if (d === 0) return;
  // Thin string of the projecting room, sill courses, plinths.
  run(path.slice(0, 3), [[0, 2.96], [0.035, 2.96], [0.035, 3.05], [0, 3.06]], CREAM);
  run([[-8.72, 21], [-8.72, 19.95]], [[0, 2.96], [0.035, 2.96], [0.035, 3.05], [0, 3.06]], CREAM);
  const sill = [[0, SILL - 0.18], [0.07, SILL - 0.18], [0.07, SILL - 0.01], [0, SILL]],
    foot = (y, w = 0.05) => [[w, FOOT], [w, y - 0.02], [0, y]];
  run([[-12.45, 20.95], [-12.45, 21], [-8.72, 21], [-8.72, 19.07], [-6.68, 19.07]], sill, CREAM);
  run([[-4.2, 19.07], [-1.79, 19.07], [-1.79, 19.21], [1.29, 19.21], [1.29, 19.1]], sill, CREAM);
  if (d > 1) for (const u of [17.3, 19.2]) stud(out, 'render', looking.left(-12.45), u - 0.54, u + 0.54, SILL - 0.18, SILL, 0, 0.08, CREAM, { bottom: true });
  run(path.slice(0, 4), foot(0.07), CREAM, 'base');
  run([[-1.79, 19.07], [-1.79, 19.21], [1.29, 19.21], [1.29, 19.1]], foot(0.12, 0.04), CREAM, 'base');
  run([[1.29, 19.1], [2.13, 19.1]], foot(0.14), CREAM, 'base');
  run([[4.59, 19.1], [5.5, 19.1], [5.5, 16.55]], foot(0.14), CREAM, 'base');
  if (d < 2) return;
  for (const [x, z] of [[2.13, -1], [4.59, 1]]) face(out, 'base', [[x, FOOT, 19.1], [x, FOOT, 19.15], [x, 0.12, 19.15], [x, 0.14, 19.1]], [-z, 0, 0], CREAM);
  // Rainwater pipes with their heads, the vents.
  for (const [x, z] of [[-1.92, 19.15], [1.4, 19.19]]) {
    rod(out, 'dark', [x, 0.02, z], [x, 3.4, z], 0.05, 0.05, MAROON);
    const G = shift(looking.front(z), 0);
    stud(out, 'dark', G, x - 0.11, x + 0.11, 2.72, 2.95, -0.09, 0.11, MAROON, { bottom: true });
  }
  if (d < 3) return;
  for (const [G, u, y, w] of [[looking.front(21), -11.75, 3.28, 0.23], [looking.front(21), -9.4, 3.28, 0.23], [looking.front(21.05), -10.73, -0.13, 0.26], [looking.front(19.21), -0.9, 0.3, 0.2], [looking.right(-8.72), -20.2, 0.18, 0.2]]) flat(out, 'dark', G, u - w / 2, u + w / 2, y - 0.07, y + 0.07, 0.008, LOCKER);
}

/** A roundel: rows of [radius, how far it stands out], from the rim to the middle. */
function roundel(out, F, u, y, rows, n, color) {
  const at = (i, r, q) => F.P(u + r * Math.cos((i / n) * TAU), y + r * Math.sin((i / n) * TAU), q);
  for (const i of range(n)) {
    for (let j = 0; j + 1 < rows.length; j++) {
      const [[r, p], [s, q]] = [rows[j], rows[j + 1]];
      if (s < 1e-6) face(out, 'render', [at(i, r, p), at(i + 1, r, p), F.P(u, y, q)], outOf(F), j % 2 ? SHADE : color);
      else quad4(out, 'render', at(i, r, p), at(i + 1, r, p), at(i + 1, s, q), at(i, s, q), color);
    }
  }
}

/** The rendered frontispiece with the arched door, the name and postcode, and the brick gable with its roundel. */
function frontispiece(out, d) {
  const z = 19.28,
    F = looking.front(z),
    [a, b] = [-6.68, -4.2],
    c = -5.42,
    A = { u: c, half: 0.73, low: -0.02, spring: 1.875, kind: 'round' },
    steps = pick(d, 1, 2, 4, 8);
  wall(out, 'render', F, a, b, FOOT, S0, d > 0 ? [A] : [], CREAM, { steps });
  for (const [x, k] of [[a, -1], [b, 1]]) face(out, 'render', [[x, FOOT, 19.07], [x, FOOT, z], [x, S0, z], [x, S0, 19.07]], [k, 0, 0], CREAM);
  if (d === 0) flat(out, 'dark', F, c - 0.58, c + 0.58, 0, 2.17, 0.03, DOOR);
  else {
    // A shallow arched recess, and the door set deeper in it.
    const line = arch(A, steps),
      G = shift(F, -0.1),
      H = shift(F, -0.32);
    strip(out, 'render', F, line, line, 0, -0.1, SHADE);
    wall(out, 'render', G, c - 0.73, c + 0.73, -0.02, 2.62, [hole(c, 0.58, -0.02, 2.17)], CREAM);
    reveal(out, G, c - 0.58, c + 0.58, -0.02, 2.17, 0.22, SHADE, 'render');
    flat(out, 'dark', H, c - 0.58, c + 0.58, -0.02, 2.17, 0, DOOR);
    if (d > 2) {
      flat(out, 'dark', H, c - 0.008, c + 0.008, 0, 2.15, 0.006, LOCKER);
      for (const s of SIDES) for (const [p, q] of [[0.15, 0.85], [1.0, 2.0]]) frame(out, 'dark', H, c + s * 0.3 - 0.2, c + s * 0.3 + 0.2, p, q, 0.025, 0.015, LOCKER);
    }
    // Archivolt in two steps, imposts, pilaster strips, keystone.
    const ring = (r) => arch({ ...A, half: r, rise: r, low: 1.875 }, steps);
    strip(out, 'render', F, ring(0.915), ring(0.83), 0.07, 0.07, CREAM);
    strip(out, 'render', F, ring(0.915), ring(0.915), 0, 0.07, CREAM);
    if (d > 1) {
      strip(out, 'render', F, ring(0.83), ring(0.83), 0.07, 0.035, SHADE);
      strip(out, 'render', F, ring(0.83), ring(0.735), 0.035, 0.035, CREAM);
      strip(out, 'render', F, ring(0.735), ring(0.735), 0.035, 0, SHADE);
      for (const s of SIDES) {
        const u = c + s * 0.855;
        stud(out, 'render', F, u - 0.15, u + 0.15, 1.8, 1.88, 0, 0.12, CREAM, { bottom: true });
        stud(out, 'render', F, u - 0.12, u + 0.12, 1.73, 1.8, 0, 0.09, CREAM, { bottom: true, top: false });
        stud(out, 'render', F, u - 0.1, u + 0.1, -0.4, 1.73, 0, 0.03, CREAM, { top: false });
      }
      const key = [[-0.12, 2.56], [0.12, 2.56], [0.18, 2.88], [-0.18, 2.88]];
      face(out, 'render', key.map(([u, y]) => F.P(c + u, y, 0.1)), outOf(F), CREAM);
      for (const [i, n] of [[0, [0, -1, 0]], [1, [1, 0, 0]], [2, UP], [3, [-1, 0, 0]]]) { const [p, q] = [key[i], key[(i + 1) % 4]]; face(out, 'render', [F.P(c + p[0], p[1], 0), F.P(c + q[0], q[1], 0), F.P(c + q[0], q[1], 0.1), F.P(c + p[0], p[1], 0.1)], n, CREAM); }
    }
  }
  if (d > 0) mould(out, 'render', [[a, 19.07], [a, z], [b, z], [b, 19.07]], [[0, 2.95], [0.03, 2.97], [0.045, 3.03], [0, 3.05]], CREAM, { closed: false });
  if (d > 1) {
    write(out, 'dark', F, 'COBAR 2835', MID - 0.01, 3.14, 0.215, 0.014, LETTER, { w: d > 2 ? 0.034 : 0.04, wide: 2.24 });
    write(out, 'dark', looking.front(19.07), 'POST', -7.74, 3.12, 0.23, 0.014, LETTER, { w: 0.036, wide: 1.06 });
    write(out, 'dark', looking.front(19.07), 'OFFICE', -3.17, 3.12, 0.23, 0.014, LETTER, { w: 0.036, wide: 1.36 });
  }
  // The gable over the string course: its top line is flat at the shoulders and swells to the middle.
  const half = 1.24,
    curve = pick(d, [[1, 0], [0, 0.24]], [[1, 0], [0.75, 0.03], [0, 0.24]], [[1, 0], [0.76, 0.01], [0.42, 0.16], [0, 0.24]], [[1, 0], [0.78, 0.005], [0.66, 0.035], [0.52, 0.1], [0.36, 0.175], [0.18, 0.225], [0, 0.24]]),
    line = (grow, up) => [...curve.map(([u, y]) => [MID - u * (half + grow), 4.8 + up + y]), ...curve.slice(0, -1).reverse().map(([u, y]) => [MID + u * (half + grow), 4.8 + up + y])],
    [low, high] = [line(0, 0), line(0.08, 0.13)],
    thick = 0.3;
  for (let i = 0; i + 1 < low.length; i++) {
    const [p, q] = [low[i], low[i + 1]],
      [r, s] = [high[i], high[i + 1]];
    face(out, 'brick', [F.P(p[0], S1, 0), F.P(q[0], S1, 0), F.P(...q, 0), F.P(...p, 0)], [0, 0, 1], BRICK);
    face(out, 'brick', [F.P(p[0], 3.6, -thick), F.P(q[0], 3.6, -thick), F.P(...q, -thick), F.P(...p, -thick)], [0, 0, -1], BRICK);
    // The cap: a cove, a face and a top.
    face(out, 'render', [F.P(...p, 0), F.P(...q, 0), F.P(s[0], s[1] - 0.06, 0.08), F.P(r[0], r[1] - 0.06, 0.08)], [0, 0, 1], CREAM);
    face(out, 'render', [F.P(r[0], r[1] - 0.06, 0.08), F.P(s[0], s[1] - 0.06, 0.08), F.P(...s, 0.08), F.P(...r, 0.08)], [0, 0, 1], CREAM);
    face(out, 'render', [F.P(...r, 0.08), F.P(...s, 0.08), F.P(...s, -thick - 0.04), F.P(...r, -thick - 0.04)], UP, CREAM);
    face(out, 'render', [F.P(...r, -thick - 0.04), F.P(...s, -thick - 0.04), F.P(...q, -thick), F.P(...p, -thick)], [0, 0, -1], CREAM);
  }
  for (const [i, k] of [[0, -1], [low.length - 1, 1]]) {
    const [p, r] = [low[i], high[i]];
    face(out, 'brick', [F.P(p[0], 3.6, 0), F.P(p[0], 3.6, -thick), F.P(...p, -thick), F.P(...p, 0)], [k, 0, 0], BRICK);
    face(out, 'render', [F.P(...p, 0), F.P(...p, -thick), F.P(r[0], r[1] - 0.06, -thick - 0.04), F.P(r[0], r[1] - 0.06, 0.08)], [k, 0, 0], CREAM);
    face(out, 'render', [F.P(r[0], r[1] - 0.06, 0.08), F.P(r[0], r[1] - 0.06, -thick - 0.04), F.P(...r, -thick - 0.04), F.P(...r, 0.08)], [k, 0, 0], CREAM);
  }
  roundel(out, F, MID, 4.36, pick(d, [[0.54, 0.05], [0, 0.03]], [[0.54, 0.02], [0.52, 0.1], [0.4, 0.08], [0, 0.03]], [[0.54, 0], [0.54, 0.07], [0.49, 0.11], [0.43, 0.1], [0.36, 0.045], [0, 0.03]], [[0.54, 0], [0.54, 0.07], [0.52, 0.1], [0.47, 0.115], [0.43, 0.1], [0.41, 0.07], [0.37, 0.045], [0.35, 0.03], [0.3, 0.035], [0, 0.02]]), pick(d, 8, 12, 24, 40), CREAM);
}

/** The board over the pavement: AUSTRALIA POST on both sides of a red box on an arm. */
function sign(out, d) {
  if (d === 0) return;
  const [y, Y, z0, z1] = [2.71, 3.07, 19.32, 21.24],
    F = looking.right(1.62);
  stud2(out, 'dark', F, -z1, -z0, y, Y, 0.16, WHITE, true);
  for (const k of SIDES) {
    const G = k > 0 ? looking.right(1.7) : looking.left(1.54),
      [a, b] = k > 0 ? [-z1, -z0] : [z0, z1];
    flat(out, 'dark', G, a + 0.03, b - 0.03, y + 0.03, Y - 0.03, 0.006, RED);
    if (d < 2) continue;
    write(out, 'render', G, 'POST', a + 1.02, y + 0.09, 0.15, 0.012, WHITE, { w: 0.038, wide: 0.78 });
    const n = pick(d, 0, 0, 10, 18),
      at = (i) => G.P(a + 0.36 + 0.115 * Math.cos((i / n) * TAU), y + 0.18 + 0.115 * Math.sin((i / n) * TAU), 0.012);
    for (const i of range(n)) face(out, 'render', [at(i), at(i + 1), G.P(a + 0.36, y + 0.18, 0.012)], outOf(G), WHITE);
    flat(out, 'dark', G, a + 0.35, a + 0.385, y + 0.09, y + 0.27, 0.018, RED);
    if (d > 2) write(out, 'render', G, 'AUSTRALIA', a + 0.86, y + 0.265, 0.045, 0.012, WHITE, { w: 0.008, wide: 0.44 });
  }
  if (d > 1) {
    rod(out, 'dark', [1.62, 3.13, 19.1], [1.62, 3.13, 21.22], 0.028, 0.028, MAROON);
    stud(out, 'dark', looking.front(19.1), 1.55, 1.69, 2.98, 3.22, 0, 0.03, MAROON, { bottom: true });
  }
}

/** The postal hall: end gables with bargeboards, high windows, the long corrugated roof and its chimney. */
function hall(out, d) {
  const { x0, x1, z0, z1, zr, eave, ridge, over, verge } = HALL,
    [ze, zb] = [z1 + over, z0 - over],
    slope = (ridge - eave) / (ze - zr),
    roofAt = (z) => ridge - Math.abs(z - zr) * slope,
    under = 0.12,
    top = (z) => roofAt(z) - under + 0.02;
  const L = looking.left(x0),
    R = looking.right(x1),
    line = (F, s) => (s < 0 ? [[z0, top(z0)], [zr, top(zr)], [z1, top(z1)]] : [[-z1, top(z1)], [-zr, top(zr)], [-z0, top(z0)]]);
  const south = [[9.4, 0.42, 3.6, 4.42], [11.8, 0.42, 3.6, 4.42], [14.2, 0.42, 3.6, 4.42]],
    lower = [[9.5, 0.5, 0.02, 2.7], [12, 0.5, 0.88, 2.7], [14.3, 0.5, 0.88, 2.7]],
    north = [[-13.8, 0.42, 3.8, 4.55], [-10.3, 0.42, 3.8, 4.55]];
  wallTo(out, 'brick', L, FOOT, line(L, -1), cut(d, [...south, ...lower]), BRICK);
  wallTo(out, 'brick', R, FOOT, line(R, 1), cut(d, north), BRICK);
  flat(out, 'brick', looking.front(z1), x0, x1, FOOT, top(z1), 0, BRICK);
  flat(out, 'brick', looking.back(z0), -x1, -x0, FOOT, top(z0), 0, BRICK);
  for (const h of south) sash(out, d, L, ...h, { up: [0, 0], low: [0, 0], mid: 0.5 });
  for (const h of north) sash(out, d, R, ...h, { up: [0, 0], low: [0, 0], mid: 0.5 });
  lower.forEach((h, i) => {
    if (i) return sash(out, d, L, ...h, { up: [1, 0], low: [1, 0], mid: 0.5 });
    if (d < 2) return d ? flat(out, 'dark', L, h[0] - h[1], h[0] + h[1], h[2], h[3], 0.03, DOOR) : null;
    reveal(out, L, h[0] - h[1], h[0] + h[1], h[2], h[3], 0.15, BRICK, 'brick');
    flat(out, 'dark', shift(L, -0.15), h[0] - h[1], h[0] + h[1], h[2], h[3], 0, DOOR);
  });
  if (d > 1) {
    for (const [F, list] of [[L, [...south, lower[1], lower[2]]], [R, north]]) for (const [u, h, y] of list) stud(out, 'render', F, u - h - 0.08, u + h + 0.08, y - 0.13, y, 0, 0.07, CREAM, { bottom: true });
    stud(out, 'render', L, 10.6, 15.3, 3.13, 3.3, 0, 0.05, SHADE, { bottom: true });
    stud(out, 'base', L, z0, z1, FOOT, 0, 0, 0.05, CREAM);
  }
  // Roof: two slopes, soffit, gutters; ridge capping and lap of the sheets.
  const [a, b] = [x0 - verge, x1 + verge];
  for (const [e, k] of [[ze, 1], [zb, -1]]) {
    const y = roofAt(e);
    face(out, 'roof', [[a, y, e], [b, y, e], [b, ridge, zr], [a, ridge, zr]], UP, ROOF);
    face(out, 'render', [[a, y - under, e], [b, y - under, e], [b, ridge - under, zr], [a, ridge - under, zr]], DOWN, SHADE);
    // Eaves board and gutter.
    const w = k > 0 ? z1 : z0;
    face(out, 'render', [[a, y - under - 0.12, e], [b, y - under - 0.12, e], [b, y, e], [a, y, e]], [0, 0, k], CREAM);
    if (d > 0) {
      face(out, 'render', [[a, y - under - 0.12, e], [b, y - under - 0.12, e], [b, y - under - 0.12, w], [a, y - under - 0.12, w]], DOWN, SHADE);
      const G = k > 0 ? looking.front(e) : looking.back(e),
        [p, q] = k > 0 ? [a, b] : [-b, -a];
      stud(out, 'dark', G, p, q, y - 0.1, y + 0.005, 0, 0.1, MAROON, { bottom: true });
    }
    if (d > 1) {
      const m = mix(e, zr, 0.5),
        s = 0.012;
      face(out, 'roof', [[a, roofAt(m) + s, m], [b, roofAt(m) + s, m], [b, roofAt(m + k * 0.03) + 0.001, m + k * 0.03], [a, roofAt(m + k * 0.03) + 0.001, m + k * 0.03]], [0, 1, k], SHADE);
    }
  }
  if (d > 1) rod(out, 'roof', [a, ridge + 0.02, zr], [b, ridge + 0.02, zr], 0.07, 0.07, ROOF);
  // Bargeboards: a deep board under each verge, cut square at the foot, with collar and king post.
  const deep = 0.36;
  for (const s of SIDES) {
    const x = s < 0 ? a : b,
      t = d > 0 ? 0.07 : 0,
      zs = [zb - 0.02, zr, ze + 0.02],
      up = (z) => roofAt(z) + 0.03,
      down = (z) => up(z) - deep;
    for (const [p, q] of [[zs[0], zs[1]], [zs[1], zs[2]]]) {
      for (const [xx, k] of d > 0 ? [[x + s * t * 0.5, s], [x - s * t * 0.5, -s]] : [[x, s]]) face(out, 'render', [[xx, down(p), p], [xx, down(q), q], [xx, up(q), q], [xx, up(p), p]], [k, 0, 0], CREAM);
      if (d > 0) {
        face(out, 'dark', [[x + s * t * 0.8, up(p), p], [x + s * t * 0.8, up(q), q], [x - s * t, up(q), q], [x - s * t, up(p), p]], UP, MAROON);
        face(out, 'render', [[x + s * t * 0.5, down(p), p], [x + s * t * 0.5, down(q), q], [x - s * t * 0.5, down(q), q], [x - s * t * 0.5, down(p), p]], DOWN, SHADE);
      }
    }
    if (d === 0) continue;
    for (const [z, k] of [[zs[0], -1], [zs[2], 1]]) face(out, 'render', [[x + s * t * 0.5, down(z) - 0.14, z], [x - s * t * 0.5, down(z) - 0.14, z], [x - s * t * 0.5, up(z), z], [x + s * t * 0.5, up(z), z]], [0, 0, k], CREAM);
    for (const [z, k] of [[zs[0], 1], [zs[2], -1]]) for (const n of SIDES) face(out, 'render', [[x + n * t * 0.5, down(z) - 0.14, z], [x + n * t * 0.5, down(z + k * 0.24), z + k * 0.24], [x + n * t * 0.5, down(z) + 0.01, z]], [n, 0, 0], CREAM);
    if (d < 2) continue;
    const G = s < 0 ? looking.left(x) : looking.right(x),
      c = -s * zr,
      half = (ridge - deep - 6.12) / slope + 0.12;
    stud2(out, 'render', G, c - half, c + half, 6.05, 6.2, 0.08, CREAM, true);
    stud2(out, 'render', G, c - 0.05, c + 0.05, 5.62, ridge - 0.3, 0.09, CREAM, true);
    // Curved brackets between the wall and the bargeboards' feet and the king post.
    const wallX = s < 0 ? x0 : x1,
      n = pick(d, 0, 0, 2, 5);
    for (const [z, y, h] of [[z1 - 0.14, roofAt(z1 - 0.14) - 0.2, 0.62], [z0 + 0.14, roofAt(z0 + 0.14) - 0.2, 0.62], [zr, 6.1, 0.72]]) {
      const pts = range(n + 1).map((i) => { const q = (i / n) * (Math.PI / 2); return [wallX + s * verge * (1 - Math.cos(q)), y - h + h * Math.sin(q)]; });
      for (const k of SIDES) for (const i of range(n)) face(out, 'render', [[wallX, y, z + k * 0.05], [pts[i][0], pts[i][1], z + k * 0.05], [pts[i + 1][0], pts[i + 1][1], z + k * 0.05]], [0, 0, k], CREAM);
      for (const i of range(n)) face(out, 'render', [[pts[i][0], pts[i][1], z - 0.05], [pts[i][0], pts[i][1], z + 0.05], [pts[i + 1][0], pts[i + 1][1], z + 0.05], [pts[i + 1][0], pts[i + 1][1], z - 0.05]], [s, -0.5, 0], SHADE);
    }
  }
  chimney(out, d, 5.08, zr, 6.7, 7.95, 9.2, 0.36, 0.5);
}
/** A rendered chimney: a broad base, a narrower shaft and a stepped head. */
function chimney(out, d, x, z, y, knee, top, w, l) {
  const box = (k, p, q, more) => block(out, 'render', x - w * k, z - l * k, x + w * k, z + l * k, p, q, CREAM, more);
  if (d < 2) {
    box(0.9, y, top - 0.36, { top: false });
    return box(1.12, top - 0.36, top, { bottom: d > 0 });
  }
  box(1, y, knee);
  box(0.8, knee, top - 0.44, { top: false });
  box(0.92, top - 0.44, top - 0.32, { bottom: true });
  box(1.08, top - 0.32, top - 0.14, { bottom: true });
  box(0.9, top - 0.14, top);
  if (d > 2) block(out, 'dark', x - w * 0.4, z - l * 0.6, x + w * 0.4, z + l * 0.6, top, top + 0.01, LOCKER);
}

/** The low link on the right: a rendered porch with two openings under a band of brick, on the hall's front line. */
function link(out, d) {
  const [a, b, z, zb] = [5.5, 9.08, 16.5, 7.7],
    F = looking.front(z),
    A = [5.85, 7.26, 0.1, 2.38],
    C = [7.76, 8.78, 0.1, 2.38];
  wall(out, 'render', F, a, b, FOOT, 2.9, [A, C].map(([p, q, y, Y]) => hole((p + q) / 2, (q - p) / 2, y, Y)), CREAM);
  flat(out, 'brick', F, a, b, 2.9, S1, 0, BROWN);
  const G = looking.right(b);
  flat(out, 'brick', G, -z, -zb, FOOT, S1, 0, BROWN);
  flat(out, 'brick', looking.back(zb), -b, -a, FOOT, S1, 0, BROWN);
  face(out, 'roof', [[a, S1, zb], [b, S1, zb], [b, S1, z], [a, S1, z]], UP, ROOF);
  const run = (rows) => mould(out, 'render', [[5.5, z], [b, z]], rows, CREAM, { closed: false });
  if (d === 0) run([[0.06, S0], [0.17, S1]]);
  else {
    run([[0, S0], [0.055, S0 + 0.055], [0.13, S0 + 0.19], [0.115, S0 + 0.265, BLUE], [0.175, S0 + 0.28], [0.175, S1], [0, S1 + 0.01]]);
    run([[0, 2.88], [0.05, 2.9], [0.07, 3.0], [0, 3.02]]);
  }
  // Behind the openings: a porch with post boxes, and a passage shut by a gate.
  const deep = 1.7;
  for (const [p, q, y, Y] of [A, C]) {
    reveal(out, F, p, q, y, Y, deep, SHADE, 'render');
    const H = shift(F, -deep);
    flat(out, 'render', H, p, q, y, Y, 0, SHADE);
    flat(out, 'dark', H, p + 0.03, q - 0.03, p < 6 ? 0.72 : 0.12, p < 6 ? 1.92 : 2.3, 0.03, LOCKER);
    if (d > 1) stud(out, 'render', shift(F, -0.5), p, q, Y - 0.2, Y, -0.2, 0, CREAM, { bottom: true, top: false });
  }
  if (d > 1) {
    const H = shift(F, -0.3);
    for (const i of range(pick(d, 0, 0, 6, 9))) { const u = mix(C[0] + 0.06, C[1] - 0.06, i / pick(d, 0, 0, 5, 8)); rod(out, 'dark', H.P(u, 0.12, 0), H.P(u, 1.9, 0), 0.012, 0.012, LOCKER); }
    for (const y of [0.3, 1.7]) rod(out, 'dark', H.P(C[0], y, 0), H.P(C[1], y, 0), 0.018, 0.018, LOCKER);
  }
  block(out, 'base', a, z - 0.1, b, z + 0.12, FOOT, 0.09, FLOOR);
  if (d > 0) block(out, 'base', 7.2, z + 0.1, b, 19.1, FOOT, 0.14, FLOOR);
}

/** The postmaster's residence behind the hall: a long block under its own roof, a verandah on the north side. */
function residence(out, d) {
  const [x0, x1, z0, z1] = [-11.7, 0.3, -5.6, 7.62],
    [top, eave, ridge, over] = [3.6, 3.42, 6.72, 0.5],
    m = (x0 + x1) / 2,
    half = (x1 - x0) / 2 + over;
  const L = looking.left(x0),
    R = looking.right(x1),
    Bk = looking.back(-8.05);
  const west = [[-3.9, 0.46, 0.85, 2.75], [-0.6, 0.46, 0.85, 2.75], [2.4, 0.46, 0.85, 2.75]],
    east = [[2.2, 0.48, 0.3, 2.75], [-0.9, 0.48, 0.3, 2.75], [-5.2, 0.48, 0.3, 2.75]],
    rear = [[8.4, 0.46, 0.85, 2.2], [3.4, 0.46, 0.85, 2.2]];
  wall(out, 'brick', L, z0, 3.8, FOOT, top, cut(d, west), BRICK);
  wall(out, 'brick', R, -z1, -z0, FOOT, top, cut(d, east), BRICK);
  for (const h of west) sash(out, d, L, ...h, { up: [1, 0], low: [1, 0], near: true });
  for (const h of east) sash(out, d, R, ...h, { up: [1, 0], low: [1, 0], near: true });
  // The recess by the hall, filled in with sheeting under a lean-to.
  flat(out, 'render', looking.left(-10.25), 3.8, z1, FOOT, 0.9, 0, SHADE);
  flat(out, d ? 'glass' : 'render', looking.left(-10.25), 3.8, z1, 0.9, 2.3, 0, d ? MESH : SHADE);
  flat(out, 'render', looking.left(-10.25), 3.8, z1, 2.3, top, 0, SHADE);
  flat(out, 'brick', looking.front(3.8), x0, -10.25, FOOT, top, 0, BRICK);
  // The end section, a little narrower, under the falling west slope.
  const [ex0, ex1, ez] = [-10.95, 0.3, -8.05],
    low = 2.62;
  wall(out, 'brick', Bk, -ex1, -ex0, FOOT, low, cut(d, rear), BRICK);
  for (const h of rear) sash(out, d, Bk, ...h, { up: [1, 0], low: [1, 0], near: true });
  for (const [x, k] of [[ex0, -1], [ex1, 1]]) face(out, 'brick', [[x, FOOT, ez], [x, FOOT, z0], [x, top - 0.25, z0], [x, low, ez]], [k, 0, 0], BRICK);
  flat(out, 'brick', looking.back(z0), -ex0, -x0, FOOT, top, 0, BRICK);
  flat(out, 'brick', looking.back(z0), -x1, -ex0, 2.4, top, 0, BRICK);
  // Roof: a ridge running back from the hall to a hip, the hip's slope carried on over the end section.
  const [a, b, e] = [x0 - over, x1 + over, z0 - 0.35],
    zr = e + half,
    joint = 8.6,
    deep = 10.7; // the ridge ends inside the hall's roof
  const slab = (ring, dir = UP) => { face(out, 'roof', ring, dir, ROOF); if (d > 0) face(out, 'render', ring.map(([x, y, z]) => [x, y - 0.12, z]), DOWN, SHADE); };
  slab([[a, eave, e], [a, eave, joint], [m, ridge, deep], [m, ridge, zr]]);
  slab([[b, eave, e], [b, eave, joint], [m, ridge, deep], [m, ridge, zr]]);
  slab([[a, eave, e], [b, eave, e], [m, ridge, zr]]);
  slab([[ex0 - 0.4, eave, e], [ex1 + 0.4, eave, e], [ex1 + 0.4, 2.5, ez - 0.45], [ex0 - 0.4, 2.5, ez - 0.45]]);
  const G = looking.left(a),
    H = looking.right(b);
  for (const [K, p, q] of [[G, e, z1], [H, -z1, -e]]) flat(out, 'render', K, p, q, eave - 0.2, eave, 0, CREAM);
  for (const s of SIDES) flat(out, 'render', looking.back(e), ...(s < 0 ? [-b, -ex1 - 0.4] : [-ex0 + 0.4, -a]), eave - 0.2, eave, 0, CREAM);
  flat(out, 'render', looking.back(ez - 0.45), -ex1 - 0.4, -ex0 + 0.4, 2.32, 2.5, 0, CREAM);
  for (const [x, k] of [[ex0 - 0.4, -1], [ex1 + 0.4, 1]]) face(out, 'render', [[x, eave - 0.18, e], [x, eave, e], [x, 2.5, ez - 0.45], [x, 2.32, ez - 0.45]], [k, 0, 0], CREAM);
  if (d > 0) face(out, 'render', [[a, eave - 0.2, e], [a, eave - 0.2, z1], [x0, eave - 0.2, z1], [x0, eave - 0.2, e]], DOWN, TIMBER);
  // Verandah on the north side.
  const [vx, vy] = [2.85, 2.42];
  slab([[b - 0.3, 3.08, ez + 0.1], [b - 0.3, 3.08, z1], [vx, vy, z1], [vx, vy, ez + 0.1]]);
  flat(out, 'render', looking.right(vx), -z1, -ez - 0.1, vy - 0.16, vy, 0, CREAM);
  face(out, 'render', [[b - 0.3, 3.08, ez + 0.1], [vx, vy, ez + 0.1], [vx, vy - 0.16, ez + 0.1], [b - 0.3, 2.92, ez + 0.1]], [0, 0, -1], CREAM);
  block(out, 'base', x1, ez + 0.2, 2.6, z1, FOOT, 0.22, FLOOR);
  if (d > 0) for (const i of range(6)) { const z = mix(ez + 0.4, z1 - 0.3, i / 5); block(out, 'render', 2.45, z - 0.06, 2.57, z + 0.06, 0.22, vy - 0.02, CREAM, { top: false }); }
  for (const [x, z] of [[-8.2, 1.2], [-3.2, -1.6]]) chimney(out, d, x, z, 4.4, 5.9, 7.35, 0.32, 0.5);
}

function draw(out, d) {
  screen(out, d);
  sign(out, d);
  hall(out, d);
  link(out, d);
  residence(out, d);
}
const level = (d, maxTriangles) => layered(outward((out) => draw(out, d), { maxTriangles }), { over: ['brick', 'base', 'render', 'roof', 'dark', 'glass'] });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
