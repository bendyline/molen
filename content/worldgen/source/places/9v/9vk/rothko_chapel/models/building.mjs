/**
 * Rothko Chapel, Houston, Texas (Philip Johnson, then Howard Barnstone and Eugene Aubry, 1971; skylight of 2020).
 *
 * A windowless octagon of rose-buff brick with a short wing on each main side, a black steel canopy over the only
 * door, a wide low skylight over the paintings inside, and to the south the paved court with its long reflecting pool.
 *
 * Frame: +Z is south, toward the pool; the origin lies between the chapel and the pool, in the middle of the ground the
 * model covers (the World keeps the houses it invents along streets out of that rectangle). Y = 0 is the lawn, 15.4 m
 * above sea level. Plan from OpenStreetMap, heights from USGS lidar (2018).
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  paving: { slot: 'trim', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};

const BRICK = rgb('d2ab97'),
  SPLAY = rgb('c59f8b');
const BLACK = rgb('26262a'),
  ROOF = rgb('dfded8'),
  LAMP = rgb('77797a'),
  COPING = rgb('b3a89c');
const SKYLIGHT = rgb('a9c0bd'),
  WATER = rgb('2f423d'),
  DARK = rgb('17181a');
const PAVING = rgb('bfae9c'),
  WALK = rgb('c4baa9'),
  RIM = rgb('d8d2c6');

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

const TOP = 7.8;
// The octagon with its four wings, from the south front round by the east.
const PLAN = outwardRing([[-4.8, 12.7], [4.8, 12.7], [4.8, 7.9], [7.75, 4.9], [10.5, 4.9], [10.5, -4.7], [7.75, -4.7], [4.8, -7.7], [4.8, -10.3], [-4.6, -10.3], [-4.6, -7.7], [-7.6, -4.8], [-10.3, -4.8], [-10.3, 4.8], [-7.7, 4.8], [-4.8, 7.9]]);
const SOUTH = facade([0, 12.7], [1, 0]),
  WEST = facade([-10.3, 0], [0, 1]);

/** The run of a wall ring moved `d` metres inward. */
function inset(ring, d) {
  return ring.map((p, i) => {
    const a = wallFace(ring[(i + ring.length - 1) % ring.length], p),
      b = wallFace(p, ring[(i + 1) % ring.length]);
    const [m, n] = [a.normal, b.normal],
      k = 1 + m[0] * n[0] + m[1] * n[1];
    return [p[0] - ((m[0] + n[0]) * d) / k, p[1] - ((m[1] + n[1]) * d) / k];
  });
}

function chapel(out, detail) {
  extrude(out, 'brick', PLAN, -1.2, TOP, BRICK, { topSlot: 'trim', topColor: COPING });
  extrude(out, 'trim', inset(PLAN, 0.4), TOP - 0.2, TOP + 0.06, ROOF);
  // Skylight: an octagonal lantern so flat that only the air sees it.
  const n = 8,
    turn = Math.PI / 8,
    c = [0, -0.3];
  lathe(out, 'trim', c, [[TOP, 3.75, 3.75], [TOP + 0.35, 3.75, 3.75]], n, ROOF, { rotation: turn });
  lathe(out, 'glass', c, [[TOP + 0.36, 3.45, 3.45], [TOP + 1.15, 0.5, 0.5]], n, SKYLIGHT, { rotation: turn });
  if (detail > 1)
    for (let i = 0; i < n; i++) {
      const a = turn + (i / n) * 2 * Math.PI;
      const at = (r, y) => [c[0] + r * Math.cos(a), y, c[1] + r * Math.sin(a)];
      beam(out, 'trim', at(3.5, TOP + 0.4), at(0.4, TOP + 1.22), 0.12, 0.1, ROOF);
    }
  // The tall door on the west by which the paintings came in.
  if (detail) flat(out, 'glass', WEST, -0.4, 1.7, 0, 3.8, 0.06, DARK);
  if (detail > 1) ringRect(out, WEST, -0.4, 1.7, 0, 3.8, 0.1, BLACK);
  porch(out, detail);
  if (detail < 2) return;
  // Floodlights on arms over the parapet.
  for (const [F, u] of [[SOUTH, -2], [SOUTH, 1.7], [WEST, 0.5], [facade([10.5, 0], [0, -1]), 0], [facade([0, -10.3], [-1, 0]), 0]]) {
    beam(out, 'trim', F.P(u, TOP + 0.05, -0.8), F.P(u, TOP + 0.62, 1.5), 0.07, 0.07, LAMP);
    const [x, , z] = F.P(u, 0, 1.62);
    lathe(out, 'trim', [x, z], [[TOP + 0.35, 0.16, 0.16], [TOP + 0.85, 0.2, 0.2]], detail > 2 ? 10 : 6, LAMP, { capBottom: true });
  }
}

/** A thin frame round a rectangle on a wall. */
function ringRect(out, F, a, b, y, Y, d, color) {
  const w = 0.1;
  fbox(out, 'trim', F, a - w, a, y, Y + w, 0, d, color);
  fbox(out, 'trim', F, b, b + w, y, Y + w, 0, d, color);
  fbox(out, 'trim', F, a, b, Y, Y + w, 0, d, color, { bottom: true });
}

/** The entrance: two splayed brick cheeks under a black canopy of the same shape, black doors between them. */
function porch(out, detail) {
  const reach = 1.35,
    y = 2.45,
    Y = 2.9;
  const at = (u, d) => SOUTH.P(u, 0, d).filter((_, i) => i !== 1);
  if (!detail) {
    fbox(out, 'trim', SOUTH, -2.4, 2.4, -1, Y, 0, 1.1, BLACK);
    return;
  }
  for (const s of [-1, 1]) {
    const ring = [at(s * 2.35, -0.1), at(s * 1.55, reach - 0.2), at(s * 1.35, reach - 0.2), at(s * 1.35, -0.1)];
    extrude(out, 'brick', ring, -1.2, y + 0.02, SPLAY);
  }
  extrude(out, 'trim', [at(-2.85, -0.05), at(2.85, -0.05), at(1.9, reach + 0.1), at(-1.9, reach + 0.1)], y, Y, BLACK, { bottom: true });
  flat(out, 'glass', SOUTH, -1.36, 1.36, 0, y, 0.05, DARK);
  if (detail < 2) return;
  for (const s of [-1, 1]) fbox(out, 'trim', SOUTH, s < 0 ? -0.95 : 0.03, s < 0 ? -0.03 : 0.95, 0.3, 2.1, 0.05, 0.12, BLACK);
  if (detail > 2) for (const s of [-1, 1]) fbox(out, 'trim', SOUTH, s * 0.12 - 0.02, s * 0.12 + 0.02, 1, 1.5, 0.12, 0.2, LAMP);
}

/** The paved court and the pool; the stone at its far end is the empty base of the sculpture. */
function court(out, detail) {
  const [x0, x1, z0, z1] = [-5.5, 6.1, 37, 55.5],
    y = 0.3;
  const paved = [[-4.6, 12.6], [5.4, 12.6], [5.8, 24.6], [9.2, 24.6], [9.2, 59], [-8.6, 59], [-8.6, 24.6], [-6, 24.6]];
  const pool = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  extrude(out, 'paving', paved, -0.7, y, PAVING, detail ? { holes: [pool] } : {});
  quad4(out, 'glass', [x0, detail ? 0.12 : 0.36, z1], [x1, detail ? 0.12 : 0.36, z1], [x1, detail ? 0.12 : 0.36, z0], [x0, detail ? 0.12 : 0.36, z0], WATER);
  if (!detail) return;
  for (const [a, b] of [[[x0 - 0.3, z0 - 0.3], [x1 + 0.3, z0]], [[x0 - 0.3, z1], [x1 + 0.3, z1 + 0.3]], [[x0 - 0.3, z0], [x0, z1]], [[x1, z0], [x1 + 0.3, z1]]]) abox(out, 'paving', [a[0], -0.6, a[1]], [b[0], y + 0.08, b[1]], RIM, { bottom: false });
  abox(out, 'trim', [-1.4, 0, 49.6], [2, 0.42, 53], rgb('6d5f57'), { bottom: false });
  if (detail < 2) return;
  // Joints of the exposed-aggregate slabs.
  for (const z of [18.5, 24.6, 30.8]) quad4(out, 'paving', [z > 24 ? -8.6 : -5.2, y + 0.03, z + 0.06], [z > 24 ? 9.2 : 5.6, y + 0.03, z + 0.06], [z > 24 ? 9.2 : 5.6, y + 0.03, z - 0.06], [z > 24 ? -8.6 : -5.2, y + 0.03, z - 0.06], COPING);
  for (const x of [-1.8, 2.4]) quad4(out, 'paving', [x - 0.06, y + 0.03, 36.7], [x + 0.06, y + 0.03, 36.7], [x + 0.06, y + 0.03, 14.2], [x - 0.06, y + 0.03, 14.2], COPING);
}

const skyline = (out) => build(out, 0);

/** Everything above is drawn about the middle of the octagon; the model's own origin is the middle of its whole ground. */
const [OX, OZ] = [-12.85, -24.35];
const moved = (out) => {
  const p3 = ([x, y, z]) => [x + OX, y, z + OZ],
    p2 = ([x, z]) => [x + OX, z + OZ];
  const to = {};
  for (const how of ['addQuad', 'addTriangle', 'addConvexPolygon']) to[how] = (slot, ref, points, ...rest) => out[how](slot, ref, points.map(p3), ...rest);
  to.addCap = (slot, ref, outer, holes, ...rest) => out.addCap(slot, ref, outer.map(p2), holes.map((h) => h.map(p2)), ...rest);
  return to;
};

function build(out, detail) {
  const to = moved(out);
  chapel(to, detail);
  court(to, detail);
  // The walk from the court to the street on the east.
  extrude(to, 'paving', [[9.2, 22.7], [35.9, 22.7], [35.9, 25], [9.2, 25]], -0.7, 0.3, WALK);
}

const OVER = ['brick', 'paving', 'trim', 'glass'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

