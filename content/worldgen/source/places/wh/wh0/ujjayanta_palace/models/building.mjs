/**
 * Ujjayanta Palace, Agartala, 1899-1901, by Alexander Martin of Martin & Co.: a white two-storey palace round an
 * octagonal tower with a scaled dome. A porch with four pairs of columns under a segmental hood stands before the
 * tower at the head of a broad marble stair; halls with coved, ribbed roofs rise on either side; a small domed
 * belvedere stands at the west end and an open loggia under a steep pyramid roof at the east.
 *
 * Frame (footprint.json): origin on the mapped axis of the great stair, 20 m behind the front, +Z out of the front
 * (south, toward the two tanks), +X east, Y = 0 the court before the stair. The plan is the mapped outline with the
 * porch, the bowed bay and the roofs added from six photographs whose cameras were fitted to that outline; heights
 * come from the same photographs, set so that the crown of the great dome stands at the published 86 feet.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, TAU, UP, arch, balustrade, block, face, faces, flat, lid, looking, mix, mould, outOf, pane, pick, range, rect, rod, stud, surround, strip, turn, wall } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.75 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  step: { slot: 'foundation', graph: 'stone_marble', roughness: 0.7 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
  bronze: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.55 },
};
const WHITE = rgb('e6e5e0'),
  TRIM = rgb('eeede9'),
  SHADE = rgb('cfcfcb'),
  LINE = rgb('a9a9a5'),
  SCALE = rgb('d9d9d5'),
  SCALE2 = rgb('cbccc9'),
  DECK = rgb('bdbbb4'),
  STEP = rgb('b9bab8'),
  DARK = rgb('2d2a28'),
  DOOR = rgb('3a2a24'),
  RED = rgb('4c2823'),
  IRON = rgb('b9bab8');

const A = -0.3, // the axis of porch, tower and stair
  FLOOR = 3.5,
  SILL = 3.3,
  RAIL = 4.1,
  SPRING = 5.66,
  HALF = 0.68,
  CAP = 7.25,
  EAVE = 8.35,
  TOP = 8.98,
  DECKY = 8.45,
  LOW = { half: 0.74, low: 0.12, spring: 1.42, rise: 0.25 }, // the ground floor's openings
  FOOT = -1.5;

// The plan, front left to front right and back again (x east, z out of the front).
const BOW = { x: 16.6, z: 12.4, r: 3.55 };
const bow = [-90, -76, -62.6, -50.8, -24.8, -13, 13, 24.8, 50.8, 62.6, 76, 90].map((v) => {
  const a = (v * Math.PI) / 180;
  return [BOW.x + BOW.r * Math.sin(a), BOW.z + BOW.r * Math.cos(a)];
});
const PORCH = { w: 5.8, z: 22.6 };
const FRONT = [
  [-35.5, 16.5], [-23.6, 16.5], [-23.6, 20.6], [-17.8, 20.6], [-17.8, 20.05], [A - PORCH.w, 20.05], [A - PORCH.w, PORCH.z], [A + PORCH.w, PORCH.z], [A + PORCH.w, 20.05],
  [9.8, 20.05], [9.8, 11.2], [12.05, 11.2], [12.05, 12.4], ...bow, [21.2, 12.4], [21.2, 11.5], [30, 11.5], [30, 12], [33.9, 12], [33.9, -6.7], [87.5, -6.7],
];
const BACK = [
  [87.5, -10.6], [67.35, -10.6], [67.25, -20.7], [54.6, -20.7], [54.6, -16.8], [50, -16.8], [50, -20.7], [43.35, -20.7], [43.35, -17.95], [29.4, -17.95], [29.4, -14.1], [13.15, -14.1], [13.15, -18.7], [6.6, -18.7], [6.6, -21.6],
  [-6.95, -21.6], [-6.95, -18.75], [-13.65, -18.75], [-13.65, -14.1], [-35.5, -14.1],
];
const PLAN = [...FRONT, ...BACK];
// The same without the porch, which carries an entablature of its own.
const ROUND = [...FRONT.slice(0, 5), ...FRONT.slice(9), ...BACK];
const GATE = 71; // middle of the carriage arch through the thin east link

/** A flat outline [u, y] with thickness from d0 to d1 in front of a wall; `back` closes its rear. */
function slab(out, slot, F, pts, d0, d1, color, back = false) {
  const m = [0, 1].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length);
  face(out, slot, pts.map((p) => F.P(...p, d1)), outOf(F), color);
  if (back) face(out, slot, pts.map((p) => F.P(...p, d0)), outOf(F, -1), color);
  for (const [i, a] of pts.entries()) {
    const b = pts[(i + 1) % pts.length],
      e = [b[1] - a[1], a[0] - b[0]],
      s = (a[0] - m[0]) * e[0] + (a[1] - m[1]) * e[1] < 0 ? -1 : 1;
    face(out, slot, [F.P(...a, d0), F.P(...b, d0), F.P(...b, d1), F.P(...a, d1)], [F.along[0] * e[0] * s, e[1] * s, F.along[1] * e[0] * s], color);
  }
}
/** A half barrel lying across a wall top, its round end to the front, on a small block. */
function knob(out, F, u, y, r, d0, d1, d, { stem = 0, slot = 'trim' } = {}) {
  const n = pick(d, 2, 2, 3, 8);
  if (stem && d === 3) stud(out, slot, F, u - r * 0.8, u + r * 0.8, y - stem, y, d0, d1 - 0.03, TRIM);
  slab(out, slot, F, range(n + 1).map((i) => [u + r * Math.cos((i / n) * Math.PI), y + r * Math.sin((i / n) * Math.PI)]), d0, d1, TRIM, d !== 2 || !stem);
  if (d === 3) {
    const q = r * 0.62;
    face(out, slot, range(n + 1).map((i) => F.P(u + q * Math.cos((i / n) * Math.PI), y + 0.03 + q * Math.sin((i / n) * Math.PI), d1 + 0.012)), outOf(F), LINE);
  }
}
/** A turned urn with a ball. */
function urn(out, x, y, z, h, d) {
  const k = h / 0.9,
    r = (v) => v * k;
  turn(out, 'trim', [x, z], d === 3 ? [[y, r(0.2)], [y + r(0.12), r(0.12)], [y + r(0.3), r(0.31)], [y + r(0.45), r(0.33)], [y + r(0.55), r(0.12)], [y + r(0.65), r(0.13)], [y + r(0.78), r(0.12)], [y + h, 0]] : [[y, r(0.16)], [y + r(0.42), r(0.33)], [y + h, 0]], d === 3 ? 10 : 4, TRIM, { capTop: false });
}

/** An arched opening of the upper floor behind a balustrade, with imposts and an archivolt; `bare` leaves both out. */
function upper(out, F, u, d, { half = HALF, low = SILL, spring = SPRING, deep = 0.6, color = DARK, wide = 0.24, bare = false } = {}) {
  const hole = { u, half, low, spring, kind: 'round' };
  if (d < 2) return pane(out, 'dark', F, arch({ ...hole, low: RAIL }, 1), 0.04, color, 'round');
  const n = STEPS(d),
    line = arch(hole, n);
  strip(out, 'wall', F, line, line, 0, -deep, WHITE);
  pane(out, 'dark', F, line, -deep, color, 'round');
  face(out, 'trim', [F.P(u - half, low, 0), F.P(u + half, low, 0), F.P(u + half, low, -deep), F.P(u - half, low, -deep)], UP, SHADE);
  if (d === 2) {
    // The balustrade as a rail over a shaded panel.
    flat(out, 'trim', F, u - half, u + half, low, RAIL - 0.13, -0.16, SHADE);
    stud(out, 'trim', F, u - half, u + half, RAIL - 0.13, RAIL, -0.3, -0.02, TRIM, { bottom: true });
  } else balustrade(out, 'trim', F, u - half, u + half, low, RAIL - low, TRIM, d, { d: -0.14, thick: 0.2, step: 0.25, r: 0.075, dark: SHADE });
  if (bare) return;
  surround(out, 'trim', F, { ...hole, low: spring }, wide, 0.07, TRIM, n);
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [u - half - 0.27, u - half + 0.05] : [u + half - 0.05, u + half + 0.27];
    stud(out, 'trim', F, a, b, spring - 0.32, spring, d === 3 ? -0.3 : 0, 0.12, TRIM, { bottom: d === 3 });
    if (d === 3) {
      stud(out, 'trim', F, a - 0.03, b + 0.03, spring - 0.08, spring + 0.02, -0.3, 0.16, TRIM, { bottom: true });
      stud(out, 'trim', F, ...(s < 0 ? [a, u - half] : [u + half, b]), RAIL, spring - 0.32, 0, 0.05, TRIM);
    }
  }
}
/** Steps of an arched head at a level. */
const STEPS = (d) => (d === 3 ? 4 : 2);
/** A low segment-headed opening of the rusticated ground floor with its keystone. */
function lower(out, F, u, d, { color = DARK, bare = false } = {}) {
  const { half, low, spring, rise } = LOW;
  if (d < 2) return d ? flat(out, 'dark', F, u - half, u + half, low, spring + rise * 0.7, 0.04, color) : undefined;
  const line = arch({ u, ...LOW, kind: 'segment' }, STEPS(d) / 2);
  strip(out, 'wall', F, line, line, 0, -0.6, WHITE);
  pane(out, 'dark', F, line, -0.6, color, 'segment');
  face(out, 'wall', [F.P(u - half, low, 0), F.P(u + half, low, 0), F.P(u + half, low, -0.6), F.P(u - half, low, -0.6)], UP, SHADE);
  if (bare) return;
  const y = spring + rise;
  slab(out, 'trim', F, [[u - 0.16, y - 0.02], [u + 0.16, y - 0.02], [u + 0.25, y + 0.82], [u - 0.25, y + 0.82]], 0, 0.1, TRIM);
  if (d === 3) for (const s of SIDES) slab(out, 'trim', F, [[u + s * 0.38, y - 0.06], [u + s * 0.66, y - 0.14], [u + s * 0.86, y + 0.34], [u + s * 0.52, y + 0.42]], 0, 0.06, TRIM);
}
/** A Corinthian pilaster on a pedestal, from the string course to the entablature. */
function pilaster(out, F, u, d, { w = 0.2, foot = SILL } = {}) {
  if (d < 2) return;
  stud(out, 'trim', F, u - w - 0.08, u + w + 0.08, foot, RAIL, 0, 0.13, TRIM);
  stud(out, 'trim', F, u - w, u + w, RAIL, CAP - 0.55, 0, 0.08, TRIM, { top: false });
  if (d === 2) return stud(out, 'trim', F, u - w - 0.06, u + w + 0.06, CAP - 0.55, CAP, 0, 0.14, TRIM, { bottom: true, top: false });
  stud(out, 'trim', F, u - w - 0.12, u + w + 0.12, RAIL - 0.1, RAIL + 0.02, 0, 0.18, TRIM, { bottom: true });
  for (const [a, b, k] of [[0.55, 0.48, 0.05], [0.48, 0.28, 0.02], [0.28, 0.1, 0.08], [0.1, 0, 0.13]]) stud(out, 'trim', F, u - w - k, u + w + k, CAP - a, CAP - b, 0, 0.08 + k, TRIM, { bottom: true, top: false });
}
/** Grooves of the rusticated ground floor between u0 and u1, broken round the openings. */
function courses(out, F, u0, u1, gaps, d) {
  if (d < 3) return;
  for (const i of range(7)) {
    const y = 0.4 + i * 0.335;
    let u = u0;
    for (const [a, b] of [...gaps.filter(([, , t]) => y < t).sort((p, q) => p[0] - q[0]), [u1, u1]]) {
      if (a - u > 0.05) flat(out, 'wall', F, u, a, y, y + 0.045, 0.015, LINE);
      u = b;
    }
  }
}
/** A run of two-storey wall: arched openings over one another at `us`, pilasters at `ps`. */
function run(out, F, u0, u1, us, ps, d, { knobs = true, doors, ground = us, bare = false } = {}) {
  const holes = d < 2 ? [] : [...us.map((u) => ({ u, half: HALF, low: SILL, spring: SPRING, kind: 'round' })), ...ground.map((u) => ({ u, ...LOW, kind: 'segment' }))];
  if (doors) holes.push(...doors);
  pierced(out, F, u0, u1, holes, d);
  for (const u of us) upper(out, F, u, d, { bare });
  for (const u of ground) lower(out, F, u, d, { bare });
  for (const u of ps) {
    pilaster(out, F, u, d);
    if (knobs && d > 1) knob(out, F, u, TOP, 0.36, -0.42, 0.12, d, { stem: 0.3 });
  }
  courses(out, F, u0, u1, ground.map((u) => [u - 0.86, u + 0.86, 2.4]), d);
}
/** The two storeys apart, so that each arch keeps its own count of steps. */
function pierced(out, F, u0, u1, holes, d, top = CAP) {
  const up = holes.filter((h) => h.low > 3),
    down = holes.filter((h) => h.low <= 3);
  if (!holes.length) return flat(out, 'wall', F, u0, u1, FOOT, top, 0, WHITE);
  wall(out, 'wall', F, u0, u1, FOOT, SILL, down, WHITE, { steps: STEPS(d) / 2 });
  wall(out, 'wall', F, u0, u1, SILL, top, up, WHITE, { steps: STEPS(d) });
}
const between = (a, b, n) => range(n).map((i) => mix(a, b, (i + 0.5) / n));

/** Every wall of the plan with its own openings. */
function walls(out, d) {
  const L = faces(PLAN),
    n = FRONT.length,
    first = PLAN.map(([x, z]) => `${x.toFixed(2)},${z.toFixed(2)}`),
    // The facade that starts at a corner of the plan, u counted from there.
    from = (x, z) => L[first.indexOf(`${x.toFixed(2)},${z.toFixed(2)}`)];
  const plain = (F, low = FOOT) => flat(out, 'wall', F, 0, F.length, low, CAP, 0, WHITE);
  const at = (F, us) => us.map((x) => (x - F.origin[0]) * F.along[0]);
  // West end: the foot of the belvedere with its blind arch, two windows.
  {
    const F = from(-35.5, 16.5);
    run(out, F, 0, F.length, at(F, [-26.95, -24.95]), at(F, [-28.3, -25.95, -23.95]), d);
    const u = 3.0,
      w = { u, half: HALF, low: SILL, spring: 5.1, kind: 'round' };
    if (d) {
      surround(out, 'trim', F, { u, half: 1.5, low: 5.2, spring: 5.2, kind: 'round' }, 0.28, 0.1, TRIM, d + 1);
      for (const s of SIDES) if (d > 1) stud(out, 'trim', F, ...(s < 0 ? [u - 1.8, u - 1.48] : [u + 1.48, u + 1.8]), SILL, 5.2, 0, 0.1, TRIM);
      pane(out, 'dark', F, arch(w, 2), 0.03, DOOR, 'round');
      if (d > 1) surround(out, 'trim', F, w, 0.16, 0.07, TRIM, 2);
      if (d > 1) flat(out, 'dark', F, u - 0.6, u + 0.6, 0.3, 1.5, 0.03, DARK);
    }
  }
  plain(from(-23.6, 16.5));
  portal(out, from(-23.6, 20.6), 3.12, 5.8, 8.9, d);
  plain(from(-17.8, 20.6));
  {
    const F = from(-17.8, 20.05);
    run(out, F, 0, F.length, at(F, [-15.9, -13.32, -10.85, -8.32]), at(F, [-17.2, -14.6, -12.1, -9.6, -7.1]), d);
  }
  sidePorch(out, from(A - PORCH.w, 20.05), d);
  sidePorch(out, from(A + PORCH.w, PORCH.z), d);
  {
    const F = from(A + PORCH.w, 20.05);
    run(out, F, 0, F.length, at(F, [7.75]), at(F, [6.4, 9.1]), d);
    const G = from(9.8, 20.05);
    run(out, G, 0, G.length, [2.9, 5.75], [1.5, 4.3, 7.1], d);
    const H = from(9.8, 11.2);
    run(out, H, 0, H.length, [1.15], [], d);
  }
  plain(from(12.05, 11.2));
  plain(from(12.05, 12.4));
  bowed(out, L, first, d);
  plain(from(bow[11][0], 12.4));
  plain(from(21.2, 12.4));
  {
    const F = from(21.2, 11.5);
    run(out, F, 0, F.length, at(F, [24, 27.1]), at(F, [22.6, 25.5, 28.7]), d);
  }
  plain(from(30, 11.5));
  portal(out, from(30, 12), 1.95, 3.9, 10.2, d);
  {
    const F = from(33.9, 12);
    run(out, F, 0, F.length, [3.4, 6.8, 10.4, 12.45, 14.5], [1.7, 5.1, 8.7, 16.2], d);
    const G = from(33.9, -6.7),
      us = range(11).map((i) => 1.9 + i * 2.95),
      far = [6, 9, 12, 15].map((v) => GATE - 33.9 + v - 1.6);
    const gate = { u: GATE - 33.9, half: 1.9, low: FOOT, spring: 2.1, rise: 0.6, kind: 'segment' };
    run(out, G, 0, G.length, [...us, GATE - 33.9, ...far.slice(1)], [...range(12).map((i) => 0.42 + i * 2.95), GATE - 36.6, GATE - 31.2, ...far.slice(1).map((u) => u + 1.45)], d, { ground: [...us, ...far.slice(1)], doors: d > 1 ? [gate] : [] });
    // The carriage arch passes right through the thin link.
    const K = looking.back(-10.6),
      back = { ...gate, u: -GATE };
    if (d > 1) {
      const l = arch(gate, STEPS(d) / 2);
      strip(out, 'wall', G, l, l, 0, -3.9, SHADE);
      surround(out, 'trim', G, { ...gate, low: gate.spring }, 0.3, 0.08, TRIM, STEPS(d) / 2);
    } else if (d) flat(out, 'dark', G, gate.u - 1.9, gate.u + 1.9, FOOT, 2.5, 0.04, DARK);
    const rear = from(87.5, -10.6);
    pierced(out, rear, 0, rear.length, d > 1 ? [{ ...gate, u: 87.5 - GATE }] : [], d);
    if (d > 1) for (const [u, y, Y] of [[4.4, 1.0, 2.0], [10.6, 1.0, 2.0], [10.6, 4.3, 5.5]]) {
      flat(out, 'dark', rear, u - 0.42, u + 0.42, y, Y, 0.03, RED);
      stud(out, 'trim', rear, u - 0.52, u + 0.52, Y, Y + 0.12, 0, 0.08, TRIM, { bottom: true });
    }
    upper(out, rear, 87.5 - GATE, d, { bare: d < 3 });
    if (d === 1) flat(out, 'dark', K, back.u - 1.9, back.u + 1.9, FOOT, 2.5, 0.04, DARK);
  }
  // The end and the back, seen only in part: the same bays, plainly drawn.
  L.slice(n - 1).forEach((F, i) => {
    if (i === 1) return; // the link's rear, drawn above
    const k = Math.max(0, Math.round((F.length - 0.8) / 3));
    if (F.length < 3) return plain(F);
    run(out, F, 0, F.length, between(0.4, F.length - 0.4, k), [], d === 3 ? 2 : 1, { knobs: false });
  });
}

/** The bow: three openings between four pilasters on a half round of eleven facets. */
function bowed(out, L, first, d) {
  const F11 = bow.slice(0, -1).map((p) => L[first.indexOf(`${p[0].toFixed(2)},${p[1].toFixed(2)}`)]);
  for (const [i, F] of F11.entries()) {
    const m = F.length / 2;
    if (i === 3 || i === 5 || i === 7) run(out, F, 0, F.length, [m], [], d, { knobs: false });
    else flat(out, 'wall', F, 0, F.length, FOOT, CAP, 0, WHITE);
    if (i === 2 || i === 4 || i === 6 || i === 8) {
      pilaster(out, F, m, d);
      if (d > 1) knob(out, F, m, TOP, 0.36, -0.42, 0.12, d, { stem: 0.3 });
    }
  }
}

/** The mouldings that run round the plan: string course, entablature, parapet and its coping. The porch has its own above the string. */
function girdle(out, d) {
  if (d < 1) {
    mould(out, 'trim', ROUND, [[0, CAP], [0.12, TOP]], TRIM);
    return lid(out, 'deck', ROUND, TOP, DECK);
  }
  if (d < 2) {
    mould(out, 'trim', ROUND, [[0, CAP], [0.45, EAVE], [0.04, EAVE], [0.04, TOP]], TRIM);
    mould(out, 'trim', ROUND, [[0.04, TOP], [-0.35, TOP], [-0.35, DECKY]], TRIM);
  } else {
    mould(out, 'trim', PLAN, d === 3 ? [[0, 2.62], [0.12, 2.68], [0.12, 2.78], [0.06, 2.82], [0.06, SILL], [0, SILL]] : [[0, 2.64], [0.1, 2.68], [0.06, SILL], [0, SILL]], TRIM);
    mould(out, 'trim', ROUND, d === 3
      ? [[0, CAP - 0.02], [0.09, CAP], [0.09, CAP + 0.2], [0.16, CAP + 0.25], [0.16, CAP + 0.32], [0.04, CAP + 0.36], [0.04, EAVE - 0.38], [0.28, EAVE - 0.3], [0.42, EAVE - 0.22], [0.42, EAVE - 0.1], [0.52, EAVE - 0.04], [0.52, EAVE + 0.02], [0.03, EAVE + 0.06], [0.03, TOP - 0.13], [0.1, TOP - 0.1], [0.1, TOP], [-0.36, TOP], [-0.36, DECKY]]
      : [[0, CAP - 0.02], [0.08, CAP + 0.02], [0.08, EAVE - 0.36], [0.5, EAVE - 0.05], [0.04, EAVE + 0.04], [0.06, TOP], [-0.36, TOP], [-0.36, DECKY]], TRIM);
  }
  lid(out, 'deck', ROUND, DECKY, DECK);
}

/** Side walls of the porch. */
function sidePorch(out, F, d) {
  flat(out, 'wall', F, 0, F.length, FOOT, 7.83, 0, WHITE);
  courses(out, F, 0, F.length, [], d);
}

/** A side entrance: a barrel hood over a round-headed door, a pediment on the parapet and a straight stair. */
function portal(out, F, u, width, reach, d) {
  const door = { u, half: 0.92, low: FLOOR, spring: 5.2, kind: 'round' };
  pierced(out, F, 0, width, d > 1 ? [door] : [], d);
  if (d < 2) pane(out, 'dark', F, arch(door, d + 1), 0.04, DARK, 'round');
  else {
    const l = arch(door, STEPS(d));
    strip(out, 'wall', F, l, l, 0, -0.7, WHITE);
    pane(out, 'dark', F, l, -0.7, DOOR, 'round');
    face(out, 'step', [F.P(u - 0.92, FLOOR, 0), F.P(u + 0.92, FLOOR, 0), F.P(u + 0.92, FLOOR, -0.7), F.P(u - 0.92, FLOOR, -0.7)], UP, STEP);
  }
  if (d) {
    // The hood on its corbels.
    const h = { u, half: 1.12, low: 5.3, spring: 5.3, kind: 'round' };
    surround(out, 'trim', F, h, 0.32, 1.15, TRIM, d === 3 ? 5 : d, { edge: 2 });
    for (const s of SIDES) {
      const [a, b] = s < 0 ? [u - 1.44, u - 1.12] : [u + 1.12, u + 1.44];
      if (d === 1) { face(out, 'trim', [F.P(a, 5.3, 0), F.P(b, 5.3, 0), F.P(b, 5.3, 1.15), F.P(a, 5.3, 1.15)], DOWN, TRIM); continue; }
      stud(out, 'trim', F, a - 0.05, b + 0.05, 5.13, 5.31, 0, 1.2, TRIM, { bottom: true });
      stud(out, 'trim', F, a, b, 4.7, 5.13, 0, 0.55, TRIM, { bottom: true });
      stud(out, 'trim', F, a, b, 4.35, 4.7, 0, 0.25, TRIM, { bottom: true });
    }
  }
  const e = Math.min(1.65, width / 2 - 0.1);
  if (d) slab(out, 'trim', F, [[u - e, EAVE + 0.02], [u + e, EAVE + 0.02], [u, EAVE + 0.95]], -0.5, 0.4, TRIM, true);
  if (d === 3) face(out, 'wall', [F.P(u - e + 0.35, EAVE + 0.15, 0.412), F.P(u + e - 0.35, EAVE + 0.15, 0.412), F.P(u, EAVE + 0.76, 0.412)], outOf(F), SHADE);
  // The stair between sloping cheeks: a landing, eleven steps, a rest, eleven more.
  const w = 1.3,
    n = pick(d, 3, 6, 11, 11),
    mid = reach * 0.52;
  flight(out, F, () => [u - w, u + w], FLOOR / 2, FLOOR, 1.3, mid - 0.7, n);
  flight(out, F, () => [u - w, u + w], 0, FLOOR / 2, mid, reach, n);
  face(out, 'step', [F.P(u - w, FLOOR, 0), F.P(u + w, FLOOR, 0), F.P(u + w, FLOOR, 1.3), F.P(u - w, FLOOR, 1.3)], UP, STEP);
  face(out, 'step', [F.P(u - w, FLOOR / 2, mid - 0.7), F.P(u + w, FLOOR / 2, mid - 0.7), F.P(u + w, FLOOR / 2, mid), F.P(u - w, FLOOR / 2, mid)], UP, STEP);
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [u - w - 0.32, u - w] : [u + w, u + w + 0.32],
      line = [[0, FLOOR + 0.75], [1.3, FLOOR + 0.75], [mid - 0.7, FLOOR / 2 + 0.75], [mid, FLOOR / 2 + 0.75], [reach - 0.3, 0.7], [reach - 0.3, FOOT], [0, FOOT]];
    cheek(out, F, a, b, line, d);
    if (d > 1) pier(out, F, (a + b) / 2, reach - 0.05, 0.3, 1.15, d);
    if (d > 1) pier(out, F, (a + b) / 2, mid - 0.35, 0.27, FLOOR / 2 + 1.05, d);
  }
}
/** Steps from y0 at distance d1 up to y1 at d0; width(d) gives their ends. */
function flight(out, F, width, y0, y1, d0, d1, n) {
  for (const i of range(n)) {
    const y = mix(y0, y1, i / n),
      Y = mix(y0, y1, (i + 1) / n),
      p = mix(d1, d0, i / n),
      q = mix(d1, d0, (i + 1) / n),
      [a, b] = width(p);
    flat(out, 'step', F, a, b, i ? y : FOOT, Y, p, STEP);
    face(out, 'step', [F.P(a, Y, p), F.P(b, Y, p), F.P(b, Y, q), F.P(a, Y, q)], UP, STEP);
  }
}
/** A wall beside a stair: `line` is its outline as [distance, y]. */
function cheek(out, F, a, b, line, d) {
  const S = { P: (u, y, q) => F.P(q, y, u), along: F.normal, normal: F.along };
  // Its two faces are concave outlines: cut into upright strips.
  const top = line.slice(0, -2);
  for (let i = 0; i + 1 < top.length; i++) {
    const [p, y] = top[i],
      [q, Y] = top[i + 1];
    for (const [k, t] of [[a, -1], [b, 1]]) face(out, 'wall', [S.P(p, FOOT, k), S.P(q, FOOT, k), S.P(q, Y, k), S.P(p, y, k)], [F.along[0] * t, 0, F.along[1] * t], WHITE);
    const o = d > 1 ? 0.07 : 0;
    face(out, 'trim', [S.P(p, y + o, a - o), S.P(q, Y + o, a - o), S.P(q, Y + o, b + o), S.P(p, y + o, b + o)], UP, TRIM);
    if (o) for (const [k, t] of [[a - o, -1], [b + o, 1]]) {
      face(out, 'trim', [S.P(p, y - 0.1, k), S.P(q, Y - 0.1, k), S.P(q, Y + o, k), S.P(p, y + o, k)], [F.along[0] * t, 0, F.along[1] * t], TRIM);
      face(out, 'trim', [S.P(p, y - 0.1, k), S.P(q, Y - 0.1, k), S.P(q, Y - 0.1, k - t * o), S.P(p, y - 0.1, k - t * o)], DOWN, TRIM);
    }
  }
  const [e, y] = top.at(-1);
  face(out, 'wall', [F.P(a, FOOT, e), F.P(b, FOOT, e), F.P(b, y, e), F.P(a, y, e)], outOf(F), WHITE);
}
/** A square pier with a cap, `q` in front of the wall. */
function pier(out, F, u, q, h, Y, d) {
  const [x, , z] = F.P(u, 0, q);
  block(out, 'wall', x - h, z - h, x + h, z + h, FOOT, Y - 0.16, WHITE, { top: false });
  block(out, 'trim', x - h - 0.08, z - h - 0.08, x + h + 0.08, z + h + 0.08, Y - 0.16, Y, TRIM, { bottom: true });
  if (d === 3) block(out, 'trim', x - h - 0.06, z - h - 0.06, x + h + 0.06, z + h + 0.06, FOOT, 0.35, TRIM);
}

/** The porch: four pairs of columns, three doors, a segmental hood between the inner pairs, urns and balustrades. */
function porch(out, d) {
  const F = facade([A, PORCH.z], [1, 0]),
    W = PORCH.w,
    E0 = 7.83,
    E1 = 9.06,
    ATTIC = 9.92,
    dep = 0.72,
    IN = 2.32,
    OUT = 5.11,
    big = { u: 0, half: 1.08, low: FLOOR, spring: 6.08, kind: 'round' },
    small = SIDES.map((s) => ({ u: s * 3.72, half: 0.62, low: FLOOR, spring: 5.73, kind: 'round' }));
  wall(out, 'wall', F, -W, W, FOOT, E1, d > 1 ? [big, ...small] : [], WHITE, { steps: d === 3 ? 6 : 3 });
  for (const h of [big, ...small]) {
    if (d < 2) { pane(out, 'dark', F, arch(h, d + 2), 0.04, DARK, 'round'); continue; }
    const n = d === 3 ? 6 : 3,
      l = arch(h, n),
      wide = h === big ? 0.42 : 0.24;
    strip(out, 'wall', F, l, l, 0, -0.55, WHITE);
    pane(out, 'dark', F, l, -0.55, DARK, 'round');
    surround(out, 'trim', F, h === big ? h : { ...h, low: h.spring }, wide, 0.09, TRIM, n);
    if (h === big && d === 3) {
      surround(out, 'trim', F, h, 0.1, 0.14, TRIM, n);
      const o = arch({ ...h, half: h.half + 0.28 }, 8),
        i = arch({ ...h, half: h.half + 0.13 }, 8);
      for (let k = 1; k + 1 < o.length; k++) for (const t of [0, 0.5]) {
        const p = [0, 1].map((c) => mix(i[k][c], i[k + 1][c], t)),
          q = [0, 1].map((c) => mix(o[k][c], o[k + 1][c], t)),
          e = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
          m = [(-(q[1] - p[1]) / e) * 0.018, ((q[0] - p[0]) / e) * 0.018];
        face(out, 'trim', [[p[0] - m[0], p[1] - m[1]], [p[0] + m[0], p[1] + m[1]], [q[0] + m[0], q[1] + m[1]], [q[0] - m[0], q[1] - m[1]]].map(([a, y]) => F.P(a, y, 0.103)), outOf(F), LINE);
      }
    }
    const t = h.spring + h.half;
    slab(out, 'trim', F, [[h.u - 0.13, t - 0.05], [h.u + 0.13, t - 0.05], [h.u + 0.2, t + 0.55], [h.u - 0.2, t + 0.55]], 0, 0.22, TRIM);
    stud(out, 'trim', F, h.u - 0.3, h.u + 0.3, t + 0.55, t + 0.65, 0, 0.3, TRIM, { bottom: true });
    if (h !== big) for (const s of SIDES) stud(out, 'trim', F, ...(s < 0 ? [h.u - 0.95, h.u - 0.62] : [h.u + 0.62, h.u + 0.95]), h.spring - 0.18, h.spring, -0.2, 0.14, TRIM, { bottom: true });
  }
  // Entablature: a plain band that breaks forward over each pair.
  for (const c of [-OUT, -IN, IN, OUT]) {
    const inner = Math.abs(c) === IN,
      a = c - 0.62,
      b = c + 0.62;
    if (d < 1) { if (!inner) stud(out, 'trim', F, a, b, FLOOR, ATTIC, 0, dep, TRIM); continue; }
    stud(out, 'trim', F, a, b, FLOOR, 4.12, 0, dep + 0.04, TRIM);
    if (d === 1) stud(out, 'trim', F, a + 0.1, b - 0.1, 4.12, E0, 0, dep - 0.12, TRIM);
    else {
      stud(out, 'trim', F, a - 0.06, b + 0.06, 4.0, 4.12, 0, dep + 0.1, TRIM, { bottom: true });
      stud(out, 'trim', F, a + 0.06, b - 0.06, 4.12, E0, 0, 0.12, TRIM);
      for (const s of SIDES) {
        const [x, , z] = F.P(c + s * 0.29, 0, 0.46);
        if (d === 2) {
          turn(out, 'trim', [x, z], [[4.12, 0.2], [7.35, 0.18], [7.75, 0.3]], 6, TRIM, { capTop: false });
          block(out, 'trim', x - 0.27, z - 0.27, x + 0.27, z + 0.27, 7.7, E0 + 0.01, TRIM, { top: false });
        }
        else {
          turn(out, 'trim', [x, z], [[4.12, 0.27], [4.2, 0.28], [4.26, 0.23], [4.32, 0.25], [4.38, 0.2], [5.6, 0.2], [7.24, 0.172], [7.27, 0.2], [7.31, 0.175], [7.5, 0.22], [7.56, 0.27], [7.58, 0.2], [7.75, 0.3]], 12, TRIM, { capTop: false });
          block(out, 'trim', x - 0.28, z - 0.28, x + 0.28, z + 0.28, 7.73, E0 + 0.01, TRIM, { bottom: true, top: false });
          for (const i of range(4)) { // volutes at the corners of the capital
            const t = TAU * ((i + 0.5) / 4),
              v = [x + 0.32 * Math.cos(t), z + 0.32 * Math.sin(t)];
            turn(out, 'trim', v, [[7.55, 0.02], [7.61, 0.075], [7.69, 0.075], [7.74, 0.03]], 5, TRIM, { capTop: false });
          }
        }
      }
    }
    for (const [y, Y, k] of d === 3 ? [[E0, E0 + 0.3, 0.02], [E0 + 0.3, E0 + 0.38, 0.09], [E0 + 0.38, E1 - 0.28, 0], [E1 - 0.28, E1 - 0.16, 0.12], [E1 - 0.16, E1, 0.22]] : [[E0, E1 - 0.2, 0], [E1 - 0.2, E1, 0.18]]) stud(out, 'trim', F, a - k, b + k, y, Y, 0, dep + k, TRIM, { bottom: true });
    if (!inner) {
      stud(out, 'trim', F, a + 0.04, b - 0.04, E1, ATTIC - 0.16, -0.5, dep - 0.04, TRIM);
      stud(out, 'trim', F, a - 0.08, b + 0.08, ATTIC - 0.16, ATTIC, -0.6, dep + 0.08, TRIM, { bottom: true });
      if (d > 1) urn(out, ...F.P(c, ATTIC, 0.1), 0.66, d);
    } else if (d > 1) urn(out, ...F.P(c + Math.sign(c) * 0.42, 9.6, -0.2), 0.85, d);
  }
  // The hood: a segmental vault from pair to pair, coffered, over the recessed wall.
  const h = { u: 0, half: 2.32, low: E1, spring: E1, rise: 0.81, kind: 'segment' };
  pane(out, 'wall', F, arch(h, 4), 0.01, WHITE, 'segment');
  surround(out, 'trim', F, h, 0.5, dep + 0.12, TRIM, pick(d, 2, 2, 4, 9), { edge: 2 });
  if (d === 3) surround(out, 'trim', F, { ...h, half: 2.6, rise: 1.09 }, 0.24, dep + 0.2, TRIM, 9);
  for (const s of SIDES) face(out, 'trim', [F.P(s * 2.32, E1, 0), F.P(s * 2.84, E1, 0), F.P(s * 2.84, E1, dep + 0.2), F.P(s * 2.32, E1, dep + 0.2)], DOWN, TRIM);
  // The wall behind the hood and the porch's flat top.
  const line = arch({ ...h, half: 2.82, rise: 1.31 }, pick(d, 2, 2, 4, 9)),
    B = facade([A, PORCH.z - 0.5], [-1, 0]);
  pane(out, 'wall', B, line, 0, WHITE, 'segment');
  strip(out, 'trim', F, line, line, -0.5, 0, TRIM);
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [-OUT + 0.62, -IN - 0.62] : [IN + 0.62, OUT - 0.62];
    if (d) {
      stud(out, 'trim', F, a, b, E0, E1, 0, 0.14, TRIM, { bottom: true });
      if (d > 1) stud(out, 'trim', F, a, b, E1 - 0.2, E1, 0.14, 0.3, TRIM, { bottom: true });
    }
    balustrade(out, 'trim', F, a - 0.05, b + 0.05, E1 - 0.02, 0.52, TRIM, d, { d: -0.12, thick: 0.22, step: 0.26, r: 0.07, dark: SHADE });
    // Returns along the sides back to the tower.
    const G = s < 0 ? looking.left(A - W) : looking.right(A + W),
      k = s < 0 ? [14, PORCH.z] : [-PORCH.z, -14];
    stud(out, 'trim', G, ...k, E0, E1 - 0.22, -0.3, 0.1, TRIM, { bottom: true });
    stud(out, 'trim', G, ...k, E1 - 0.22, E1, -0.3, 0.3, TRIM, { bottom: true });
    flat(out, 'wall', G, k[0], k[1], DECKY - 0.1, E0, 0, WHITE);
    stud(out, 'trim', G, ...k, E1, 9.5, -0.35, 0.02, WHITE);
    if (d > 1) stud(out, 'trim', G, ...k, 9.42, 9.55, -0.4, 0.1, TRIM, { bottom: true });
    face(out, 'wall', [G.P(k[0], 8.4, -0.35), G.P(k[1], 8.4, -0.35), G.P(k[1], 9.5, -0.35), G.P(k[0], 9.5, -0.35)], outOf(G, -1), WHITE);
  }
  face(out, 'deck', [[A - W, 9.0, 14], [A + W, 9.0, 14], [A + W, 9.0, PORCH.z], [A - W, 9.0, PORCH.z]], UP, DECK);
  flat(out, 'wall', looking.back(14), -A - W, -A + W, DECKY - 0.1, d ? 9.5 : 9.0, 0, WHITE);
}

/** The great stair: a landing over a carriage arch, nine steps, a rest with round bastions, thirteen flaring steps. */
function stair(out, d) {
  const F = facade([A, 0], [1, 0]),
    Z = { door: PORCH.z, top: 26.6, rest: 29.0, low: 30.1, foot: 33.6 },
    w = 4.2,
    C = 0.75, // the cheeks
    E = 5.8,
    REST = FLOOR * (13 / 22),
    half = (z) => w + 2.1 * Math.pow(Math.max(0, (z - Z.low) / (Z.foot - Z.low)), 1.7),
    sym = (z) => [-half(z), half(z)];
  face(out, 'step', [F.P(-w - C, FLOOR, Z.door), F.P(w + C, FLOOR, Z.door), F.P(w + C, FLOOR, Z.top), F.P(-w - C, FLOOR, Z.top)], UP, STEP);
  flight(out, F, sym, REST, FLOOR, Z.top, Z.rest, pick(d, 2, 5, 9, 9));
  face(out, 'step', [F.P(-E, REST, Z.rest), F.P(E, REST, Z.rest), F.P(E, REST, Z.low), F.P(-E, REST, Z.low)], UP, STEP);
  flight(out, F, sym, 0, REST, Z.low, Z.foot, pick(d, 3, 6, 13, 13));
  flat(out, 'wall', F, -E, -w, FOOT, REST, Z.low, WHITE);
  flat(out, 'wall', F, w, E, FOOT, REST, Z.low, WHITE);
  for (const s of SIDES) {
    const G = s < 0 ? facade([A - w - 0.6, 0], [0, 1]) : facade([A + w + C, 0], [0, -1]),
      f = (z) => s * -z, // u along the side wall
      put = (a, b) => [f(a), f(b)].sort((p, q) => p - q),
      gate = { u: f(24.6), half: 1.45, low: FOOT, spring: 1.95, rise: 0.5, kind: 'segment' };
    // The side of the landing with the carriage arch under it.
    wall(out, 'wall', G, ...put(Z.door, Z.rest), FOOT, FLOOR, d > 1 ? [gate] : [], WHITE, { steps: 4 });
    if (d < 2) flat(out, 'dark', G, gate.u - 1.45, gate.u + 1.45, FOOT, 2.3, 0.04, DARK);
    else {
      const l = arch(gate, 4);
      strip(out, 'wall', G, l, l, 0, -1.6, SHADE);
      pane(out, 'dark', G, l, -1.6, DARK, 'segment');
      surround(out, 'trim', G, { ...gate, low: 0 }, 0.3, 0.09, TRIM, 4);
      stud(out, 'trim', G, ...put(Z.door, Z.top), FLOOR - 0.35, FLOOR - 0.2, 0, 0.1, TRIM, { bottom: true });
    }
    // Parapet of the landing, then the cheek down to the rest.
    const [a, b] = s < 0 ? [-w - C, -w - 0.02] : [w + 0.02, w + C],
      line = [[Z.door, 4.32], [Z.top + 0.45, 4.32], [Z.rest + 0.2, REST + 0.85], [Z.rest + 0.2, FOOT], [Z.door, FOOT]];
    cheek(out, F, a, b, line, d);
    // The round bastion beside the rest.
    const m = pick(d, 3, 4, 6, 12),
      bay = range(m + 1).map((i) => [A + s * (w + 0.1 + 2.4 * Math.sin((i / m) * Math.PI)), 28.6 - 1.9 * Math.cos((i / m) * Math.PI)]);
    mould(out, 'wall', bay, d > 1 ? [[0, FOOT], [0, REST - 0.1], [0.1, REST - 0.05], [0.1, REST + 0.08], [0, REST + 0.1], [0, REST + 0.78], [0.12, REST + 0.82], [0.12, REST + 0.98]] : [[0, FOOT], [0, REST + 0.98]], WHITE, { top: true, topSlot: 'trim', topColor: TRIM });
    // The lower cheek sweeps outward to a pier.
    const n = pick(d, 2, 3, 5, 12);
    for (const i of range(n)) {
      const [p, q] = [i / n, (i + 1) / n].map((t) => mix(Z.low - 0.1, Z.foot - 0.1, t)),
        [y, Y] = [i / n, (i + 1) / n].map((t) => REST + 0.85 - (REST - 0.05) * Math.pow(t, 0.62)),
        r = [half(p), half(q)],
        P = (e, h, z) => [A + s * e, h, z],
        t = 0.52;
      face(out, 'wall', [P(r[0], FOOT, p), P(r[1], FOOT, q), P(r[1], Y, q), P(r[0], y, p)], [-s, 0, 0], WHITE);
      face(out, 'wall', [P(r[0] + t, FOOT, p), P(r[1] + t, FOOT, q), P(r[1] + t, Y, q), P(r[0] + t, y, p)], [s, 0, 0], WHITE);
      face(out, 'trim', [P(r[0] - 0.05, y + 0.02, p), P(r[1] - 0.05, Y + 0.02, q), P(r[1] + t + 0.05, Y + 0.02, q)], UP, TRIM);
      face(out, 'trim', [P(r[0] - 0.05, y + 0.02, p), P(r[1] + t + 0.05, Y + 0.02, q), P(r[0] + t + 0.05, y + 0.02, p)], UP, TRIM);
    }
    const px = s * (half(Z.foot) + 0.35);
    if (d) pier(out, F, px, Z.foot, 0.46, 1.32, d);
    if (d > 1) lamp(out, A + px, 1.32, Z.foot, d);
    if (d) statue(out, A + s * (w + 0.4), 4.38, Z.top + 0.1, s, d);
  }
}
/** A white cast lamp standard. */
function lamp(out, x, y, z, d) {
  turn(out, 'trim', [x, z], [[y, 0.14], [y + 0.18, 0.08], [y + 0.5, 0.1], [y + 0.62, 0.055], [y + 1.25, 0.05]], d === 3 ? 8 : 4, TRIM, { capTop: true });
  if (d < 3) return turn(out, 'trim', [x, z], [[y + 1.2, 0.05], [y + 1.4, 0.32], [y + 1.75, 0.05]], 4, TRIM, { capTop: false });
  for (const i of range(4)) {
    const t = (i / 4) * TAU,
      p = [x + 0.32 * Math.cos(t), y + 1.38, z + 0.32 * Math.sin(t)];
    rod(out, 'trim', [x, y + 1.2, z], p, 0.03, 0.025, TRIM);
    turn(out, 'trim', [p[0], p[2]], [[p[1] - 0.03, 0.03], [p[1] + 0.05, 0.09], [p[1] + 0.2, 0.05]], 6, TRIM);
  }
  turn(out, 'trim', [x, z], [[y + 1.2, 0.05], [y + 1.45, 0.1], [y + 1.75, 0.02]], 6, TRIM);
}
/** A dark bronze woman with a raised lamp on a turned pedestal. */
function statue(out, x, y, z, s, d) {
  const n = pick(d, 4, 4, 5, 12);
  if (d === 1) return turn(out, 'bronze', [x, z], [[y, 0.3], [y + 2, 0.1]], n, RED);
  turn(out, 'bronze', [x, z], d === 3 ? [[y, 0.33], [y + 0.09, 0.33], [y + 0.15, 0.26], [y + 0.24, 0.24], [y + 0.66, 0.2], [y + 0.72, 0.27], [y + 0.79, 0.27], [y + 0.82, 0.18]] : [[y, 0.32], [y + 0.18, 0.24], [y + 0.8, 0.22]], n, RED);
  const f = y + 0.8;
  turn(out, 'bronze', [x, z], [[f, 0.16], [f + 0.3, 0.14], [f + 0.58, 0.09], [f + 0.76, 0.12], [f + 0.88, 0.045], [f + 0.92, 0.075], [f + 1.03, 0.065], [f + 1.08, 0.02]], n, DOOR);
  if (d < 2) return;
  rod(out, 'bronze', [x, f + 0.77, z + 0.03], [x - s * 0.2, f + 1.06, z + 0.12], 0.04, 0.028, DOOR);
  rod(out, 'bronze', [x - s * 0.2, f + 1.03, z + 0.12], [x - s * 0.22, f + 1.34, z + 0.12], 0.028, 0.026, DOOR);
  rod(out, 'bronze', [x, f + 0.76, z + 0.03], [x - s * 0.07, f + 0.48, z + 0.15], 0.04, 0.028, DOOR);
}

/** The eight facades of an octagon, front first, at a distance from its middle. */
const octagon = ([x, z], a, turnBy = 0) => range(8).map((i) => {
  const t = (i / 8) * TAU + turnBy,
    n = [Math.sin(t), Math.cos(t)];
  return facade([x + a * n[0], z + a * n[1]], [n[1], -n[0]]);
});
const T = [A - 0.25, 9.1]; // the great tower
function tower(out, d) {
  const a = 4.45,
    s = a * Math.tan(Math.PI / 8),
    walls8 = octagon(T, a),
    piers = octagon(T, 0, TAU / 16),
    CROWN = 25.5;
  if (d < 1) {
    turn(out, 'wall', T, [[DECKY - 0.1, 5.13], [21, 5.03]], 8, WHITE, { rotation: TAU / 16 });
  } else {
    for (const F of walls8) {
      const blind = { u: 0, half: 1.22, low: 10.93, spring: 13.21, kind: 'round' },
        high = { u: 0, half: 1.0, low: 16.6, spring: 18.21, kind: 'round' };
      wall(out, 'wall', F, -s, s, DECKY - 0.2, 19.56, d > 1 ? [blind, high] : [], WHITE, { steps: d === 3 ? 5 : 2 });
      if (d === 1) {
        flat(out, 'dark', F, -0.5, 0.5, 11.58, 13.38, 0.04, DARK);
        pane(out, 'dark', F, arch({ ...high, half: 0.75 }, 2), 0.04, DARK, 'round');
        continue;
      }
      const n = d === 3 ? 5 : 2,
        lb = arch(blind, n),
        lh = arch(high, n);
      strip(out, 'wall', F, lb, lb, 0, -0.28, WHITE);
      pane(out, 'wall', F, lb, -0.28, WHITE, 'round');
      face(out, 'trim', [F.P(-1.22, 10.93, 0), F.P(1.22, 10.93, 0), F.P(1.22, 10.93, -0.28), F.P(-1.22, 10.93, -0.28)], UP, SHADE);
      const Q = { ...F, P: (u, y, q = 0) => F.P(u, y, q - 0.28) };
      flat(out, 'dark', Q, -0.52, 0.52, 11.58, 13.34, 0.02, DARK);
      if (d === 3) for (const t of SIDES) stud(out, 'trim', Q, ...(t < 0 ? [-0.68, -0.52] : [0.52, 0.68]), 11.43, 13.34, 0, 0.12, TRIM);
      if (d === 3) stud(out, 'trim', Q, -0.8, 0.8, 11.33, 11.48, 0, 0.2, TRIM, { bottom: true });
      if (d === 3) stud(out, 'trim', Q, -0.76, 0.76, 13.34, 13.52, 0, 0.2, TRIM, { bottom: true });
      if (d === 3) slab(out, 'trim', Q, [[-0.76, 13.52], [0.76, 13.52], [0, 13.99]], 0, 0.18, TRIM);
      if (d === 3) {
        for (const u of [-0.17, 0.17]) stud(out, 'trim', Q, u - 0.02, u + 0.02, 11.58, 13.34, 0.02, 0.06, LINE);
        for (const y of [12.02, 12.46, 12.9]) stud(out, 'trim', Q, -0.52, 0.52, y - 0.02, y + 0.02, 0.02, 0.055, LINE, { bottom: true });
        surround(out, 'trim', F, { ...blind, low: blind.spring }, 0.2, 0.08, TRIM, n);
        slab(out, 'trim', F, [[-0.13, 14.3], [0.13, 14.3], [0.2, 15], [-0.2, 15]], 0, 0.14, TRIM);
        for (const t of SIDES) for (const y of [11.26, 11.8, 12.33, 12.86]) flat(out, 'wall', F, ...(t < 0 ? [-1.36, -1.22] : [1.22, 1.36]), y, y + 0.05, 0.015, LINE);
      }
      // Two lights and an oculus under the upper arch.
      strip(out, 'wall', F, lh, lh, 0, -0.32, WHITE);
      pane(out, 'wall', F, lh, -0.32, WHITE, 'round');
      face(out, 'trim', [F.P(-1, 16.6, 0), F.P(1, 16.6, 0), F.P(1, 16.6, -0.32), F.P(-1, 16.6, -0.32)], UP, SHADE);
      if (d === 3) surround(out, 'trim', F, { ...high, low: high.spring }, 0.2, 0.09, TRIM, n);
      const R = { ...F, P: (u, y, q = 0) => F.P(u, y, q - 0.32) };
      for (const t of SIDES) {
        const w = { u: t * 0.42, half: 0.28, low: 17, spring: 17.92, kind: 'round' };
        pane(out, 'dark', R, arch(w, d === 3 ? 3 : 1), 0.02, DARK, 'round');
        if (d === 3) surround(out, 'trim', R, { ...w, low: w.spring }, 0.09, 0.06, TRIM, 3);
        if (d === 3) stud(out, 'trim', R, ...(t < 0 ? [-0.82, -0.7] : [0.7, 0.82]), 16.6, 17.92, 0, 0.1, TRIM);
      }
      stud(out, 'trim', R, -0.13, 0.13, 16.6, 17.92, 0, 0.12, TRIM);
      if (d === 3) stud(out, 'trim', R, -0.18, 0.18, 17.88, 17.97, 0, 0.16, TRIM, { bottom: true });
      face(out, 'dark', range(d === 3 ? 10 : 5).map((i, _, l) => R.P(0.16 * Math.cos((i / l.length) * TAU), 18.65 + 0.16 * Math.sin((i / l.length) * TAU), 0.02)), outOf(F), DARK);
      if (d === 3) stud(out, 'trim', F, -1, 1, 16.45, 16.65, 0, 0.1, TRIM);
    }
    // Piers at the eight corners carry pairs of columns.
    for (const P of piers) {
      const put = (w, r, y, Y, slot = 'trim', o = {}) => stud(out, slot, P, -w, w, y, Y, 4.2, r, TRIM, o);
      if (d === 1) {
        put(0.52, 5.28, DECKY - 0.2, 13.87);
        put(0.55, 5.13, 13.87, 19.5);
        continue;
      }
      put(0.6, 5.38, DECKY - 0.2, 10.7);
      put(0.52, 5.26, 10.7, 13.62);
      if (d === 3) put(0.6, 5.36, 13.62, 13.82, 'trim', { bottom: true });
      put(0.5, 5.14, 13.82, 15.41);
      if (d === 3) put(0.6, 5.28, 14.74, 14.95, 'trim', { bottom: true });
      put(0.52, 5.22, 15.82, 16.49);
      put(0.6, 5.3, 16.49, 16.9, 'trim', { bottom: true });
      stud(out, 'trim', P, -0.42, 0.42, 16.9, 19.37, 4.2, 5.0, TRIM);
      for (const t of SIDES) {
        const [x, , z] = P.P(t * 0.27, 0, 5);
        if (d === 3) turn(out, 'trim', [x, z], [[16.9, 0.2], [16.98, 0.2], [17.03, 0.155], [18.89, 0.135], [18.93, 0.16], [18.97, 0.14], [19.18, 0.2], [19.37, 0.23]], 9, TRIM, { capTop: false });
        else turn(out, 'trim', [x, z], [[16.9, 0.17], [19.37, 0.17]], 4, TRIM, { capTop: false });
      }
      put(0.58, 5.24, 19.35, 19.8, 'trim', { bottom: true });
      // Rounded block and urn on the balustrade.
      const n = d === 3 ? 6 : 2;
      stud(out, 'trim', P, -0.5, 0.5, 20.25, 20.95, 4.7, 5.24, TRIM);
      slab(out, 'trim', P, range(n + 1).map((i) => [0.5 * Math.cos((i / n) * Math.PI), 20.95 + 0.38 * Math.sin((i / n) * Math.PI)]), 4.7, 5.24, TRIM, true);
      urn(out, ...P.P(0, 21.27, 5.08), 0.8, d);
    }
    // Cornices broken forward round the piers.
    const ring = (r, w, p) => piers.flatMap((_, i) => {
      const t = (i / 8) * TAU - TAU / 16;
      const at = (u, q) => [T[0] + q * Math.sin(t) + u * Math.cos(t), T[1] + q * Math.cos(t) - u * Math.sin(t)],
        m = (r - w * Math.sin(TAU / 16)) / Math.cos(TAU / 16);
      return [at(-w, m), at(-w, p), at(w, p), at(w, m)];
    });
    const mid = d === 1 ? [[0, 15.32], [0.3, 15.59], [0.3, 15.82], [0, 15.87]] : d === 2 ? [[0, 15.3], [0.4, 15.6], [0.4, 15.78], [0, 15.84]] : [[0, 15.3], [0.12, 15.36], [0.12, 15.48], [0.34, 15.57], [0.4, 15.7], [0.4, 15.78], [0, 15.84]];
    mould(out, 'trim', ring(a + 0.05, 0.58, 5.2), mid, TRIM);
    const top = d === 1 ? [[0, 19.5], [0.25, 19.95], [0.25, 20.25]] : d === 2 ? [[0, 19.55], [0.36, 19.95], [0.36, 20.13], [0, 20.25]] : [[0, 19.5], [0.08, 19.52], [0.08, 19.75], [0.28, 19.85], [0.36, 20.03], [0.36, 20.13], [0, 20.25]];
    mould(out, 'trim', ring(a + 0.05, 0.58, 5.2), top, TRIM);
    lid(out, 'deck', ring(a + 0.05, 0.58, 5.2), 20.23, DECK);
    if (d > 1) for (const F of octagon(T, a + 0.32)) balustrade(out, 'trim', F, -1.5, 1.5, 20.23, 0.62, TRIM, d, { thick: 0.18, step: 0.3, r: 0.07, dark: SHADE });
    else for (const F of octagon(T, a + 0.3)) stud(out, 'trim', F, -2, 2, 20.23, 21.09, -0.3, 0, TRIM);
  }
  dome(out, T, 3.86, 20.55, 5.08, CROWN, d, 1);
  // Lantern and vane.
  const y = CROWN - 0.12;
  if (d < 2) turn(out, 'trim', T, [[y, 1.0], [y + 1.45, 0.95], [y + 2.2, 0]], 8, TRIM, { rotation: TAU / 16, capTop: false });
  else {
    turn(out, 'trim', T, [[y - 0.15, 1.05], [y + 0.12, 0.98], [y + 0.3, 0.98], [y + 0.32, 0.9], [y + 0.45, 0.9]], 8, TRIM, { rotation: TAU / 16 });
    for (const F of octagon(T, 0.72)) flat(out, 'dark', F, -0.3, 0.3, y + 0.44, y + 1.14, 0, DARK);
    for (const P of octagon(T, 0, TAU / 16)) stud(out, 'trim', P, -0.09, 0.09, y + 0.44, y + 1.14, 0.7, 0.92, TRIM);
    turn(out, 'trim', T, [[y + 1.12, 0.9], [y + 1.14, 0.98], [y + 1.3, 1.02], [y + 1.36, 0.92], [y + 1.7, 0.76], [y + 2.0, 0.46], [y + 2.16, 0.12], [y + 2.3, 0.1], [y + 2.36, 0.16], [y + 2.5, 0.07]], 8, SCALE, { rotation: TAU / 16, capBottom: true });
  }
  rod(out, 'dark', [T[0], y + 2.1, T[1]], [T[0], 30.4, T[1]], 0.06, 0.02, IRON);
  if (d === 3) for (const s of SIDES) {
    rod(out, 'dark', [T[0], 29.55, T[1]], [T[0] + s * 0.28, 29.62, T[1]], 0.02, 0.02, IRON);
    rod(out, 'dark', [T[0] + s * 0.28, 29.62, T[1]], [T[0] + s * 0.36, 29.4, T[1]], 0.02, 0.012, IRON);
  }
}
/** An eight-sided dome in rows of scales with ribs on its corners and round lights in four faces. */
function dome(out, c, r, y0, high, crown, d, eyes) {
  const n = pick(d, 3, 4, 8, 20),
    prof = (y) => r * Math.sqrt(Math.max(0, 1 - Math.pow((y - y0) / high, 2))),
    R = r / Math.cos(TAU / 16) * 0.985,
    k = R / r,
    end = Math.asin((crown - y0) / high),
    ys = range(n + 1).map((i) => y0 + high * Math.sin((end * i) / n));
  for (const i of range(n)) turn(out, 'roof', c, [[ys[i], prof(ys[i]) * k + (d === 3 ? 0.02 : 0)], [ys[i + 1], prof(ys[i + 1]) * k]], 8, i % 2 && d > 1 ? SCALE2 : SCALE, { rotation: TAU / 16, capTop: i === n - 1 });
  if (d < 2) return;
  if (d === 3) for (const j of range(8)) {
    const t = ((j + 0.5) / 8) * TAU,
      at = (y) => [c[0] + (prof(y) * k + 0.01) * Math.cos(t), y, c[1] + (prof(y) * k + 0.01) * Math.sin(t)];
    const m = 8;
    for (const i of range(m)) rod(out, 'trim', at(mix(y0, crown, Math.pow(i / m, 0.8))), at(mix(y0, crown, Math.pow((i + 1) / m, 0.8))), 0.035, 0.03, SCALE);
  }
  if (eyes) for (const i of [0, 2, 4, 6]) {
    const F = octagon(c, 0)[i],
      y = y0 + high * 0.48,
      q = prof(y);
    const N = d === 3 ? 10 : 6,
      ringAt = (s, dd) => range(N).map((j) => F.P(s * Math.cos((j / N) * TAU), y + s * Math.sin((j / N) * TAU), dd));
    const o = ringAt(0.3, q + 0.22),
      b = ringAt(0.3, q - 0.4),
      e = ringAt(0.17, q + 0.23);
    for (const j of range(N)) face(out, 'trim', [b[j], b[(j + 1) % N], o[(j + 1) % N], o[j]], [F.along[0] * Math.cos(((j + 0.5) / N) * TAU), Math.sin(((j + 0.5) / N) * TAU), F.along[1] * Math.cos(((j + 0.5) / N) * TAU)], TRIM);
    face(out, 'trim', o, outOf(F), TRIM);
    face(out, 'dark', e, outOf(F), DARK);
  }
}

/** A hall above the roofs: small windows, a coved roof crossed by ribs that end in barrels, a balustrade on top. */
function hall(out, x0, x1, z0, z1, ribs, d, ends = SIDES) {
  const WALL = 11.95,
    COVE = 13.55,
    IN = 1.55,
    ring = rect(x0, z0, x1, z1),
    sides = [[looking.front(z1), ribs, 1], [looking.back(z0), ribs.map((u) => -u), 1], ...ends.map((s) => [s < 0 ? looking.left(x0) : looking.right(x1), [s < 0 ? (z0 + z1) / 2 : -(z0 + z1) / 2], 0])];
  mould(out, 'wall', ring, [[0, DECKY - 0.1], [0, WALL]], WHITE);
  if (d > 1) mould(out, 'trim', ring, [[0, WALL - 0.28], [0.06, WALL - 0.24], [0.06, WALL - 0.08], [0.16, WALL - 0.02], [0.16, WALL + 0.06], [0, WALL + 0.08]], TRIM);
  const n = pick(d, 1, 2, 3, 7);
  mould(out, 'wall', ring, range(n + 1).map((i) => {
    const t = (i / n) * (Math.PI / 2);
    return [-IN * (1 - Math.cos(t)), WALL + (COVE - WALL) * Math.sin(t)];
  }), WHITE, { top: true, topSlot: 'deck', topColor: DECK });
  mould(out, 'trim', ring, d < 2 ? [[-IN, COVE - 0.02], [-IN, COVE + 0.7], [-IN - 0.25, COVE + 0.7], [-IN - 0.25, COVE]] : [[-IN, COVE - 0.02], [-IN + 0.08, COVE], [-IN + 0.08, COVE + 0.12], [-IN - 0.3, COVE + 0.12], [-IN - 0.3, COVE - 0.02]], TRIM);
  for (const [F, us, long] of sides) {
    const len = long ? (x1 - x0) / 2 : (z1 - z0) / 2,
      mid = long ? (F.along[0] > 0 ? (x0 + x1) / 2 : -(x0 + x1) / 2) : (F.normal[0] < 0 ? (z0 + z1) / 2 : -(z0 + z1) / 2);
    if (d > 1) balustrade(out, 'trim', F, mid - len + IN, mid + len - IN, COVE + 0.1, 0.62, TRIM, d, { d: -IN - 0.1, thick: 0.2, step: 0.34, r: 0.075, dark: SHADE });
    for (const u of us) {
      const w = 0.47;
      if (d < 2) {
        if (d) slab(out, 'trim', { ...F, P: F.P }, [[u - w, WALL], [u + w, WALL], [u + w, COVE + 0.1], [u - w, COVE + 0.1]], -IN, 0.12, TRIM);
        if (d) knob(out, F, u, COVE + 0.9, 0.55, -IN - 0.5, -IN + 0.6, d);
        continue;
      }
      // The rib's profile, from the wall face inward: a block, a cap, a sweep up to the barrel.
      const prof = d === 3
        ? [[0.18, WALL + 0.06], [0.18, WALL + 0.62], [0.27, WALL + 0.74], [0.27, WALL + 1.1], [0.14, WALL + 1.24], [0.14, COVE - 0.22], [0.36, COVE - 0.1], [0.36, COVE + 0.06], [-0.15, COVE + 0.16], [-0.5, COVE + 0.3], [-0.78, COVE + 0.55], [-0.95, COVE + 0.92], [-IN - 0.45, COVE + 0.92]]
        : [[0.18, WALL + 0.06], [0.18, COVE - 0.15], [0.36, COVE - 0.05], [0.36, COVE + 0.06], [-0.4, COVE + 0.25], [-0.95, COVE + 0.92], [-IN - 0.45, COVE + 0.92]];
      for (let i = 0; i + 1 < prof.length; i++) {
        const [p, y] = prof[i],
          [q, Y] = prof[i + 1];
        if (Y - y > 0.02) face(out, 'trim', [F.P(u - w, y, p), F.P(u + w, y, p), F.P(u + w, Y, q), F.P(u - w, Y, q)], outOf(F), TRIM);
        else face(out, 'trim', [F.P(u - w, y, p), F.P(u + w, y, p), F.P(u + w, Y, q), F.P(u - w, Y, q)], UP, TRIM);
        for (const s of SIDES) if (Y - y > 1e-3) face(out, 'trim', [F.P(u + s * w, y, -IN - 0.45), F.P(u + s * w, y, p), F.P(u + s * w, Y, q), F.P(u + s * w, Y, -IN - 0.45)], [F.along[0] * s, 0, F.along[1] * s], TRIM);
      }
      face(out, 'trim', [F.P(u - w, COVE - 0.05, -IN - 0.45), F.P(u + w, COVE - 0.05, -IN - 0.45), F.P(u + w, COVE + 0.92, -IN - 0.45), F.P(u - w, COVE + 0.92, -IN - 0.45)], outOf(F, -1), TRIM);
      knob(out, F, u, COVE + 0.94, 0.54, -IN - 0.55, -0.78, d);
      stud(out, 'trim', F, u - w - 0.05, u + w + 0.05, WALL - 1.2, WALL - 0.28, 0, 0.1, TRIM, { bottom: true });
    }
    if (long && d) for (const i of range(us.length)) {
      const u = us[i] + (i + 1 < us.length ? (us[i + 1] - us[i]) / 2 : 0);
      if (i + 1 === us.length) continue;
      small(out, F, u, d);
    }
  }
}
/** A small arched light of a hall. */
function small(out, F, u, d) {
  const w = { u, half: 0.34, low: 9.95, spring: 10.72, kind: 'round' };
  pane(out, 'dark', F, arch(w, d === 3 ? 3 : 1), d === 1 ? 0.04 : 0.02, DARK, 'round');
  if (d > 2) surround(out, 'trim', F, { ...w, low: 10.62, spring: 10.72 }, 0.14, 0.09, TRIM, d, { edge: 2 });
}
function halls(out, d) {
  hall(out, -19.2, -2.4, -0.3, 9.2, [-16.6, -13.65, -10.75, -7.85, -4.9], d, [-1]);
  hall(out, 8.4, 25.6, -5.8, 3.7, [11.05, 14, 16.95, 19.85, 22.8], d, [1]);
  // A lower link between them behind the tower.
  mould(out, 'wall', rect(-2.6, -5.2, 8.4, 3.55), d > 1 ? [[0, DECKY - 0.1], [0, 11.67], [0.06, 11.71], [0.16, 11.87], [0.16, 12.01], [-0.3, 12.01], [-0.3, 11.85]] : [[0, DECKY - 0.1], [0, 12.01]], WHITE);
  lid(out, 'deck', rect(-2.6, -5.2, 8.4, 3.55), d > 1 ? 11.85 : 12.01, DECK);
  if (d) small(out, looking.front(3.55), 6.35, d);
  if (d) for (const u of [-6.35, -3, 0.4]) small(out, looking.back(-5.2), u, d);
}

/** The east tower: an open loggia of square pillars under a steep pyramid with an iron crest. */
function pyramid(out, d) {
  const c = [32.4, -11.95],
    h = 3.3,
    sq = (r) => rect(c[0] - r, c[1] - r, c[0] + r, c[1] + r),
    F4 = [facade([c[0], c[1] + h], [1, 0]), facade([c[0] + h, c[1]], [0, -1]), facade([c[0], c[1] - h], [-1, 0]), facade([c[0] - h, c[1]], [0, 1])];
  const FL = 9.3,
    HD = 12.55;
  if (d < 1) mould(out, 'wall', sq(h), [[0, DECKY - 0.1], [0, 13.45], [0.4, 13.75], [0.15, 14.45]], WHITE, { top: true });
  else {
    mould(out, 'wall', sq(h), d > 1 ? [[0, DECKY - 0.1], [0, FL - 0.3], [0.2, FL - 0.2], [0.2, FL - 0.05], [0, FL]] : [[0, DECKY - 0.1], [0, FL]], WHITE, { top: true, topSlot: 'deck', topColor: DECK });
    face(out, 'wall', sq(h).map(([x, z]) => [x, HD, z]), DOWN, SHADE);
    mould(out, 'trim', sq(h), d > 1 ? [[0, HD], [0, HD + 0.3], [0.08, HD + 0.32], [0.08, HD + 0.62], [0.36, HD + 0.76], [0.54, HD + 0.92], [0.54, HD + 1.04], [0.02, HD + 1.12]] : [[0, HD], [0.05, HD + 0.6], [0.5, HD + 1.05], [0.05, HD + 1.1]], TRIM);
    lid(out, 'deck', sq(h), HD + 1.1, DECK);
    for (const F of F4) {
      for (const u of [-1.1, 1.1]) {
        const [x, , z] = F.P(u, 0, -0.27);
        block(out, 'trim', x - 0.24, z - 0.24, x + 0.24, z + 0.24, FL, HD, TRIM, { top: false });
        if (d === 3) for (const [y, Y] of [[FL, FL + 1.02], [HD - 0.42, HD - 0.3], [HD - 0.14, HD]]) block(out, 'trim', x - 0.3, z - 0.3, x + 0.3, z + 0.3, y, Y, TRIM, { bottom: true });
      }
      if (d > 1) for (const [a, b] of [[-2.55, -1.36], [-0.86, 0.86], [1.36, 2.55]]) balustrade(out, 'trim', F, a, b, FL, 0.92, TRIM, d, { d: -0.27, thick: 0.18, step: 0.3, r: 0.07, dark: SHADE });
      balustrade(out, 'trim', F, -h, h, HD + 1.1, 0.72, TRIM, d, { d: -0.02, thick: 0.2, step: 0.3, r: 0.07, dark: SHADE, piers: d > 1 ? [-1.05, 1.05] : [] });
    }
    for (const sx of SIDES) for (const sz of SIDES) {
      const [x, z] = [c[0] + sx * (h - 0.42), c[1] + sz * (h - 0.42)];
      block(out, 'trim', x - 0.42, z - 0.42, x + 0.42, z + 0.42, FL, HD, TRIM, { top: false });
      if (d > 1) {
        if (d === 3) for (const [y, Y] of [[FL, FL + 1.02], [HD - 0.42, HD - 0.3], [HD - 0.14, HD]]) block(out, 'trim', x - 0.48, z - 0.48, x + 0.48, z + 0.48, y, Y, TRIM, { bottom: true });
        const [p, q] = [c[0] + sx * (h - 0.05), c[1] + sz * (h - 0.05)];
        block(out, 'trim', p - 0.32, q - 0.32, p + 0.32, q + 0.32, HD + 1.08, HD + 1.9, TRIM);
        urn(out, p, HD + 1.9, q, 0.85, d);
      }
    }
  }
  const y0 = 13.67,
    y1 = 19.05,
    r0 = 2.85,
    r1 = 0.95,
    n = pick(d, 1, 1, 6, 15);
  for (const i of range(n)) {
    const [a, b] = [i / n, (i + 1) / n];
    mould(out, 'roof', sq(1), [[mix(r0, r1, a) - 1 + (d === 3 ? 0.03 : 0), mix(y0, y1, a)], [mix(r0, r1, b) - 1, mix(y0, y1, b)]], i % 2 ? SCALE2 : SCALE, { top: i === n - 1, topSlot: 'roof' });
  }
  if (d < 1) return;
  for (const [i, F] of F4.entries()) {
    const G = facade([c[0] + F.normal[0] * 0.88, c[1] + F.normal[1] * 0.88], F.along);
    if (d < 3) { for (const u of d > 1 ? [-0.88, -0.3, 0.3] : [-0.88]) rod(out, 'dark', G.P(u, y1, 0), G.P(u, 20.2, 0), 0.05, 0.03, IRON); }
    else {
      for (const u of [-0.88, -0.44, 0, 0.44]) {
        rod(out, 'dark', G.P(u, y1, 0), G.P(u, 20.27, 0), 0.025, 0.012, IRON);
        rod(out, 'dark', G.P(u - 0.1, 19.97, 0), G.P(u + 0.1, 19.97, 0), 0.018, 0.018, IRON);
      }
      for (const u of [-0.66, -0.22, 0.22, 0.66]) {
        rod(out, 'dark', G.P(u - 0.2, 19.27, 0), G.P(u, 19.75, 0), 0.016, 0.016, IRON);
        rod(out, 'dark', G.P(u + 0.2, 19.27, 0), G.P(u, 19.75, 0), 0.016, 0.016, IRON);
      }
    }
    if (d > 1) for (const y of [19.21, 19.57]) rod(out, 'dark', G.P(-0.88, y + i * 0.002, 0), G.P(0.88, y + i * 0.002, 0), 0.02, 0.02, IRON);
  }
}

/** The west belvedere: three arches a side, a pediment over each face, barrels on the corners and a small dome. */
function belvedere(out, d) {
  const c = [-32.5, 13.55],
    h = 2.95,
    sq = (r) => rect(c[0] - r, c[1] - r, c[0] + r, c[1] + r),
    F4 = [facade([c[0], c[1] + h], [1, 0]), facade([c[0] + h, c[1]], [0, -1]), facade([c[0], c[1] - h], [-1, 0]), facade([c[0] - h, c[1]], [0, 1])],
    HD = 13.2;
  for (const F of F4) {
    const us = [-0.98, 0, 0.98],
      hs = us.map((u) => ({ u, half: 0.36, low: 9.8, spring: 11.55, kind: 'round' }));
    wall(out, 'wall', F, -h, h, DECKY - 0.1, HD, d > 1 ? hs : [], WHITE, { steps: d === 3 ? 5 : 2 });
    if (d === 1) for (const w of hs) pane(out, 'dark', F, arch(w, 1), 0.04, DARK, 'round');
    if (d < 2) { if (d) slab(out, 'trim', F, [[-1.9, 13.8], [1.9, 13.8], [0, 14.7]], -0.6, 0.35, TRIM, true); continue; }
    for (const w of hs) {
      const l = arch(w, d === 3 ? 5 : 2);
      strip(out, 'wall', F, l, l, 0, -0.4, WHITE);
      pane(out, 'dark', F, l, -0.4, DARK, 'round');
      face(out, 'trim', [F.P(w.u - 0.36, 9.8, 0), F.P(w.u + 0.36, 9.8, 0), F.P(w.u + 0.36, 9.8, -0.4), F.P(w.u - 0.36, 9.8, -0.4)], UP, SHADE);
      if (d === 3) surround(out, 'trim', F, { ...w, low: w.spring }, 0.13, 0.07, TRIM, 5);
      balustrade(out, 'trim', F, w.u - 0.36, w.u + 0.36, 9.8, 0.75, TRIM, d, { d: -0.12, thick: 0.14, step: 0.24, r: 0.06, dark: SHADE });
    }
    if (d === 3) for (const u of [-1.47, -0.49, 0.49, 1.47]) stud(out, 'trim', F, u - 0.13, u + 0.13, 11.3, 11.57, -0.1, 0.1, TRIM, { bottom: true });
    for (const s of SIDES) {
      stud(out, 'trim', F, ...(s < 0 ? [-h + 0.05, -h + 0.5] : [h - 0.5, h - 0.05]), 9.65, HD - 0.02, 0, 0.1, TRIM);
      stud(out, 'trim', F, ...(s < 0 ? [-2.12, -1.8] : [1.8, 2.12]), 9.65, HD - 0.02, 0, 0.1, TRIM);
    }
    stud(out, 'trim', F, -h, h, 9.5, 9.67, 0, 0.16, TRIM, { bottom: true });
    slab(out, 'trim', F, [[-1.95, 13.8], [1.95, 13.8], [0, 14.75]], -0.7, 0.42, TRIM, true);
    if (d === 3) face(out, 'wall', [F.P(-1.4, 13.95, 0.432), F.P(1.4, 13.95, 0.432), F.P(0, 14.57, 0.432)], outOf(F), SHADE);
    for (const s of SIDES) knob(out, F, s * (h - 0.35), 14.25, 0.42, -0.7, 0.2, d, { stem: 0.5 });
  }
  mould(out, 'trim', sq(h), d > 1 ? [[0, HD], [0.1, HD + 0.03], [0.1, HD + 0.2], [0.38, HD + 0.32], [0.46, HD + 0.46], [0.46, HD + 0.56], [0, HD + 0.62]] : [[0, HD], [0.42, HD + 0.5], [0, HD + 0.6]], TRIM);
  lid(out, 'deck', sq(h), HD + 0.6, DECK);
  turn(out, 'trim', c, [[HD + 0.55, 2.45], [14.75, 2.45], [14.83, 2.3]], 8, TRIM, { rotation: TAU / 16 });
  dome(out, c, 2.12, 14.8, 2.75, 17.51, d, 0);
  turn(out, 'trim', c, [[17.37, 0.4], [17.6, 0.3], [17.8, 0.12], [17.95, 0.03]], pick(d, 4, 4, 6, 8), TRIM);
  rod(out, 'dark', [c[0], 17.75, c[1]], [c[0], 21, c[1]], 0.05, 0.025, IRON);
}

function draw(out, detail) {
  if (detail < 1) {
    mould(out, 'wall', PLAN, [[0, FOOT], [0, CAP]], WHITE);
    // The rows of openings read as two dark bands.
    for (const F of faces(PLAN).slice(0, FRONT.length)) if (F.length > 5) for (const [y, Y] of [[0.8, 1.9], [4.4, 6.1]]) flat(out, 'dark', F, 0.8, F.length - 0.8, y, Y, 0.05, SHADE);
  } else walls(out, detail);
  girdle(out, detail);
  porch(out, detail);
  stair(out, detail);
  if (detail < 1) for (const [F, u, r] of [[facade([-23.6, 20.6], [1, 0]), 3.12, 8.9], [facade([30, 12], [1, 0]), 1.95, 10.2]]) face(out, 'step', [F.P(u - 1.6, 0, r), F.P(u + 1.6, 0, r), F.P(u + 1.6, FLOOR, 1), F.P(u - 1.6, FLOOR, 1)], UP, STEP);
  tower(out, detail);
  halls(out, detail);
  pyramid(out, detail);
  belvedere(out, detail);
}
const wrap = (detail, maxTriangles) => layered(outward((out) => draw(out, detail), { maxTriangles }), { over: ['step', 'deck', 'roof', 'wall', 'trim', 'dark', 'bronze'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
