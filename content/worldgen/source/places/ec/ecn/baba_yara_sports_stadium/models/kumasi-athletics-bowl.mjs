/** Baba Yara Sports Stadium, Kumasi: a sunk oval of red, yellow and green seats round track and pitch, with the white covered main stand on the west side. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  ground: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  seats: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Seats and painted parts',
    roughness: 0.8,
    metallic: 0,
  },
  field: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'Track and grass',
    roughness: 0.94,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Glazing',
    roughness: 0.38,
    metallic: 0,
  },
};
const RED = rgb('b9322f'),
  YELLOW = rgb('dda92b'),
  GREEN = rgb('2c8771'),
  WHITE = rgb('d2d9d5'),
  STAIR = rgb('c98f3c'),
  GATE = rgb('d9a02c');
const TRACK = rgb('8d4336'),
  LANE = rgb('dcd3c8'),
  GRASS = rgb('4f7f3d'),
  STRIPE = rgb('598b45'),
  VERGE = rgb('6d8a4c');
const CONCRETE = rgb('b9b6ad'),
  LIGHT = rgb('cfd0cb'),
  OUTER = rgb('b3aca0'),
  ROOF = rgb('c3c4be'),
  SOFFIT = rgb('a19f98'),
  STEEL = rgb('9aa1a3');
const GLASS = rgb('8fb3ad'),
  DARK = rgb('343b3d'),
  CREAM = rgb('cbb48a'),
  BOARD = rgb('22272a');

const CX = 9.5,
  ZS = 1.1,
  ZN = -73,
  BASE = -3;
const deg = Math.PI / 180;
/** Angles of the mapped stairs, fences and ends: the south bend, the east straight, the north bend. */
const SOUTH = [142, 125.4, 107.4, 91.3, 74.4, 60.4, 46.1, 32.7, 17];
const STRAIGHT = [5.8, -10.6, -27.6, -42.1, -62.2];
const NORTH = [-7, -17.5, -28.7, -40.7, -51, -64.5, -81.1, -94.9, -107, -119.7, -134];

const minus = (v) => v.map((x) => -x);
/** A flat face turned toward `want`, whichever way its corners were listed. */
function face(out, slot, points, want, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0 ? [...points].reverse() : points;
  if (p.length === 4) quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
}
function block(out, slot, [x0, x1, z0, z1], y0, y1, color, { top = true, under = false } = {}) {
  for (const [a, b, n] of [
    [
      [x0, z1],
      [x1, z1],
      [0, 0, 1],
    ],
    [
      [x1, z0],
      [x0, z0],
      [0, 0, -1],
    ],
    [
      [x1, z1],
      [x1, z0],
      [1, 0, 0],
    ],
    [
      [x0, z0],
      [x0, z1],
      [-1, 0, 0],
    ],
  ])
    face(
      out,
      slot,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      n,
      color,
    );
  for (const [on, y, d] of [
    [top, y1, 1],
    [under, y0, -1],
  ])
    if (on)
      face(
        out,
        slot,
        [
          [x0, y, z0],
          [x1, y, z0],
          [x1, y, z1],
          [x0, y, z1],
        ],
        [0, d, 0],
        color,
      );
}
function plate(out, slot, ring, y, color) {
  const cap = earcut(ring.flat());
  for (let i = 0; i < cap.length; i += 3)
    face(
      out,
      slot,
      cap.slice(i, i + 3).map((k) => [ring[k][0], y, ring[k][1]]),
      [0, 1, 0],
      color,
    );
}

/** Lines across the terraces from the west end of the south bend round to the north bend. */
function stations(tier) {
  const step = [30, 17, 8.5][tier],
    list = [];
  const arc = (angles, z) =>
    angles.forEach((a, i) => {
      list.push({ z, a, stair: true });
      const b = angles[i + 1];
      if (b === undefined) return;
      const n = Math.max(1, Math.round((a - b) / step));
      for (let k = 1; k < n; k++) list.push({ z, a: a + ((b - a) * k) / n });
    });
  arc(tier ? SOUTH : [142, 116, 91.3, 60.4, 38, 17], ZS);
  list.push({ z: ZS, a: 0 });
  for (const z of tier ? STRAIGHT : []) list.push({ z, a: 0, stair: true });
  list.push({ z: ZN, a: 0 });
  arc(tier ? NORTH : [-17.5, -51, -81.1, -119.7, -134], ZN);
  return list
    .map((s) => ({ ...s, stair: s.stair && ![142, 60.4, 17, -17.5, -119.7, -134].includes(s.a) }))
    .filter((s, i, all) => !i || s.z !== all[i - 1].z || s.a !== all[i - 1].a)
    .sort((p, q) => q.a - p.a || q.z - p.z);
}
const at = (s, r, y) => [CX + r * Math.cos(s.a * deg), y, s.z + r * Math.sin(s.a * deg)];
const colorOf = (s, t) => {
  const a = (s.a + t.a) / 2;
  return a > 17 ? GREEN : a < -17.5 ? RED : YELLOW;
};
/** Rows as [inner radius, outer radius, height]; the south bend has no upper rows. */
function profile(tier, high) {
  const rows = [],
    low = [3, 7, 15][tier],
    up = [1, 3, 8][tier],
    end = high ? 83.2 : 85.5,
    topLow = high ? 8.4 : 9.2;
  for (let i = 0; i < low; i++)
    rows.push([
      55.4 + ((end - 55.4) * i) / low,
      55.4 + ((end - 55.4) * (i + 1)) / low,
      1.2 + ((topLow - 1.2) * (i + 1)) / low,
    ]);
  if (!high) return rows;
  if (tier === 2) rows.push([83.2, 84.8, 8.4]);
  const from = tier === 2 ? 84.8 : 83.2;
  for (let i = 0; i < up; i++)
    rows.push([
      from + ((98 - from) * i) / up,
      from + ((98 - from) * (i + 1)) / up,
      8.4 + (4.9 * (i + 1)) / up,
    ]);
  return rows;
}

function terraces(out, tier) {
  const line = stations(tier);
  const strip = (s, t, r0, y0, r1, y1, want, slot, color) =>
    face(out, slot, [at(s, r0, y0), at(t, r0, y0), at(t, r1, y1), at(s, r1, y1)], want, color);
  for (let i = 0; i + 1 < line.length; i++) {
    const s = line[i],
      t = line[i + 1],
      a = (s.a + t.a) / 2,
      high = a < 60.4 && a > -119.7,
      rows = profile(tier, high);
    const outward = [Math.cos(a * deg), 0, Math.sin(a * deg)],
      color = colorOf(s, t),
      rim = rows.at(-1)[2],
      end = rows.at(-1)[1];
    strip(s, t, 54.9, -0.3, 54.9, 1.2, minus(outward), 'wall', LIGHT);
    strip(s, t, 54.9, 1.2, 55.4, 1.2, [0, 1, 0], 'wall', LIGHT);
    let before = 1.2;
    for (const [r0, r1, y] of rows) {
      const walk = tier === 2 && high && r0 === 83.2;
      if (y > before)
        strip(
          s,
          t,
          r0,
          before,
          r0,
          y,
          minus(outward),
          'seats',
          color.map((v) => v * 0.72),
        );
      strip(s, t, r0, y, r1, y, [0, 1, 0], walk ? 'wall' : 'seats', walk ? CONCRETE : color);
      before = y;
    }
    // Rim: a pale parapet, a rail above it, and the outer wall down to the ground.
    strip(s, t, end, rim, end, rim + 1, minus(outward), 'wall', LIGHT);
    strip(s, t, end, rim + 1, end + 0.5, rim + 1, [0, 1, 0], 'wall', LIGHT);
    strip(s, t, end + 0.5, BASE, end + 0.5, rim + 1, outward, 'wall', OUTER);
    if (tier === 2) {
      strip(s, t, end + 0.2, rim + 2.3, end + 0.2, rim + 2.4, minus(outward), 'seats', STEEL);
      strip(s, t, end + 0.2, rim + 2.3, end + 0.2, rim + 2.4, outward, 'seats', STEEL);
      strip(s, t, 55.1, 3.3, 55.1, 3.4, minus(outward), 'seats', STEEL);
      strip(s, t, 55.1, 3.3, 55.1, 3.4, outward, 'seats', STEEL);
    }
  }
  for (const s of line) {
    const inner = [Math.cos(s.a * deg), 0, Math.sin(s.a * deg)],
      tangent = [-inner[2], 0, inner[0]],
      high = s.a < 60.4 && s.a >= -119.7,
      rows = profile(tier, high);
    const P = (r, y, d) => {
      const p = at(s, r, y);
      return [p[0] + tangent[0] * d, y, p[2] + tangent[2] * d];
    };
    if (tier && s.stair) {
      let before = 1.2;
      const w = 0.75;
      for (const [r0, r1, y] of rows) {
        if (y > before)
          face(
            out,
            'seats',
            [
              P(r0 - 0.06, before, -w),
              P(r0 - 0.06, before, w),
              P(r0 - 0.06, y + 0.06, w),
              P(r0 - 0.06, y + 0.06, -w),
            ],
            minus(inner),
            STAIR.map((v) => v * 0.8),
          );
        face(
          out,
          'seats',
          [
            P(r0 - 0.06, y + 0.06, -w),
            P(r0 - 0.06, y + 0.06, w),
            P(r1 - 0.06, y + 0.06, w),
            P(r1 - 0.06, y + 0.06, -w),
          ],
          [0, 1, 0],
          STAIR,
        );
        before = y;
      }
    }
    if (tier === 2) {
      const [, end, rim] = rows.at(-1);
      for (const [r, y0, y1] of [
        [55.1, 1.2, 3.4],
        [end + 0.2, rim + 1, rim + 2.4],
      ])
        for (const d of [-1, 1])
          face(
            out,
            'seats',
            [P(r, y0, -0.05), P(r, y0, 0.05), P(r, y1, 0.05), P(r, y1, -0.05)],
            inner.map((v) => v * d),
            STEEL,
          );
      if (s.stair)
        for (const d of [-1, 1])
          for (const [a, b, y0, y1] of [
            [-1.5, -1.3, 0, 3.6],
            [1.3, 1.5, 0, 3.6],
            [-1.3, 1.3, 3.4, 3.6],
            [-1.3, 1.3, 1.2, 1.35],
          ])
            face(
              out,
              'seats',
              [P(54.8, y0, a), P(54.8, y0, b), P(54.8, y1, b), P(54.8, y1, a)],
              inner.map((v) => v * d),
              GATE,
            );
    }
  }
  // Side walls at both ends and where the upper rows stop.
  const side = (s, d, high, from = 0) => {
    const w = [-Math.sin(s.a * deg) * d, 0, Math.cos(s.a * deg) * d];
    const rows = profile(tier, high),
      [, end, rim] = rows.at(-1);
    for (const [r0, r1, y] of [...rows, [end, end + 0.5, rim + 1]])
      if (r1 > from)
        face(out, 'wall', [at(s, r0, BASE), at(s, r1, BASE), at(s, r1, y), at(s, r0, y)], w, LIGHT);
  };
  side(line[0], 1, false);
  side(line.at(-1), -1, false);
  side({ z: ZS, a: 60.4 }, 1, true, 83.5);
  side({ z: ZN, a: -119.7 }, -1, true, 83.5);
}

/** Closed oval at radius r, concentric with the bends. */
function oval(r, n) {
  const p = [];
  for (let i = 0; i <= n; i++)
    p.push([CX + r * Math.cos((Math.PI * i) / n), ZS + r * Math.sin((Math.PI * i) / n)]);
  for (let i = 0; i <= n; i++)
    p.push([CX - r * Math.cos((Math.PI * i) / n), ZN - r * Math.sin((Math.PI * i) / n)]);
  return p;
}
function ringBand(out, slot, r0, r1, y, n, color) {
  const a = oval(r0, n),
    b = oval(r1, n);
  a.forEach((p, i) => {
    const j = (i + 1) % a.length;
    face(
      out,
      slot,
      [
        [p[0], y, p[1]],
        [a[j][0], y, a[j][1]],
        [b[j][0], y, b[j][1]],
        [b[i][0], y, b[i][1]],
      ],
      [0, 1, 0],
      color,
    );
  });
}
const MID = -35.7;
/** The pitch leans one degree off north with the mapped outline. */
const lay = (x, z) => [10.1 + x - 0.0175 * z, MID + z];
function pitch(out, tier) {
  const n = [6, 10, 20][tier];
  const bowl = oval(55.2, n),
    east = (p) => p[0] > -29;
  plate(
    out,
    'ground',
    [
      ...bowl.slice(0, n + 1).filter(east),
      [-33, 38],
      [-48.6, 38],
      [-48.6, -112],
      [-33, -112],
      ...bowl.slice(n + 1).filter(east),
    ],
    -0.02,
    CONCRETE,
  );
  ringBand(out, 'field', 41.2, 50.5, 0.03, n, TRACK);
  plate(out, 'field', oval(41.2, n), 0.03, TRACK);
  const lawn = [
    [-34, -54.9],
    [34, -54.9],
    [38.6, -41],
    [38.6, 44],
    [35, 54.9],
    [-36, 54.9],
    [-39, 43],
    [-38.5, -42],
  ].map(([x, z]) => lay(x, z));
  plate(out, 'field', lawn, 0.07, GRASS);
  if (!tier) return;
  for (let i = 0; i < 10; i += 2) {
    const z0 = -52.5 + i * 10.5,
      z1 = z0 + 10.5;
    const p = [lay(-34, z0), lay(34, z0), lay(34, z1), lay(-34, z1)];
    face(
      out,
      'field',
      p.map(([x, z]) => [x, 0.1, z]),
      [0, 1, 0],
      STRIPE,
    );
  }
  const line = (x0, z0, x1, z1) =>
    face(
      out,
      'field',
      [lay(x0, z0), lay(x1, z0), lay(x1, z1), lay(x0, z1)].map(([x, z]) => [x, 0.14, z]),
      [0, 1, 0],
      LANE,
    );
  const w = 0.09;
  for (const s of [-1, 1]) {
    line(s * 34 - w, -52.5, s * 34 + w, 52.5);
    line(-34, s * 52.5 - w, 34, s * 52.5 + w);
    if (tier === 2)
      for (const [x, d] of [
        [20.16, 16.5],
        [9.16, 5.5],
      ]) {
        line(-x, s * (52.5 - d) - w, x, s * (52.5 - d) + w);
        for (const e of [-1, 1])
          line(
            e * x - w,
            Math.min(s * 52.5, s * (52.5 - d)),
            e * x + w,
            Math.max(s * 52.5, s * (52.5 - d)),
          );
      }
    if (tier === 2) {
      const [gx, gz] = lay(0, s * 52.6);
      for (const e of [-1, 1])
        block(
          out,
          'seats',
          [gx + e * 3.7 - 0.07, gx + e * 3.7 + 0.07, gz - 0.07, gz + 0.07],
          0,
          2.5,
          WHITE,
        );
      block(out, 'seats', [gx - 3.7, gx + 3.7, gz - 0.07, gz + 0.07], 2.38, 2.52, WHITE, {
        under: true,
      });
    }
  }
  line(-34, -w, 34, w);
  const c = tier === 2 ? 28 : 14;
  for (let i = 0; i < c; i++) {
    const p = (k, r) => {
      const [x, z] = lay(r * Math.cos((2 * Math.PI * k) / c), r * Math.sin((2 * Math.PI * k) / c));
      return [x, 0.14, z];
    };
    face(out, 'field', [p(i, 9.05), p(i + 1, 9.05), p(i + 1, 9.25), p(i, 9.25)], [0, 1, 0], LANE);
  }
  for (let i = 0; i <= 8; i += tier === 2 ? 1 : 4)
    ringBand(out, 'field', 41.25 + i * 1.14, 41.37 + i * 1.14, 0.08, n, LANE);
  if (tier === 2)
    for (const s of [-1, 1])
      block(out, 'glass', [-34.4, -32.9, MID + s * 13 - 5.5, MID + s * 13 + 5.5], 0.03, 2.1, GLASS);
}

/** Main stand, along the mapped outline that leans 1.2 degrees off north. */
const ZC = -39.8,
  HALF = 45.7;
const G = (x, y, z) => [x - 0.0208 * (z - ZC), y, z];
function grandstand(out, tier) {
  const z0 = ZC - HALF,
    z1 = ZC + HALF;
  const long = (x0, y0, x1, y1, want, slot, color, a = z0, b = z1) =>
    face(out, slot, [G(x0, y0, a), G(x0, y0, b), G(x1, y1, b), G(x1, y1, a)], want, color);
  const E = [1, 0, 0],
    W = [-1, 0, 0],
    UP = [0, 1, 0],
    DOWN = [0, -1, 0];
  const cube = (x0, x1, a, b, y0, y1, slot, color, { top = true, under = false } = {}) => {
    long(x1, y0, x1, y1, E, slot, color, a, b);
    long(x0, y0, x0, y1, W, slot, color, a, b);
    if (top) long(x0, y1, x1, y1, UP, slot, color, a, b);
    if (under) long(x0, y0, x1, y0, DOWN, slot, color, a, b);
    for (const [z, d] of [
      [a, -1],
      [b, 1],
    ])
      face(out, slot, [G(x0, y0, z), G(x1, y0, z), G(x1, y1, z), G(x0, y1, z)], [0, 0, d], color);
  };
  const rows = (x0, y0, x1, y1, n) => {
    for (let i = 0; i < n; i++) {
      const a = x0 + ((x1 - x0) * i) / n,
        b = x0 + ((x1 - x0) * (i + 1)) / n,
        p = y0 + ((y1 - y0) * i) / n,
        q = y0 + ((y1 - y0) * (i + 1)) / n;
      long(
        a,
        p,
        a,
        q,
        E,
        'seats',
        WHITE.map((v) => v * 0.74),
      );
      long(a, q, b, q, UP, 'seats', WHITE);
      if (tier === 2)
        for (const z of [-42, -27, -14, 14, 27, 42]) {
          face(
            out,
            'seats',
            [
              G(a + 0.06, p, ZC + z - 0.7),
              G(a + 0.06, p, ZC + z + 0.7),
              G(a + 0.06, q + 0.06, ZC + z + 0.7),
              G(a + 0.06, q + 0.06, ZC + z - 0.7),
            ],
            E,
            STAIR.map((v) => v * 0.8),
          );
          face(
            out,
            'seats',
            [
              G(a + 0.06, q + 0.06, ZC + z - 0.7),
              G(a + 0.06, q + 0.06, ZC + z + 0.7),
              G(b + 0.06, q + 0.06, ZC + z + 0.7),
              G(b + 0.06, q + 0.06, ZC + z - 0.7),
            ],
            UP,
            STAIR,
          );
        }
    }
  };
  // Lower rows, boxes behind them, upper rows on a deep pale edge.
  long(-46.5, -0.3, -46.5, 1, E, 'wall', LIGHT);
  long(-47, 1, -46.5, 1, UP, 'wall', LIGHT);
  rows(-47, 1, -60, 6.4, [2, 5, 10][tier]);
  long(-63, 6.4, -60, 6.4, UP, 'ground', CONCRETE);
  long(-63, 6.4, -63, 8.3, E, 'seats', CREAM);
  if (tier === 2)
    for (let i = 0; i < 12; i++) {
      const z = z0 + 2.4 + i * 7.9;
      long(-62.9, 6.5, -62.9, 8.1, E, 'glass', DARK, z, z + 4.6);
    }
  long(-63, 8.3, -56.6, 8.3, DOWN, 'wall', SOFFIT);
  long(-56.6, 8.3, -56.6, 9.1, E, 'wall', LIGHT);
  long(-57.4, 9.1, -56.6, 9.1, UP, 'wall', LIGHT);
  if (tier)
    for (const [d, w] of [
      [0, E],
      [-0.06, W],
    ])
      long(-56.9 + d, 9.1, -56.9 + d, 10, w, 'glass', GLASS);
  rows(-57.4, 9.1, -71, 15, [2, 5, 11][tier]);
  long(-71, 15, -71, 17.2, E, 'glass', DARK);
  if (tier === 2)
    for (let i = 0; i <= 14; i++) {
      const z = z0 + 0.3 + (i * (2 * HALF - 0.6)) / 14;
      cube(-71, -70.8, z - 0.25, z + 0.25, 15, 17.2, 'wall', LIGHT, { top: false });
    }
  if (tier) {
    cube(-61, -55.4, ZC - 9, ZC + 9, 4.3, 7.6, 'glass', GLASS);
    cube(-61.2, -55.1, ZC - 9.3, ZC + 9.3, 7.6, 7.9, 'wall', LIGHT, { under: true });
  }
  // Rear wall with bands of windows, end walls that follow the rows, mapped entrance block.
  long(-75.4, BASE, -75.4, 17.4, W, 'wall', LIGHT);
  if (tier)
    for (const y of [4.6, 8.4, 12.2])
      for (let i = 0; i < 11; i++) {
        const z = z0 + 1.6 + i * 8.1;
        long(-75.46, y, -75.46, y + 1.7, W, 'glass', DARK, z, z + 6.6);
      }
  if (tier === 2)
    for (let i = 0; i <= 11; i++) {
      const z = z0 + 0.4 + i * 8.25;
      cube(-75.9, -75.4, Math.max(z0, z - 0.4), Math.min(z1, z + 0.4), BASE, 17, 'wall', LIGHT, {
        top: false,
      });
    }
  for (const [z, d] of [
    [z0, -1],
    [z1, 1],
  ]) {
    const wall = (pts, s = d, e = 0) =>
      face(
        out,
        'wall',
        pts.map(([x, y]) => G(x, y, z + e)),
        [0, 0, s],
        LIGHT,
      );
    wall(
      [
        [-75.4, BASE],
        [-63, BASE],
        [-63, 17.4],
        [-75.4, 17.4],
      ].map(([x, y]) => [x, Math.min(y, x === -63 ? 12.4 : 17.4)]),
    );
    wall([
      [-63, BASE],
      [-46.5, BASE],
      [-46.5, 1.6],
      [-63, 7.6],
    ]);
    wall([
      [-63, 8.3],
      [-56.6, 8.3],
      [-56.6, 10],
      [-63, 12.4],
    ]);
    wall(
      [
        [-71, 15],
        [-56.6, 9.1],
        [-56.6, 10],
        [-71, 16.4],
      ],
      -d,
      -d * 0.3,
    );
    wall(
      [
        [-63, 6.4],
        [-46.5, 1],
        [-46.5, 1.6],
        [-63, 7.6],
      ],
      -d,
      -d * 0.3,
    );
    face(
      out,
      'wall',
      [G(-71, 16.4, z), G(-56.6, 10, z), G(-56.6, 10, z - d * 0.3), G(-71, 16.4, z - d * 0.3)],
      UP,
      LIGHT,
    );
    face(
      out,
      'wall',
      [G(-63, 7.6, z), G(-46.5, 1.6, z), G(-46.5, 1.6, z - d * 0.3), G(-63, 7.6, z - d * 0.3)],
      UP,
      LIGHT,
    );
  }
  cube(-86.6, -75.4, -42.9, -37.4, BASE, 7.2, 'wall', LIGHT);
  if (tier) long(-86.66, 2.9, -86.66, 6.2, W, 'glass', DARK, -42.2, -38.1);
  // Roof: a flat slab whose nose folds down over the front and the ends.
  const N = 1.6,
    a = z0 - N,
    b = z1 + N,
    c = 2.6;
  const nose = [G(-50, 17.1, a), G(-50, 17.1, b), G(-76.6, 17.1, b), G(-76.6, 17.1, a)],
    crest = [
      G(-52.4, 19, a + c),
      G(-52.4, 19, b - c),
      G(-75.4, 18.6, b - c),
      G(-75.4, 18.6, a + c),
    ];
  for (const [i, w] of [
    [0, E],
    [1, [0, 0, 1]],
    [2, W],
    [3, [0, 0, -1]],
  ]) {
    const j = (i + 1) % 4;
    face(out, 'wall', [nose[i], nose[j], crest[j], crest[i]], [w[0], 0.4, w[2]], ROOF);
  }
  face(out, 'wall', crest, UP, ROOF);
  face(out, 'wall', nose, DOWN, SOFFIT);
  if (tier) {
    for (let i = 0; i < 9; i++) {
      const z = z0 + 1.2 + i * 11.1;
      face(
        out,
        'wall',
        [G(-75, 15.9, z), G(-70, 15.9, z), G(-53, 17.1, z), G(-75, 17.1, z)],
        [0, 0, -1],
        SOFFIT,
      );
      face(
        out,
        'wall',
        [
          G(-75, 15.9, z + 0.6),
          G(-70, 15.9, z + 0.6),
          G(-53, 17.1, z + 0.6),
          G(-75, 17.1, z + 0.6),
        ],
        [0, 0, 1],
        SOFFIT,
      );
      face(
        out,
        'wall',
        [G(-70, 15.9, z), G(-70, 15.9, z + 0.6), G(-53, 17.1, z + 0.6), G(-53, 17.1, z)],
        [0.1, -1, 0],
        SOFFIT,
      );
    }
    for (const z of [-23.5, 0, 23.5])
      cube(-66, -62.6, ZC + z - 3, ZC + z + 3, 18.7, 20, 'glass', GLASS);
  }
}

/** Open white terraces on both sides of the main stand, between the mapped front and rear lines: a low block beside the stand, then a taller one. */
const FLANKS = [
  {
    front: [
      [-45.4, -85.6],
      [-43.4, -97.5],
      [-41, -106.5],
    ],
    rear: [
      [-60.4, -85.6],
      [-62.6, -98.5],
      [-56.4, -115.6],
    ],
    stairs: [
      [0, 0.45],
      [1, 0.05],
      [1, 0.75],
    ],
  },
  {
    front: [
      [-47.6, 6],
      [-47.2, 14.6],
      [-44.8, 23.6],
      [-40.3, 32.1],
    ],
    rear: [
      [-61.6, 6],
      [-62.6, 19],
      [-61.9, 32],
      [-56.6, 41.4],
    ],
    stairs: [
      [0, 0.45],
      [1, 0.1],
      [2, 0.05],
      [2, 0.8],
    ],
  },
];
function flanks(out, tier) {
  const n = [3, 6, 9][tier],
    TOP = 10.3,
    LOW = 1 + ((TOP - 1) * 2) / 3;
  for (const { front, rear, stairs } of FLANKS) {
    const at2 = (k, u, f, y) => {
      const mix = (line) => [0, 1].map((i) => line[k][i] + (line[k + 1][i] - line[k][i]) * u),
        a = mix(front),
        b = mix(rear);
      return [a[0] + (b[0] - a[0]) * f, y, a[1] + (b[1] - a[1]) * f];
    };
    const north = front[1][1] < front[0][1];
    for (let k = 0; k + 1 < front.length; k++) {
      const top = k ? TOP : LOW,
        rows = k ? n : (n * 2) / 3;
      const band = (f0, y0, f1, y1, want, slot, color, u0 = 0, u1 = 1) =>
        face(
          out,
          slot,
          [at2(k, u0, f0, y0), at2(k, u1, f0, y0), at2(k, u1, f1, y1), at2(k, u0, f1, y1)],
          want,
          color,
        );
      band(0, -0.3, 0, 1, [1, 0, 0], 'wall', LIGHT);
      for (let i = 0; i < rows; i++) {
        const y = 1 + ((TOP - 1) * i) / n,
          q = 1 + ((TOP - 1) * (i + 1)) / n;
        band(
          i / n,
          y,
          i / n,
          q,
          [1, 0, 0],
          'seats',
          WHITE.map((v) => v * 0.74),
        );
        band(i / n, q, (i + 1) / n, q, [0, 1, 0], 'seats', WHITE);
        if (tier === 2)
          for (const [s, u] of stairs)
            if (s === k) {
              band(
                i / n - 0.004,
                y,
                i / n - 0.004,
                q + 0.06,
                [1, 0, 0],
                'seats',
                STAIR.map((v) => v * 0.8),
                u,
                u + 0.11,
              );
              band(
                i / n - 0.004,
                q + 0.06,
                (i + 1) / n - 0.004,
                q + 0.06,
                [0, 1, 0],
                'seats',
                STAIR,
                u,
                u + 0.11,
              );
            }
      }
      if (!k) band(rows / n, top, 1, top, [0, 1, 0], 'wall', CONCRETE);
      band(1, top, 1, top + 0.9, [1, 0, 0], 'wall', LIGHT);
      band(1, top + 0.9, 1.02, top + 0.9, [0, 1, 0], 'wall', LIGHT);
      band(1.02, BASE, 1.02, top + 0.9, [-1, 0, 0], 'wall', LIGHT);
    }
    // Cross walls: beside the stand, where the taller block starts, and at the free end.
    const cross = (k, u, d, from, limit) => {
      for (let i = from; i < n; i++) {
        const q = Math.min(limit, 1 + ((TOP - 1) * (i + 1)) / n) + 0.3;
        face(
          out,
          'wall',
          [
            at2(k, u, i / n, BASE),
            at2(k, u, (i + 1) / n, BASE),
            at2(k, u, (i + 1) / n, q),
            at2(k, u, i / n, q),
          ],
          [0, 0, north ? -d : d],
          LIGHT,
        );
      }
    };
    cross(0, 0, -1, 0, LOW);
    cross(1, 0, -1, (n * 2) / 3, TOP);
    cross(front.length - 2, 1, 1, 0, TOP);
  }
}

/** Sloping ground through the two gaps in the bowl, from the track up to the ground outside. */
export const GAPS = [
  {
    inner: [
      [-41, -106.5],
      [-28.4, -112.2],
    ],
    outer: [
      [-56.4, -115.6],
      [-50.4, -135.1],
    ],
    y: [4.8, 6.3],
  },
  {
    inner: [
      [-40.3, 32.1],
      [-33.6, 34.6],
    ],
    outer: [
      [-56.6, 41.4],
      [-58.5, 54.2],
    ],
    y: [3.2, 3.7],
  },
];
function gaps(out) {
  for (const {
    inner: [a, b],
    outer: [c, d],
    y,
  } of GAPS) {
    face(
      out,
      'field',
      [
        [a[0], -0.03, a[1]],
        [b[0], -0.03, b[1]],
        [d[0], y[1], d[1]],
        [c[0], y[0], c[1]],
      ],
      [0, 1, 0],
      VERGE,
    );
    face(
      out,
      'field',
      [
        [c[0], BASE, c[1]],
        [d[0], BASE, d[1]],
        [d[0], y[1], d[1]],
        [c[0], y[0], c[1]],
      ],
      [-1, 0, 0],
      VERGE,
    );
  }
}

/** Scoreboard on the south rim, four light masts, flags along the rim. */
function rim(out, tier) {
  const z = 88.6;
  for (const x of tier ? [2.4, 6.7, 15.3, 19.6] : [6.7, 15.3])
    block(out, 'wall', [x - 0.4, x + 0.4, z, z + 6], BASE, 10.6, CONCRETE, { top: false });
  block(out, 'wall', [1.5, 20.5, z - 0.5, z + 6.4], 10.2, 10.8, LIGHT, { under: true });
  for (const s of [-1, 1]) {
    block(
      out,
      'wall',
      [11 + s * 7.2 - 1.6, 11 + s * 7.2 + 1.6, z + 0.8, z + 5.6],
      10.8,
      14.4,
      CREAM,
      { top: false },
    );
    block(out, 'wall', [11 + s * 8 - 2.4, 11 + s * 8 + 2.4, z, z + 6.2], 14.4, 14.9, LIGHT, {
      under: true,
    });
  }
  block(out, 'glass', [5.6, 16.4, z - 0.6, z + 3], 10.8, 17.2, BOARD);
  const n = [4, 6, 10][tier];
  for (const [x, zc] of [
    [-57.6, 55.2],
    [-66.5, -107.5],
    [112, 24],
    [112, -96],
  ]) {
    const ring = (r, y) =>
      Array.from({ length: n }, (_, i) => [
        x + r * Math.cos((2 * Math.PI * i) / n),
        y,
        zc + r * Math.sin((2 * Math.PI * i) / n),
      ]);
    const a = ring(0.75, BASE),
      b = ring(0.38, 45);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      face(
        out,
        'seats',
        [a[i], a[j], b[j], b[i]],
        [a[i][0] + a[j][0] - 2 * x, 0, a[i][2] + a[j][2] - 2 * zc],
        STEEL,
      );
    }
    // Lamp frame turned toward the middle of the pitch.
    const dx = 10 - x,
      dz = MID - zc,
      l = Math.hypot(dx, dz),
      f = [dx / l, dz / l],
      g = [-f[1], f[0]];
    const P = (u, y, e) => [x + g[0] * u + f[0] * e, y, zc + g[1] * u + f[1] * e];
    const rowsOf = tier === 2 ? 3 : 1;
    for (const [e, d] of [
      [0.9, 1],
      [0.5, -1],
    ])
      face(
        out,
        'seats',
        [P(-2.6, 44.2, e), P(2.6, 44.2, e), P(2.6, 48, e), P(-2.6, 48, e)],
        [f[0] * d, 0, f[1] * d],
        DARK,
      );
    for (const [y, d] of [
      [48, 1],
      [44.2, -1],
    ])
      face(
        out,
        'seats',
        [P(-2.6, y, 0.5), P(2.6, y, 0.5), P(2.6, y, 0.9), P(-2.6, y, 0.9)],
        [0, d, 0],
        STEEL,
      );
    for (const u of [-1, 1])
      face(
        out,
        'seats',
        [P(u * 2.6, 44.2, 0.5), P(u * 2.6, 44.2, 0.9), P(u * 2.6, 48, 0.9), P(u * 2.6, 48, 0.5)],
        [g[0] * u, 0, g[1] * u],
        STEEL,
      );
    if (tier)
      for (let r = 0; r < rowsOf; r++)
        for (let k = 0; k < (tier === 2 ? 5 : 1); k++) {
          const w = tier === 2 ? 0.42 : 2.3,
            u = tier === 2 ? -2.04 + k * 1.02 : 0,
            h = 3.8 / rowsOf,
            y = 44.2 + h * r;
          face(
            out,
            'glass',
            [
              P(u - w, y + h * 0.15, 0.96),
              P(u + w, y + h * 0.15, 0.96),
              P(u + w, y + h * 0.85, 0.96),
              P(u - w, y + h * 0.85, 0.96),
            ],
            [f[0], 0, f[1]],
            WHITE,
          );
        }
  }
  if (tier < 2) return;
  const flags = [
    ...[130, 112, 74, 50, 36, 22].map((a) => ({ a, z: ZS })),
    ...[-10, -40].map((q) => ({ a: 0, z: q })),
    ...[-10, -24, -40, -58, -76, -92, -108].map((a) => ({ a, z: ZN })),
  ];
  for (const s of flags) {
    const high = s.a < 60.4,
      r = high ? 98.8 : 86.3,
      y = high ? 14.3 : 10.2,
      p = at(s, r, y);
    block(
      out,
      'seats',
      [p[0] - 0.05, p[0] + 0.05, p[2] - 0.05, p[2] + 0.05],
      y - 0.2,
      y + 4.6,
      STEEL,
    );
    [RED, YELLOW, GREEN].forEach((color, i) => {
      for (const d of [-1, 1])
        face(
          out,
          'seats',
          [
            [p[0] + 0.08, y + 4.1 - i * 0.4, p[2]],
            [p[0] + 1.8, y + 4 - i * 0.4, p[2] + 0.5],
            [p[0] + 1.8, y + 4.4 - i * 0.4, p[2] + 0.5],
            [p[0] + 0.08, y + 4.5 - i * 0.4, p[2]],
          ],
          [0, 0, d],
          color,
        );
    });
  }
}

function build(out, tier) {
  pitch(out, tier);
  terraces(out, tier);
  grandstand(out, tier);
  flanks(out, tier);
  gaps(out);
  rim(out, tier);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
