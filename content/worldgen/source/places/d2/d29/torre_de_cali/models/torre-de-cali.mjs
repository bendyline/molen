/**
 * Torre de Cali: a slim tower of 44 storeys whose blank white panel walls step past fields of blue
 * mirror glass. The plan turns into itself after half a turn. A dark glass machine storey and red
 * and white lattice masts stand on the roof, a low white podium at the southwest foot.
 *
 * Plan points are [a, b]: a runs along the southwest front from left to right, b from that front
 * into the building. `at` sets them into the bundle frame, where -X is southwest and +Z southeast.
 */
import {
  abox,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'concrete_plain', roughness: 0.8 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
  cap: { slot: 'roof', graph: 'concrete_plain', roughness: 0.86 },
  joint: { slot: 'trim', graph: 'metal_painted', metallic: 0.2, roughness: 0.7 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.4, roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.2, roughness: 0.3 },
};

const white = rgb('e9e6dc');
const cream = rgb('dcd7c8');
const seam = rgb('aaa79d');
const shade = rgb('a7a59d');
const mirror = [rgb('55636e'), rgb('5f6e79'), rgb('4d5a65')];
const line = rgb('24313d');
const dark = rgb('2a3037');
const plinth = rgb('9d9b94');
const roof = rgb('b5b2a9');
const red = rgb('b84a30');
const mastWhite = rgb('e8e6e0');

/** Middle of the mapped outline, and the size of one plan unit, meters. */
const seat = { x: 2.8, z: -0.32, unit: 0.79 };
/** The three podium floors are as tall as four of the 41 floors above them. */
const STOREY = 3.07;
const STOREYS = 45;
const PODIUM = 4 * STOREY;
const TOP = STOREY * STOREYS;
export const footing = -22;

// Half of the plan: each entry is a corner and what the wall that starts there is made of.
const HALF = [
  [0, 7.05, 'glass'],
  [0, 0, 'glass'],
  [6.85, 0, 'panel'],
  [14.48, 0, 'plain'],
  [14.48, 1.22, 'panel'],
  [21.6, 1.22, 'panel'],
  [21.6, 11, 'recess'],
  [25.1, 11, 'plain'],
  [25.1, 9, 'panel'],
  [33.95, 9, 'windows'],
  [33.95, 15.8, 'plain'],
  [36.06, 15.8, 'glass'],
  [36.06, 29.85, 'glass'],
  [34.55, 29.85, 'glass'],
  [34.55, 37.64, 'glass'],
];
const SIZE = [31.53, 44.69];
const at = (a, b) => [
  seat.x + (b - SIZE[1] / 2) * seat.unit,
  seat.z + (a - SIZE[0] / 2) * seat.unit,
];
const PLAN = [
  ...HALF.map(([a, b, kind]) => ({ point: at(a, b), kind })),
  ...HALF.map(([a, b, kind]) => ({ point: at(SIZE[0] - a, SIZE[1] - b), kind })),
];
const WALLS = PLAN.map(({ point, kind }, i) => ({
  F: wallFace(point, PLAN[(i + 1) % PLAN.length].point),
  kind,
  i,
}));

/** Flat strip `d` meters before a wall. */
const strip = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Mirror glass in two rows a storey, between thin dark lines. */
function glassWall(out, { F, i }, tier) {
  const w = F.length;
  strip(out, 'glass', F, 0, w, 0, TOP, 0, mirror[i % 3]);
  if (w < 1.5) return;
  const every = [4, 1, 1, 1][tier];
  for (let n = 1; n < STOREYS; n += every) {
    const y = n * STOREY;
    const h = tier ? 0.13 : 0.4;
    strip(out, 'joint', F, 0, w, y - h, y + h, 0.04, line);
    if (tier >= 2) strip(out, 'joint', F, 0, w, y + 1.5, y + 1.58, 0.04, line);
  }
  if (tier < 2) return;
  const bays = Math.max(2, Math.round(w / 1.25));
  for (let k = 1; k < bays; k++) strip(out, 'joint', F, (w * k) / bays - 0.04, (w * k) / bays + 0.04, 0, TOP, 0.075, line);
}

/** Blank panels with a seam at every floor and three bays between dark joints. */
function panelWall(out, { F }, tier) {
  const w = F.length;
  strip(out, 'panel', F, 0, w, 0, TOP, 0, white);
  if (!tier) return;
  for (let k = 1; k < 3; k++) strip(out, 'joint', F, (w * k) / 3 - 0.06, (w * k) / 3 + 0.06, 0, TOP, 0.075, seam);
  for (let n = 1; n < STOREYS; n += tier === 1 ? 2 : 1) strip(out, 'joint', F, 0, w, n * STOREY - 0.05, n * STOREY + 0.05, 0.04, seam);
}

/** Deep slot between two panel walls: a small dark window on every floor beside a thin blade. */
function recessWall(out, { F }, tier) {
  const w = F.length;
  strip(out, 'panel', F, 0, w, 0, TOP, 0, shade);
  if (!tier) return strip(out, 'glass', F, w * 0.12, w * 0.88, 8, TOP - 1, 0.05, dark);
  for (let n = 0; n < STOREYS; n++) strip(out, 'glass', F, w * 0.08, w * 0.62, n * STOREY + 1.0, n * STOREY + 2.3, 0.05, dark);
  if (tier >= 2) fbox(out, 'panel', F, w * 0.72, w * 0.82, 0, TOP - 0.2, 0, 0.7, cream);
}

/** Concrete strip beside the long glass, with two columns of small windows. */
function windowWall(out, { F }, tier) {
  const w = F.length;
  strip(out, 'panel', F, 0, w, 0, TOP, 0, white);
  if (!tier) return strip(out, 'glass', F, w * 0.2, w * 0.36, 8, TOP - 2, 0.05, dark);
  for (let n = 0; n < STOREYS; n++)
    for (const c of tier === 1 ? [0.28] : [0.28, 0.68]) strip(out, 'glass', F, w * c - 0.5, w * c + 0.5, n * STOREY + 1.1, n * STOREY + 2.1, 0.05, dark);
  if (tier >= 2) for (let n = 1; n < STOREYS; n++) strip(out, 'joint', F, 0, w, n * STOREY - 0.05, n * STOREY + 0.05, 0.04, seam);
}

function shaft(out, tier) {
  const ring = PLAN.map(({ point }) => point);
  for (const wall of WALLS) {
    const { F, kind } = wall;
    strip(out, 'stone', F, 0, F.length, footing, 0, 0, plinth);
    if (kind === 'glass') glassWall(out, wall, tier);
    else if (kind === 'panel') panelWall(out, wall, tier);
    else if (kind === 'recess') recessWall(out, wall, tier);
    else if (kind === 'windows') windowWall(out, wall, tier);
    else strip(out, 'panel', F, 0, F.length, 0, TOP, 0, cream);
    if (tier && F.length > 1.5) fbox(out, 'panel', F, 0, F.length, TOP - 0.02, TOP + 0.45, -0.3, 0.06, white, { bottom: true });
  }
  if (!out.addCap('cap', 'palette:#ffffff', ring, [], () => TOP, [0, 1, 0], (p) => p, roof)) throw new Error('roof cap failed');
}

/** Two blocks of dark glass in the middle of the roof, set off against each other like the plan. */
function machineStorey(out, tier) {
  const y = TOP + 6.2;
  const glassColor = rgb('38434c');
  for (const side of [-1, 1]) {
    const lo = [0, TOP - 0.02, side < 0 ? -10.8 : -1.8];
    const hi = [5.9, y, side < 0 ? 1.8 : 10.8];
    const box = ([x0, y0, z0], [x1, y1, z1], grow) => {
      const xs = [seat.x - side * x0, seat.x - side * x1].sort((a, b) => a - b);
      return [
        [xs[0] - grow, y0, seat.z + z0 - grow],
        [xs[1] + grow, y1, seat.z + z1 + grow],
      ];
    };
    abox(out, 'glass', ...box(lo, hi, 0), glassColor, { bottom: false });
    abox(out, 'cap', ...box([0, y - 0.02, lo[2]], [5.9, y + 0.3 + side * 0.04, hi[2]], 0.12), roof);
    if (tier >= 2)
      for (const h of [1.55, 3.1, 4.65])
        abox(out, 'joint', ...box([0.1, TOP + h - 0.06, lo[2] + 0.1], [5.85, TOP + h + 0.06, hi[2] - 0.1], 0.1), line);
  }
}

/** Round dish, seen from both sides, that looks along the angle `a`. */
function dish(out, [x, y, z], radius, a) {
  const ring = Array.from({ length: 6 }, (_, k) => {
    const t = (k * Math.PI) / 3;
    const u = radius * Math.cos(t);
    return [x - u * Math.sin(a), y + radius * Math.sin(t), z + u * Math.cos(a)];
  });
  fan(out, 'metal', ring, mastWhite);
  fan(out, 'metal', [...ring].reverse(), shade);
}

/** One square lattice piece with red and white bands from `y0` up. */
function lattice(out, [x, z], y0, { height, wide, narrow, first = 0 }, tier) {
  const bands = Math.max(2, Math.round(height / (tier < 2 ? 6 : 3.4)));
  const corners = (t) => {
    const h = (wide + (narrow - wide) * t) / 2;
    const y = y0 + height * t;
    return [[x - h, y, z - h], [x + h, y, z - h], [x + h, y, z + h], [x - h, y, z + h]];
  };
  for (let i = 0; i < bands; i++) {
    const color = (i + first) % 2 ? mastWhite : red;
    const [s, e] = [i / bands, (i + 1) / bands];
    if (tier < 2) {
      // From afar the lattice reads as a thin colored needle.
      const w = (v) => (wide + (narrow - wide) * v) * 0.36;
      lathe(out, 'metal', [x, z], [[y0 + height * s, w(s), w(s)], [y0 + height * e, w(e), w(e)]], 4, color, { capTop: i === bands - 1, rotation: Math.PI / 4 });
      continue;
    }
    const [p, q] = [corners(s), corners(e)];
    for (let c = 0; c < 4; c++) {
      const n = (c + 1) % 4;
      beam(out, 'metal', p[c], q[c], 0.2, 0.2, color);
      beam(out, 'metal', p[c], q[n], 0.1, 0.1, color);
      if (tier === 3) beam(out, 'metal', p[n], q[c], 0.1, 0.1, color);
      beam(out, 'metal', q[c], q[n], 0.12, 0.12, color);
    }
  }
}

function rooftop(out, tier) {
  machineStorey(out, tier);
  // The tallest mast: a broad lower half, then a slender lattice full of dishes.
  const tall = [0, -7.2];
  lattice(out, tall, TOP, { height: 16.5, wide: 5.2, narrow: 4.4 }, tier);
  lattice(out, tall, TOP + 16.5, { height: 19.5, wide: 2.9, narrow: 2.3, first: 1 }, tier);
  // Two shorter masts with platforms.
  const short = [
    [[-5.3, -4], 14.5],
    [[4.9, -13.4], 16.5],
  ];
  for (const [spot, height] of short) {
    lattice(out, spot, TOP, { height, wide: 3.8, narrow: 3.6 }, tier);
    if (tier >= 2)
      for (const h of [height * 0.55, height - 0.5])
        abox(out, 'metal', [spot[0] - 2.2, TOP + h, spot[1] - 2.2], [spot[0] + 2.2, TOP + h + 0.7, spot[1] + 2.2], red);
  }
  if (tier < 2) return;
  beam(out, 'metal', [tall[0], TOP + 35.8, tall[1]], [tall[0], TOP + 38, tall[1]], 0.1, 0.1, mastWhite);
  const count = tier === 3 ? 26 : 14;
  for (let i = 0; i < count; i++) {
    const y = 3 + (31.5 * i) / (count - 1);
    const a = i * 2.4;
    const r = (y < 16.5 ? 2.9 : 1.75) + 0.2;
    dish(out, [tall[0] + r * Math.cos(a), TOP + y, tall[1] + r * Math.sin(a)], i % 5 ? 0.55 : 0.95, a);
  }
  // Rack with a large dish on the southeast block.
  lattice(out, [0.6, 7], TOP + 6.48, { height: 5, wide: 2.6, narrow: 2.6, first: 1 }, tier);
  dish(out, [-1.1, TOP + 9.6, 7], 1.5, Math.PI);
}

/** White podium of three tall storeys at the southwest foot, facing the avenue on two sides. */
function podium(out, tier) {
  const [x0, x1, z0, z1, top] = [-16.2, 3, -5.1, 17.1, PODIUM];
  abox(out, 'stone', [x0 + 0.02, footing, z0 + 0.02], [x1, 0.02, z1 - 0.02], plinth, { bottom: false });
  abox(out, 'panel', [x0, 0, z0], [x1, top, z1], white, { bottom: false });
  const west = wallFace([x0, z0], [x0, z1]);
  const south = wallFace([x0, z1], [x1, z1]);
  const north = wallFace([x1, z0], [x0, z0]);
  const [w, s] = [west.length, south.length];
  // Long loggia under the parapet, and the shop floor.
  strip(out, 'glass', west, w - 9.3, w - 3, top - 3.9, top - 1.4, 0.05, dark);
  strip(out, 'glass', west, 1.2, w - 8.4, 0.2, 3.9, 0.05, dark);
  strip(out, 'glass', south, 1.2, s - 1.2, 0.2, 3.9, 0.05, dark);
  if (!tier) return;
  strip(out, 'glass', west, w - 3.4, w - 1.6, 5.4, 6.6, 0.05, dark);
  strip(out, 'glass', south, 2, 9, top - 3.6, top - 2, 0.05, dark);
  strip(out, 'glass', south, 2, 9, 5.4, 6.6, 0.05, dark);
  for (const F of [west, south, north]) {
    fbox(out, 'panel', F, 0, F.length, top, top + 0.5, -0.3, 0, white);
    if (tier >= 2) strip(out, 'joint', F, 0, F.length, 7.3, 7.4, 0.04, seam);
  }
  for (const [F, end] of [[west, w - 8.4], [south, s - 1.2]]) {
    const n = Math.round((end - 1.2) / (tier === 1 ? 7.5 : 3.7));
    for (let k = 0; k <= n; k++) {
      const u = 1.2 + ((end - 1.2) * k) / n;
      fbox(out, 'panel', F, u - 0.25, u + 0.25, 0, 4, 0, 0.35, white);
    }
    fbox(out, 'panel', F, 0, end + 0.6, 4, 4.4, 0, 1.1, white, { bottom: true });
  }
  // White canopy that runs on past the glass corner.
  abox(out, 'panel', [x0, 5.3, -19.4], [-9.4, 8.6, z0 + 0.02], white);
  for (const [x, z] of [[-15.4, -18.6], [-10.2, -18.6], [-15.4, -12]])
    abox(out, 'panel', [x - 0.3, footing, z - 0.3], [x + 0.3, 5.32, z + 0.3], cream, { bottom: false });
}

function build(out, tier) {
  shaft(out, tier);
  podium(out, tier);
  rooftop(out, tier);
}

const grade = 0;
export const buildSkyline = outward((out) => build(out, 0), { grade, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade, maxTriangles: 16000 });
export const buildMaster = outward((out) => build(out, 3), { grade, maxTriangles: 16000 });
