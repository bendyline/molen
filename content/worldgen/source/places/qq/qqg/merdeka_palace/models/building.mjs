/**
 * Merdeka Palace (Istana Merdeka), Jakarta, 1873-1879, by Jacobus Bartholomeus Drossaers: the white neoclassical
 * palace of the governors-general and, since 1949, of Indonesia's presidents. A single tall storey on a high base: six
 * fluted columns between two solid bays, an attic with the gold Garuda, a broad flight of steps, low side wings
 * each pierced by an arched carriageway, and brown tiled roofs over the halls behind.
 *
 * Frame (footprint.json): origin on the axis at the front of the end bays, +Z out of the front (south, toward Merdeka
 * Square), +X east, Y = 0 the drive before the steps. The plan follows the mapped outline; heights come from two
 * frontal photographs, the roofs from an aerial photograph taken from the National Monument.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, TAU, UP, alongOf, arch, block, face, flat, hipped, lid, looking, mix, mould, outOf, pane, pick, range, rect, rod, shift, stairs, strip, stud, stud2, surround, turn, wall } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.9 },
  step: { slot: 'foundation', graph: 'stone_marble', roughness: 0.75 },
  shutter: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const WHITE = rgb('e4e5e2'),
  TRIM = rgb('ebece9'),
  SHADE = rgb('c9cbca'),
  ROOF = rgb('6a5d57'),
  ROOF2 = rgb('62554f'),
  FLAT = rgb('b5b3ad'),
  STEP = rgb('b4b5b3'),
  FLOOR = rgb('c4c4c0'),
  SHUT = rgb('bebdb0'),
  SLAT = rgb('9e9e92'),
  DARK = rgb('33302e'),
  GOLD = rgb('c79b33'),
  RED = rgb('a02a22'),
  IRON = rgb('d7d8d5'),
  LEAF = rgb('5d7a3a');

const W = 18.1, // half the front block
  P = 9.7, // half the portico
  FL = 2.2, // floor
  HEAD = 8.6, // column tops
  FRIEZE = 9.05,
  SOFFIT = 9.9,
  CORNICE = 10.4,
  ATTIC = 12.05,
  IN = -1.25, // face of the portico's beam
  BACK = -6.2, // the portico's rear wall
  D = -11, // rear of the front range
  WX = 31.7, // end of a wing
  WZ = -4.6,
  WB = -11,
  AX = 24.4, // middle of a wing's arch
  COLS = [-7.375, -4.425, -1.475, 1.475, 4.425, 7.375];

/** A flat shape [u, y] standing out of a wall. */
function plate(out, slot, F, pts, d0, d1, color) {
  const m = [0, 1].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length);
  for (const [i, a] of pts.entries()) {
    const b = pts[(i + 1) % pts.length],
      e = [b[1] - a[1], a[0] - b[0]],
      s = (a[0] - m[0]) * e[0] + (a[1] - m[1]) * e[1] < 0 ? -1 : 1;
    face(out, slot, [F.P(...m, d1), F.P(...a, d1), F.P(...b, d1)], outOf(F), color);
    face(out, slot, [F.P(...a, d0), F.P(...b, d0), F.P(...b, d1), F.P(...a, d1)], [F.along[0] * e[0] * s, e[1] * s, F.along[1] * e[0] * s], color);
  }
}

/** A shuttered window (or a door) between consoles, under a pediment when `gable` says so. */
function opening(out, F, u, d, { low = 3.1, high = 6.45, half = 0.95, gable = true, open = false, slot = 'shutter', color = SHUT } = {}) {
  flat(out, open ? 'dark' : slot, F, u - half, u + half, low, high, 0.02, open ? DARK : color);
  if (d < 2) {
    if (d && gable) plate(out, 'trim', F, [[u - half - 0.65, high + 0.6], [u + half + 0.65, high + 0.6], [u, high + 1.45]], 0, 0.3, TRIM);
    return;
  }
  for (const s of SIDES) stud(out, 'trim', F, ...(s < 0 ? [u - half - 0.34, u - half] : [u + half, u + half + 0.34]), low - 0.12, high + 0.28, 0, 0.13, TRIM);
  stud(out, 'trim', F, u - half, u + half, high, high + 0.28, 0, 0.13, TRIM, { bottom: true });
  if (low > FL + 0.3) stud(out, 'trim', F, u - half - 0.5, u + half + 0.5, low - 0.28, low - 0.08, 0, 0.26, TRIM, { bottom: true });
  const e = half + 0.68;
  stud(out, 'trim', F, u - e, u + e, high + 0.5, high + 0.68, 0, 0.42, TRIM, { bottom: true });
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [u - half - 0.36, u - half - 0.06] : [u + half + 0.06, u + half + 0.36];
    stud(out, 'trim', F, a, b, high - 0.5, high + 0.5, 0.13, 0.32, TRIM, { bottom: true });
  }
  stud(out, 'trim', F, u - half - 0.36, u + half + 0.36, high + 0.28, high + 0.5, 0, 0.16, TRIM);
  if (gable) {
    // The tympanum stands back between two raking mouldings.
    const y = high + 0.68,
      t = high + 1.42;
    face(out, 'wall', [F.P(u - e + 0.15, y, 0.16), F.P(u + e - 0.15, y, 0.16), F.P(u, t - 0.08, 0.16)], outOf(F), SHADE);
    for (const s of SIDES) {
      const q = [[u + s * (e + 0.05), y], [u + s * (e + 0.05), y + 0.13], [u, t + 0.13], [u, t - 0.06], [u + s * (e - 0.42), y]];
      face(out, 'trim', q.map((p) => F.P(...p, 0.42)), outOf(F), TRIM);
      face(out, 'trim', [F.P(...q[1], 0), F.P(...q[2], 0), F.P(...q[2], 0.42), F.P(...q[1], 0.42)], UP, TRIM);
      face(out, 'trim', [F.P(...q[3], 0.16), F.P(...q[4], 0.16), F.P(...q[4], 0.42), F.P(...q[3], 0.42)], DOWN, SHADE);
      face(out, 'trim', [F.P(...q[0], 0), F.P(...q[1], 0), F.P(...q[1], 0.42), F.P(...q[0], 0.42)], alongOf(F, s), TRIM);
    }
  }
  if (open || slot !== 'shutter') return;
  const S = shift(F, 0.02);
  stud(out, 'shutter', S, u - 0.05, u + 0.05, low, high, 0, 0.05, SHUT);
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [u - half + 0.02, u - 0.06] : [u + 0.06, u + half - 0.02],
      m = mix(low, high, 0.42);
    if (d === 2) {
      for (const [y, Y] of [[low + 0.15, m - 0.08], [m + 0.08, high - 0.15]]) flat(out, 'shutter', S, a + 0.14, b - 0.14, y, Y, 0.012, SLAT);
      continue;
    }
    for (const x of [a, b - 0.12]) stud(out, 'shutter', S, x, x + 0.12, low, high, 0, 0.045, SHUT);
    for (const y of [low, m - 0.07, high - 0.15]) stud(out, 'shutter', S, a + 0.12, b - 0.12, y, y + 0.15, 0, 0.045, SHUT, { bottom: true });
    for (const [y, Y] of [[low + 0.15, m - 0.07], [m + 0.08, high - 0.15]]) {
      const n = Math.round((Y - y) / 0.13);
      for (const i of range(n)) {
        const v = mix(y, Y, i / n);
        face(out, 'shutter', [S.P(a + 0.12, v, 0.04), S.P(b - 0.12, v, 0.04), S.P(b - 0.12, v + 0.11, 0.008), S.P(a + 0.12, v + 0.11, 0.008)], outOf(F), i % 2 ? SHUT : SLAT);
      }
    }
  }
}

/** A flat pilaster with a cap of three steps. */
function pilaster(out, F, a, b, y, Y, d, deep = 0.12) {
  if (d < 2) return d ? stud(out, 'trim', F, a, b, y, Y, 0, deep, TRIM) : undefined;
  stud(out, 'trim', F, a, b, y, Y, 0, deep, TRIM);
  for (const [h, H, k] of d === 3 ? [[0.42, 0.36, 0.04], [0.26, 0.13, 0.05], [0.13, 0, 0.1]] : [[0.26, 0, 0.08]]) stud(out, 'trim', F, a - k, b + k, Y - h, Y - H, 0, deep + k, TRIM, { bottom: true });
}

/** The great entablature along a run of wall: a low beam, a frieze of rosettes between short bars, a deep cornice. */
function frieze(out, F, a, b, n, d) {
  if (d < 2) return;
  stud(out, 'trim', F, a, b, FRIEZE - 0.1, FRIEZE, 0, 0.07, TRIM, { bottom: true });
  for (const i of range(n)) {
    const u = mix(a, b, (i + 0.5) / n);
    if (d === 3) {
      const at = (r, k) => range(8).map((j) => [u + r * Math.cos((j / 8) * TAU + k), 9.47 + r * Math.sin((j / 8) * TAU + k)]);
      plate(out, 'trim', F, at(0.2, 0), 0, 0.05, TRIM);
      plate(out, 'trim', F, at(0.08, 0.2), 0.05, 0.1, TRIM);
    } else flat(out, 'trim', F, u - 0.17, u + 0.17, 9.3, 9.64, 0.03, SHADE);
  }
  for (const i of range(n + 1)) {
    const u = Math.min(b - 0.06, Math.max(a + 0.06, mix(a, b, i / n)));
    stud(out, 'trim', F, u - 0.22, u + 0.22, SOFFIT - 0.13, SOFFIT, 0, 0.5, TRIM, { bottom: true, top: false });
    if (d === 3) stud(out, 'trim', F, u - 0.02, u + 0.02, FRIEZE, SOFFIT - 0.13, 0, 0.012, SHADE);
  }
}
const CORNICES = [
  [[0, SOFFIT], [0.95, CORNICE], [0, CORNICE]],
  [[0, SOFFIT], [0.9, SOFFIT + 0.1], [0.95, CORNICE], [0, CORNICE + 0.05]],
  [[0, SOFFIT - 0.12], [0.12, SOFFIT], [0.84, SOFFIT + 0.03], [0.84, SOFFIT + 0.22], [1.02, CORNICE - 0.03], [1.02, CORNICE + 0.02], [0, CORNICE + 0.08]],
  [[0, SOFFIT - 0.16], [0.08, SOFFIT - 0.12], [0.12, SOFFIT], [0.84, SOFFIT + 0.03], [0.84, SOFFIT + 0.2], [0.9, SOFFIT + 0.24], [1.0, CORNICE - 0.08], [1.04, CORNICE - 0.03], [1.04, CORNICE + 0.02], [0, CORNICE + 0.08]],
];

/** The front seen from above: end bays forward, the portico's beam back between them. */
const LINE = [[-W, D], [-W, 0], [-P, 0], [-P, IN], [P, IN], [P, 0], [W, 0], [W, D]];

function front(out, d) {
  const F = looking.front(0),
    hole = { low: 3.1, high: 6.45 };
  mould(out, 'trim', LINE, CORNICES[d], TRIM, { closed: false });
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [-W, -P] : [P, W],
      side = s < 0 ? looking.left(-W) : looking.right(W),
      far = s < 0 ? [D, 0] : [0, -D],
      inner = s < 0 ? looking.right(-P) : looking.left(P),
      deep = s < 0 ? [0, -BACK] : [BACK, 0],
      mid = (a + b) / 2;
    flat(out, 'wall', F, a, b, -1.2, SOFFIT, 0, WHITE);
    flat(out, 'wall', side, ...far, -1.2, SOFFIT, 0, WHITE);
    flat(out, 'wall', inner, ...deep, FL - 0.1, SOFFIT, 0, WHITE);
    opening(out, F, mid, d, hole);
    if (d) {
      pilaster(out, F, a + 0.1, a + 1.5, FL, 8.85, d);
      pilaster(out, F, b - 1.5, b - 0.1, FL, 8.85, d);
      frieze(out, F, a, b, 5, d);
      stud(out, 'trim', F, a - 0.14, b + 0.14, -1.2, FL, 0, 0.16, TRIM);
    }
    if (d > 1) {
      stud(out, 'trim', F, a - 0.2, b + 0.2, FL - 0.24, FL + 0.02, 0.16, 0.26, TRIM, { bottom: true });
      stud(out, 'trim', side, ...far, -1.2, FL, 0, 0.14, TRIM);
      frieze(out, side, ...far, 7, d);
      const u = s < 0 ? -0.8 : 0.8;
      pilaster(out, side, Math.min(u - 0.7, u + 0.7), Math.max(u - 0.7, u + 0.7), FL, 8.85, d);
      // The door from the portico into the bay, standing open.
      const v = s < 0 ? 3.9 : -3.9;
      opening(out, inner, v, d, { low: FL, high: 6.6, half: 0.95, open: true });
      // The pier at the end of the row of columns.
      pilaster(out, inner, ...(s < 0 ? [0.15, 1.2] : [-1.2, -0.15]), FL, HEAD, d, 0.08);
    }
    attic(out, s, mid, 0, d);
  }
  portico(out, d);
}

/** The attic over an end bay, with its return along the side. */
function attic(out, s, mid, z, d) {
  const [x0, x1] = s < 0 ? [-W, -P] : [P, W],
    ring = rect(x0, z - 2.4, x1, z),
    rows = pick(d,
      [[0, CORNICE - 0.02], [0, ATTIC]],
      [[0.06, CORNICE - 0.02], [0.06, ATTIC]],
      [[0.12, CORNICE], [0.12, CORNICE + 0.32], [0, CORNICE + 0.36], [0, ATTIC - 0.32], [0.14, ATTIC - 0.2], [0.14, ATTIC]],
      [[0.14, CORNICE], [0.14, CORNICE + 0.3], [0.05, CORNICE + 0.36], [0, CORNICE + 0.36], [0, ATTIC - 0.34], [0.05, ATTIC - 0.3], [0.12, ATTIC - 0.22], [0.16, ATTIC - 0.16], [0.16, ATTIC]]);
  mould(out, 'trim', ring, rows, WHITE, { top: true });
  if (d < 2) return;
  const F = looking.front(z);
  for (const c of [x0 + 0.8, x1 - 0.8]) stud(out, 'trim', F, c - 0.55, c + 0.55, CORNICE + 0.36, ATTIC - 0.32, 0, 0.06, TRIM);
  if (d === 3) panel(out, F, mid - 2.7, mid + 2.7, CORNICE + 0.5, ATTIC - 0.45);
}
/** A sunk panel drawn as a fine raised frame. */
function panel(out, F, a, b, y, Y, w = 0.06, k = 0.025) {
  stud(out, 'trim', F, a, a + w, y, Y, 0, k, SHADE);
  stud(out, 'trim', F, b - w, b, y, Y, 0, k, SHADE);
  stud(out, 'trim', F, a + w, b - w, y, y + w, 0, k, SHADE, { bottom: true });
  stud(out, 'trim', F, a + w, b - w, Y - w, Y, 0, k, SHADE, { bottom: true });
}

/** A Doric column, fluted close up. */
function doric(out, x, z, d) {
  const y = FL,
    r = 0.45,
    c = HEAD - 0.42;
  if (d < 3) {
    if (d === 2) block(out, 'trim', x - 0.55, z - 0.55, x + 0.55, z + 0.55, y, y + 0.14, TRIM);
    turn(out, 'trim', [x, z], d === 2 ? [[y + 0.14, 0.52], [y + 0.36, r], [c, 0.38], [HEAD - 0.16, 0.52]] : [[y, r], [HEAD, 0.4]], pick(d, 4, 5, 9), TRIM, { capTop: false });
    if (d === 2) block(out, 'trim', x - 0.54, z - 0.54, x + 0.54, z + 0.54, HEAD - 0.16, HEAD, TRIM, { bottom: true, top: false });
    return;
  }
  turn(out, 'trim', [x, z], [[y, 0.56], [y + 0.12, 0.56], [y + 0.2, 0.5], [y + 0.34, 0.46]], 24, TRIM, { capTop: true });
  const n = 32,
    at = (k, q) => {
      const t = (k / n) * TAU,
        s = q * (k % 2 ? 0.9 : 1);
      return [x + s * Math.cos(t), z + s * Math.sin(t)];
    };
  for (const [a, A, ra, rb] of [[y + 0.34, y + 2.2, r, r * 0.985], [y + 2.2, c, r * 0.985, 0.375]])
    for (const k of range(n)) {
      const [p, q] = [at(k, ra), at(k + 1, ra)],
        [m, o] = [at(k, rb), at(k + 1, rb)];
      face(out, 'trim', [[p[0], a, p[1]], [q[0], a, q[1]], [o[0], A, o[1]], [m[0], A, m[1]]], [Math.cos(((k + 0.5) / n) * TAU), 0, Math.sin(((k + 0.5) / n) * TAU)], TRIM);
    }
  turn(out, 'trim', [x, z], [[c, 0.4], [c + 0.06, 0.42], [c + 0.1, 0.38], [HEAD - 0.16, 0.54]], 24, TRIM, { capTop: false });
  block(out, 'trim', x - 0.55, z - 0.55, x + 0.55, z + 0.55, HEAD - 0.16, HEAD, TRIM, { bottom: true, top: false });
}

function portico(out, d) {
  const F = looking.front(IN),
    B = looking.front(BACK),
    beam = IN - 0.95;
  flat(out, 'wall', F, -P, P, HEAD, SOFFIT, 0, WHITE);
  face(out, 'trim', [[-P, HEAD, IN], [P, HEAD, IN], [P, HEAD, beam], [-P, HEAD, beam]], DOWN, SHADE);
  // The hall behind the columns: floor, ceiling a little above the beam, rear wall with three doors.
  face(out, 'step', [[-P, FL, 0.05], [P, FL, 0.05], [P, FL, BACK], [-P, FL, BACK]], UP, FLOOR);
  face(out, 'wall', [[-P, HEAD + 0.3, beam], [P, HEAD + 0.3, beam], [P, HEAD + 0.3, BACK], [-P, HEAD + 0.3, BACK]], DOWN, SHADE);
  flat(out, 'wall', looking.back(beam), -P, P, HEAD, HEAD + 0.3, 0, WHITE);
  flat(out, 'wall', B, -P, P, FL - 0.1, HEAD + 0.3, 0, WHITE);
  for (const [i, x] of [-5.9, 0, 5.9].entries()) opening(out, B, x, d, { low: FL, high: 6.6, half: 0.95, open: i === 1 });
  if (d > 1) stud(out, 'trim', B, -P, P, FL, FL + 0.35, 0, 0.05, TRIM);
  for (const x of COLS) doric(out, x, IN - 0.48, d);
  frieze(out, F, -P, P, 13, d);
  // Attic wall over the columns.
  const top = ATTIC - 0.08;
  stud2(out, 'trim', shift(F, -0.3), -P, P, CORNICE - 0.02, top, 0.6, WHITE);
  if (d > 1) {
    stud(out, 'trim', F, -P, P, CORNICE, CORNICE + 0.32, 0, 0.12, TRIM);
    stud(out, 'trim', F, -P, P, top - 0.2, top, 0, 0.14, TRIM, { bottom: true });
    for (const x of COLS) stud(out, 'trim', F, x - 0.42, x + 0.42, CORNICE + 0.32, top - 0.2, 0, 0.06, TRIM);
    if (d === 3) for (const i of range(7)) {
      if (i === 3) continue;
      const a = i ? COLS[i - 1] + 0.62 : -P + 0.2,
        b = i < 6 ? COLS[i] - 0.62 : P - 0.2;
      panel(out, F, a, b, CORNICE + 0.5, top - 0.35, 0.05);
    }
    for (const x of [-5.9, 0, 5.9]) lamp(out, x, -3.6, d);
  }
  if (d) garuda(out, shift(F, 0.1), 0, 10.72, d);
  // Flagstaff behind the emblem and a lightning rod.
  rod(out, 'trim', [0, CORNICE + 1, -2.4], [0, 17.4, -2.4], 0.07, 0.04, TRIM);
  if (d === 3) rod(out, 'trim', [-3.9, CORNICE + 1, -3], [-3.9, 14.3, -3], 0.03, 0.02, SHADE);
  // The steps between two long blocks that carry planters.
  const n = pick(d, 3, 6, 15, 15);
  stairs(out, 'step', looking.front(0), -9.55, 9.55, 0, FL, 0.05, 7.1, n, STEP);
  for (const s of SIDES) {
    const [x0, x1] = s < 0 ? [-11.35, -9.55] : [9.55, 11.35];
    if (d < 2) { block(out, 'trim', x0, 0, x1, 7.4, -1.2, FL, TRIM); continue; }
    block(out, 'trim', x0, 0, x1, 7.4, -1.2, FL - 0.22, WHITE);
    block(out, 'trim', x0 - 0.12, 0, x1 + 0.12, 7.52, FL - 0.22, FL, TRIM, { bottom: true });
    block(out, 'trim', x0 - 0.08, 0.2, x1 + 0.08, 7.48, -1.2, 0.3, TRIM);
    planter(out, (x0 + x1) / 2, 6.45, d);
  }
}

function planter(out, x, z, d) {
  const y = FL;
  block(out, 'trim', x - 0.36, z - 0.36, x + 0.36, z + 0.36, y, y + 0.5, WHITE);
  turn(out, 'trim', [x, z], [[y + 0.46, 0.55], [y + 0.6, 0.62], [y + 1.2, 0.78], [y + 1.36, 0.9], [y + 1.45, 0.9]], 4, TRIM, { capTop: true, rotation: TAU / 8 });
  const n = d === 3 ? 13 : 7;
  rod(out, 'shutter', [x, y + 1.4, z], [x, y + 1.9, z], 0.13, 0.09, SLAT);
  for (const i of range(n)) {
    const t = (i / n) * TAU,
      up = i % 2 ? 0.75 : 0.35,
      at = (r, h) => [x + r * Math.cos(t), y + 1.88 + h, z + r * Math.sin(t)];
    rod(out, 'shutter', at(0.03, 0), at(0.75, up), 0.05, 0.09, LEAF);
    rod(out, 'shutter', at(0.75, up), at(1.25, up - 0.35), 0.09, 0.015, LEAF);
  }
}

/** A chandelier hung from the portico ceiling. */
function lamp(out, x, z, d) {
  const y = 6.0;
  rod(out, 'dark', [x, y + 1.1, z], [x, HEAD + 0.3, z], 0.02, 0.02, DARK);
  turn(out, 'gold', [x, z], [[y, 0.1], [y + 0.25, 0.75], [y + 0.45, 0.72], [y + 0.7, 0.3], [y + 1.1, 0.06]], d === 3 ? 12 : 6, rgb('b8ad8a'), { capTop: false });
}

/** The state emblem: a gold Garuda with raised wings, a shield on its breast and a scroll in its claws. */
function garuda(out, F, u, y, d) {
  const G = (pts, a, b, c = GOLD) => plate(out, 'gold', F, pts.map(([p, q]) => [u + p, y + q]), a, b, c);
  if (d < 2) return G([[-0.95, 1.55], [-0.3, 0.45], [0.3, 0.45], [0.95, 1.55], [0.2, 1.5], [-0.2, 1.5]], 0, 0.12);
  for (const s of SIDES) {
    const n = d === 3 ? 6 : 3;
    for (const i of range(n)) {
      const a = mix(1.95, 0.75, i / (n - 1)),
        l = mix(1.5, 0.85, i / (n - 1)),
        b = [0.22, 0.95 - i * 0.05],
        w = d === 3 ? 0.13 : 0.22,
        tip = [b[0] + l * Math.cos(a - 1.0) * 0.72, b[1] + l * Math.sin(a - 1.0) * 0.72],
        m = [-Math.sin(a - 1.0) * w, Math.cos(a - 1.0) * w];
      G([[s * (b[0] - m[0] * 0.4), b[1] - m[1] * 0.4], [s * (tip[0] - m[0] * 0.8), tip[1] - m[1] * 0.8], [s * (tip[0] + m[0] * 0.5), tip[1] + m[1] * 0.5], [s * (b[0] + m[0]), b[1] + m[1]]], 0, 0.08 + 0.012 * i);
    }
    G([[s * 0.12, 0.42], [s * 0.34, 0.12], [s * 0.2, 0.06], [s * 0.04, 0.3]], 0, 0.1);
  }
  G([[-0.26, 1.15], [-0.3, 0.7], [-0.14, 0.28], [0.14, 0.28], [0.3, 0.7], [0.26, 1.15]], 0, 0.16);
  G([[-0.16, 0.3], [-0.26, -0.12], [0, -0.2], [0.26, -0.12], [0.16, 0.3]], 0, 0.09);
  G([[-0.13, 1.12], [-0.15, 1.42], [0, 1.55], [0.13, 1.44], [0.26, 1.36], [0.12, 1.28], [0.12, 1.12]], 0, 0.22);
  G([[-0.7, 0.16], [-0.6, 0.02], [0, -0.04], [0.6, 0.02], [0.7, 0.16], [0, 0.12]], 0.09, 0.14, TRIM);
  G([[-0.21, 1.02], [-0.21, 0.66], [0, 0.4], [0.21, 0.66], [0.21, 1.02]], 0.16, 0.22, RED);
  if (d === 3) {
    G([[-0.21, 1.02], [-0.21, 0.82], [0, 0.82], [0, 1.02]], 0.22, 0.235, TRIM);
    G([[0, 0.8], [0, 0.42], [0.2, 0.66], [0.2, 0.8]], 0.22, 0.235, TRIM);
  }
}

const WING = { soffit: 8.65, cornice: 9.2, top: 10.2, cap: 7.7 };
function wing(out, s, d) {
  const F = looking.front(WZ),
    B = looking.back(WB),
    hole = { u: s * AX, half: 2.1, low: -1.2, spring: 4.9, kind: 'round' },
    rear = { ...hole, u: -s * AX },
    n = pick(d, 2, 3, 4, 8),
    [a, b] = s < 0 ? [-WX, -W] : [W, WX],
    end = s < 0 ? looking.left(-WX) : looking.right(WX),
    along = s < 0 ? [WB, WZ] : [-WZ, -WB],
    ring = s < 0 ? [[-W, WB], [-WX, WB], [-WX, WZ], [-W, WZ]] : [[W, WZ], [WX, WZ], [WX, WB], [W, WB]];
  wall(out, 'wall', F, a, b, -1.2, WING.soffit, [hole], WHITE, { steps: n });
  wall(out, 'wall', B, -b, -a, -1.2, WING.soffit, [rear], WHITE, { steps: n });
  flat(out, 'wall', end, ...along, -1.2, WING.soffit, 0, WHITE);
  const l = arch(hole, n),
    m = arch(rear, n);
  if (d < 2) strip(out, 'wall', F, l, l, 0, WB - WZ, SHADE);
  else {
    // Walls a metre thick round a flat-ceiled passage.
    const T = 1,
      Y = 7.75,
      [p, q] = s < 0 ? [-WX + 0.8, -W] : [W, WX - 0.8];
    strip(out, 'wall', F, l, l, 0, -T, WHITE);
    strip(out, 'wall', B, m, m, 0, -T, WHITE);
    wall(out, 'wall', looking.back(WZ - T), -q, -p, -1.2, Y, [rear], SHADE, { steps: n });
    wall(out, 'wall', looking.front(WB + T), p, q, -1.2, Y, [hole], SHADE, { steps: n });
    const E = s < 0 ? looking.right(p) : looking.left(q);
    flat(out, 'wall', E, ...(s < 0 ? [-WZ + T, -WB - T] : [WB + T, WZ - T]), -1.2, Y, 0, SHADE);
    face(out, 'wall', [[p, Y, WZ - T], [q, Y, WZ - T], [q, Y, WB + T], [p, Y, WB + T]], DOWN, SHADE);
  }
  mould(out, 'trim', ring, pick(d,
    [[0, WING.soffit], [0.6, WING.cornice], [0, WING.cornice + 0.02]],
    [[0, WING.soffit], [0.6, WING.cornice], [0, WING.cornice + 0.02]],
    [[0, WING.soffit], [0.14, WING.soffit + 0.12], [0.5, WING.soffit + 0.16], [0.5, WING.soffit + 0.34], [0.66, WING.cornice], [0, WING.cornice + 0.04]],
    [[0, WING.soffit - 0.08], [0.1, WING.soffit], [0.14, WING.soffit + 0.12], [0.5, WING.soffit + 0.15], [0.5, WING.soffit + 0.32], [0.58, WING.soffit + 0.38], [0.68, WING.cornice - 0.03], [0.68, WING.cornice + 0.02], [0, WING.cornice + 0.06]]), TRIM, { closed: false });
  mould(out, 'trim', ring, d < 2 ? [[0, WING.cornice], [0, WING.top]] : [[0.06, WING.cornice], [0.06, WING.top - 0.28], [0.12, WING.top - 0.24], [0.12, WING.top]], WHITE, { closed: false });
  lid(out, 'trim', rect(a, WB, b, WZ), WING.top - (d < 2 ? 0 : 0.3), FLAT);
  if (d < 2) return;
  mould(out, 'trim', ring, [[0.12, WING.top], [-0.3, WING.top], [-0.3, WING.top - 0.35]], TRIM, { closed: false });
  for (const [G, k] of [[F, 1], [B, -1]]) {
    const c = k * s * AX,
      line = [2.62, 3.65, 6.0, 7.1];
    stud(out, 'trim', G, ...(k * s < 0 ? [-WX, -W] : [W, WX]), WING.cap + 0.28, WING.cap + 0.4, 0, 0.07, TRIM, { bottom: true });
    const h = { ...hole, u: c };
    surround(out, 'trim', G, { ...h, low: 4.95 }, 0.3, 0.07, TRIM, n, { edge: 2 });
    for (const t of SIDES) {
      const out1 = t === Math.sign(c), // toward the wing's free end
        put = (p, q) => [c + t * p, c + t * q].sort((x, y) => x - y),
        room = out1 ? WX - AX : AX - W;
      pilaster(out, G, ...put(line[0], line[1]), 2.05, WING.cap, d);
      if (out1) pilaster(out, G, ...put(line[2], line[3]), 2.05, WING.cap, d);
      const pq = put(line[1] + 0.25, Math.min(line[2] - 0.2, room - 0.3));
      if (d === 3) panel(out, G, ...pq, 2.6, 6.9, 0.07, 0.035);
      stud(out, 'trim', G, ...put(2.1, 2.62), 4.65, 4.95, 0, 0.12, TRIM, { bottom: true });
      stud(out, 'trim', G, ...put(2.1, room), -1.2, 1.9, 0, 0.14, TRIM);
      stud(out, 'trim', G, ...put(2.1, room), 1.86, 2.05, 0, 0.2, TRIM, { bottom: true });
    }
    if (d === 3 && k > 0) {
      rod(out, 'dark', [s * AX, 7.55, WZ + 0.5], [s * AX, 7.2, WZ + 0.5], 0.1, 0.05, DARK);
      rod(out, 'dark', [s * AX, 8.0, WZ], [s * AX, 7.55, WZ + 0.5], 0.025, 0.025, DARK);
    }
  }
  stud(out, 'trim', end, ...along, -1.2, 1.9, 0, 0.14, TRIM);
  stud(out, 'trim', end, ...along, 1.86, 2.05, 0, 0.2, TRIM, { bottom: true });
  for (const [p, q] of [[along[0] + 0.1, along[0] + 1.1], [along[1] - 1.1, along[1] - 0.1]]) pilaster(out, end, p, q, 2.05, WING.cap, d);
  if (d === 3) panel(out, end, along[0] + 1.6, along[1] - 1.6, 2.6, 6.9, 0.07, 0.035);
}

const RIDGE = 14.7,
  HALL = 13.4, // half the halls' width
  EAVE = 8.4,
  RS = -17, // the ridge's ends
  RN = -43,
  END = -46,
  JUT = 25.2; // ends of the side halls
const SLOPE = (RIDGE - EAVE) / (HALL + 0.5);

/** The halls behind the front: a long hipped roof, verandas on both flanks, a crossing pair of side halls. */
function halls(out, d) {
  const e = HALL + 0.5,
    cut = -9, // where the roof has long gone under the front range's
    r = cut - RS,
    y = RIDGE - SLOPE * r;
  face(out, 'roof', [[0, RIDGE, RS], [-r, y, cut], [r, y, cut]], UP, ROOF2);
  for (const s of SIDES) {
    face(out, 'roof', [[0, RIDGE, RS], [0, RIDGE, RN], [s * e, EAVE, END], [s * e, EAVE, cut], [s * r, y, cut]], UP, ROOF);
    if (d) {
      rod(out, 'roof', [0, RIDGE, RS], [s * r, y, cut], 0.12, 0.12, ROOF2);
      face(out, 'trim', [[s * e, EAVE - 0.2, cut], [s * e, EAVE - 0.2, END], [s * e, EAVE, END], [s * e, EAVE, cut]], [s, 0, 0], TRIM);
      face(out, 'trim', [[s * e, EAVE - 0.2, D], [s * e, EAVE - 0.2, END], [s * HALL, EAVE - 0.2, END], [s * HALL, EAVE - 0.2, D]], DOWN, SHADE);
    }
    const F = s < 0 ? looking.left(-HALL) : looking.right(HALL),
      u = (z) => (s < 0 ? z : -z),
      run = (a, b) => [u(a), u(b)].sort((p, q) => p - q);
    flat(out, 'wall', F, ...run(D, END), -1.2, EAVE - (d ? 0.2 : 0), 0, WHITE);
    veranda(out, s, d, F, u, run);
    side(out, s, d);
  }
  face(out, 'roof', [[0, RIDGE, RN], [-e, EAVE, END], [e, EAVE, END]], [0, 0.5, -1], ROOF2);
  if (d) rod(out, 'roof', [0, RIDGE + 0.03, RS], [0, RIDGE + 0.03, RN], 0.14, 0.14, ROOF2);
  // The front range's own low roof behind the attic.
  const w = W + 0.5;
  hipped(out, 'roof', -w, D - 0.6, w, -2.2, CORNICE, 12.95, ROOF, { over: 0, thick: 0, run: 4.2, tint: ROOF2 });
  if (d > 1) rod(out, 'roof', [-14.4, 12.97, (D - 2.8) / 2], [14.4, 12.97, (D - 2.8) / 2], 0.12, 0.12, ROOF2);
  flat(out, 'wall', looking.back(D), -W, W, -1.2, CORNICE, 0, WHITE);
}

const SZ0 = -30.2,
  SZ1 = -43.6;
function veranda(out, s, d, F, u, run) {
  const x = 17.4,
    [hi, lo] = [6.9, 5.4],
    [a, b] = [D, SZ0];
  face(out, 'roof', [[s * HALL, hi, a], [s * HALL, hi, b], [s * x, lo, b], [s * x, lo, a]], UP, ROOF2);
  face(out, 'trim', [[s * HALL, hi - 0.15, a], [s * HALL, hi - 0.15, b], [s * x, lo - 0.15, b], [s * x, lo - 0.15, a]], DOWN, SHADE);
  face(out, 'trim', [[s * x, lo - 0.15, a], [s * x, lo - 0.15, b], [s * x, lo, b], [s * x, lo, a]], [s, 0, 0], TRIM);
  block(out, 'step', ...(s < 0 ? [-x, b, -HALL, a] : [HALL, b, x, a]), -1.2, 0.3, FLOOR);
  const n = pick(d, 0, 4, 6, 6);
  for (const i of range(n + 1)) {
    if (!n) break;
    const z = mix(a - 0.3, b + 0.3, i / n);
    if (d < 2) { rod(out, 'trim', [s * (x - 0.25), 0.3, z], [s * (x - 0.25), lo, z], 0.1, 0.1, IRON); continue; }
    turn(out, 'trim', [s * (x - 0.25), z], [[0.3, 0.16], [0.8, 0.16], [0.9, 0.09], [lo - 0.5, 0.07], [lo - 0.4, 0.14], [lo - 0.1, 0.16]], d === 3 ? 8 : 5, IRON, { capTop: false });
  }
  if (d) for (const i of range(4)) opening(out, F, u(mix(a, b, (i + 0.5) / 4)), d, { low: 1.6, high: 4.9, half: 0.85, gable: false });
}

/** A side hall across the axis with its own hipped roof running into the main one. */
function side(out, s, d) {
  const mid = (SZ0 + SZ1) / 2,
    h = (SZ0 - SZ1) / 2 + 0.55,
    x = JUT + 0.55,
    top = EAVE + SLOPE * h,
    inn = (RIDGE - top) / SLOPE,
    v = x - h;
  // The ridge starts where it leaves the main roof; the valleys run from there down to the main eaves.
  const A = [s * inn, top, mid],
    B = [s * v, top, mid];
  for (const k of SIDES) face(out, 'roof', [A, B, [s * x, EAVE, mid + k * h], [s * (HALL + 0.5), EAVE, mid + k * h]], UP, k < 0 ? ROOF2 : ROOF);
  face(out, 'roof', [B, [s * x, EAVE, mid - h], [s * x, EAVE, mid + h]], UP, ROOF2);
  if (d > 1) rod(out, 'roof', A, B, 0.12, 0.12, ROOF2);
  const [x0, x1] = s < 0 ? [-JUT, -HALL] : [HALL, JUT],
    ring = s < 0 ? [[-HALL, SZ1], [-JUT, SZ1], [-JUT, SZ0], [-HALL, SZ0]] : [[HALL, SZ0], [JUT, SZ0], [JUT, SZ1], [HALL, SZ1]];
  mould(out, 'trim', ring, d < 2 ? [[0, 7.9], [0.55, EAVE - 0.1], [0.55, EAVE]] : [[0, 7.55], [0.12, 7.7], [0.45, 7.8], [0.45, 8.05], [0.6, 8.25], [0.6, EAVE]], TRIM, { closed: false });
  const F = looking.front(SZ0),
    B2 = looking.back(SZ1),
    E = s < 0 ? looking.left(-JUT) : looking.right(JUT),
    [p, q] = s < 0 ? [SZ1, SZ0] : [-SZ0, -SZ1];
  flat(out, 'wall', F, x0, x1, -1.2, 7.9, 0, WHITE);
  flat(out, 'wall', B2, -x1, -x0, -1.2, 7.9, 0, WHITE);
  flat(out, 'wall', E, p, q, -1.2, 7.9, 0, WHITE);
  if (!d) return;
  for (const t of [0.36, 0.76]) {
    const c = s * mix(JUT, HALL, t);
    opening(out, F, c, d, { gable: false });
    opening(out, B2, -c, d, { gable: false });
  }
  for (const t of [0.2, 0.5, 0.8]) opening(out, E, mix(p, q, t), d, { gable: false });
  if (d > 1) for (const [G, a, b] of [[F, x0, x1], [B2, -x1, -x0], [E, p, q]]) {
    stud(out, 'trim', G, a, b, -1.2, FL - 0.2, 0, 0.12, TRIM);
    stud(out, 'trim', G, a, b, FL - 0.2, FL, 0, 0.18, TRIM, { bottom: true });
  }
}

/** Flat-roofed rooms at the rear, behind white parapets that step down toward the garden. */
function rear(out, d) {
  const list = [[-13.9, -55.6, 18, END + 0.6, 10.9], [-13.9, -61.2, 12.8, -55.6, 10.3], [-7.1, -68.9, 6.6, -61.2, 8.9]];
  for (const [x0, z0, x1, z1, top] of list) {
    const ring = rect(x0, z0, x1, z1);
    mould(out, 'wall', ring, [[0, -1.2], [0, top]], WHITE);
    if (d < 2) { lid(out, 'trim', ring, top, FLAT); if (d) mould(out, 'trim', ring, [[0, top - 1.7], [0.45, top - 1.3], [0, top - 1.28]], TRIM); continue; }
    lid(out, 'trim', ring, top - 0.5, FLAT);
    mould(out, 'trim', ring, [[0, top - 0.22], [0.1, top - 0.18], [0.1, top], [-0.3, top], [-0.3, top - 0.5]], TRIM);
    mould(out, 'trim', ring, [[0, top - 1.75], [0.1, top - 1.65], [0.45, top - 1.6], [0.45, top - 1.42], [0.55, top - 1.25], [0, top - 1.2]], TRIM);
    mould(out, 'trim', ring, [[0.12, -1.2], [0.12, FL - 0.2], [0.18, FL - 0.2], [0.18, FL], [0, FL]], TRIM);
  }
  if (!d) return;
  const o = { gable: false };
  for (const z of [-48.6, -53]) {
    opening(out, looking.left(-13.9), z, d, o);
    opening(out, looking.right(18), -z, d, o);
  }
  opening(out, looking.left(-13.9), -58.4, d, o);
  opening(out, looking.right(12.8), 58.4, d, o);
  opening(out, looking.back(-55.6), -15.4, d, o);
  for (const x of [-10.5, 9.7]) opening(out, looking.back(-61.2), -x, d, o);
  for (const x of [-4.5, 4]) opening(out, looking.back(-68.9), -x, d, o);
  opening(out, looking.back(-68.9), 0.25, d, { gable: true, low: FL, high: 6.3, half: 1 });
  opening(out, looking.left(-7.1), -65, d, o);
  opening(out, looking.right(6.6), 65, d, o);
  stairs(out, 'step', looking.back(-68.9), -2, 2.5, 0, FL, 0.1, 5.4, pick(d, 3, 5, 14, 14), STEP);
}

function build(out, d) {
  front(out, d);
  for (const s of SIDES) wing(out, s, d);
  halls(out, d);
  rear(out, d);
}

const wrap = (d, maxTriangles) => layered(outward((out) => build(out, d), { maxTriangles }), { over: ['step', 'roof', 'wall', 'trim', 'shutter', 'dark', 'gold'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
