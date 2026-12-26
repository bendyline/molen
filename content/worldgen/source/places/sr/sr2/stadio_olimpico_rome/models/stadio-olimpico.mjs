/**
 * Stadio Olimpico in Rome: the 1953 bowl under the 1990 cable roof.
 *
 * Plan and node angles follow OpenStreetMap (78 roof sectors, 16 supports, the grandstand, track and
 * pitch). The heights come from camera fits of open photographs taken at the Fontana della Sfera,
 * with the mapped supports as control points; they are good to about a metre.
 * x runs along the short axis (east), z along the long axis (Curva Sud).
 */
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  aisles,
  band,
  beam,
  chairRows,
  face,
  pipe,
  pitch,
  ribbon,
  rod,
  seats,
  shaft,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

const plain = (name, slot, roughness) => ({
  localRef: 'palette:#ffffff',
  name,
  slot,
  roughness,
  metallic: 0,
});

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.89, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.05 },
  membrane: plain('PTFE roof fabric', 'roof', 0.86),
  glass: plain('dark facade glass', 'window', 0.34),
  track: plain('running track', 'foundation', 0.93),
  seat: plain('stadium seats', 'trim', 0.81),
  turf: plain('football turf', 'foundation', 0.94),
};

const WHITE = rgb('e9e8e1');
const WHITE_SHADE = rgb('d9d8d0');
const FABRIC = rgb('f3f2ec');
const FABRIC_FOLD = rgb('e6e5de');
const LINING = rgb('e3dcc6');
const RIB = rgb('9a8c6c');
const TUBE = rgb('b39f72');
const CONCRETE = rgb('a49d92');
const SOFFIT = [rgb('8a8279'), rgb('a0988d')];
const RAKER = rgb('b0a89c');
const LEDGE = rgb('8c9499');
const LIP = rgb('b9b4a9');
const GLASS = [rgb('39434a'), rgb('434e55'), rgb('323b42')];
const MULLION = rgb('9c8f80');
const GROUND_FLOOR = [rgb('3c4640'), rgb('454f48'), rgb('3f4a45')];
const DARK = rgb('3a3936');
const SEAT = [rgb('3a57a3'), rgb('4160ad'), rgb('344f97')];
const AISLE = rgb('8f9198');
const TRACK = rgb('6f9bd0');
const LANE = rgb('e4ecf4');
const APRON = rgb('8e9097');
const CHALK = rgb('eeeeea');

// Heights above the forecourt.
const LOWER = 24.8;
const UPPER = 39.2;
const PEAK = 35.8;
const LEDGE_FOOT = 20.3;
const LEDGE_TOP = 23.2;
const GLASS_FOOT = 4;
const GLASS_TOP = 13.5;
const STAND_TOP = 20.6;

/** Angles of the roof's nodes from +z towards +x, one quadrant, as mapped. */
const QUARTER = [
  2.55, 7.6, 12.6, 17.65, 22.8, 27.95, 32.95, 37.8, 42.5, 47.05, 51.45, 55.75, 60.05, 64.35, 68.65,
  72.9, 77.15, 81.45, 85.75,
];
const NODES = [
  ...QUARTER,
  90,
  ...QUARTER.toReversed().map((a) => 180 - a),
  ...QUARTER.map((a) => 180 + a),
  270,
  ...QUARTER.toReversed().map((a) => 360 - a),
];
const COUNT = NODES.length;
const SUPPORTS = [1, 5, 9, 15, 23, 29, 33, 37, 40, 44, 48, 54, 62, 68, 72, 76];
const TOWERS = [9, 29, 48, 68];

const mix = (a, b, t) => a + (b - a) * t;
/** The angle at a place on the ring; whole numbers are nodes. */
const angle = (place) => {
  const i = Math.floor(place);
  const from = NODES[((i % COUNT) + COUNT) % COUNT] + 360 * Math.floor(i / COUNT);
  const to = NODES[(((i + 1) % COUNT) + COUNT) % COUNT] + 360 * Math.floor((i + 1) / COUNT);
  return (mix(from, to, place - i) * Math.PI) / 180;
};
const reach = (theta, [a, b, n]) =>
  (Math.abs(Math.sin(theta) / a) ** n + Math.abs(Math.cos(theta) / b) ** n) ** (-1 / n);
const onRay = (theta, r, y) => [r * Math.sin(theta), y, r * Math.cos(theta)];

const OUTER = [115.4, 151.2, 2.16];
const OPENING = [61.3, 97.7, 2.24];
const FOOT = [57, 96, 2.7];
/** A closed curve: a share of the outer oval at one height. */
const ring = (share, y) => (s) => {
  const theta = angle(s * COUNT);
  return onRay(theta, reach(theta, OUTER) * share, y);
};
const oval = (shape, y) => (s) => {
  const theta = angle(s * COUNT);
  return onRay(theta, reach(theta, shape), y);
};
const node = (i, share, y) => ring(share, y)(i / COUNT);
/** A point of the roof: `q` runs from the outer edge (0) to the edge of the opening (1). */
const roofPoint = (place, q, y) => {
  const theta = angle(place);
  return onRay(theta, mix(reach(theta, OUTER) * 0.975, reach(theta, OPENING), q), y);
};
const line = (points, q) => {
  for (let i = 1; i < points.length; i++) {
    const [[a, ya], [b, yb]] = [points[i - 1], points[i]];
    if (q <= b) return mix(ya, yb, (q - a) / (b - a));
  }
  return points.at(-1)[1];
};
const VALLEY = [
  [0, 25.3],
  [0.22, 28.2],
  [0.55, 30],
  [1, 31.4],
];
const RIDGE = [
  [0, 25.6],
  [0.1, 27.9],
  [0.17, 31.2],
  [0.225, PEAK],
  [0.28, 33.6],
  [0.4, 32.6],
  [1, 32.5],
];
/** Height of the cloth; `u` is 0 on a cable truss and 1 in the middle of its bay. */
const cloth = (q, u) => {
  const low = line(VALLEY, q);
  const high = line(RIDGE, q);
  const tent = Math.max(0, 1 - Math.abs(q - 0.225) / 0.16);
  return low + (high - low) * mix(1 - (1 - u) ** 2, u ** 1.9, tent);
};

const LEVELS = [
  { cuts: 26, sides: 3, across: [0], along: [0, 0.225, 1] },
  { cuts: 39, sides: 3, across: [0, 1], along: [0, 0.225, 1] },
  { cuts: 78, sides: 4, across: [0, 1], along: [0, 0.225, 0.4, 1] },
  {
    cuts: 78,
    sides: 8,
    across: [0, 0.42, 0.75, 1],
    along: [0, 0.09, 0.17, 0.225, 0.28, 0.4, 0.68, 1],
  },
];

/** One cell of cloth. The first corner stays, so that top and lining fold along one diagonal. */
function patch(out, [a, b, c, d], color, side) {
  const cross =
    (b[2] - a[2]) * (c[0] - a[0]) -
    (b[0] - a[0]) * (c[2] - a[2]) +
    (c[2] - a[2]) * (d[0] - a[0]) -
    (c[0] - a[0]) * (d[2] - a[2]);
  quad4(out, 'membrane', ...(cross * side < 0 ? [a, d, c, b] : [a, b, c, d]), color);
}

function roofCloth(out, level) {
  const { across, along } = LEVELS[level];
  if (level === 0) {
    const curve = (q, y) => (s) => roofPoint(s * COUNT, q, y);
    band(out, 'membrane', 26, curve(0, 25.4), curve(0.225, 33), FABRIC, 'up');
    band(out, 'membrane', 26, curve(0.225, 33), curve(1, 32.2), FABRIC, 'up');
    return;
  }
  const bay = [
    ...across.map((u) => [u / 2, u]),
    ...across
      .toReversed()
      .slice(1)
      .map((u) => [1 - u / 2, u]),
  ];
  for (let i = 0; i < COUNT; i++)
    for (let b = 1; b < bay.length; b++)
      for (let j = 1; j < along.length; j++) {
        const at = ([v, u], q, drop) => roofPoint(i + v, q, cloth(q, u) - drop);
        const cell = (drop) => [
          at(bay[b - 1], along[j - 1], drop),
          at(bay[b], along[j - 1], drop),
          at(bay[b], along[j], drop),
          at(bay[b - 1], along[j], drop),
        ];
        const tint = level > 2 && (b === 1 || b === bay.length - 1) ? FABRIC_FOLD : FABRIC;
        patch(out, cell(0), tint, 1);
        if (level > 1) patch(out, cell(0.16), LINING, -1);
      }
  if (level === 1) {
    const curve = (q, y) => (s) => roofPoint(s * COUNT, q, y);
    band(out, 'membrane', 39, curve(0, 25), curve(1, 31.2), LINING, 'down');
  }
}

function compressionRing(out, level) {
  const { cuts, sides } = LEVELS[level];
  const circle = (share, y) => steps(cuts).map((s) => ring(share, y)(s));
  pipe(out, 'steel', circle(0.92, UPPER), [2.2, 1.8, 1.5, 1.45][level], WHITE, sides);
  if (level === 0) {
    band(out, 'steel', cuts, ring(1, LOWER - 0.8), ring(1, LOWER + 0.8), WHITE, 'out');
    for (let i = 0; i < 26; i++)
      rod(
        out,
        'steel',
        node(i * 3, i % 2 ? 0.92 : 1, i % 2 ? UPPER : LOWER),
        node(i * 3 + 3, i % 2 ? 1 : 0.92, i % 2 ? LOWER : UPPER),
        1.5,
        WHITE,
      );
    return;
  }
  pipe(out, 'steel', circle(1, LOWER), [0, 1.5, 1.25, 1.2][level], WHITE, sides);
  if (level > 1) pipe(out, 'steel', circle(0.868, 27.2), 0.9, WHITE_SHADE, level > 2 ? 6 : 3);
  const bar = (a, b, d, tint) =>
    level > 2 ? pipe(out, 'steel', [a, b], d, tint, 6) : rod(out, 'steel', a, b, d, tint);
  for (let i = 0; i < COUNT; i++) {
    const top = node(i, 0.92, UPPER);
    if (i % 2) {
      // Every second node stands over a joint of the lower chord.
      if (level > 1) {
        bar(top, node(i - 0.12, 1, LOWER), 0.5, WHITE);
        if (level > 2) bar(top, node(i, 0.868, 27.2), 0.5, WHITE_SHADE);
      } else bar(top, node(i, 1, LOWER), 0.8, WHITE);
    } else {
      for (const side of [-1, 1])
        bar(top, node(i + side, 1, LOWER), [0, 1.1, 0.95, 0.9][level], WHITE);
      if (level > 1) {
        bar(top, node(i - 0.2, 1, LOWER), 0.36, WHITE);
        bar(top, node(i + 0.2, 1, LOWER), 0.36, WHITE);
        if (level > 2)
          for (const side of [-1, 1]) bar(top, node(i + side, 0.868, 27.2), 0.6, WHITE_SHADE);
      }
    }
    if (level > 2) {
      // Clamp plates on the upper chord, where the cables of the roof start.
      const theta = angle(i);
      const r = reach(theta, OUTER) * 0.92;
      beam(
        out,
        'steel',
        onRay(theta, r - 0.6, UPPER + 0.5),
        onRay(theta, r + 1.1, UPPER + 1.6),
        0.24,
        0.7,
        WHITE_SHADE,
      );
    }
  }
}

function cables(out, level) {
  if (level < 2) return;
  for (let i = 0; i < COUNT; i++) {
    const edge = roofPoint(i, 1, 31.1);
    if (level > 2) {
      rod(out, 'steel', node(i, 0.915, UPPER - 0.3), roofPoint(i, 1.002, 32.7), 0.16, WHITE_SHADE);
      pipe(out, 'steel', [node(i, 0.87, 27.3), edge], 0.95, TUBE, 6);
      // Light frames round the tube and bent ribs under the cloth of the bay.
      for (const q of [0.4, 0.6, 0.8])
        rod(
          out,
          'steel',
          roofPoint(i - 0.09, q, line(VALLEY, q) - 0.9),
          roofPoint(i + 0.09, q, line(VALLEY, q) - 0.9),
          0.16,
          RIB,
        );
      for (const q of [0.45, 0.72]) {
        const rib = [0.1, 0.24, 0.76, 0.9].map((v) =>
          roofPoint(i + v, q, cloth(q, 1 - Math.abs(2 * v - 1)) - 0.34),
        );
        pipe(out, 'steel', rib, 0.3, RIB, 3);
      }
    } else rod(out, 'steel', node(i, 0.87, 27.3), edge, 0.95, TUBE);
  }
  const lip = (y) => steps(level > 2 ? 78 : 39).map((s) => roofPoint(s * COUNT, 1, y));
  pipe(out, 'steel', lip(32.3), 0.5, WHITE_SHADE, level > 2 ? 6 : 3);
  pipe(out, 'steel', lip(30.7), 0.6, DARK, level > 2 ? 6 : 3);
  if (level < 3) return;
  for (let i = 0; i < COUNT; i++) {
    rod(out, 'steel', roofPoint(i, 1, 30.7), roofPoint(i, 1, 32.3), 0.22, DARK);
    // Floodlights under the edge of the opening.
    for (const v of [0.3, 0.7]) {
      const [x, y, z] = roofPoint(i + v, 0.992, 30.25);
      beam(out, 'steel', [x, y - 0.35, z], [x, y + 0.35, z], 0.95, 0.5, DARK);
      const inward = [-x, -Math.hypot(x, z) * 0.7, -z];
      const [px, py, pz] = roofPoint(i + v, 1.006, 30.2);
      ribbon(
        out,
        'membrane',
        [px, py - 0.32, pz],
        [px, py + 0.32, pz],
        0.85,
        rgb('fbfaf2'),
        inward,
      );
    }
  }
}

function supports(out, level) {
  if (level === 0) {
    for (const i of SUPPORTS) rod(out, 'steel', node(i, 1, -1.6), node(i, 1, 24.4), 2.4, WHITE);
    return;
  }
  const sides = [0, 5, 8, 16][level];
  for (const i of SUPPORTS) {
    const [x, , z] = node(i, 1, 0);
    shaft(
      out,
      'steel',
      [x, z],
      sides,
      level > 1
        ? [
            [-1.6, 1.12],
            [22.9, 1.12],
            [23, 1.35],
            [23.5, 1.35],
            [24.6, 0.55],
          ]
        : [
            [-1.6, 1.2],
            [24.4, 1.2],
          ],
      WHITE,
    );
  }
  // Round stair landings hang about four of the supports.
  for (const i of TOWERS) {
    const [x, , z] = node(i, 1, 0);
    const n = [0, 6, 12, 20][level];
    if (level > 1)
      shaft(
        out,
        'concrete',
        [x, z],
        n,
        [
          [-1, 1.5],
          [22.6, 1.5],
        ],
        rgb('9c8072'),
      );
    for (const y of [6, 11, 16, 20.8]) {
      shaft(
        out,
        'concrete',
        [x, z],
        n,
        [
          [y, 1.4],
          [y + 0.02, 4],
        ],
        CONCRETE,
      );
      shaft(
        out,
        'concrete',
        [x, z],
        n,
        [
          [y, 4],
          [y + 2.3, 4],
        ],
        rgb('cfcac0'),
      );
      if (level > 1) {
        for (let j = 0; j < n; j++) {
          const at = (turn, r, h) => {
            const a = (turn * Math.PI * 2) / n;
            return [x + r * Math.sin(a), h, z + r * Math.cos(a)];
          };
          const middle = at(j + 0.5, 1, 0);
          const inward = [x - middle[0], 0, z - middle[2]];
          face(
            out,
            'concrete',
            [
              at(j, 4, y + 2.3),
              at(j + 1, 4, y + 2.3),
              at(j + 1, 3.78, y + 2.3),
              at(j, 3.78, y + 2.3),
            ],
            LIP,
            [0, 1, 0],
          );
          face(
            out,
            'concrete',
            [
              at(j, 3.78, y + 1.2),
              at(j + 1, 3.78, y + 1.2),
              at(j + 1, 3.78, y + 2.3),
              at(j, 3.78, y + 2.3),
            ],
            CONCRETE,
            inward,
          );
          face(
            out,
            'concrete',
            [
              at(j, 1.4, y + 1.2),
              at(j + 1, 1.4, y + 1.2),
              at(j + 1, 3.78, y + 1.2),
              at(j, 3.78, y + 1.2),
            ],
            CONCRETE,
            [0, 1, 0],
          );
        }
      } else {
        const top = [0, 1, 2, 3, 4, 5].map((j) => {
          const a = (j * Math.PI) / 3;
          return [x + 4 * Math.sin(a), y + 2.3, z + 4 * Math.cos(a)];
        });
        face(out, 'concrete', [top[0], top[1], top[2], top[3]], CONCRETE, [0, 1, 0]);
        face(out, 'concrete', [top[0], top[3], top[4], top[5]], CONCRETE, [0, 1, 0]);
      }
    }
  }
}

/** Glass runs round both curves, from stair tower to stair tower; the long sides are open frames. */
const isGlazed = (place) => {
  const i = ((place % COUNT) + COUNT) % COUNT;
  return i < 9 || (i > 29 && i < 48) || i > 68;
};

function outside(out, level) {
  const { cuts } = LEVELS[level];
  if (level === 0) {
    band(out, 'glass', cuts, ring(0.872, -1.6), ring(0.872, GLASS_TOP), GLASS[0], 'out');
    band(out, 'concrete', cuts, ring(0.872, GLASS_TOP), ring(0.956, LEDGE_FOOT), SOFFIT[0], 'down');
    band(out, 'steel', cuts, ring(0.956, LEDGE_FOOT), ring(0.956, LEDGE_TOP), LEDGE, 'out');
    return;
  }
  const foot = 0.872;
  const wall = (y) => ring(foot, y);
  const tint = (list, dark) => (i, s) =>
    isGlazed(s * COUNT) ? list[level > 1 ? (i * 5) % list.length : 0] : dark;
  band(out, 'concrete', cuts, wall(-1.6), wall(0.9), CONCRETE, 'out');
  if (level > 1)
    band(out, 'glass', cuts, wall(0.9), wall(GLASS_FOOT), tint(GROUND_FLOOR, DARK), 'out');
  band(
    out,
    'glass',
    cuts,
    wall(level > 1 ? GLASS_FOOT : 0.9),
    wall(GLASS_TOP),
    tint(GLASS, DARK),
    'out',
  );
  if (level > 1) {
    const parts = level > 2 ? 3 : 1;
    const levels = level > 2 ? 6 : 2;
    for (let i = 0; i < COUNT; i++) {
      if (!isGlazed(i + 0.5)) {
        // Concrete frames in front of the dark hall under the stand.
        for (const v of level > 2 ? [0, 0.5] : [0])
          strut(
            out,
            'concrete',
            node(i + v, 0.885, -1),
            node(i + v, 0.885, GLASS_TOP),
            0.7,
            0.9,
            RAKER,
          );
        if (level > 2)
          for (const y of [4.2, 9])
            strut(out, 'concrete', node(i, 0.884, y), node(i + 1, 0.884, y), 0.6, 0.7, RAKER);
        continue;
      }
      const middle = angle(i + 0.5);
      const away = [Math.sin(middle), 0, Math.cos(middle)];
      for (let p = 0; p < parts; p++)
        ribbon(
          out,
          'steel',
          node(i + p / parts, foot + 0.0006, GLASS_FOOT),
          node(i + p / parts, foot + 0.0006, GLASS_TOP),
          0.24,
          MULLION,
          away,
        );
      for (let r = 0; r <= levels; r++) {
        const y = mix(GLASS_FOOT, GLASS_TOP, r / levels);
        ribbon(
          out,
          'steel',
          node(i, foot + 0.0009, y),
          node(i + 1, foot + 0.0009, y),
          r % levels ? 0.2 : 0.4,
          MULLION,
          away,
        );
      }
    }
  }
  // The stepped underside of the upper tier leans out over the facade.
  const share = (t) => mix(foot + 0.004, 0.948, t);
  const height = (t) => mix(GLASS_TOP, LEDGE_FOOT, t);
  const rows = [1, 1, 4, 9][level];
  band(out, 'concrete', cuts, wall(GLASS_TOP), ring(foot + 0.004, GLASS_TOP), LIP, 'down');
  for (let r = 0; r < rows; r++) {
    const [a, b] = [r / rows, (r + 1) / rows];
    if (level < 2) {
      band(
        out,
        'concrete',
        cuts,
        ring(share(a), height(a)),
        ring(share(b), height(b)),
        SOFFIT[0],
        'down',
      );
      continue;
    }
    const knee = ring(share(b), height(a));
    band(out, 'concrete', cuts, ring(share(a), height(a)), knee, SOFFIT[0], 'down');
    band(out, 'concrete', cuts, knee, ring(share(b), height(b)), SOFFIT[1], 'out');
  }
  if (level > 1)
    for (let i = 0; i < COUNT; i++)
      strut(
        out,
        'concrete',
        node(i, 0.882, GLASS_TOP - 0.7),
        node(i, 0.944, LEDGE_FOOT - 0.5),
        0.9,
        1.5,
        RAKER,
      );
  const rim = (y, more = 0) => ring(0.956 + more, y);
  band(out, 'concrete', cuts, ring(0.948, LEDGE_FOOT), rim(LEDGE_FOOT), LIP, 'down');
  if (level > 1) {
    band(out, 'concrete', cuts, rim(LEDGE_FOOT), rim(LEDGE_FOOT + 0.6), LIP, 'out');
    band(out, 'concrete', cuts, rim(LEDGE_FOOT + 0.6), rim(LEDGE_FOOT + 0.6, -0.002), LIP, 'up');
    band(out, 'steel', cuts, rim(LEDGE_FOOT + 0.6, -0.002), rim(LEDGE_TOP, -0.002), LEDGE, 'out');
    band(out, 'steel', cuts, rim(LEDGE_TOP, -0.004), rim(LEDGE_TOP, -0.002), LEDGE, 'up');
    band(out, 'steel', cuts, rim(STAND_TOP, -0.004), rim(LEDGE_TOP, -0.004), LEDGE, 'in');
    if (level > 2)
      for (let i = 0; i < COUNT * 3; i++) {
        const middle = angle(i / 3);
        ribbon(
          out,
          'steel',
          node(i / 3, 0.9545, LEDGE_FOOT + 0.6),
          node(i / 3, 0.9545, LEDGE_TOP),
          0.16,
          WHITE_SHADE,
          [Math.sin(middle), 0, Math.cos(middle)],
        );
      }
  } else {
    band(out, 'steel', cuts, rim(LEDGE_FOOT), rim(LEDGE_TOP), LEDGE, 'out');
    band(out, 'steel', cuts, rim(STAND_TOP, -0.002), rim(LEDGE_TOP, -0.002), LEDGE, 'in');
  }
  band(out, 'concrete', cuts, ring(0.93, STAND_TOP), rim(STAND_TOP), CONCRETE, 'up');
}

function bowl(out, level) {
  if (level === 0) {
    band(out, 'seat', 26, oval(FOOT, 1.9), ring(0.93, STAND_TOP), SEAT[0], 'up');
    return;
  }
  /** The rake of the stands at a share of its depth. */
  const rake = (t, y) => (s) => {
    const theta = angle(s * COUNT);
    return onRay(theta, mix(reach(theta, FOOT), reach(theta, OUTER) * 0.93, t), y);
  };
  const cells =
    level > 2
      ? aisles(76, 1, 0.055)
      : level > 1
        ? aisles(38, 1, 0.07)
        : { cuts: steps(LEVELS[level].cuts), isAisle: () => false };
  const tier = (t0, y0, t1, y1, rows, steeper) =>
    (level > 2 ? chairRows : seats)(out, {
      cuts: cells.cuts,
      rows,
      rake: (t) => rake(mix(t0, t1, t), mix(y0, y1, t ** steeper)),
      color: (cell, row) => SEAT[level > 1 ? (cell * 7 + row * 3) % 3 : 0],
      aisle: (cell) => (cells.isAisle(cell) ? AISLE : undefined),
      slot: 'seat',
      floorSlot: 'seat',
      floor: rgb('566a9c'),
    });
  const wall = (t, y0, y1, color) =>
    band(out, 'concrete', cells.cuts, rake(t, y0), rake(t, y1), color, 'in');
  const deck = (t0, t1, y) =>
    band(out, 'concrete', cells.cuts, rake(t0, y), rake(t1, y), CONCRETE, 'up');
  const rows = [1, 2, 6, 11][level];
  wall(0, -1.2, 1.9, APRON);
  tier(0, 1.9, 0.46, 9, rows, 1.08);
  if (level > 1) {
    deck(0.46, 0.5, 9);
    wall(0.5, 9, 10.6, LIP);
  } else wall(0.46, 9, 10.6, LIP);
  tier(level > 1 ? 0.5 : 0.46, 10.6, 1, STAND_TOP, rows, 1.04);
  if (level < 2) return;
  // A board stands in each curve, over the passage between the tiers.
  for (const side of [-1, 1]) {
    const z = side * 118;
    beam(out, 'steel', [-9, 15.6, z], [9, 15.6, z], 0.8, 6.4, DARK);
    ribbon(
      out,
      'glass',
      [-8.6, 15.6, z - side * 0.44],
      [8.6, 15.6, z - side * 0.44],
      5.8,
      rgb('232a3a'),
      [0, 0, -side],
    );
    for (const x of [-6, 6]) strut(out, 'steel', [x, 9, z], [x, 12.6, z], 0.5, 0.5, DARK);
  }
}

/** The running track: two straights and two half circles of `radius`. */
const STRAIGHT = 40.7;
const INNER_LANE = 36.2;
const trackLine = (radius, y) => (s) => {
  const theta = angle(s * COUNT);
  const [x, z] = [Math.abs(Math.sin(theta)), Math.abs(Math.cos(theta))];
  const straight = x > 1e-6 ? radius / x : Number.POSITIVE_INFINITY;
  const r =
    straight * z <= STRAIGHT
      ? straight
      : STRAIGHT * z + Math.sqrt(radius ** 2 - (STRAIGHT * x) ** 2);
  return onRay(theta, r, y);
};

function field(out, level) {
  const cuts = [26, 39, 78, 117][level];
  const Y = 0.2;
  const outerLane = INNER_LANE + 10.6;
  band(out, 'concrete', cuts, trackLine(outerLane, Y), oval([57.2, 96.2, 2.7], Y), APRON, 'up');
  const lanes = level > 2 ? 8 : 1;
  for (let i = 0; i < lanes; i++) {
    const at = (t) => mix(INNER_LANE, outerLane, t);
    const tint = i % 2 ? rgb('7aa5d8') : TRACK;
    band(
      out,
      'track',
      cuts,
      trackLine(at(i / lanes), Y),
      trackLine(at((i + 1) / lanes), Y),
      tint,
      'up',
    );
    if (level > 2 && i) {
      const middle = at(i / lanes);
      band(
        out,
        'track',
        cuts,
        trackLine(middle - 0.05, Y + 0.03),
        trackLine(middle + 0.05, Y + 0.03),
        LANE,
        'up',
      );
    }
  }
  // Inside the track the two ends are synthetic; grass runs on beside the pitch.
  const apron = [34.3, 53.2];
  const end = STRAIGHT + INNER_LANE;
  const width = (z) => Math.sqrt(Math.max(0, INNER_LANE ** 2 - Math.max(0, z - STRAIGHT) ** 2));
  const n = [2, 3, 8, 14][level];
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      // Closer steps towards the end of the half circle.
      const z = (k) => mix(apron[1], end - 0.05, 1 - (1 - k / n) ** 1.6);
      const [a, b] = [z(i), z(i + 1)];
      face(
        out,
        'track',
        [
          [-width(a), Y - 0.06, side * a],
          [width(a), Y - 0.06, side * a],
          [width(b), Y - 0.06, side * b],
          [-width(b), Y - 0.06, side * b],
        ],
        i % 2 ? rgb('86898f') : rgb('7d8088'),
        [0, 1, 0],
      );
    }
    const x = apron[0] - 0.2;
    face(
      out,
      'track',
      [
        [side * x, Y - 0.06, -STRAIGHT],
        [side * INNER_LANE, Y - 0.06, -STRAIGHT],
        [side * INNER_LANE, Y - 0.06, STRAIGHT],
        [side * x, Y - 0.06, STRAIGHT],
      ],
      rgb('6a9443'),
      [0, 1, 0],
    );
    if (level > 1)
      for (const way of [-1, 1])
        face(
          out,
          'track',
          [
            [side * x, Y - 0.06, way * STRAIGHT],
            [side * INNER_LANE, Y - 0.06, way * STRAIGHT],
            [side * width(apron[1] - 4), Y - 0.06, way * (apron[1] - 4)],
            [side * x, Y - 0.06, way * (apron[1] - 4)],
          ],
          rgb('6a9443'),
          [0, 1, 0],
        );
  }
  pitch(out, level, {
    y: 0.32,
    half: [34, 52.5],
    apron,
    grass: [rgb('6f9b45'), rgb('7da650')],
    surround: rgb('6a9443'),
    chalk: CHALK,
    marks: 'track',
    frames: 'steel',
  });
}

function stadium(out, level) {
  field(out, level);
  bowl(out, level);
  outside(out, level);
  supports(out, level);
  compressionRing(out, level);
  roofCloth(out, level);
  cables(out, level);
}

export const buildSkyline = (out) => stadium(out, 0);
export const buildDistrict = (out) => stadium(out, 1);
export const buildStreet = (out) => stadium(out, 2);
export const buildMaster = (out) => stadium(out, 3);
