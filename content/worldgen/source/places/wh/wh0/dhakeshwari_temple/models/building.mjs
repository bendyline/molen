/**
 * Dhakeshwari Temple, Dhaka, the National Temple of Bangladesh: the parts of its court that the photographs show. In
 * the north a row of four square Shiva temples, each under a tall spire of six bowed tiers edged in red; in the east the
 * main temple, three rooms under curved Bengali roofs of which the middle one is far the largest, with an arcaded
 * verandah and porch to the south; before it the open prayer hall, a flat concrete roof on round columns behind a
 * planted terrace with two arched gates; in the south-west the gate tower and a small open shrine with a ribbed spire.
 *
 * Frame (footprint.json): origin in the middle of the court, +Z the way the Shiva temples face (south-south-west), +X along
 * their row to the east-south-east, Y = 0 the paving before them; the chequered court to the east lies 0.4 m lower.
 * Every part stands on its mapped outline, turned as mapped. The Shiva temples' tiers were measured in two photographs
 * whose cameras were fitted to the mapped row; the other heights come from two panoramas taken in the court, tied to that
 * row, and from a man standing at the terrace steps.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, TAU, UP, arch, between, block, bowed, dash, face, flat, frame, headAt, lid, loft, looking, mix, mould, pane, pick, placed, range, rect, rod, shift, strip, stud, stud2, surround, turn, wall } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.88 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  step: { slot: 'foundation', graph: 'stone_marble', roughness: 0.7 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
  metal: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.55 },
};
const PEACH = rgb('d3aa8f'),
  SHIVA = rgb('d6b19a'),
  LINE = rgb('a88570'),
  RED = rgb('a02a24'),
  DEEP = rgb('74201d'),
  PLINTH = rgb('7d8791'),
  WALL = rgb('d8b795'),
  DOME = rgb('dfcebc'),
  CREAM = rgb('e9dcc6'),
  TAN = rgb('b08c70'),
  SLAB = rgb('bb9778'),
  SOFFIT = rgb('9d8570'),
  COLUMN = rgb('9f785a'),
  TILE = rgb('b97f52'),
  SOIL = rgb('59653f'),
  MARBLE = rgb('c5bdae'),
  FLOOR = rgb('8f7d69'),
  TOP = rgb('a89c8b'),
  BLUE = rgb('6f8fa3'),
  TURQUOISE = rgb('74c4b6'),
  GREEN = rgb('2f6b45'),
  WHITE = rgb('e8e4da'),
  BLACK = rgb('221f1f'),
  DARK = rgb('2b2523'),
  STEEL = rgb('4a4038'),
  LATTICE = rgb('a3a7a8');

const FOOT = -1.4,
  COURT = -0.4,
  DEG = Math.PI / 180;

/** A black turned finial on a point, with a red pot under it on request. */
function finial(out, [x, z], y, high, r, detail, pot = 0) {
  if (detail < 1) return;
  if (pot) turn(out, 'trim', [x, z], detail === 3 ? [[y - 0.05, r * 0.9], [y + pot * 0.18, r * 1.5], [y + pot * 0.5, r * 1.45], [y + pot * 0.68, r * 0.95], [y + pot, r * 1.75]] : [[y - 0.05, r * 1.2], [y + pot, r * 1.6]], pick(detail, 3, 4, 5, 8), RED);
  const b = y + pot;
  turn(out, 'metal', [x, z], detail === 3 ? [[b, r], [b + high * 0.18, r * 1.25], [b + high * 0.36, r * 0.5], [b + high * 0.52, r * 0.95], [b + high * 0.7, r * 0.35], [b + high, 0.012]] : [[b, r], [b + high, 0.015]], pick(detail, 3, 3, 4, 6), BLACK);
}
/** A crown of petals: the red band is drawn as the ground between them. */
function petals(out, [cx, cz], a, b, y, Y, flare, n, detail) {
  if (detail < 3) return;
  for (const k of range(4)) {
    const across = k % 2 ? b : a,
      off = k % 2 ? a : b,
      m = Math.max(2, Math.round((n * across) / Math.max(a, b))),
      dir = [[1, 0], [0, -1], [-1, 0], [0, 1]][k],
      nor = [[0, 1], [1, 0], [0, -1], [-1, 0]][k];
    const P = (u, v, d) => [cx + dir[0] * u + nor[0] * d, v, cz + dir[1] * u + nor[1] * d];
    for (const i of range(m)) {
      const w = across / m,
        u = -across + (2 * i + 1) * w,
        g = flare / off,
        q = (v, t) => P(u * (1 + g * t) + v * w * (1 + g * t), mix(y, Y, t), off + flare * t + 0.012);
      fan(out, 'trim', [q(-0.55, 0.06), q(0.55, 0.06), q(0.55, 0.55), q(0, 0.82), q(-0.55, 0.55)], RED);
    }
  }
}

/* ---- The four Shiva temples ---- */

const ROW = { x: [-14.78, -10.23, -5.57, -0.88], z: -16.15, half: 1.92 };
// Half width at the tier's lower edge, height of its corners, bow of the edge, height of its red band.
const TIERS = [[2.16, 4.05, 1.13, 0.36], [1.9, 5.1, 1.0, 0.2], [1.68, 6.1, 0.73, 0.19], [1.33, 7.0, 0.55, 0.18], [0.94, 7.85, 0.38, 0.16], [0.62, 8.5, 0.26, 0.13]];
const NECK = 9.35;

function shiva(out, x, detail) {
  const at = [x, ROW.z],
    n = pick(detail, 2, 3, 6, 12),
    h = ROW.half,
    base = 1.0;
  // Walls up to the bow of the cornice.
  for (const k of range(4)) {
    const F = [facade([x, ROW.z + h], [1, 0]), facade([x + h, ROW.z], [0, -1]), facade([x, ROW.z - h], [-1, 0]), facade([x - h, ROW.z], [0, 1])][k],
      front = k === 0,
      door = { u: 0, half: 0.33, low: base + 0.02, spring: 2.25, rise: 0.36, kind: 'round' };
    const up = (s) => bowed(3.72, TIERS[0][2] + 0.06, s);
    between(out, 'wall', F, -h, h, () => (detail ? 3.3 : base), up, n, 0, PEACH);
    if (detail) wall(out, 'wall', F, -h, h, base, 3.3, front && detail > 1 ? [door] : [], PEACH, { steps: 4 });
    if (detail < 1) continue;
    // Red corner strips and, on the front, the frame of rails and posts.
    const strips = detail > 1 ? 0.07 : 0.02;
    for (const s of SIDES) {
      const [a, b] = s < 0 ? [-h + 0.02, -h + 0.22] : [h - 0.22, h - 0.02],
        Y = bowed(3.72, TIERS[0][2], (h - 0.12) / h) + 0.06;
      if (detail > 1) stud(out, 'trim', F, a, b, base, Y, 0, strips, RED, { top: false });
      else flat(out, 'trim', F, a, b, base, Y, strips, RED);
    }
    if (detail < 2) {
      if (front) {
        flat(out, 'dark', F, -0.34, 0.34, base, 2.5, 0.02, DARK);
        for (const y of [2.92, 3.31]) flat(out, 'trim', F, -1.42, 1.42, y, y + 0.17, 0.02, RED);
      }
      continue;
    }
    const blind = { u: 0, half: 1.36, low: 3.48, spring: 3.72, rise: 1.02, kind: 'cusped', lobes: detail === 3 ? 7 : 4, bite: 0.05 };
    if (!front) blind.low = 1.0;
    if (detail === 3) surround(out, 'wall', F, blind, 0.045, 0.035, LINE, 3);
    else surround(out, 'wall', F, { ...blind, kind: 'round' }, 0.045, 0.02, LINE, 4, { edge: 0 });
    if (!front) continue;
    for (const y of [2.92, 3.31]) stud(out, 'trim', F, -1.42, 1.42, y, y + 0.17, 0, 0.07, RED, { bottom: true });
    for (const u of [-0.53, 0.53]) {
      stud(out, 'trim', F, u - 0.08, u + 0.08, 2.3, 3.4, 0, 0.06, RED, { top: false });
      stud(out, 'trim', F, u - 0.09, u + 0.09, base, 2.24, 0, 0.1, RED);
    }
    for (const s of SIDES) stud(out, 'trim', F, s * 1.44 - 0.08, s * 1.44 + 0.08, base, 2.24, 0, 0.1, RED);
    const line = arch(door, 4);
    strip(out, 'wall', F, line, line, -0.28, 0, LINE);
    pane(out, 'dark', F, line, -0.28, DARK);
    if (detail === 3) {
      for (const u of range(5)) stud(out, 'metal', F, -0.26 + u * 0.13 - 0.012, -0.26 + u * 0.13 + 0.012, base, headAt(line, -0.26 + u * 0.13), -0.2, -0.18, LATTICE, { top: false });
      for (const y of range(9)) flat(out, 'metal', F, -0.32, 0.32, base + 0.12 + y * 0.15, base + 0.145 + y * 0.15, -0.178, LATTICE);
      for (const u of [-0.53, 0.53, -1.44, 1.44]) stud(out, 'trim', F, u - 0.12, u + 0.12, 2.24, 2.34, 0, 0.13, RED, { bottom: true });
      surround(out, 'wall', F, { u: 0, half: 0.4, low: base, spring: 2.3, rise: 0.46, kind: 'cusped', lobes: 3, bite: 0.09 }, 0.035, 0.03, LINE, 3);
      for (const s of SIDES) surround(out, 'wall', F, { u: s * 0.985, half: 0.34, low: base, spring: 2.3, rise: 0.42, kind: 'cusped', lobes: 3, bite: 0.09 }, 0.035, 0.03, LINE, 3);
    } else for (const s of SIDES) surround(out, 'wall', F, { u: s * 0.985, half: 0.32, low: base, spring: 2.3, rise: 0.4, kind: 'round' }, 0.045, 0.015, LINE, 2, { edge: 0 });
  }
  // The spire: a red band at the foot of every tier, the plaster drawn in to the next.
  const rings = [];
  TIERS.forEach(([w, y, r, band], i) => {
    if (i === 0) {
      if (detail) rings.push({ a: h - 0.01, b: h - 0.01, y: 3.72, ra: r, rb: r });
      // Under the lip a plain red band follows the bow of the wall.
      if (detail > 1) for (const v of [3.72, 4.0]) rings.push({ a: h + 0.1, b: h + 0.1, y: v, ra: r, rb: r, color: RED, slot: 'trim' });
      rings.push({ a: w, b: w, y, ra: r, rb: r, color: RED, slot: 'trim' }, { a: w, b: w, y: y + band * (detail ? 0.7 : 1), ra: r, rb: r, color: RED, slot: 'trim' });
      if (detail > 1) rings.push({ a: w - 0.1, b: w - 0.1, y: y + band, ra: r, rb: r, color: RED, slot: 'trim' });
      return;
    }
    if (detail < 1) return void (i % 2 === 0 && rings.push({ a: w, b: w, y, ra: r, rb: r }));
    const lip = pick(detail, 0, 0, 0.06, 0.06);
    if (detail > 1) rings.push({ a: w - lip, b: w - lip, y: y - 0.01, ra: r, rb: r });
    rings.push({ a: w, b: w, y, ra: r, rb: r });
    rings.push({ a: w, b: w, y: y + band, ra: r, rb: r, color: RED, slot: 'trim' });
    if (lip) rings.push({ a: w - lip, b: w - lip, y: y + band + 0.02, ra: r, rb: r, color: RED, slot: 'trim' });
  });
  rings.push({ a: 0.31, b: 0.31, y: NECK });
  for (const r of rings) r.ra ??= 0;
  loft(out, 'roof', at, rings, SHIVA, n);
  const crown = detail > 1
    ? [{ a: 0.31, b: 0.31, y: NECK }, { a: 0.37, b: 0.37, y: NECK + 0.03, color: RED, slot: 'trim' }, { a: 0.37, b: 0.37, y: NECK + 0.14, color: RED, slot: 'trim' }, { a: 0.29, b: 0.29, y: NECK + 0.17, color: RED, slot: 'trim' }, { a: 0.29, b: 0.29, y: 9.65 }, { a: 0.38, b: 0.38, y: 9.88, color: SHIVA }, { a: 0.28, b: 0.28, y: 9.9, color: SHIVA }, { a: 0.24, b: 0.24, y: 10.12 }, { a: 0.12, b: 0.12, y: 10.28 }, { a: 0.001, b: 0.001, y: 10.31 }]
    : [{ a: 0.31, b: 0.31, y: NECK }, ...(detail ? [{ a: 0.36, b: 0.36, y: 9.88, color: RED, slot: 'trim' }] : []), { a: 0.001, b: 0.001, y: 10.4, color: detail ? SHIVA : RED }];
  loft(out, 'roof', at, crown, SHIVA, 1);
  petals(out, at, 0.29, 0.29, 9.65, 9.88, 0.09, 4, detail);
  finial(out, at, 10.27, 0.72, 0.075, detail);
}

function shivaRow(out, detail) {
  for (const x of ROW.x) shiva(out, x, detail);
  const h = ROW.half,
    front = ROW.z + h;
  block(out, 'wall', ROW.x[0] - 2.12, ROW.z - 2.12, ROW.x[3] + 2.12, front + 0.12, FOOT, 1.0, PLINTH, { topSlot: 'deck', topColor: TOP });
  // The plain walls that join the temples, lower than their cornices.
  for (const i of range(3)) block(out, 'wall', ROW.x[i] + h - 0.02, front - 0.55, ROW.x[i + 1] - h + 0.02, front - 0.05, 1.0, 3.34, PEACH);
  if (detail < 1) return;
  const F = looking.front(front + 0.12);
  for (const x of ROW.x) {
    const n = pick(detail, 1, 2, 5, 5);
    for (const i of range(n)) block(out, 'step', x - 0.66, front, x + 0.66, front + 0.12 + 0.3 * (n - i) * (5 / n), i ? i / n : FOOT, (i + 1) / n - (i + 1 === n ? 0.02 : 0), MARBLE);
  }
  if (detail < 2) return;
  // Low planted beds with a red coping between the flights.
  const ends = [ROW.x[0] - 2.1, ...ROW.x.flatMap((x) => [x - 0.68, x + 0.68]), ROW.x[3] + 2.1];
  for (let i = 0; i < ends.length; i += 2) {
    const [a, b] = [ends[i], ends[i + 1]];
    stud(out, 'wall', F, a, b, FOOT, 0.36, 0, 0.75, DEEP, { top: false });
    stud(out, 'trim', F, a - 0.02, b + 0.02, 0.36, 0.46, 0, 0.8, RED, { top: false });
    face(out, 'deck', [F.P(a, 0.44, 0), F.P(b, 0.44, 0), F.P(b, 0.44, 0.78), F.P(a, 0.44, 0.78)], UP, SOIL);
  }
}

/* ---- The main temple ---- */

const T = { x: 23.89, z: -7.13, turn: -9.9 * DEG, half: 5.83, back: -3.4, mid: 0.35, front: 3.75, porch: 4.5, w: 3.1 };
const FLOORY = 0.6,
  CORNICE = 3.12;

/** A bowed cornice over one side of a room: a red line, petals and a scalloped red arch under it. */
function bow(out, F, half, y, rise, deep, detail, { lobes = 9, loops = 0, base = false }) {
  const n = pick(detail, 2, 4, 8, 16),
    top = (s) => bowed(y, rise, s);
  between(out, 'wall', F, -half, half, () => y - deep - 0.12, top, n, 0, DOME);
  if (detail < 1) return;
  between(out, 'trim', F, -half, half, (s) => top(s) - 0.07, top, n, 0.05, RED, 0.05);
  if (detail < 2) return between(out, 'trim', F, -half * 0.97, half * 0.97, (s) => top(s) - deep - 0.02, (s) => top(s) - deep * 0.45, n, 0.03, RED);
  between(out, 'trim', F, -half, half, (s) => top(s) - 0.07, (s) => top(s) - 0.07, n, 0, RED, 0.05);
  // The scallops: a red band whose lower edge hangs in points.
  const per = detail === 3 ? 4 : 2,
    m = lobes * per,
    upper = (s) => top(s) - deep * (loops ? 0.86 : 0.4),
    lower = (s) => upper(s) - 0.12 - 0.17 * (1 - Math.abs(Math.sin(((s + 1) / 2) * lobes * Math.PI)));
  between(out, 'trim', F, -half * 0.98, half * 0.98, lower, upper, m, 0.08, RED);
  between(out, 'trim', F, -half * 0.98, half * 0.98, lower, lower, m, 0, DEEP, 0.08);
  between(out, 'trim', F, -half * 0.98, half * 0.98, upper, upper, n, 0.08, RED, 0);
  if (loops) {
    between(out, 'trim', F, -half, half, (s) => top(s) - deep * 0.82, (s) => top(s) - deep * 0.82 + 0.05, n, 0.02, RED);
    if (detail === 3) for (const i of range(loops)) {
      const s = -1 + (2 * (i + 0.5)) / loops,
        u = s * half,
        w = (half / loops) * 0.62,
        a = top(s) - deep * 0.76,
        b = top(s) - 0.16;
      for (const k of SIDES) dash(out, 'trim', F, [u + k * w, a], [u + k * w, b - 0.03], 0.016, 0.02, RED);
      dash(out, 'trim', F, [u - w - 0.01, b - 0.03], [u, b + 0.02], 0.016, 0.02, RED);
      dash(out, 'trim', F, [u, b + 0.02], [u + w + 0.01, b - 0.03], 0.016, 0.02, RED);
    }
  }
  if (base) {
    // The band of tendrils under the arch.
    const at = y - 0.04,
      reach = (v) => Math.sqrt(Math.max(0, 1 - (v - top(1) + 0.08) / rise));
    stud(out, 'trim', F, -half, half, at - 0.03, at + 0.04, 0, 0.05, RED);
    flat(out, 'trim', F, -half * reach(at + 0.27), half * reach(at + 0.27), at + 0.23, at + 0.27, 0.03, RED);
    if (detail === 3) for (const i of range(Math.round(half * 9))) {
      const l = half * 0.86,
        w = l / Math.round(half * 9),
        u = -l + (2 * i + 1) * w,
        k = i % 2 ? 1 : -1;
      dash(out, 'trim', F, [u - w, at + 0.135 + k * 0.06], [u + w, at + 0.135 - k * 0.06], 0.026, 0.02, RED);
    }
  }
}

function sideDome(out, x, detail) {
  const z = -1.5,
    a = 1.15,
    b = 1.78,
    n = pick(detail, 2, 4, 6, 12),
    y = 4.0;
  for (const [F, half, rise] of [[facade([x, z + b], [1, 0]), a, 0.5], [facade([x, z - b], [-1, 0]), a, 0.5], [facade([x + a, z], [0, -1]), b, 0.76], [facade([x - a, z], [0, 1]), b, 0.76]]) bow(out, F, half, y, rise, 0.22, detail, { lobes: half > 1.5 ? 9 : 6, base: true });
  const O = { ra: 0.5, rb: 0.76 },
    rows = detail > 1
      ? [{ a: a + 0.05, b: b + 0.05, y, ...O }, { a: a - 0.02, b: b - 0.02, y: y + 0.05, ...O }, { a: 1.02, b: 1.58, y: 4.58, ra: 0.3, rb: 0.45 }, { a: 0.82, b: 1.24, y: 5.14, ra: 0.03, rb: 0.05 }, { a: 0.76, b: 1.15, y: 5.34 }, { a: 0.65, b: 0.98, y: 5.55 }, { a: 0.46, b: 0.68, y: 5.75 }, { a: 0.32, b: 0.42, y: 5.92 }, { a: 0.26, b: 0.29, y: 6.05 }]
      : [{ a: a + 0.04, b: b + 0.04, y, ...O }, { a: 0.86, b: 1.3, y: 5.14 }, ...(detail ? [{ a: 0.64, b: 0.95, y: 5.58 }] : []), { a: 0.26, b: 0.29, y: 6.05 }];
  loft(out, 'roof', [x, z], rows, DOME, n);
  crownOf(out, [x, z], 0.23, 0.26, 6.05, 0.32, 0.28, detail);
  finial(out, [x, z], 6.72, 0.55, 0.09, detail);
  if (detail > 1) for (const s of SIDES) for (const k of SIDES) finial(out, [x + s * (a - 0.08), z + k * (b - 0.08)], y + 0.12, 0.32, 0.075, detail, 0.24);
}
/** Neck mouldings, a crown of petals and a low cap. */
function crownOf(out, at, a, b, y, neck, high, detail, ridge = 0) {
  const R = { color: RED, slot: 'trim' };
  const p = y + neck,
    q = p + high,
    f = high * 0.36;
  if (detail < 2) return loft(out, 'roof', at, [{ a, b, y }, { a: a * 0.95, b: b * 0.95, y: p, ...R }, { a: a + f, b: b + f, y: q }, { a: Math.max(ridge, 0.001), b: 0.001, y: q + high * 0.9 }], DOME, 1);
  loft(out, 'roof', at, [{ a: a + 0.05, b: b + 0.05, y }, { a: a + 0.01, b: b + 0.01, y: y + neck * 0.3, ...R }, { a: a - 0.03, b: b - 0.03, y: y + neck * 0.42, ...R }, { a: a - 0.03, b: b - 0.03, y: y + neck * 0.72, color: detail === 3 ? DOME : RED, slot: detail === 3 ? 'roof' : 'trim' }, { a: a + 0.05, b: b + 0.05, y: y + neck * 0.8, ...R }, { a: a + 0.05, b: b + 0.05, y: y + neck * 0.95, ...R }, { a: a - 0.02, b: b - 0.02, y: p, ...R }, { a: a + f, b: b + f, y: q }, { a: a + f * 0.4, b: b + f * 0.4, y: q + 0.02 }, { a: a * 0.72 + ridge * 0.2, b: b * 0.66, y: q + high * 0.5 }, { a: Math.max(ridge, 0.001), b: 0.02, y: q + high * 0.75 }], DOME, 1);
  petals(out, at, a - 0.02, b - 0.02, p, q, f + 0.02, Math.round(Math.max(a, b) * 11), detail);
}

function middleTower(out, detail) {
  const z = -1.5,
    a = 2.95,
    b = 2.3,
    y = 4.35,
    n = pick(detail, 2, 5, 8, 16),
    O = { ra: 1.3, rb: 1.3 };
  // Its walls stand a little proud of the side rooms at the back.
  block(out, 'wall', -a, z - b, a, z + b, FOOT, 3.92, WALL, { top: false });
  for (const [F, half, front] of [[looking.front(z + b), a, true], [looking.back(z - b), a, false], [facade([a, z], [0, -1]), b, false], [facade([-a, z], [0, 1]), b, false]]) {
    if (front || half === b) bow(out, F, half, y, 1.3, 0.38, detail, { lobes: half === a ? 11 : 9, loops: half === a ? 26 : 19 });
    else {
      // The back shows a plain gable under a red line.
      between(out, 'wall', F, -half, half, () => 3.85, (s) => bowed(y, 1.3, s), n, 0, DOME);
      if (detail) between(out, 'trim', F, -half, half, (s) => bowed(y - 0.09, 1.3, s), (s) => bowed(y, 1.3, s), n, 0.05, RED, 0.05);
    }
  }
  const E = [2.3, 1.56];
  loft(out, 'roof', [0, z], detail > 1
    ? [{ a: a + 0.05, b: b + 0.05, y, ...O }, { a: a - 0.03, b: b - 0.03, y: y + 0.05, ...O }, { a: 2.78, b: 2.08, y: 5.15, ra: 0.86, rb: 0.86 }, { a: E[0], b: E[1], y: 6.16 }, { a: E[0], b: E[1], y: 6.52 }]
    : [{ a: a + 0.04, b: b + 0.04, y, ...O }, { a: E[0], b: E[1], y: 6.16 }, ...(detail ? [{ a: E[0], b: E[1], y: 6.52 }] : [])], DOME, n);
  loft(out, 'roof', [0, z], detail > 1
    ? [{ a: E[0], b: E[1], y: 6.52 }, { a: 2.2, b: 1.47, y: 6.59 }, { a: 1.83, b: 1.2, y: 6.76 }, { a: 1.58, b: 1.02, y: 6.96 }, { a: 1.46, b: 0.93, y: 7.17 }, { a: 1.22, b: 0.75, y: 7.42 }, { a: 0.92, b: 0.52, y: 7.64 }, { a: 0.72, b: 0.36, y: 7.8 }, { a: 0.66, b: 0.31, y: 7.92 }]
    : [{ a: E[0], b: E[1], y: detail ? 6.52 : 6.16 }, { a: 1.52, b: 0.98, y: 7.05 }, ...(detail ? [{ a: 1.12, b: 0.68, y: 7.5 }] : []), { a: 0.66, b: 0.31, y: 7.92 }], DOME, 1);
  crownOf(out, [0, z], 0.62, 0.28, 7.9, 0.46, 0.34, detail, 0.34);
  for (const x of [-0.34, 0, 0.34]) finial(out, [x, z], 8.92, x ? 0.44 : 0.62, x ? 0.08 : 0.1, detail);
  if (detail < 2) return;
  for (const s of SIDES) for (const k of SIDES) {
    finial(out, [s * (a - 0.1), z + k * (b - 0.1)], y + 0.08, 0.4, 0.09, detail, 0.42);
    finial(out, [s * (E[0] - 0.14), z + k * (E[1] - 0.14)], 6.5, 0.4, 0.09, detail, 0.36);
  }
}

/** Cornice of the side rooms and the verandah: two red lines on the back part, brackets and one heavy red mould on the front. */
function templeWalls(out, detail) {
  const back = rect(-T.half, T.back, T.half, T.mid),
    fore = rect(-T.half, T.mid, T.half, T.front);
  mould(out, 'wall', back, detail > 1
    ? [[0, FOOT], [0, CORNICE], [0.16, CORNICE + 0.05, RED, 'trim'], [0.2, CORNICE + 0.15, RED, 'trim'], [0.09, CORNICE + 0.19, WALL], [0.07, CORNICE + 0.33, WALL], [0.12, CORNICE + 0.35, RED, 'trim'], [0.12, CORNICE + 0.43, RED, 'trim'], [0.0, CORNICE + 0.46, WALL], [0, 3.92, WALL]]
    : detail ? [[0, FOOT], [0, CORNICE], [0.18, CORNICE + 0.02, RED, 'trim'], [0.18, CORNICE + 0.15, RED, 'trim'], [0.02, CORNICE + 0.17, WALL], [0, 3.92, WALL]] : [[0, FOOT], [0, 3.92]], WALL);
  for (const s of SIDES) lid(out, 'roof', s < 0 ? rect(-T.half, T.back, -T.w, T.mid) : rect(T.w, T.back, T.half, T.mid), 3.92, DOME);
  // The verandah: plain end walls, three arches on either side of the porch.
  for (const s of SIDES) {
    const F = s < 0 ? looking.left(-T.half) : looking.right(T.half),
      [p, q] = s < 0 ? [T.mid, T.front] : [-T.front, -T.mid];
    flat(out, 'wall', F, p, q, FOOT, CORNICE + 0.12, 0, WALL);
  }
  const Y = 3.52,
    rows = detail > 1 ? [[0, CORNICE], [0.03, CORNICE + 0.14, detail === 3 ? WALL : RED, detail === 3 ? 'wall' : 'trim'], [0.2, CORNICE + 0.18, RED, 'trim'], [0.24, CORNICE + 0.36, RED, 'trim'], [0.12, Y, RED, 'trim']] : detail ? [[0, CORNICE], [0.2, CORNICE + 0.1, RED, 'trim'], [0.2, Y, RED, 'trim']] : [[0, CORNICE], [0, Y, RED, 'trim']];
  const path = [[-T.half, T.mid], [-T.half, T.front], [-T.w, T.front]],
    other = [[T.w, T.front], [T.half, T.front], [T.half, T.mid]];
  for (const line of [path, other]) mould(out, 'wall', line, rows, WALL, { closed: false });
  lid(out, 'deck', rect(-T.half - 0.1, T.mid, T.half + 0.1, T.front + 0.1), Y - 0.02, TOP);
  const F = looking.front(T.front);
  if (detail === 3) {
    // Brackets under the mould.
    for (const s of SIDES) {
      for (const i of range(8)) stud(out, 'trim', F, s * (T.w + 0.2 + i * 0.335) - 0.06, s * (T.w + 0.2 + i * 0.335) + 0.06, CORNICE + 0.02, CORNICE + 0.18, 0, 0.13, RED, { bottom: true, top: false });
      const E = s < 0 ? looking.left(-T.half) : looking.right(T.half),
        c = -s * ((T.mid + T.front) / 2);
      for (const i of range(10)) stud(out, 'trim', E, c - 1.52 + i * 0.335 - 0.06, c - 1.52 + i * 0.335 + 0.06, CORNICE + 0.02, CORNICE + 0.18, 0, 0.13, RED, { bottom: true, top: false });
    }
  }
  const holes = (s) => [[5.45, 0.18, 0.3], [4.45, 0.4, 0.52], [3.45, 0.18, 0.3]].map(([u, half, rise]) => ({ u: s * u, half, low: FLOORY, spring: 2.05, rise, kind: 'round' }));
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [-T.half, -T.w] : [T.w, T.half];
    wall(out, 'wall', F, a, b, FOOT, CORNICE + 0.05, detail > 1 ? holes(s) : [], WALL, { steps: detail === 3 ? 4 : 2 });
    if (detail === 1) for (const h of holes(s)) flat(out, 'dark', F, h.u - h.half, h.u + h.half, FLOORY, 2.3, 0.02, DARK);
    if (detail < 2) continue;
    for (const h of holes(s)) {
      const line = arch(h, detail === 3 ? 4 : 2);
      strip(out, 'wall', F, line, line, -0.42, 0, WALL);
      surround(out, 'trim', F, { ...h, low: 2.0 }, 0.06, 0.05, RED, detail === 3 ? 4 : 2, { edge: detail === 3 ? 1 : 0 });
      if (detail === 3) for (const k of SIDES) stud(out, 'trim', F, h.u + k * (h.half + 0.06) - 0.1, h.u + k * (h.half + 0.06) + 0.1, 1.95, 2.02, 0, 0.07, RED, { bottom: true });
    }
    // A painted vine between two red lines, and green capitals between the arches.
    flat(out, 'trim', F, a, b, 2.74, 2.78, 0.02, RED);
    flat(out, 'trim', F, a, b, 3.0, 3.05, 0.02, RED);
    if (detail === 3) {
      for (const i of range(13)) dash(out, 'trim', F, [a + 0.1 + i * 0.2, 2.84 + (i % 2) * 0.1], [a + 0.3 + i * 0.2, 2.94 - (i % 2) * 0.1], 0.028, 0.02, GREEN);
      for (const u of [4.97, 3.93]) fan(out, 'trim', [F.P(s * u - 0.05, 2.32, 0.03), F.P(s * u + 0.05, 2.32, 0.03), F.P(s * u + 0.17, 2.6, 0.03), F.P(s * u - 0.17, 2.6, 0.03)], GREEN);
    }
  }
  if (detail > 1) {
    // The verandah behind the arches: its dark back wall and floor.
    flat(out, 'dark', F, -T.half, T.half, FLOORY, CORNICE, -0.9, DARK);
    face(out, 'deck', [F.P(-T.half, FLOORY, -0.9), F.P(T.half, FLOORY, -0.9), F.P(T.half, FLOORY, 0.02), F.P(-T.half, FLOORY, 0.02)], UP, FLOOR);
    face(out, 'dark', [F.P(-T.half, 2.7, -0.9), F.P(T.half, 2.7, -0.9), F.P(T.half, 2.7, 0), F.P(-T.half, 2.7, 0)], DOWN, DARK);
  }
}

function porch(out, detail) {
  const F = looking.front(T.porch),
    [a, b] = [-T.w, T.w],
    holes = [-1.78, 0, 1.78].map((u) => ({ u, half: 0.48, low: FLOORY, spring: 1.95, rise: 0.56, kind: detail === 3 ? 'cusped' : 'round', lobes: 4, bite: 0.1 })),
    steps = 3;
  wall(out, 'wall', F, a, b, FOOT, CORNICE + 0.1, detail > 1 ? holes : [], WALL, { steps });
  for (const s of SIDES) {
    const E = s < 0 ? looking.left(-T.w) : looking.right(T.w),
      [p, q] = s < 0 ? [T.front, T.porch] : [-T.porch, -T.front];
    flat(out, 'wall', E, p, q, FOOT, CORNICE + 0.1, 0, WALL);
  }
  // The red mould and the parapet of petals, which runs back along both sides to the middle tower.
  const ring = [[a, 0.7], [a, T.porch], [b, T.porch], [b, 0.7]];
  mould(out, 'wall', ring, detail > 1
    ? [[0, CORNICE + 0.05], [0.2, CORNICE + 0.12, RED, 'trim'], [0.24, CORNICE + 0.28, RED, 'trim'], [0.1, CORNICE + 0.36, RED, 'trim'], [0.06, 3.52, DEEP, 'trim'], [0.1, 3.8, detail === 3 ? DOME : RED, detail === 3 ? 'roof' : 'trim'], [0.13, 3.88, DOME, 'roof'], [-0.12, 3.9, DOME, 'roof'], [-0.12, 3.5, WALL]]
    : [[0, CORNICE], [0.18, CORNICE + 0.12, RED, 'trim'], [0.18, 3.5, RED, 'trim'], [0.1, 3.88, DOME, 'roof']], WALL, { closed: false });
  lid(out, 'deck', rect(a, 0.7, b, T.porch), detail > 1 ? 3.52 : 3.86, TOP);
  if (detail === 3) for (const [G, p, q] of [[F, a, b], [looking.left(a), 1.1, T.porch], [looking.right(b), -T.porch, -1.1]]) {
    const n = Math.round((q - p) / 0.19);
    for (const i of range(n)) {
      const u = mix(p, q, (i + 0.5) / n),
        t = (v, w, d) => G.P(u + v, w, d);
      fan(out, 'trim', [t(-0.055, 3.55, 0.075), t(0.055, 3.55, 0.075), t(0.055, 3.71, 0.098), t(0, 3.78, 0.108), t(-0.055, 3.71, 0.098)], RED);
    }
  }
  if (detail > 1) for (const s of SIDES) finial(out, [s * (T.w - 0.08), T.porch - 0.08], 3.88, 0.42, 0.1, detail, 0.36);
  if (detail === 1) for (const h of holes) flat(out, 'dark', F, h.u - h.half, h.u + h.half, FLOORY, 2.4, 0.02, DARK);
  if (detail < 2) return;
  for (const h of holes) {
    const line = arch(h, steps);
    strip(out, 'wall', F, line, line, -0.3, 0, WALL);
    surround(out, 'trim', F, { ...h, low: 1.93 }, 0.05, 0.05, RED, steps, { edge: detail === 3 ? 1 : 0 });
  }
  // Red frames: uprights over the paired columns, two rails across.
  const posts = [-2.67, -1.13, -0.65, 0.65, 1.13, 2.67];
  for (const y of [1.88, 2.7, 2.98]) stud(out, 'trim', F, -2.75, 2.75, y, y + 0.07, 0, 0.05, RED, { bottom: true });
  for (const h of holes) flat(out, 'wall', F, h.u - h.half, h.u + h.half, 1.87, 1.96, 0.052, DARK);
  for (const u of posts) stud(out, 'trim', F, u - 0.05, u + 0.05, 1.9, 3.03, 0, 0.052, RED, { top: false });
  for (const u of [-2.4, -1.13, -0.65, 0.65, 1.13, 2.4]) {
    const [x, , z] = F.P(u, 0, 0.02);
    turn(out, 'trim', [x, z], detail === 3 ? [[FLOORY, 0.13], [0.72, 0.13], [0.8, 0.08], [0.98, 0.115], [1.1, 0.07], [1.5, 0.085], [1.76, 0.07], [1.9, 0.12]] : [[FLOORY, 0.11], [1.9, 0.09]], detail === 3 ? 8 : 5, RED, { capTop: false });
  }
  if (detail < 3) return;
  for (const u of [-0.89, 0.89]) {
    flat(out, 'trim', F, u - 0.13, u + 0.13, 2.0, 2.64, 0.02, GREEN);
    for (const i of range(6)) flat(out, 'trim', F, u - 0.08 + (i % 2) * 0.09, u - 0.01 + (i % 2) * 0.09, 2.14 + i * 0.08, 2.2 + i * 0.08, 0.035, RED);
    flat(out, 'trim', F, u - 0.12, u + 0.12, 2.8, 2.95, 0.02, GREEN);
  }
  for (const h of holes) for (const s of SIDES) {
    // A white horse rearing in each spandrel.
    const at = (p, q) => F.P(h.u + s * p, q, 0.03),
      put = (pts) => fan(out, 'trim', s > 0 ? pts : pts.slice().reverse(), WHITE);
    put([at(0.36, 2.44), at(0.42, 2.34), at(0.52, 2.38), at(0.5, 2.54), at(0.4, 2.56)]);
    put([at(0.27, 2.58), at(0.4, 2.5), at(0.43, 2.6), at(0.31, 2.67)]);
    put([at(0.47, 2.2), at(0.5, 2.2), at(0.52, 2.4), at(0.45, 2.38)]);
  }
}

function temple(model, detail) {
  const out = placed(model, T.x, T.z, T.turn, { squeeze: 0.93, from: FLOORY });
  templeWalls(out, detail);
  middleTower(out, detail);
  for (const s of SIDES) sideDome(out, s * 4.62, detail);
  porch(out, detail);
  // A low painted kerb along the end wall, where the potted palms stand.
  if (detail > 1) block(out, 'wall', -T.half - 1.0, T.back + 0.4, -T.half + 0.02, T.front - 0.6, FOOT, COURT + 0.42, BLUE, { topSlot: 'deck', topColor: TOP });
}

/* ---- The prayer hall with its terrace and gates ---- */

const H = { x: 26.87, z: 8.24, turn: -9.4 * DEG, a: 7.69, b: 10.735, soffit: 5.3, top: 5.64 };
const GATES = [6.7, 17.0].map((t) => t - H.b);
const EDGE = -H.a - 1.75; // the planted terrace's tiled front

function gate(level, z, detail) {
  const out = placed(level, 0, 0, 0, { squeeze: 0.93, from: FLOORY });
  const x = -H.a - 1.5,
    deep = 1.6,
    F = facade([x, z], [0, 1]),
    B = facade([x + deep, z], [0, -1]),
    open = { u: 0, half: 1.25, low: 3.0, spring: 3.0, rise: 1.02, kind: 'round' },
    n = pick(detail, 1, 2, 4, 8);
  if (detail < 1) {
    for (const s of SIDES) block(out, 'wall', x, z + (s < 0 ? -2 : 1.25), x + deep, z + (s < 0 ? -1.25 : 2), FOOT, 3.0, CREAM, { top: false });
    block(out, 'wall', x, z - 2.85, x + deep, z + 2.85, 3.5, 4.3, CREAM, { bottom: true });
    block(out, 'wall', x, z - 1.8, x + deep, z + 1.8, 4.3, 5.1, CREAM);
    flat(out, 'dark', shift(F, -0.5), -1.25, 1.25, FLOORY, 3.5, 0, STEEL);
    return block(out, 'step', x - 1.2, z - 3.2, x + deep, z + 3.2, FOOT, 0.3, MARBLE);
  }
  const quarter = (k) => range(n + 1).map((i) => { const t = (i / n) * Math.PI * 0.5; return [k * (2.85 - 0.85 * Math.cos(t)), 3.0 + 0.85 * Math.sin(t)]; });
  for (const s of SIDES) {
    const [p, q] = s < 0 ? [-2.0, -1.25] : [1.25, 2.0],
      z0 = z + p,
      z1 = z + q;
    block(out, 'wall', x, z0, x + deep, z1, FOOT, 2.72, CREAM, { top: false });
    if (detail > 1) {
      block(out, 'trim', x - 0.08, z0 - 0.08, x + deep + 0.08, z1 + 0.08, 0.55, 1.05, TAN);
      mould(out, 'trim', rect(x, z0, x + deep, z1), detail === 3 ? [[0, 2.62], [0.1, 2.62], [0.1, 2.72], [0.18, 2.72], [0.18, 2.81], [0.26, 2.81], [0.26, 2.9], [0.32, 2.9], [0.32, 3.0]] : [[0, 2.62], [0.26, 2.78], [0.32, 2.88], [0.32, 3.0]], TAN, { top: true });
    } else block(out, 'trim', x - 0.24, z0 - 0.24, x + deep + 0.24, z1 + 0.24, 2.68, 3.0, TAN, { bottom: detail > 0 });
  }
  for (const [G, m] of [[F, 1], [B, -1]]) {
    wall(out, 'wall', G, -2.0, 2.0, 3.0, 4.3, [open], CREAM, { steps: n });
    flat(out, 'wall', G, -1.8, 1.8, 4.3, 5.1, 0, CREAM);
    for (const s of SIDES) {
      const c = quarter(s);
      for (let i = 0; i < n; i++) {
        const [p, q] = s > 0 ? [c[i], c[i + 1]] : [c[i + 1], c[i]];
        quad4(out, 'wall', G.P(p[0], p[1]), G.P(q[0], q[1]), G.P(q[0], 4.3), G.P(p[0], 4.3), CREAM);
        if (m > 0) face(out, 'wall', [G.P(...c[i], 0), G.P(...c[i + 1], 0), G.P(...c[i + 1], -deep), G.P(...c[i], -deep)], [0, -1, s * 0.6], CREAM);
      }
    }
    // The keystone and the little red niches.
    if (detail < 1) continue;
    const key = [[-0.2, 3.93], [0.2, 3.93], [0.34, 5.14], [-0.34, 5.14]];
    face(out, 'trim', key.map(([u, y]) => G.P(u, y, 0.12)), [G.normal[0], 0, G.normal[1]], TAN);
    if (detail < 2) continue;
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) quad4(out, 'trim', G.P(...key[i], 0), G.P(...key[j], 0), G.P(...key[j], 0.12), G.P(...key[i], 0.12), TAN);
    for (const u of [-1.72, 1.72]) {
      const niche = { u, half: 0.13, low: 3.45, spring: 3.72, rise: 0.19 };
      surround(out, 'trim', G, niche, 0.09, 0.05, TAN, detail === 3 ? 3 : 1);
      pane(out, 'trim', G, arch(niche, detail === 3 ? 3 : 1), 0.02, RED);
    }
  }
  const line = arch(open, n);
  strip(out, 'wall', F, line, line, -deep, 0, CREAM);
  for (const s of SIDES) {
    const S = s < 0 ? facade([x, z - 2.85], [-1, 0]) : facade([x, z + 2.85], [1, 0]),
      K = s < 0 ? facade([x, z - 1.8], [-1, 0]) : facade([x, z + 1.8], [1, 0]),
      [p, q] = s < 0 ? [-deep, 0] : [0, deep];
    flat(out, 'wall', S, p, q, 3.85, 4.3, 0, CREAM);
    flat(out, 'wall', K, p, q, 4.3, 5.1, 0, CREAM);
    face(out, 'deck', [[x, 4.3, z + s * 1.8], [x, 4.3, z + s * 2.85], [x + deep, 4.3, z + s * 2.85], [x + deep, 4.3, z + s * 1.8]], UP, TOP);
  }
  face(out, 'deck', [[x, 5.1, z - 1.8], [x, 5.1, z + 1.8], [x + deep, 5.1, z + 1.8], [x + deep, 5.1, z - 1.8]], UP, TOP);
  // Marble steps on three sides, six risers.
  const m = pick(detail, 1, 3, 6, 6);
  for (const i of range(m)) {
    const w = (m - 1 - i) * (0.36 * (6 / m));
    block(out, 'step', x - 0.35 - w, z - 2.3 - w, x + deep, z + 2.3 + w, i ? mix(COURT, FLOORY, i / m) : FOOT, mix(COURT, FLOORY, (i + 1) / m) + (i + 1 === m ? 0.015 : 0), MARBLE);
  }
  if (detail < 2) return flat(out, 'dark', shift(F, -0.5), -1.25, 1.25, FLOORY, 3.0, 0, STEEL);
  // The iron gate: two leaves of a square fret with cut-off upper corners.
  const G = shift(F, -0.55);
  for (const s of SIDES) {
    const at = (u) => s * u,
      bar = (u, U, y, Y) => { const [p, q] = [at(u), at(U)].sort((a, b) => a - b); stud(out, 'metal', G, p, q, y, Y, -0.02, 0.02, STEEL, { bottom: true }); };
    for (const u of detail === 3 ? [0.02, 0.22, 0.42, 0.62, 0.82, 1.02, 1.21] : [0.02, 0.42, 0.82, 1.21]) bar(u, u + 0.03, FLOORY + 0.05, u < 0.9 ? 3.2 : 2.85);
    for (const y of detail === 3 ? [0.65, 0.9, 1.15, 1.4, 1.65, 1.9, 2.15, 2.4, 2.65, 2.85] : [0.65, 1.3, 1.9, 2.5]) bar(0, 1.24, y, y + 0.03);
    bar(0, 0.85, 3.17, 3.2);
    dash(out, 'metal', G, [at(0.85), 3.19], [at(1.24), 2.86], 0.02, 0.02, STEEL);
    if (detail === 3) for (const y of [1.05, 2.05]) for (const [p, q, r, t] of [[0.6, 0.66, y - 0.2, y + 0.45], [0.3, 0.95, y + 0.1, y + 0.16], [0.3, 0.6, y + 0.39, y + 0.45], [0.66, 0.95, y - 0.2, y - 0.14], [0.3, 0.36, y - 0.2, y + 0.16], [0.89, 0.95, y + 0.1, y + 0.45]]) bar(p, q, r, t);
  }
}

/** A cream dwarf wall with a white lattice screen on it, from [x, z] to [X, Z]. */
function screen(out, a, b, detail) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    F = facade(a, [b[0] - a[0], b[1] - a[1]]);
  stud2(out, 'wall', F, 0, l, FOOT, 1.36, 0.16, CREAM);
  if (detail < 2) return;
  stud2(out, 'metal', F, 0, l, 2.12, 2.17, 0.05, LATTICE, true);
  const n = Math.max(1, Math.round(l / (detail === 3 ? 0.3 : 1.6)));
  for (const i of range(n + 1)) {
    const post = i % (detail === 3 ? 8 : 1) === 0,
      w = post ? 0.03 : 0.012;
    flat(out, 'metal', F, Math.max(0, (i * l) / n - w), Math.min(l, (i * l) / n + w), 1.36, 2.12, 0, LATTICE);
  }
  if (detail === 3) {
    for (const y of [1.5, 1.74, 1.98]) flat(out, 'metal', F, 0, l, y, y + 0.022, 0.004, LATTICE);
    for (const i of range(n)) flat(out, 'metal', F, ((i + (i % 2 ? 0.1 : 0.5)) * l) / n, ((i + (i % 2 ? 0.6 : 0.95)) * l) / n, 1.62 + (i % 2) * 0.24, 1.64 + (i % 2) * 0.24, 0.004, LATTICE);
  }
}

function hall(model, detail) {
  const out = placed(model, H.x, H.z, H.turn),
    ring = rect(-H.a, -H.b, H.a, H.b);
  // The roof: one thin slab far out over its beams.
  mould(out, 'deck', ring, [[0, H.soffit], [0, H.top]], SLAB);
  lid(out, 'deck', ring, H.top, TOP);
  face(out, 'deck', ring.map(([x, z]) => [x, H.soffit, z]), DOWN, SOFFIT);
  const cols = { x: [-H.a + 2.7, H.a - 2.7], z: [-8.0, 0, 8.0] },
    low = 4.82;
  if (detail > 1) {
    const inset = [H.a - 1.6, H.b - 1.6];
    for (const s of SIDES) {
      block(out, 'deck', s * inset[0] - 0.14, -inset[1], s * inset[0] + 0.14, inset[1], low, H.soffit, COLUMN, { bottom: true, top: false });
      block(out, 'deck', -inset[0], s * inset[1] - 0.14, inset[0], s * inset[1] + 0.14, low, H.soffit, COLUMN, { bottom: true, top: false });
    }
    for (const x of cols.x) block(out, 'deck', x - 0.15, -inset[1], x + 0.15, inset[1], low - 0.06, H.soffit, COLUMN, { bottom: true, top: false });
    for (const z of cols.z) block(out, 'deck', -inset[0], z - 0.15, inset[0], z + 0.15, low - 0.06, H.soffit, COLUMN, { bottom: true, top: false });
    if (detail === 3) for (const z of [-4, 4]) block(out, 'deck', -inset[0], z - 0.11, inset[0], z + 0.11, low + 0.08, H.soffit, COLUMN, { bottom: true, top: false });
  }
  for (const x of cols.x) for (const z of cols.z) {
    turn(out, 'wall', [x, z], detail > 1 ? [[FLOORY, 0.31], [4.3, 0.31], [4.36, 0.36], [low - 0.06, 0.55]] : [[FLOORY, 0.32], [H.soffit, 0.32]], pick(detail, 4, 5, 8, 16), COLUMN, { capTop: false });
  }
  // The terrace, one metre over the court, runs on under the temple's porch.
  const north = -H.b - 0.35,
    south = H.b + 0.2,
    east = H.a - 0.4,
    inner = -H.a - 0.5,
    foot = [[EDGE + 0.02, north], [EDGE + 0.02, south], [east, south], [east, north]];
  mould(out, 'wall', foot, [[0, FOOT], [0, FLOORY]], TILE);
  lid(out, 'deck', foot, FLOORY, FLOOR);
  const runs = [[north, GATES[0] - 2.3], [GATES[0] + 2.3, GATES[1] - 2.3], [GATES[1] + 2.3, south]];
  if (detail) for (const [a, b] of runs) {
    // Planted beds behind the tiled front.
    const F = facade([EDGE, (a + b) / 2], [0, 1]),
      h = (b - a) / 2;
    stud(out, 'wall', F, -h, h, FOOT, 0.68, -0.14, 0, TILE);
    if (detail > 1) face(out, 'deck', [[EDGE + 0.1, 0.66, a], [EDGE + 0.1, 0.66, b], [inner, 0.66, b], [inner, 0.66, a]], UP, SOIL);
    if (detail === 3) for (const y of [0.0, 0.33]) flat(out, 'wall', F, -h, h, y, y + 0.012, 0.004, LINE);
    screen(out, [inner, a], [inner, b], detail);
    if (detail > 1) for (const z of [a, b]) block(out, 'wall', EDGE, z - 0.07, inner, z + 0.07, FOOT, 0.68, TILE);
  }
  if (detail) {
    screen(out, [inner, south - 0.1], [east, south - 0.1], detail);
    screen(out, [east - 0.1, -H.b + 0.6], [east - 0.1, south - 0.1], detail);
  }
  for (const z of GATES) gate(out, z, detail);
}

/* ---- The gate tower ---- */

const G = { x: -8.72, z: 23.38, turn: -3.0 * DEG, a: 3.05, b: 1.75, string: 4.2, eave: 6.0 };

function gateTower(model, detail) {
  const out = placed(model, G.x, G.z, G.turn),
    pass = { u: 0, half: 1.25, low: FOOT, spring: 2.1, rise: 1.25, kind: 'round' },
    steps = pick(detail, 1, 2, 4, 8),
    faces2 = [looking.back(-G.b), looking.front(G.b)],
    room = [-1.3, 0, 1.3].map((u) => ({ u, half: 0.41, low: G.string + 0.16, spring: 5.0, rise: 0.41, kind: 'round' }));
  for (const F of faces2) {
    wall(out, 'wall', F, -G.a, G.a, FOOT, G.string, [pass], CREAM, { steps });
    wall(out, 'wall', F, -G.a, G.a, G.string, G.eave, detail > 1 ? room : [], CREAM, { steps: Math.ceil(steps / 2) });
    if (detail === 1) for (const h of room) flat(out, 'dark', F, h.u - h.half, h.u + h.half, h.low, h.spring + 0.2, 0.02, DARK);
  }
  const line = arch({ ...pass, low: -0.02 }, steps);
  strip(out, 'wall', faces2[1], line, line, -2 * G.b, 0, CREAM);
  if (detail) face(out, 'deck', [[-1.25, 0.02, -G.b], [1.25, 0.02, -G.b], [1.25, 0.02, G.b], [-1.25, 0.02, G.b]], UP, TOP);
  for (const s of SIDES) {
    const F = s < 0 ? looking.left(-G.a) : looking.right(G.a),
      window = { u: s * -0.12, half: 0.43, low: 3.95, spring: 5.55, kind: 'flat' };
    wall(out, 'wall', F, -G.b, G.b, FOOT, G.eave, detail > 1 ? [window] : [], CREAM);
    if (detail > 1) strip(out, 'wall', F, arch(window), arch(window), -0.35, 0, CREAM);
    if (detail > 1) flat(out, 'trim', F, -G.b, G.b, FOOT, 0.3, 0.02, DEEP);
  }
  // The roof slab, thin and red at its edge.
  const over = 0.36,
    ring = rect(-G.a - over, -G.b - over, G.a + over, G.b + over);
  mould(out, 'trim', ring, [[0, G.eave], [0, G.eave + 0.1]], RED);
  face(out, 'wall', ring.map(([x, z]) => [x, G.eave, z]), DOWN, CREAM);
  loft(out, 'deck', [0, 0], [{ a: G.a + over, b: G.b + over, y: G.eave + 0.1 }, { a: G.a * 0.55, b: 0.02, y: G.eave + 0.3 }], TOP, 1);
  if (detail < 1) return;
  for (const F of faces2) {
    if (detail > 1) stud(out, 'trim', F, -G.a, G.a, G.string, G.string + 0.15, 0, 0.13, RED, { bottom: true });
    else flat(out, 'trim', F, -G.a, G.a, G.string, G.string + 0.15, 0.02, RED);
    if (detail < 2) continue;
    face(out, 'deck', [F.P(-G.a, G.string + 0.02, 0), F.P(G.a, G.string + 0.02, 0), F.P(G.a, G.string + 0.02, -G.b), F.P(-G.a, G.string + 0.02, -G.b)], UP, TOP);
    // Lines of red paint: the arch, two rails and paired uprights.
    surround(out, 'trim', F, { ...pass, low: 2.1 }, 0.07, 0.03, RED, steps, { edge: 0 });
    const L = [[-2.3, 2.3, 3.92, 4.0], [-2.3, 2.3, 3.54, 3.62]];
    for (const [a, b, y, Y] of L) flat(out, 'trim', F, a, b, y, Y, 0.03, RED);
    for (const s of SIDES) {
      for (const [u, w] of [[2.26, 0.05], [1.95, 0.1]]) flat(out, 'trim', F, s * u - w / 2, s * u + w / 2, 2.1, 4.0, 0.03, RED);
      stud(out, 'trim', F, s * 1.78 - 0.55, s * 1.78 + 0.55, 1.93, 2.1, 0, 0.1, RED, { bottom: true });
      if (detail === 3) for (const u of [1.45, 2.05]) flat(out, 'trim', F, s * u - 0.12, s * u + 0.12, 0.42, 1.6, 0.03, RED);
      flat(out, 'trim', F, s * 2.15 - 0.9, s * 2.15 + 0.9, FOOT, 0.3, 0.025, DEEP);
    }
    for (const h of room) {
      const l = arch(h, Math.ceil(steps / 2));
      strip(out, 'wall', F, l, l, -0.35, 0, CREAM);
    }
    for (const [a, b] of [[-2.3, -1.71], [-0.89, -0.41], [0.41, 0.89], [1.71, 2.3]]) stud(out, 'trim', F, a, b, 4.87, 5.0, 0, 0.07, RED, { bottom: true });
  }
}

/* ---- The small open shrine ---- */

const S = { x: -11.48, z: 16.88, turn: -2.9 * DEG, h: 2.24, plinth: 1.1, eave: 3.45 };

function shrine(model, detail) {
  const out = placed(model, S.x, S.z, S.turn),
    h = S.h,
    n = pick(detail, 1, 2, 3, 6);
  block(out, 'trim', -h - 0.12, -h - 0.12, h + 0.12, h + 0.12, FOOT, S.plinth, DEEP, { topSlot: 'deck', topColor: TOP });
  // The wall of the inner cell, seen through the arches.
  if (detail) block(out, 'wall', -1.05, -1.05, 1.05, 1.05, S.plinth, S.eave, PEACH, { top: false });
  const holes = [-1.24, 0, 1.24].map((u) => ({ u, half: 0.52, low: S.plinth, spring: 2.36, rise: 0.5, kind: detail === 3 ? 'cusped' : 'round', lobes: 4, bite: 0.12 }));
  for (const k of range(4)) {
    const F = [looking.front(h), looking.right(h), looking.back(-h), looking.left(-h)][k];
    wall(out, 'wall', F, -h, h, S.plinth, S.eave, detail > 1 ? holes : [], PEACH, { steps: detail === 3 ? 2 : 3 });
    if (detail === 1) for (const o of holes) flat(out, 'dark', F, o.u - o.half, o.u + o.half, S.plinth, 2.75, 0.02, DARK);
    if (detail < 2) continue;
    for (const o of holes) {
      const line = arch(o, detail === 3 ? 2 : 3);
      strip(out, 'wall', F, line, line, -0.24, 0, PEACH);
      surround(out, 'trim', F, { ...o, low: 2.34 }, 0.07, 0.03, RED, detail === 3 ? 2 : 3, { edge: 0 });
      if (detail === 3) {
        for (const u of range(5)) flat(out, 'metal', F, o.u - 0.42 + u * 0.21 - 0.008, o.u - 0.42 + u * 0.21 + 0.008, S.plinth, headAt(line, o.u - 0.42 + u * 0.21), -0.12, STEEL);
        for (const v of range(7)) flat(out, 'metal', F, o.u - 0.52, o.u + 0.52, 1.25 + v * 0.18, 1.266 + v * 0.18, -0.118, STEEL);
        for (const s of SIDES) dash(out, 'trim', F, [o.u + s * 0.1, 2.98], [o.u + s * 0.46, 2.86], 0.05, 0.03, RED);
      }
    }
    // Red round columns on both sides of every arch, turquoise panels with cut corners in the base.
    for (const u of [-1.82, -0.62, 0.62, 1.82]) {
      const [x, , z] = F.P(u, 0, -0.02);
      turn(out, 'trim', [x, z], detail === 3 ? [[S.plinth, 0.14], [1.18, 0.14], [1.26, 0.085], [2.2, 0.078], [2.26, 0.13], [2.38, 0.13]] : [[S.plinth, 0.1], [2.38, 0.09]], detail === 3 ? 8 : 5, RED, { capTop: false });
    }
    const B = shift(F, 0.12);
    for (const u of [-1.55, 0, 1.55]) {
      const [w, y, Y, c] = [0.6, 0.5, 0.9, 0.09];
      fan(out, 'trim', [[u - w + c, y], [u + w - c, y], [u + w, y + c], [u + w, Y - c], [u + w - c, Y], [u - w + c, Y], [u - w, Y - c], [u - w, y + c]].map(([p, q]) => B.P(p, q, 0.015)), TURQUOISE);
    }
  }
  // The eave, a thin slab edged in red, and the parapet that sweeps down between its posts.
  const o = 0.46,
    ring = rect(-h - o, -h - o, h + o, h + o);
  mould(out, 'trim', ring, [[0, S.eave], [0, S.eave + 0.09]], RED);
  face(out, 'wall', ring.map(([x, z]) => [x, S.eave, z]), DOWN, PEACH);
  lid(out, 'deck', ring, S.eave + 0.09, TOP);
  const y = S.eave + 0.09;
  if (detail) for (const k of range(4)) {
    const F = [looking.front(h), looking.right(h), looking.back(-h), looking.left(-h)][k],
      sweep = (s) => y + 0.14 + 0.28 * Math.abs(s) * Math.abs(s) + (Math.abs(s) < 0.2 ? 0.16 : 0.16 * Math.max(0, 1 - (Math.abs(s) - 0.2) / 0.5));
    between(out, 'wall', F, -h, h, () => y - 0.02, sweep, pick(detail, 1, 4, 8, 12), 0, PEACH);
    if (detail > 1) {
      between(out, 'wall', shift(F, -0.12), -h, h, () => y - 0.02, sweep, pick(detail, 1, 4, 8, 12), 0, PEACH);
      between(out, 'wall', F, -h, h, sweep, sweep, pick(detail, 1, 4, 8, 12), 0, PEACH, -0.12);
      for (const u of [-0.24, 0.24]) {
        stud2(out, 'trim', shift(F, -0.06), u - 0.05, u + 0.05, y, y + 0.42, 0.18, RED);
        const [x, , z] = F.P(u, 0, -0.06);
        turn(out, 'trim', [x, z], [[y + 0.42, 0.04], [y + 0.48, 0.065], [y + 0.58, 0.01]], detail === 3 ? 6 : 4, RED);
      }
    }
  }
  if (detail > 1) for (const s of SIDES) for (const k of SIDES) {
    block(out, 'trim', s * (h - 0.08) - 0.13, k * (h - 0.08) - 0.13, s * (h - 0.08) + 0.13, k * (h - 0.08) + 0.13, y, y + 0.5, RED);
    turn(out, 'trim', [s * (h - 0.08), k * (h - 0.08)], [[y + 0.5, 0.08], [y + 0.58, 0.13], [y + 0.68, 0.06], [y + 0.78, 0.015]], detail === 3 ? 8 : 4, RED);
  }
  // The spire: four tapering sides with red edges and ribs, a small half spire against each.
  const A = 1.08,
    a = 0.3,
    [low, high] = [y, 6.1];
  loft(out, 'roof', [0, 0], [{ a: A, b: A, y: low }, { a, b: a, y: high }], CREAM, 1);
  if (detail > 1) loft(out, 'trim', [0, 0], [{ a: a + 0.05, b: a + 0.05, y: high - 0.05 }, { a: a + 0.07, b: a + 0.07, y: high + 0.08 }, { a: 0.12, b: 0.12, y: high + 0.2 }], RED, 1);
  turn(out, 'trim', [0, 0], detail > 1 ? [[high + 0.15, 0.16], [high + 0.3, 0.24], [high + 0.36, 0.11], [high + 0.5, 0.17], [high + 0.62, 0.09], [high + 0.74, 0.15], [high + 0.85, 0.07], [high + 0.98, 0.1], [high + 1.3, 0.012]] : [[high, a * 0.8], [high + 1.3, 0.02]], pick(detail, 3, 4, 6, 10), RED);
  if (detail < 1) return;
  const at = (t, u, d) => {
    const w = mix(A, a, t);
    return [u * w, mix(low, high, t), w + d];
  };
  for (const k of range(4)) {
    const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][k],
      R = ([x, v, z]) => [x * c + z * s, v, -x * s + z * c];
    if (detail > 1) for (const u of [-0.96, ...(detail === 3 ? [-0.34, 0.34] : []), 0.96]) {
      const p = R(at(0, u, 0.01)),
        q = R(at(1, u, 0.01));
      rod(out, 'trim', p, q, 0.035, 0.022, RED);
    }
    // The half spire.
    const [w, W, top, out0, out1] = [0.44, 0.1, 5.0, A + 0.16, 0.72],
      P = [[-w, low, out0], [w, low, out0], [W, top, out1], [-W, top, out1]],
      Q = [[-w, low, 0.7], [w, low, 0.7], [W, top, 0.5], [-W, top, 0.5]];
    face(out, 'roof', P.map(R), R([0, 0.3, 1]), CREAM);
    face(out, 'roof', [P[1], Q[1], Q[2], P[2]].map(R), R([1, 0.3, 0]), CREAM);
    face(out, 'roof', [Q[0], P[0], P[3], Q[3]].map(R), R([-1, 0.3, 0]), CREAM);
    const [x, , z] = R([0, 0, 0.62]);
    turn(out, 'trim', [x, z], detail > 1 ? [[top - 0.02, 0.13], [top + 0.1, 0.16], [top + 0.16, 0.07], [top + 0.28, 0.11], [top + 0.4, 0.05], [top + 0.7, 0.01]] : [[top - 0.02, 0.12], [top + 0.7, 0.01]], pick(detail, 3, 3, 5, 8), RED);
    if (detail > 1) for (const s2 of SIDES) rod(out, 'trim', R([s2 * w, low, out0 + 0.01]), R([s2 * W, top, out1 + 0.01]), 0.03, 0.02, RED);
  }
}

function draw(out, detail) {
  shivaRow(out, detail);
  temple(out, detail);
  hall(out, detail);
  gateTower(out, detail);
  shrine(out, detail);
}

const wrap = (detail, maxTriangles) => layered(outward((out) => draw(out, detail), { maxTriangles }), { over: ['step', 'deck', 'roof', 'wall', 'trim', 'dark', 'metal'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
