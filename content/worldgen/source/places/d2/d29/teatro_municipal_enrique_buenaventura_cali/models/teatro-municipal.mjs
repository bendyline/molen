/**
 * Teatro Municipal in Cali: a yellow theatre front of 1927 with white trim on Carrera 5. Four giant
 * fluted columns stand before three arched windows, two bays with arched doors follow on each side,
 * and the corners turn round to the side streets. A gray stone annex of the 1980s closes the right
 * side and the rear.
 *
 * The recipe is written from the floor of the forecourt: x to the right seen from the street with 0
 * between the middle columns, y up from that floor, z toward the street with 0 on the wing wall.
 * `seated` sets it into the bundle frame.
 */
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.87 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.82 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  pane: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.1, roughness: 0.42 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.4, roughness: 0.6 },
};

const yellow = rgb('ecd596');
const cream = rgb('e6dab6');
const white = rgb('f4f1ea');
const shutter = rgb('eeeeec');
const slab = rgb('b9bab6');
const wallStone = rgb('b6b7b4');
const brick = rgb('ad6a55');
const slate = rgb('7f7c76');
const flat = rgb('9d9b95');
const eaves = rgb('4a443f');
const door = rgb('26262a');
const iron = rgb('232528');
const globe = rgb('fbf8ec');
const field = rgb('e2c988');

/** Bundle position of the front axis, the wing wall and the forecourt floor, meters. */
const seat = { x: -0.935, y: 1.15, z: 37.1 };
export const footing = -11.4;
const DEEP = footing - seat.y;

// Sizes solved from six open photographs, see geometry-review.md.
const COLUMNS = [-4.8, -1.66, 1.66, 4.8];
const BAYS = [-3.23, 0, 3.23];
const MID = { half: 5.9, z: 0.53 };
const PLINTH = 2.2;
const CAPITAL = 9.48;
const CORNICE = 11.29;
const PARAPET = 12.65;
const ATTIC = 13.66;
const SIDE = { a: [-17.6, -4.4], b: [-15.2, -67.4] };
const CURVE = { x: 13, rx: 4.6, rz: 4.4 };
/** The right corner runs into the annex after this angle. */
const RIGHT_END = 0.36;
/** Window bays of the side toward Calle 7, meters behind the front. */
const SIDE_BAYS = [7.7, 11.2, 19.2, 22.3, 25.5, 28.8, 34.5, 37.5, 40.6, 43.4, 46.1, 48.8];
const SIDE_ARCH = 15.6;
const SIDE_REAR = 54.6;
const ANNEX_TOP = 11.6;
const ANNEX = [
  [14.158, -2.19],
  [26.115, -3.366],
  [21.934, -71.369],
  [-15.1, -67.6],
  [-15.75, -SIDE_REAR],
  [12.4, -SIDE_REAR],
  [12.4, -2.4],
];

function seated(out) {
  const p = ([x, y, z]) => [x + seat.x, y + seat.y, z + seat.z];
  const q = ([x, z]) => [x + seat.x, z + seat.z];
  return {
    addTriangle: (s, r, points, ...rest) => out.addTriangle(s, r, points.map(p), ...rest),
    addQuad: (s, r, points, ...rest) => out.addQuad(s, r, points.map(p), ...rest),
    addConvexPolygon: (s, r, points, ...rest) => out.addConvexPolygon(s, r, points.map(p), ...rest),
    addCap: (s, r, ring, holes, y, ...rest) =>
      out.addCap(s, r, ring.map(q), holes.map((h) => h.map(q)), (v) => y(v) + seat.y, ...rest),
  };
}

const front = facade([0, 0], [1, 0]);
const middle = facade([0, MID.z], [1, 0]);
const side = facade(SIDE.a, [SIDE.b[0] - SIDE.a[0], SIDE.b[1] - SIDE.a[1]].map((v) => -v));
const SIDE_LENGTH = Math.hypot(SIDE.b[0] - SIDE.a[0], SIDE.b[1] - SIDE.a[1]);
/** The old house ends here on Calle 7; the annex follows. */
const SIDE_END = [SIDE.a[0] + ((SIDE.b[0] - SIDE.a[0]) * (SIDE_REAR + 0.1 + SIDE.a[1])) / 63, -SIDE_REAR - 0.1];
/** Distance along the side facade of a point `z` meters behind the front. */
const along = (z) => (SIDE.a[1] + z) / (SIDE.a[1] - SIDE.b[1]) * SIDE_LENGTH;

/** Point on a round corner: 0 at the front wall, 1 at the side street. */
function corner(hand, t) {
  const a = (Math.PI / 2) * t;
  return [hand * (CURVE.x + CURVE.rx * Math.sin(a)), CURVE.rz * (Math.cos(a) - 1)];
}

/** Facade plane that touches the round corner at t; u runs to the right for the viewer. */
function touching(hand, t) {
  const a = (Math.PI / 2) * t;
  const n = [hand * Math.sin(a) * CURVE.rz, Math.cos(a) * CURVE.rx];
  return facade(corner(hand, t), [n[1], -n[0]]);
}

function arc(hand, t0, t1, n) {
  const points = Array.from({ length: n + 1 }, (_, i) => corner(hand, t0 + ((t1 - t0) * i) / n));
  return hand < 0 ? points.reverse() : points;
}

/**
 * Draws a molding: `shape` lists [distance out, height] from the bottom to the top, `path` runs
 * with the outside to its right, and corners are mitred.
 */
function sweep(out, slot, path, shape, color) {
  const normals = [];
  for (let i = 0; i + 1 < path.length; i++) {
    const dx = path[i + 1][0] - path[i][0];
    const dz = path[i + 1][1] - path[i][1];
    const d = Math.hypot(dx, dz);
    normals.push([-dz / d, dx / d]);
  }
  const miters = path.map((_, i) => {
    const a = normals[Math.max(0, i - 1)];
    const b = normals[Math.min(normals.length - 1, i)];
    const k = 1 + a[0] * b[0] + a[1] * b[1];
    return [(a[0] + b[0]) / k, (a[1] + b[1]) / k];
  });
  const at = (i, [d, y]) => [path[i][0] + miters[i][0] * d, y, path[i][1] + miters[i][1] * d];
  for (let i = 0; i + 1 < path.length; i++)
    for (let j = 0; j + 1 < shape.length; j++)
      quad4(out, slot, at(i, shape[j]), at(i + 1, shape[j]), at(i + 1, shape[j + 1]), at(i, shape[j + 1]), color);
}

/** Molding of one height that stands `d` meters before the wall. */
const band = (out, slot, path, y0, y1, d, color) =>
  sweep(out, slot, path, [[0, y0], [d, y0], [d, y1], [0, y1]], color);

const wingLeft = [[-CURVE.x, 0], [-MID.half, 0]];
const wingRight = [[MID.half, 0], [CURVE.x, 0]];
const centre = [[-MID.half, 0], [-MID.half, MID.z], [MID.half, MID.z], [MID.half, 0]];

function outline(tier) {
  const n = [2, 4, 8, 12][tier];
  const left = arc(-1, 0, 1, n);
  const right = arc(1, 0, 1 - RIGHT_END, Math.max(2, Math.round(n * 0.7)));
  return { n, left, right, all: [SIDE_END, ...left, ...centre, ...right] };
}

/** Arched field with a white ring; `inner` 0 draws a full ring of the outer radius only. */
function archRing(out, F, u, spring, inner, outer, d0, d1, steps, color = white) {
  const p = (r, a, d) => F.P(u - r * Math.cos(a), spring + r * Math.sin(a), d);
  for (let i = 0; i < steps; i++) {
    const a = (Math.PI * i) / steps;
    const b = (Math.PI * (i + 1)) / steps;
    quad4(out, 'trim', p(inner, a, d1), p(inner, b, d1), p(outer, b, d1), p(outer, a, d1), color);
    quad4(out, 'trim', p(outer, a, d1), p(outer, b, d1), p(outer, b, d0), p(outer, a, d0), color);
    quad4(out, 'trim', p(inner, b, d1), p(inner, a, d1), p(inner, a, d0), p(inner, b, d0), color);
  }
}

function archField(out, slot, F, u, y0, half, spring, d, steps, color) {
  const ring = [F.P(u - half, y0, d), F.P(u + half, y0, d)];
  for (let i = 0; i <= steps; i++) {
    const a = (Math.PI * i) / steps;
    ring.push(F.P(u + half * Math.cos(a), spring + half * Math.sin(a), d));
  }
  fan(out, slot, ring, color);
}

/** Flat strip `d` meters before a wall. */
const strip = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Bars of a door grille. */
function grille(out, F, u, half, y0, y1, d, tier) {
  if (tier < 3) return;
  for (const k of [-0.5, 0, 0.5])
    strip(out, 'metal', F, u + k * half - 0.03, u + k * half + 0.03, y0, y1, d + 0.06, rgb('4b4a4a'));
  for (let y = y0 + 0.5; y < y1; y += 0.52)
    strip(out, 'metal', F, u - half, u + half, y - 0.025, y + 0.025, d + 0.03, rgb('4b4a4a'));
}

/** Two white shutter leaves in a flat frame. */
function shutters(out, F, u, half, y0, y1, d, tier) {
  strip(out, 'pane', F, u - half, u + half, y0, y1, d, shutter);
  if (tier < 2) return;
  strip(out, 'trim', F, u - 0.025, u + 0.025, y0, y1, d + 0.06, slab);
  if (tier === 3) strip(out, 'trim', F, u - half, u + half, (y0 + y1) / 2 - 0.03, (y0 + y1) / 2 + 0.03, d + 0.03, slab);
}

function balusters(out, F, u0, u1, y0, y1, d, tier, pitch) {
  fbox(out, 'trim', F, u0, u1, y0, y0 + 0.1, d - 0.12, d + 0.12, white, { bottom: true });
  fbox(out, 'trim', F, u0, u1, y1 - 0.14, y1, d - 0.13, d + 0.13, white, { bottom: true });
  if (tier < 2) return;
  const n = Math.max(2, Math.round((u1 - u0) / (tier === 3 ? pitch : pitch * 2)));
  for (let i = 0; i < n; i++) {
    const [x, , z] = F.P(u0 + ((i + 0.5) * (u1 - u0)) / n, 0, d);
    lathe(out, 'trim', [x, z], [[y0 + 0.1, 0.05, 0.05], [y0 + 0.28, 0.085, 0.085], [y1 - 0.14, 0.045, 0.045]], 4, white, { capTop: false });
  }
}

/** Black street or parapet lamp: a post with three white globes, or two lanterns. */
function lamp(out, [x, y, z], height, tier, lanterns = false) {
  if (!tier) return;
  const h = tier === 1 ? 0.07 : 0.05;
  const stem = height - (lanterns ? 0 : 0.36);
  abox(out, 'metal', [x - h, y, z - h], [x + h, y + stem, z + h], iron, { bottom: false });
  if (tier === 1) return abox(out, 'pane', [x - 0.42, y + height - 0.36, z - 0.1], [x + 0.42, y + height - 0.1, z + 0.1], lanterns ? iron : globe);
  abox(out, 'metal', [x - 0.17, y, z - 0.17], [x + 0.17, y + 0.32, z + 0.17], iron, { bottom: false });
  const arm = lanterns ? 0.62 : 0.42;
  const top = y + height;
  const bar = top - (lanterns ? 0.55 : 0.78);
  beam(out, 'metal', [x - arm, bar, z], [x + arm, bar, z], 0.07, 0.07, iron);
  for (const s of lanterns ? [-1, 1] : [-1, 0, 1]) {
    const foot = lanterns || s ? bar + 0.03 : top - 0.38;
    const r = lanterns ? 0.17 : 0.19;
    const layers = lanterns
      ? [[foot, 0.09, 0.09], [foot + 0.5, r + 0.05, r + 0.05], [foot + 0.75, 0, 0]]
      : [[foot, 0.05, 0.05], [foot + r * 0.7, r, r], [foot + r * 1.5, r, r], [foot + r * 2.1, 0, 0]];
    lathe(out, lanterns ? 'metal' : 'pane', [x + s * arm, z], layers, 5, lanterns ? rgb('3c3f41') : globe, { capTop: false });
  }
}

/** Black lantern on a wall bracket. */
function wallLantern(out, F, u, y, d, tier) {
  if (tier < 2) return;
  beam(out, 'metal', F.P(u, y + 0.35, d), F.P(u, y + 0.75, d + 0.6), 0.09, 0.09, iron);
  const [x, , z] = F.P(u, 0, d + 0.6);
  lathe(out, 'metal', [x, z], [[y - 0.2, 0.07, 0.07], [y + 0.35, 0.2, 0.2], [y + 0.62, 0, 0]], 5, rgb('3c3f41'), { capTop: false });
}

function massing(out, tier) {
  const { all } = outline(tier);
  // Old house: plinth down to the falling side street, then the yellow walls.
  const body = [...all, [12.6, -30], [12.6, -SIDE_REAR - 0.1]];
  extrude(out, 'stucco', body, DEEP, CORNICE - 0.02, yellow, { topSlot: 'roof', topColor: flat });
  extrude(out, 'stone', ANNEX, DEEP, ANNEX_TOP, slab, { topSlot: 'roof', topColor: flat });

  // White storey set back behind the parapet; the hipped roof of the house stands on its walls.
  const [w, z0, z1] = [11.6, -5, -6.6];
  abox(out, 'trim', [-w, CORNICE - 0.1, z1], [w, 14.35, z0], white, { bottom: false });
  const set = facade([0, z0], [1, 0]);
  if (tier < 2) abox(out, 'trim', [-w, 14.35, z0 - 0.3], [w, 15.3, z0], white, { bottom: false });
  else {
    fbox(out, 'trim', set, -4.7, 4.7, 14.35, 15.3, -0.35, 0, white);
    for (const s of [-1, 1]) {
      balusters(out, set, Math.min(s * 4.7, s * w), Math.max(s * 4.7, s * w), 14.35, 15.3, -0.17, tier, 0.42);
      fbox(out, 'trim', set, s * w - 0.3, s * w + 0.3, 14.35, 15.5, -0.5, 0.05, white);
    }
  }
  hip(out, -15.4, 11.6, -6.6, -35, CORNICE - 0.1, 14.9, 21, 11.2, tier, yellow);
  if (tier >= 2)
    for (const z of [26, 29.4, 32.8]) {
      const F = facade([-15.4, 0], [0, 1]);
      fbox(out, 'pane', F, -z - 0.35, -z + 0.35, 12.9, 14.1, 0, 0.05, field);
    }
}

/** Walls with a hipped roof whose ridge runs from front to rear. */
function hip(out, x0, x1, z0, z1, y0, y1, ridge, run, tier, color) {
  abox(out, 'stucco', [x0, y0, z1], [x1, y1, z0], color, { bottom: false });
  const o = 0.45;
  const [a, b, c, d] = [
    [x0 - o, y1, z0 + o],
    [x1 + o, y1, z0 + o],
    [x1 + o, y1, z1 - o],
    [x0 - o, y1, z1 - o],
  ];
  fan(out, 'roof', [d, c, b, a], eaves);
  const lift = tier ? 0.22 : 0;
  const up = ([x, y, z]) => [x, y + lift, z];
  if (tier) for (const [p, q] of [[a, b], [b, c], [c, d], [d, a]]) quad4(out, 'roof', p, q, up(q), up(p), eaves);
  const m = (x0 + x1) / 2;
  const e = [m, ridge, z0 - run];
  const f = [m, ridge, z1 + run];
  tri(out, 'roof', up(a), up(b), e, slate);
  tri(out, 'roof', up(c), up(d), f, slate);
  if (e[2] - f[2] < 0.05) {
    tri(out, 'roof', up(b), up(c), e, slate);
    tri(out, 'roof', up(d), up(a), e, slate);
    return;
  }
  quad4(out, 'roof', up(b), up(c), f, e, slate);
  quad4(out, 'roof', up(d), up(a), e, f, slate);
}

const pillar = (x, half) => [
  [x - half, MID.z],
  [x - half, 1.18],
  [x + half, 1.18],
  [x + half, MID.z],
];

/** Architrave, frieze and cornice round the old house, broken forward over the columns. */
function entablature(out, tier) {
  const { all, left } = outline(tier);
  const cornice = [
    [[0, 10.35], [0.6, 10.75], [0.6, CORNICE], [0, CORNICE]],
    [[0, 10.3], [0.18, 10.3], [0.62, 10.85], [0.62, CORNICE], [0, CORNICE]],
    [[0, 10.3], [0.14, 10.3], [0.14, 10.52], [0.42, 10.78], [0.42, 10.95], [0.65, 11.06], [0.65, CORNICE], [0, CORNICE]],
  ][Math.min(tier, 2)];
  sweep(out, 'trim', all, cornice, white);
  if (!tier) return;
  band(out, 'trim', all, 9.42, 9.72, 0.12, white);
  for (const x of COLUMNS) {
    const p = pillar(x, 0.52);
    sweep(out, 'stucco', p, [[0, CAPITAL], [0, 10.3]], yellow);
    sweep(out, 'trim', p, [[0, CAPITAL], [0.07, CAPITAL], [0.07, 9.72], [0, 9.72]], white);
    sweep(out, 'trim', p, cornice, white);
    if (tier >= 2) {
      const c = (d, y) => pillar(x, 0.52 + d).map(([a, z], i) => [a, y, i === 1 || i === 2 ? z + d : z]);
      fan(out, 'trim', c(0, CAPITAL).toReversed(), white);
    }
  }
  // Belts at the floor of the upper storey and at its sills.
  for (const path of [[SIDE_END, ...left, ...wingLeft.slice(1)], [...wingRight.slice(0, 1), ...outline(tier).right]]) {
    band(out, 'trim', path, 4.38, 4.72, 0.2, white);
  }
  for (const path of [wingLeft, wingRight]) band(out, 'trim', path, 5.42, 5.6, 0.14, white);
  fbox(out, 'trim', middle, -MID.half, MID.half, 4.38, 4.72, 0, 0.2, white, { bottom: true });
  fbox(out, 'trim', middle, -MID.half, MID.half, 5.46, 5.62, 0, 0.14, white, { bottom: true });
}

function parapet(out, tier) {
  const { left, right } = outline(tier);
  const rows = tier < 2
    ? [['stucco', CORNICE, PARAPET, -0.12, yellow]]
    : [['stucco', CORNICE, 11.95, -0.1, yellow], ['trim', 11.95, 12.45, -0.2, white], ['trim', 12.45, PARAPET, -0.12, white]];
  const wings = [
    [...left, [-MID.half, 0]],
    [[MID.half, 0], ...right],
  ];
  for (const path of wings)
    for (const [slot, y0, y1, d, color] of rows)
      sweep(out, slot, path, [[d, y0], [d, y1], [d - 0.32, y1], [d - 0.32, CORNICE - 0.02]], color);
  // Raised piece over the round corner, with scrolls at its ends.
  for (const hand of [-1, 1]) {
    const path = arc(hand, 0.2, hand < 0 ? 0.82 : 0.62, [1, 2, 6, 8][tier]);
    sweep(out, tier < 2 ? 'trim' : 'stucco', path, [[0.02, CORNICE], [0.02, 13.35], [-0.45, 13.35], [-0.45, CORNICE]], tier < 2 ? white : yellow);
    sweep(out, 'trim', path, [[0.02, 13.3], [0.16, 13.36], [0.16, 13.62], [-0.5, 13.62], [-0.5, 13.3]], white);
    if (tier < 2) continue;
    band(out, 'trim', path, 11.95, 12.45, 0.12, white);
    for (const t of hand < 0 ? [0.2, 0.82] : [0.2]) {
      const F = touching(hand, t);
      fbox(out, 'trim', F, -0.28, 0.28, CORNICE, 13.2, -0.5, 0.2, white);
    }
  }
  if (!tier) return;
  const posts = [[-12.6, 0], [-9, 0], [12.6, 0], [9, 0]];
  for (const [x] of posts) {
    fbox(out, 'trim', front, x - 0.3, x + 0.3, CORNICE, 12.95, -0.55, 0.03, white);
    lamp(out, [x, 12.95, -0.26], 1.75, tier);
  }
  const top = corner(-1, 0.5);
  lamp(out, [top[0] + 0.2, 13.62, top[1] - 0.2], 1.6, tier);
  const end = touching(-1, 1);
  fbox(out, 'trim', end, -0.35, 0.35, CORNICE, 12.95, -0.6, 0.05, white);
  lamp(out, end.P(0, 12.95, -0.28), 1.75, tier);
  // Low yellow parapet with white posts along Calle 7.
  const rear = -along(36);
  fbox(out, 'stucco', side, rear, -0.4, CORNICE - 0.02, 12.2, -0.4, -0.12, yellow);
  for (const z of [11.5, 17.5, 23.5, 29.5, 35.6]) {
    const u = -along(z);
    fbox(out, 'trim', side, u - 0.32, u + 0.32, CORNICE - 0.02, 12.85, -0.55, 0.02, white);
    if (z === 17.5 || z === 29.5) lamp(out, side.P(u, 12.85, -0.26), 1.75, tier);
  }
  if (tier < 2) return;
  for (const s of [-1, 1])
    for (const x of [7.2, 10.8])
      for (const e of [-0.2, 0.2]) fbox(out, 'trim', front, s * x + e - 0.13, s * x + e + 0.13, 11.9, 12.85, -0.4, -0.04, white);
}

function attic(out, tier) {
  const z0 = MID.z - 0.12;
  const [h, d] = [MID.half - 0.1, 1.3];
  const F = facade([0, z0], [1, 0]);
  fbox(out, 'stucco', F, -h, h, CORNICE - 0.05, ATTIC - 0.22, -d, 0, yellow);
  fbox(out, 'trim', F, -h - 0.1, h + 0.1, ATTIC - 0.24, ATTIC, -d - 0.1, 0.12, white, { bottom: true });
  fbox(out, 'trim', F, -1.25, 1.25, ATTIC, ATTIC + 0.34, -0.7, 0.05, white);
  if (!tier) return;
  // Four statues over the columns.
  for (const x of COLUMNS) {
    fbox(out, 'stucco', F, x - 0.42, x + 0.42, CORNICE, 11.62, 0, 0.75, yellow);
    const [X, , Z] = F.P(x, 0, 0.36);
    const n = tier === 3 ? 7 : 5;
    lathe(out, 'trim', [X, Z], [[11.62, 0.26, 0.24], [12.3, 0.2, 0.18], [12.85, 0.27, 0.19], [13.12, 0.1, 0.1]], tier === 1 ? 4 : n, white);
    if (tier >= 2) {
      lathe(out, 'trim', [X, Z], [[13.08, 0.07, 0.07], [13.2, 0.13, 0.13], [13.36, 0.12, 0.12], [13.45, 0, 0]], n, white, { capTop: false });
      beam(out, 'trim', [X - 0.24, 12.85, Z], [X - 0.36, 12.35, Z + 0.12], 0.11, 0.11, white);
      beam(out, 'trim', [X + 0.24, 12.85, Z], [X + 0.3, 12.6, Z + 0.24], 0.11, 0.11, white);
    }
  }
  // Coat of arms in the middle and framed panels beside it.
  crest(out, F, tier);
  if (tier >= 2)
    for (const s of [-1, 1]) {
      const [a, b] = [Math.min(s * 2.4, s * 4.25), Math.max(s * 2.4, s * 4.25)];
      for (const y of [12.05, 13.05]) fbox(out, 'trim', F, a, b, y - 0.05, y + 0.05, 0, 0.06, white, { bottom: true });
      for (const x of [a, b]) fbox(out, 'trim', F, x - 0.05, x + 0.05, 12.05, 13.05, 0, 0.06, white);
    }
  for (const x of [-5.45, 5.45]) lamp(out, [x, ATTIC, z0 - 0.5], 1.8, tier);
  // Flags of Cali, Colombia and Valle del Cauca.
  const flags = [
    [-1.55, ['f7f7f5', '7db7dd']],
    [0, ['f3cf32', '2c4f9b', 'b72f35']],
    [1.55, ['b72f35', 'f7f7f5', '3f8b4e']],
  ];
  for (const [x, colors] of flags) {
    const [X, Z] = [x, z0 - 0.62];
    beam(out, 'metal', [X, ATTIC - 0.1, Z], [X, 19.1, Z], 0.07, 0.07, rgb('d9dadb'));
    colors.forEach((c, i) => {
      const w = 0.66 / colors.length;
      const p = [[X + 0.04 + w * i, 18.95 - 0.25 * i * w, Z], [X + 0.04 + w * i, 16.9 - 0.25 * i * w, Z + 0.05], [X + 0.04 + w * (i + 1), 16.8 - 0.25 * i * w, Z + 0.1], [X + 0.04 + w * (i + 1), 18.8 - 0.25 * i * w, Z + 0.1]];
      quad4(out, 'pane', ...p, rgb(c));
      quad4(out, 'pane', ...p.toReversed(), rgb(c));
    });
  }
}

function crest(out, F, tier) {
  const n = [6, 8, 10, 14][tier];
  const oval = (rx, ry, y, d) =>
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * (i + 0.5)) / n;
      return F.P(rx * Math.cos(a), y + ry * Math.sin(a), d);
    });
  const disc = (rx, ry, y, d0, d1, color) => {
    const [back, face] = [oval(rx, ry, y, d0), oval(rx, ry, y, d1)];
    fan(out, 'trim', face, color);
    for (let i = 0; i < n; i++) quad4(out, 'trim', back[i], back[(i + 1) % n], face[(i + 1) % n], face[i], color);
  };
  disc(0.78, 0.92, 12.5, 0, 0.32, white);
  if (tier < 2) return;
  disc(0.5, 0.62, 12.45, 0.32, 0.42, field);
  disc(0.3, 0.4, 12.45, 0.42, 0.5, white);
  for (const s of [-1, 1]) {
    disc2(out, F, s * 0.95, 12.85, 0.3, 0.26, n);
    disc2(out, F, s * 1.0, 12.25, 0.36, 0.3, n);
    disc2(out, F, s * 0.72, 11.8, 0.28, 0.24, n);
    fbox(out, 'trim', F, s * 1.05 - 0.22, s * 1.05 + 0.22, 13.3, 13.46, 0, 0.22, white, { bottom: true });
  }
}

/** Small round boss on a wall. */
function disc2(out, F, u, y, r, d, n) {
  const ring = Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return [u + r * Math.cos(a), y + r * Math.sin(a)];
  });
  for (let i = 0; i < n; i++) {
    const [p, q] = [ring[i], ring[(i + 1) % n]];
    tri(out, 'trim', F.P(p[0], p[1], 0), F.P(q[0], q[1], 0), F.P(u, y, d), white);
  }
}

function capital(out, x, z, y, r, tier) {
  if (tier < 2) return abox(out, 'trim', [x - r - 0.16, y, z - r - 0.16], [x + r + 0.16, CAPITAL, z + r + 0.16], white);
  lathe(out, 'trim', [x, z], [[y, r * 0.95, r * 0.95], [y + 0.45, r * 1.12, r * 1.12], [y + 0.78, r * 1.45, r * 1.45]], 8, white, { rotation: Math.PI / 8 });
  const k = r + 0.17;
  abox(out, 'trim', [x - k, y + 0.78, z - k], [x + k, CAPITAL, z + k], white);
  if (tier === 3)
    for (const sx of [-1, 1])
      for (const sz of [0, 1]) {
        const [X, Z] = [x + sx * r * 0.9, z + (sz ? r * 0.9 : -r * 0.2)];
        abox(out, 'trim', [X - 0.09, y + 0.52, Z - 0.05], [X + 0.09, y + 0.8, Z + 0.13], white);
      }
}

function column(out, x, tier) {
  const z = 0.82;
  const r = 0.42;
  const F = middle;
  // Yellow pedestal on a white base of two rolls.
  fbox(out, 'stucco', F, x - 0.72, x + 0.72, 0, PLINTH - 0.02, 0, 0.9, yellow);
  fbox(out, 'trim', F, x - 0.82, x + 0.82, PLINTH - 0.18, PLINTH + 0.02, 0, 1.0, white, { bottom: true });
  rolls(out, F, x - 0.72, x + 0.72, 0.9, tier);
  abox(out, 'trim', [x - 0.6, PLINTH, z - 0.6], [x + 0.6, 2.42, z + 0.6], white, { bottom: false });
  const foot = tier < 2 ? 2.42 : 2.78;
  if (tier >= 2)
    lathe(out, 'trim', [x, z], [[2.42, 0.58, 0.58], [2.56, 0.6, 0.6], [2.66, 0.49, 0.49], [2.78, 0.5, 0.5]], tier === 3 ? 14 : 8, white);
  if (!tier) return abox(out, 'trim', [x - r, foot, z - r], [x + r, CAPITAL, z + r], white, { bottom: false });
  const neck = CAPITAL - 1.0;
  if (tier < 3) lathe(out, 'trim', [x, z], [[foot, r, r], [neck, r * 0.86, r * 0.86]], tier === 1 ? 6 : 10, white, { capTop: false });
  else flutes(out, x, z, foot, neck, r);
  capital(out, x, z, neck, r * 0.86, tier);
}

/** Fluted shaft: ribs and hollows alternate round the circle. */
function flutes(out, x, z, y0, y1, r) {
  const n = 32;
  const p = (i, y, s) => {
    const a = (2 * Math.PI * i) / n;
    const q = r * s * (i % 2 ? 0.915 : 1);
    return [x + q * Math.cos(a), y, z + q * Math.sin(a)];
  };
  for (let i = 0; i < n; i++) quad4(out, 'trim', p(i, y0, 1), p(i, y1, 0.86), p(i + 1, y1, 0.86), p(i + 1, y0, 1), white);
}

/** Base of a pier: two white rolls over a yellow plinth. */
function rolls(out, F, u0, u1, d, tier) {
  if (!tier) return;
  if (tier === 1) return fbox(out, 'trim', F, u0 - 0.14, u1 + 0.14, 0.45, 1.25, 0, d + 0.14, white, { bottom: true });
  for (const [y, h, e] of [[0.45, 0.4, 0.2], [0.87, 0.36, 0.13]]) {
    const path = [[u0, 0], [u0, d], [u1, d], [u1, 0]].map(([u, k]) => {
      const p = F.P(u, 0, k);
      return [p[0], p[2]];
    });
    const shape = tier === 2
      ? [[0, y], [e, y + h * 0.25], [e, y + h * 0.75], [0, y + h]]
      : [[0, y], [e * 0.75, y + h * 0.1], [e, y + h * 0.35], [e, y + h * 0.65], [e * 0.75, y + h * 0.9], [0, y + h]];
    sweep(out, 'trim', path, shape, white);
  }
}

function middleBays(out, tier) {
  const F = middle;
  strip(out, 'stucco', F, -MID.half, MID.half, 0, CORNICE, 0, yellow);
  const steps = [3, 5, 8, 12][tier];
  for (const x of BAYS) {
    // Barred door under a lintel, then the arched window with its balustrade.
    strip(out, 'pane', F, x - 0.95, x + 0.95, 0, 3.3, 0.04, door);
    grille(out, F, x, 0.95, 0, 3.3, 0.04, tier);
    const spring = 8.05;
    if (!tier) {
      archField(out, 'trim', F, x, 5.0, 1.0, spring, 0.05, steps, white);
      continue;
    }
    archRing(out, F, x, spring, 0.74, 1.2, 0, 0.16, steps);
    archField(out, 'stucco', F, x, 5.62, 0.56, spring, 0.03, steps, field);
    shutters(out, F, x, 0.54, 5.62, 7.95, 0.05, tier);
    for (const s of [-1, 1]) {
      const c = x + s * 0.93;
      fbox(out, 'trim', F, c - 0.31, c + 0.31, spring - 0.24, spring, 0, 0.24, white, { bottom: true });
      if (tier === 1) fbox(out, 'trim', F, c - 0.12, c + 0.12, 5.62, spring - 0.24, 0, 0.14, white);
      else {
        const [X, , Z] = F.P(x + s * 0.78, 0, 0.12);
        lathe(out, 'trim', [X, Z], [[5.62, 0.14, 0.14], [5.8, 0.09, 0.09], [spring - 0.45, 0.08, 0.08], [spring - 0.24, 0.14, 0.14]], tier === 3 ? 8 : 5, white, { capTop: false });
      }
    }
    if (tier < 2) continue;
    fbox(out, 'trim', F, x - 0.13, x + 0.13, spring + 0.72, 9.42, 0.1, 0.3, white, { bottom: true });
    balusters(out, F, x - 0.7, x + 0.7, 4.72, 5.46, 0.06, tier, 0.24);
    for (const s of [-1, 1]) fbox(out, 'trim', F, x + s * 0.4 - 0.02, x + s * 0.4 + 0.02, 3.45, 4.3, 0, 0.03, field);
    fbox(out, 'trim', F, x - 0.12, x + 0.12, 3.3, 3.95, 0, 0.12, white, { bottom: true });
    wallLantern(out, F, x, 3.55, 0.1, tier);
  }
  for (const x of COLUMNS) column(out, x, tier);
  if (tier < 2) return;
  lettering(out, F, 'TEATRO', -3.23, 9.86, 0.36, 0.06, tier);
  lettering(out, F, 'MUNICIPAL', 3.23, 9.86, 0.36, 0.06, tier);
  for (const [u, r] of [[0, 0.24], [-0.5, 0.18], [0.5, 0.18], [-0.92, 0.12], [0.92, 0.12]]) disc2(out, F, u, 9.98, r, 0.14, 8);
}

const strokes = {
  T: [[0.45, 0, 0.45, 1], [0, 0.95, 0.9, 0.95]],
  E: [[0, 0, 0, 1], [0, 0.95, 0.8, 0.95], [0, 0.52, 0.65, 0.52], [0, 0.05, 0.8, 0.05]],
  A: [[0, 0, 0.45, 1], [0.45, 1, 0.9, 0], [0.18, 0.35, 0.72, 0.35]],
  R: [[0, 0, 0, 1], [0, 0.95, 0.8, 0.95], [0.8, 0.95, 0.8, 0.5], [0.8, 0.5, 0, 0.5], [0.3, 0.5, 0.85, 0]],
  O: [[0, 0.25, 0, 0.75], [0, 0.75, 0.25, 0.97], [0.25, 0.97, 0.65, 0.97], [0.65, 0.97, 0.9, 0.75], [0.9, 0.75, 0.9, 0.25], [0.9, 0.25, 0.65, 0.03], [0.65, 0.03, 0.25, 0.03], [0.25, 0.03, 0, 0.25]],
  M: [[0, 0, 0, 1], [0, 1, 0.45, 0.3], [0.45, 0.3, 0.9, 1], [0.9, 1, 0.9, 0]],
  U: [[0, 1, 0, 0.2], [0, 0.2, 0.25, 0.03], [0.25, 0.03, 0.65, 0.03], [0.65, 0.03, 0.9, 0.2], [0.9, 0.2, 0.9, 1]],
  N: [[0, 0, 0, 1], [0, 1, 0.9, 0], [0.9, 0, 0.9, 1]],
  I: [[0.45, 0, 0.45, 1]],
  C: [[0.9, 0.85, 0.65, 0.97], [0.65, 0.97, 0.25, 0.97], [0.25, 0.97, 0, 0.75], [0, 0.75, 0, 0.25], [0, 0.25, 0.25, 0.03], [0.25, 0.03, 0.65, 0.03], [0.65, 0.03, 0.9, 0.15]],
  P: [[0, 0, 0, 1], [0, 0.95, 0.85, 0.95], [0.85, 0.95, 0.85, 0.48], [0.85, 0.48, 0, 0.48]],
  L: [[0, 1, 0, 0], [0, 0.05, 0.8, 0.05]],
};

/** Dark letters centred on u. */
function lettering(out, F, text, u, y, size, d, tier) {
  const pitch = Math.min(size * 0.86, 1.95 / text.length);
  if (tier === 2) return fbox(out, 'metal', F, u - (pitch * text.length) / 2, u + (pitch * text.length) / 2, y + size * 0.25, y + size * 0.7, 0, d, rgb('8a7c58'), { bottom: true });
  [...text].forEach((ch, i) => {
    const at = u + pitch * (i - text.length / 2) + pitch * 0.12;
    const w = pitch * 0.82;
    for (const [a, b, c, e] of strokes[ch]) beam(out, 'metal', F.P(at + a * w, y + b * size, d), F.P(at + c * w, y + e * size, d), 0.055, 0.03, iron);
  });
}

function wings(out, tier) {
  const F = front;
  const steps = [3, 5, 8, 12][tier];
  const hoodSteps = [0, 0, 5, 8][tier];
  for (const hand of [-1, 1]) {
    for (const k of [7.13, 10.43]) {
      const u = hand * k;
      const spring = 2.38;
      archField(out, 'pane', F, u, 0, 0.86, spring, 0.04, steps, door);
      if (!tier) continue;
      grille(out, F, u, 0.86, 0, spring, 0.04, tier);
      archRing(out, F, u, spring, 1.12, 1.56, 0, 0.15, steps);
      if (tier >= 2) fbox(out, 'trim', F, u - 0.17, u + 0.17, spring + 1.02, 4.12, 0.08, 0.32, white, { bottom: true });
    }
    // Piers between the arched doors.
    const piers = [[5.95, 6.24], [8.02, 9.54], [11.32, 13]];
    for (const [a, b] of tier ? piers : []) {
      const [u0, u1] = [Math.min(hand * a, hand * b), Math.max(hand * a, hand * b)];
      fbox(out, 'stucco', F, u0, u1, 0, 2.2, 0, 0.12, yellow);
      fbox(out, 'trim', F, u0 - (a > 6 ? 0.06 : 0), u1 + (a > 6 ? 0.06 : 0), 2.2, 2.38, 0, 0.2, white, { bottom: true });
      rolls(out, F, u0, u1, 0.12, tier);
    }
    for (const k of [7.31, 10.6]) {
      const u = hand * k;
      if (!tier) {
        strip(out, 'pane', F, u - 0.7, u + 0.7, 5.6, 8.6, 0.04, shutter);
        continue;
      }
      shutters(out, F, u, 0.51, 5.6, 7.6, 0.04, tier);
      for (const s of [-1, 1]) {
        fbox(out, 'trim', F, u + s * 0.72 - 0.07, u + s * 0.72 + 0.07, 5.6, 7.95, 0, 0.07, white);
        fbox(out, 'trim', F, u + s * 0.72 - 0.15, u + s * 0.72 + 0.15, 7.95, 8.72, 0, 0.26, white, { bottom: true });
      }
      fbox(out, 'trim', F, u - 1.05, u + 1.05, 8.72, 8.9, 0, 0.36, white, { bottom: true });
      if (tier < 2) continue;
      archRing(out, F, u, 8.55, 0.42, 0.58, 0, 0.36, hoodSteps);
      garland(out, F, u, 8.28, 0.46, tier);
      fbox(out, 'trim', F, u - 0.2, u + 0.2, 8.3, 8.62, 0, 0.2, white, { bottom: true });
      garland(out, F, u, 5.28, 0.4, tier);
      for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * 0.56 - 0.1, u + s * 0.56 + 0.1, 4.95, 5.36, 0, 0.09, white, { bottom: true });
    }
    wallLantern(out, F, hand * 8.95, 6.7, 0, tier);
    // Fluted giant pilaster where the front turns.
    pilaster(out, F, hand * 12.55, tier);
  }
}

/** Hanging garland drawn as short bars along a sagging line. */
function garland(out, F, u, y, half, tier) {
  const n = tier === 3 ? 6 : 3;
  const p = (i) => {
    const s = (2 * i) / n - 1;
    return F.P(u + s * half, y - 0.34 * (1 - s * s), 0.07);
  };
  for (let i = 0; i < n; i++) beam(out, 'trim', p(i), p(i + 1), 0.13, 0.12, white);
}

function pilaster(out, F, u, tier) {
  fbox(out, 'trim', F, u - 0.42, u + 0.42, 2.38, tier ? 8.5 : CAPITAL, 0, 0.18, white);
  if (!tier) return;
  fbox(out, 'trim', F, u - 0.52, u + 0.52, 2.38, 2.75, 0, 0.27, white);
  fbox(out, 'trim', F, u - 0.46, u + 0.46, 8.5, 9.24, 0, 0.26, white, { bottom: true });
  fbox(out, 'trim', F, u - 0.56, u + 0.56, 9.24, CAPITAL, 0, 0.34, white, { bottom: true });
  if (tier === 3)
    for (let i = 0; i < 5; i++) fbox(out, 'trim', F, u - 0.32 + i * 0.16 - 0.03, u - 0.32 + i * 0.16 + 0.03, 2.9, 8.35, 0.18, 0.225, white);
}

/** The round corner: balcony on consoles, two arched windows under a relief, a bowed hood. */
function cornerBay(out, hand, tier) {
  const mid = 0.5;
  const last = hand < 0 ? 0.78 : 0.62;
  const path = arc(hand, 0.22, last, [2, 3, 6, 10][tier]);
  sweep(out, 'trim', path, tier < 2
    ? [[0, 4.1], [0.95, 4.3], [0.95, 5.42], [0, 5.42]]
    : [[0, 4.0], [0.55, 4.14], [0.95, 4.2], [0.95, 4.5], [0, 4.5]], white);
  if (!tier) return;
  const at = (t, d) => {
    const [x, , z] = touching(hand, t).P(0, 0, d);
    return [x, z];
  };
  if (tier >= 2) {
    const n = tier === 3 ? 10 : 6;
    const rail = Array.from({ length: n + 1 }, (_, i) => at(0.24 + ((last - 0.26) * i) / n, 0.8));
    const line = hand < 0 ? rail.toReversed() : rail;
    sweep(out, 'trim', line, [[-0.1, 5.24], [0.1, 5.24], [0.1, 5.42], [-0.1, 5.42], [-0.1, 5.24]], white);
    const count = tier === 3 ? 22 : 11;
    for (let i = 0; i < count; i++) {
      const [x, z] = at(0.25 + ((last - 0.28) * i) / (count - 1), 0.8);
      const post = i % (tier === 3 ? 7 : 5) === 0;
      if (post) abox(out, 'trim', [x - 0.13, 4.5, z - 0.13], [x + 0.13, 5.24, z + 0.13], white, { bottom: false });
      else lathe(out, 'trim', [x, z], [[4.5, 0.05, 0.05], [4.76, 0.09, 0.09], [5.24, 0.05, 0.05]], 4, white, { capTop: false });
    }
    // End rails back to the wall.
    for (const t of hand < 0 ? [0.24, last - 0.02] : [0.24]) {
      const G = touching(hand, t);
      fbox(out, 'trim', G, -0.09, 0.09, 4.5, 5.42, 0, 0.85, white);
    }
    for (const t of [0.27, 0.42, 0.58, 0.73].filter((v) => v < last)) {
      const G = touching(hand, t);
      fbox(out, 'trim', G, -0.14, 0.14, 3.45, 4.1, 0, 0.5, white, { bottom: true });
    }
  }
  const steps = [3, 4, 7, 10][tier];
  for (const t of [0.38, 0.62]) {
    if (hand > 0 && t > last - 0.1) continue;
    const F = touching(hand, t);
    archField(out, 'stucco', F, 0, 4.5, 0.56, 7.4, 0.1, steps, field);
    shutters(out, F, 0, 0.54, 4.5, 7.3, 0.13, tier);
    archRing(out, F, 0, 7.4, 0.58, 0.84, 0, 0.2, steps);
    for (const s of [-1, 1]) fbox(out, 'trim', F, s * 0.71 - 0.14, s * 0.71 + 0.14, 4.5, 7.4, 0, 0.22, white);
    shutters(out, F, 0, 0.44, 0.55, 3.2, 0.12, tier);
    if (tier >= 2) fbox(out, 'trim', F, -0.13, 0.13, 3.3, 3.9, 0, 0.16, white, { bottom: true });
  }
  const over = arc(hand, 0.24, Math.min(last, 0.76), [2, 3, 6, 10][tier]);
  sweep(out, 'trim', over, [[0, 8.3], [0.14, 8.3], [0.14, 8.95], [0, 8.95]], white);
  if (tier < 2) return;
  for (const t of [0.24, 0.76].filter((v) => v < last)) fbox(out, 'trim', touching(hand, t), -0.18, 0.18, 7.5, 9.0, 0, 0.3, white, { bottom: true });
  const boss = touching(hand, mid);
  disc2(out, boss, 0, 8.8, 0.36, 0.42, 10);
  for (const t of [0.36, 0.64].filter((v) => v < last)) disc2(out, touching(hand, t), 0, 8.62, 0.2, 0.3, 8);
  // Bowed hood under the main cornice.
  const n = 8;
  for (let i = 0; i < n; i++) {
    const p = (j) => {
      const s = (2 * j) / n - 1;
      const t = 0.5 + s * 0.26;
      return touching(hand, t).P(0, 9.22 + 0.62 * (1 - s * s), 0.2);
    };
    if (hand > 0 && 0.5 + ((2 * (i + 1)) / n - 1) * 0.26 > last) continue;
    beam(out, 'trim', p(i), p(i + 1), 0.4, 0.16, white);
  }
}

function piersOfCorner(out, tier) {
  if (!tier) return;
  // The white base rolls and the cap of the ground floor run round the left corner.
  const { left, right } = outline(tier);
  for (const path of [left, right]) {
    band(out, 'trim', path, 2.2, 2.38, 0.16, white);
    for (const [y, h, e] of tier === 1 ? [[0.45, 0.8, 0.2]] : [[0.45, 0.4, 0.2], [0.87, 0.36, 0.13]])
      sweep(out, 'trim', path, [[0, y], [e, y + h * 0.25], [e, y + h * 0.75], [0, y + h]], white);
  }
}

/** Long wall on Calle 7 with tall blind windows in white frames. */
function calleSiete(out, tier) {
  const F = side;
  const at = (z) => -along(z);
  const end = at(SIDE_REAR);
  pilaster(out, F, -0.55, tier);
  if (tier) {
    fbox(out, 'trim', F, end, -1, 0.3, 0.52, 0, 0.1, white, { bottom: true });
    fbox(out, 'trim', F, end, -1, -1.7, -1.52, 0, 0.12, white, { bottom: true });
  }
  if (tier === 3)
    for (const y of [1.2, 1.72, 2.24, 2.76, 3.28, 3.8]) strip(out, 'stucco', F, end, -1.1, y - 0.025, y + 0.025, 0.03, field);
  const frame = (u, half, y0, y1) => {
    if (tier === 1) strip(out, 'trim', F, u - half - 0.2, u + half + 0.2, y0 - 0.2, y1 + 0.2, 0.04, white);
    const d = tier === 1 ? 0.09 : 0.05;
    strip(out, 'pane', F, u - half, u + half, y0, y1, d, field);
    if (tier < 2) return;
    for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * (half + 0.09) - 0.09, u + s * (half + 0.09) + 0.09, y0, y1, 0, 0.13, white);
    fbox(out, 'trim', F, u - half - 0.2, u + half + 0.2, y1, y1 + 0.2, 0, 0.2, white, { bottom: true });
    fbox(out, 'trim', F, u - half - 0.3, u + half + 0.3, y0 - 0.2, y0, 0, 0.3, white, { bottom: true });
  };
  for (const z of SIDE_BAYS) {
    frame(at(z), 0.44, 5.7, 8.5);
    frame(at(z), 0.42, 1.35, 4.0);
    if (tier >= 2) {
      eye(out, F, at(z), 9.65, tier);
      if (z < 30 && z > 18) fbox(out, 'pane', F, at(z) - 0.16, at(z) + 0.16, -1.2, -0.4, 0, 0.04, door);
    }
  }
  if (tier >= 2) for (const z of [13.6, 16.6]) eye(out, F, at(z), 9.65, tier);
  // Three-part window with an arched middle light in both storeys, over a small door.
  const u = at(SIDE_ARCH);
  for (const [y0, spring] of [[5.7, 8.45], [1.0, 4.05]]) {
    const steps = [3, 4, 6, 10][tier];
    archField(out, 'pane', F, u, y0, 0.5, spring, 0.05, steps, field);
    if (!tier) continue;
    archRing(out, F, u, spring, 0.5, 0.72, 0, 0.16, steps);
    for (const s of [-1, 1]) {
      strip(out, 'pane', F, u + s * 1.02 - 0.24, u + s * 1.02 + 0.24, y0, spring - 0.2, 0.05, field);
      fbox(out, 'trim', F, u + s * 0.64 - 0.11, u + s * 0.64 + 0.11, y0, spring, 0, 0.18, white);
      fbox(out, 'trim', F, u + s * 1.36 - 0.1, u + s * 1.36 + 0.1, y0, spring, 0, 0.18, white);
      fbox(out, 'trim', F, u + s * 1.02 - 0.45, u + s * 1.02 + 0.45, spring - 0.2, spring, 0, 0.22, white, { bottom: true });
    }
    fbox(out, 'trim', F, u - 1.6, u + 1.6, y0 - 0.22, y0, 0, 0.3, white, { bottom: true });
  }
  if (tier) {
    fbox(out, 'pane', F, u - 0.55, u + 0.55, -1.5, 0.6, 0, 0.05, shutter);
    for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * 0.68 - 0.13, u + s * 0.68 + 0.13, -1.5, 0.78, 0, 0.16, white);
  }
}

function eye(out, F, u, y, tier) {
  const n = tier === 3 ? 10 : 6;
  const ring = Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return F.P(u + 0.24 * Math.cos(a), y + 0.24 * Math.sin(a), 0.035);
  });
  fan(out, 'pane', ring, rgb('b9a26a'));
}

function annex(out, tier) {
  const [a, b, c] = ANNEX;
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
  const E = facade(b, [c[0] - b[0], c[1] - b[1]]);
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const l = Math.hypot(c[0] - b[0], c[1] - b[1]);
  for (const [u0, u1] of [[2.6, 4.7], [5.6, 8.2], [8.35, 10.4]]) {
    fbox(out, 'pane', F, u0, u1, 0, 2.85, 0, 0.05, rgb('39434a'));
    if (tier >= 2) for (const m of [u0, (u0 + u1) / 2, u1]) fbox(out, 'metal', F, m - 0.05, m + 0.05, 0, 2.9, 0.05, 0.12, iron);
  }
  if (!tier) return;
  for (const [G, len] of [[F, w], [E, l]]) {
    fbox(out, 'stone', G, 0, len, 9.55, 9.75, 0, 0.05, rgb('70726f'), { bottom: true });
    if (tier === 3)
      for (let y = 1.4; y < 11; y += 1.35) strip(out, 'stone', G, 0, len, y - 0.015, y + 0.015, 0.03, rgb('9b9c98'));
  }
}

/** Raised brick forecourt with stone walls, lamps, and steps down to the corner and at the right. */
function forecourt(out, tier) {
  // Its edge follows Carrera 5, which does not run parallel to the front.
  const edge = (x) => 5.7 - 0.15 * x;
  const drop = -1.05;
  const floor = [
    [-19, -5.4],
    [-19, 0.4],
    [-14.2, edge(-14.2)],
    [15.8, edge(15.8)],
    [15.8, -2.6],
    [12, -3],
    [-12, -3],
  ];
  extrude(out, 'stone', floor, DEEP, 0, brick);
  const wall = (p, q, h, w = 0.36) => {
    const F = facade(p, [q[0] - p[0], q[1] - p[1]]);
    fbox(out, 'stone', F, 0, Math.hypot(q[0] - p[0], q[1] - p[1]), DEEP, h, -w, 0.02, wallStone);
  };
  wall([-19, -5.4], [-19, 0.4], 0.5);
  wall([-19, 0.4], [-14.2, edge(-14.2)], 0.5);
  wall([-14.2, edge(-14.2)], [-13, edge(-13)], 0.5);
  wall([-4.4, edge(-4.4)], [11.5, edge(11.5)], 0.45);
  for (const x of [-12.5, -5.1, 11.8, 16.5]) {
    const z = edge(x);
    abox(out, 'stone', [x - 0.85, DEEP, z - 1.5], [x + 0.85, 0.7, z + 0.15], wallStone, { bottom: false });
    lamp(out, [x, 0.7, z - 0.7], 4.1, tier, true);
  }
  // Steps between the first two posts spread in half circles at their foot.
  const treads = 6;
  const [z, right] = [edge(-8.8), edge(14.15)];
  for (let i = 1; i <= treads; i++) {
    const y = (drop * i) / treads;
    const reach = i * 0.36;
    if (i <= 3 || !tier) abox(out, 'stone', [-11.65, DEEP, z - 0.6], [-5.95, y, z + reach], brick, { bottom: false });
    else {
      const n = [4, 6, 10, 14][tier];
      const r = 3.0 + (i - 3) * 0.4;
      const ring = Array.from({ length: n + 1 }, (_, k) => {
        const a = (Math.PI * k) / n;
        return [-8.8 - r * Math.cos(a), z + 1.05 + (r - 1.9) * Math.sin(a)];
      });
      extrude(out, 'stone', ring, DEEP, y, brick);
    }
    abox(out, 'stone', [12.65, DEEP, right - 0.4], [15.65, y, right + reach], brick, { bottom: false });
  }
  wall([17.3, edge(17.3)], [24, edge(24)], 0.3);
  extrude(out, 'stone', [[15.6, edge(15.6) - 0.1], [24, edge(24) - 0.1], [24, -3.4], [15.6, -2.6]], DEEP, -0.02, brick);
}

function build(target, tier) {
  const out = seated(target);
  massing(out, tier);
  forecourt(out, tier);
  annex(out, tier);
  entablature(out, tier);
  parapet(out, tier);
  attic(out, tier);
  middleBays(out, tier);
  wings(out, tier);
  piersOfCorner(out, tier);
  for (const hand of [-1, 1]) cornerBay(out, hand, tier);
  calleSiete(out, tier);
}

const grade = 0;
export const buildSkyline = outward((out) => build(out, 0), { grade, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade, maxTriangles: 16000 });
export const buildMaster = outward((out) => build(out, 3), { grade, maxTriangles: 16000 });
