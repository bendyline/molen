/**
 * Oriole Park at Camden Yards with the B&O Warehouse across Eutaw Street. X runs geographic east,
 * Z south, and Y = 0 is the street and concourse level (11.1 m above sea level, NAVD 88); the
 * field lies 5.7 m lower. Plan and heights follow the public 2014 lidar survey, the public-domain
 * NAIP picture and the OpenStreetMap outlines of the ballpark and the Warehouse.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.88, metallic: 0 },
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.6, metallic: 0.15 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.2 },
  seats: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'green seats and wall pads',
    roughness: 0.75,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'windows, boards and lamps',
    roughness: 0.4,
    metallic: 0.1,
  },
  field: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'grass, clay and field lines',
    roughness: 0.95,
    metallic: 0,
  },
};

const BRICK = rgb('a4614a');
const BRICK_B = rgb('985844');
const PALE = rgb('cfc3ad');
const DECK = rgb('c3beb2');
const FLOOR = rgb('75746d');
const STEEL = rgb('2b443e');
const ROOF = rgb('41635a');
const ROOF_HIP = rgb('37574f');
const SOFFIT = rgb('4c5a55');
const SEAT = rgb('2f5146');
const SEAT_B = rgb('375c50');
const AISLE = rgb('a7aaa1');
const PAD = rgb('1f3f35');
const VOID = rgb('2a2b2a');
const PANE = rgb('3b4a4c');
const LAMP = rgb('dfe4e4');
const SLATE = rgb('43464b');
const WARE = rgb('ab6b50');
const WARE_B = rgb('9c5f47');
const WARE_C = rgb('a0634a');
const CLAY = rgb('ab7452');
const GRASS = rgb('4f7d38');
const GRASS_B = rgb('5b8b41');
const CHALK = rgb('ece8dc');
const BOARD = rgb('1b2022');
const RED = rgb('b32a2c');
const ORANGE = rgb('d9692c');

/** Foundations reach below the lowest ground around the ballpark. */
const BASE = -3;
const FIELD = -5.7;

/** Inner edge of the grandstand roof, from the left-field end round home plate to right field. */
const ROOF_EDGE = [
  [-48, -114.5],
  [-80.7, -112.3],
  [-102.7, -110.9],
  [-120.2, -97.9],
  [-137.3, -84.6],
  [-143.3, -78],
  [-143.2, -69],
  [-140.8, -41.3],
  [-138.7, 1.7],
  [-136.2, 29],
  [-134.4, 39.1],
  [-132.8, 50.6],
  [-127.6, 60.1],
  [-121.4, 69.5],
  [-113.2, 77.2],
  [-103.7, 83.2],
  [-93.1, 86.8],
  [-82, 88.7],
  [-70.9, 88.4],
  [-60, 85.5],
  [-40, 78.9],
  [-21.8, 70.9],
  [-3.9, 62.3],
  [15.8, 53.3],
  [33.5, 43.7],
];
/** The field wall in front of the same stations. */
const FIELD_EDGE = [
  [-49.5, -85.5],
  [-80, -85.8],
  [-94, -85.5],
  [-98, -81],
  [-100.5, -76],
  [-102, -70],
  [-104, -62],
  [-101.8, -40],
  [-98.8, 1],
  [-96.8, 20],
  [-96, 25.5],
  [-95, 31],
  [-93.5, 35.5],
  [-91.5, 40],
  [-89.5, 43],
  [-87, 46],
  [-83.5, 47.8],
  [-79, 48.3],
  [-72, 47],
  [-66, 44],
  [-50, 38],
  [-33, 31.5],
  [-17, 24],
  [0, 16.5],
  [14, 11],
];
const LAST = ROOF_EDGE.length - 1;
const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Outward direction at each station, stretched so that offsets stay parallel to the roof edge. */
const OUT = ROOF_EDGE.map((p, i) => {
  if (i === 0) return [0, -1];
  if (i === LAST) return [0, 1.136];
  const normal = (a, b) => [-(b[1] - a[1]) / span(a, b), (b[0] - a[0]) / span(a, b)];
  const m = normal(ROOF_EDGE[i - 1], p);
  const n = normal(p, ROOF_EDGE[i + 1]);
  const s = [m[0] + n[0], m[1] + n[1]];
  const k = 2 / (s[0] * s[0] + s[1] * s[1]);
  return [s[0] * k, s[1] * k];
});
const at = (i, d) => [ROOF_EDGE[i][0] + OUT[i][0] * d, ROOF_EDGE[i][1] + OUT[i][1] * d];
const V = (p, y) => [p[0], y, p[1]];

/** Stations drawn at each level of detail. */
const ALL = ROOF_EDGE.map((_, i) => i);
const SOME = [0, 1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24];
const FEW = [0, 2, 5, 9, 12, 15, 18, 21, 24];

/** Quad turned so that it faces `want`. */
function sheet(out, slot, a, b, c, d, color, want) {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const s = n[0] * want[0] + n[1] * want[1] + n[2] * want[2];
  // Two triangles: neighbouring stations are seldom in one plane.
  if (s >= 0) {
    tri(out, slot, a, b, c, color);
    tri(out, slot, a, c, d, color);
  } else {
    tri(out, slot, a, c, b, color);
    tri(out, slot, a, d, c, color);
  }
}

const UP = [0, 1, 0];
const DOWN = [0, -1, 0];

/** A band between two offsets that runs round all stations: a floor, roof, wall or soffit. */
function band(out, slot, use, d0, y0, d1, y1, color, side) {
  for (let k = 0; k + 1 < use.length; k++) {
    const [i, j] = [use[k], use[k + 1]];
    const o = OUT[i];
    const want = side === 'in' ? [-o[0], 0, -o[1]] : side === 'out' ? [o[0], 0, o[1]] : side;
    sheet(
      out,
      slot,
      V(at(i, d0), y0),
      V(at(j, d0), y0),
      V(at(j, d1), y1),
      V(at(i, d1), y1),
      color,
      want,
    );
  }
}

/** Seats between a front and a back edge as `steps` broad rows, with light aisles across them. */
function rake(out, front, back, y0, y1, steps, aisle = 0) {
  const Y0 = Array.isArray(y0) ? y0 : front.map(() => y0);
  const Y1 = Array.isArray(y1) ? y1 : front.map(() => y1);
  const point = (i, t) => mix(front[i], back[i], t);
  const level = (i, t) => Y0[i] + (Y1[i] - Y0[i]) * t;
  for (let i = 0; i + 1 < front.length; i++) {
    const toward = [front[i][0] - back[i][0], 0, front[i][1] - back[i][1]];
    for (let k = 0; k < steps; k++) {
      const a = k / steps;
      const b = (k + 1) / steps;
      const color = k % 2 ? SEAT : SEAT_B;
      const [ya, yb] = [level(i, a), level(i + 1, a)];
      sheet(
        out,
        'seats',
        V(point(i, a), ya),
        V(point(i + 1, a), yb),
        V(point(i + 1, b), yb),
        V(point(i, b), ya),
        color,
        UP,
      );
      sheet(
        out,
        'seats',
        V(point(i, b), ya),
        V(point(i + 1, b), yb),
        V(point(i + 1, b), level(i + 1, b)),
        V(point(i, b), level(i, b)),
        color,
        toward,
      );
    }
    if (!aisle) continue;
    const width = span(back[i], back[i + 1]);
    const n = Math.max(1, Math.round(width / aisle));
    for (let m = 0; m < n; m++) {
      const s = (m + 0.5) / n;
      const half = 0.55 / width;
      const near = (q, t) => {
        const p = mix(point(i, t), point(i + 1, t), q);
        return V(p, level(i, t) + (level(i + 1, t) - level(i, t)) * q + 0.05);
      };
      const wide = width / Math.max(1, span(front[i], front[i + 1]));
      const f = Math.min(half * wide, 0.2);
      sheet(
        out,
        'seats',
        near(s - f, 0),
        near(s + f, 0),
        near(s + half, 1),
        near(s - half, 1),
        AISLE,
        UP,
      );
    }
  }
}

/** Grandstand: lower seats, club deck, upper deck, the green roof and its posts. */
function grandstand(out, use, rows, aisle) {
  const pick = (d) => use.map((i) => at(i, d));
  const front = use.map((i) => FIELD_EDGE[i]);
  const lowerBack = pick(-13);
  lowerBack[lowerBack.length - 1] = [13, 39.5];
  for (let k = 0; k + 1 < use.length; k++) {
    const [a, b] = [front[k], front[k + 1]];
    const n = OUT[use[k]];
    sheet(out, 'seats', V(a, FIELD - 0.3), V(b, FIELD - 0.3), V(b, -4.6), V(a, -4.6), PAD, [
      -n[0],
      0,
      -n[1],
    ]);
  }
  rake(out, front, lowerBack, -4.8, 0.7, rows[0], aisle);
  // Club level.
  band(out, 'seats', use, -16, 5.4, -16, 7.4, PAD, 'in');
  band(out, 'stone', use, -16, 5.4, -9, 5.4, SOFFIT, DOWN);
  rake(out, pick(-15.8), pick(-11.5), 6.8, 8.6, rows[1], aisle);
  band(out, 'stone', use, -11.5, 8.6, -8, 8.6, FLOOR, UP);
  band(out, 'glass', use, -8, 8.6, -8, 12.6, PANE, 'in');
  band(out, 'glass', use, -9, 0.1, -9, 5.4, VOID, 'in');
  // Upper deck.
  band(out, 'seats', use, -11.7, 12.4, -11.7, 14.7, PAD, 'in');
  band(out, 'stone', use, -11.7, 12.6, -8, 12.6, SOFFIT, DOWN);
  rake(out, pick(-11.5), pick(1.5), 13.9, 21.4, rows[2], aisle);
  band(out, 'steel', use, 1.5, 21.4, 1.5, 22.6, STEEL, 'in');
  band(out, 'steel', use, 7, 16.7, 7, 22.6, STEEL, 'out');
  band(out, 'stone', use, 1.5, 22.6, 7, 22.6, SOFFIT, UP);
  // Roof.
  band(out, 'roof', use, 0, 31.4, 11, 30, ROOF, UP);
  band(out, 'steel', use, 0, 30.6, 11, 29.4, SOFFIT, DOWN);
  band(out, 'steel', use, 0, 30.6, 0, 31.4, STEEL, 'in');
  band(out, 'steel', use, 11, 29.4, 11, 30, STEEL, 'out');
  // The cut ends at both outfield corners.
  for (const [i, x] of [
    [use[0], 1],
    [use[use.length - 1], 1],
  ]) {
    const end = (points, slot, color) => {
      const q = points.map(([d, y]) => V(at(i, d), y));
      const n =
        (q[1][1] - q[0][1]) * (q[2][2] - q[0][2]) - (q[1][2] - q[0][2]) * (q[2][1] - q[0][1]);
      fan(out, slot, n * x > 0 ? q : q.reverse(), color);
    };
    end(
      [
        [-9, BASE],
        [7, BASE],
        [7, 5.4],
        [-9, 5.4],
      ],
      'steel',
      STEEL,
    );
    end(
      [
        [-16, 5.4],
        [7, 5.4],
        [7, 8.6],
        [-11.5, 8.6],
        [-16, 7],
      ],
      'steel',
      STEEL,
    );
    end(
      [
        [-8, 8.6],
        [7, 8.6],
        [7, 12.6],
        [-8, 12.6],
      ],
      'steel',
      STEEL,
    );
    end(
      [
        [-11.7, 12.6],
        [7, 12.6],
        [7, 22.6],
        [1.5, 22.6],
        [-11.7, 14.7],
      ],
      'steel',
      STEEL,
    );
    end(
      [
        [0, 30.6],
        [11, 29.4],
        [11, 30],
        [0, 31.4],
      ],
      'steel',
      STEEL,
    );
    // The north pavilion covers the brick end at left field.
    if (i === LAST)
      end(
        [
          [7, BASE],
          [16.5, BASE],
          [16.5, 16.7],
          [7, 16.7],
        ],
        'brick',
        BRICK_B,
      );
  }
}

/** The same grandstand as plain slopes, for the view from afar. */
function farStand(out, use) {
  const front = use.map((i) => FIELD_EDGE[i]);
  const back = use.map((i) => at(i, -13));
  back[back.length - 1] = [13, 39.5];
  for (let k = 0; k + 1 < use.length; k++) {
    const [a, b, c, d] = [front[k], front[k + 1], back[k + 1], back[k]];
    const n = OUT[use[k]];
    sheet(out, 'seats', V(a, FIELD - 0.3), V(b, FIELD - 0.3), V(b, -4.6), V(a, -4.6), PAD, [
      -n[0],
      0,
      -n[1],
    ]);
    sheet(out, 'seats', V(a, -4.6), V(b, -4.6), V(c, 0.4), V(d, 0.4), SEAT_B, UP);
  }
  band(out, 'glass', use, -13, 0.4, -16, 6.8, VOID, 'in');
  band(out, 'seats', use, -16, 6.8, -11.5, 8.6, SEAT_B, UP);
  band(out, 'glass', use, -11.5, 8.6, -11.7, 13.9, PANE, 'in');
  band(out, 'seats', use, -11.7, 13.9, 1.5, 21.4, SEAT_B, UP);
  band(out, 'steel', use, 7, 16.7, 11, 30, STEEL, 'out');
  band(out, 'steel', use, 1.5, 21.4, 0, 31.4, SOFFIT, 'in');
  band(out, 'roof', use, 0, 31.4, 11, 30, ROOF, UP);
}

/** Steel posts and raking struts between the outer deck and the roof edge. */
function posts(out, every) {
  for (let i = 0; i < LAST; i++) {
    const n = Math.max(1, Math.round(span(at(i, 10), at(i + 1, 10)) / every));
    for (let k = 0; k < n; k++) {
      const p = (d, y) => V(mix(at(i, d), at(i + 1, d), k / n), y);
      beam(out, 'steel', p(10.2, 16.7), p(10.2, 29.6), 0.5, 0.5, STEEL);
      beam(out, 'steel', p(7, 22.2), p(1.2, 30.8), 0.4, 0.4, STEEL);
    }
  }
}

const ARCH = [
  [-1, 0],
  [-0.92, 0.39],
  [-0.7, 0.71],
  [-0.38, 0.92],
  [0, 1],
  [0.38, 0.92],
  [0.7, 0.71],
  [0.92, 0.39],
  [1, 0],
];

/**
 * Brick wall with tall round-headed openings that show a dark concourse behind them. `skip` tells
 * the openings that a tower hides.
 */
function arcade(
  out,
  a,
  b,
  top,
  { bay = 12.9, half = 3.1, sill = 4.8, spring = 10.6, depth = 3.4, skip } = {},
) {
  const F = wallFace(a, b);
  const L = F.length;
  const n = Math.max(1, Math.round(L / bay));
  const w = L / n;
  const rise = half * 0.95;
  const Q = (slot, u0, u1, y0, y1, d, color) =>
    quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
  for (let k = 0; k < n; k++) {
    const u0 = k * w;
    const c = u0 + w / 2;
    const mid = F.P(c, 0, 0);
    if (w < 7.4 || skip?.(mid[0], mid[2])) {
      Q('stone', u0, u0 + w, BASE, sill, 0, PALE);
      Q('brick', u0, u0 + w, sill, top, 0, BRICK);
      continue;
    }
    for (const [p, q] of [
      [u0, c - half],
      [c + half, u0 + w],
    ]) {
      Q('stone', p, q, BASE, sill, 0, PALE);
      Q('brick', p, q, sill, spring, 0, BRICK);
    }
    Q('stone', c - half, c + half, BASE, 0.1, 0, PALE);
    // Brick over the arch.
    const y1 = spring + rise + 0.9;
    const head = ARCH.map(([u, y]) => [c + u * half, spring + y * rise]);
    for (let i = 0; i < 8; i++) {
      const p = head[i];
      const q = head[i + 1];
      const corner = i < 4 ? [u0, y1] : [u0 + w, y1];
      tri(out, 'brick', F.P(p[0], p[1]), F.P(q[0], q[1]), F.P(corner[0], corner[1]), BRICK);
      // Soffit of the arch.
      quad4(
        out,
        'stone',
        F.P(p[0], p[1], 0),
        F.P(p[0], p[1], -0.9),
        F.P(q[0], q[1], -0.9),
        F.P(q[0], q[1], 0),
        PALE,
      );
    }
    tri(out, 'brick', F.P(u0, spring), F.P(c - half, spring), F.P(u0, y1), BRICK);
    tri(out, 'brick', F.P(c + half, spring), F.P(u0 + w, spring), F.P(u0 + w, y1), BRICK);
    tri(out, 'brick', F.P(u0, y1), F.P(c, spring + rise), F.P(u0 + w, y1), BRICK);
    Q('brick', u0, u0 + w, y1, top, 0, BRICK);
    // Jambs, the green fanlight, the mid rail and the dark concourse.
    quad4(
      out,
      'brick',
      F.P(c - half, 0.1, 0),
      F.P(c - half, 0.1, -0.9),
      F.P(c - half, spring, -0.9),
      F.P(c - half, spring, 0),
      BRICK_B,
    );
    quad4(
      out,
      'brick',
      F.P(c + half, 0.1, -0.9),
      F.P(c + half, 0.1, 0),
      F.P(c + half, spring, 0),
      F.P(c + half, spring, -0.9),
      BRICK_B,
    );
    fan(
      out,
      'glass',
      [...head].reverse().map(([u, y]) => F.P(u, y, -0.6)),
      PANE,
    );
    fbox(out, 'stone', F, c - half, c + half, spring - 0.6, spring + 0.1, -0.8, -0.3, PALE, {
      bottom: true,
    });
    fbox(out, 'stone', F, c - half, c + half, 4.9, 5.5, -depth - 0.1, -depth + 1.4, DECK, {
      bottom: true,
    });
    Q('glass', u0, u0 + w, 0.05, spring + 0.2, -depth, VOID);
  }
  Q('stone', 0, L, top - 2.1, top - 1.7, 0.08, PALE);
}

/** Parapet with a pale coping round the outer deck. */
function outerWall(out, use, detail, far = false) {
  for (let k = 0; k + 1 < use.length; k++) {
    const [i, j] = [use[k], use[k + 1]];
    const [a, b] = [at(i, 16.5), at(j, 16.5)];
    if (detail) arcade(out, a, b, 17.4, { skip: hidden });
    else {
      const F = wallFace(a, b);
      const Q = (slot, u0, u1, y0, y1, d, color) =>
        quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
      Q('stone', 0, F.length, BASE, 4.8, 0, PALE);
      Q('brick', 0, F.length, 4.8, 17.4, 0, BRICK);
      const n = far ? 0 : Math.round(F.length / 12.9);
      for (let m = 0; m < n; m++) {
        const c = ((m + 0.5) * F.length) / n;
        Q('glass', c - 3.1, c + 3.1, 0.1, 12.6, 0.08, VOID);
      }
    }
  }
  if (far) {
    band(out, 'stone', use, 7, 17.4, 16.5, 17.4, DECK, UP);
    return;
  }
  band(out, 'stone', use, 16.5, 17.4, 15.9, 17.4, PALE, UP);
  band(out, 'stone', use, 15.9, 16.7, 15.9, 17.4, PALE, 'in');
  band(out, 'stone', use, 7, 16.7, 15.9, 16.7, DECK, UP);
}

/** Brick stair towers: [x, z, width along X, depth along Z, eave height, axis of a gable roof]. */
const TOWERS = [
  [-161, -35.5, 9, 15, 19.6, 'x'],
  [-155, 41.5, 10, 14, 19.6, 'x'],
  [-82, 108.5, 14, 11, 19.6, 'z'],
  [30.5, 71, 10, 10, 19.4],
  [6, 78, 8.5, 8, 21.5],
  [-95, -134, 9, 10, 21.5],
  [-42.5, -136, 9.5, 11, 19.4],
];
/** Middle and half width of the entrance behind home plate, turned 45 degrees. */
const GATE = [-134, 91.5];

function hidden(x, z) {
  if (TOWERS.some(([a, b, w, d]) => Math.abs(x - a) < w / 2 + 3 && Math.abs(z - b) < d / 2 + 5))
    return true;
  if (Math.abs((x - GATE[0]) * 0.717 + (z - GATE[1]) * 0.697) < 22 && x < -112 && z > 66)
    return true;
  if (x > -102 && x < -46 && z < -118) return true;
  return x < -114 && z < -92;
}

function stairTower(out, [x, z, w, d, eave, gable], detail, far) {
  const F = facade([x, z], [1, 0]);
  const ring = [
    [-w / 2, d / 2],
    [w / 2, d / 2],
    [w / 2, -d / 2],
    [-w / 2, -d / 2],
  ].map(([u, v]) => {
    const p = F.P(u, 0, v);
    return [p[0], p[2]];
  });
  if (far) extrude(out, 'brick', ring, BASE, eave, BRICK, { top: false });
  else {
    extrude(out, 'stone', ring, BASE, 4.8, PALE, { top: false });
    extrude(out, 'brick', ring, 4.8, eave - 2.2, BRICK, { top: false });
    // An open belvedere below the roof: dark band between corner piers.
    extrude(out, 'glass', ring, eave - 2.2, eave, VOID, { top: false });
  }
  const sides = [
    [0, w, d / 2],
    [1, d, w / 2],
    [2, w, d / 2],
    [3, d, w / 2],
  ];
  for (const [k, width] of sides) {
    const a = ring[k];
    const b = ring[(k + 1) % 4];
    const G = wallFace(a, b);
    if (!detail) continue;
    for (const u of [0, width / 2 - 0.4, width - 0.8])
      fbox(out, 'brick', G, u, u + 0.8, eave - 2.2, eave, -0.4, 0.06, BRICK);
    fbox(out, 'stone', G, -0.05, width + 0.05, eave - 2.5, eave - 2.1, -0.2, 0.16, PALE);
    // One tall open bay with the edges of its two landings.
    const half = width * 0.21;
    const [l, m] = [width / 2 - half, width / 2 + half];
    quad4(
      out,
      'glass',
      G.P(l, 0.1, 0.07),
      G.P(m, 0.1, 0.07),
      G.P(m, eave - 3, 0.07),
      G.P(l, eave - 3, 0.07),
      VOID,
    );
    for (const y of [5, 10.6])
      quad4(
        out,
        'stone',
        G.P(l, y, 0.12),
        G.P(m, y, 0.12),
        G.P(m, y + 1.2, 0.12),
        G.P(l, y + 1.2, 0.12),
        DECK,
      );
  }
  const e = 0.9;
  const P = (u, y, v) => F.P(u, y, v);
  const [hw, hd] = [w / 2 + e, d / 2 + e];
  if (gable) {
    const line =
      gable === 'x'
        ? [
            [x - w / 2, z],
            [x + w / 2, z],
          ]
        : [
            [x, z - d / 2],
            [x, z + d / 2],
          ];
    const across = gable === 'x' ? d : w;
    gableRoof(out, 'roof', line[0], line[1], across, eave, eave + across * 0.38, ROOF_HIP, {
      overhang: e,
      endSlot: 'steel',
      endColor: STEEL,
    });
    return;
  }
  const rise = Math.min(hw, hd) * 0.75;
  const ridge = Math.max(0, hw - hd);
  const ridgeZ = Math.max(0, hd - hw);
  const y0 = eave;
  const y1 = eave + rise;
  const c = [P(-hw, y0, hd), P(hw, y0, hd), P(hw, y0, -hd), P(-hw, y0, -hd)];
  const top = [
    P(-ridge, y1, ridgeZ),
    P(ridge, y1, ridgeZ),
    P(ridge, y1, -ridgeZ),
    P(-ridge, y1, -ridgeZ),
  ];
  if (ridge > 0.05) {
    quad4(out, 'roof', c[0], c[1], top[1], top[0], ROOF_HIP);
    tri(out, 'roof', c[1], c[2], top[1], ROOF_HIP);
    quad4(out, 'roof', c[2], c[3], top[0], top[1], ROOF_HIP);
    tri(out, 'roof', c[3], c[0], top[0], ROOF_HIP);
  } else if (ridgeZ > 0.05) {
    tri(out, 'roof', c[0], c[1], top[0], ROOF_HIP);
    quad4(out, 'roof', c[1], c[2], top[2], top[1], ROOF_HIP);
    tri(out, 'roof', c[2], c[3], top[2], ROOF_HIP);
    quad4(out, 'roof', c[3], c[0], top[0], top[3], ROOF_HIP);
  } else for (let k = 0; k < 4; k++) tri(out, 'roof', c[k], c[(k + 1) % 4], P(0, y1, 0), ROOF_HIP);
  if (!far) quad4(out, 'steel', c[3], c[2], c[1], c[0], SOFFIT);
}

/** The entrance behind home plate: brick wings, a taller middle with a glass arch and a canopy. */
function gate(out, detail) {
  const along = [0.717, 0.697];
  const F = facade(GATE, along);
  const P = (u, v) => {
    const p = F.P(u, 0, v);
    return [p[0], p[2]];
  };
  const wing = [P(-23.5, 0), P(23.5, 0), P(23.5, -13), P(-23.5, -13)];
  if (detail) {
    arcade(out, P(-23.5, 0), P(-7, 0), 17.4, {});
    arcade(out, P(7, 0), P(23.5, 0), 17.4, {});
    arcade(out, P(23.5, 0), P(23.5, -13), 17.4, { bay: 13 });
    arcade(out, P(-23.5, -13), P(-23.5, 0), 17.4, { bay: 13 });
  } else extrude(out, 'brick', wing, BASE, 17.4, BRICK, { top: false });
  fan(
    out,
    'stone',
    wing.map((p) => V(p, 16.95)),
    DECK,
  );
  const tower = [...P(0, -1.5), 14, 13, 21.4];
  const [w, d] = [14, 13];
  const ring = [P(-7, 5), P(7, 5), P(7, -8), P(-7, -8)];
  extrude(out, 'stone', ring, BASE, 5, PALE, { top: false });
  extrude(out, 'brick', ring, 5, 19.2, BRICK, { top: false });
  extrude(out, 'glass', ring, 19.2, 21.4, VOID, { top: false });
  if (detail)
    for (let k = 0; k < 4; k++) {
      const G = wallFace(ring[k], ring[(k + 1) % 4]);
      for (const u of [0, 3.2, 6.5, 9.7, 13])
        if (u + 0.8 <= G.length + 0.01)
          fbox(out, 'brick', G, u, Math.min(G.length, u + 0.9), 19.2, 21.4, -0.4, 0.06, BRICK);
      fbox(out, 'stone', G, -0.05, G.length + 0.05, 18.8, 19.3, -0.2, 0.18, PALE);
    }
  // Tall glazed arch and the steep green canopy in front of it.
  const T = facade(P(0, 5), along);
  const half = 2.7;
  fan(
    out,
    'glass',
    [
      T.P(-half, 0.1, 0.08),
      T.P(half, 0.1, 0.08),
      ...[...ARCH].reverse().map(([u, y]) => T.P(u * half, 13 + y * half, 0.08)),
    ],
    PANE,
  );
  if (detail) {
    for (const u of [-half, -0.9, 0.9, half])
      fbox(out, 'steel', T, u - 0.12, u + 0.12, 0.1, 13.2, 0.1, 0.28, STEEL);
    for (const y of [5.4, 9.2, 12.9])
      fbox(out, 'steel', T, -half, half, y, y + 0.25, 0.1, 0.3, STEEL);
    fbox(out, 'glass', T, -4.6, 4.6, 17.2, 18.4, 0.02, 0.16, CHALK);
  }
  const canopy = (u, y, v) => T.P(u, y, v);
  quad4(
    out,
    'roof',
    canopy(-2.9, 3.4, 9),
    canopy(2.9, 3.4, 9),
    canopy(2.9, 8.6, 0.3),
    canopy(-2.9, 8.6, 0.3),
    ROOF_HIP,
  );
  quad4(
    out,
    'steel',
    canopy(2.9, 3.4, 9),
    canopy(-2.9, 3.4, 9),
    canopy(-2.9, 8.3, 0.3),
    canopy(2.9, 8.3, 0.3),
    SOFFIT,
  );
  for (const u of [-2.7, 2.7])
    beam(out, 'steel', canopy(u, BASE, 8.6), canopy(u, 3.6, 8.6), 0.3, 0.3, STEEL);
  // Hip roof of the middle.
  hipRoof(out, F, w, d, tower[4], -1.5);
}

function hipRoof(out, F, w, d, eave, shift) {
  const e = 0.9;
  const [hw, hd] = [w / 2 + e, d / 2 + e];
  const y1 = eave + hd * 0.7;
  const r = hw - hd;
  const P = (u, y, v) => F.P(u, y, v + shift);
  const c = [P(-hw, eave, hd), P(hw, eave, hd), P(hw, eave, -hd), P(-hw, eave, -hd)];
  const [a, b] = [P(-r, y1, 0), P(r, y1, 0)];
  quad4(out, 'roof', c[0], c[1], b, a, ROOF_HIP);
  tri(out, 'roof', c[1], c[2], b, ROOF_HIP);
  quad4(out, 'roof', c[2], c[3], a, b, ROOF_HIP);
  tri(out, 'roof', c[3], c[0], a, ROOF_HIP);
  quad4(out, 'steel', c[3], c[2], c[1], c[0], SOFFIT);
}

/** Brick service buildings against the grandstand; `inner` is a lower roof behind a parapet. */
function pavilions(out, detail) {
  const north = [
    [-98, -140.5],
    [-47.9, -140.5],
    [-47.9, -121],
    [-98, -121],
  ];
  const west = [
    [-162, -104.5],
    [-150, -96],
    [-114, -121],
    [-123.5, -133.5],
  ];
  const south = [
    [-40, 95],
    [-39, 112],
    [12, 109.5],
    [11, 94.5],
  ];
  const block = (ring, top, roofY, open) => {
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      if (detail === 0 && open.includes(i))
        arcade(out, a, b, top, { skip: hiddenByTower, spring: top - 6.6 });
      else {
        const F = wallFace(a, b);
        const Q = (slot, y0, y1, color) =>
          quad4(out, slot, F.P(0, y0), F.P(F.length, y0), F.P(F.length, y1), F.P(0, y1), color);
        Q('stone', BASE, 4.8, PALE);
        Q('brick', 4.8, top, BRICK);
        if (detail === 1 && open.includes(i)) {
          const n = Math.round(F.length / 12.9);
          for (let m = 0; m < n; m++) {
            const c = ((m + 0.5) * F.length) / n;
            quad4(
              out,
              'glass',
              F.P(c - 3.1, 0.1, 0.08),
              F.P(c + 3.1, 0.1, 0.08),
              F.P(c + 3.1, 11.4, 0.08),
              F.P(c - 3.1, 11.4, 0.08),
              VOID,
            );
          }
        }
      }
    }
    fan(
      out,
      'stone',
      ring.map((p) => V(p, roofY)),
      DECK,
    );
  };
  // Rings run counterclockwise seen from above, so the walls face out.
  block([...north].reverse(), 17.2, 16.9, [1, 2, 3]);
  block(west, 16.5, 12.6, [0, 2, 3]);
  block(south, 15, 11.6, [0, 1, 2]);
  extrude(
    out,
    'brick',
    [
      [2.5, 82],
      [10, 82],
      [10, 96],
      [2.5, 96],
    ],
    BASE,
    5.6,
    BRICK_B,
    { topSlot: 'stone', topColor: DECK },
  );
}

function hiddenByTower(x, z) {
  return TOWERS.some(([a, b, w, d]) => Math.abs(x - a) < w / 2 + 2 && Math.abs(z - b) < d / 2 + 2);
}

/** Steel racks of floodlights: ends [x, z], the side the lamps face, foot and top heights. */
const LIGHTS = [
  {
    a: mix(at(7, 11.8), at(8, 11.8), 0.2),
    b: mix(at(9, 11.8), at(10, 11.8), 0.4),
    foot: 16.7,
    face: -1,
  },
  { a: mix(at(0, 11.8), at(1, 11.8), 0.03), b: at(2, 11.8), foot: 16.7, face: -1 },
  { a: at(19, 12.6), b: mix(at(22, 12.6), at(23, 12.6), 0.5), foot: 16.7, face: -1 },
  { a: [47.8, -47], b: [50, -3], foot: 27, face: 1, top: 37 },
];

function lights(out, detail) {
  for (const { a, b, foot, top = 45, face } of LIGHTS) {
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
    const L = span(a, b);
    const s = face;
    fbox(out, 'steel', F, 0, L, top - 3, top, -0.35, 0.35, STEEL, { bottom: true });
    const n = detail ? Math.round(L / 3.4) : 1;
    for (let k = 0; k < n; k++) {
      const [p, q] = [(k * L) / n + 0.4, ((k + 1) * L) / n - 0.4];
      const [l, r] = s > 0 ? [p, q] : [q, p];
      const at4 = (u, y) => F.P(u, y, s * 0.42);
      quad4(
        out,
        'glass',
        at4(l, top - 2.6),
        at4(r, top - 2.6),
        at4(r, top - 0.4),
        at4(l, top - 0.4),
        LAMP,
      );
    }
    const m = Math.max(1, Math.round(L / 13));
    if (detail)
      for (let k = 0; k <= m; k++) {
        const u = 0.4 + ((L - 0.8) * k) / m;
        beam(out, 'steel', F.P(u, foot, 0), F.P(u, top - 3, 0), 0.7, 0.7, STEEL);
        beam(
          out,
          'steel',
          F.P(u, foot < 20 ? 30.4 : 28, -4.5),
          F.P(u, top - 5, 0),
          0.35,
          0.35,
          STEEL,
        );
      }
    else
      for (const u of [1, L - 1])
        beam(out, 'steel', F.P(u, foot, 0), F.P(u, top - 3, 0), 1, 1, STEEL);
  }
}

const HOME = [-78, 32];
const FIRST = [0.974, -0.225];
const THIRD = [-0.225, -0.974];
const diamond = (u, v) => [
  HOME[0] + FIRST[0] * u + THIRD[0] * v,
  HOME[1] + FIRST[1] * u + THIRD[1] * v,
];

/** Outfield fence from the right-field corner to the left-field stands. */
const FENCE = [
  [13.8, -22],
  [12.5, -43],
  [-9, -66],
  [-22, -80],
];
const FIELD_RING = [...FIELD_EDGE, ...FENCE];

/** Points of a ring moved inward by `d`. */
function inset(ring, d) {
  const sign = ring.reduce((s, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const k = sign > 0 ? -1 : 1;
  return ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length];
    const b = ring[(i + 1) % ring.length];
    const n1 = [((p[1] - a[1]) / span(a, p)) * k, (-(p[0] - a[0]) / span(a, p)) * k];
    const n2 = [((b[1] - p[1]) / span(p, b)) * k, (-(b[0] - p[0]) / span(p, b)) * k];
    const s = [n1[0] + n2[0], n1[1] + n2[1]];
    const f = (2 * d) / Math.max(0.7, s[0] * s[0] + s[1] * s[1]);
    return [p[0] + s[0] * f, p[1] + s[1] * f];
  });
}

const flat = (out, slot, ring, y, color) =>
  out.addCap(
    slot,
    'palette:#ffffff',
    ring,
    [],
    () => y,
    UP,
    (p) => p,
    color,
  );

/** The part of a ring between two parallels of the first-base line, for the mown stripes. */
function strip(ring, lo, hi) {
  const value = (p) => (p[0] - HOME[0]) * THIRD[0] + (p[1] - HOME[1]) * THIRD[1];
  const cut = (points, limit, keep) => {
    const r = [];
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length];
      const [a, b] = [keep * (value(p) - limit), keep * (value(q) - limit)];
      if (a >= 0) r.push(p);
      if (a >= 0 !== b >= 0) r.push(mix(p, q, a / (a - b)));
    });
    return r;
  };
  const r = cut(cut(ring, lo, 1), hi, -1);
  return r.filter((p, i) => span(p, r[(i + 1) % r.length]) > 0.02);
}

function circle(center, r, n) {
  return Array.from({ length: n }, (_, i) => [
    center[0] + r * Math.cos((2 * Math.PI * i) / n),
    center[1] + r * Math.sin((2 * Math.PI * i) / n),
  ]);
}

function playingField(out, level) {
  const ring = level === 2 ? FIELD_RING.filter((_, i) => i % 3 === 0 || i >= LAST) : FIELD_RING;
  flat(out, 'field', ring, FIELD, CLAY);
  const lawn = inset(ring, 4.4);
  if (level === 0) {
    flat(out, 'field', lawn, FIELD + 0.05, GRASS);
    const wide = 15.6;
    for (let k = -2; k < 9; k += 2) {
      const s = strip(lawn, k * wide, (k + 1) * wide);
      if (s.length > 2) flat(out, 'field', s, FIELD + 0.09, GRASS_B);
    }
  } else flat(out, 'field', lawn, FIELD + 0.09, GRASS);
  // Infield clay: the sector between the foul lines out to 29 m from the mound.
  const mound = diamond(13.04, 13.04);
  const arc = [];
  const n = level === 0 ? 18 : 8;
  const start = Math.atan2(FIRST[1], FIRST[0]);
  for (let i = 0; i <= n; i++) {
    const t = start + 0.88 - ((0.88 * 2 + Math.PI / 2) * i) / n;
    arc.push([mound[0] + 29 * Math.cos(t), mound[1] + 29 * Math.sin(t)]);
  }
  const clay = [
    diamond(-1.2, -1.2),
    ...arc.filter((p) => {
      const u = (p[0] - HOME[0]) * FIRST[0] + (p[1] - HOME[1]) * FIRST[1];
      const v = (p[0] - HOME[0]) * THIRD[0] + (p[1] - HOME[1]) * THIRD[1];
      return u > -1.2 && v > -1.2;
    }),
  ];
  flat(out, 'field', clay, FIELD + 0.13, CLAY);
  flat(
    out,
    'field',
    [diamond(1.6, 1.6), diamond(26, 1.6), diamond(26, 26), diamond(1.6, 26)],
    FIELD + 0.17,
    GRASS,
  );
  if (level === 2) return;
  flat(out, 'field', circle(HOME, 4.2, 12), FIELD + 0.21, CLAY);
  flat(out, 'field', circle(mound, 2.8, 10), FIELD + 0.24, CLAY);
  // Foul lines and bases.
  const line = (a, b, w) => {
    const u = [(b[0] - a[0]) / span(a, b), (b[1] - a[1]) / span(a, b)];
    const v = [-u[1] * w, u[0] * w];
    flat(
      out,
      'field',
      [
        [a[0] - v[0], a[1] - v[1]],
        [b[0] - v[0], b[1] - v[1]],
        [b[0] + v[0], b[1] + v[1]],
        [a[0] + v[0], a[1] + v[1]],
      ],
      FIELD + 0.27,
      CHALK,
    );
  };
  line(diamond(1.5, 0), diamond(94, 0), 0.12);
  line(diamond(0, 1.5), diamond(0, 99), 0.12);
  for (const [u, v] of [
    [27.4, 0],
    [27.4, 27.4],
    [0, 27.4],
  ])
    flat(
      out,
      'field',
      [
        diamond(u - 0.5, v - 0.5),
        diamond(u + 0.5, v - 0.5),
        diamond(u + 0.5, v + 0.5),
        diamond(u - 0.5, v + 0.5),
      ],
      FIELD + 0.31,
      CHALK,
    );
}

/** Everything beyond the outfield fence: bleachers, bullpens, batter's eye and scoreboard. */
function outfield(out, level) {
  const fence = (a, b, y0, y1, color = PAD) => {
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
    fbox(out, 'seats', F, 0, span(a, b), y0, y1, -0.3, 0, color);
  };
  // Fence in front of the centre-field bleachers, the batter's eye and the bullpens.
  fence([-9, -66], [12.5, -43], FIELD - 0.3, -3.5);
  fence([12.5, -43], [13.8, -22], FIELD - 0.3, -3.5);
  fence([-22, -80], [-9, -66], FIELD - 0.3, -3.6);
  fence([-49.5, -85.5], [-22, -80], FIELD - 0.3, -3.4);
  // Tall right-field wall with its board.
  fence([13.8, -22], [14, 11], FIELD - 0.3, 1.2);
  const right = facade([13.8, -22], [0.2, 33]);
  if (level < 2) {
    fbox(out, 'glass', right, 2, 27, -4.9, 0.3, 0, 0.12, BOARD);
    fbox(out, 'glass', right, 28, 32, -4.9, 0.3, 0, 0.12, ORANGE);
  }
  const front = [
    [-9, -66],
    [12.5, -43],
    [13.8, -22],
  ];
  const back = [
    [6.6, -77],
    [27.4, -54],
    [26, -23],
  ];
  rake(out, front, back, -4, 0.8, [6, 4, 2][level], level ? 0 : 9);
  for (let i = 0; i < 2; i++) {
    const F = wallFace(back[i + 1], back[i]);
    quad4(
      out,
      'brick',
      F.P(0, BASE),
      F.P(F.length, BASE),
      F.P(F.length, 1.8),
      F.P(0, 1.8),
      BRICK_B,
    );
  }
  tri(out, 'seats', V([13.8, -22], -4), V([26, -23], -4), V([26, -23], 1), PAD);
  // Flag court between the right-field wall and Eutaw Street.
  // Bullpens in two steps.
  const pen = (ring, y) => flat(out, 'field', ring, y, GRASS);
  pen(
    [
      [-49.5, -85.5],
      [-22, -80],
      [-20.5, -89],
      [-48, -92],
    ],
    -4.9,
  );
  pen(
    [
      [-48, -92],
      [-20.5, -89],
      [-18, -98.5],
      [-48, -99.5],
    ],
    -3,
  );
  fence([-48, -92], [-20.5, -89], -5.2, -2);
  fence([-48, -99.5], [-18, -98.5], -3.3, 1);
  sheet(
    out,
    'seats',
    V([-48, -99.5], -6),
    V([-48, -85.6], -6),
    V([-48, -85.6], -4.5),
    V([-48, -99.5], 1),
    PAD,
    [1, 0, 0],
  );
  // Grass bank and the dark wall that the batter looks at.
  const bank = [
    [-22, -80],
    [-9, -66],
    [6.6, -77],
    [-18, -98.5],
  ];
  tri(out, 'field', V(bank[0], -3.7), V(bank[1], -3.7), V(bank[2], -1.2), GRASS);
  tri(out, 'field', V(bank[0], -3.7), V(bank[2], -1.2), V(bank[3], -1.2), GRASS);
  sheet(
    out,
    'seats',
    V(bank[0], -5.2),
    V(bank[3], -5.2),
    V(bank[3], -1.2),
    V(bank[0], -3.7),
    PAD,
    [-1, 0, 0],
  );
  const rear = [
    [-18, -98.5],
    [6.6, -77],
    [23.5, -79],
    [24, -90],
    [10, -101],
    [-10, -102],
  ];
  extrude(out, 'brick', rear, BASE, 5.6, BRICK_B, { topSlot: 'stone', topColor: DECK });
  const eye = facade([-18, -98.5], [24.6, 21.5]);
  fbox(out, 'seats', eye, 0, 32.4, -1.8, 7.2, 0.05, 0.6, PAD);
  extrude(
    out,
    'steel',
    [
      [-4, -99],
      [10, -99.5],
      [22, -90],
      [22, -81],
      [12, -80],
    ],
    5.6,
    8.6,
    STEEL,
    {
      topSlot: 'roof',
      topColor: ROOF_HIP,
    },
  );
  scoreboard(out, level);
  // Seats in the right-field corner, turned toward home plate.
  const a = [
    [14, 11],
    [13, 36.8],
  ];
  const b = [
    [33.5, 6],
    [33.5, 28],
  ];
  rake(out, a, b, [-0.4, 0.4], [4.4, 7.6], [6, 3, 2][level], level ? 0 : 6);
  // Wall under the front row of the corner seats, down to the field.
  sheet(
    out,
    'seats',
    V(a[0], FIELD - 0.3),
    V(a[1], FIELD - 0.3),
    V(a[1], 0.4),
    V(a[0], -0.4),
    PAD,
    [-1, 0, 0],
  );
  const E = wallFace(b[1], b[0]);
  tri(out, 'brick', E.P(0, BASE), E.P(E.length, BASE), E.P(E.length, 4.8), BRICK);
  tri(out, 'brick', E.P(0, BASE), E.P(E.length, 4.8), E.P(0, 8), BRICK);
  const N = wallFace(b[0], a[0]);
  tri(out, 'brick', N.P(0, BASE), N.P(N.length, BASE), N.P(N.length, 0), BRICK_B);
  tri(out, 'brick', N.P(0, BASE), N.P(N.length, 0), N.P(0, 4.8), BRICK_B);
  if (level < 2) {
    // Foul poles and the footbridge over Eutaw Street.
    for (const [x, z] of [
      [14.6, 10.4],
      [-103.4, -66.4],
    ])
      beam(out, 'steel', [x, FIELD, z], [x, 15, z], 0.45, 0.45, rgb('d8b23a'));
    abox(out, 'steel', [33.4, 8.6, 49.6], [51.8, 11.8, 53], STEEL);
  }
}

function scoreboard(out, level) {
  const F = facade([8.2, -75], [19.8, 21.6]);
  const L = 29.3;
  const box = (u0, u1, y0, y1, d0, d1, color, slot = 'glass') =>
    fbox(out, slot, F, u0, u1, y0, y1, d0, d1, color, { bottom: true });
  box(1.2, L - 1.2, 7.6, 16.6, -1.6, 0, STEEL, 'steel');
  box(3.8, L - 3.8, 16.6, 25, -1.6, 0, STEEL, 'steel');
  box(1.6, 7, 8.1, 16.1, 0, 0.14, RED);
  box(7.5, L - 7.5, 8.1, 16.1, 0, 0.14, BOARD);
  box(L - 7, L - 1.6, 8.1, 16.1, 0, 0.14, ORANGE);
  box(4.2, L - 4.2, 17, 24.6, 0, 0.14, BOARD);
  if (level === 2) {
    for (const u of [3, L - 3])
      beam(out, 'steel', F.P(u, BASE, -0.9), F.P(u, 8, -0.9), 1, 1, STEEL);
    return;
  }
  for (const u of [0.4, L - 0.4])
    for (const d of [-0.3, -2.4])
      beam(out, 'steel', F.P(u, BASE, d), F.P(u, 19, d), 0.45, 0.45, STEEL);
  for (const u of [3.4, L - 3.4])
    beam(out, 'steel', F.P(u, BASE, -1.9), F.P(u, 27.4, -1.9), 0.5, 0.5, STEEL);
  for (let u = 5; u < L - 1.2; u += 4.8)
    beam(out, 'steel', F.P(u, BASE, -0.9), F.P(u, 7.6, -0.9), 0.5, 0.5, STEEL);
  for (const u of [0.4, L - 0.4])
    for (let y = 1.6; y < 18; y += 4)
      beam(out, 'steel', F.P(u, y, -0.3), F.P(u, y + 4, -2.4), 0.25, 0.25, STEEL);
  // Sign frame with the clock over it.
  box(6.4, L - 6.4, 25.3, 26.6, -0.7, -0.4, ORANGE);
  for (const u of [7, L / 2, L - 7])
    beam(out, 'steel', F.P(u, 25, -0.9), F.P(u, 27.4, -0.9), 0.3, 0.3, STEEL);
  const clock = (r, d, color) =>
    fan(
      out,
      'glass',
      Array.from({ length: 16 }, (_, i) =>
        F.P(L / 2 + r * Math.cos((Math.PI * i) / 8), 28.6 + r * Math.sin((Math.PI * i) / 8), d),
      ),
      color,
    );
  clock(2.5, -0.3, STEEL);
  clock(2.15, -0.22, rgb('ded6b4'));
  fan(
    out,
    'steel',
    Array.from({ length: 16 }, (_, i) =>
      F.P(
        L / 2 - 2.5 * Math.cos((Math.PI * i) / 8),
        28.6 + 2.5 * Math.sin((Math.PI * i) / 8),
        -0.7,
      ),
    ),
    STEEL,
  );
}

/** West face of the Warehouse from north to south, then its east face back. */
const WAREHOUSE = [
  [43.2, -111.2],
  [51.6, 51.6],
  [57.4, 164.6],
  [58.8, 202.1],
  [74.8, 201.4],
  [63.2, -35],
  [59.5, -112],
];
const westAt = (z) => {
  const w = WAREHOUSE;
  const i = z < w[1][1] ? 0 : z < w[2][1] ? 1 : 2;
  return w[i][0] + ((w[i + 1][0] - w[i][0]) * (z - w[i][1])) / (w[i + 1][1] - w[i][1]);
};

function warehouse(out, level) {
  extrude(out, 'brick', WAREHOUSE, BASE, 27.2, WARE, { topSlot: 'roof', topColor: SLATE });
  // Roof: a low gable, higher on the older northern part.
  const cuts = level === 2 ? [-111, 72, 201.5] : [-111, -20, 51.6, 72, 164.6, 201.5];
  const eave = (z, o) => [westAt(z) + o, z];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [z0, z1] = [cuts[i], cuts[i + 1]];
    const top = z0 < 72 ? 31.1 : 28.6;
    const p = (z, o, y) => V(eave(z, o), y);
    sheet(
      out,
      'roof',
      p(z0, 0.5, 27.4),
      p(z1, 0.5, 27.4),
      p(z1, 8.2, top),
      p(z0, 8.2, top),
      SLATE,
      UP,
    );
    sheet(
      out,
      'roof',
      p(z0, 15.9, 27.3),
      p(z1, 15.9, 27.3),
      p(z1, 8.2, top),
      p(z0, 8.2, top),
      SLATE,
      UP,
    );
  }
  const gable = (z, top, want) => {
    const q = [V(eave(z, 0.5), 27.2), V(eave(z, 15.9), 27.2), V(eave(z, 8.2), top)];
    tri(out, 'brick', ...(want > 0 ? q : [q[0], q[2], q[1]]), WARE_B);
  };
  gable(-111, 31.1, -1);
  gable(72.02, 31.1, 1);
  gable(201.5, 28.6, 1);
  // Brick lift and water-tank houses, from the lidar survey.
  for (const [z0, z1, o0, o1, y] of [
    [-90, -76, 8, 15.8, 33.6],
    [-44, -20, 7, 15.8, 33.4],
    [64, 74.5, 7.6, 15.8, 33.6],
    [97, 110, 9.5, 15.8, 30.6],
    [143, 153, 0.4, 15.6, 33.8],
    [168, 180, 0.4, 5.6, 30.8],
  ]) {
    const x = (westAt(z0) + westAt(z1)) / 2;
    abox(out, 'brick', [x + o0, 27, z0], [x + o1, y, z1], WARE_B, { bottom: false });
    if (level < 2)
      abox(
        out,
        'roof',
        [x + o0 - 0.15, y, z0 - 0.15],
        [x + o1 + 0.15, y + 0.25, z1 + 0.15],
        SLATE,
        { bottom: false },
      );
  }
  if (level === 2) {
    for (const [i, j] of [
      [0, 1],
      [1, 2],
      [4, 5],
      [5, 6],
    ]) {
      const F = wallFace(...ccw(WAREHOUSE[i], WAREHOUSE[j]));
      for (const y of [4.5, 11, 17.5])
        quad4(
          out,
          'glass',
          F.P(1, y, 0.12),
          F.P(F.length - 1, y, 0.12),
          F.P(F.length - 1, y + 1.3, 0.12),
          F.P(1, y + 1.3, 0.12),
          rgb('7e5a4b'),
        );
    }
    return;
  }
  // Floors: shop fronts, five arched rows, two square rows under the cornice.
  const rows = level
    ? [
        [0.3, 3, 2.4],
        [6, 8, 1.3],
        [12.6, 14.8, 1.3],
        [19, 21.2, 1.3],
        [24.8, 25.7, 1],
      ]
    : [
        [0.2, 3.1, 2.5],
        [5.2, 7.1, 1.2],
        [8.6, 10.5, 1.2],
        [12, 13.9, 1.2],
        [15.4, 17.3, 1.2],
        [18.7, 20.7, 1.2],
        [22, 23.6, 1.2],
        [24.9, 25.8, 1],
      ];
  for (const [i, j] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [4, 5],
    [5, 6],
  ]) {
    const F = wallFace(...ccw(WAREHOUSE[i], WAREHOUSE[j]));
    const bay = level ? 11 : 5.5;
    const n = Math.round((F.length - 1) / bay);
    const w = (F.length - 1) / n;
    for (let k = 0; k < n; k++) {
      const c = 0.5 + (k + 0.5) * w;
      if (!level)
        fan(
          out,
          'brick',
          [
            F.P(c - 1.5, 7.6, 0.05),
            F.P(c + 1.5, 7.6, 0.05),
            ...[...ARCH]
              .reverse()
              .filter((_, m) => m % 2 === 0)
              .map(([u, y]) => F.P(c + u * 1.5, 20 + y * 1.4, 0.05)),
          ],
          WARE_C,
        );
      for (const [y0, y1, wide] of rows) {
        const h = (wide * (level ? 1.7 : 1)) / 2;
        quad4(
          out,
          'glass',
          F.P(c - h, y0, 0.1),
          F.P(c + h, y0, 0.1),
          F.P(c + h, y1, 0.1),
          F.P(c - h, y1, 0.1),
          PANE,
        );
      }
    }
    fbox(out, 'stone', F, 0, F.length, 3.5, 3.9, -0.1, 0.12, PALE);
    fbox(out, 'brick', F, 0, F.length, 21.3, 21.6, -0.1, 0.14, WARE_B);
    fbox(out, 'brick', F, 0, F.length, 26.3, 27.35, -0.4, 0.3, WARE_B);
    if (!level)
      for (let k = 3; k < n; k += 3) {
        const u = 0.5 + k * w;
        fbox(out, 'steel', F, u - 0.16, u + 0.16, -1, 26.3, 0, 0.3, STEEL);
      }
  }
  // Fire walls across the roof.
  if (!level)
    for (const z of [-69, -20, 30]) {
      const p = (o, y, dz) => V([westAt(z) + o, z + dz], y);
      quad4(
        out,
        'brick',
        p(0.3, 27.2, 0.3),
        p(8.2, 31, 0.3),
        p(8.2, 31.8, 0.3),
        p(0.3, 28.2, 0.3),
        SLATE,
      );
      quad4(
        out,
        'brick',
        p(0.3, 28.2, -0.3),
        p(8.2, 31.8, -0.3),
        p(8.2, 31, -0.3),
        p(0.3, 27.2, -0.3),
        SLATE,
      );
      quad4(
        out,
        'brick',
        p(0.3, 28.2, 0.3),
        p(8.2, 31.8, 0.3),
        p(8.2, 31.8, -0.3),
        p(0.3, 28.2, -0.3),
        SLATE,
      );
    }
}

/** Order two neighbouring Warehouse corners so that the wall between them faces out. */
const ccw = (a, b) => [a, b];

/**
 * Ground opening for the sunken field, and the floors that cover it: everything inside the outer
 * wall, the bleachers' back line and the flag court.
 */
export const OPENING = [
  ...ALL.map((i) => at(i, 14.5)),
  [33, 28],
  [33, 5],
  [31, -22],
  [26, -24],
  [27, -53.6],
  [7.2, -76.4],
  [-17.6, -98],
  [-47.8, -99],
];

function floors(out, use, level) {
  // Ground of the pit under the stands, just below the playing field.
  flat(
    out,
    'stone',
    level < 2
      ? OPENING
      : [
          [-30, 45],
          [14, 5],
          [33, 5],
          [33, 50],
        ],
    FIELD - 0.12,
    FLOOR,
  );
  // Concourse from the back of the lower seats to the outer wall.
  band(out, 'stone', use, -17, 0.06, 16.4, 0.06, FLOOR, UP);
  flat(
    out,
    'stone',
    [
      [14, 10.8],
      [33.4, 5.9],
      [33.4, -22.6],
      [13.9, -21.9],
    ],
    0.06,
    DECK,
  );
  quad4(
    out,
    'stone',
    V([33.4, 5.9], BASE),
    V([33.4, -22.6], BASE),
    V([33.4, -22.6], 0.06),
    V([33.4, 5.9], 0.06),
    PALE,
  );
  quad4(
    out,
    'stone',
    V([33.4, -22.6], BASE),
    V([26, -23], BASE),
    V([26, -23], 0.06),
    V([33.4, -22.6], 0.06),
    PALE,
  );
}

const parts = (level) => (out) => {
  const use = [ALL, SOME, FEW][level];
  playingField(out, level);
  floors(out, use, level);
  if (level === 2) farStand(out, use);
  else grandstand(out, use, level ? [4, 1, 4] : [9, 3, 9], level ? 0 : 10);
  outerWall(out, use, level === 0, level === 2);
  outfield(out, level);
  for (const t of TOWERS) stairTower(out, t, level === 0, level === 2);
  gate(out, level === 0);
  pavilions(out, level);
  lights(out, level === 0);
  warehouse(out, level);
  if (level === 0) posts(out, 12.9);
};

const wrap = (level, maxTriangles) => outward(parts(level), { maxTriangles, bowl: true });
export const buildModel = wrap(0, 16000);
export const buildDistrict = wrap(1, 4000);
export const buildSkyline = wrap(2, 1000);
export const RAW = { model: parts(0), district: parts(1), skyline: parts(2) };
