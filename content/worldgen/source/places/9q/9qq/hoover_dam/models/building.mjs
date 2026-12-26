/**
 * Hoover Dam in Black Canyon: the arch-gravity wall with its long concave face, the crest road with four
 * elevator towers, the two pairs of fluted intake towers standing in Lake Mead with their
 * footbridges, the U-shaped powerhouse at the foot and the visitor centre on the Nevada rim.
 *
 * Frame (footprint.json): the origin is on the upstream edge of the crest where the arch is
 * furthest upstream, +Z runs downstream and +X to the Arizona side. Y = 0 is 197 m above sea level, the
 * river below the dam, so `el(375.5)` is the road on the crest. The crest is one circle of 154.3 m
 * radius about (0, 154.3), fitted to the mapped outline. The downstream face is a stack of arcs
 * whose radius and centre change with height until they meet the mapped foot at the powerhouse roof.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.95 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  brown: { slot: 'wall', graph: 'concrete_panel', roughness: 0.9 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.75 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45 },
};

const el = (metres) => metres - 197;
const FOOT = el(185);
const ROAD = 375.5;

const CREAM = rgb('dccfb0'),
  PALE = rgb('e2d8bf'),
  SHADE = rgb('c5b591'),
  RIVER_WALL = rgb('cdbd97'),
  LAKE_WALL = rgb('c9bea6'),
  FLUTE = rgb('84765f'),
  ASPHALT = rgb('77746e'),
  WALK = rgb('cbc0a8'),
  ROOF = rgb('f6f4ec'),
  STEEL = rgb('8f9596'),
  UNIT = rgb('b9bab2'),
  BROWN = rgb('a8714c'),
  BRONZE = rgb('4a3527'),
  COPPER = rgb('6fa58f'),
  VOID = rgb('3a342c');

const pick = (detail, ...values) => values[detail];
const RAD = Math.PI / 180;
/** Point on an arc of radius r about [0, centre]; 0 degrees is upstream, positive toward Arizona. */
const at = (r, degrees, y, centre = 154.3) => [r * Math.sin(degrees * RAD), y, centre - r * Math.cos(degrees * RAD)];

/** Downstream face: elevation, distance of the arc's crown from the origin, radius, west and east ends. */
const FACE = [
  [372.4, 13.3, 141, -134, 129],
  [360, 14.4, 139.9, -132, 129],
  [350, 19.3, 134.6, -128, 128],
  [330, 29.3, 126, -113, 116],
  [310, 41.8, 118, -99, 101],
  [290, 56.3, 110, -89, 89],
  [270, 73.3, 102, -81, 80],
  [250, 93.3, 94, -74, 75],
  [236, 107, 88.5, -70, 72],
  [205, 140, 77, -66, 68],
  [185, 165, 71, -64, 66],
];
const UPSTREAM = 154.3;

function faceAt(elevation) {
  const i = Math.max(
    0,
    FACE.findIndex((row, k) => k + 1 < FACE.length && elevation <= row[0] && elevation >= FACE[k + 1][0]),
  );
  const a = FACE[i],
    b = FACE[i + 1],
    t = (a[0] - elevation) / (a[0] - b[0]);
  return a.map((v, k) => v + (b[k] - v) * t);
}

/** Small steady variation of a colour, so the pours of the great wall show. */
function pour(color, i, j, amount) {
  const h = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
  const g = Math.sin(i * 7.31) * 9341.77;
  const f = 1 + ((h - Math.floor(h) - 0.5) * 0.7 + (g - Math.floor(g) - 0.5)) * amount;
  return color.map((v) => Math.min(1, v * f));
}

/** The wall itself: the lake face, the downstream face in pours, its buried ends and its floor. */
function wall(out, detail) {
  const n = pick(detail, 8, 18, 34, 52);
  const rows = pick(
    detail,
    [372.4, 330, 290, 236, 185],
    [372.4, 350, 320, 290, 262, 236, 185],
    [372.4, 360, 346, 332, 316, 300, 284, 268, 252, 236, 185],
    [372.4, 362, 354, 346, 338, 330, 322, 314, 306, 298, 290, 282, 274, 266, 258, 250, 243, 236, 205, 185],
  ).map(faceAt);
  const down = rows.map(([e, crown, r, west, east]) => {
    const a = Math.asin(west / r) / RAD,
      b = Math.asin(east / r) / RAD;
    return Array.from({ length: n + 1 }, (_, i) => at(r, a + ((b - a) * i) / n, el(e), crown + r));
  });
  const lake = rows.map(([e, , , west, east]) => {
    const a = Math.asin(west / UPSTREAM) / RAD,
      b = Math.asin(east / UPSTREAM) / RAD;
    return Array.from({ length: n + 1 }, (_, i) => at(UPSTREAM, a + ((b - a) * i) / n, el(e)));
  });
  for (let j = 0; j + 1 < rows.length; j++) {
    for (let i = 0; i < n; i++)
      quad4(out, 'concrete', down[j + 1][i], down[j + 1][i + 1], down[j][i + 1], down[j][i], pour(CREAM, i, j, detail === 0 ? 0.06 : 0.17));
    quad4(out, 'concrete', lake[j + 1][0], down[j + 1][0], down[j][0], lake[j][0], CREAM);
    quad4(out, 'concrete', down[j + 1][n], lake[j + 1][n], lake[j][n], down[j][n], CREAM);
  }
  // The lake face is plain: only its rows that the ends need.
  const last = rows.length - 1,
    levels = detail === 0 ? [0, last] : [0, Math.round(last / 2), last];
  for (let k = 0; k + 1 < levels.length; k++)
    for (let i = 0; i < n; i++) {
      const [top, low] = [lake[levels[k]], lake[levels[k + 1]]];
      quad4(out, 'concrete', low[i + 1], low[i], top[i], top[i + 1], pour(LAKE_WALL, i, k, 0.06));
    }
  for (let i = 0; i < n; i++) quad4(out, 'concrete', lake[last][i], lake[last][i + 1], down[last][i + 1], down[last][i], CREAM);
}

/** A solid band along an arc between radii r0 (downstream) and r1 (lake side). */
function band(out, slot, r0, r1, y0, y1, from, to, n, color, { top = color, bottom = true, sides = true } = {}) {
  const P = (r, i, y) => at(r, from + ((to - from) * i) / n, y);
  for (let i = 0; i < n; i++) {
    quad4(out, slot, P(r0, i, y1), P(r0, i + 1, y1), P(r1, i + 1, y1), P(r1, i, y1), top);
    if (bottom) quad4(out, slot, P(r1, i, y0), P(r1, i + 1, y0), P(r0, i + 1, y0), P(r0, i, y0), color);
    if (!sides) continue;
    quad4(out, slot, P(r0, i, y0), P(r0, i + 1, y0), P(r0, i + 1, y1), P(r0, i, y1), color);
    quad4(out, slot, P(r1, i + 1, y0), P(r1, i, y0), P(r1, i, y1), P(r1, i + 1, y1), color);
  }
  if (!sides) return;
  quad4(out, slot, P(r1, 0, y0), P(r0, 0, y0), P(r0, 0, y1), P(r1, 0, y1), color);
  quad4(out, slot, P(r0, n, y0), P(r1, n, y0), P(r1, n, y1), P(r0, n, y1), color);
}

/** Facade frame on an arc, looking downstream (toward the river) or out over the lake. */
function onArc(r, degrees, lakeSide = false) {
  const [x, , z] = at(r, degrees, 0),
    c = Math.cos(degrees * RAD),
    s = Math.sin(degrees * RAD);
  return facade([x, z], lakeSide ? [-c, -s] : [c, s]);
}

const plate = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

const ENDS = [-72, 66];
const TOWERS = [-41.1, -13, 21.4, 49];

/** The road over the dam: overhanging crest, ribs below it, parapets and the elevator towers. */
function crest(out, detail) {
  const n = pick(detail, 10, 18, 34, 52),
    [a, b] = ENDS;
  band(out, 'concrete', 138.9, 154.9, el(372.4), el(ROAD), a, b, n, PALE, { top: WALK });
  // The ends of the crest stand on concrete down to the rock, past the ends of the wall itself.
  for (const [from, to] of [[a + 0.3, -58], [54, b - 0.3]])
    band(out, 'concrete', 142, 153.6, el(358), el(372.6), from, to, pick(detail, 1, 2, 4, 4), CREAM, { bottom: false });
  if (detail > 0) {
    band(out, 'roof', 142.4, 151.4, el(ROAD), el(ROAD + 0.12), a, b, n, ASPHALT, { bottom: false, sides: false });
    for (const [r0, r1] of [[138.9, 139.7], [154.1, 154.9]]) band(out, 'concrete', r0, r1, el(ROAD), el(ROAD + 1.4), a, b, n, PALE, { bottom: false });
  }
  // Ribs that carry the overhang, between the towers.
  if (detail > 0)
    for (const [from, to, count] of [[-62, -41.1, 2], [-41.1, -13, 3], [-13, 21.4, 4], [21.4, 49, 3], [49, 63, 2]])
      for (let i = 1; i <= count; i++) {
        const F = onArc(141, from + ((to - from) * i) / (count + 1)),
          w = detail === 1 ? 0.9 : 0.7,
          y0 = el(361.5),
          y1 = el(372.45);
        const low = [F.P(-w, y0, -0.3), F.P(w, y0, -0.3)],
          top = [F.P(-w, y1, 2), F.P(w, y1, 2)],
          back = [F.P(-w, y1, -0.3), F.P(w, y1, -0.3)];
        quad4(out, 'concrete', low[0], low[1], top[1], top[0], PALE);
        tri(out, 'concrete', low[1], back[1], top[1], SHADE);
        tri(out, 'concrete', low[0], top[0], back[0], SHADE);
      }
  for (const angle of TOWERS) {
    const F = onArc(141, angle);
    fbox(out, 'concrete', F, -3.6, 3.6, el(342), el(385.4), -1.2, 7.4, PALE);
    if (detail === 0) continue;
    fbox(out, 'concrete', F, -2.9, 2.9, el(385.4), el(387.4), -0.5, 6.7, PALE);
    if (detail < 2) continue;
    // Fluted front, the relief panel over the door and the slots beside it.
    for (const u of [-2.5, 0, 2.5]) fbox(out, 'concrete', F, u - 0.45, u + 0.45, el(346), el(384.6), 7.3, 7.75, CREAM);
    for (const s of [-1, 1]) {
      const [x, , z] = F.P(s * 3.6, 0, 3.1),
        [nx, nz] = F.normal,
        S = facade([x, z], s > 0 ? [-nx, -nz] : [nx, nz]);
      for (const u of [-2, 0, 2]) fbox(out, 'concrete', S, u - 0.4, u + 0.4, el(364), el(384.6), -0.1, 0.4, CREAM);
      plate(out, 'dark', S, -1.55, -0.85, el(377.5), el(383), 0.08, VOID);
      plate(out, 'dark', S, 0.85, 1.55, el(377.5), el(383), 0.08, VOID);
    }
    const back = F.P(0, 0, -1.2),
      R = facade([back[0], back[2]], [-F.along[0], -F.along[1]]);
    plate(out, 'dark', R, -1, 1, el(ROAD), el(ROAD + 3.4), 0.1, VOID);
    plate(out, 'steel', R, -1.7, 1.7, el(380.4), el(383), 0.12, STEEL);
  }
  if (detail < 3) return;
  // Lamp standards on both parapets.
  for (let i = 0; i < 20; i++)
    for (const r of [139.3, 154.5]) {
      const angle = -60 + (118 * i) / 19;
      if (TOWERS.some((t) => Math.abs(t - angle) < 2.4)) continue;
      const p = at(r, angle, el(ROAD + 1.4));
      beam(out, 'steel', p, [p[0], el(ROAD + 5), p[2]], 0.5, 0.5, STEEL);
      lathe(out, 'dark', [p[0], p[2]], [[el(ROAD + 5), 0.45, 0.45], [el(ROAD + 5.9), 0.35, 0.35]], 4, rgb('e8e2cd'));
    }
}

// ------------------------------------------------------------------------------ the lake

/** Tower centres, and the points where the foot bridges mapped as ways 742717062 and 742717065 reach the crest. */
const INTAKES = [
  { outer: [130.9, -49.7], inner: [121.2, 5.7], shore: [96.8, 35] },
  { outer: [-69.7, -82.3], inner: [-78.2, -27.3], shore: [-61.3, 13.3] },
];

function intakeTower(out, [x, z], detail) {
  const c = [x, z],
    low = el(290),
    neck = el(373);
  if (detail < 2) {
    // The flutes as light and dark sides.
    const n = detail === 0 ? 8 : 16;
    for (let i = 0; i < n; i++) {
      const p = [i, i + 1].map((k) => [Math.cos(((k + 0.5) / n) * 2 * Math.PI), Math.sin(((k + 0.5) / n) * 2 * Math.PI)]);
      const P = (k, r, y) => [x + p[k][0] * r, y, z + p[k][1] * r];
      quad4(out, 'concrete', P(1, 9.2, low), P(0, 9.2, low), P(0, 7.4, neck), P(1, 7.4, neck), detail === 1 && i % 2 ? FLUTE : LAKE_WALL);
    }
  } else {
    lathe(out, 'concrete', c, [[low, 7.6, 7.6], [neck, 5.8, 5.8]], 12, FLUTE, { capTop: false });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 2 * Math.PI,
        F = facade(c, [Math.sin(a), -Math.cos(a)]),
        w = 0.85;
      const L = [low, 9.7, 6],
        T = [neck, 7.7, 4.6];
      quad4(out, 'concrete', F.P(-w, L[0], L[1]), F.P(w, L[0], L[1]), F.P(w, T[0], T[1]), F.P(-w, T[0], T[1]), PALE);
      quad4(out, 'concrete', F.P(w, L[0], L[1]), F.P(w, L[0], L[2]), F.P(w, T[0], T[2]), F.P(w, T[0], T[1]), LAKE_WALL);
      quad4(out, 'concrete', F.P(-w, L[0], L[2]), F.P(-w, L[0], L[1]), F.P(-w, T[0], T[1]), F.P(-w, T[0], T[2]), LAKE_WALL);
      // Rings that tie the flutes together.
      if (detail === 3)
        for (const y of [306, 322, 338, 354]) {
          const r = 6 + ((373 - y) / 83) * 1.9;
          const G = facade(c, [Math.sin(a + Math.PI / 12), -Math.cos(a + Math.PI / 12)]);
          fbox(out, 'concrete', G, -1.7, 1.7, el(y), el(y + 1.6), r - 1, r + 0.2, rgb('a0937a'), { bottom: true });
        }
    }
  }
  // Working platform, the drum with its tall windows, the set-back lantern and its cap.
  const n = pick(detail, 6, 12, 12, 24),
    turn = Math.PI / 12;
  lathe(out, 'concrete', c, detail === 0 ? [[neck, 8.3, 8.3], [el(376.4), 8.3, 8.3]] : [[el(371.8), 7.3, 7.3], [el(373.4), 8.5, 8.5], [el(376.6), 8.5, 8.5]], n, PALE, { capBottom: true });
  lathe(out, 'concrete', c, [[el(376.4), 6.6, 6.6], [el(386.4), 6.4, 6.4]], detail === 0 ? 6 : 12, PALE, { rotation: turn });
  if (detail > 0) {
    lathe(out, 'concrete', c, [[el(386.2), 6.4, 6.4], [el(386.5), 6.9, 6.9], [el(387.3), 6.9, 6.9]], 12, CREAM, { rotation: turn, capBottom: true });
    lathe(out, 'concrete', c, [[el(387.2), 5.3, 5.3], [el(389.4), 5.3, 5.3]], 12, PALE, { rotation: turn });
  }
  lathe(out, 'roof', c, [[el(detail ? 389.2 : 386.2), 5.7, 5.7], [el(391.2), 1.2, 1.2], [el(392.7), 1, 1]].slice(0, detail > 1 ? 3 : 2), detail === 0 ? 6 : 12, ROOF, { rotation: turn, capBottom: true });
  if (detail < 1) return;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI,
      F = facade(c, [Math.sin(a), -Math.cos(a)]),
      d = 6.6 * Math.cos(turn) + 0.06;
    if (detail === 1 && i % 2) continue;
    plate(out, 'dark', F, -0.75, 0.75, el(377.8), el(384.9), d + (detail === 1 ? 0.1 : 0), VOID);
    if (detail < 2) continue;
    for (const y of detail === 3 ? [379.8, 382.3] : [381]) fbox(out, 'concrete', F, -0.8, 0.8, el(y), el(y + 0.6), d - 0.3, d + 0.15, CREAM, { bottom: true });
    if (detail === 3) plate(out, 'dark', F, -0.5, 0.5, el(387.8), el(388.9), 5.3 * Math.cos(turn) + 0.06, VOID);
  }
}

function intakes(out, detail) {
  for (const { outer, inner, shore } of INTAKES) {
    intakeTower(out, outer, detail);
    intakeTower(out, inner, detail);
    for (const [from, to] of [[outer, inner], [inner, shore]]) {
      const F = facade(from, [to[0] - from[0], to[1] - from[1]]),
        length = Math.hypot(to[0] - from[0], to[1] - from[1]);
      fbox(out, 'concrete', F, 4, length, el(372.7), el(375.9), -1.8, 1.8, PALE, { bottom: true });
      if (detail > 1) for (const d of [-1.8, 1.5]) fbox(out, 'concrete', F, 7.5, length - 0.5, el(375.9), el(377), d, d + 0.3, PALE);
    }
  }
}

// ------------------------------------------------------------------------------ the powerhouse

const DECK = 205.7,
  WING = 232,
  HALL = 240;
/** Outer sides of the wings against the rock, from the mapped outline. */
const NEVADA = [[-66.5, 141], [-29.8, 143.4], [-32.2, 158.2], [-24.9, 159.8], [-57.1, 319.6], [-93.2, 314.1], [-94, 300.9], [-90.9, 283.9], [-94, 276.7], [-92.2, 247.4], [-87.3, 242.1], [-85.5, 227.3], [-85.6, 220.6], [-79.7, 207.6], [-77.5, 190.5], [-78.3, 185.1], [-74.9, 173.4], [-71.5, 169.1]];
const ARIZONA = [[30.4, 328.8], [31.9, 148], [57.4, 149], [57, 170.8], [58, 197.4], [60, 212.4], [64.3, 220.2], [70.5, 226.9], [70.6, 231.7], [67.5, 235.1], [60.1, 234.8], [57.9, 245.5], [56.6, 253.1], [58.8, 263.2], [57, 268.5], [64.2, 300.6], [63.1, 311.9], [59.1, 320.9], [59, 329.4]];
const simple = (ring, keep) => keep.map((i) => ring[i]);

function hall(out, detail) {
  const back = pick(detail, [-54, -20, 20, 54], [-56, -36, -12, 12, 36, 55], [-57, -44, -30, -15, 0, 15, 30, 44, 56], [-57, -44, -30, -15, 0, 15, 30, 44, 56]).map((x) => [x, 195.5 - Math.sqrt(88.5 ** 2 - x * x) - 5]);
  const ring = [[-66.5, 143.8], [-62, 122], ...back, [58.3, 124], [58, 151.9]];
  extrude(out, 'concrete', ring, FOOT - 0.4, el(HALL), RIVER_WALL, { bottom: true, topSlot: 'concrete', topColor: ROOF });
  const F = facade([-66.5, 143.8], [124.5, 8.1]),
    middle = 68;
  // Quay across the head of the tailrace.
  fbox(out, 'concrete', F, 36, 101, FOOT - 0.8, el(DECK), -1, 12, WALK, { bottom: true });
  if (detail === 0) {
    plate(out, 'dark', F, middle - 14, middle + 14, el(213.5), el(233), 0.3, rgb('7b705c'));
    return;
  }
  fbox(out, 'concrete', F, 0, 124.8, el(HALL - 1.6), el(HALL + 1.3), -0.8, 0.9, CREAM, { bottom: true });
  for (let i = 0; i < 7; i++) {
    const u = middle + (i - 3) * 4.4;
    plate(out, 'dark', F, u - 0.95, u + 0.95, el(213.5), el(233.5), 0.12, VOID);
    if (detail < 2) continue;
    plate(out, 'dark', F, u - 0.7, u + 0.7, el(208.6), el(210.8), 0.12, VOID);
    for (const s of [-1, 1]) fbox(out, 'concrete', F, u + s * 1.6 - 0.35, u + s * 1.6 + 0.35, el(212.4), el(235), -0.1, 0.5, CREAM);
  }
  if (detail < 2) return;
  for (const u of [40, 45, 91, 96]) plate(out, 'dark', F, u - 1.4, u + 1.4, el(DECK), el(DECK + 4.4), 0.12, VOID);
  for (let i = 0; i < 9; i++) plate(out, 'dark', F, 40 + i * 6.6, 43.8 + i * 6.6, el(197.4), el(202.4), 12.12, VOID);
  // Hatches on the great roof.
  if (detail === 3)
    for (const x of [-40, -20, 0, 20, 40]) {
      const G = facade([x, 134], [1, 0.065]);
      fbox(out, 'concrete', G, -1.4, 1.4, el(HALL - 0.1), el(HALL + 0.8), -1.4, 1.4, SHADE);
    }
}

/** One wing: the long block against the rock, its river front, quay, transformers and roof frames. */
function wing(out, ring, rough, F, length, bays, quay, detail) {
  extrude(out, 'concrete', detail > 1 ? ring : simple(ring, rough), FOOT - 1.2, el(WING), RIVER_WALL, { bottom: true, topSlot: 'concrete', topColor: ROOF });
  const [u0, u1] = quay.span;
  fbox(out, 'concrete', F, u0, u1, FOOT - 1.6, el(DECK), -2, quay.width, WALK, { bottom: true });
  const pitch = length / bays;
  if (detail === 0) return;
  fbox(out, 'concrete', F, 0.3, length - 0.3, el(WING - 1.8), el(WING + 1), -0.6, 0.7, CREAM, { bottom: true });
  for (let i = 0; i < bays; i++) {
    const c = pitch * (i + 0.5);
    plate(out, 'dark', F, c - 1.3, c + 1.3, el(212), el(229.6), 0.12, VOID);
    if (detail === 1) {
      plate(out, 'dark', F, c - 6.5, c + 6.5, el(197.6), el(202.4), quay.width + 0.15, VOID);
      fbox(out, 'steel', F, c - 6.5, c - 1.5, el(DECK), el(DECK + 5), 2, 6, UNIT);
      continue;
    }
    for (const s of [-1, 1]) {
      fbox(out, 'concrete', F, c + s * 2 - 0.4, c + s * 2 + 0.4, el(DECK), el(WING - 1.7), -0.1, 0.7, CREAM);
      plate(out, 'dark', F, c + s * 5.2 - 0.8, c + s * 5.2 + 0.8, el(DECK), el(DECK + 3), 0.12, VOID);
      plate(out, 'dark', F, c + s * 4.4 - 3.2, c + s * 4.4 + 3.2, el(197.4), el(202.6), quay.width + 0.12, VOID);
    }
    // Transformers in their bays on the quay.
    fbox(out, 'steel', F, c - 7.4, c - 2.6, el(DECK), el(DECK + 4.6), 2.2, 6.4, UNIT);
    fbox(out, 'steel', F, c + 3, c + 5.6, el(DECK), el(DECK + 3.8), 2.4, 5.6, STEEL);
    if (detail === 3) {
      for (const u of [-6.6, -5, -3.4]) fbox(out, 'steel', F, c + u - 0.3, c + u + 0.3, el(DECK + 4.6), el(DECK + 7), 4, 4.6, STEEL);
      fbox(out, 'steel', F, c + 6.4, c + 7.6, el(DECK), el(DECK + 5.4), 2.6, 5.4, STEEL);
      for (const y of [216.4, 220.8, 225.2]) fbox(out, 'concrete', F, c - 1.35, c + 1.35, el(y), el(y + 0.7), -0.1, 0.35, CREAM, { bottom: true });
      for (const u of [-5.4, 5.4]) plate(out, 'dark', F, c + u - 0.5, c + u + 0.5, el(222), el(225), 0.12, VOID);
    }
    // Take-off frames on the roof.
    const row = (d, count) => {
      const top = el(WING + 9.5);
      for (let k = 0; k < count; k++) {
        const u = c - 6 + (12 * k) / (count - 1);
        beam(out, 'steel', F.P(u, el(WING - 0.2), d), F.P(u, top, d), 0.7, 0.7, STEEL);
      }
      beam(out, 'steel', F.P(c - 6.4, top - 0.4, d), F.P(c + 6.4, top - 0.4, d), 0.7, 0.7, STEEL);
    };
    row(-6, detail === 3 ? 3 : 2);
    if (detail === 3) {
      row(-14, 3);
      for (const u of [-6, 6]) beam(out, 'steel', F.P(c + u, el(WING + 9), -6), F.P(c + u, el(WING + 9), -14), 0.7, 0.7, STEEL);
      for (const u of [-3, 3]) fbox(out, 'steel', F, c + u - 0.8, c + u + 0.8, el(WING - 0.1), el(WING + 3), -10.8, -9.2, UNIT);
      fbox(out, 'concrete', F, c + 7.2, c + 8.8, el(WING - 0.1), el(WING + 0.7), -20, -18.4, SHADE);
    }
  }
  if (detail > 1) fbox(out, 'concrete', F, u0, u1, el(DECK), el(DECK + 1.1), quay.width - 0.6, quay.width, CREAM);
}

function powerhouse(out, detail) {
  hall(out, detail);
  wing(out, NEVADA, [0, 1, 3, 4, 5, 9, 13], facade([-57.1, 319.6], [32.2, -159.8]), 163, 9, { span: [-20, 162], width: 14 }, detail);
  wing(out, ARIZONA, [0, 1, 2, 4, 8, 14, 18], facade([31.9, 154.1], [-1.5, 174.7]), 174.7, 9, { span: [-1, 190], width: 12 }, detail);
}

// ------------------------------------------------------------------------------ visitor centre

/** The round theatre drum on the rim, the glass block stepping up from it and the copper-roofed tower. */
function visitorCenter(out, detail) {
  const drum = [-123.2, 145],
    round = pick(detail, 10, 14, 24, 32);
  lathe(out, 'concrete', drum, [[el(308), 16.8, 16.8], [el(381), 16.8, 16.8]], round, CREAM, { capBottom: true });
  if (detail > 1) {
    // Parapet of the roof terrace.
    const ring = (r, k) => [drum[0] + r * Math.cos((k / round) * 2 * Math.PI), drum[1] + r * Math.sin((k / round) * 2 * Math.PI)];
    for (let k = 0; k < round; k++) {
      const [a, b, c, d] = [ring(16.8, k + 1), ring(16.8, k), ring(16.1, k), ring(16.1, k + 1)];
      const [y, Y] = [el(380.9), el(382.2)];
      quad4(out, 'concrete', [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], PALE);
      quad4(out, 'concrete', [c[0], y, c[1]], [d[0], y, d[1]], [d[0], Y, d[1]], [c[0], Y, c[1]], PALE);
      quad4(out, 'concrete', [a[0], Y, a[1]], [b[0], Y, b[1]], [c[0], Y, c[1]], [d[0], Y, d[1]], PALE);
    }
  }
  const F = facade([-121.6, 119], [0, 1]); // u runs from the tower to the drum, d toward -x
  const steps = [[2, 11, 389.6], [10.9, 16, 387.2], [15.9, 21, 384.8]];
  for (const [a, b, top] of steps) fbox(out, 'brown', F, a, b, el(340), el(top), -5.6, 6, BROWN, { bottom: true });
  // The tower: eight sides of brown panels and bronze glass.
  const tower = [-121.4, 119],
    turn = Math.PI / 8,
    r = 7.6;
  lathe(out, 'brown', tower, [[el(334), r, r], [el(391.4), r, r]], 8, BROWN, { rotation: turn, capBottom: true });
  lathe(out, 'copper', tower, [[el(391.2), r + 0.5, r + 0.5], [el(391.8), r + 0.4, r + 0.4], [el(395.8), 1.5, 1.5]], 8, COPPER, { rotation: turn, capBottom: true });
  lathe(out, 'copper', tower, [[el(395.7), 1.1, 1.1], [el(398.2), 0.9, 0.9], [el(400.4), 0, 0]], detail > 1 ? 8 : 4, COPPER, { rotation: turn });
  if (detail === 0) return;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * Math.PI,
      T = facade(tower, [Math.sin(a), -Math.cos(a)]),
      d = r * Math.cos(turn) + (detail === 1 ? 0.15 : 0.08),
      half = r * Math.sin(turn) - 0.25;
    for (const [y, Y] of [[356, 362.6], [365, 371.6], [374, 380.6], [382.6, 389]]) plate(out, 'dark', T, -half, half, el(y), el(Y), d, BRONZE);
    if (detail === 3)
      for (const [y, Y] of [[356, 362.6], [365, 371.6], [374, 380.6], [382.6, 389]]) {
        for (const u of [-half / 3, half / 3]) plate(out, 'brown', T, u - 0.12, u + 0.12, el(y), el(Y), d + 0.07, BROWN);
        plate(out, 'brown', T, -half, half, el((y + Y) / 2 - 0.12), el((y + Y) / 2 + 0.12), d + 0.08, BROWN);
      }
  }
  // Glass of the stepped block, on both long sides.
  for (const [a, b, top] of steps)
    for (const side of [1, -1]) {
      const G = side > 0 ? facade([-127.6, 119], [0, 1]) : facade([-116, 119], [0, -1]);
      const [u0, u1] = side > 0 ? [a + (a < 3 ? 5.6 : 0.4), b - 0.2] : [-b + 0.2, -a - (a < 3 ? 5.6 : 0.4)];
      plate(out, 'dark', G, u0, u1, el(362), el(top - 0.7), detail === 1 ? 0.15 : 0.08, BRONZE);
      if (detail === 3) {
        for (let y = 364.2; y < top - 1.4; y += 2.6) plate(out, 'brown', G, u0, u1, el(y), el(y + 0.22), 0.15, BROWN);
        for (let u = u0 + 1.7; u < u1 - 0.5; u += 1.8) plate(out, 'brown', G, u, u + 0.2, el(362), el(top - 0.7), 0.16, BROWN);
      }
    }
}

function build(out, detail) {
  wall(out, detail);
  crest(out, detail);
  intakes(out, detail);
  powerhouse(out, detail);
  visitorCenter(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['concrete', 'roof', 'brown', 'copper', 'steel', 'dark'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
