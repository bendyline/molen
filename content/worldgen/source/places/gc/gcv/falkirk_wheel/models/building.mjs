/**
 * Falkirk Wheel: the rotating boat lift between the Forth and Clyde and Union canals, parked with its
 * arms upright. Two white steel arms shaped like double-headed Celtic axes turn on one axle and carry
 * two water-filled gondolas; the concrete aqueduct comes out of the hillside through five rings to the
 * upper gondola, and boats leave the lower one through the arch of the north pier. The dry dock the
 * arms swing in and the canal basin at the top of the hill are part of the model.
 *
 * Frame (footprint.json): +X runs along the axle to the north (the lower basin), -X up the aqueduct to
 * the south, +Z is east (the visitor centre). Y = 0 is the water of the lower basin and Y = 24 that of
 * the aqueduct. Plan follows the mapped piers and water; shapes are read off photographs scaled to the
 * published 35 m of the arms. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  fan,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tower,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.93 },
  metal: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.1 },
  water: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.18 },
};

const WHITE = rgb('dcdedc'),
  RIB = rgb('c3c7c6'),
  FLANGE = rgb('c9ccc9');
const CONCRETE = rgb('a1a19b'),
  RING = rgb('cccabd'),
  PANEL = rgb('c4c8c9'),
  JOINT = rgb('83837e'),
  WALL = rgb('8b8b85');
const DARK = rgb('3c4145'),
  RAIL = rgb('555c60'),
  GEAR = rgb('6b6555'),
  NAVY = rgb('26324a'),
  BLUE = rgb('2f82b4'),
  CANOPY = rgb('e4e8e8'),
  YELLOW = rgb('d9a521');
const WATER = rgb('46555a'),
  SIGN = rgb('d4d9da');

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round = false }, steps) {
  const h = rise ?? (round ? half : half * 1.3);
  const head = round
    ? roundArch(half, steps * 2).map(([a, y]) => [a, (y * h) / half])
    : pointedArch(half, h, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}

const AXLE = 12,
  R = 12, // the axle's height, and from it to a gondola's middle
  TOP = 24;
const ARMS = [
  [-9.55, -8.05],
  [8.35, 9.85],
];

/** A planar face turned to look along `n`. */
function face(out, slot, points, n, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const s = m[0] * n[0] + m[1] * n[1] + m[2] * n[2];
  fan(out, slot, s < 0 ? points.slice().reverse() : points, color);
}

/** The faces of a wall [z, y][] run from x0 to x1; `mid` is a point [z, y] the wall looks away from. */
function sweep(out, slot, x0, x1, line, mid, color, sign = 1) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, y] = line[i],
      [b, Y] = line[i + 1];
    if (Math.hypot(b - a, Y - y) < 1e-4) continue;
    let n = [0, b - a, -(Y - y)]; // square to the line, as [x, y, z]
    const toward = (((a + b) / 2 - mid[0]) * n[2] + ((y + Y) / 2 - mid[1]) * n[1]) * sign;
    if (toward < 0) n = [0, -n[1], -n[2]];
    face(out, slot, [[x0, y, a], [x1, y, a], [x1, Y, b], [x0, Y, b]], n, color);
  }
}

/** The face between two matching lines [z, y][] at x, looking along `s` x. */
function web(out, slot, x, s, a, b, color) {
  for (let i = 0; i + 1 < a.length; i++) {
    const q = [a[i], a[i + 1], b[i + 1], b[i]].map(([z, y]) => [x, y, z]);
    const thin = Math.hypot(a[i][0] - a[i + 1][0], a[i][1] - a[i + 1][1]) < 1e-4;
    const p = thin ? [q[0], q[2], q[3]] : Math.hypot(q[2][1] - q[3][1], q[2][2] - q[3][2]) < 1e-4 ? q.slice(0, 3) : q;
    face(out, slot, p, [s, 0, 0], color);
  }
}

/** A disc or flat ring at x looking along s x. */
function disc(out, slot, x, s, [z, y], r0, r1, n, color) {
  const at = (r, i) => [z + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)];
  if (!r0) return face(out, slot, Array.from({ length: n }, (_, i) => [x, at(r1, i)[1], at(r1, i)[0]]), [s, 0, 0], color);
  const line = (r) => Array.from({ length: n + 1 }, (_, i) => at(r, i));
  web(out, slot, x, s, line(r0), line(r1), color);
}

/** A drum along x. */
function drum(out, slot, x0, x1, [z, y], r, n, color, { ends = [true, true], hollow = false } = {}) {
  const line = Array.from({ length: n + 1 }, (_, i) => [z + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)]);
  sweep(out, slot, x0, x1, line, [z, y], color, hollow ? -1 : 1);
  if (ends[0]) disc(out, slot, x0, -1, [z, y], 0, r, n, color);
  if (ends[1]) disc(out, slot, x1, 1, [z, y], 0, r, n, color);
}

const box = (out, slot, x0, x1, y0, y1, z0, z1, color, options) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, options);

// ------------------------------------------------------------------------------------- the wheel

/** Half an arm above the axle, as [across, up] from it: up the beak's side, over the head and down. */
const HALF = [
  [3.05, 0], [2.95, 1.5], [3.05, 3.2], [3.4, 5], [4.1, 6.6], [5.2, 8], [6.6, 9.05], [8.3, 9.65], [10, 9.75], [11.7, 9.4], [13.1, 8.85],
  [13.85, 9], [13.75, 9.65], [12.6, 11.2], [11.2, 12.6], [9.5, 13.95], [7.6, 15.15], [5.5, 16.25], [3.3, 17.05], [1.2, 17.5], [-1.2, 17.4], [-3.3, 16.6],
  [-4.9, 15.0], [-5.75, 13.0], [-5.75, 11.0], [-5.3, 8.6], [-4.7, 6.3], [-4.1, 4], [-3.6, 2], [-3.05, 0],
];
const FAR = [
  [0, 3, 6, 11, 15, 18, 21, 25, 29],
  [0, 2, 4, 6, 8, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 29],
];

/** The outline at a level of detail; smoothed between its points up close, sharp at the beak. */
function outline(detail) {
  if (detail < 2) return FAR[detail].map((i) => HALF[i]);
  const n = detail === 3 ? 3 : 1,
    points = [];
  for (let i = 0; i + 1 < HALF.length; i++) {
    const [p, q] = [HALF[i], HALF[i + 1]];
    const sharp = i > 9 && i < 13;
    const o = HALF[i - 1] ?? p,
      r = HALF[i + 2] ?? q;
    for (let k = 0; k < (sharp ? 1 : n); k++) {
      const t = k / n;
      points.push([0, 1].map((c) => {
        const m = (q[c] - o[c]) / 2,
          w = (r[c] - p[c]) / 2;
        return (1 + t * t * (2 * t - 3)) * p[c] + t * (t - 1) * (t - 1) * m + t * t * (3 - 2 * t) * q[c] + t * t * (t - 1) * w;
      }));
    }
  }
  return [...points, HALF.at(-1)];
}

function arm(out, [x0, x1], detail) {
  const line = outline(detail);
  const hole = 4.2;
  for (const s of [1, -1]) {
    const put = ([a, b]) => [s * a, AXLE + s * b];
    const c = [0, R];
    // Closed along the axle, so that the face is one ring round the opening.
    const ring = [...line, ...(detail > 1 ? [[-1.5, 0], [0, 0], [1.5, 0]] : [[0, 0]]), line[0]];
    const inner = ring.map(([a, b]) => {
      const d = Math.hypot(a - c[0], b - c[1]);
      return [c[0] + ((a - c[0]) * hole) / d, c[1] + ((b - c[1]) * hole) / d];
    });
    for (const [x, e] of [[x0, -1], [x1, 1]]) web(out, 'steel', x, e, ring.map(put), inner.map(put), WHITE);
    const rim = line.map(put);
    for (let i = 0; i + 1 < rim.length; i++) {
      // The outline runs counterclockwise round its half, so its outside is known.
      const [a, y] = rim[i],
        [b, Y] = rim[i + 1];
      face(out, 'steel', [[x0, y, a], [x1, y, a], [x1, Y, b], [x0, Y, b]], [0, -(b - a), Y - y], WHITE);
    }
    sweep(out, 'steel', x0, x1, inner.map(put), put(c), FLANGE, -1);
    if (detail < 2) continue;
    const n = detail === 3 ? 48 : 20,
      middle = put(c);
    // A flange round the opening on the inner side; on the south arm the ring gear outside.
    for (const [x, e] of [[x0, -1], [x1, 1]]) {
      const outer = x < -9 ? 4.95 : 4.75;
      disc(out, x < -9 ? 'metal' : 'steel', x + e * 0.09, e, middle, hole, outer, n, x < -9 ? GEAR : FLANGE);
      const edge = Array.from({ length: n + 1 }, (_, i) => [middle[0] + outer * Math.cos((i / n) * 2 * Math.PI), middle[1] + outer * Math.sin((i / n) * 2 * Math.PI)]);
      if (detail === 3) sweep(out, x < -9 ? 'metal' : 'steel', Math.min(x, x + e * 0.09), Math.max(x, x + e * 0.09), edge, middle, x < -9 ? GEAR : FLANGE);
    }
    if (x0 < 0 && detail === 3)
      for (let i = 0; i < 56; i++) {
        const t = (i / 56) * 2 * Math.PI,
          w = 0.022;
        const p = (r, q) => [x0 - 0.1, middle[1] + r * Math.sin(t + q), middle[0] + r * Math.cos(t + q)];
        face(out, 'metal', [p(4.9, -w), p(4.9, w), p(5.15, w * 0.7), p(5.15, -w * 0.7)], [-1, 0, 0], GEAR);
      }
    if (x0 < 0) for (const k of [s * 6]) drum(out, 'metal', x0 - 0.35, x0, [s * 0.5, AXLE + k], 1.05, detail === 3 ? 16 : 8, DARK, { ends: [true, false] });
  }
}

/** Across half a gondola from its coping down to its keel, as [z, y] from its middle. */
const TROUGH = [[3.95, 0.9], [4.05, 0.2], [4, -0.6], [3.72, -1.5], [3.15, -2.3], [2.5, -2.8]];

/** A gondola: a white trough of water with a ribbed keel, steel gates and curved railing posts. */
function gondola(out, y, detail) {
  const x0 = -10,
    x1 = 10.3;
  const half = detail < 2 ? [TROUGH[0], TROUGH[2], TROUGH[5]] : TROUGH;
  const at = ([z, h]) => [z, y + h];
  for (const s of [-1, 1]) {
    const side = half.map(([z, h]) => at([s * z, h]));
    sweep(out, 'steel', x0, x1, side, [0, y], WHITE);
    face(out, 'steel', [[x0, y + 0.9, s * 3.95], [x1, y + 0.9, s * 3.95], [x1, y + 0.9, s * 3.1], [x0, y + 0.9, s * 3.1]], [0, 1, 0], RIB);
    if (detail) face(out, 'steel', [[x0, y + 0.9, s * 3.1], [x1, y + 0.9, s * 3.1], [x1, y, s * 3.1], [x0, y, s * 3.1]], [0, 0, -s], RIB);
    if (detail > 1) railing(out, [x0 + 0.5, x1 - 0.5], y + 0.9, s * 4, s, detail, 9);
  }
  face(out, 'steel', [[x0, y - 2.8, -2.5], [x1, y - 2.8, -2.5], [x1, y - 2.8, 2.5], [x0, y - 2.8, 2.5]], [0, -1, 0], detail > 1 ? DARK : RIB);
  if (detail > 1) {
    const n = detail === 3 ? 20 : 8;
    for (let i = 0; i <= n; i++) {
      const x = x0 + 0.6 + ((x1 - x0 - 1.2) * i) / n;
      box(out, 'steel', x - (detail === 3 ? 0.2 : 0.5), x + (detail === 3 ? 0.2 : 0.5), y - 3, y - 2.7, -2.5, 2.5, RIB);
    }
  }
  face(out, 'water', [[x0, y, -3.1], [x1, y, -3.1], [x1, y, 3.1], [x0, y, 3.1]], [0, 1, 0], WATER);
  for (const [x, e] of [[x0, -1], [x1, 1]]) {
    face(out, 'metal', [...half.map(([z, h]) => at([z, h])), ...half.map(([z, h]) => at([-z, h])).reverse()].map(([z, h]) => [x, h, z]), [e, 0, 0], DARK);
    if (detail < 2) continue;
    // The gate and its frame, and the wheels the gondola rolls on inside the ring.
    const [a, b] = [Math.min(x, x + e * 0.22), Math.max(x, x + e * 0.22)];
    box(out, 'metal', a, b, y - 2.05, y + 0.35, -3.05, 3.05, NAVY);
    for (const s of [-1, 1]) box(out, 'metal', a - 0.02, b + 0.02, y - 2.25, y + 1.05, s * 3.35 - 0.3, s * 3.35 + 0.3, RAIL);
    box(out, 'metal', a - 0.02, b + 0.02, y - 2.35, y - 2.05, -3.05, 3.05, RAIL);
    if (detail === 3) for (const s of [-1, 1]) for (const z of [1.35, 2.3]) drum(out, 'metal', a - 0.1, b, [s * z, y - 3.05 + (z > 2 ? 0.35 : 0)], 0.42, 10, GEAR);
  }
}

/** Curved blade posts leaning out over an edge at z, with rails between them. */
function railing(out, [x0, x1], y, z, s, detail, count) {
  for (let i = 0; i <= count; i++) {
    const x = x0 + ((x1 - x0) * i) / count;
    if (detail === 3) {
      beam(out, 'metal', [x, y - 1.1, z + s * 0.06], [x, y + 0.35, z + s * 0.24], 0.1, 0.24, RAIL);
      beam(out, 'metal', [x, y + 0.35, z + s * 0.24], [x, y + 1.65, z - s * 0.06], 0.08, 0.17, RAIL);
    } else box(out, 'metal', x - 0.07, x + 0.07, y - 0.8, y + 1.5, z - 0.1 + s * 0.12, z + 0.1 + s * 0.12, RAIL);
  }
  for (const h of detail === 3 ? [0.25, 0.55, 0.85, 1.15] : [0.35, 1.1]) box(out, 'metal', x0, x1, y + h, y + h + 0.06, z - 0.03, z + 0.03, RAIL);
}

/** The blue trip boat on the lower gondola. */
function boat(out, x0, x1, y, detail) {
  if (detail < 1) return;
  const w = 1.55;
  const deck = y + 0.75;
  for (const s of [-1, 1]) {
    face(out, 'steel', [[x0, y - 0.1, s * w], [x1 - 2.4, y - 0.1, s * w], [x1 - 2.4, deck, s * w], [x0, deck, s * w]], [0, 0, s], BLUE);
    face(out, 'steel', [[x1 - 2.4, y - 0.1, s * w], [x1, y - 0.1, s * 0.35], [x1, deck + 0.2, s * 0.35], [x1 - 2.4, deck, s * w]], [0.5, 0, s], BLUE);
  }
  face(out, 'steel', [[x0, y - 0.1, -w], [x0, y - 0.1, w], [x0, deck, w], [x0, deck, -w]], [-1, 0, 0], BLUE);
  face(out, 'steel', [[x1, y - 0.1, -0.35], [x1, y - 0.1, 0.35], [x1, deck + 0.2, 0.35], [x1, deck + 0.2, -0.35]], [1, 0, 0], BLUE);
  face(out, 'steel', [[x0, deck, -w], [x0, deck, w], [x1 - 2.4, deck, w], [x1 - 2.4, deck, -w]], [0, 1, 0], RIB);
  face(out, 'steel', [[x1 - 2.4, deck, -w], [x1 - 2.4, deck, w], [x1, deck + 0.2, 0.35], [x1, deck + 0.2, -0.35]], [0, 1, 0], RIB);
  box(out, 'steel', x0 + 1, x1 - 3, deck, deck + 0.45, -1.35, 1.35, BLUE, { bottom: false });
  box(out, 'water', x0 + 1.05, x1 - 3.05, deck + 0.45, deck + 1.35, -1.3, 1.3, NAVY, { bottom: false });
  box(out, 'steel', x0 + 0.9, x1 - 2.9, deck + 1.35, deck + 1.5, -1.45, 1.45, CANOPY);
  if (detail === 3)
    for (const s of [-1, 1])
      for (let i = 0; i <= 7; i++) {
        const x = x0 + 1.1 + ((x1 - x0 - 4.2) * i) / 7;
        box(out, 'steel', x - 0.06, x + 0.06, deck + 0.45, deck + 1.35, s * 1.33 - 0.05, s * 1.33 + 0.05, CANOPY);
      }
}

function wheel(out, detail) {
  for (const a of ARMS) arm(out, a, detail);
  const n = pick(detail, 6, 10, 16, 32);
  drum(out, 'steel', ARMS[0][1], ARMS[1][0], [0, AXLE], 1.9, n, WHITE, { ends: [false, false] });
  if (detail > 1) for (const [x, e] of [[ARMS[0][1], 1], [ARMS[1][0], -1]]) drum(out, 'steel', Math.min(x, x + e * 0.25), Math.max(x, x + e * 0.25), [0, AXLE], 2.3, n, FLANGE);
  gondola(out, TOP, detail);
  gondola(out, 0, detail);
  boat(out, -6.5, 7.5, 0, detail);
}

// -------------------------------------------------------------------------------- piers and rings

const RO = 6,
  RI = 4.7;

/** Half a pier's width at height y: flared at the foot, narrow, and flared again under the ring. */
const halfAt = (y, foot, W) => 3.35 + (W - 3.35) * Math.exp(-(y - foot) / 4.5) + 1.82 * Math.exp((y - TOP + 3) / 2.4);

/** A concrete pier across the aqueduct that opens into a ring round it. */
function pier(out, x0, x1, foot, W, detail, { edge = CONCRETE, south = CONCRETE, north = CONCRETE } = {}) {
  const low = foot - (foot > 1 ? (detail ? 2.5 : 0) : 0);
  const crescent = pick(detail, [4.7, 3], [6, 4.7, 4, 3], [6, 5.2, 4.7, 4.45, 3.8, 3], [6, 5.4, 4.95, 4.7, 4.62, 4.4, 4.05, 3.55, 3]).map((t) => TOP - t);
  const rows = pick(detail, 1, 3, 6, 11);
  const ys = Array.from({ length: rows + 1 }, (_, i) => {
    const k = i / rows;
    return foot - (detail ? 0 : foot > 1 ? 2.5 : 0) + (TOP - (detail ? 6 : 9) - foot) * k;
  });
  const heights = [low, ...(detail ? ys.slice(0, -1) : ys), ...crescent].filter((y, i, all) => !i || y - all[i - 1] > 1e-3);
  const w = (y) => (y <= foot ? W : y > TOP - 3.01 ? Math.sqrt(RO * RO - 9) : halfAt(y, foot, W));
  const inner = (y) => (TOP - y >= RI ? 0 : Math.sqrt(RI * RI - (TOP - y) * (TOP - y)));
  for (const s of [-1, 1]) {
    const line = heights.map((y) => [s * w(y), y]),
      core = heights.map((y) => [s * inner(y), y]);
    web(out, 'concrete', x0, -1, line, core, south);
    web(out, 'concrete', x1, 1, line, core, north);
    sweep(out, 'concrete', x0, x1, line, [0, 8], edge);
    const cup = core.filter(([, y]) => y >= TOP - RI - 1e-6);
    sweep(out, 'concrete', x0, x1, cup, [0, TOP], RING, -1);
    // The wedge between the last row, which is level, and the ring's first joint, which is not.
    const a0 = Math.asin(-3 / RO);
    const p = [s * RI * Math.cos(a0), TOP + RI * Math.sin(a0)];
    for (const [x, e, c] of [[x0, -1, south], [x1, 1, north]])
      face(out, 'concrete', [[x, TOP - 3, s * inner(TOP - 3)], [x, TOP - 3, s * w(TOP - 3)], [x, p[1], p[0]]], [e, 0, 0], c);
    sweep(out, 'concrete', x0, x1, [[s * inner(TOP - 3), TOP - 3], p], [0, TOP], RING, -1);
  }
  const n = pick(detail, 5, 10, 18, 36);
  const arc = (r) => Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.asin(-0.5) + ((Math.PI + 2 * Math.asin(0.5)) * i) / n;
    return [r * Math.cos(t), TOP + r * Math.sin(t)];
  });
  web(out, 'concrete', x0, -1, arc(RI), arc(RO), RING);
  web(out, 'concrete', x1, 1, arc(RI), arc(RO), RING);
  sweep(out, 'concrete', x0, x1, arc(RO), [0, TOP], RING);
  sweep(out, 'concrete', x0, x1, arc(RI), [0, TOP], RING, -1);
  if (detail < 2) return;
  // Joints of the shuttering.
  const h = (TOP - 7 - foot) / Math.max(2, Math.round((TOP - 7 - foot) / 3.4));
  for (const [x, e] of [[x0, -1], [x1, 1]]) {
    for (let y = foot + h; y < TOP - 6; y += h) {
      const v = w(y) - 0.04;
      face(out, 'concrete', [[x + e * 0.05, y - 0.05, -v], [x + e * 0.05, y - 0.05, v], [x + e * 0.05, y + 0.05, v], [x + e * 0.05, y + 0.05, -v]], [e, 0, 0], JOINT);
    }
    if (detail === 3) for (const z of [-1.15, 1.15]) face(out, 'concrete', [[x + e * 0.05, foot, z - 0.05], [x + e * 0.05, foot, z + 0.05], [x + e * 0.05, TOP - 6.2, z + 0.05], [x + e * 0.05, TOP - 6.2, z - 0.05]], [e, 0, 0], JOINT);
  }
}

/** The piers of the aqueduct from the wheel up the hill: middle, foot of the ground there, half width. */
const PIERS = [
  [-44.8, 0.6, 6],
  [-71.1, 6, 5.2],
  [-97.1, 9, 4.6],
];

function aqueduct(out, detail) {
  const x0 = -122,
    x1 = -10.1;
  for (const [x, foot, W] of PIERS) pier(out, x - 1.1, x + 1.1, foot, W, detail);
  // The ring at the hillside, over an abutment.
  if (detail) pier(out, -122.6, -120.6, 14, 5.4, Math.min(detail, 2));
  // Trough: edge beams, the web under them and the soffit.
  for (const s of [-1, 1]) {
    const line = detail ? [[s * 3.7, 24.65], [s * 3.7, 23.35], [s * 3.3, 23.2], [s * 3.3, 21.1], [s * 2.8, 20.7]] : [[s * 3.7, 24.65], [s * 3.3, 20.7]];
    sweep(out, 'concrete', x0, x1, line, [0, 22.5], CONCRETE);
    face(out, 'concrete', [[x0, 24.65, s * 3.7], [x1, 24.65, s * 3.7], [x1, 24.65, s * 2.85], [x0, 24.65, s * 2.85]], [0, 1, 0], RING);
    if (detail) face(out, 'concrete', [[x0, 24.65, s * 2.85], [x1, 24.65, s * 2.85], [x1, TOP, s * 2.85], [x0, TOP, s * 2.85]], [0, 0, -s], CONCRETE);
    if (detail > 1) railing(out, [x0 + 1, x1 - 0.6], 24.65, s * 3.75, s, detail, detail === 3 ? 40 : 26);
  }
  const under = detail ? 2.8 : 3.3;
  face(out, 'concrete', [[x0, 20.7, -under], [x1, 20.7, -under], [x1, 20.7, under], [x0, 20.7, under]], [0, -1, 0], WALL);
  face(out, 'water', [[x0, TOP, -2.85], [x1, TOP, -2.85], [x1, TOP, 2.85], [x0, TOP, 2.85]], [0, 1, 0], WATER);
  // The gate over the wheel, in its steel frame.
  face(out, 'concrete', [[x1, 24.65, -3.7], [x1, 24.65, 3.7], [x1, 23.35, 3.7], [x1, 20.7, under], [x1, 20.7, -under], [x1, 23.35, -3.7]], [1, 0, 0], CONCRETE);
  if (detail > 1) {
    box(out, 'metal', x1 - 0.1, x1 + 0.06, 21.7, 24.4, -2.95, 2.95, NAVY);
    for (const s of [-1, 1]) box(out, 'metal', x1 - 0.2, x1 + 0.08, 21.5, 24.9, s * 3.2 - 0.25, s * 3.2 + 0.25, RAIL);
    box(out, 'concrete', x1 - 2.2, x1 - 0.1, 24.65, 26.6, 2.9, 4.3, PANEL);
    box(out, 'metal', x1 - 1.8, x1 - 0.5, 25.5, 26.2, 4.3, 4.36, DARK);
  }
  // Abutment and the end of the hill.
  if (detail === 0) return box(out, 'concrete', -124.4, -121.6, 12, TOP - 0.1, -5.4, 5.4, CONCRETE);
  box(out, 'concrete', -124.4, -121.6, 12, TOP + 0.35, -5.4, -2.85, CONCRETE);
  box(out, 'concrete', -124.4, -121.6, 12, TOP + 0.35, 2.85, 5.4, CONCRETE);
  box(out, 'concrete', -124.4, -121.6, 12, TOP - 0.1, -2.85, 2.85, CONCRETE);
}

/** The tower between the aqueduct and the wheel, clad on its curved edges and its north face. */
function tower2(out, detail) {
  pier(out, -13.05, -10.1, 0.5, 7.1, detail, { edge: PANEL, north: PANEL });
  if (detail < 2) return;
  if (detail === 3)
    for (const s of [-1, 1])
      for (let y = 3; y < TOP - 4; y += 2.6) {
        const z = halfAt(y, 0.5, 7.1) + 0.05;
        const Z1 = halfAt(y + 0.1, 0.5, 7.1) + 0.05;
        face(out, 'concrete', [[-13, y, s * z], [-10.15, y, s * z], [-10.15, y + 0.1, s * Z1], [-13, y + 0.1, s * Z1]], [0, 0, s], JOINT);
      }
  // South face: a slot with the hoist, a door.
  box(out, 'metal', -13.15, -13, 8.4, 13.6, -0.75, 0.75, DARK, { bottom: true });
  box(out, 'metal', -13.6, -13.05, 12.7, 13, -0.7, 0.5, YELLOW);
  box(out, 'metal', -13.17, -13, 0.6, 2.9, -0.9, 0.9, RAIL);
}

/** The north pier: flared, open under a round arch for the boats, with the bearing on top. */
function portal(out, detail) {
  const x0 = 10.65,
    x1 = 14.25,
    top = 10.4;
  const w = (y) => 3.35 + 4.1 * Math.exp(-Math.max(0, y) / 3.4);
  const n = pick(detail, 2, 3, 6, 12);
  const arch0 = [[-3.9, 0.55], ...roundArch(3.9, n * 2).map(([z, h]) => [z, 1.2 + h * 1.02]), [3.9, 0.55]];
  const m = arch0.length;
  // Up one flank, over the top and down the other, one place for each point of the arch.
  const round = arch0.map((_, i) => {
    const k = i / (m - 1);
    if (k <= 0.4) return [-w(0.55 + ((top - 0.55) * k) / 0.4), 0.55 + ((top - 0.55) * k) / 0.4];
    if (k >= 0.6) return [w(0.55 + ((top - 0.55) * (1 - k)) / 0.4), 0.55 + ((top - 0.55) * (1 - k)) / 0.4];
    return [((k - 0.5) / 0.1) * w(top), top];
  });
  const fit = round.map((p, i) => (i && i < m - 1 && Math.abs(p[1] - top) > 1e-6 && ((round[i + 1][1] === top && i < m / 2) || (round[i - 1][1] === top && i > m / 2)) ? [Math.sign(p[0]) * w(top), top] : p));
  web(out, 'concrete', x0, -1, fit, arch0, WALL);
  web(out, 'concrete', x1, 1, fit, arch0, CONCRETE);
  sweep(out, 'concrete', x0, x1, fit, [0, 3], CONCRETE);
  sweep(out, 'concrete', x0, x1, arch0, [0, 1.2], WALL, -1);
  // Quays either side of the boats' way, down to the bed.
  if (detail === 0) box(out, 'concrete', x0, x1, -0.6, 0.55, -11.7, 11.7, WALL, { bottom: false });
  else for (const s of [-1, 1]) box(out, 'concrete', x0, x1, -6.6, 0.55, Math.min(s * 3.9, s * 11.7), Math.max(s * 3.9, s * 11.7), WALL);
  face(out, 'water', [[x0, 0, -3.9], [x1, 0, -3.9], [x1, 0, 3.9], [x0, 0, 3.9]], [0, 1, 0], WATER);
  // Bearing: saddle, drum and its cover.
  const r = pick(detail, 6, 10, 18, 32);
  if (detail) box(out, 'concrete', 10.5, 14.4, top, top + 0.35, -3.7, 3.7, WALL);
  if (detail) box(out, 'concrete', 11, 13.9, top + 0.35, AXLE - 0.6, -2.1, 2.1, CONCRETE);
  drum(out, 'steel', ARMS[1][1], 14.15, [0, AXLE], 2.15, r, FLANGE, { ends: [false, true] });
  if (detail > 1) {
    disc(out, 'metal', 14.2, 1, [0, AXLE], 1.85, 2.02, r, DARK);
    box(out, 'metal', 14.15, 14.35, AXLE - 0.9, AXLE + 0.9, -0.35, 0.35, RAIL);
    // The round sign over the arch.
    drum(out, 'steel', x1, x1 + 0.12, [0, 7.75], 2.05, r, SIGN, { ends: [false, true] });
    disc(out, 'metal', x1 + 0.18, 1, [0, 7.75], 1.78, 1.86, r, NAVY);
    if (detail === 3) for (const [y, a] of [[8.6, 0.7], [7.75, 1.3], [6.9, 0.7]]) box(out, 'metal', x1 + 0.1, x1 + 0.18, y - 0.14, y + 0.14, -a, a, NAVY);
    for (const s of [-1, 1]) {
      for (const x of [10.7, 12.4, 14.3]) box(out, 'metal', x - 0.04, x + 0.04, top + 0.35, top + 1.5, s * 3.6 - 0.04, s * 3.6 + 0.04, RAIL);
      for (const y of [0.9, 1.45]) box(out, 'metal', 10.7, 14.3, top + y, top + y + 0.06, s * 3.6 - 0.03, s * 3.6 + 0.03, RAIL);
      box(out, 'metal', 14.27, 14.33, top + 1.45, top + 1.51, Math.min(s * 2.3, s * 3.6), Math.max(s * 2.3, s * 3.6), RAIL);
    }
    box(out, 'concrete', 12.6, 14, 0.55, 3, 8.3, 10, PANEL, { bottom: false });
    box(out, 'metal', 14, 14.06, 0.6, 2.5, 8.7, 9.5, DARK);
  }
}

// ---------------------------------------------------------------- the dry dock and the upper basin

function dock(out, detail) {
  const [x0, x1, z0, z1] = [-10.1, 10.65, -10, 9.7];
  const low = -6.3,
    top = 0.55;
  face(out, 'concrete', [[x0, low, z0], [x1, low, z0], [x1, low, z1], [x0, low, z1]], [0, 1, 0], WALL);
  for (const [z, s] of [[z0, -1], [z1, 1]]) box(out, 'concrete', -13.05, x1, low - 0.3, top, Math.min(z, z + s * 0.9), Math.max(z, z + s * 0.9), CONCRETE);
  // Under the tower, and the gate to the basin under the arch.
  box(out, 'concrete', -13.05, x0, low - 0.3, top, -11.8, 11.8, CONCRETE);
  box(out, 'metal', x1 - 0.3, x1, low, 0.25, -3.9, 3.9, DARK);
  if (detail < 2) return;
  for (const [z, s] of [[z0 - 0.8, -1], [z1 + 0.8, 1]]) {
    const n = detail === 3 ? 7 : 4;
    for (let i = 0; i <= n; i++) {
      const x = x0 + 2.6 + ((x1 - x0 - 5.4) * i) / n;
      box(out, 'metal', x - 0.04, x + 0.04, top, top + 1.1, z - 0.04, z + 0.04, RAIL, { bottom: false });
    }
    for (const y of [0.55, 1.05]) box(out, 'metal', x0 + 2.6, x1 - 2.8, top + y, top + y + 0.06, z - 0.03, z + 0.03, RAIL);
    void s;
  }
}

/** The canal basin on the hill, as mapped, from the aqueduct round and back. */
const BASIN = [
  [-121.7, -2.85], [-135.4, -8.8], [-194.6, -9.1], [-201.7, -12.3], [-206.3, -15], [-216.3, -18.2], [-222.7, -18.1], [-228.3, -14.2], [-238.4, -6.3], [-260.6, -7.9],
  [-266.4, -4.9], [-261.3, 3.3], [-233.3, 6.3], [-225.9, 14.1], [-217.2, 16.8], [-205.3, 12.3], [-196.2, 6.8], [-121.7, 2.85],
];

function basin(out, detail) {
  // Its water, cut into convex pieces at the bends.
  const p = BASIN;
  for (const piece of [[0, 1, 2, 16, 17], [2, 3, 4, 14, 15, 16], [4, 5, 6, 7, 8, 12, 13, 14], [8, 9, 10, 11, 12]])
    face(out, 'water', piece.map((i) => [p[i][0], TOP, p[i][1]]), [0, 1, 0], WATER);
  if (detail === 0) return;
  // Bank: a stone edge a little above the water, its outer face down into the ground.
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i], p[i + 1]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    // The basin lies on the right of its outline as listed; the bank stands on the left.
    const n = [-t[1], t[0]];
    const mid = [-190, 0];
    const s = (a[0] - mid[0]) * n[0] + (a[1] - mid[1]) * n[1] < 0 ? -1 : 1;
    const o = [n[0] * s, n[1] * s];
    const q = (c, k, y, e = 0) => [c[0] + o[0] * k + t[0] * e, y, c[1] + o[1] * k + t[1] * e];
    const E = 0.35;
    face(out, 'concrete', [q(a, 0, TOP + 0.35, -E), q(b, 0, TOP + 0.35, E), q(b, 1, TOP + 0.35, E), q(a, 1, TOP + 0.35, -E)], [0, 1, 0], RING);
    face(out, 'concrete', [q(a, 0, TOP, -E), q(b, 0, TOP, E), q(b, 0, TOP + 0.35, E), q(a, 0, TOP + 0.35, -E)], [-o[0], 0, -o[1]], WALL);
    face(out, 'concrete', [q(a, 1, TOP - 1.5, -E), q(b, 1, TOP - 1.5, E), q(b, 1, TOP + 0.35, E), q(a, 1, TOP + 0.35, -E)], [o[0], 0, o[1]], WALL);
  }
}

/** The lower basin's water under the aqueduct, where the map lays the canal above over it. */
function shade(out) {
  face(out, 'water', [[-38, 0.05, -4.6], [-13.05, 0.05, -4.6], [-13.05, 0.05, 4.6], [-35.4, 0.05, 4.6], [-37, 0.05, 0.7]], [0, 1, 0], WATER);
}

function build(out, detail) {
  wheel(out, detail);
  tower2(out, detail);
  aqueduct(out, detail);
  portal(out, detail);
  dock(out, detail);
  basin(out, detail);
  shade(out);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const over = ['steel', 'concrete', 'metal', 'water'];
const options = { grade: -6.6 };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000, ...options }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000, ...options }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000, ...options }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000, ...options }), { over });
