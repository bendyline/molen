/**
 * Museum of Anthropology, University of British Columbia, Vancouver (Arthur Erickson, 1976; rebuilt hall 2024): the Great Hall, six
 * concrete frames of post and beam that grow taller and narrower toward the pool, their beams open channels that run out past the posts,
 * with walls of glass between them and curved skylights on top; behind it the low flat galleries, the three stepped beams of the south
 * gallery, and the entrance under three more frames on the land side.
 *
 * Frame (footprint.json): the origin is the middle of the building, +Z looks out of the Great Hall over the pool (west-north-west), +X runs
 * south along the cliff. Heights are those of the public lidar survey of 2016, metres over 70 m (`L`); `y()` turns them into the model's,
 * whose Y = 0 is the floor of the Great Hall. The ground rises 5.3 m to the entrance behind.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'gravel', roughness: 0.96 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
};
const CON = rgb('c3baa8'),
  LIT = rgb('cfc7b6'),
  SHADE = rgb('8f887b'),
  DEEP = rgb('55514a'),
  ROOF = rgb('a09b91'),
  PAVE = rgb('b9b3a6'),
  GLASS = rgb('4b5d63'),
  INNER = rgb('7c8582'),
  JOINT = rgb('8a999b'),
  SKY = rgb('4e5a60');
const OVER = ['glass'];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

const y = (L) => L + 0.6;
const BACK = 5.3;
const F = facade([0, 0], [1, 0]);
/** Walls that stand on the ground: a box from `foot` up, its roof a little under the rim. */
function block(out, [x0, z0, x1, z1], top, detail, { foot = -1.6, rim = 0.35, color = CON, band = 1.5 } = {}) {
  extrude(out, 'concrete', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], foot, top, color, { topSlot: 'roof', topColor: ROOF });
  if (detail < 2 || !rim) return;
  // The rim round the roof, and the band of a deep fascia with the shadow line below it.
  const w = 0.35,
    q = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  for (const [a, b, c, d] of [[x0, z0, x1, z0 + w], [x0, z1 - w, x1, z1], [x0, z0 + w, x0 + w, z1 - w], [x1 - w, z0 + w, x1, z1 - w]]) abox(out, 'concrete', [a, top - 0.02, b], [c, top + rim, d], LIT, { bottom: false });
  if (!band) return;
  const r = outwardRing(q);
  for (let i = 0; i < 4; i++) {
    const f = wallFace(r[i], r[(i + 1) % 4]);
    flat(out, 'concrete', f, 0, f.length, top - band - 0.14, top - band, 0.06, SHADE);
    if (detail < 3) continue;
    const n = Math.round(f.length / 5.4);
    for (let k = 1; k < n; k++) flat(out, 'concrete', f, (f.length * k) / n - 0.05, (f.length * k) / n + 0.05, foot, top - band - 0.14, 0.05, SHADE);
  }
}

const H = 2.1; // height of a beam
const DEEPTH = 2; // its depth front to back
/**
 * One beam: an open channel upside down, its ends and its underside open. It runs from a to b, its front face at z; `s` is the side it
 * looks to (1 = +Z).
 */
function beamOf(out, a, b, z, top, detail, { s = 1, h = H, deep = DEEPTH } = {}) {
  const [zf, zb] = s > 0 ? [z - deep, z] : [z, z + deep];
  if (detail < 2) return abox(out, 'concrete', [a, top - h, zf], [b, top, zb], LIT);
  const t = 0.26;
  abox(out, 'concrete', [a, top - h, zb - t], [b, top, zb], s > 0 ? LIT : CON);
  abox(out, 'concrete', [a, top - h, zf], [b, top, zf + t], s > 0 ? CON : LIT);
  abox(out, 'concrete', [a, top - t, zf + t], [b, top, zb - t], CON);
  // The shadow inside the open ends.
  for (const [x, d] of [[a + 2.6, -1], [b - 2.6, 1]]) {
    const p = [[x, top - h + 0.05, zf + t], [x, top - h + 0.05, zb - t], [x, top - t, zb - t], [x, top - t, zf + t]];
    quad4(out, 'concrete', ...(d < 0 ? p : p.reverse()), DEEP);
  }
}

/** The six frames of the Great Hall, front first: front face z, ends of the beam, top. */
const FRAMES = [
  [48.8, 30.8, 49.8, 15.5],
  [45.5, 27.1, 53.2, 14.2],
  [42.2, 23.2, 56.7, 12.9],
  [38.9, 19.5, 60.8, 11.5],
  [35.6, 16, 64.6, 10],
  [32.3, 12.6, 67.5, 8.6],
].map(([z, a, b, L]) => ({ z, a, b, top: y(L) }));
const POST = [3.2, 4.4];

function hall(out, detail) {
  const G = 0.9; // the glass stands this far behind the front of the beams
  FRAMES.forEach(({ z, a, b, top }, k) => {
    beamOf(out, a, b, z, top, detail);
    for (const [p, q] of [[a + POST[0], a + POST[1]], [b - POST[1], b - POST[0]]]) abox(out, 'concrete', [p, -1.6, z - DEEPTH + 0.3], [q, detail < 2 ? top - H + 0.02 : top - 0.3, z - 0.32], CON, { bottom: false });
    const next = FRAMES[k + 1];
    const end = next ? next.z - G : 29.6;
    const [p, q] = [a + POST[1] - 0.3, b - POST[1] + 0.3];
    // The glass box between this frame and the next one.
    const roof = top - 0.32;
    const f = facade([0, z - G], [1, 0]);
    flat(out, 'glass', f, p, q, -1.2, roof, 0, GLASS);
    for (const [x, d] of [[p, -1], [q, 1]]) {
      const low = next ? next.top - 0.2 : 7.9;
      const w = [[x, -1.2, end], [x, -1.2, z - G], [x, roof, z - G], [x, roof, z - DEEPTH], [x, low, end]];
      fan(out, 'glass', d < 0 ? w : w.slice().reverse(), GLASS);
    }
    // The curved skylight down to the next beam.
    if (next) {
      const [z0, z1] = [z - DEEPTH + 0.05, next.z - 0.05],
        [y0, y1] = [top - 0.5, next.top - 0.12],
        n = [1, 1, 3, 6][detail];
      const at = (t) => [z0 + (z1 - z0) * t, y0 + (y1 - y0) * t * t + 0.25 * Math.sin(Math.PI * t)];
      for (let i = 0; i < n; i++) {
        const [u, v] = at(i / n),
          [U, V] = at((i + 1) / n);
        quad4(out, 'glass', [p - 0.6, V, U], [p - 0.6, v, u], [q + 0.6, v, u], [q + 0.6, V, U], SKY);
      }
      if (detail > 1) for (const [x, d] of [[p - 0.6, -1], [q + 0.6, 1]]) {
        const w = [[x, y1 - 0.4, z1], [x, y1 - 0.4, z0], ...Array.from({ length: n + 1 }, (_, i) => [x, at(i / n)[1], at(i / n)[0]])];
        fan(out, 'glass', d < 0 ? w.slice().reverse() : w, SKY);
      }
    }
    if (detail < 2) return;
    // The beams farther in, seen through the glass, and the joints of the panes.
    const inner = k ? [[a + POST[1], FRAMES[k - 1].a + POST[0] + 0.2], [FRAMES[k - 1].b - POST[0] - 0.2, b - POST[1]]] : [[a + POST[1], b - POST[1]]];
    for (const [u, v] of inner) {
      for (const g of FRAMES.slice(k + 1)) flat(out, 'glass', f, u, v, g.top - H + 0.5, g.top - 0.35, 0.05, INNER);
      if (detail < 3) continue;
      const n = k ? 1 : 3;
      for (let i = 1; i < n; i++) flat(out, 'glass', f, u + ((v - u) * i) / n - 0.05, u + ((v - u) * i) / n + 0.05, 3.2, top - H, 0.09, JOINT);
      for (let h = 5.4; h < top - H - 0.4; h += 2.45) flat(out, 'glass', f, u, v, h - 0.05, h + 0.05, 0.09, JOINT);
    }
  });
  // The rail between the two front posts, and the doors under it.
  const { a, b, z } = FRAMES[0];
  abox(out, 'concrete', [a + POST[1], 2.65, z - 1.3], [b - POST[1], 3.1, z - 0.5], CON);
  if (detail > 2) for (let i = 1; i < 6; i++) flat(out, 'glass', facade([0, z - 0.9], [1, 0]), a + 4.4 + (10.2 * i) / 6 - 0.06, a + 4.4 + (10.2 * i) / 6 + 0.06, 0, 2.65, 0.06, DEEP);
}

/** The south gallery: three steps down toward the pool, each under a beam that runs out at both ends. */
function south(out, detail) {
  for (const [z0, z1, L, a, b] of [
    [-7.6, 0.8, 15, 50, 70.6],
    [0.7, 7, 12.8, 49.6, 71],
    [6.9, 13.2, 9.5, 49, 71.2],
  ]) {
    block(out, [a + 1.8, z0, b - 1.8, z1 - 0.6], y(L) - 0.25, detail, { rim: 0, band: 0 });
    beamOf(out, a - 0.6, b, z1, y(L), detail, { deep: 1.6 });
    if (detail > 1) abox(out, 'concrete', [a + 1.8, y(L) - 0.3, z0], [b - 1.8, y(L) + 0.1, z0 + 0.5], LIT, { bottom: false });
  }
  block(out, [50, 13.1, 67.4, 19], y(5.4), detail, { band: 0 });
  if (detail > 1) flat(out, 'glass', facade([0, 19], [1, 0]), 53, 64.4, 0.4, 3.4, 0.05, GLASS);
}

/** The way in on the land side: three frames, each lower than the one before it, and the doors behind them. */
function entrance(out, detail) {
  const [a, b] = [33.4, 47.2];
  for (const [z, L] of [[-31, 11.4], [-27.6, 10], [-24.6, 8.9]]) {
    beamOf(out, a, b, z, y(L), detail, { s: -1, deep: 1.6 });
    for (const [p, q] of [[a + 3.2, a + 4.4], [b - 4.4, b - 3.2]]) abox(out, 'concrete', [p, 3.4, z + 0.24], [q, y(L) - (detail < 2 ? H - 0.02 : 0.3), z + 1.36], CON, { bottom: false });
  }
  block(out, [18, -25.4, 33.6, -8], y(8.2), detail, { foot: 3.4 });
  block(out, [47, -23.4, 50, -8], y(7.6), detail, { foot: 3.4, band: 0 });
  block(out, [33.5, -22.8, 47.1, -8], y(7.7), detail, { foot: 3.4, band: 0 });
  abox(out, 'concrete', [36, 3.4, -32.4], [44.6, BACK + 0.35, -22.7], PAVE, { bottom: false });
  if (detail < 1) return;
  const f = facade([44, -22.8], [-1, 0]);
  flat(out, 'glass', f, 0.6, 6.8, BACK + 0.35, y(6.7), 0.06, GLASS);
  if (detail > 2) for (const u of [2.1, 3.7, 5.3]) flat(out, 'glass', f, u - 0.07, u + 0.07, BACK + 0.35, y(6.7), 0.1, DEEP);
}

function build(out, detail) {
  hall(out, detail);
  // Between the hall and the galleries.
  block(out, [16.4, 19.4, 64.4, 30], y(6.6), detail, { band: 0, rim: 0 });
  block(out, [26, 19.4, 54, 29.8], y(7.3), detail, { band: 1.2 });
  block(out, [54, 19.5, 63, 29.9], y(7.3), detail, { band: 1.2 });
  block(out, [0, 18.8, 26.1, 30.2], y(6.4), detail);
  block(out, [-18.1, 18.8, 0.1, 29.8], y(4.6), detail, { band: 1.2 });
  block(out, [-18.1, 29.7, 16.5, 36.8], y(4.9), detail, { band: 1.2 });
  // The long low galleries with the raised strip of the skylit passage in front of them.
  block(out, [-49.4, -8, 30.8, 12.6], y(5.1), detail, { band: 1.2 });
  block(out, [-43, 12.5, 50.2, 18.9], y(5.7), detail, { band: 1.2 });
  // The ramp down to the hall, under four beams.
  block(out, [30.7, -8.1, 50, 12.6], y(6.7), detail, { rim: 0, band: 0 });
  for (const [z, L] of [[-6.4, 9], [-1.4, 8.3], [3.4, 7.7], [8.2, 7.3], [12.8, 7]]) beamOf(out, 31.2, 49.8, z, y(L), Math.min(detail, 1), { h: y(L) - y(6.7) + 0.3, deep: 1.7 });
  // The galleries behind, the sunken yard among them and the court beside the shop.
  block(out, [-70.8, -49, 3, -28.8], y(9), detail);
  block(out, [-59.5, -28.9, 18.1, -24.6], y(8.8), detail);
  block(out, [-26.6, -24.7, 18.1, -7.9], y(8.2), detail);
  block(out, [-59.5, -24.7, -26.5, -7.7], y(4.8), detail, { band: 0 });
  abox(out, 'roof', [-26.8, y(8.6), -29.4], [-16, y(10.2), -23], SHADE, { bottom: false });
  abox(out, 'concrete', [2.9, 3.4, -49], [18, BACK + 0.35, -28.7], PAVE, { bottom: false });
  abox(out, 'concrete', [17.5, 3.4, -49], [18, y(5.9), -28.7], CON, { bottom: false });
  abox(out, 'concrete', [2.9, 3.4, -49], [17.6, y(5.6), -48.5], CON, { bottom: false });
  if (detail > 0) {
    flat(out, 'glass', facade([3, -29], [0, -1]), 1.5, 18.6, BACK + 0.4, y(7.4), 0.06, GLASS);
    flat(out, 'glass', facade([17, -28.9], [-1, 0]), 0.6, 13, BACK + 0.4, y(7.2), 0.06, GLASS);
    // Lights along the land side and the yard, estimated.
    const land = facade([2, -49], [-1, 0]);
    for (let i = 0; i < 6; i++) flat(out, 'glass', land, 6 + i * 11, 12.4 + i * 11, y(5.6), y(7), 0.07, GLASS);
    flat(out, 'glass', facade([-59.5, -8], [0, 1]), -14.6, -2, 0.4, 3, 0.06, GLASS);
    flat(out, 'glass', facade([-49.4, -6], [0, 1]), 0, 16, 0.4, 3.2, 0.06, GLASS);
  }
  if (detail > 2) {
    // Joints of the panes round the court.
    for (let i = 1; i < 7; i++) flat(out, 'glass', facade([3, -29], [0, -1]), 1.5 + i * 2.44 - 0.06, 1.5 + i * 2.44 + 0.06, BACK + 0.4, y(7.4), 0.1, DEEP);
    for (let i = 1; i < 5; i++) flat(out, 'glass', facade([17, -28.9], [-1, 0]), 0.6 + i * 2.48 - 0.06, 0.6 + i * 2.48 + 0.06, BACK + 0.4, y(7.2), 0.1, DEEP);
    for (const [x0, z0, x1, z1, L] of [[-45, -44, -38, -39, 9], [-12, -42, -6, -36, 9], [2, -20, 8, -14, 8.2], [-36, -2, -30, 4, 5.1]]) abox(out, 'roof', [x0, y(L), z0], [x1, y(L) + 1.1, z1], SHADE, { bottom: false });
  }
  south(out, detail);
  entrance(out, detail);
}
const skyline = (out) => build(out, 0);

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

