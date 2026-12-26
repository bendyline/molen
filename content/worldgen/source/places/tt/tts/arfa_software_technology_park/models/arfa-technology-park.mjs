/**
 * Arfa Karim Tower, its glazed entrance hall on the Ferozepur Road side and the garage block behind.
 *
 * The plan is the mapped outline drawn as two smooth curves that meet in two points. Heights were read
 * from two open photographs, one of the northern point (Arfa Karim Tower Lahore.jpg) and one of the road
 * side (Arfa Software Technology Park, Ferozepur Road, Lahore.jpg), with cameras solved from the mapped
 * plan and the published 106 m. Three high and fourteen equal storeys end at 85 m. Each broad side carries
 * pale bands and ends in a pale shield; the two points stay all glass. A dark louvre crown stands on the
 * northern point at 106 m and falls toward the south, where it stops short and the glass point ends lower.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { garageOutline, podiumOutline, towerOutline } from './alignment.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.87, metallic: 0 },
  aluminum: { graph: 'metal_painted', slot: 'trim', roughness: 0.58, metallic: 0.18 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.83, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.37, metallic: 0.18 },
};

const BAND = rgb('d8cfc2'),
  SHIELD = rgb('d2c7b8'),
  RIM = rgb('b39c86'),
  LOUVRE = rgb('4b4746'),
  BLADE = rgb('8b8784'),
  LEDGE = rgb('3f4448'),
  GLASS = ['2f7488', '2b6c82', '347d8f', '2a6579'].map((c) => rgb(c)),
  SPANDREL = rgb('285766'),
  NOTCH = rgb('1f3a46'),
  HALL = rgb('6d9fa3'),
  POST = rgb('c9cec9'),
  PANEL = rgb('cdc3b3'),
  RIBBON = rgb('3b5653'),
  RIBBON_GREEN = rgb('5f9a7c'),
  DECK = rgb('b3aca0'),
  STONE = rgb('b7ad9f'),
  EMBLEM = rgb('2f7d4a');

// Storeys: a plinth, three high floors beside the entrance hall, then fourteen equal ones.
const BASE = 2.95,
  LOW = [8.95, 14.95, 21],
  PITCH = 4.574,
  TOP = 21 + 14 * PITCH,
  CROWN = 106,
  DECK_Y = TOP - 0.2;
const STOREYS = [
  [BASE, LOW[0]],
  [LOW[0], LOW[1]],
  [LOW[1], LOW[2]],
  ...Array.from({ length: 14 }, (_, k) => [21 + k * PITCH, 21 + (k + 1) * PITCH]),
];
/** Heights over the distance along the wall from the northern point. */
const line = (table) => (n) => {
  if (n <= table[0][0]) return table[0][1];
  if (n >= table.at(-1)[0]) return table.at(-1)[1];
  const i = table.findIndex(([at]) => at >= n);
  const [a, y] = table[i - 1],
    [b, Y] = table[i];
  return y + ((Y - y) * (n - a)) / (b - a);
};
/** The pale shield: a steep rounded shoulder in the north, then a long fall to the south. */
const shieldTop = line([
  [8.4, TOP + 1.4],
  [10, 94.3],
  [11.6, 98.4],
  [13.4, 101.4],
  [17.6, 102],
  [23, 101.2],
  [29, 99.6],
  [38, 96.6],
  [47, 94.4],
  [59, 92.4],
  [68, 91.2],
  [75, 89.6],
]);
/** The louvre crown, and how far short of the southern point it stops. */
const crownTop = line([
  [22, CROWN],
  [29, 104.7],
  [38, 102.4],
  [47, 99.9],
  [57, 98],
  [66, 96.5],
]);
const CROWN_END = 15.7;

/** A smooth curve through the mapped points of one side, by distance from its first point. */
function curve(points) {
  const at = (i) => points[Math.min(points.length - 1, Math.max(0, i))];
  const path = [points[0]];
  for (let i = 0; i + 1 < points.length; i++) {
    const [p, a, b, q] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12,
        u = t * t,
        w = u * t;
      path.push(
        [0, 1].map(
          (j) =>
            0.5 *
            (2 * a[j] +
              (b[j] - p[j]) * t +
              (2 * p[j] - 5 * a[j] + 4 * b[j] - q[j]) * u +
              (3 * a[j] - p[j] - 3 * b[j] + q[j]) * w),
        ),
      );
    }
  }
  const far = [0];
  for (let i = 1; i < path.length; i++)
    far.push(far[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const length = far.at(-1);
  const place = (s) => {
    let i = 1;
    while (i < far.length - 1 && far[i] < s) i++;
    const t = (s - far[i - 1]) / (far[i] - far[i - 1]);
    return path[i].map((v, j) => path[i - 1][j] + (v - path[i - 1][j]) * t);
  };
  return { length, place };
}

const NORTH = towerOutline[11],
  SOUTH = towerOutline[4];
// Both sides run with the wall's outside on the right hand of someone walking south to north or back.
const EAST = { ...curve([SOUTH, ...towerOutline.slice(5, 11), NORTH]), fromSouth: true };
const WEST = curve([NORTH, ...towerOutline.slice(12), ...towerOutline.slice(0, 4), SOUTH]);

/**
 * One broad side as stations along the wall. P(i, y, d) is station i at height y, d metres out;
 * at the two points the offsets of both sides meet on one line.
 */
function side(C, marks) {
  const half = C.length / 2;
  const s = [...marks.filter((m) => m < half - 1), half];
  const all = [...s, ...s.slice(0, -1).reverse().map((m) => C.length - m)];
  const points = all.map((m) => C.place(m));
  const dir = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  const wall = points.slice(1).map((p, i) => dir(points[i], p));
  const normal = points.map((_, i) => {
    const a = wall[Math.max(0, i - 1)],
      b = wall[Math.min(wall.length - 1, i)];
    const k = 1 / (1 + a[0] * b[0] + a[1] * b[1]);
    return [(a[0] + b[0]) * k, (a[1] + b[1]) * k];
  });
  return {
    all,
    fromSouth: C.fromSouth,
    points,
    normal,
    wall,
    near: (i) => Math.min(all[i], C.length - all[i]),
    north: (i) => (C.fromSouth ? C.length - all[i] : all[i]),
  };
}
function sidesOf(marks) {
  const sides = [side(EAST, marks), side(WEST, marks)];
  // At the points the wall lines of the two sides cross: use one shared direction for both.
  for (const [a, i, b, j] of [
    [sides[0], 0, sides[1], -1],
    [sides[1], 0, sides[0], -1],
  ]) {
    const m = a.wall.at(i),
      n = b.wall.at(j),
      k = 1 / (1 + m[0] * n[0] + m[1] * n[1]);
    const shared = [(m[0] + n[0]) * k, (m[1] + n[1]) * k];
    a.normal[0] = shared;
    b.normal[b.normal.length - 1] = shared;
  }
  for (const S of sides)
    S.P = (i, y, d = 0) => [
      S.points[i][0] + S.normal[i][0] * d,
      y,
      S.points[i][1] + S.normal[i][1] * d,
    ];
  return sides;
}

const STRIP = 7.5,
  SLOT = 8.4;
const MARKS = {
  master: [0, 3.75, STRIP, SLOT, 10, 11.6, 13.4, CROWN_END, 19, 23, 29, 35],
  district: [0, STRIP, SLOT, 10, 13.4, CROWN_END, 21, 30],
  skyline: [0, STRIP, CROWN_END, 27],
};

function tower(out, tier) {
  const master = tier === 'master',
    skyline = tier === 'skyline';
  const storeys = skyline
    ? [0, 3, 6, 9, 12, 15].map((k) => [STOREYS[k][0], STOREYS[Math.min(16, k + 2)][1]])
    : STOREYS;
  for (const S of sidesOf(MARKS[tier])) {
    const face = (slot, i, y0, y1, d, color, Y0 = y0, Y1 = y1) =>
      quad4(out, slot, S.P(i, y0, d), S.P(i + 1, Y0, d), S.P(i + 1, Y1, d), S.P(i, y1, d), color);
    /** A wall square to the side at station i, between two depths, seen from the +s or -s end. */
    const cheek = (slot, i, y0, y1, a, b, color, turned) => {
      const q = [S.P(i, y0, a), S.P(i, y0, b), S.P(i, y1, b), S.P(i, y1, a)];
      quad4(out, slot, ...(turned ? q.reverse() : q), color);
    };
    const last = S.points.length - 2;
    const mid = S.all[S.all.length - 1] / 2;
    for (let i = 0; i <= last; i++) {
      const m = Math.min(S.near(i), S.near(i + 1));
      const M = Math.max(S.near(i), S.near(i + 1));
      const first = S.all[i] < mid;
      const strip = M <= STRIP + 0.01,
        slot = !strip && M <= SLOT + 0.01;
      const back = strip ? -0.3 : slot ? -0.9 : 0;
      face('stone', i, -6.9, BASE, 0, STONE);
      if (back) quad4(out, 'stone', S.P(i, BASE, 0), S.P(i + 1, BASE, 0), S.P(i + 1, BASE, back), S.P(i, BASE, back), STONE);
      if (slot) {
        face('glass', i, BASE, TOP, back, NOTCH);
        const outer = first ? i + 1 : i,
          inner = first ? i : i + 1;
        cheek('aluminum', outer, BASE, TOP, back, 0, BAND, !first);
        cheek('glass', inner, BASE, TOP, back, -0.3, NOTCH, first);
        quad4(out, 'aluminum', S.P(i, TOP, -0.9), S.P(i + 1, TOP, -0.9), S.P(i + 1, TOP, 0), S.P(i, TOP, 0), RIM);
      } else
        for (const [j, [low, high]] of storeys.entries()) {
          const split = high - (high - low) * (strip ? 0.36 : 0.4);
          const color = GLASS[(i * 5 + j * 3) % 4];
          face('glass', i, low, split, back, color);
          face(strip ? 'glass' : 'aluminum', i, split, high, back, strip ? SPANDREL : BAND);
          if (master)
            for (const y of [split, high - 0.15]) face('aluminum', i, y - 0.13, y + 0.13, back + 0.07, LEDGE);
          if (master && !strip)
            quad4(out, 'aluminum', S.P(i, low, 0.05), edge(S, i, 0.09, low, 0.05), edge(S, i, 0.09, split, 0.05), S.P(i, split, 0.05), LEDGE);
        }
      // The crown: the pale shield in front, the dark louvres behind and over it.
      const [N, M2] = [S.north(i), S.north(i + 1)];
      const shield = !strip && !slot;
      const crown = Math.max(N, M2) <= S.all.at(-1) - CROWN_END + 0.1;
      const [a, b] = [shieldTop(N), shieldTop(M2)];
      const [c, d] = [crownTop(N), crownTop(M2)];
      if (shield) {
        face('aluminum', i, TOP, a, 0, SHIELD, TOP, b);
        const rim = master ? 0.3 : 0;
        quad4(out, 'aluminum', S.P(i, a, rim), S.P(i + 1, b, rim), S.P(i + 1, b, -0.7), S.P(i, a, -0.7), RIM);
        if (master) {
          quad4(out, 'aluminum', S.P(i, a - 0.45, rim), S.P(i + 1, b - 0.45, rim), S.P(i + 1, b, rim), S.P(i, a, rim), RIM);
          quad4(out, 'aluminum', S.P(i, a - 0.45, 0), S.P(i + 1, b - 0.45, 0), S.P(i + 1, b - 0.45, rim), S.P(i, a - 0.45, rim), RIM);
        }
      }
      const [p, q] = shield ? [a, b] : [TOP, TOP];
      // Inside, one wall from the roof deck up to whatever stands in front of it.
      const [e, f] = crown ? [c - 3, d - 3] : [p, q];
      quad4(out, 'aluminum', S.P(i + 1, DECK_Y, -0.7), S.P(i, DECK_Y, -0.7), S.P(i, e, -0.7), S.P(i + 1, f, -0.7), LOUVRE);
      // Where the shield or the louvres stop, their end shows.
      const southmost = S.fromSouth ? i : i + 1;
      if (shield && Math.abs(S.all.at(-1) - S.north(southmost) - (skyline ? STRIP : SLOT)) < 0.2)
        cheek('aluminum', southmost, TOP, shieldTop(S.north(southmost)), -0.7, 0, RIM, southmost !== i);
      if (!crown && !shield) quad4(out, 'aluminum', S.P(i, TOP, slot ? 0 : -0.3), S.P(i + 1, TOP, slot ? 0 : -0.3), S.P(i + 1, TOP, -0.7), S.P(i, TOP, -0.7), LEDGE);
      if (!crown) continue;
      face('aluminum', i, p - (shield ? 0.2 : 0), c - 3, -0.3, LOUVRE, q - (shield ? 0.2 : 0), d - 3);
      quad4(out, 'aluminum', S.P(i, c - 3, -0.3), S.P(i + 1, d - 3, -0.3), S.P(i + 1, d - 3, -0.7), S.P(i, c - 3, -0.7), BLADE);
      if (Math.abs(S.all.at(-1) - S.north(southmost) - CROWN_END) < 0.2)
        cheek('aluminum', southmost, shieldTop(S.north(southmost)), crownTop(S.north(southmost)) - 3, -0.7, -0.3, LOUVRE, southmost !== i);
      const blades = skyline
        ? [[-2.1, 0]]
        : [
            [-2.55, -1.95],
            [-1.6, -1],
            [-0.6, 0],
          ];
      for (const [y, Y] of blades) blade(out, S, i, [c + y, d + y], [c + Y, d + Y]);
      if (!skyline && i % 2 === 0) {
        const [x, , z] = S.P(i, 0, -0.72);
        abox(out, 'aluminum', [x - 0.12, c - 3.3, z - 0.12], [x + 0.12, c - 0.25, z + 0.12], BLADE);
      }
      if (master)
        for (let y = TOP + 0.9; y < Math.min(c, d) - 3.2; y += 1.15) {
          if (y < Math.max(p, q) + 0.6) continue;
          quad4(out, 'aluminum', S.P(i, y, -0.22), S.P(i + 1, y, -0.22), S.P(i + 1, y + 0.17, -0.22), S.P(i, y + 0.17, -0.22), BLADE);
        }
    }
    if (master) emblem(out, S);
  }
  const ring = sidesOf(MARKS[tier]).flatMap((S) =>
    S.points.slice(0, -1).map((_, i) => {
      const [x, , z] = S.P(i, 0, -0.65);
      return [x, z];
    }),
  );
  extrude(out, 'roof', ring, DECK_Y - 0.4, DECK_Y, DECK);
  abox(out, 'stone', [-7.2, DECK_Y, -9.3], [8.7, DECK_Y + 6.2, 7.5], STONE, { bottom: false });
}
/** Part of a wall section: the point `u` metres past station i. */
function edge(S, i, u, y, d) {
  const a = S.P(i, y, d),
    b = S.P(i + 1, y, d),
    l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  return [a[0] + ((b[0] - a[0]) * u) / l, y, a[2] + ((b[2] - a[2]) * u) / l];
}
/** One louvre of the crown along a wall section, from its lower to its upper edge at both stations. */
function blade(out, S, i, [y, v], [Y, V]) {
  const [d0, d1] = [-0.6, -0.3];
  const q = (...points) => quad4(out, 'aluminum', ...points, LOUVRE);
  q(S.P(i, y, d1), S.P(i + 1, v, d1), S.P(i + 1, V, d1), S.P(i, Y, d1));
  q(S.P(i, Y, d1), S.P(i + 1, V, d1), S.P(i + 1, V, d0), S.P(i, Y, d0));
  q(S.P(i, y, d0), S.P(i + 1, v, d0), S.P(i + 1, v, d1), S.P(i, y, d1));
  q(S.P(i + 1, v, d0), S.P(i, y, d0), S.P(i, Y, d0), S.P(i + 1, V, d0));
}
/** The round green emblem on the shield near the northern shoulder. */
function emblem(out, S) {
  const i = S.points.findIndex((_, k) => k + 1 < S.points.length && Math.abs((S.north(k) + S.north(k + 1)) / 2 - 21) < 2.5);
  const a = S.P(i, 96, 0.12),
    b = S.P(i + 1, 96, 0.12),
    l = Math.hypot(b[0] - a[0], b[2] - a[2]),
    ux = (b[0] - a[0]) / l,
    uz = (b[2] - a[2]) / l;
  fan(
    out,
    'aluminum',
    Array.from({ length: 10 }, (_, n) => {
      const t = (n * Math.PI) / 5,
        u = l / 2 + 1.6 * Math.cos(t);
      return [a[0] + ux * u, 96 + 1.7 * Math.sin(t), a[2] + uz * u];
    }),
    EMBLEM,
  );
}

/** The tall clear entrance hall: slender posts, a pale roof edge at 20 m and glass from the ground. */
function podium(out, tier) {
  const wall = podiumOutline.slice(0, 8);
  const ring = outwardRing(podiumOutline);
  const roofY = 19.9;
  for (let i = 0; i + 1 < wall.length; i++) {
    const F = wallFace(wall[i], wall[i + 1]);
    if (tier === 'skyline') {
      quad4(out, 'glass', F.P(0, -5.2), F.P(F.length, -5.2), F.P(F.length, 17.9), F.P(0, 17.9), HALL);
      continue;
    }
    fbox(out, 'stone', F, 0, F.length, -5.2, 0.5, -0.4, 0, STONE);
    fbox(out, 'aluminum', F, 0, F.length, 17.9, roofY, -0.4, 0.12, BAND, { bottom: true });
    const panes = Math.max(2, Math.round(F.length / (tier === 'master' ? 2.6 : 6)));
    for (let k = 0; k < panes; k++) {
      const u0 = (F.length * k) / panes,
        u1 = (F.length * (k + 1)) / panes;
      quad4(out, 'glass', F.P(u0, 0.5, -0.2), F.P(u1, 0.5, -0.2), F.P(u1, 17.9, -0.2), F.P(u0, 17.9, -0.2), HALL.map((v) => v * (0.9 + 0.07 * ((i + k * 2) % 4))));
      fbox(out, 'aluminum', F, u0 - 0.09, u0 + 0.09, 0.5, 17.9, -0.2, 0.05, POST);
    }
    if (tier === 'master')
      for (const y of [4.6, 9, 13.4]) fbox(out, 'aluminum', F, 0, F.length, y - 0.06, y + 0.06, -0.2, -0.05, POST);
    if (i === 1 || i === 2) {
      const m = F.length / 2;
      quad4(out, 'glass', F.P(m - 3.4, 0.5, 0.1), F.P(m + 3.4, 0.5, 0.1), F.P(m + 3.4, 3.5, 0.1), F.P(m - 3.4, 3.5, 0.1), NOTCH);
      fbox(out, 'aluminum', F, m - 3.7, m + 3.7, 3.5, 3.9, 0, 1.6, BAND, { bottom: true });
    }
  }
  const low = tier === 'skyline' ? 17.9 : roofY - 0.5;
  extrude(out, 'aluminum', ring, low, roofY - 0.12, BAND, { topSlot: 'roof', topColor: DECK });
}

/** The garage and university block: pale panels, ribbon openings and a stair pier at the tower's point. */
function garage(out, tier) {
  const ring = outwardRing(garageOutline);
  const TOP_Y = 33.5;
  const rows = [
    [3.1, 4.9],
    [7, 8.8],
    [10.9, 12.7],
    [14.7, 16.6],
    [19.1, 20.8],
    [22.4, 23.9],
    [25.8, 27.6],
    [30.4, 32.1],
  ];
  const drawn = tier === 'skyline' ? [[3.1, 12.7], [16, 21], [24, 32]] : rows;
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const w = (a, b, y, Y, d, slot, c) =>
      quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), c);
    w(0, F.length, -7.3, 0.6, 0, 'stone', STONE);
    const [m, n] = F.length > 14 ? [6.4, F.length - 4] : F.length > 9 ? [1.6, F.length - 1.6] : [0, 0];
    if (n - m < 2) {
      w(0, F.length, 0.6, TOP_Y, 0, 'stone', PANEL);
      continue;
    }
    w(0, m, 0.6, TOP_Y, 0, 'stone', PANEL);
    w(n, F.length, 0.6, TOP_Y, 0, 'stone', PANEL);
    let y = 0.6;
    for (const [k, [a, b]] of drawn.entries()) {
      w(m, n, y, a, 0, 'stone', PANEL);
      w(m, n, a, b, tier === 'skyline' ? 0 : -0.45, 'glass', k >= drawn.length - 2 ? RIBBON_GREEN : RIBBON);
      y = b;
      if (tier === 'skyline') continue;
      quad4(out, 'stone', F.P(m, a, 0), F.P(n, a, 0), F.P(n, a, -0.45), F.P(m, a, -0.45), STONE);
      quad4(out, 'stone', F.P(m, b, -0.45), F.P(n, b, -0.45), F.P(n, b, 0), F.P(m, b, 0), STONE);
      quad4(out, 'stone', F.P(m, a, 0), F.P(m, a, -0.45), F.P(m, b, -0.45), F.P(m, b, 0), STONE);
      quad4(out, 'stone', F.P(n, a, -0.45), F.P(n, a, 0), F.P(n, b, 0), F.P(n, b, -0.45), STONE);
      if (tier === 'master') {
        const count = Math.round((n - m) / 4.2);
        for (let c = 1; c < count; c++) {
          const u = m + ((n - m) * c) / count;
          w(u - 0.16, u + 0.16, a, b, -0.3, 'aluminum', PANEL);
        }
      }
    }
    w(m, n, y, TOP_Y, 0, 'stone', PANEL);
  }
  const deck = 32.6;
  const inner = ring.map((p, i) => {
    const a = wallFace(ring[(i + ring.length - 1) % ring.length], p).normal,
      b = wallFace(p, ring[(i + 1) % ring.length]).normal;
    const k = 0.5 / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] - (a[0] + b[0]) * k, p[1] - (a[1] + b[1]) * k];
  });
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length,
      at = (p, y) => [p[0], y, p[1]];
    quad4(out, 'stone', at(ring[i], TOP_Y), at(ring[j], TOP_Y), at(inner[j], TOP_Y), at(inner[i], TOP_Y), PANEL);
    quad4(out, 'stone', at(inner[j], deck), at(inner[i], deck), at(inner[i], TOP_Y), at(inner[j], TOP_Y), PANEL);
  }
  extrude(out, 'roof', inner, deck - 0.4, deck, DECK);
  // The stair pier with the university's crest stands 4.8 m over the parapet beside the tower's point.
  abox(out, 'stone', [21.4, 0.6, -33.2], [30.4, 38.3, -28.1], PANEL, { bottom: false });
  // Generic roof frames in two rows along the garden side.
  const frames = tier === 'skyline' ? 0 : tier === 'master' ? 8 : 4;
  for (let k = 0; k < frames; k++) {
    const z = -78 + (42 * k) / (frames - 1);
    for (const x of [18.6, 27.4]) abox(out, 'stone', [x - 0.35, deck, z - 0.35], [x + 0.35, deck + 3.3, z + 0.35], RIM);
    abox(out, 'stone', [18, deck + 3.3, z - 0.4], [28, deck + 3.9, z + 0.4], RIM);
  }
  if (frames) for (const x of [18.6, 27.4]) abox(out, 'stone', [x - 0.4, deck + 3.9, -79], [x + 0.4, deck + 4.4, -35], RIM);
}

function park(out, tier) {
  tower(out, tier);
  podium(out, tier);
  garage(out, tier);
}
export const buildMaster = outward((out) => park(out, 'master'), { grade: -5 });
export const buildDistrict = outward((out) => park(out, 'district'), { grade: -5, maxTriangles: 4000 });
export const buildSkyline = outward((out) => park(out, 'skyline'), { grade: -5, maxTriangles: 1000 });
