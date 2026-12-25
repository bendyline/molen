/**
 * Rajarani Temple in Bhubaneswar, mid-11th century: a tower that reads as a bundle of curved ribs, with half-spires
 * leaning on its faces and miniature towers at the foot of the ribs, and a square hall under a stepped pyramid of
 * stone slabs with lions on two of its sides.
 *
 * Sizes come from cameras solved together on two photographs (north-east and front) with the published height of
 * 17.98 m above the platform; they agree with the published plan sizes of tower and hall within half a metre.
 * Z runs out of the door (east), X to the north; the origin is the middle of the temple.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, fbox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beast, box, faces, figure, flat, kudu, mould, pick, plan, rect, rod, sides, skin, star, stairs, turn } from './indic.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
};
const RED = rgb('846154'),
  DEEP = rgb('5a4037'),
  RIB = rgb('957768'),
  RIBD = rgb('765b4e'),
  MID = rgb('9f8776'),
  MIDD = rgb('7f695b'),
  TOP = rgb('a69080'),
  TOPD = rgb('856f60'),
  HOLLOW = rgb('564138'),
  WALL = rgb('ab8263'),
  WARM = rgb('b28a68'),
  DULL = rgb('9f775c'),
  PALE = rgb('cba67f'),
  OCHRE = rgb('b89368'),
  ROSE = rgb('9b6b54'),
  SLAB = rgb('c8ae93'),
  EAVE = rgb('ae9077'),
  RECESS = rgb('5d4030'),
  FOOT = rgb('b59d84'),
  GREY = rgb('a89c90'),
  DARK = rgb('1c120d'),
  FACE = rgb('5a382a');

/** Middles of the tower and the hall. */
const T = [0, -6.9],
  H = [0, 3.77];
const RAD = Math.PI / 180;
/** The frame of a rib: u along the tangent, d the distance from the tower's axis, at an angle from the front. */
const frame = (deg) => facade(T, [Math.cos(deg * RAD), -Math.sin(deg * RAD)]);

/** Ribs round the tower: a middle one on each face, two beside it, a slim one in the hollow, one at each corner. */
const RIBS = [];
for (let q = 0; q < 4; q++)
  for (const [a, w, r, kind] of [[0, 1.0, 4.9, 'middle'], [21.5, 0.72, 4.68, 'side'], [34, 0.18, 4.22, 'slim'], [45, 0.72, 4.52, 'corner'], [56, 0.18, 4.22, 'slim'], [68.5, 0.72, 4.68, 'side']]) RIBS.push({ a: q * 90 + a, w, r, kind, F: frame(q * 90 + a) });

/** The plan of the ribbed wall moved out by o: two corners a rib and a hollow between neighbours. */
function wallRing(o, deep = 0.55) {
  const ring = [];
  RIBS.forEach((p, i) => {
    const n = RIBS[(i + 1) % RIBS.length];
    for (const s of [-1, 1]) {
      const [x, , z] = p.F.P(s * (p.w + o * 0.5), 0, p.r + o);
      ring.push([x, z]);
    }
    const end = (Math.atan((p.w + o * 0.5) / (p.r + o)) / RAD) + p.a,
      start = n.a + (n.a < p.a ? 360 : 0) - Math.atan((n.w + o * 0.5) / (n.r + o)) / RAD;
    const m = ((end + start) / 2) * RAD,
      r = Math.min(p.r, n.r) + o - deep;
    ring.push([T[0] + r * Math.sin(m), T[1] + r * Math.cos(m)]);
  });
  return ring;
}
/** The same outline without the hollows and slim ribs, for the far levels. */
const farRing = (o) => RIBS.filter((p) => p.kind !== 'slim').flatMap((p) => [-1, 1].map((s) => {
  const [x, , z] = p.F.P(s * (p.w + o * 0.5), 0, p.r + o);
  return [x, z];
}));

/** Cross sections of a rib from left to right as [share of the half-width, share of the depth taken off]. */
const FACET = [[-1, 3], [-1, 0.9], [-0.55, 0], [0.55, 0], [1, 0.9], [1, 3]];
const FLUTED = [[-1, 3], [-1, 0.85], [-0.62, 0.05], [-0.5, 0.3], [-0.3, 0], [0.3, 0], [0.5, 0.3], [0.62, 0.05], [1, 0.85], [1, 3]];
const SLIM = [[-1, 4], [-0.6, 0], [0.6, 0], [1, 4]];

/** A rib climbing the tower through rows of [y, half-width, distance from the axis, shift to the side, color]. */
function rib(out, F, rows, section, color, { bulge = 0.5, cap = false } = {}) {
  const at = ([y, w, r, m = 0], [u, k]) => F.P(m + u * w, y, r - k * w * bulge),
    last = section.length - 2;
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i + 1 < section.length; i++) quad4(out, 'stone', at(rows[j], section[i]), at(rows[j], section[i + 1]), at(rows[j + 1], section[i + 1]), at(rows[j + 1], section[i]), i === 0 || i === last ? HOLLOW : (rows[j + 1][4] ?? color));
  if (cap) fan(out, 'stone', section.map((s) => at(rows.at(-1), s)), color);
}

/** Points along a polyline of rows at n even steps. */
function along(list, n) {
  const [y0, y1] = [list[0][0], list.at(-1)[0]];
  return Array.from({ length: n + 1 }, (_, j) => pointAt(list, y0 + ((y1 - y0) * j) / n));
}
const pointAt = (list, y) => {
  const i = Math.max(1, list.findIndex(([Y]) => Y >= y - 1e-9)),
    a = list[i - 1],
    b = list[i],
    t = (y - a[0]) / (b[0] - a[0]);
  return [0, 1, 2, 3].map((k) => (a[k] ?? 0) + ((b[k] ?? 0) - (a[k] ?? 0)) * t);
};
/** Colours of face and groove at a height: red below, greyer toward the top. */
const tone = (y) => (y > 12.4 ? [TOP, TOPD] : y > 9.4 ? [MID, MIDD] : [RIB, RIBD]);
/** The same rows as stone courses, each standing out over a groove. */
const courses = (list, n, deep) =>
  along(list, n).flatMap(([y, w, r, m], j, all) => {
    if (j + 1 === all.length) return [[y, w, r, m, tone(y)[1]]];
    const [Y, W, R, N] = all[j + 1],
      k = 0.74,
      e = [y + (Y - y) * k, w + (W - w) * k, r + (R - r) * k, m + (N - m) * k];
    return [[y, w, r, m, tone(y)[1]], [...e, tone(y)[0]], [e[0] + 0.012, e[1] - deep * 0.5, e[2] - deep, e[3], tone(y)[1]]];
  });

/** Half of a ribbed stone cushion standing out of the tower: radius r round a point at distance c. */
function cushion(out, F, y, c, r, h, n, d, [stone, groove]) {
  const m = d === 3 ? n * 2 : n,
    prof = d === 3 && r > 0.8 ? [[0, 0.82], [0.28, 0.98], [0.66, 1], [1, 0.8]] : d === 3 ? [[0, 0.84], [0.45, 1], [1, 0.8]] : [[0, 0.86], [0.5, 1], [1, 0.8]];
  const P = ([k, s], i) => {
    const a = -1.85 + (i / m) * 3.7,
      R = r * s * (d === 3 && i % 2 ? 0.92 : 1);
    return F.P(R * Math.sin(a), y + h * k, c + R * Math.cos(a));
  };
  for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < m; i++) quad4(out, 'stone', P(prof[j], i), P(prof[j], i + 1), P(prof[j + 1], i + 1), P(prof[j + 1], i), d === 3 && (i >> 1) % 2 ? groove : stone);
  const [a, b] = [F.P(0, y, c), F.P(0, y + h, c)];
  for (let i = 0; i < m; i++) {
    tri(out, 'stone', a, P(prof[0], i + 1), P(prof[0], i), groove);
    tri(out, 'stone', b, P(prof.at(-1), i), P(prof.at(-1), i + 1), stone);
  }
}

/** A miniature tower at the foot of a rib: fluted barrel, ribbed disc and pot. */
function mini(out, F, u, y, w, r, h, d, [stone, groove]) {
  const G = u ? { P: (a, b, c) => F.P(a + u, b, c) } : F;
  const body = [[y, w * 0.94, r], [y + h * 0.18, w, r + 0.04], [y + h * 0.45, w * 0.95, r], [y + h * 0.7, w * 0.62, r - w * 0.34]];
  rib(out, G, d === 3 ? courses(body, Math.max(4, Math.round(h / 0.5)), 0.035) : body, d === 3 && w > 0.35 ? FLUTED : FACET, stone, { bulge: 0.55, cap: d > 1 });
  if (d < 2 || (d === 2 && w < 0.3)) return;
  cushion(out, G, y + h * 0.7, r - w * 0.75, w * 0.68, h * 0.07, w < 0.4 ? 4 : 6, d, [stone, groove]);
  const [x, , z] = G.P(0, 0, r - w * 0.6);
  turn(out, 'stone', [x, z], d === 3 && w > 0.4 ? [[y + h * 0.77, w * 0.36], [y + h * 0.81, w * 0.4], [y + h * 0.84, w * 0.2], [y + h * 0.9, w * 0.26], [y + h, 0]] : [[y + h * 0.76, w * 0.4], [y + h, 0]], d === 3 ? 6 : 4, stone);
}

/** Rows of [y, half-width, distance from the axis, shift]: corner ribs, side ribs drawing together under the upper disc, slim ribs. */
const CORNER = [[6.9, 0.64, 4.36], [9.1, 0.62, 4.12], [10.4, 0.6, 3.99], [12, 0.57, 3.88], [13.4, 0.52, 3.68], [14.6, 0.46, 3.32], [15.3, 0.42, 2.98], [15.75, 0.36, 2.5]];
const SIDE = [[6.9, 0.54, 4.56, 1.7], [8.8, 0.48, 4.42, 1.66], [10.2, 0.45, 4.24, 1.48], [11.6, 0.42, 4, 1.2], [12.95, 0.38, 3.68, 0.95]];
const HIGH = [[10.6, 0.17, 3.86], [12.6, 0.2, 3.6], [14, 0.22, 3.32], [15.2, 0.2, 2.86], [15.75, 0.18, 2.4]];
const SLIM_ROWS = [[6.9, 0.2, 4.2], [10, 0.19, 3.86], [13.4, 0.17, 3.42], [14.9, 0.15, 2.9], [15.7, 0.13, 2.36]];
const BODY = [[6.6, 4.1], [8.6, 3.8], [10.4, 3.5], [12.2, 3.3], [13.6, 3.02], [14.7, 2.62], [15.5, 2.2], [16, 1.9]];

/** The tower is a little shallower from front to back than from side to side, up to where the ribs draw together. */
function shallow(out) {
  const depth = (y, z) => T[1] + (z - T[1]) * (0.93 + 0.07 * Math.max(0, Math.min(1, (y - 11.5) / 3.5))),
    q = ([x, y, z]) => [x, y, depth(y, z)];
  return {
    addTriangle: (slot, _ref, p, _n, _uv, color) => tri(out, slot, ...p.map(q), color),
    addQuad: (slot, _ref, p, _n, _uv, color) => quad4(out, slot, ...p.map(q), color),
    addConvexPolygon: (slot, _ref, p, _n, _uv, color) => fan(out, slot, p.map(q), color),
    addCap: (slot, ref, ring, holes, height, ...rest) => {
      const at = ([x, z]) => [x, depth(height(x, z), z)];
      return out.addCap(slot, ref, ring.map(at), holes.map((h) => h.map(at)), height, ...rest);
    },
  };
}

function tower(full, d) {
  const out = shallow(full);
  const ring = d < 2 ? farRing : wallRing;
  // Low plinth, base mouldings, a wall of two storeys and the heavy rolls that carry the spire.
  const base = d < 2 ? farRing : (o) => wallRing(o, 0.2);
  mould2(out, base, pick(d, [[0.3, -1.4], [0.3, 0.85]], [[0.4, -1.4], [0.4, 0.45], [0.3, 0.85]], [[0.55, -1.4], [0.55, 0.3], [0.35, 0.4], [0.4, 0.8]], [[0.55, -1.4], [0.55, 0.22], [0.42, 0.28], [0.42, 0.46], [0.34, 0.5], [0.44, 0.62], [0.44, 0.8]]), RED);
  star(out, 'stone', base(pick(d, 0.3, 0.3, 0.4, 0.44)), T, pick(d, 0.85, 0.85, 0.8, 0.8), RED);
  mould2(
    out,
    ring,
    pick(
      d,
      [[0.1, 0.8], [0, 5.9]],
      [[0.22, 0.8], [0.22, 1.9], [0, 2.5], [0, 5.8]],
      [[0.26, 0.8], [0.12, 1.35], [0.28, 1.7], [0.16, 2.1], [0.2, 2.45], [0, 2.6], [0, 4.25], [0.18, 4.36], [0.18, 4.56], [0, 4.7], [0, 5.72], [0.2, 5.84], [0.2, 5.98]],
      [[0.28, 0.78], [0.28, 0.95], [0.14, 1.04], [0.12, 1.3], [0.27, 1.46], [0.28, 1.74], [0.13, 1.88], [0.13, 1.98], [0.24, 2.04], [0.24, 2.16], [0.1, 2.22], [0.1, 2.3], [0.22, 2.36], [0.22, 2.46], [0, 2.56], [0, 4.22], [0.12, 4.3], [0.2, 4.42], [0.2, 4.54], [0, 4.68], [0, 5.68], [0.2, 5.82], [0.22, 5.96]],
    ),
    RED,
    d < 2 ? RED : DEEP,
  );
  if (d > 1) star(out, 'stone', ring(pick(d, 0, 0, 0.2, 0.22)), T, pick(d, 0, 0, 5.98, 5.96), RED);
  mould2(out, ring, pick(d, [[0, 5.9], [0, 7]], [[0.1, 5.8], [0.12, 6.9], [-0.1, 7]], [[0.06, 5.96], [0.2, 6.14], [0.06, 6.3], [0.22, 6.48], [0.06, 6.64], [0.2, 6.8], [0, 6.98]], [[0.04, 5.96], [0.19, 6.06], [0.17, 6.24], [0.02, 6.32], [0.2, 6.42], [0.19, 6.58], [0.02, 6.68], [0.17, 6.77], [0.16, 6.9], [0, 6.98]]), RIBD, d < 2 ? RIBD : HOLLOW);
  star(out, 'stone', ring(pick(d, 0, -0.1, 0, 0)), T, pick(d, 7, 7, 6.98, 6.98), RIBD);
  // The body behind the ribs.
  const n = pick(d, 12, 16, 16, 24);
  if (d === 0) {
    turn(out, 'stone', T, [[6.9, 4.75], [9.6, 4.45], [12.6, 3.95], [14.6, 3.35], [16.1, 2.2]], n, RIB, { rotation: Math.PI / 12, capTop: true });
  } else turn(out, 'stone', T, BODY.map(([y, r]) => [y, r]), n, RIBD, { capTop: true });
  if (d) for (const { F, a, kind } of RIBS) {
    const climb = (list, count, deep, section = FACET, G = F) => {
      const rows = d === 3 ? courses(list, count, deep) : along(list, pick(d, 1, 3, 5)).map((q) => [...q, tone(q[0])[0]]);
      rib(out, G, rows, section, RIB, { cap: true });
    };
    if (kind === 'corner') {
      climb(CORNER, 23, 0.05);
      if (d > 1) for (const y of [9.6, 10.4, 11.22, 12.08, 12.9, 13.68, 14.4, 15.05].filter((_, i) => d === 3 || i % 2 === 0)) {
        const [, w, r] = pointAt(CORNER, y);
        cushion(out, F, y, r - w * 0.7, w * 1.16, d === 3 ? 0.2 : 0.3, 6, d, tone(y));
      }
      mini(out, F, 0, 6.95, 0.74, 4.64, 2.5, d, [RIB, RIBD]);
    } else if (kind === 'side') {
      // These stand square to their face and lean in under its great disc.
      const s = a % 90 < 45 ? 1 : -1,
        G = frame(a - s * 21.5),
        list = SIDE.map(([y, w, r, m]) => [y, w, r, m * s]);
      climb(list, 13, 0.045, FACET, G);
      climb(HIGH, 8, 0.04, SLIM);
      if (d > 1) for (const y of [9.5, 10.3, 11.1, 11.9].filter((_, i) => d === 3 || i % 2 === 0)) {
        const [, w, r, m] = pointAt(list, y);
        cushion(out, { P: (u, Y, e) => G.P(u + m, Y, e) }, y, r - w * 0.7, w * 1.18, d === 3 ? 0.17 : 0.26, 5, d, tone(y));
      }
      mini(out, G, s * 1.76, 6.95, 0.66, 4.66, 2.3, d, [RIB, RIBD]);
    } else if (kind === 'slim') {
      if (d < 2) continue;
      climb(SLIM_ROWS, 13, 0.04, SLIM);
      mini(out, F, 0, 6.95, 0.28, 4.32, 3.4, d, [RIB, RIBD]);
    } else middle(out, F, d, a === 0, climb);
  }
  if (d > 1) carving(out, d);
  crown(out, d);
}

/** Rows given as offsets of a plan; the sides of the hollows between ribs are drawn darker. */
function mould2(out, ring, rows, color, dark = color) {
  const list = rows.map(([o, y]) => [ring(o), y]),
    n = list[0][0].length;
  for (let j = 0; j + 1 < list.length; j++) {
    const [[p, y], [q, Y]] = [list[j], list[j + 1]];
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      quad4(out, 'stone', [p[i][0], y, p[i][1]], [p[k][0], y, p[k][1]], [q[k][0], Y, q[k][1]], [q[i][0], Y, q[i][1]], i % 3 ? dark : color);
    }
  }
}
/** The middle of a face: two half-spires leaning on the tower, one over the other, and the rib that runs to the top. */
function middle(out, F, d, front, climb) {
  climb([[12.8, 0.74, 3.4], [14, 0.68, 3.26], [15, 0.62, 3.0], [15.55, 0.56, 2.86], [15.82, 0.44, 2.66]], 8, 0.03);
  climb([[9.2, 0.82, 4.76], [10.4, 0.76, 4.66], [11, 0.72, 4.53], [12, 0.63, 4.34], [12.6, 0.56, 4.18], [12.95, 0.5, 3.96]], 11, 0.035);
  const C = d < 2 ? 1 : d;
  cushion(out, F, 12.92, 2.74, 1.3, 0.5, d === 3 ? 13 : 7, C, [TOP, TOPD]);
  const stand = (c, y, r, h) => {
    const [x, , z] = F.P(0, 0, c);
    turn(out, 'stone', [x, z], d === 3 ? [[y - 0.02, r * 1.5], [y + h * 0.16, r * 1.3], [y + h * 0.24, r * 0.7], [y + h * 0.45, r], [y + h * 0.62, r * 0.9], [y + h * 0.72, r * 0.45], [y + h * 0.8, r * 0.6], [y + h, 0]] : [[y - 0.02, r * 1.4], [y + h * 0.5, r], [y + h, 0]], d === 3 ? 9 : 5, TOP);
  };
  if (d > 1) stand(3.52, 13.38, 0.22, 0.75);
  if (!front) {
    // The lower half-spire, wide and bold, on its own wall panel.
    const low = [[5.95, 1.06, 5.06], [6.9, 1.08, 5.06], [8.1, 0.98, 4.98], [9.2, 0.82, 4.78], [9.72, 0.64, 4.56]];
    climb(low, 11, 0.04, d === 3 ? FLUTED : FACET);
    cushion(out, F, 9.7, 4.16, 0.88, 0.34, d === 3 ? 10 : 6, C, [RIB, RIBD]);
    if (d > 1) {
      stand(4.78, 10.04, 0.16, 0.6);
    }
  }
  if (d < 2) return;
  // A squatting lion under the great disc.
  lionUp(out, F, 0, 15.78, 0.82, 2.54, d, TOP);
}

/** A lion sitting up, facing out: used under the crown. */
function lionUp(out, F, u, y, h, c, d, color) {
  const L = (p, q, a, b, n = 6) => rod(out, 'stone', F.P(u + p[0] * h, y + p[1] * h, c + p[2] * h), F.P(u + q[0] * h, y + q[1] * h, c + q[2] * h), a * h, b * h, color, n);
  if (d < 3) {
    fbox(out, 'stone', F, u - h * 0.22, u + h * 0.22, y, y + h * 0.62, c - h * 0.2, c + h * 0.16, color);
    return fbox(out, 'stone', F, u - h * 0.18, u + h * 0.18, y + h * 0.58, y + h, c - h * 0.1, c + h * 0.3, color, { bottom: true });
  }
  L([0, 0.02, -0.12], [0, 0.66, 0.06], 0.24, 0.19, 8);
  L([0, 0.6, 0.04], [0, 0.98, 0.1], 0.22, 0.14, 8);
  L([0, 0.74, 0.14], [0, 0.72, 0.34], 0.13, 0.09);
  for (const s of [-1, 1]) {
    L([s * 0.17, 0.52, 0.08], [s * 0.2, 0, 0.3], 0.08, 0.06, 5);
    L([s * 0.2, 0.2, -0.08], [s * 0.34, 0.24, 0.16], 0.12, 0.09, 5);
    L([s * 0.34, 0.24, 0.16], [s * 0.3, 0, 0.18], 0.08, 0.06, 5);
    L([s * 0.12, 0.94, 0.06], [s * 0.15, 1.06, 0.04], 0.05, 0.01, 4);
  }
}

/** Figures, slim shafts and niches on the two storeys of the tower's wall. */
function carving(out, d) {
  for (const { F, w, r, kind, a } of RIBS) {
    if (kind === 'slim' || (a === 0 && kind === 'middle')) continue;
    if (kind === 'middle') {
      for (const [y0, y1, top] of [[2.56, 3.9, 4.2], [4.7, 5.5, 5.72]]) {
        flat(out, 'dark', F, -0.3, 0.3, y0 + 0.06, y1, r + 0.03, DARK);
        for (const s of [-1, 1]) fbox(out, 'stone', F, s * 0.44 - 0.12, s * 0.44 + 0.12, y0, y1 + 0.05, r - 0.1, r + 0.16, RED);
        fbox(out, 'stone', F, -0.62, 0.62, y1, y1 + 0.12, r - 0.1, r + 0.24, RIB, { bottom: true });
        if (d < 3) continue;
        fbox(out, 'stone', F, -0.48, 0.48, y1 + 0.12, top - 0.02, r - 0.1, r + 0.14, RED);
        figure(out, 'stone', F, 0, y0 + 0.12, Math.min(0.95, (y1 - y0) * 0.85), r - 0.06, RIB, d, 0.16);
        for (const s of [-1, 1]) figure(out, 'stone', F, s * 0.82, y0 + 0.12, y0 < 3 ? 0.95 : 0.66, r, RIB, y0 < 3 ? d : 2, 0.16, s < 0);
      }
      // A miniature shrine in the base, below the niche.
      fbox(out, 'stone', F, -0.42, 0.42, 0.95, 2.3, r + 0.1, r + 0.36, RED);
      if (d === 3) for (let i = 0; i < 4; i++) fbox(out, 'stone', F, -0.48 + i * 0.05, 0.48 - i * 0.05, 1.5 + i * 0.22, 1.6 + i * 0.22, r + 0.1, r + 0.4, RIB, { bottom: true });
      continue;
    }
    for (const s of [-1, 1]) {
      const u = s * (w - 0.17);
      fbox(out, 'stone', F, u - 0.13, u + 0.13, 2.56, 3.0, r - 0.05, r + 0.12, RED);
      if (d < 3) {
        figure(out, 'stone', F, u, 3.0, 0.86, r, RIB, d, 0.15);
        continue;
      }
      figure(out, 'stone', F, u, 3.02, 0.88, r + 0.02, RIB, d, 0.16, s < 0);
      figure(out, 'stone', F, u, 4.84, 0.76, r + 0.02, RIB, 2, 0.14, s > 0);
      fbox(out, 'stone', F, u - 0.12, u + 0.12, 3.92, 4.2, r - 0.05, r + 0.12, RED, { bottom: true });
      fbox(out, 'stone', F, u - 0.16, u + 0.16, 2.72, 2.8, r, r + 0.15, RIB, { bottom: true });
    }
    if (d === 3) fbox(out, 'stone', F, -0.1, 0.1, 1.0, 2.5, r, r + 0.32, DEEP);
  }
}

/** Neck, the great ribbed disc, its cap and the stone pot. */
function crown(out, d) {
  turn(out, 'stone', T, [[15.9, 2.0], [16.45, 1.85]], pick(d, 8, 12, 16, 24), TOPD);
  const ribs = pick(d, 10, 16, 24, 48),
    prof = pick(d, [[16.05, 1.9], [16.75, 2.44], [17.3, 1.8]], [[16.05, 1.9], [16.6, 2.42], [17.0, 2.36], [17.3, 1.8]], [[16.16, 1.85], [16.36, 2.24], [16.66, 2.44], [16.96, 2.33], [17.18, 1.92]], [[16.16, 1.8], [16.24, 2.08], [16.42, 2.32], [16.66, 2.44], [16.86, 2.4], [17.04, 2.22], [17.18, 1.92]]);
  if (d < 2) turn(out, 'stone', T, prof, ribs, TOPD, { capBottom: true });
  else {
    const m = ribs * 2;
    const P = ([y, r], i) => {
      const a = (i / m) * Math.PI * 2,
        R = r * (i % 2 ? 0.95 : 1);
      return [T[0] + R * Math.cos(a), y, T[1] + R * Math.sin(a)];
    };
    for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < m; i++) quad4(out, 'stone', P(prof[j], i + 1), P(prof[j], i), P(prof[j + 1], i), P(prof[j + 1], i + 1), (i >> 1) % 2 ? TOPD : TOP);
  }
  turn(out, 'stone', T, d < 2 ? [[17.25, 1.85], [17.54, 0.3]] : [[17.14, 1.94], [17.24, 1.88], [17.28, 1.66], [17.36, 1.2], [17.44, 0.6], [17.5, 0.3]], pick(d, 8, 12, 20, 32), TOP);
  if (d < 2) return turn(out, 'stone', T, [[17.48, 0.22], [18.2, 0.42], [18.6, 0.3], [19.1, 0]], pick(d, 4, 6), GREY);
  turn(out, 'stone', T, [[17.42, 0.34], [17.68, 0.26], [17.8, 0.3], [17.98, 0.42], [18.2, 0.46], [18.42, 0.38], [18.5, 0.2], [18.58, 0.18], [18.62, 0.32], [18.74, 0.3], [18.78, 0.12], [18.94, 0.12], [19.08, 0]], d === 3 ? 18 : 10, GREY);
}

/** The stepped block over the joint between tower and hall, with miniature towers along its front. */
function joint(out, d) {
  const F = facade(T, [1, 0]);
  fbox(out, 'stone', F, -2.1, 2.1, -1.2, 6.9, 3.4, 6.2, RIBD);
  if (d > 1) for (const [y, Y, o] of [[0.8, 1.2, 0.2], [1.5, 1.8, 0.2], [2.3, 2.5, 0.16], [4.36, 4.56, 0.12], [5.8, 6.0, 0.16], [6.4, 6.6, 0.16]]) fbox(out, 'stone', F, -2.1 - o, 2.1 + o, y, Y, 3.4, 5.7, RIB, { bottom: true });
  fbox(out, 'stone', F, -1.5, 1.5, 6.8, 9.0, 3.2, 5.15, RIB);
  fbox(out, 'stone', F, -1.05, 1.05, 9.0, 10.45, 3, 4.95, RIB);
  fbox(out, 'stone', F, -0.62, 0.62, 10.4, 10.98, 2.9, 5.05, TOP, { bottom: true });
  if (d < 2) return;
  for (const s of [-1, 1]) {
    mini(out, F, s * 1.8, 6.9, 0.42, 5.4, 2.7, d, [RIB, RIBD]);
    mini(out, F, s * 1.02, 6.9, 0.34, 5.6, 3.4, d, [RIB, RIBD]);
    const G = facade([T[0], T[1] + 4.6], [0, -s]);
    if (d === 3) mini(out, G, 0, 6.9, 0.38, 2.1, 3.0, d, [RIB, RIBD]);
    if (d === 3) for (let i = 0; i < 5; i++) fbox(out, 'stone', F, s * (0.66 + i * 0.1) - 0.05, s * (0.66 + i * 0.1) + 0.05, 9.4, 10.86 - i * 0.14, 3.4, 5.06, i % 2 ? RIBD : TOP);
  }
  mini(out, F, 0, 6.9, 0.62, 5.7, 3.9, d, [RIB, RIBD]);
}

/** Half-width and height of the lower edge of every roof slab of the hall. */
const SLABS = [[5.11, 4.84], [4.77, 5.22], [4.46, 5.6], [4.13, 5.99], [3.84, 6.39], [3.56, 6.79], [3.27, 7.19], [2.95, 7.59], [2.5, 7.99], [1.98, 8.38], [1.45, 8.74], [0.95, 9.08], [0.5, 9.36]];
const STEP = [[-1, 1], [-0.6, 1], [-0.6, 1.045], [0.6, 1.045], [0.6, 1]];

function roof(out, d) {
  const side = d ? STEP : [[-1, 1]],
    list = pick(d, [SLABS[0], SLABS[8], SLABS[12]], SLABS.filter((_, i) => i % 3 === 0), SLABS, SLABS),
    rows = [];
  rows.push([plan(H, 4.7, side), 4.7, RECESS]);
  list.forEach(([h, y], i) => {
    const next = list[i + 1];
    rows.push([plan(H, h, side), y - (d > 1 ? 0.1 : 0.06), EAVE], [plan(H, h, side), y + (d > 1 ? 0.07 : 0.14), EAVE]);
    if (!next) return rows.push([plan(H, 0.24, side), 9.6, SLAB]);
    const k = d === 0 ? next[0] : next[0] - (d > 1 ? 0.12 : 0);
    rows.push([plan(H, k, side), y + (next[1] - y) * (d === 0 ? 0.96 : 0.6), SLAB], [plan(H, k, side), next[1] - (d > 1 ? 0.11 : 0.07), RECESS]);
  });
  skin(out, 'stone', rows, SLAB);
  star(out, 'stone', rows.at(-1)[0], H, 9.6, SLAB);
  if (d < 2) turn(out, 'stone', H, [[9.55, 0.2], [9.95, 0.26], [10.5, 0]], 4, GREY);
  else {
    turn(out, 'stone', H, [[9.58, 0.3], [9.66, 0.3], [9.7, 0.14], [9.78, 0.16], [9.86, 0.23], [10.02, 0.25], [10.12, 0.22], [10.16, 0.27], [10.22, 0.24], [10.34, 0.1], [10.38, 0.13], [10.5, 0]], d === 3 ? 14 : 8, GREY);
    if (d === 3) for (const F of sides(H, 0)) rod(out, 'stone', F.P(0, 9.98, 0.25), F.P(0, 10.2, 0.27), 0.03, 0.03, GREY);
  }
  if (d < 2) return;
  // Upturned knobs along the slab edges.
  for (const [i, [h, y]] of SLABS.slice(0, 9).entries())
    for (const F of sides(H, 0))
      for (const [u, o] of d === 3 ? [[-0.97, 1], [-0.76, 1], [-0.4, 1.045], [0.4, 1.045], [0.76, 1], [0.97, 1]] : [[-0.78, 1], [0, 1.045], [0.78, 1]]) {
        const c = u * h + (i % 2 ? 0.08 : -0.05) * (Math.abs(u) < 0.9 ? 1 : 0),
          e = o * h,
          w = 0.09;
        const p = [F.P(c - w, y + 0.03, e + 0.03), F.P(c + w, y + 0.03, e + 0.03), F.P(c + w * 0.8, y + 0.2, e - 0.06), F.P(c - w * 0.8, y + 0.2, e - 0.06)];
        quad4(out, 'stone', ...p, SLAB);
        for (const [a, b, s] of [[p[1], p[2], 1], [p[0], p[3], -1]]) {
          const q = F.P(c + s * w, y + 0.06, e - 0.18);
          if (s > 0) tri(out, 'stone', a, q, b, EAVE);
          else tri(out, 'stone', q, a, b, EAVE);
        }
        quad4(out, 'stone', p[3], p[2], F.P(c + w, y + 0.06, e - 0.2), F.P(c - w, y + 0.06, e - 0.2), SLAB);
      }
}

/** A round pillar on crouching beasts, coiled by a snake with a raised hood at the door. */
function pillar(out, F, u, e, d, snake) {
  const c = F.P(u, 0, e);
  const at = [c[0], c[2]];
  fbox(out, 'stone', F, u - 0.46, u + 0.46, 1.0, 1.46, e - 0.6, e + 0.46, WALL);
  if (d < 2) return fbox(out, 'stone', F, u - 0.36, u + 0.36, 1.46, 4.3, e - 0.6, e + 0.34, WALL);
  fbox(out, 'stone', F, u - 0.36, u + 0.36, 1.44, 2.5, e - 0.6, e + 0.22, ROSE);
  if (d === 3) {
    for (const y of [1.08, 1.26]) fbox(out, 'stone', F, u - 0.5, u + 0.5, y, y + 0.09, e - 0.6, e + 0.5, PALE, { bottom: true });
    // Three elephants kneeling under three lions.
    for (const s of [-1, 0, 1]) {
      const b = u + s * 0.3,
        L = (p, q, a, k, n = 6) => rod(out, 'stone', F.P(b + p[0], p[1], e + p[2]), F.P(b + q[0], q[1], e + q[2]), a, k, WALL, n);
      L([0, 1.82, 0.1], [0, 1.72, 0.42], 0.16, 0.13);
      L([0, 1.72, 0.4], [0, 1.46, 0.46], 0.06, 0.04, 5);
      for (const k of [-1, 1]) L([k * 0.09, 1.7, 0.3], [k * 0.1, 1.45, 0.36], 0.05, 0.05, 5);
      L([0, 2.1, 0.1], [0, 2.2, 0.38], 0.15, 0.13);
      L([0, 2.24, 0.34], [0, 2.22, 0.52], 0.13, 0.08);
      for (const k of [-1, 1]) L([k * 0.09, 2.1, 0.3], [k * 0.08, 1.88, 0.44], 0.045, 0.04, 5);
    }
  } else fbox(out, 'stone', F, u - 0.42, u + 0.42, 1.9, 2.4, e - 0.4, e + 0.4, WALL, { bottom: true });
  const r = 0.33;
  turn(out, 'stone', at, d === 3 ? [[2.4, 0.42], [2.5, 0.43], [2.6, 0.36], [2.66, r], [4.1, r * 0.96], [4.16, r * 1.15], [4.3, r * 1.15]] : [[2.4, 0.4], [2.6, r], [4.3, r]], d === 3 ? 14 : 8, WALL, { capBottom: true });
  if (d < 3) return snake && fbox(out, 'stone', F, u - 0.16, u + 0.16, 3.5, 4.2, e + 0.2, e + 0.42, PALE, { bottom: true });
  if (!snake) {
    for (const y of [2.86, 3.5]) turn(out, 'stone', at, [[y, r], [y + 0.04, r * 1.12], [y + 0.12, r * 1.12], [y + 0.16, r]], 14, PALE);
    return;
  }
  // The coil and the half-human serpent with its fan of hoods.
  const coil = (k) => {
    const t = k * 1.55 * Math.PI * 2 * snake;
    return F.P(u + (r + 0.03) * Math.sin(t), 2.72 + k * 0.95, e + (r + 0.03) * Math.cos(t));
  };
  for (let i = 0; i < 22; i++) rod(out, 'stone', coil(i / 22), coil((i + 1.05) / 22), 0.05 + (i / 22) * 0.05, 0.05 + ((i + 1) / 22) * 0.05, PALE, 5);
  const L = (p, q, a, b, n = 6) => rod(out, 'stone', F.P(u + p[0], p[1], e + r + p[2]), F.P(u + q[0], q[1], e + r + q[2]), a, b, PALE, n);
  L([0, 3.56, 0.02], [0, 3.92, 0.08], 0.09, 0.13, 7);
  for (const s of [-1, 1]) {
    L([s * 0.12, 3.88, 0.08], [s * 0.17, 3.7, 0.1], 0.04, 0.035, 5);
    L([s * 0.17, 3.7, 0.1], [0, 3.72, 0.2], 0.035, 0.03, 5);
  }
  const hd = F.P(u, 0, e + r + 0.09);
  turn(out, 'stone', [hd[0], hd[2]], [[3.93, 0.05], [3.98, 0.08], [4.06, 0.08], [4.14, 0.05], [4.2, 0]], 8, PALE);
  for (let i = -3; i <= 3; i++) L([i * 0.03, 3.98, 0.0], [i * 0.075, 4.24 - Math.abs(i) * 0.045, 0.05], 0.045, 0.04, 5);
}

/** A stout crouching lion with a heavy maned head, facing +u: l long from rump to nose. */
function lion(out, F, y, l, d) {
  if (d < 2) return beast(out, 'stone', F, 0, y, l * 0.9, 0, WALL, d);
  const L = (p, q, a, b, n = 7, c = PALE) => rod(out, 'stone', F.P(p[0] * l, y + p[1] * l, p[2] * l), F.P(q[0] * l, y + q[1] * l, q[2] * l), a * l, b * l, c, d === 3 ? n : 4);
  L([-0.5, 0.24, 0], [-0.3, 0.26, 0], 0.1, 0.24);
  L([-0.32, 0.26, 0], [0.12, 0.38, 0], 0.24, 0.22);
  L([0.06, 0.32, 0], [0.2, 0.62, 0], 0.23, 0.22);
  L([0.02, 0.62, 0], [0.24, 0.7, 0], 0.17, 0.26, 9);
  L([0.22, 0.7, 0], [0.34, 0.69, 0], 0.26, 0.19, 9);
  L([0.3, 0.72, 0], [0.5, 0.68, 0], 0.15, 0.11);
  for (const s of [-1, 1]) {
    L([0.14, 0.34, s * 0.13], [0.24, 0, s * 0.15], 0.085, 0.07, 6);
    L([0.2, 0.04, s * 0.15], [0.36, 0.04, s * 0.15], 0.06, 0.05, 5);
    L([-0.34, 0.24, s * 0.17], [-0.08, 0.14, s * 0.22], 0.14, 0.08, 6);
    L([-0.1, 0.05, s * 0.22], [0.1, 0.04, s * 0.22], 0.06, 0.05, 5);
    if (d === 3) L([0.2, 0.86, s * 0.12], [0.2, 0.98, s * 0.15], 0.05, 0.01, 4);
  }
  if (d === 3) {
    L([-0.48, 0.24, 0.06], [-0.5, 0.5, 0.1], 0.05, 0.04, 5);
    L([-0.5, 0.48, 0.1], [-0.34, 0.56, 0.1], 0.04, 0.05, 5);
    fbox(out, 'dark', F, 0.4 * l, 0.505 * l, y + 0.6 * l, y + 0.63 * l, -0.1 * l, 0.1 * l, FACE);
  }
}

/** A bay of the hall under its own eaves and the stepped block that carries a lion. `e` is its depth from the axis. */
function porch(out, F, d, door, seat = true) {
  const [w, e, y] = door ? [1.95, 5.42, 4.93] : [2.0, 5.76, 4.55];
  // Walls either side of the opening, lintel and eave slab.
  const o = door ? 0.95 : 0.88;
  for (const s of [-1, 1]) fbox(out, 'stone', F, s > 0 ? o : -w + 0.35, s > 0 ? w - 0.35 : -o, 0.9, y, 4.6, e - (door ? 0.25 : 0.1), WALL);
  fbox(out, 'stone', F, -w + 0.1, w - 0.1, door ? 4.26 : 3.2, y - 0.08, 4.5, e + (door ? 0.24 : -0.2), door ? ROSE : WALL, { bottom: true });
  for (const s of [-1, 1]) pillar(out, F, s * 1.42, door ? e + 0.02 : e - 0.12, d, door ? s : 0);
  const eave = (half, front, lo, hi, back) => {
    const P = F.P;
    fbox(out, 'stone', F, -half, half, lo - 0.1, lo + 0.05, 4.2, front, EAVE, { bottom: true });
    quad4(out, 'stone', P(-half, lo + 0.05, front), P(half, lo + 0.05, front), P(half - 0.3, hi, back), P(-half + 0.3, hi, back), SLAB);
    for (const s of [-1, 1]) {
      const q = [P(s * half, lo + 0.05, front), P(s * half, lo + 0.05, 4), P(s * (half - 0.3), hi, 4), P(s * (half - 0.3), hi, back)];
      quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), SLAB);
    }
    if (d > 1) for (const u of [-0.92, -0.45, 0, 0.45, 0.92]) fbox(out, 'stone', F, u * half - 0.07, u * half + 0.07, lo, lo + 0.17, front - 0.12, front + 0.02, SLAB);
  };
  eave(door ? 2.2 : 2.14, e + (door ? 0.52 : 0.4), y, y + 0.36, e - 0.1);
  eave(door ? 1.62 : 1.5, e + (door ? 0.2 : 0.12), y + 0.42, y + 0.66, e - 0.3);
  // The stepped block, carved with an arch, and its lion.
  const b = y + 0.68,
    front = e + 0.05,
    steps = d < 2 ? [[0.92, 0, 1.0], [0.62, 1.0, 1.9]] : [[0.98, 0, 0.18], [0.92, 0.18, 0.82], [0.76, 0.82, 1.22], [0.6, 1.22, 1.62], [0.52, 1.62, 1.9]],
    top = b + (door ? 1.9 : 2.2),
    k = door ? 1 : 2.2 / 1.9;
  for (const [i, [h, lo, hi]] of steps.entries()) fbox(out, 'stone', F, -h, h, b + lo * k, b + hi * k, 2.6, front - i * 0.07 - 0.02, i % 2 ? OCHRE : PALE, { bottom: true });
  if (d > 1) {
    kudu(out, 'stone', F, 0, b + 0.22 * k, 0.42, front - 0.3, front + 0.04, d, [PALE, FACE]);
    if (d === 3) {
      for (const s of [-1, 1]) {
        rod(out, 'stone', F.P(s * 0.42, b + 0.3 * k, front - 0.05), F.P(s * 0.68, b + 0.62 * k, front - 0.05), 0.07, 0.06, PALE, 6);
        rod(out, 'stone', F.P(s * 0.68, b + 0.6 * k, front - 0.05), F.P(s * 0.78, b + 0.34 * k, front - 0.05), 0.06, 0.04, PALE, 6);
      }
      figure(out, 'stone', F, 0, b + 0.3 * k, 0.42, front + 0.05, PALE, d, 0.16);
    }
  }
  // The south bay has lost its lion: only the block is left.
  if (d && seat) {
    const [ox, , oz] = F.P(0, 0, front - 0.72),
      [nx, , nz] = F.P(0, 0, front - 0.72 + 1);
    lion(out, facade([ox, oz], [nx - ox, nz - oz]), top, 1.3, d);
  }
  if (door) {
    // The opening in its carved frame, nine small gods on the lintel, the round step.
    flat(out, 'stone', F, -o, o, 1.15, 4.3, 5.14, ROSE);
    flat(out, 'dark', F, -0.46, 0.46, 1.62, 3.74, 5.16, DARK);
    if (d < 2) return;
    for (const s of [-1, 1]) {
      for (const [i, [a, b2]] of [[0.46, 0.6], [0.63, 0.76], [0.79, 0.95]].entries()) fbox(out, 'stone', F, s > 0 ? a : -b2, s > 0 ? b2 : -a, 1.2, 3.86 + i * 0.12, 4.8, 5.22 + i * 0.08, i % 2 ? PALE : ROSE);
      fbox(out, 'stone', F, s * 0.7 - 0.17, s * 0.7 + 0.17, 1.1, 1.72, 4.6, 5.42, WALL);
      if (d === 3) figure(out, 'stone', F, s * 0.7, 1.9, 0.55, 5.32, PALE, d, 0.14, s < 0);
    }
    for (const [i, [a, b2]] of [[3.72, 3.86], [3.88, 4.0], [4.02, 4.14]].entries()) fbox(out, 'stone', F, -0.62 - i * 0.16, 0.62 + i * 0.16, a, b2, 4.8, 5.22 + i * 0.08, i % 2 ? PALE : ROSE, { bottom: true });
    const c = F.P(0, 0, 5.62);
    turn(out, 'stone', [c[0], c[2]], [[1.1, 0.4], [1.18, 0.5], [1.32, 0.52], [1.36, 0.4]], d === 3 ? 18 : 10, PALE, { capTop: true });
    fbox(out, 'stone', F, -0.44, 0.44, 1.1, 1.62, 4.7, 5.34, WALL);
    if (d < 3) return;
    fbox(out, 'stone', F, -0.2, 0.2, 3.76, 4.2, 4.9, 5.5, PALE, { bottom: true });
    for (let i = -4; i <= 4; i++) {
      flat(out, 'stone', F, i * 0.36 - 0.15, i * 0.36 + 0.15, 4.4, 4.76, e + 0.25, RECESS);
      const g = F.P(i * 0.36, 0, e + 0.27);
      turn(out, 'stone', [g[0], g[2]], [[4.42, 0.13], [4.5, 0.13], [4.54, 0.08], [4.62, 0.09], [4.64, 0.045], [4.7, 0.06], [4.76, 0.0]], 7, WALL);
    }
    return;
  }
  // The window: five turned balusters in front of the dark.
  flat(out, 'dark', F, -o, o, 1.7, 3.22, e - 0.28, DARK);
  fbox(out, 'stone', F, -o - 0.1, o + 0.1, 0.9, 1.72, 4.5, e - 0.12, WALL);
  if (d < 2) return;
  for (let i = -2; i <= 2; i++) {
    const c = F.P(i * 0.36, 0, e - 0.16);
    turn(out, 'stone', [c[0], c[2]], d === 3 ? [[1.7, 0.13], [1.86, 0.13], [1.9, 0.08], [2.02, 0.12], [2.14, 0.07], [2.2, 0.115], [2.62, 0.1], [2.68, 0.07], [2.74, 0.13], [2.84, 0.13], [2.88, 0.1], [3.2, 0.12]] : [[1.7, 0.12], [2.3, 0.08], [3.2, 0.12]], d === 3 ? 8 : 4, ROSE);
  }
}

/** The square hall: moulded base with stone straps, patched ashlar, slabbed roof. */
function hall(out, d) {
  const side = [[-1, 0.985], [-0.66, 0.985], [-0.66, 1.03], [0.66, 1.03], [0.66, 0.985]],
    ring = d ? plan(H, 4.72, side) : rect(H[0] - 4.8, H[1] - 4.8, H[0] + 4.8, H[1] + 4.8);
  mould(out, 'stone', ring, pick(d, [[0, -1.2], [0, 4.8]], [[0.16, -1.2], [0.16, 2], [0, 2.4], [0, 4.76]], [[0.2, -1.2], [0.2, 1.4], [0.1, 1.5], [0.24, 1.66], [0.24, 1.84], [0.06, 1.98], [0.18, 2.06], [0.18, 2.3], [0, 2.42], [0, 4.4], [0.12, 4.5], [0.12, 4.76]], [[0.2, -1.2], [0.2, 1.36], [0.1, 1.48], [0.2, 1.58], [0.26, 1.7], [0.24, 1.82], [0.14, 1.9], [0.06, 1.92], [0.06, 1.98], [0.17, 2.02], [0.17, 2.12], [0.07, 2.16], [0.07, 2.2], [0.17, 2.24], [0.17, 2.34], [0, 2.44], [0, 4.4], [0.1, 4.46, PALE], [0.1, 4.56, PALE], [0.02, 4.6], [0.02, 4.78]]), WALL);
  if (d === 3) {
    const tones = [WALL, WARM, DULL, WALL, OCHRE, DULL, WARM, ROSE, WALL, DULL, PALE];
    for (const [k, F] of faces(ring).entries()) {
      if (F.length < 1) continue;
      for (let j = 0; j < 5; j++) {
        const y = 2.46 + j * 0.388,
          m = Math.max(2, Math.round(F.length / (0.62 + ((j * 7 + k * 3) % 5) * 0.09)));
        for (let i = 0; i < m; i++) {
          const t = tones[(i * 5 + j * 3 + k * 7 + ((i * j) % 3)) % 11];
          if (t !== WALL) flat(out, 'stone', F, (i * F.length) / m + 0.012, ((i + 1) * F.length) / m - 0.012, y, y + 0.372, 0.018, t);
        }
      }
      for (const u of F.length > 3 ? [0.6, F.length - 0.6] : [F.length * 0.3, F.length * 0.85]) {
        fbox(out, 'stone', F, u - 0.075, u + 0.075, 1.4, 2.42, 0, 0.29, PALE);
        tri(out, 'stone', F.P(u - 0.2, 1.4, 0.28), F.P(u + 0.2, 1.4, 0.28), F.P(u, 1.7, 0.3), PALE);
      }
    }
  }
  roof(out, d);
  const S = sides(H, 0);
  porch(out, S[0], d, true);
  porch(out, S[1], d, false);
  porch(out, S[3], d, false, false);
  platform(out, d);
}

/** The stepped stone platform under the hall and the stair to the door. */
function platform(out, d) {
  const [x, z] = H;
  const lift = (h, y, color) => {
    const r = rect(x - h, z - 5.0, x + h, z + h);
    // Their back faces stand a little apart: three looks on one plane would be taken apart, and leave slits.
    box(out, 'stone', x - h, -1.2, z - 5.0 - (h - 5.62) * 0.2, x + h, y, z + h, color);
    return r;
  };
  if (d < 2) lift(5.75, 1.16, FOOT);
  else {
    lift(5.62, 1.16, FOOT);
    lift(5.95, 0.76, EAVE);
    lift(6.25, 0.38, FOOT);
  }
  if (d === 3)
    // Joints of the big blocks.
    for (const [k, [h, y0, y1]] of [[6.25, 0, 0.37], [5.95, 0.39, 0.75], [5.62, 0.78, 1.15]].entries())
      for (const [F, a, b] of [[facade([x, z + h], [1, 0]), -h, h], [facade([x + h, z], [0, -1]), -h, 5], [facade([x - h, z], [0, 1]), -5, h]])
        for (let i = 0; i < 12; i++) {
          const w = (b - a) / 12,
            u = a + (i + (k % 2 ? 0.5 : 0)) * w;
          if (u + w < b + 0.01) flat(out, 'stone', F, u + 0.02, u + w - 0.02, y0 + 0.01, y1 - 0.01, 0.015, [FOOT, PALE, EAVE, FOOT][(i * 3 + k) % 4]);
        }
  // Stair of five steps between stepped side blocks.
  const F = facade([0, z], [1, 0]);
  fbox(out, 'stone', F, -2.1, 2.1, -1.2, 1.16, 5, 6.5, FOOT);
  // It steps out under the two side bays.
  for (const [k, E] of sides(H, 0).entries()) if (k % 2) for (const [w, y, e, c] of d < 2 ? [[2.3, 1.14, 6.4, FOOT]] : [[2.2, 1.14, 6.34, FOOT], [2.4, 0.6, 6.62, EAVE]]) fbox(out, 'stone', E, -w, w, -1.2, y, 5, e, c);
  if (d < 2) return fbox(out, 'stone', F, -1.9, 1.9, -1.2, 0.6, 6.4, 8.1, EAVE);
  stairs(out, 'stone', F, -1.3, 1.3, 0, 1.16, 6.45, 8.5, 5, FOOT, -0.8);
  for (const s of [-1, 1]) for (const [a, b, y, c, w] of [[6.4, 7.12, 0.94, PALE, 0], [7.07, 7.82, 0.64, EAVE, 0.02], [7.77, 8.46, 0.34, PALE, 0]]) fbox(out, 'stone', F, s > 0 ? 1.28 - w : w - 1.95, s > 0 ? 1.95 - w : w - 1.28, -0.8, y, a, b, c);
}

function draw(out, d) {
  tower(out, d);
  joint(out, d);
  hall(out, d);
}

const build = (detail, maxTriangles) => layered(outward((out) => draw(out, detail), { maxTriangles }), { over: ['stone', 'dark'] });
export const buildSkyline = build(0, 1000);
export const buildDistrict = build(1, 4000);
export const buildStreet = build(2, 16000);
export const buildCloseup = build(3, 64000);
