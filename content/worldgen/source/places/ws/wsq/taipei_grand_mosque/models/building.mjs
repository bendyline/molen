/**
 * Taipei Grand Mosque (1960, Yang Cho-cheng): a grey prayer hall behind two square towers with broad
 * canopies of red diamonds and small gilt domes, a three-arched porch between them, one-storey arcaded
 * wings, two round minarets with red necks and grey onion tops, and a wide pointed dome on the hall.
 *
 * Frame (footprint.json): the origin lies on the axis in the plane of the canopies' front edges, which is
 * where the map draws the front; +Z looks out over Xinsheng South Road (east), +X is the viewer's right
 * (north). Y = 0 is the court, FLOOR the raised floor. Measures come from two photographs solved together
 * with the minarets held at their published 20 m. Towers, gate and porch are drawn in a frame of their own
 * (origin in the tower walls, 1 / K of its size); `front` sets them to size and place.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { extrude, facade, fan, fbox, lathe, opening, outwardRing, quad4, rgb, roundArch, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  paint: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.85 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  brass: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const GREY = rgb('a6a7a3'),
  WORN = rgb('8f908c'),
  EDGE = rgb('86857f'),
  FRAME = rgb('b0b0a9'),
  JOINT = rgb('83847f'),
  SCREEN = rgb('e3e5e1'),
  SCREEN_FAR = rgb('b9bbb8'),
  HOLE = rgb('43474a'),
  BAND = rgb('6f645c'),
  BAND_FAR = rgb('8a7468'),
  PINK = rgb('c2ae9f'),
  WINE = rgb('5f3134'),
  RED = rgb('732d2d'),
  FASCIA = rgb('d0d0c8'),
  TAN = rgb('958572'),
  VERDIGRIS = rgb('a4bfb2'),
  GILT = rgb('d6caa8'),
  GILT_2 = rgb('ddd3b5'),
  GILT_SEAM = rgb('a18c62'),
  BRASS = rgb('b3a27c'),
  PATINA = rgb('5f8579'),
  NECK = rgb('653a35'),
  ONION = rgb('a3a5a3'),
  ROOF = rgb('93938d'),
  WHITE = rgb('d6d7d2'),
  VOID = rgb('2d2f30'),
  GREEN = rgb('1f6b45'),
  GOLD = rgb('d9b64c'),
  STEP = rgb('9b9a93'),
  LATTICE = rgb('6d6761');

const BASE = -2.5,
  FLOOR = 0.8,
  IN = 4.65,
  OUT = 9.25,
  MID = (IN + OUT) / 2,
  RECESS = -1.8,
  PX = 5.16,
  PZ = 6.1,
  PORCH = 5.85;
/** Size and place of the front's own frame, and its measures on the map's. */
const K = 0.88,
  SHIFT = -0.98,
  X_IN = IN * K,
  X_OUT = OUT * K,
  Z_RECESS = RECESS * K + SHIFT;
const BACK = -4.6,
  HALL = 10.95,
  WING = 5.98,
  PAV = 18.45,
  PAV_Z = -2.85;
/** Arch centres of a wing, from the tower outwards. */
const ARCHES = [9.76, 11.68, 13.6, 15.52, 17.44];
/** Draws in the front's own frame. */
const front = (out) => {
  const X = (x) => x * K,
    Y = (y) => (y > FLOOR ? FLOOR + (y - FLOOR) * K : y),
    Z = (z) => z * K + SHIFT,
    all = (points) => points.map(([x, y, z]) => [X(x), Y(y), Z(z)]),
    flat = (ring) => ring.map(([x, z]) => [X(x), Z(z)]);
  return {
    addTriangle: (slot, ref, points, ...rest) => out.addTriangle(slot, ref, all(points), ...rest),
    addQuad: (slot, ref, points, ...rest) => out.addQuad(slot, ref, all(points), ...rest),
    addConvexPolygon: (slot, ref, points, ...rest) => out.addConvexPolygon(slot, ref, all(points), ...rest),
    addCap: (slot, ref, ring, open, height, ...rest) => out.addCap(slot, ref, flat(ring), open.map(flat), (p) => Y(height(p)), ...rest),
  };
};
const FRONT = (z) => facade([0, z], [1, 0]);

const pane = (out, slot, F, u0, u1, y0, y1, D, color) => quad4(out, slot, F.P(u0, y0, D), F.P(u1, y0, D), F.P(u1, y1, D), F.P(u0, y1, D), color);
const rhomb = (out, slot, F, u, y, a, b, D, color) => quad4(out, slot, F.P(u - a, y, D), F.P(u, y - b, D), F.P(u + a, y, D), F.P(u, y + b, D), color);
/** Four-pointed star, the hole of the pierced screens. */
const star = (out, F, u, y, r, D) => {
  const p = (i) => F.P(u + (i % 2 ? r * 0.36 : r) * Math.cos((i * Math.PI) / 4), y + (i % 2 ? r * 0.36 : r) * Math.sin((i * Math.PI) / 4), D),
    c = F.P(u, y, D);
  for (let i = 0; i < 8; i++) tri(out, 'glass', c, p(i), p(i + 1), HOLE);
};
/** Holes of a screen on a grid wherever `inside` holds. */
function holes(out, F, u0, u1, y0, y1, pitch, inside, D, d) {
  const k = d > 2 ? 1 : 2,
    step = pitch * k,
    n = Math.max(1, Math.round((u1 - u0) / step)),
    m = Math.max(1, Math.round((y1 - y0) / step));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const u = u0 + ((i + 0.5) * (u1 - u0)) / n,
        y = y0 + ((j + 0.5) * (y1 - y0)) / m;
      if (!inside(u, y, step * 0.4)) continue;
      if (d > 2) star(out, F, u, y, pitch * 0.4, D);
      else rhomb(out, 'glass', F, u, y, step * 0.27, step * 0.27, D, HOLE);
    }
}
/** Closed ring moved out by `by` along its walls' normals. */
function offset(ring, by) {
  const r = outwardRing(ring),
    n = r.length;
  return r.map((q, i) => {
    const a = wallFace(r[(i + n - 1) % n], q).normal,
      b = wallFace(q, r[(i + 1) % n]).normal,
      k = by / (1 + a[0] * b[0] + a[1] * b[1]);
    return [q[0] + (a[0] + b[0]) * k, q[1] + (a[1] + b[1]) * k];
  });
}
/** Strips of the band on one wall: a dark ground with pale diamonds round wine-red ones. */
function diamonds(out, F, u0, u1, y, h, d) {
  if (d < 2) return;
  const n = Math.max(1, Math.round((u1 - u0) / (d > 2 ? 0.42 : 0.84))),
    w = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * w;
    rhomb(out, 'trim', F, u, y, w * 0.5, h * 0.48, 0.05, PINK);
    rhomb(out, 'trim', F, u, y, w * 0.33, h * 0.32, 0.07, WINE);
    if (d > 2) rhomb(out, 'trim', F, u, y, w * 0.1, h * 0.1, 0.09, PINK);
  }
}
/** Moulded cornice with its diamond band and a parapet round a flat roof. `bare` lists walls that meet another part. */
function cornice(out, ring, roof, top, h, d, bare = []) {
  const r = outwardRing(ring),
    y0 = top - h,
    slab = h * 0.24,
    band = [d < 2 ? y0 - 0.01 : y0 + h * 0.2, top - slab];
  if (d < 2) {
    if (d) extrude(out, 'trim', offset(r, 0.2), top - slab, top, EDGE, { holes: [offset(r, -0.3)], bottom: true });
    r.forEach((q, i) => {
      const F = wallFace(q, r[(i + 1) % r.length]);
      if (bare.includes(i) || (d === 0 && F.length < 5)) return;
      pane(out, 'trim', F, 0, F.length, ...band, 0.03, BAND_FAR);
    });
    return;
  }
  extrude(out, 'trim', offset(r, 0.22), top - slab, top, EDGE, { holes: [offset(r, -0.3)], bottom: true });
  extrude(out, 'trim', offset(r, 0.1), y0, band[0], EDGE, { holes: [offset(r, -0.1)], bottom: true });
  // Inner face of the parapet.
  const inner = offset(r, -0.3).reverse();
  inner.forEach((q, i) => {
    const F = wallFace(q, inner[(i + 1) % inner.length]);
    pane(out, 'wall', F, 0, F.length, roof, top - slab, 0, WORN);
  });
  r.forEach((q, i) => {
    if (bare.includes(i)) return;
    const F = wallFace(q, r[(i + 1) % r.length]);
    if (F.length < 0.8) return;
    pane(out, 'trim', F, 0, F.length, ...band, 0.02, BAND);
    diamonds(out, F, 0.05, F.length - 0.05, (band[0] + band[1]) / 2, band[1] - band[0], d);
  });
}
/** Staggered joints of the stone panels. */
function joints(out, F, u0, u1, y0, y1, d, skip = []) {
  if (d < 3) return;
  const n = Math.round((y1 - y0) / 0.95),
    h = (y1 - y0) / n,
    free = (u) => skip.every(([a, b]) => u < a || u > b);
  const runs = [];
  let u = u0;
  for (const [a, b] of skip) {
    runs.push([u, a]);
    u = b;
  }
  runs.push([u, u1]);
  for (let j = 0; j < n; j++) {
    const y = y0 + j * h;
    if (j) for (const [a, b] of runs) pane(out, 'trim', F, a, b, y - 0.012, y + 0.012, 0.008, JOINT);
    for (let v = u0 + (j % 2 ? 0.8 : 1.45); v < u1 - 0.3; v += 1.3) if (free(v)) pane(out, 'trim', F, v - 0.01, v + 0.01, y, y + h, 0.008, JOINT);
  }
}
/** Finial of balls on a rod with a crescent. */
function finial(out, x, z, y, h, r, d, color = PATINA) {
  if (d === 0) return lathe(out, 'brass', [x, z], [[y - 0.1, r * 0.6, r * 0.6], [y + h * 0.6, 0, 0]], 3, color);
  const n = [0, 4, 6, 10][d];
  const L = [[0, 0.25], [0.06, 0.6], [0.12, 0.25], [0.2, 0.25], [0.3, 1], [0.4, 0.3], [0.48, 0.12], [0.55, 0.42], [0.62, 0.12], [0.84, 0.08]].map(([t, k]) => [y + t * h, r * k, r * k]);
  lathe(out, 'brass', [x, z], d === 1 ? [L[0], L[4], L[6], L[9]] : L, n, color);
  if (d < 3) return;
  // Crescent, seen from the front.
  const F = facade([x, z], [1, 0]),
    c = y + 0.92 * h,
    R = h * 0.075;
  for (let i = 0; i < 8; i++) {
    const p = (j) => {
        const a = Math.PI * (0.62 + (j / 8) * 1.76),
          t = 0.12 + 0.88 * Math.sin((Math.PI * j) / 8);
        return [a, R * (1 - 0.42 * t)];
      },
      [a, ra] = p(i),
      [b, rb] = p(i + 1);
    quad4(out, 'brass', F.P(R * Math.cos(a), c + R * Math.sin(a), 0), F.P(R * Math.cos(b), c + R * Math.sin(b), 0), F.P(rb * Math.cos(b), c + rb * Math.sin(b), 0), F.P(ra * Math.cos(a), c + ra * Math.sin(a), 0), color);
  }
}

/** A wall with round arches through it: `list` of [centre, radius]; solid from `yc` up, columns below. */
function arcade(out, F, list, uA, uB, yc, ys, yt, t, d) {
  const steps = d > 2 ? 14 : 6;
  let u = uA;
  const solid = (a, b) => {
    if (b - a < 0.02) return;
    pane(out, 'wall', F, a, b, yc, yt, 0, GREY);
    quad4(out, 'wall', F.P(b, yc, -t), F.P(a, yc, -t), F.P(a, yt, -t), F.P(b, yt, -t), WHITE);
  };
  for (const [c, r] of list) {
    solid(u, c - r);
    u = c + r;
    const arch = roundArch(r, steps).map(([a, y]) => [c + a, ys + y]);
    for (let i = 0; i + 1 < arch.length; i++) {
      const [a, b] = [arch[i], arch[i + 1]];
      quad4(out, 'wall', F.P(...a, 0), F.P(...b, 0), F.P(b[0], yt, 0), F.P(a[0], yt, 0), GREY);
      quad4(out, 'wall', F.P(...b, -t), F.P(...a, -t), F.P(a[0], yt, -t), F.P(b[0], yt, -t), WHITE);
      quad4(out, 'wall', F.P(...a, -t), F.P(...b, -t), F.P(...b, 0), F.P(...a, 0), FRAME);
    }
    for (const s of [-1, 1]) {
      const q = [F.P(c + s * r, yc, 0), F.P(c + s * r, yc, -t), F.P(c + s * r, ys, -t), F.P(c + s * r, ys, 0)];
      quad4(out, 'wall', ...(s > 0 ? q.reverse() : q), FRAME);
    }
    // Moulding round the arch.
    if (d > 2) {
      const w = 0.17,
        o = roundArch(r + w, steps).map(([a, y]) => [c + a, ys + y]),
        path = [[c - r, yc], ...arch, [c + r, yc]],
        far = [[c - r - w, yc], ...o, [c + r + w, yc]];
      for (let i = 0; i + 1 < path.length; i++) {
        quad4(out, 'trim', F.P(...path[i], 0.05), F.P(...path[i + 1], 0.05), F.P(...far[i + 1], 0.05), F.P(...far[i], 0.05), FRAME);
        quad4(out, 'trim', F.P(...far[i], 0), F.P(...far[i], 0.05), F.P(...far[i + 1], 0.05), F.P(...far[i + 1], 0), EDGE);
        const at = ([a, y], [b, z], k) => F.P(a + (b - a) * k, y + (z - y) * k, 0.06);
        quad4(out, 'trim', at(path[i], far[i], 0.52), at(path[i + 1], far[i + 1], 0.52), at(path[i + 1], far[i + 1], 0.64), at(path[i], far[i], 0.64), JOINT);
      }
    }
  }
  solid(u, uB);
}
/** Short round column under a block. */
function column(out, F, u, y0, yc, t, d, r = 0.165, w = 0.27) {
  const [x, , z] = F.P(u, 0, -t / 2);
  fbox(out, 'trim', F, u - w, u + w, yc - 0.3, yc, -t - 0.04, 0.06, FRAME, { bottom: true });
  const n = d > 2 ? 14 : 8;
  lathe(out, 'trim', [x, z], d > 2 ? [[y0, r * 1.35, r * 1.35], [y0 + 0.1, r * 1.35, r * 1.35], [y0 + 0.14, r, r], [yc - 0.42, r * 0.92, r * 0.92], [yc - 0.3, r * 1.25, r * 1.25]] : [[y0, r, r], [yc - 0.3, r, r]], n, FRAME, { capTop: false });
}
/** Window with a low gabled head in a carved frame. */
function gabled(out, F, u, y0, w, h, d, fill, depth = 0.12) {
  const k = w / 2,
    rise = w * 0.17,
    e = 0.24,
    y = y0 + h - rise,
    path = [[-k, y0], [-k, y], [0, y + rise], [k, y], [k, y0]],
    far = [[-k - e, y0], [-k - e, y + 0.18], [0, y + rise + 0.27], [k + e, y + 0.18], [k + e, y0]];
  fan(out, 'trim', path.map(([a, q]) => F.P(u + a, q, 0.02)).reverse(), fill);
  for (let i = 0; i < 4; i++) {
    const at = ([a, q], D) => F.P(u + a, q, D);
    quad4(out, 'trim', at(path[i], depth), at(path[i + 1], depth), at(far[i + 1], depth), at(far[i], depth), FRAME);
    quad4(out, 'trim', at(far[i], 0), at(far[i], depth), at(far[i + 1], depth), at(far[i + 1], 0), EDGE);
    quad4(out, 'trim', at(path[i], 0), at(path[i + 1], 0), at(path[i + 1], depth), at(path[i], depth), EDGE);
  }
  if (d < 3) return;
  // Carving on the jambs.
  for (let q = y0 + 0.15; q < y; q += 0.22) for (const s of [-1, 1]) rhomb(out, 'trim', F, u + s * (k + e / 2), q, 0.06, 0.08, depth + 0.02, JOINT);
}

function tower(out, s, d) {
  const x = (a) => s * MID + a,
    half = (OUT - IN) / 2,
    F = FRONT(0),
    ring = (h, z0, z1) => [[x(-h), z1], [x(h), z1], [x(h), z0], [x(-h), z0]],
    under = 10.34,
    deck = 11.6,
    DEEP = -4.6;
  extrude(out, 'wall', ring(half, DEEP, 0), BASE, under, GREY, { top: false });
  joints(out, F, x(-half), x(half), FLOOR, under, d, [[x(-0.75), x(0.75)]]);
  if (d > 2) for (const [G, a, b] of [[facade([x(half), 0], [0, -1]), 0, -DEEP], [facade([x(-half), 0], [0, 1]), DEEP, 0]]) joints(out, G, a, b, FLOOR, under, d);
  // Tall pierced screen in its frame.
  if (d) {
    pane(out, 'trim', F, x(-0.5), x(0.5), FLOOR, under, 0.03, d > 1 ? SCREEN : SCREEN_FAR);
    if (d > 1) {
      for (const e of [-1, 1]) fbox(out, 'trim', F, x(e * 0.62) - 0.12, x(e * 0.62) + 0.12, BASE, under, 0, 0.07, FRAME);
      holes(out, F, x(-0.48), x(0.48), FLOOR + 0.05, under - 0.05, 0.32, () => true, 0.05, d);
      if (d > 2) for (let i = 0; i < 58; i++) for (const e of [-1, 1]) rhomb(out, 'trim', F, x(e * 0.62), FLOOR + 0.1 + i * 0.163, 0.05, 0.07, 0.085, JOINT);
    }
  }
  // Canopy with six red diamonds to a side.
  const cx = 3.42,
    [z0, z1] = [-5.5, 1.11],
    box = [[x(-cx), z1], [x(cx), z1], [x(cx), z0], [x(-cx), z0]];
  if (d < 2) extrude(out, 'trim', box, under, deck, FASCIA, { bottom: true, topColor: EDGE });
  else {
    extrude(out, 'trim', offset(box, 0.05), deck - 0.16, deck, EDGE, { bottom: true });
    extrude(out, 'trim', box, under + 0.12, deck - 0.16, FASCIA, { top: false });
    extrude(out, 'trim', offset(box, 0.03), under, under + 0.12, FRAME, { bottom: true });
  }
  const y = (under + 0.12 + deck - 0.16) / 2,
    b = (deck - under - 0.28) / 2,
    sides = [[FRONT(z1), x(0), 1], [facade([x(cx), 0], [0, -1]), -(z0 + z1) / 2, 0.965], [facade([x(-cx), 0], [0, 1]), (z0 + z1) / 2, 0.965]];
  if (d === 0) for (const [G, u, k] of sides) pane(out, 'trim', G, u - 3.3 * k, u + 3.3 * k, y - 0.3, y + 0.3, 0.05, rgb('a5706c'));
  else
    for (const [G, u, k] of sides) {
      for (const e of [-1, 1])
        for (const [i, o] of [0.49, 1.65, 2.92].entries()) {
          const v = u + e * o * k;
          rhomb(out, 'trim', G, v, y, 0.47 * k, b * 0.97, 0.03, RED);
          if (d < 2) continue;
          rhomb(out, 'trim', G, v, y, 0.17 * k, b * 0.35, 0.05, FASCIA);
          if (d > 2) {
            rhomb(out, 'trim', G, v, y, 0.03, 0.03, 0.07, HOLE);
            // The middle pair opens towards the axis.
            if (i === 0) rhomb(out, 'trim', G, v - e * 0.13 * k, y, 0.07, 0.07, 0.07, RED);
          }
        }
      if (d < 2) continue;
      rhomb(out, 'trim', G, u, y, 0.15 * k, 0.2, 0.05, TAN);
      for (const e of [-1, 1]) {
        rhomb(out, 'trim', G, u + e * 2.29 * k, y, 0.26 * k, 0.26, 0.05, TAN);
        if (d < 3) continue;
        rhomb(out, 'trim', G, u + e * 2.29 * k, y, 0.05, 0.05, 0.07, HOLE);
        rhomb(out, 'trim', G, u + e * 1.07 * k, y, 0.1, 0.1, 0.05, HOLE);
        rhomb(out, 'trim', G, u + e * 1.07 * k, y, 0.06, 0.06, 0.07, FASCIA);
        for (const [o, w] of [[2.29, 0.42], [1.07, 0.24], [0, 0.24], [3.33, 0.1]])
          for (const q of [-1, 1]) {
            if (o === 0 && e > 0) continue;
            const m = u + e * o * k,
              Y = y + q * (b - 0.02),
              t = [G.P(m - w * k, Y, 0.04), G.P(m + w * k, Y, 0.04), G.P(m, Y - q * w * 0.75, 0.04)];
            tri(out, 'trim', ...(q < 0 ? t : t.reverse()), TAN);
          }
      }
    }
  // Upper storey.
  const top = 14.85,
    st = [[x(-2.24), -0.05], [x(2.24), -0.05], [x(2.24), -4.53], [x(-2.24), -4.53]],
    zc = -2.29;
  extrude(out, 'wall', st, deck, top - (d ? 0.1 : 0), WORN, { topSlot: 'roof', topColor: ROOF });
  if (d) cornice(out, st, top - 0.1, top, 0.72, d);
  if (d) {
    const faces = [[FRONT(-0.05), x(0)], [facade([x(2.24), 0], [0, -1]), -zc], [facade([x(-2.24), 0], [0, 1]), zc], [facade([0, -4.53], [-1, 0]), -x(0)]];
    for (const [G, u] of faces) {
      if (d < 2) pane(out, 'glass', G, u - 0.55, u + 0.55, deck + 0.2, deck + 1.65, 0.03, SCREEN_FAR);
      else gabled(out, G, u, deck + 0.05, 1.14, 1.7, d, rgb('c3cdd2'));
      if (d > 2) joints(out, G, u - 2.24, u + 2.24, deck, 14.1, d, [[u - 0.85, u + 0.85]]);
    }
  }
  // Pointed dome of brass blocks.
  const P = [[top - 0.12, 1.64], [15.35, 1.66], [15.75, 1.62], [16.15, 1.5], [16.52, 1.3], [16.86, 1.04], [17.16, 0.74], [17.42, 0.44], [17.62, 0.22], [17.72, 0.1]].map(([Y, r]) => [Y, r, r]),
    c = [x(0), zc];
  if (d < 3) lathe(out, 'brass', c, d === 0 ? [P[0], P[3], P[6], [17.75, 0, 0]] : d === 1 ? [P[0], P[2], P[4], P[6], [17.72, 0, 0]] : P, [6, 10, 20][d], GILT);
  else {
    const n = 28;
    for (let j = 0; j + 1 < P.length; j++)
      for (let i = 0; i < n; i++) {
        const at = ([Y, r], k) => [c[0] + r * Math.cos((k / n) * 2 * Math.PI), Y, c[1] + r * Math.sin((k / n) * 2 * Math.PI)];
        quad4(out, 'brass', at(P[j], i), at(P[j + 1], i), at(P[j + 1], i + 1), at(P[j], i + 1), (((i + (j % 2)) >> 1) * 7 + j * 5) % 3 ? GILT : GILT_2);
        // Seams: under every course, and upright ones broken from course to course.
        if (j > 6) continue;
        const [Y, r] = P[j],
          e = (k, dy) => [c[0] + (r + 0.012) * Math.cos((k / n) * 2 * Math.PI), Y + dy, c[1] + (r + 0.012) * Math.sin((k / n) * 2 * Math.PI)];
        quad4(out, 'brass', e(i, 0), e(i, 0.03), e(i + 1, 0.03), e(i + 1, 0), GILT_SEAM);
      }
  }
  if (d > 1) lathe(out, 'trim', c, [[top - 0.1, 1.84, 1.84], [top + 0.1, 1.84, 1.84], [top + 0.14, 1.66, 1.66]], d > 2 ? 28 : 20, EDGE, { capTop: false });
  finial(out, ...c, 17.68, 2.5, 0.22, d, BRASS);
  // Floodlights on the corners of the cornice.
  if (d > 2) for (const a of [-1, 1]) for (const e of [-1, 1]) fbox(out, 'trim', FRONT(zc + e * 2.05), x(a * 2.1) - 0.13, x(a * 2.1) + 0.13, top, top + 0.24, -0.1, 0.1, VOID);
}

/** Wall between the towers: a wide arch filled with a pierced screen, over the doors. */
function gate(out, d) {
  const F = FRONT(RECESS),
    cy = 6.5,
    r0 = 3.45,
    r1 = 4.33;
  joints(out, F, -IN, IN, 10.9, 11.4, d);
  if (d === 0) return pane(out, 'trim', F, -2.9, 2.9, 6, 9, 0.03, SCREEN_FAR);
  const n = [0, 6, 14, 40][d],
    arc = (r, k) => [r * Math.cos((k / n) * Math.PI), cy + r * Math.sin((k / n) * Math.PI)],
    foot = PORCH - 0.6;
  fan(out, 'trim', [F.P(-r0, foot, 0.03), F.P(r0, foot, 0.03), ...Array.from({ length: n + 1 }, (_, k) => F.P(...arc(r0, k), 0.03))], d > 1 ? SCREEN : SCREEN_FAR);
  const ringed = (a, b, e, color) => {
    for (let k = 0; k < n; k++) quad4(out, 'trim', F.P(...arc(a, k), e), F.P(...arc(b, k), e), F.P(...arc(b, k + 1), e), F.P(...arc(a, k + 1), e), color);
    for (const s of [-1, 1]) pane(out, 'trim', F, Math.min(s * a, s * b), Math.max(s * a, s * b), foot, cy, e, color);
  };
  if (d === 1) return ringed(r0, r1, 0.05, EDGE);
  holes(out, F, -r0, r0, foot + 0.05, cy + r0, 0.365, (u, y, m) => (y < cy ? Math.abs(u) < r0 - m : Math.hypot(u, y - cy) < r0 - m * 0.7), 0.05, d);
  const lip = (r, e0, e1, up) => {
    for (let k = 0; k < n; k++) {
      const q = [F.P(...arc(r, k), e0), F.P(...arc(r, k + 1), e0), F.P(...arc(r, k + 1), e1), F.P(...arc(r, k), e1)];
      quad4(out, 'trim', ...(up ? q.reverse() : q), EDGE);
    }
  };
  // Rolls at both edges, herring-bone between.
  ringed(r0, r0 + 0.12, 0.2, FRAME);
  lip(r0, 0.03, 0.2, false);
  ringed(r0 + 0.12, r1 - 0.12, 0.14, WORN);
  ringed(r1 - 0.12, r1, 0.2, FRAME);
  lip(r1, 0, 0.2, true);
  if (d > 2) {
    const m = (r0 + r1) / 2,
      K = 52,
      at = (r, a) => F.P(r * Math.cos(a), cy + r * Math.sin(a), 0.16);
    for (let k = 0; k < K; k++) {
      const a = ((k + 0.3) / K) * Math.PI,
        w = 0.022,
        t = 0.045;
      quad4(out, 'trim', at(r0 + 0.13, a), at(m, a + t), at(m, a + t + w), at(r0 + 0.13, a + w), JOINT);
      quad4(out, 'trim', at(m, a + t), at(r1 - 0.13, a), at(r1 - 0.13, a + w), at(m, a + t + w), JOINT);
    }
  }
}

function hall(out, d) {
  const ring = [[-X_IN, Z_RECESS], [X_IN, Z_RECESS], [X_IN, BACK], [8.05, BACK], [8.05, -30.5], [-8.15, -30.5], [-8.15, BACK], [-X_IN, BACK]],
    roof = d ? HALL - 0.65 : HALL,
    niche = [[-3.3, -30.4], [3.3, -30.4], [3.3, -31.65], [1.9, -33.15], [-1.9, -33.15], [-3.3, -31.65]];
  extrude(out, 'wall', ring, BASE, roof, GREY, { topSlot: 'roof', topColor: ROOF });
  // The band leaves out the shoulders behind the towers.
  const shoulder = ([x, z]) => z > BACK - 0.01 && Math.abs(x) > X_IN - 0.01;
  cornice(out, ring, roof, HALL, 0.66, d, outwardRing(ring).flatMap((q, i, r) => (shoulder(q) && shoulder(r[(i + 1) % r.length]) && (q[0] > 0) === (r[(i + 1) % r.length][0] > 0) ? [i] : [])));
  // Low parapet over the middle, set back behind the cornice.
  if (d) extrude(out, 'wall', [[-2.7, -3.7], [2.7, -3.7], [2.7, -4.6], [-2.7, -4.6]], roof - 0.05, 11.75, WORN, { top: d < 2, topColor: ROOF });
  if (d > 1) extrude(out, 'trim', [[-2.8, -3.6], [2.8, -3.6], [2.8, -4.7], [-2.8, -4.7]], 11.75, 11.9, EDGE, { bottom: true });
  // Prayer niche on the back wall.
  extrude(out, 'wall', niche, BASE, 5.6, GREY, { topSlot: 'roof', topColor: ROOF });
  if (d > 1) cornice(out, niche, 5.25, 5.75, 0.45, d, [0]);
  // Tall windows with low gabled heads along both sides.
  if (d)
    for (const [F, k] of [[facade([8.05, 0], [0, -1]), -1], [facade([-8.15, 0], [0, 1]), 1]])
      for (let i = 0; i < 5; i++) {
        const u = k * (-7.2 - 4.4 * i),
          y0 = i > 1 ? 2 : WING - 0.3,
          top = 8.1;
        if (d === 1) pane(out, 'trim', F, u - 0.65, u + 0.65, y0, top, 0.04, SCREEN_FAR);
        else {
          gabled(out, F, u, y0, 1.25, top - y0, d, SCREEN, 0.2);
          holes(out, F, u - 0.6, u + 0.6, y0 + 0.05, top - 0.3, 0.3, () => true, 0.05, d);
        }
        if (d > 2) lathe(out, 'trim', F.P(k * [-5.5, -8.6, -13.7, -17.7, -25.4][i], 0, 0.1).filter((_, q) => q !== 1), [[i < 3 ? WING - 0.6 : 0, 0.06, 0.06], [10.3, 0.06, 0.06]], 6, EDGE, { capTop: false });
      }
  // Great dome on a low drum 15 m across with small windows, drawn up to a point like the small ones.
  const c = [-0.05, -17.2],
    n = [10, 20, 30, 60][d],
    y0 = 11.35,
    rows = [[11.35, 6.75], [11.9, 6.5], [12.45, 6], [13.05, 5.45], [13.6, 4.85], [14.15, 4.15], [14.6, 3.35], [15, 2.5], [15.38, 1.65], [15.78, 0.95], [16.2, 0.42], [16.6, 0.1]].filter((_, i) => d > 1 || [0, 2, 4, 6, 8, 11].includes(i)).map(([y, r]) => [y, d || r > 0.1 ? r : 0, d || r > 0.1 ? r : 0]),
    last = rows.length - 1;
  lathe(out, 'wall', c, [[roof - 0.05, 7.4, 7.4], [y0, 7.4, 7.4], [y0, 6.7, 6.7]], n, WORN, { capTop: false });
  lathe(out, 'brass', c, rows, n, VERDIGRIS);
  finial(out, ...c, 16.55, 2.45, 0.27, d);
  if (d < 2) return;
  lathe(out, 'trim', c, [[y0 - 0.12, 7.4, 7.4], [y0 - 0.12, 7.58, 7.58], [y0 + 0.06, 7.58, 7.58], [y0 + 0.06, 7.4, 7.4]], n, EDGE, { capTop: false });
  for (let i = 0; i < 20; i++) {
    const a = ((i + 0.5) / 20) * 2 * Math.PI,
      F = facade([c[0] + 7.4 * Math.cos(a), c[1] + 7.4 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    pane(out, 'glass', F, -0.22, 0.22, roof + 0.3, y0 - 0.25, 0.04, HOLE);
    if (d < 3) continue;
    // Standing seams between the sheets.
    for (let j = 0; j + 2 < last; j++) {
      const at = ([y, r], w) => [c[0] + (r + 0.03) * Math.cos(a) - w * Math.sin(a), y + 0.04, c[1] + (r + 0.03) * Math.sin(a) + w * Math.cos(a)];
      quad4(out, 'brass', at(rows[j], -0.04), at(rows[j + 1], -0.04), at(rows[j + 1], 0.04), at(rows[j], 0.04), PATINA);
    }
  }
}

/** Strokes of the name over the porch, on a ten by ten grid. */
const GLYPHS = [
  [[2, 8.6, 8, 8.6], [5, 10, 5, 6.9], [0.5, 6.9, 9.5, 6.9], [1, 4.6, 9, 4.6], [6.8, 6, 6.8, 0.6], [6.8, 0.6, 5.4, 1.3], [3, 3.5, 4, 2.2]],
  [[1.5, 9, 8.5, 9], [5, 10, 5, 8], [2.6, 8, 7.4, 8], [2.6, 8, 2.6, 2.6], [7.4, 8, 7.4, 2.6], [2.6, 6.7, 7.4, 6.7], [2.6, 5.4, 7.4, 5.4], [2.6, 4.1, 7.4, 4.1], [0.6, 2.6, 9.4, 2.6], [3.6, 2, 1.6, 0.3], [6.4, 2, 8.4, 0.3]],
  [[1, 9, 2, 8.2], [0.5, 6.6, 1.5, 5.8], [0.6, 1, 2, 3.6], [3.6, 9, 9.4, 9], [4, 7.8, 9, 7.8], [3.2, 6.5, 9.8, 6.5], [6.5, 10, 6.5, 6.5], [4.6, 5.4, 8.4, 5.4], [4.6, 5.4, 4.2, 0.3], [8.4, 5.4, 8.4, 0.3], [4.6, 3.8, 8.4, 3.8], [4.6, 2.3, 8.4, 2.3]],
];
const stroke = (out, F, a, b, c, e, w, D) => {
  const l = Math.hypot(c - a, e - b),
    [m, n] = [(-(e - b) / l) * w, ((c - a) / l) * w];
  quad4(out, 'trim', F.P(a - m, b - n, D), F.P(c - m, e - n, D), F.P(c + m, e + n, D), F.P(a + m, b + n, D), GOLD);
};

function porch(out, d) {
  const F = FRONT(PZ),
    sideR = facade([PX, 0], [0, -1]),
    sideL = facade([-PX, 0], [0, 1]),
    T = 0.45,
    soffit = 5,
    yc = 2.55,
    ys = 2.95,
    ring = [[-PX, PZ], [PX, PZ], [PX, 0], [-PX, 0]];
  if (d < 2) {
    extrude(out, 'wall', ring, BASE, d ? PORCH - 0.05 : PORCH, GREY, { topSlot: 'roof', topColor: ROOF });
    for (const u of [-2.68, 0, 2.68]) {
      const h = roundArch(1.02, 4).map(([a, y]) => F.P(u + a, ys + y, 0.03));
      fan(out, 'glass', [F.P(u - 1.02, FLOOR, 0.03), F.P(u + 1.02, FLOOR, 0.03), ...h.reverse().slice(1, -1)], VOID);
    }
    if (d) {
      for (const [G, u] of [[sideR, -3], [sideL, 3]]) fan(out, 'glass', [G.P(u - 1.95, FLOOR, 0.03), G.P(u + 1.95, FLOOR, 0.03), ...roundArch(1.95, 5).map(([a, y]) => G.P(u + a, 2.15 + y, 0.03)).reverse()], VOID);
      cornice(out, ring, PORCH - 0.05, PORCH, 0.75, d, [2, 3].filter((i) => outwardRing(ring)[i][1] === 0 && outwardRing(ring)[(i + 1) % 4][1] === 0));
      pane(out, 'door', F, -3.36, 3.36, 4.35, 5, 0.04, GREEN);
      fbox(out, 'base', F, -PX - 0.2, PX + 0.2, BASE, FLOOR * 0.5, 0, 1.2, STEP);
    }
    return;
  }
  // Floor, walls of arches, ceiling and roof.
  extrude(out, 'base', [[-PX, PZ], [PX, PZ], [PX, 0], [IN, 0], [IN, RECESS], [-IN, RECESS], [-IN, 0], [-PX, 0]], BASE, FLOOR, STEP, {});
  arcade(out, F, [-2.68, 0, 2.68].map((u) => [u, 1.02]), -PX, PX, yc, ys, soffit, T, d);
  for (const u of [-1.34, 1.34]) column(out, F, u, FLOOR, yc, T, d, 0.19, 0.38);
  for (const s of [-1, 1]) {
    column(out, F, s * 3.92, FLOOR, yc, T, d, 0.19, 0.38);
    fbox(out, 'wall', F, s > 0 ? 4.15 : -PX, s > 0 ? PX : -4.15, FLOOR, yc, -T, 0, GREY);
    const G = s > 0 ? sideR : sideL,
      m = -s * 3;
    arcade(out, G, [[m, 1.95]], Math.min(0, -s * PZ), Math.max(0, -s * PZ), FLOOR, 2.15, soffit, T, d);
  }
  extrude(out, 'wall', ring, soffit, PORCH - 0.35, GREY, { bottom: true, topSlot: 'roof', topColor: ROOF });
  extrude(out, 'paint', [[-IN, 0], [IN, 0], [IN, RECESS], [-IN, RECESS]], soffit, PORCH - 0.35, WHITE, { bottom: true, topSlot: 'roof', topColor: ROOF });
  const r = outwardRing(ring);
  cornice(out, ring, PORCH - 0.35, PORCH, 0.76, d, r.flatMap((q, i) => (q[1] === 0 && r[(i + 1) % 4][1] === 0 ? [i] : [])));
  // Doors in the wall behind.
  const B = FRONT(RECESS);
  for (const u of [-2.68, 0, 2.68]) {
    pane(out, 'glass', B, u - 1, u + 1, FLOOR, 4.1, 0.03, VOID);
    for (const e of u ? [-1, 1] : [-1]) {
      fbox(out, 'door', B, u + e * 0.75 - 0.27, u + e * 0.75 + 0.27, FLOOR, 3.3, 0.02, 0.1, rgb('c9c5ae'));
      if (d > 2) pane(out, 'glass', B, u + e * 0.75 - 0.14, u + e * 0.75 + 0.14, 1.9, 3.1, 0.12, rgb('8d8f86'));
    }
    fbox(out, 'door', B, u - 1.05, u + 1.05, 3.3, 3.42, 0.02, 0.12, rgb('c9c5ae'), { bottom: true });
  }
  // Steps.
  for (let i = 0; i < 5; i++) fbox(out, 'base', F, -PX - 0.25, PX + 0.25, i === 4 ? BASE : FLOOR - 0.16 * (i + 1) - 0.16, FLOOR - 0.16 * i - 0.04, 0.32 * i, 0.32 * (i + 1), STEP);
  // Green panels: the name in the middle, two lines of calligraphy beside it.
  for (const [u, w] of [[-2.72, 0.66], [0, 1.34], [2.72, 0.62]]) {
    fbox(out, 'door', F, u - w, u + w, 4.33, 4.99, 0, 0.05, GREEN, { bottom: true });
    if (d < 3) {
      if (u) pane(out, 'trim', F, u - w * 0.75, u + w * 0.75, 4.55, 4.75, 0.07, GOLD);
      else for (const k of [-0.85, 0, 0.85]) pane(out, 'trim', F, k - 0.17, k + 0.17, 4.47, 4.85, 0.07, GOLD);
      continue;
    }
    if (u === 0) {
      GLYPHS.forEach((g, i) => g.forEach(([a, b, c, e]) => stroke(out, F, (i - 1) * 0.85 + (a - 5) * 0.045, 4.44 + b * 0.045, (i - 1) * 0.85 + (c - 5) * 0.045, 4.44 + e * 0.045, 0.017, 0.07)));
      continue;
    }
    for (const [a, b, c, e] of [[-w, 4.36, w, 4.36], [-w, 4.96, w, 4.96], [-w + 0.03, 4.34, -w + 0.03, 4.98], [w - 0.03, 4.34, w - 0.03, 4.98]]) stroke(out, F, u + a, b, u + c, e, 0.012, 0.07);
    for (let i = 0; i < 9; i++) {
      const v = u + w * (-0.8 + 0.2 * i),
        h = 0.14 + 0.1 * ((i * 5) % 3);
      stroke(out, F, v, 4.56, v + 0.03, 4.56 + h, 0.014, 0.07);
      stroke(out, F, v, 4.56, v + w * 0.18, 4.52 + 0.05 * (i % 2), 0.016, 0.07);
      if (i % 2) stroke(out, F, v - 0.02, 4.47, v + 0.05, 4.47, 0.016, 0.07);
    }
  }
}

/** One-storey wing: an arcade beside the tower, an end pavilion and a plain arm to the back. */
function wing(out, s, d) {
  const south = s < 0,
    tail = south
      ? [[23.65, -14.5], [22.75, -14.5], [22.75, -32], [21.9, -32], [21.9, -34.9], [14.3, -34.9], [14.3, -32], [13, -32], [13, -14.5]]
      : [[23.65, -9.1], [22.6, -9.1], [22.6, -31.8], [20.65, -31.8], [20.65, -33.3], [18.4, -33.3], [18.4, -31.8], [14.25, -31.8], [14.25, -34.6], [4.35, -34.6], [4.35, -30.45], [13.05, -30.45], [13.05, -14.5]],
    X = ([a, z]) => [s * a, z],
    ring = [[8.05, BACK], [PAV, BACK], [PAV, PAV_Z], [23.65, PAV_Z], ...tail, [8.05, -14.5]].map(X),
    body = [[8.05, -6.9], [PAV, -6.9], [PAV, PAV_Z], [23.65, PAV_Z], ...tail, [8.05, -14.5]].map(X),
    soffit = 4.5,
    roof = WING - 0.4,
    F = FRONT(BACK),
    G = FRONT(PAV_Z),
    mid = s * 21.05,
    r = outwardRing(ring),
    bare = r.flatMap((q, i) => {
      const n = r[(i + 1) % r.length];
      return Math.abs(q[0]) < 8.1 && Math.abs(n[0]) < 8.1 && Math.abs(q[1] - n[1]) > 5 ? [i] : [];
    });
  if (d < 2) {
    extrude(out, 'wall', ring, BASE, d ? WING - 0.05 : WING, GREY, { topSlot: 'roof', topColor: ROOF });
    cornice(out, ring, 0, WING, 0.64, d, bare);
    if (d) pane(out, 'trim', G, mid - 0.75, mid + 0.75, FLOOR + 0.2, 4.2, 0.03, SCREEN_FAR);
    for (const a of ARCHES) {
      const u = s * a,
        w = 0.71;
      if (d === 0) pane(out, 'glass', F, u - w, u + w, FLOOR, 3.8, 0.03, WORN);
      else fan(out, 'glass', [F.P(u - w, FLOOR, 0.03), F.P(u + w, FLOOR, 0.03), ...roundArch(w, 4).map(([b, y]) => F.P(u + b, 3.36 + y, 0.03)).reverse()], rgb('5c5e5e'));
    }
    return;
  }
  extrude(out, 'wall', body, BASE, soffit, GREY, { top: false });
  extrude(out, 'wall', ring, soffit, roof, GREY, { bottom: true, topSlot: 'roof', topColor: ROOF });
  cornice(out, ring, roof, WING, 0.67, d, bare);
  // Floors, on a plinth.
  extrude(out, 'base', [[X_OUT, BACK + 0.12], [PAV, BACK + 0.12], [PAV, -7], [X_OUT, -7]].map(X), BASE, FLOOR, STEP, {});
  extrude(out, 'base', [[PAV + 0.02, PAV_Z + 0.12], [23.77, PAV_Z + 0.12], [23.77, -5], [PAV + 0.02, -5]].map(X), BASE, FLOOR - 0.35, STEP, {});
  const T = 0.45,
    span = (a, b) => (s > 0 ? [a, b] : [-b, -a]),
    list = ARCHES.map((a) => [s * a, 0.71]).sort((a, b) => a[0] - b[0]);
  arcade(out, F, list, ...span(X_OUT, PAV), 2.56, 3.36, soffit, T, d);
  for (const a of [8.8, 10.72, 12.64, 14.56, 16.48]) column(out, F, s * a, FLOOR, 2.56, T, d);
  for (const [a, b] of [[X_OUT, 8.62], [18.2, PAV]]) fbox(out, 'wall', F, ...span(a, b), FLOOR, 2.56, -T, 0, GREY);
  // End pavilion: a plain wall with a pierced screen between carved strips.
  joints(out, G, ...span(PAV, 23.65), FLOOR, WING - 0.7, d, [[mid - 1.12, mid + 1.12]]);
  pane(out, 'trim', G, mid - 0.75, mid + 0.75, FLOOR + 0.2, 4.2, 0.03, SCREEN);
  holes(out, G, mid - 0.73, mid + 0.73, FLOOR + 0.23, 4.17, 0.33, () => true, 0.05, d);
  for (const e of [-1, 1]) {
    fbox(out, 'trim', G, mid + e * 0.93 - 0.18, mid + e * 0.93 + 0.18, FLOOR + 0.2, 4.2, 0, 0.07, FRAME, { bottom: true });
    if (d > 2) for (let i = 0; i < 17; i++) rhomb(out, 'trim', G, mid + e * 0.93, FLOOR + 0.32 + i * 0.196, 0.1, 0.09, 0.085, JOINT);
  }
  fbox(out, 'trim', G, mid - 1.2, mid + 1.2, 4.2, 4.42, 0, 0.09, FRAME, { bottom: true });
  // Painted wall with doors and windows behind the arches.
  const H = FRONT(-6.9),
    [h0, h1] = span(X_OUT, PAV);
  pane(out, 'paint', H, h0, h1, FLOOR, soffit, 0.02, WHITE);
  const casement = (Q, u, y0, y1, w) => {
    opening(out, Q, u, y0, w, y1 - y0, { glass: HOLE, frameSlot: 'paint', frame: WHITE, frameWidth: 0.09, frameDepth: 0.09, mullions: d > 2 ? 1 : 0, transoms: d > 2 ? 1 : 0, sill: false, d: 0.04 });
  };
  for (const [a, b] of south ? [[11.15, 12.55], [14.8, 15.9]] : [[14.2, 15.45], [16.2, 17.45]]) casement(H, (s * (a + b)) / 2, 3.25, 4.03, b - a);
  if (south) pane(out, 'glass', H, ...span(17.2, 17.8), FLOOR, 4.2, 0.04, VOID);
  else {
    fbox(out, 'door', H, 12.2, 13.2, FLOOR, 3, 0, 0.06, SCREEN);
    if (d > 2) for (const u of [12.2, 12.7, 13.2]) pane(out, 'trim', H, u - 0.012, u + 0.012, FLOOR, 3, 0.08, EDGE);
  }
  // Plain windows along the back arm.
  const outer = south ? 22.75 : 22.6,
    inner = south ? 13 : 13.05,
    R = facade([s * outer, 0], [0, -s]),
    I = facade([s * inner, 0], [0, s]);
  for (let i = 0; i < 5; i++) {
    const z = 17 + 3.1 * i;
    casement(R, s * z, 2, 3.9, 1.5);
    if (i < 4) casement(I, -s * (z + 0.3), 2, 3.9, 1.5);
  }
}

function minaret(out, s, d) {
  const c = [s < 0 ? -10.45 : 11.8, -20.9],
    n = [6, 10, 14, 24][d],
    q = (a) => a.map(([y, r]) => [y, r, r]);
  // Tapering shaft with its thin ring, then the corbel.
  lathe(out, 'wall', c, q([[BASE, 0.98], [14.3, 0.74]]), n, GREY, { capTop: false });
  if (d) lathe(out, 'wall', c, q([[14.3, 0.74], [14.6, 0.8], [14.95, 0.98], [15.1, 1]]), n, FRAME, { capTop: false });
  if (d > 1) for (const [y, r] of [[13.35, 0.8], [14.3, 0.83]]) lathe(out, 'trim', c, q([[y - 0.05, r - 0.06], [y - 0.03, r], [y + 0.03, r], [y + 0.05, r - 0.06]]), n, EDGE, { capTop: false });
  // Red carved neck, gallery slab, pierced lantern.
  lathe(out, 'trim', c, q([[d ? 15.1 : 14.6, 1], [15.95, 1]]), n, NECK);
  lathe(out, 'trim', c, q([[15.95, 0.7], [16.28, 0.7]]), n, d > 1 ? VOID : EDGE, { capTop: false });
  if (d) lathe(out, 'trim', c, q([[16.24, 0.9], [16.28, 1.02], [16.4, 1.02], [16.44, 0.7]]), n, ONION, { capBottom: true });
  lathe(out, 'wall', c, q([[16.28, 0.66], [19.4, 0.66]]), n, ONION, { capTop: false });
  const onion = [[19.4, 0.68], [19.62, 0.76], [19.92, 0.79], [20.2, 0.74], [20.45, 0.56], [20.62, 0.32], [20.8, 0.08]];
  lathe(out, 'wall', c, q(d === 0 ? [onion[0], onion[2], [20.8, 0]] : d === 1 ? [onion[0], onion[2], onion[4], [20.8, 0]] : onion), n, ONION);
  finial(out, ...c, 20.75, 2.05, 0.18, d);
  if (d < 2) return;
  lathe(out, 'trim', c, q([[19.22, 0.67], [19.24, 0.7], [19.42, 0.71], [19.44, 0.67]]), n, LATTICE, { capTop: false });
  const round = (i, m, r) => {
    const a = ((i + 0.5) / m) * 2 * Math.PI;
    return facade([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
  };
  for (let i = 0; i < 8; i++) {
    const F = round(i, 8, 0.66);
    for (let j = 0; j < 5; j++) {
      const y = 16.85 + j * 0.47,
        m = d > 2 ? 10 : 4;
      fan(out, 'glass', Array.from({ length: m }, (_, k) => F.P(0.1 * Math.cos((k / m) * 2 * Math.PI), y + 0.1 * Math.sin((k / m) * 2 * Math.PI), 0.02)), VOID);
    }
  }
  if (d < 3) return;
  for (let i = 0; i < 12; i++) {
    const F = round(i, 12, 0.99);
    for (const [u0, u1, y0, y1] of [[-0.19, 0.19, 15.18, 15.24], [-0.19, 0.19, 15.8, 15.86], [-0.19, 0.19, 15.49, 15.55]]) pane(out, 'trim', F, u0, u1, y0, y1, 0.035, WINE);
    for (const u of [-0.17, -0.06, 0.06, 0.17]) pane(out, 'trim', F, u - 0.018, u + 0.018, 15.24, 15.8, 0.035, WINE);
    fbox(out, 'trim', round(i + 0.5, 12, 0.98), -0.025, 0.025, 15.1, 15.95, 0, 0.05, FRAME);
    fbox(out, 'trim', round(i, 12, 0.7), -0.08, 0.08, 15.95, 16.26, 0, 0.14, ONION);
  }
}

function draw(out, d) {
  hall(out, d);
  const near = front(out);
  gate(near, d);
  porch(near, d);
  for (const s of [-1, 1]) {
    tower(near, s, d);
    wing(out, s, d);
    minaret(out, s, d);
  }
}

const over = ['wall', 'paint', 'base', 'roof', 'brass', 'trim', 'door', 'glass'];
export const buildSkyline = layered(outward((out) => draw(out, 0), { maxTriangles: 990 }), { over });
export const buildDistrict = layered(outward((out) => draw(out, 1), { maxTriangles: 3900 }), { over });
export const buildStreet = layered(outward((out) => draw(out, 2), { maxTriangles: 15800 }), { over });
export const buildCloseup = layered(outward((out) => draw(out, 3), { maxTriangles: 63000 }), { over });
