import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  abox,
  facade as plane,
  fan,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { floorPlan, foundation, passages } from './plan.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  cornice: { slot: 'trim', graph: 'concrete_plain', roughness: 0.86 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.84 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.76 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.88 },
  inset: { slot: 'window', localRef: 'palette:#56605a', roughness: 0.53 },
};
const displayDatum = 31.47;
/** Where the parapeted west front begins on the main block. */
const porchLine = 15.2;
/** The west front: its wall line, sides, floor and the levels of its mouldings. */
const FRONT = { z: 22.6, west: 29.1, x0: -7.86, x1: 4.402, axis: -1.45, floor: 1.3 };
const MID = 5.4,
  CORNICE = 9.7,
  PARAPET = 10.4;
const stone = rgb('8f8a7c');
const plaster = rgb('e4e6df');
const white = rgb('eeefe9');
const terra = rgb('8a5f51');
const hipCap = rgb('674a42');
const timber = rgb('855443');
const inset = rgb('4b4d4c');
const redSteps = rgb('9c4a3c');
const darkStripe = rgb('5b4f47');
const weathered = rgb('b4b1a4');
const yellow = rgb('d3c391');
const gold = rgb('c2a146');
const brick = rgb('b87150');
const dark = rgb('3a322d');
const outline = foundation.map(([x, z]) => [x, z]);
const signedArea = outline.reduce((n, [x, z], i) => {
  const [a, b] = outline[(i + 1) % outline.length];
  return n + x * b - z * a;
}, 0);
const winding = signedArea > 0 ? 1 : -1;

function baseY(x) {
  if (x < -12) return 1.85;
  if (x < 9) return 1.2;
  if (x < 37) return 0.83;
  if (x < 61) return 0.39;
  if (x < 71) return -0.2;
  return -1.0;
}
function wallY(x) {
  if (x < -12) return 10.0;
  if (x < 9) return 9.2;
  if (x < 37) return 8.4;
  if (x < 61) return 8.0;
  if (x < 71) return 7.3;
  return 6.5;
}
/** Wall tops along one side of the plan: each part's walls end under its own eave. */
function wallTops(p, q) {
  const [west, east] = [Math.min(p[0], q[0]), Math.max(p[0], q[0])];
  const [north, south] = [Math.min(p[1], q[1]), Math.max(p[1], q[1])];
  if (east < -32.2 && north > -2.5 && south < 10.4) return [9.0, 9.0]; // the west bay
  if (west > -9 && east < 4.5 && north > porchLine - 0.51) return [CORNICE, CORNICE]; // the front
  const tops = [wallY(p[0]), wallY(q[0])];
  if (west > -17.3 && east < -7.4 && north > 1.2) return tops.fill(9.2); // the link
  if (west > -1.5 && south < 2.1) return tops.map((y) => Math.min(y, 8.4)); // the eastern range
  return tops;
}
function frameOf(p, q) {
  const cost = q[0] - p[0],
    sint = q[1] - p[1];
  const length = Math.hypot(cost, sint);
  return { length, nx: (winding * sint) / length, nz: (-winding * cost) / length };
}
function strip(out, slot, p, q, bottom, top, normal, color) {
  quad(
    out,
    slot,
    [
      [p[0], bottom[0], p[1]],
      [q[0], bottom[1], q[1]],
      [q[0], top[1], q[1]],
      [p[0], top[0], p[1]],
    ],
    normal,
    color,
  );
}
/**
 * A tiled hip roof whose upper part ends in small upright gables, with a finial on each. `along` is the
 * axis of the ridge; `ends` moves the two gables in from where equal slopes would put them.
 */
function roof(out, tier, [x0, z0, x1, z1], eave, peak, along, ends = [0, 0]) {
  const L = along === 'x' ? [x0, x1] : [z0, z1],
    W = along === 'x' ? [z0, z1] : [x0, x1];
  const at = (l, w, y) => (along === 'x' ? [l, y, w] : [w, y, l]);
  const mid = (W[0] + W[1]) / 2,
    half = (W[1] - W[0]) / 2,
    share = 0.77;
  const y = eave + (peak - eave) * share,
    l0 = L[0] + half * share + ends[0],
    l1 = L[1] - half * share - ends[1],
    w = half * (1 - share);
  const low = [at(L[0], W[0], eave), at(L[1], W[0], eave), at(L[1], W[1], eave), at(L[0], W[1], eave)];
  const high = [at(l0, mid - w, y), at(l1, mid - w, y), at(l1, mid + w, y), at(l0, mid + w, y)];
  const [a, b] = [at(l0, mid, peak), at(l1, mid, peak)];
  const turn = along === 'x' ? (p) => [...p].reverse() : (p) => p;
  const face = (slot, points, color) => fan(out, slot, turn(points), color);
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    face('clay', [low[i], low[k], high[k], high[i]], terra);
    if (tier) {
      const down = ([x, h, z]) => [x, h - 0.16, z];
      face('wood', [down(low[i]), down(low[k]), low[k], low[i]], dark);
    }
  }
  face('wood', [...low].reverse().map(([x, h, z]) => [x, h - (tier ? 0.16 : 0), z]), dark);
  face('clay', [high[0], high[1], b, a], terra);
  face('clay', [high[2], high[3], a, b], terra);
  face('wood', [high[3], high[0], a], dark);
  face('wood', [high[1], high[2], b], dark);
  if (!tier) return;
  beam(out, 'clay', a, b, 0.24, 0.16, hipCap);
  if (tier < 2) return;
  for (let i = 0; i < 4; i++) beam(out, 'clay', low[i], high[i], 0.2, 0.12, hipCap);
  for (const [p, i, j] of [
    [a, 3, 0],
    [b, 1, 2],
  ]) {
    for (const e of [high[i], high[j]]) beam(out, 'wood', e, p, 0.12, 0.22, hipCap);
    beam(out, 'wood', p, [p[0], p[1] + 0.95, p[2]], 0.07, 0.07, dark);
  }
}
function wings(out, tier) {
  roof(out, tier, [-34.3, -12, -16.2, 20.1], 10.12, 14.0, 'z');
  roof(out, tier, [-42.5, -3.2, -32, 11.1], 9.12, 11.6, 'z');
  roof(out, tier, [-18.6, 0.5, -6.4, 7.9], 9.3, 11.2, 'x');
  roof(out, tier, [-8.9, -17, 0.4, 2.5], 9.32, 11.7, 'z');
  roof(out, tier, [-8.6, 0.6, 6.3, 15.15], 9.32, 14.8, 'z', [0, -3.3]);
  roof(out, tier, [-1.9, -22.3, 17.25, 1.2], 8.52, 12.7, 'z');
  roof(out, tier, [16.2, -21.2, 32.6, 1.7], 8.52, 12.1, 'z');
  roof(out, tier, [31, -6.1, 39.8, 1.9], 8.12, 10.1, 'x', [-2.2, -2.2]);
  roof(out, tier, [38.3, -20.2, 57.5, 2.6], 8.12, 12.3, 'z');
  roof(out, tier, [55.4, -11.4, 62.8, -4], 8.1, 9.9, 'x', [-1.6, -1.6]);
  roof(out, tier, [61.4, -21, 73.6, 5], 7.42, 10.4, 'z');
  roof(out, tier, [69.9, -22.4, 83.2, 10.4], 6.62, 9.9, 'z');
  roof(out, tier, [77, -12.2, 89.6, 10.6], 6.6, 9.4, 'z');
}
function exteriorWall(out, tier, p, q, bottom, covered = null) {
  const { length, nx, nz } = frameOf(p, q);
  const normal = [nx, 0, nz];
  const base = [baseY(p[0]), baseY(q[0])];
  const porch = Math.max(p[1], q[1]) > 28;
  const front =
    Math.min(p[1], q[1]) > porchLine - 0.6 && Math.min(p[0], q[0]) > -9 && Math.max(p[0], q[0]) < 4.5;
  const top = wallTops(p, q);
  if (covered) {
    strip(out, 'wall', p, q, [covered.underside, covered.underside], top, normal, plaster);
    return;
  }
  strip(out, 'base', p, q, bottom, base, normal, stone);
  if (porch) return;
  strip(out, 'wall', p, q, base, top, normal, plaster);
  const face = (a, offset) => [
    p[0] + (q[0] - p[0]) * a + nx * offset,
    p[1] + (q[1] - p[1]) * a + nz * offset,
  ];
  if (tier)
    strip(
      out,
      'cornice',
      face(0, 0.055),
      face(1, 0.055),
      top.map((y) => y - 0.28),
      top,
      normal,
      white,
    );
  if (tier && !front && length > 2.5)
    strip(
      out,
      'cornice',
      face(0, 0.07),
      face(1, 0.07),
      base.map((y) => y + 3.9),
      base.map((y) => y + 4.15),
      normal,
      white,
    );
  if (!tier || front || length < 3.5) return;
  const n = Math.floor(length / (tier > 1 ? 3.45 : 5.1));
  for (let j = 0; j < n; j++) {
    const t = (j + 1) / (n + 1);
    const h = base[0] * (1 - t) + base[1] * t;
    // Tall casements below, broader rows of casements under the eaves.
    for (const [y, tall, half] of [
      [h + 0.9, 2.3, 0.62],
      [h + 4.75, 1.85, 1.05],
    ]) {
      const u = half / length;
      if (y + tall > Math.min(...top) - 0.05) continue;
      strip(
        out,
        'wood',
        face(t - u, 0.057),
        face(t + u, 0.057),
        [y, y],
        [y + tall, y + tall],
        normal,
        timber,
      );
      strip(
        out,
        'inset',
        face(t - u * 0.86, 0.066),
        face(t + u * 0.86, 0.066),
        [y + 0.13, y + 0.13],
        [y + tall - 0.13, y + tall - 0.13],
        normal,
        inset,
      );
      if (tier > 1) {
        strip(
          out,
          'wood',
          face(t - 0.032 / length, 0.078),
          face(t + 0.032 / length, 0.078),
          [y + 0.12, y + 0.12],
          [y + tall - 0.12, y + tall - 0.12],
          normal,
          timber,
        );
        strip(
          out,
          'cornice',
          face(t - u * 1.15, 0.093),
          face(t + u * 1.15, 0.093),
          [y - 0.12, y - 0.12],
          [y + 0.01, y + 0.01],
          normal,
          white,
        );
      }
    }
  }
}
function façade(out, tier) {
  for (const [i, p] of outline.entries()) {
    const j = (i + 1) % outline.length;
    const q = outline[j];
    const floor = [foundation[i][2] - displayDatum - 0.72, foundation[j][2] - displayDatum - 0.72];
    const dx = q[0] - p[0],
      dz = q[1] - p[1];
    const way = passages.find(
      ({ minX, maxX, minZ, maxZ }) =>
        Math.max(p[0], q[0]) >= minX &&
        Math.min(p[0], q[0]) <= maxX &&
        Math.max(p[1], q[1]) >= minZ &&
        Math.min(p[1], q[1]) <= maxZ,
    );
    if (!way) {
      const t = (porchLine - p[1]) / dz;
      if (t > 0.01 && t < 0.99 && p[0] > -9 && q[0] < 0) {
        const at = [p[0] + dx * t, porchLine],
          level = floor[0] + (floor[1] - floor[0]) * t;
        exteriorWall(out, tier, p, at, [floor[0], level]);
        exteriorWall(out, tier, at, q, [level, floor[1]]);
      } else exteriorWall(out, tier, p, q, floor);
      continue;
    }
    const { minX, maxX, minZ, maxZ } = way;
    const cuts = [
      0,
      1,
      ...[minX, maxX].map((x) => (x - p[0]) / dx).filter((t) => t > 0 && t < 1),
      ...[minZ, maxZ].map((z) => (z - p[1]) / dz).filter((t) => t > 0 && t < 1),
    ].sort((a, b) => a - b);
    const point = (t) => [p[0] + dx * t, p[1] + dz * t];
    const y = (t) => floor[0] + (floor[1] - floor[0]) * t;
    for (let n = 1; n < cuts.length; n++) {
      const a = cuts[n - 1],
        b = cuts[n];
      const [x, z] = point((a + b) / 2);
      exteriorWall(
        out,
        tier,
        point(a),
        point(b),
        [y(a), y(b)],
        x > minX && x < maxX && z > minZ && z < maxZ ? way : null,
      );
    }
  }
  // Ceilings and side walls of the two covered ways.
  for (const [way, z0, z1, low] of [
    [passages[0], -10.49, -4.89, -1.3],
    [passages[1], 1.4, 7.08, 0.2],
  ]) {
    const y = way.underside;
    box(out, 'cornice', [way.minX, y, z0], [way.maxX, y + 0.27, z1], white);
    for (const x of [way.minX, way.maxX])
      box(out, 'wall', [x - 0.05, low, z0], [x + 0.05, y, z1], plaster);
  }
}
/** The north link: three bays of timber casements between white piers, the middle one open below. */
function link(out, tier) {
  if (!tier) return;
  const bays = [
    [-17.1, -14.5],
    [-14.5, -11.8],
    [-11.8, -8.4],
  ];
  for (const [F, side] of [
    [plane([0, 7.15], [1, 0]), 1],
    [plane([0, 1.25], [-1, 0]), -1],
  ])
    bays.forEach(([x0, x1], i) => {
      const [a, b] = side > 0 ? [x0 + 0.2, x1 - 0.2] : [0.2 - x1, -0.2 - x0];
      quad4(out, 'wood', F.P(a, 5.1, 0.07), F.P(b, 5.1, 0.07), F.P(b, 6, 0.07), F.P(a, 6, 0.07), rgb('6d4a3d'));
      casement(out, tier, F, a, b, 6, 8.75, 4);
      if (i !== 1) casement(out, tier, F, a, b, 2.2, 4.55, 4);
      const post = side > 0 ? x0 : -x1;
      for (const u of i === 2 ? [post] : [post, side > 0 ? x1 : -x0])
        fbox(out, 'cornice', F, u - 0.2, u + 0.2, 1.3, 9.1, 0, 0.16, white);
    });
}
/** A stepped parapet with a raised crest in the middle and higher pieces between, on a wall plane. */
function parapet(out, tier, F, u0, u1, crest) {
  fbox(out, 'cornice', F, u0, u1, CORNICE, PARAPET, -0.35, 0.04, white);
  if (!tier) return;
  const mid = (u0 + u1) / 2,
    half = (u1 - u0) / 2;
  const raise = (a, b, y) => fbox(out, 'cornice', F, a, b, PARAPET, y, -0.35, 0.04, weathered);
  for (const e of [-1, 1]) {
    const span = (a, b, y) => raise(Math.min(mid + e * a, mid + e * b), Math.max(mid + e * a, mid + e * b), y);
    span(half - 0.6, half, PARAPET + 0.22);
    span(half * 0.5, half * 0.72, PARAPET + 0.22);
    if (crest) span(1.7, 2.3, PARAPET + 0.2);
  }
  if (!crest) return raise(mid - half * 0.22, mid + half * 0.22, PARAPET + 0.25);
  raise(mid - 1.7, mid + 1.7, PARAPET + 0.35);
  const arc = (r, k, d) =>
    Array.from({ length: k + 1 }, (_, i) => {
      const a = (Math.PI * i) / k;
      return F.P(mid + Math.cos(a) * r, PARAPET + 0.35 + Math.sin(a) * r * 0.55, d);
    });
  const n = tier > 1 ? 8 : 4;
  fan(out, 'cornice', arc(1.05, n, 0.04), white);
  fan(out, 'cornice', arc(1.05, n, -0.35).reverse(), white);
  const [f, g] = [arc(1.05, n, 0.04), arc(1.05, n, -0.35)];
  for (let i = 0; i < n; i++) quad4(out, 'cornice', f[i], g[i], g[i + 1], f[i + 1], weathered);
  // The gilded arms: a rounded triangle on the crest.
  fan(
    out,
    'cornice',
    [[-1.05, 0.02], [1.05, 0.02], [0.75, 0.42], [0.3, 0.8], [0, 0.95], [-0.3, 0.8], [-0.75, 0.42]].map(([u, y]) =>
      F.P(mid + u, PARAPET - 0.1 + y, 0.07),
    ),
    gold,
  );
}
/** A sloping sun shade of masonry on small brackets. */
function shade(out, tier, F, u0, u1, y, reach) {
  quad4(out, 'cornice', F.P(u0, y - 0.45, reach), F.P(u1, y - 0.45, reach), F.P(u1, y, 0), F.P(u0, y, 0), weathered);
  quad4(out, 'cornice', F.P(u1, y - 0.5, reach), F.P(u0, y - 0.5, reach), F.P(u0, y - 0.12, 0), F.P(u1, y - 0.12, 0), white);
  if (tier < 2) return;
  const n = Math.max(1, Math.round((u1 - u0) / 1.6));
  for (let i = 0; i <= n; i++) {
    const u = u0 + 0.1 + ((u1 - u0 - 0.2) * i) / n;
    beam(out, 'cornice', F.P(u, y - 0.95, 0.03), F.P(u, y - 0.48, reach - 0.08), 0.1, 0.1, white);
  }
}
/** Casements in a timber frame: `n` lights beside each other under a transom. */
function casement(out, tier, F, u0, u1, y0, y1, n = 2) {
  quad4(out, 'wood', F.P(u0, y0, 0.05), F.P(u1, y0, 0.05), F.P(u1, y1, 0.05), F.P(u0, y1, 0.05), timber);
  if (!tier) return;
  const w = (u1 - u0 - 0.08) / n,
    rows = tier > 1 ? Math.max(1, Math.round((y1 - y0) / 1.3)) : 1,
    h = (y1 - y0 - 0.08) / rows;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows; j++) {
      const [a, b] = [u0 + 0.08 + i * w, u0 + (i + 1) * w],
        [c, d] = [y0 + 0.08 + j * h, y0 + (j + 1) * h];
      quad4(out, 'inset', F.P(a, c, 0.065), F.P(b, c, 0.065), F.P(b, d, 0.065), F.P(a, d, 0.065), inset);
    }
}
/** The white west front: two storeys behind a stepped parapet, and the square porch before its door. */
function entry(out, tier) {
  const { z, west, x0, x1, axis, floor } = FRONT;
  const W = plane([axis, z], [1, 0]),
    N = plane([x0, porchLine], [0, 1]),
    S = plane([x1, z], [0, -1]);
  const [u0, u1] = [x0 - axis, x1 - axis],
    depth = z - porchLine;
  quad4(out, 'cornice', [x0, CORNICE, z], [x1, CORNICE, z], [x1, CORNICE, porchLine - 0.5], [x0, CORNICE, porchLine - 0.5], weathered);
  parapet(out, tier, W, u0, u1, true);
  parapet(out, tier, N, 0, depth, false);
  parapet(out, tier, S, 0, depth, false);
  if (tier) {
    // Cornices, corner piers, sun shades and windows of the three free sides.
    for (const [F, a, b] of [
      [W, u0, u1],
      [N, 0, depth],
      [S, 0, depth],
    ]) {
      fbox(out, 'cornice', F, a - 0.16, b + 0.16, CORNICE - 0.2, CORNICE, 0, 0.16, white, { bottom: true });
      fbox(out, 'cornice', F, a - 0.12, b + 0.12, MID - 0.3, MID, 0, 0.12, white, { bottom: true });
      for (const [e, f] of [
        [a, a + 0.75],
        [b - 0.75, b],
      ])
        for (const [y, Y] of [
          [1.75, MID - 0.3],
          [MID, CORNICE - 0.2],
        ])
          fbox(out, 'cornice', F, e, f, y, Y, 0, 0.06, white);
    }
    shade(out, tier, W, -5.4, 5.35, 9.2, 0.75);
    casement(out, tier, W, -0.88, 0.88, 6.1, 8.35, 3);
    for (const e of [-1, 1])
      for (const u of [2.62, 4.62]) casement(out, tier, W, e * u - 0.42, e * u + 0.42, 6.1, 8.35, 1);
    for (const u of [-4.7, 4.6]) casement(out, tier, W, u - 0.55, u + 0.55, 2.3, 4.5, 2);
    for (const F of [N, S]) {
      const u = F === N ? 3.7 : depth - 3.7;
      casement(out, tier, F, u - 0.82, u + 0.82, 4.75, 8.95, 2);
      shade(out, tier, F, u - 1.25, u + 1.25, 9.4, 0.6);
    }
  }
  // The porch: four corner piers, two round columns, a deep beam and a terrace with a panelled wall.
  const p = 3.35,
    under = 4.6,
    top = 5.55,
    wall = 6.45;
  const P = plane([axis, west], [1, 0]);
  abox(out, 'base', [axis - p, -0.6, z], [axis + p, floor, west], stone, { bottom: false });
  quad4(out, 'wall', W.P(-p, floor, 0.03), W.P(p, floor, 0.03), W.P(p, under, 0.03), W.P(-p, under, 0.03), yellow);
  quad4(out, 'wall', W.P(-p, under, 0), W.P(p, under, 0), W.P(p, CORNICE, 0), W.P(-p, CORNICE, 0), plaster);
  if (tier) {
    quad4(out, 'wood', W.P(-0.95, floor, 0.06), W.P(0.95, floor, 0.06), W.P(0.95, 4.15, 0.06), W.P(-0.95, 4.15, 0.06), timber);
    quad4(out, 'inset', W.P(-0.8, floor, 0.08), W.P(0.8, floor, 0.08), W.P(0.8, 4, 0.08), W.P(-0.8, 4, 0.08), dark);
  }
  for (const e of [-1, 1]) {
    const pier = (d0, d1) =>
      fbox(out, 'wall', P, Math.min(e * p, e * (p - 1.12)), Math.max(e * p, e * (p - 1.12)), floor, under, d0, d1, plaster);
    pier(-1, 0);
    pier(z - west, z - west + 1.5);
    if (tier) {
      const [a, b] = [Math.min(e * (p + 0.07), e * (p - 1.19)), Math.max(e * (p + 0.07), e * (p - 1.19))];
      fbox(out, 'cornice', P, a, b, floor, floor + 0.62, -1.07, 0.07, white);
    }
    const n = tier > 1 ? 14 : tier ? 8 : 4;
    const c = P.P(e * 1.31, 0, -0.5);
    const ring = (y, r) => radialRing(y, r, r, n, [c[0], c[2]]);
    if (tier) {
      loft(out, 'cornice', [ring(floor, 0.42), ring(floor + 0.2, 0.42), ring(floor + 0.28, 0.32), ring(under - 0.34, 0.27), ring(under - 0.26, 0.36), ring(under - 0.16, 0.36)], white);
      fbox(out, 'cornice', P, e * 1.31 - 0.4, e * 1.31 + 0.4, under - 0.16, under, -0.9, -0.1, white, { bottom: true });
    } else loft(out, 'cornice', [ring(floor, 0.32), ring(under, 0.3)], white, { cap: false });
  }
  const slab = (grow, y, Y, color) =>
    abox(out, 'cornice', [axis - p - grow, y, z], [axis + p + grow, Y, west + grow], color);
  slab(0, under, top - 0.18, white);
  slab(0.18, top - 0.18, top, weathered);
  const rail = (F, a, b) => fbox(out, 'cornice', F, a, b, top, wall, -0.25, 0, white);
  rail(P, -p, p);
  rail(plane([axis - p, z], [0, 1]), 0, west - z);
  rail(plane([axis + p, west], [0, -1]), 0, west - z);
  if (tier > 1)
    for (const [F, a, b, k] of [
      [P, -p, p, 3],
      [plane([axis - p, z], [0, 1]), 0, west - z, 3],
      [plane([axis + p, west], [0, -1]), 0, west - z, 3],
    ])
      for (let i = 0; i < k; i++) {
        const w = (b - a) / k,
          [c, d] = [a + i * w + 0.35, a + (i + 1) * w - 0.35];
        quad4(out, 'cornice', F.P(c, top + 0.2, 0.012), F.P(d, top + 0.2, 0.012), F.P(d, wall - 0.2, 0.012), F.P(c, wall - 0.2, 0.012), weathered);
      }
  // The top of the great stair, with its dark strip in the middle.
  for (let i = 0; i < 6; i++) {
    const d = i * 0.2,
      y = floor - 0.02 - i * 0.18;
    fbox(out, 'base', P, -3.2, 3.2, -0.71, y, d - 0.04, d + 0.2, redSteps);
    if (tier) fbox(out, 'base', P, -0.85, 0.85, y, y + 0.015, d, d + 0.205, darkStripe);
  }
}
/** The brick stair tower in the corner north of the front, with its gallery and round windows. */
function tower(out, tier) {
  const [x0, x1, z0, z1] = [-11.6, -9.2, 7.0, 9.6];
  const N = plane([x0, z0], [0, 1]),
    W = plane([x0, z1], [1, 0]),
    S = plane([x1, z1], [0, -1]);
  const wide = z1 - z0;
  abox(out, 'base', [x0 - 0.06, -0.2, z0], [x1 + 0.06, 1.85, z1 + 0.06], weathered, { bottom: false });
  abox(out, 'brick', [x0, 1.85, z0], [x1, 12.2, z1], brick, { bottom: false });
  const o = 0.95,
    [e, y] = [12.1, 13.3];
  const low = [
    [x0 - o, e, z0 - o],
    [x0 - o, e, z1 + o],
    [x1 + o, e, z1 + o],
    [x1 + o, e, z0 - o],
  ];
  const tip = [(x0 + x1) / 2, y, (z0 + z1) / 2];
  low.forEach((a, i) => tri(out, 'clay', a, low[(i + 1) % 4], tip, terra));
  fan(out, 'wood', [...low].reverse(), dark);
  if (!tier) return;
  abox(out, 'wood', [x0 - 0.45, 9.45, z0], [x1 + 0.45, 9.6, z1 + 0.45], hipCap);
  for (const [F, w] of [
    [N, wide],
    [W, x1 - x0],
    [S, wide],
  ]) {
    const u = w / 2;
    for (const [a, b] of [
      [3.2, 4.9],
      [6.7, 8.4],
    ])
      quad4(out, 'inset', F.P(u - 0.24, a, 0.02), F.P(u + 0.24, a, 0.02), F.P(u + 0.24, b, 0.02), F.P(u - 0.24, b, 0.02), dark);
    fbox(out, 'cornice', F, u - 0.42, u + 0.42, 9.95, 10.8, 0, 0.03, white);
    const n = tier > 1 ? 12 : 6;
    fan(out, 'inset', Array.from({ length: n }, (_, i) => F.P(u + 0.27 * Math.cos((2 * Math.PI * i) / n), 10.38 + 0.27 * Math.sin((2 * Math.PI * i) / n), 0.045)), dark);
    if (tier < 2) continue;
    for (const h of [10.05, 10.5]) beam(out, 'wood', F.P(-0.42, h, 0.42), F.P(w + 0.42, h, 0.42), 0.05, 0.05, dark);
    for (const v of [-0.42, u, w + 0.42]) beam(out, 'wood', F.P(v, 9.6, 0.42), F.P(v, 10.5, 0.42), 0.05, 0.05, dark);
  }
}
function cap(out) {
  for (const ring of floorPlan) {
    const parts = earcut(ring.flat());
    for (let i = 0; i < parts.length; i += 3) {
      const coords = parts.slice(i, i + 3).map((n) => ring[n]);
      const points = coords.map(([x, z]) => [x, baseY(x) - 0.019, z]);
      out.addTriangle('base', 'palette:#fff', points, [0, 1, 0], coords, stone);
    }
  }
}
function build(out, tier) {
  cap(out);
  façade(out, tier);
  wings(out, tier);
  entry(out, tier);
  link(out, tier);
  tower(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -4 });
export const buildStreet = outward((out) => build(out, 2), { grade: -4 });
export const buildCloseup = buildStreet;
