/**
 * Uganda National Theatre, measured from two open photographs that were solved together on the mapped
 * outline: one long concave front of two upper floors behind a screen of linked concrete rings, a
 * yellow band along the roof edge, white columns under it and an open ground floor at the south end.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  rings: { slot: 'trim', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.93, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9, metallic: 0 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.75, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'windows behind the ring screen',
    roughness: 0.35,
    metallic: 0.1,
  },
};
const white = rgb('dcdad3'),
  groove = rgb('a3a29c'),
  cream = rgb('dccb9c'),
  creamDark = rgb('b7a67a'),
  yellow = rgb('d2bd45'),
  edge = rgb('33342f'),
  shade = rgb('8a8171'),
  spandrel = rgb('bfc4ca'),
  pale = rgb('cfcabd'),
  column = rgb('e8e6df'),
  foot = rgb('1f1f21'),
  black = rgb('17181a'),
  rubble = rgb('665c54'),
  tiles = rgb('b9a392'),
  red = rgb('7c2f25'),
  leafWhite = rgb('dcd6cc'),
  dark = rgb('262d33'),
  roofGrey = rgb('8f918e');
const panes = ['2f3a44', '3a4753', '28323b'].map(rgb);

/** Heights in metres above the forecourt. */
const TOP = 10.53,
  ROOF = 10.25,
  YELLOW = 9.82,
  HEAD = 9.21,
  SILL = 3.33,
  FLOOR = 2.93,
  LOW = -3;

// The front: straight, an arc of 9.07 m radius, straight again, from the west to the south corner.
const A0 = 0.064,
  A1 = 1.157,
  RADIUS = 9.07;
const WEST = [-22.03, 7.34],
  SOUTH = [6.44, 21.2],
  EAST = [15.67, 18.66],
  NORTH = [16.3, -20.72],
  STEP = [5.26, -20.7],
  NOTCH = [5.2, -17.2],
  BACK = [-22.28, -17.2];
const dir = (a) => [Math.cos(a), Math.sin(a)];
const D0 = dir(A0),
  D1 = dir(A1);
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const span = [SOUTH[0] - WEST[0], SOUTH[1] - WEST[1]];
const knee = cross(span, D1) / cross(D0, D1),
  after = cross(D0, span) / cross(D0, D1);
const tangent = RADIUS * Math.tan((A1 - A0) / 2);
const S0 = knee - tangent,
  S1 = S0 + RADIUS * (A1 - A0),
  LENGTH = S1 + after - tangent;
const start = [WEST[0] + D0[0] * S0, WEST[1] + D0[1] * S0];
const centre = [start[0] - D0[1] * RADIUS, start[1] + D0[0] * RADIUS];
/** Point at distance s along the front, height y, d metres in front of it. */
function P(s, y, d) {
  let x, z, t;
  if (s <= S0) [x, z, t] = [WEST[0] + D0[0] * s, WEST[1] + D0[1] * s, D0];
  else if (s < S1) {
    const a = A0 + (s - S0) / RADIUS;
    t = dir(a);
    [x, z] = [centre[0] + t[1] * RADIUS, centre[1] - t[0] * RADIUS];
  } else {
    t = D1;
    [x, z] = [SOUTH[0] - D1[0] * (LENGTH - s), SOUTH[1] - D1[1] * (LENGTH - s)];
  }
  return [x - t[1] * d, y, z + t[0] * d];
}
/** Stations along the front between two distances, with the arc in n parts. */
function stations(a, b, n) {
  const all = [a];
  for (let i = 0; i <= n; i++) all.push(S0 + ((S1 - S0) * i) / n);
  all.push(b);
  return all.filter((s, i) => s >= a && s <= b && (i === 0 || s > a + 1e-6 || i === all.length - 1)).filter((s, i, l) => !i || s - l[i - 1] > 1e-6);
}
function band(out, slot, stops, y0, y1, d, color) {
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1],
      b = stops[i];
    quad4(out, slot, P(a, y0, d), P(b, y0, d), P(b, y1, d), P(a, y1, d), color);
  }
}
/** Level strip between two offsets of the front, seen from above or from below. */
function shelf(out, slot, stops, y, d0, d1, color, up = true) {
  for (let i = 1; i < stops.length; i++) {
    const p = [P(stops[i - 1], y, d1), P(stops[i], y, d1), P(stops[i], y, d0), P(stops[i - 1], y, d0)];
    quad4(out, slot, ...(up ? p : p.reverse()), color);
  }
}
/** Straight wall from a to b with the outside on the viewer's side; u runs to the right. */
function wallOf(a, b) {
  const l = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2),
    t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const Q = (u, y, d) => [a[0] + t[0] * u - t[1] * d, y, a[1] + t[1] * u + t[0] * d];
  Q.length_ = l;
  return Q;
}
const rect = (out, slot, Q, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, Q(u0, y0, d), Q(u1, y0, d), Q(u1, y1, d), Q(u0, y1, d), color);
function block(out, slot, Q, u0, u1, y0, y1, d0, d1, color) {
  rect(out, slot, Q, u0, u1, y0, y1, d1, color);
  quad4(out, slot, Q(u0, y1, d1), Q(u1, y1, d1), Q(u1, y1, d0), Q(u0, y1, d0), color);
  quad4(out, slot, Q(u0, y0, d0), Q(u1, y0, d0), Q(u1, y0, d1), Q(u0, y0, d1), color);
  quad4(out, slot, Q(u0, y0, d0), Q(u0, y0, d1), Q(u0, y1, d1), Q(u0, y1, d0), color);
  quad4(out, slot, Q(u1, y0, d1), Q(u1, y0, d0), Q(u1, y1, d0), Q(u1, y1, d1), color);
}
function flat(out, slot, ring, y, color, up = true) {
  const index = earcut(ring.flat());
  for (let i = 0; i < index.length; i += 3) {
    const p = [0, 1, 2].map((k) => [ring[index[i + k]][0], y, ring[index[i + k]][1]]);
    const turn = (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]);
    if (turn > 0 !== up) p.reverse();
    tri(out, slot, ...p, color);
  }
}
function shaft(out, x, z, r, y0, y1, n, slot, color) {
  const p = (k, y) => [x + r * Math.cos((2 * Math.PI * k) / n), y, z - r * Math.sin((2 * Math.PI * k) / n)];
  for (let k = 0; k < n; k++) quad4(out, slot, p(k, y0), p(k + 1, y0), p(k + 1, y1), p(k, y1), color);
}

const RING = 0.241,
  HOLE = 0.16,
  ROW = 0.3267,
  BAY = 3.45,
  FIRST = 0.7,
  SCREEN0 = 1.1,
  SCREEN1 = 35.2;
/** What stands behind the screen at a point: glass, the floor band, a pier or the shaded top panel. */
function behind(s, y) {
  if (y > 8.1) return shade;
  if (y > 5.55 && y < 6.22) return spandrel;
  const k = (s - FIRST) / BAY,
    f = Math.abs(k - Math.round(k)) * BAY;
  if (f < 0.2) return pale;
  return panes[(Math.floor(k) + (y > 6 ? 1 : 0) + 6) % 3];
}
/** Ring centres in staggered rows between two edges. */
function centres(u0, u1, yTop, rows) {
  const n = Math.round((u1 - u0) / 0.7085),
    pitch = (u1 - u0) / n,
    list = [];
  for (let j = 0; j < rows; j++) {
    const y = yTop - 0.245 - ROW * j;
    for (let i = j % 2 ? 1 : 0; i < n; i++) list.push([u0 + (i + (j % 2 ? 0 : 0.5)) * pitch, y, pitch]);
  }
  return list;
}
/** Round concrete rings in the open, each with its inner edge. */
function rings(out, Q, list, n = 10) {
  for (const [u, y] of list) {
    const at = (r, k, d) => {
      const t = (2 * Math.PI * (k + 0.5)) / n;
      return Q(u + r * Math.cos(t), y + r * Math.sin(t), d);
    };
    for (let k = 0; k < n; k++) {
      quad4(out, 'rings', at(RING, k, 0), at(RING, k + 1, 0), at(HOLE, k + 1, 0), at(HOLE, k, 0), cream);
      quad4(out, 'rings', at(HOLE, k, 0), at(HOLE, k + 1, 0), at(HOLE, k + 1, -0.07), at(HOLE, k, -0.07), creamDark);
    }
  }
}
/** The same screen as a sheet with dark openings, for levels seen from further away. */
function openings(out, level, Q, list, color) {
  for (const [u, y, pitch] of list) {
    if (level > 1) {
      fan(
        out,
        'glass',
        Array.from({ length: 8 }, (_, k) => {
          const t = (Math.PI * (k + 0.5)) / 4;
          return Q(u + HOLE * 1.03 * Math.cos(t), y + HOLE * 1.03 * Math.sin(t), 0.03);
        }),
        color(u, y),
      );
      const g = 0.105,
        v = u + pitch / 2;
      quad4(out, 'glass', Q(v, y - g, 0.03), Q(v + g, y, 0.03), Q(v, y + g, 0.03), Q(v - g, y, 0.03), color(v, y));
    } else {
      const g = 0.232;
      quad4(out, 'glass', Q(u, y - g, 0.05), Q(u + g, y, 0.05), Q(u, y + g, 0.05), Q(u - g, y, 0.05), color(u, y));
    }
  }
}
const SCREEN = centres(SCREEN0, SCREEN1, HEAD, 18);
const SIDE = wallOf(BACK, WEST);
const SIDE_PANELS = [[0.7, 5.7], [10.2, 15.0]].map(([a, b]) => [a, b, centres(a, b, 7.8, 13)]);

function front(out, level) {
  const n = [4, 7, 12, 14][level];
  const all = stations(0, LENGTH, n),
    screen = stations(SCREEN0, SCREEN1, n);
  band(out, 'concrete', all, YELLOW, ROOF, 0.05, yellow);
  band(out, 'concrete', all, ROOF, TOP, 0.05, yellow);
  if (level > 0) band(out, 'concrete', all, TOP - 0.05, TOP + 0.02, 0.1, edge);
  band(out, 'concrete', all, HEAD, YELLOW, 0.05, white);
  band(out, 'concrete', all, FLOOR, SILL, 0.05, white);
  if (level > 1) {
    band(out, 'concrete', all, YELLOW - 0.02, YELLOW + 0.02, 0.08, groove);
    for (let s = 2.2; s < LENGTH; s += 1.72) rect(out, 'concrete', P, s - 0.012, s + 0.012, HEAD, YELLOW, 0.08, groove);
  }
  // Plain white end bay at the west corner, and the thin end of the wall at the south corner.
  rect(out, 'concrete', P, 0, SCREEN0, SILL, HEAD, 0.05, white);
  rect(out, 'concrete', P, SCREEN1, LENGTH, SILL, HEAD, 0.05, white);
  if (level < 3) {
    if (level) {
      band(out, 'rings', screen, SILL, HEAD, 0, cream);
      openings(out, level, P, SCREEN, behind);
    } else {
      const mix = (c) => c.map((v, i) => v * 0.56 + cream[i] * 0.44);
      for (const [y0, y1, c] of [[SILL, 5.55, panes[0]], [5.55, 6.22, spandrel], [6.22, 8.1, panes[1]], [8.1, HEAD, shade]])
        band(out, 'rings', screen, y0, y1, 0, mix(c));
    }
    return;
  }
  // Behind the open rings: windows of two floors between white piers.
  const D = -0.65;
  for (const [s, e] of [[SCREEN0, -1], [SCREEN1, 1]]) {
    const p = [P(s, SILL, D), P(s, SILL, 0.05), P(s, HEAD, 0.05), P(s, HEAD, D)];
    quad4(out, 'concrete', ...(e > 0 ? p.reverse() : p), white);
  }
  shelf(out, 'concrete', screen, SILL, D, 0.05, white);
  shelf(out, 'concrete', screen, HEAD, D, 0.05, shade, false);
  band(out, 'concrete', screen, 8.1, HEAD, D, shade);
  band(out, 'concrete', screen, 5.55, 6.22, D, spandrel);
  for (let k = 0; k < 11; k++) {
    const a = Math.max(SCREEN0, FIRST + BAY * k),
      b = Math.min(SCREEN1, FIRST + BAY * (k + 1));
    if (b - a < 0.4) continue;
    for (const [y0, y1, m] of [[SILL, 5.55, 0], [6.22, 8.1, 1]]) {
      const parts = 4;
      for (let i = 0; i < parts; i++) {
        const u0 = a + ((b - a) * i) / parts,
          u1 = a + ((b - a) * (i + 1)) / parts;
        rect(out, 'glass', P, u0, u1, y0, y1, D, panes[(k + m + i) % 3]);
        if (i) rect(out, 'glass', P, u0 - 0.04, u0 + 0.04, y0, y1, D + 0.05, pale);
      }
      const t = m ? 7.55 : 4.95;
      rect(out, 'glass', P, a, b, t - 0.035, t + 0.035, D + 0.09, pale);
    }
    if (k) block(out, 'concrete', P, a - 0.13, a + 0.13, SILL, HEAD, D, -0.16, pale);
  }
}

function walls(out, level) {
  const corners = [SOUTH, EAST, NORTH, STEP, NOTCH, BACK, WEST];
  const open = [15.98, 9];
  const joints = [9.0, 8.2, 7.95, 7.4, 7.2, 6.6, 6.4, 5.8, 5.55, 5.0, 4.75, 4.2, 3.95];
  for (let i = 0; i + 1 < corners.length; i++) {
    const Q = wallOf(corners[i], corners[i + 1]),
      l = Q.length_;
    rect(out, 'concrete', Q, 0, l, YELLOW, ROOF, 0, yellow);
    rect(out, 'concrete', Q, 0, l, ROOF, TOP, 0, yellow);
    if (level > 0) rect(out, 'concrete', Q, 0, l, TOP - 0.05, TOP + 0.02, 0.05, edge);
    rect(out, 'concrete', Q, 0, l, i < 2 ? FLOOR : 2.6, YELLOW, 0, white);
    if (i > 1) rect(out, 'stone', Q, 0, l, LOW, 2.6, 0, rubble);
    if (level > 1) for (const y of joints) rect(out, 'concrete', Q, 0, l, y - 0.018, y + 0.018, 0.03, groove);
    if (level > 1 && i < 2) rect(out, 'concrete', Q, 0, l, FLOOR + 0.38, FLOOR + 0.42, 0.03, groove);
  }
  // Long side towards the crafts village: plain windows, assumed.
  const E = wallOf(EAST, NORTH);
  for (let k = 0; k < 8; k++)
    for (const y of level > 0 ? [4.1, 7.0] : []) {
      const u = 1.4 + 3.3 * k;
      rect(out, 'glass', E, u, u + 1.9, y, y + 1.35, 0.06, panes[k % 3]);
      if (level > 1) rect(out, 'glass', E, u + 0.92, u + 0.98, y, y + 1.35, 0.1, pale);
    }
  const G = wallOf(open, NORTH);
  rect(out, 'stone', G, 0, G.length_, LOW, FLOOR, 0, rubble);
  // West side: a window high up and two panels of rings.
  rect(out, 'glass', SIDE, 6.85, 10.1, 8.06, 9.16, 0.06, panes[0]);
  if (level > 1) for (const u of [7.9, 9.0]) rect(out, 'glass', SIDE, u - 0.03, u + 0.03, 8.06, 9.16, 0.1, pale);
  for (const [a, b, list] of SIDE_PANELS) {
    const y0 = 7.8 - 0.49 - ROW * 12;
    rect(out, 'glass', SIDE, a, b, y0, 7.8, 0.05, level > 2 ? panes[0] : level > 0 ? cream : creamDark);
    if (level === 1 || level === 2) openings(out, level, (u, y, d) => SIDE(u, y, d + 0.06), list.filter(([u]) => u + 0.46 < b && u - 0.24 > a), () => panes[0]);
    if (level > 1)
      for (const [u0, u1, v0, v1] of [[a - 0.12, a, y0 - 0.12, 7.92], [b, b + 0.12, y0 - 0.12, 7.92], [a, b, 7.8, 7.92], [a, b, y0 - 0.12, y0]])
        rect(out, 'concrete', SIDE, u0, u1, v0, v1, 0.18, white);
  }
  // Roof inside the parapet, and a low stage block that stays hidden from the forecourt.
  const n = [4, 7, 12, 14][level];
  const ring = [...stations(0, LENGTH, n).map((s) => P(s, 0, 0)).map((p) => [p[0], p[2]]), EAST, NORTH, STEP, NOTCH, BACK];
  flat(out, 'roof', ring, ROOF, roofGrey);
  const c = [[6.3, -9], [15.4, -9], [15.6, -20.2], [6.3, -20.2]];
  for (let i = 0; i < 4; i++) {
    const Q = wallOf(c[i], c[(i + 1) % 4]);
    rect(out, 'concrete', Q, 0, Q.length_, ROOF, 13.2, 0, white);
  }
  flat(out, 'roof', c, 13.2, roofGrey);
}

/** Ground floor: stone wall in the west, entrance hall in the middle, open passage in the south. */
function ground(out, level) {
  const n = [4, 7, 12, 14][level],
    turn = 7.2,
    end = 24.4,
    D = -2.4;
  // Floor: up to 1.2 m in front of the screen, with a stone edge.
  const lip = stations(6.4, LENGTH, n);
  const outer = lip.map((s) => P(s, 0, 1.2)).map((p) => [p[0], p[2]]);
  const side = [SOUTH[0] + 0.7, SOUTH[1] + 0.75];
  flat(out, 'stone', [...outer, side, [EAST[0] + 0.3, EAST[1] + 0.2], NORTH, STEP, NOTCH, BACK, WEST, ...[P(6.4, 0, 0)].map((p) => [p[0], p[2]])], 0, tiles);
  band(out, 'stone', lip, LOW, 0, 1.2, rubble);
  const tail = [outer.at(-1), side, [EAST[0] + 0.3, EAST[1] + 0.2], [NORTH[0] - 0.05, NORTH[1] + 9]];
  for (let i = 0; i + 1 < tail.length; i++) {
    const Q = wallOf(tail[i], tail[i + 1]);
    rect(out, 'stone', Q, 0, Q.length_, LOW, 0, 0, rubble);
  }
  quad4(out, 'stone', P(6.4, LOW, 0), P(6.4, LOW, 1.2), P(6.4, 0, 1.2), P(6.4, 0, 0), rubble);
  if (level > 2)
    for (let k = 0; k < 24; k++) {
      const s = 6.5 + 1.2 * k;
      rect(out, 'stone', P, s, s + 1.2, -0.17, 0, 1.23, k % 2 ? foot : column);
    }
  // Soffit over the recessed front.
  const soffit = stations(0, end, n);
  shelf(out, 'concrete', soffit, FLOOR, D, 0.05, pale, false);
  // West part: rubble wall with a ribbon window above it.
  rect(out, 'stone', P, 0, turn, LOW, 1.92, -0.06, rubble);
  rect(out, 'concrete', P, 0, turn, 1.92, 2.05, 0.02, white);
  rect(out, 'glass', P, 0, turn, 2.05, FLOOR, -0.35, dark);
  quad4(out, 'concrete', P(0, 2.05, 0.02), P(turn, 2.05, 0.02), P(turn, 2.05, -0.35), P(0, 2.05, -0.35), white);
  if (level > 1)
    for (let k = 1; k < 9; k++) rect(out, 'glass', P, k * 0.8 - 0.03, k * 0.8 + 0.03, 2.05, FLOOR, -0.31, pale);
  quad4(out, 'stone', P(turn, LOW, -0.06), P(turn, LOW, D), P(turn, FLOOR, D), P(turn, FLOOR, -0.06), rubble);
  // Entrance hall wall.
  const hall = stations(turn, end, n);
  band(out, 'concrete', hall, 0, FLOOR, D, pale);
  const inner = P(end, 0, D),
    W = wallOf([inner[0], inner[2]], [15.98, 9]);
  rect(out, 'concrete', W, 0, W.length_, 0, FLOOR, 0, pale);
  for (const [c, w, leaves] of [[9.65, 0.66, 2], [13.45, 1.3, 4], [16.5, 1.3, 4]]) {
    rect(out, 'door', P, c - w, c + w, 0.02, 2.12, D + 0.06, red);
    rect(out, 'glass', P, c - w, c + w, 2.12, 2.85, D + 0.06, dark);
    if (level > 1)
      for (let i = 0; i < leaves; i++)
        for (let j = 0; j < 5; j++) {
          const u = c - w + (2 * w * (i + 0.5)) / leaves,
            y = 0.31 + j * 0.39;
          rect(out, 'glass', P, u - 0.17, u + 0.17, y - 0.11, y + 0.11, D + 0.1, leafWhite);
        }
  }
  if (level > 1) {
    // Mosaic figures between the doors.
    for (const [c, tone] of [[8.6, '5c4b3f'], [10.65, '6b4a3a'], [11.75, '4a5854']])
      fan(out, 'glass', [[-0.25, 0.4], [0.25, 0.4], [0.33, 1.1], [0.2, 1.9], [0, 2.2], [-0.2, 1.9], [-0.33, 1.1]].map(([u, y]) => P(c + u, y, D + 0.05)), rgb(tone));
  }
  for (let s = 19.2; s < end - 1; s += 1.6) {
    rect(out, 'glass', P, s, s + 1.45, 0.05, 2.7, D + 0.06, dark);
    if (level > 1) for (const f of [0.36, 0.72, 1.08]) rect(out, 'glass', P, s + f, s + f + 0.05, 0.05, 2.7, D + 0.1, pale);
  }
  rect(out, 'glass', W, 2, 9.5, 0.9, 2.5, 0.06, dark);
  // Underside of the south wing.
  const wing = [...stations(end, LENGTH, n).map((s) => P(s, 0, 0.05)).map((p) => [p[0], p[2]]), EAST, [15.98, 9], [inner[0], inner[2]]];
  flat(out, 'concrete', wing, FLOOR, pale, false);
  // White columns with black feet.
  const c = [];
  for (let k = 2; k < 11; k++) c.push(P(FIRST + BAY * k - (k > 9 ? 0.3 : 0), 0, -0.25));
  for (const [x, z] of [[9.4, 20.0], [12.6, 19.15], [15.3, 18.3], [15.35, 14.8], [15.4, 11.4]]) c.push([x, 0, z]);
  const m = [3, 4, 10, 12][level];
  for (const [x, , z] of c) {
    shaft(out, x, z, 0.16, level ? 0.42 : 0, FLOOR, m, 'concrete', column);
    if (level) shaft(out, x, z, 0.17, 0, 0.42, m, 'concrete', foot);
  }
  canopy(out, level, m);
}

/** Porch slab with a sloping underside, on two columns at its outer end. */
function canopy(out, level, m) {
  const upper = [[-15.0, 7.55], [-14.7, 12.05], [-11.86, 13.0], [-11.0, 7.75]],
    under = [[-14.45, 7.55], [-14.2, 11.55], [-12.35, 12.2], [-11.55, 7.7]];
  const y0 = 2.45,
    y1 = 2.78,
    y2 = 3.1;
  for (const i of [0, 1, 2]) {
    const V = wallOf(upper[i], upper[i + 1]);
    rect(out, 'concrete', V, 0, V.length_, y1, y2, 0, white);
    if (level > 1) rect(out, 'concrete', V, 0, V.length_, y2 - 0.06, y2 + 0.02, 0.05, edge);
    const p = (q, y) => [q[0], y, q[1]];
    quad4(out, 'concrete', p(under[i], y0), p(under[i + 1], y0), p(upper[i + 1], y1), p(upper[i], y1), column);
  }
  flat(out, 'roof', upper, y2, roofGrey);
  flat(out, 'concrete', under, y0, column, false);
  for (const [x, z] of [[-14.02, 11.3], [-12.45, 11.85]]) {
    shaft(out, x, z, 0.16, level ? 0.45 : 0, y0, m, 'concrete', column);
    if (level) shaft(out, x, z, 0.17, 0, 0.45, m, 'concrete', foot);
  }
  // Paved floor under it.
  const base = [[-15.5, 8.2], [-15.3, 12.4], [-11.6, 13.6], [-10.7, 8.4]];
  flat(out, 'stone', base, 0.02, tiles);
  for (const i of [0, 1, 2]) {
    const V = wallOf(base[i], base[i + 1]);
    rect(out, 'stone', V, 0, V.length_, -1.6, 0.02, 0, rubble);
  }
}

/** Tall black spindle that stands off the screen beside the entrance. */
function spindle(out, level) {
  const s = 9.42,
    d = 0.95,
    n = level > 1 ? 10 : level ? 5 : 3;
  const c = P(s, 0, d);
  const profile = [[4.85, 0.015], [5.7, 0.14], [6.7, 0.29], [7.9, 0.36], [9.3, 0.31], [11.2, 0.19], [13, 0.09], [14.6, 0.015]].filter((_, i) => level > 0 || i % 3 === 0 || i === 7);
  const at = ([y, r], k) => [c[0] + r * Math.cos((2 * Math.PI * k) / n), y, c[2] - r * Math.sin((2 * Math.PI * k) / n)];
  for (let i = 0; i + 1 < profile.length; i++)
    for (let k = 0; k < n; k++) quad4(out, 'rings', at(profile[i], k), at(profile[i], k + 1), at(profile[i + 1], k + 1), at(profile[i + 1], k), black);
  if (level > 1) block(out, 'rings', P, s - 0.1, s + 0.1, 6.15, 6.45, 0.02, 0.8, edge);
}

function theatre(out, level) {
  front(out, level);
  walls(out, level);
  ground(out, level);
  spindle(out, level);
}
const open = { grade: -1.3 };
const body = outward((out) => theatre(out, 3), { ...open, maxTriangles: 16000 });
/** Everything, with real rings in front of the windows. */
export function buildMaster(out) {
  body(out);
  rings(out, P, SCREEN);
  for (const [a, b, list] of SIDE_PANELS) rings(out, (u, y, d) => SIDE(u, y, d + 0.16), list.filter(([u]) => u - 0.24 > a && u + 0.24 < b));
}
export const buildStreet = outward((out) => theatre(out, 2), { ...open, maxTriangles: 16000 });
export const buildDistrict = outward((out) => theatre(out, 1), { ...open, maxTriangles: 4000 });
export const buildSkyline = outward((out) => theatre(out, 0), { ...open, maxTriangles: 1000 });
