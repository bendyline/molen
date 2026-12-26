/**
 * Gurdić Gate, Kotor: the round bastion over the spring, the lower gate wall beside it, the main
 * wall behind and the bent passage into the old town.
 *
 * The plan follows OpenStreetMap way 305641943 and the walking line 729386715 through it. The
 * heights come from two open photographs taken across the water, fitted to each other and to the
 * mapped outline. Model zero is the threshold, 2.25 m over the water of the spring.
 */
import { createRequire } from 'node:module';
import {
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { default: earcut } = require('earcut');

const plain = (name, slot, roughness) => ({
  localRef: 'palette:#ffffff',
  name,
  slot,
  roughness,
  metallic: 0,
});
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  dressed: { slot: 'trim', graph: 'stone_limestone', roughness: 0.94 },
  bastion: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.96 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  shadow: plain('dark openings', 'window', 0.92),
  growth: plain('wall plants and flags', 'roof', 0.95),
};

const GREY = ['928e83', '969287', '8d897f', '99948a', '938f82'].map(rgb);
const STREAK = ['86837a', '8b877d', '827f76'].map(rgb);
const WARM = ['b3a992', 'ada48f', 'b8ad94', 'a9a18e', 'b0a58c'].map(rgb);
const TRIM = rgb('aaa594');
const COPING = rgb('b6b1a1');
const WHITE_STONE = rgb('d8d4c6');
const PAVING = rgb('9a9484');
const DARK = rgb('2b2a27');
const RELIEF = rgb('6f6c64');
const BRICK = rgb('93806c');
const GRASS = rgb('5f7240');
const IRON = rgb('43423e');
const WOOD = rgb('5a4a3a');

const WATER = -2.25;
const BASE = -3.4;
const DRUM = [-15.9, -16];
const RING = 4.5;
const DECK = 7.6;
const NECK = 5.9;
const MAIN_TOP = 8.75;

const mix = (a, b, t) => a + (b - a) * t;
const rad = (d) => (d * Math.PI) / 180;
/** The street through the gate rises slightly towards the town. */
const street = (z) => Math.max(0, Math.min(30, -z)) * site.walk.rate;
const pick = (list, i, j) => list[Math.abs(i * 7 + j * 5 + ((i * j) % 3)) % list.length];
const between = (a, b) => facade(a, [b[0] - a[0], b[1] - a[1]]);
const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** A plain wall seen from outside, with the outside on the left of the way from b to a. */
function wall(out, tier, slot, a, b, [a0, b0], [a1, b1], colors, seed = 0) {
  const F = between(a, b);
  const length = span(a, b);
  const rows = tier > 2 ? Math.max(1, Math.round((Math.max(a1, b1) - Math.min(a0, b0)) / 1.3)) : 1;
  const cols = tier > 2 ? Math.max(1, Math.round(length / 1.9)) : 1;
  const y = (u, v) => mix(mix(a0, b0, u), mix(a1, b1, u), v);
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const [u0, u1, v0, v1] = [i / cols, (i + 1) / cols, j / rows, (j + 1) / rows];
      quad4(
        out,
        slot,
        F.P(u0 * length, y(u0, v0)),
        F.P(u1 * length, y(u1, v0)),
        F.P(u1 * length, y(u1, v1)),
        F.P(u0 * length, y(u0, v1)),
        rows > 1 || cols > 1 ? pick(colors, i + seed, j) : colors[0],
      );
    }
}

function flat(out, slot, ring, y, color) {
  const cut = earcut(ring.flat());
  for (let i = 0; i < cut.length; i += 3) {
    const [a, b, c] = [cut[i], cut[i + 1], cut[i + 2]].map((k) => ring[k]);
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(turn) < 1e-5) continue;
    tri(out, slot, ...(turn < 0 ? [a, b, c] : [a, c, b]).map(([x, z]) => [x, y, z]), color);
  }
}

/** A point on the bastion: `turn` in degrees from south towards east. */
const radius = (y) => NECK + Math.max(0, RING - y) * 0.269;
const onDrum = (turn, y, lift = 0) => {
  const r = radius(y) + lift;
  return [DRUM[0] + r * Math.sin(rad(turn)), y, DRUM[1] + r * Math.cos(rad(turn))];
};
const inDrum = (turn, y, r) => [
  DRUM[0] + r * Math.sin(rad(turn)),
  y,
  DRUM[1] + r * Math.cos(rad(turn)),
];
const EMBRASURE = [-7, 16];
const FROM = -201;
const TO = 47;
/** From here back to `FROM` the platform hides the upper part of the bastion. */
const JOIN = -178;
const parapet = (turn) => {
  if (turn > EMBRASURE[1]) return 8.45;
  if (turn > -80) return 9 - Math.max(0, -turn - 20) * 0.007;
  return 8.55;
};

function bastion(out, tier) {
  const parts = [
    [FROM, JOIN, [1, 1, 2, 3][tier]],
    [JOIN, -80, [4, 6, 10, 16][tier]],
    [-80, EMBRASURE[0], [2, 4, 7, 11][tier]],
    [EMBRASURE[0], EMBRASURE[1], [1, 1, 2, 3][tier]],
    [EMBRASURE[1], TO, [1, 2, 3, 5][tier]],
  ];
  const rows = [1, 1, 3, 6][tier];
  let cell = 0;
  for (const [from, to, count] of parts)
    for (let i = 0; i < count; i++, cell++) {
      const [a, b] = [mix(from, to, i / count), mix(from, to, (i + 1) / count)];
      const gap = from === EMBRASURE[0];
      const skin = (y0, y1, colors, row) =>
        quad4(
          out,
          'bastion',
          onDrum(a, y0),
          onDrum(b, y0),
          onDrum(b, y1),
          onDrum(a, y1),
          tier > 1 ? pick(colors, cell, row) : colors[0],
        );
      for (let j = 0; j < rows; j++)
        skin(mix(BASE, RING, j / rows), mix(BASE, RING, (j + 1) / rows), GREY, j);
      if (to === JOIN) continue;
      const [ta, tb] = gap ? [DECK, DECK] : [parapet(a + 0.01), parapet(b - 0.01)];
      const upper = tier > 2 ? 2 : 1;
      for (let j = 0; j < upper; j++) {
        const at = (t, top) => mix(RING, top, t);
        quad4(
          out,
          'bastion',
          onDrum(a, at(j / upper, ta)),
          onDrum(b, at(j / upper, tb)),
          onDrum(b, at((j + 1) / upper, tb)),
          onDrum(a, at((j + 1) / upper, ta)),
          tier > 1 ? pick(j ? GREY : STREAK, cell, j) : GREY[2],
        );
      }
      if (tier > 0) {
        // Round string course below the upright part.
        const lip = [
          [RING - 0.22, 0],
          [RING - 0.12, 0.22],
          [RING + 0.12, 0.22],
          [RING + 0.22, 0],
        ];
        for (let k = tier > 1 ? 0 : 1; k + 1 < (tier > 1 ? 4 : 3); k++) {
          const [[y0, d0], [y1, d1]] = [lip[k], lip[k + 1]];
          quad4(
            out,
            'dressed',
            onDrum(a, y0, d0),
            onDrum(b, y0, d0),
            onDrum(b, y1, d1),
            onDrum(a, y1, d1),
            TRIM,
          );
        }
      }
      if (gap) {
        quad4(
          out,
          'stone',
          inDrum(a, DECK, NECK),
          inDrum(b, DECK, NECK),
          inDrum(b, DECK, 4.9),
          inDrum(a, DECK, 4.9),
          PAVING,
        );
        continue;
      }
      const green = to === EMBRASURE[0];
      quad4(
        out,
        green ? 'growth' : 'stone',
        inDrum(a, ta, NECK),
        inDrum(b, tb, NECK),
        inDrum(b, tb + (green ? 0.25 : 0), 4.9),
        inDrum(a, ta + (green ? 0.25 : 0), 4.9),
        green ? GRASS : COPING,
      );
      quad4(
        out,
        'stone',
        inDrum(b, DECK, 4.9),
        inDrum(a, DECK, 4.9),
        inDrum(a, ta + (green ? 0.25 : 0), 4.9),
        inDrum(b, tb + (green ? 0.25 : 0), 4.9),
        GREY[1],
      );
    }
  // Cheeks of the gun embrasure, and both ends of the parapet.
  for (const [turn, way, top] of [
    [EMBRASURE[0], 1, [9, 9.25]],
    [EMBRASURE[1], -1, [8.45, 8.45]],
    [TO, 1, [8.45, 8.45]],
    [JOIN, -1, [8.55, 8.55]],
  ]) {
    const ring = [
      inDrum(turn, DECK, NECK),
      inDrum(turn, DECK, 4.9),
      inDrum(turn, top[1], 4.9),
      inDrum(turn, top[0], NECK),
    ];
    quad4(out, 'stone', ...(way > 0 ? ring : ring.reverse()), GREY[0]);
  }
  const n = [12, 16, 24, 32][tier];
  flat(
    out,
    'bastion',
    Array.from({ length: n }, (_, i) => {
      const [x, , z] = inDrum((i * 360) / n, 0, 4.95);
      return [x, z];
    }),
    DECK,
    PAVING,
  );
  // Sentry turret of brick and rubble with a round cap.
  const [tx, , tz] = inDrum(-36, 0, 5.35);
  lathe(
    out,
    'bastion',
    [tx, tz],
    (tier > 1
      ? [
          [7.2, 1.0],
          [8.6, 0.95],
          [9.75, 0.92],
          [9.8, 0.98],
          [10.25, 0.88],
          [10.6, 0.55],
          [10.75, 0.12],
        ]
      : [
          [7.2, 1.0],
          [9.8, 0.95],
          [10.5, 0.6],
          [10.75, 0.12],
        ]
    ).map(([y, r]) => [y, r, r]),
    [6, 8, 10, 16][tier],
    BRICK,
  );
  if (tier < 1) return;
  if (tier > 1)
    for (const turn of [-75, -20, 35, 90]) {
      const F = facade(
        [tx + 0.97 * Math.sin(rad(turn)), tz + 0.97 * Math.cos(rad(turn))],
        [Math.cos(rad(turn)), -Math.sin(rad(turn))],
      );
      quad4(
        out,
        'shadow',
        F.P(-0.24, 9.3, 0.02),
        F.P(0.24, 9.3, 0.02),
        F.P(0.24, 9.55, 0.02),
        F.P(-0.24, 9.55, 0.02),
        DARK,
      );
    }
  // Coat of arms over the string course.
  const plate = (t0, t1, y0, y1, lift, slot, color) =>
    quad4(
      out,
      slot,
      onDrum(t0, y0, lift),
      onDrum(t1, y0, lift),
      onDrum(t1, y1, lift),
      onDrum(t0, y1, lift),
      color,
    );
  plate(3.2, 14.2, 4.74, 6.5, 0.05, 'dressed', TRIM);
  plate(4.6, 12.8, 4.9, 6.34, 0.1, 'bastion', RELIEF);
  if (tier > 1) {
    figureRelief(out, (u, y, d) => onDrum(8.7 + u * 9.7, 5.62 + y, 0.1 + d));
    // Gun ports and drains in the battered part.
    for (const [turn, y, w, h] of [
      [7, -1.15, 2.6, 0.36],
      [6.5, 2.6, 1.4, 0.42],
      [-13, -1, 0.7, 0.4],
      [-44, 5.3, 0.9, 0.3],
      [28, 0.4, 0.6, 0.3],
      [-70, -0.6, 0.7, 0.4],
    ])
      plate(turn - w, turn + w, y, y + h, 0.035, 'shadow', DARK);
  }
}

/** The weathered saint and shield of a relief, as a few raised lozenges. */
function figureRelief(out, at) {
  for (const [u, y, w, h] of [
    [0, 0.5, 0.11, 0.13],
    [0, 0.12, 0.2, 0.3],
    [-0.27, 0.2, 0.09, 0.2],
    [0.27, 0.2, 0.09, 0.2],
    [0, -0.42, 0.24, 0.24],
  ]) {
    const [l, r, t, b] = [
      at(u - w, y, 0.02),
      at(u + w, y, 0.02),
      at(u, y + h, 0.02),
      at(u, y - h, 0.02),
    ];
    const peak = at(u, y, 0.13);
    for (const [p, q] of [
      [b, r],
      [r, t],
      [t, l],
      [l, b],
    ])
      tri(out, 'dressed', p, q, peak, RELIEF);
  }
}

const LOWER = [
  [-11.2, -10.5],
  [-10.95, -8.7],
  [-10.25, -7.25],
  [-9.05, -6.4],
  [-5.95, -4.85],
  [-3.2, -1.25],
  [-2.4, -0.2],
];
const GATE_END = [1.8, -2.2];
const lowerTop = (i) => mix(3.6, 4, i / (LOWER.length - 1));

/** Offsets a polyline to its inner side. */
const inset = (line, d) =>
  line.map((p, i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const l = span(a, b);
    return [p[0] + ((b[1] - a[1]) / l) * d, p[1] - ((b[0] - a[0]) / l) * d];
  });

function gateWall(out, tier) {
  const line = tier > 0 ? LOWER : [0, 2, 4, 6].map((i) => LOWER[i]);
  const top = tier > 0 ? lowerTop : (i) => lowerTop(i * 2);
  const back = inset(line, 1.05);
  const WALK = 1.6;
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, c, d] = [line[i], line[i + 1], back[i + 1], back[i]];
    const [ya, yb] = [top(i), top(i + 1)];
    wall(out, tier, 'stone', a, b, [BASE, BASE], [ya, yb], WARM, i);
    wall(out, 0, 'stone', c, d, [WALK, WALK], [yb, ya], WARM);
    quad4(
      out,
      'dressed',
      [a[0], ya, a[1]],
      [b[0], yb, b[1]],
      [c[0], yb, c[1]],
      [d[0], ya, d[1]],
      COPING,
    );
  }
  // Bank of the passage: a low wall that holds the fighting walk behind the gate wall.
  const bank = [
    [-1.75, -1.7],
    [-2.77, -6.24],
    [-5.46, -9.6],
    [-5.62, -11.4],
  ];
  for (let i = 0; i + 1 < bank.length; i++)
    wall(out, 0, 'stone', bank[i], bank[i + 1], [-0.7, -0.7], [WALK, WALK], GREY);
  flat(out, 'stone', [...back, ...bank, [-9.3, -11.95], [-11.6, -11.6]], WALK, PAVING);
  if (tier < 1) return;
  const on = (i) => between(LOWER[i], LOWER[i + 1]);
  // White pointed door over the water.
  const D = on(4);
  const u = 2.3;
  const sill = -1.68;
  const pointed = (half, spring, crown) => [
    [-half, sill],
    [half, sill],
    [half, spring],
    [half * 0.62, mix(spring, crown, 0.62)],
    [0, crown],
    [-half * 0.62, mix(spring, crown, 0.62)],
    [-half, spring],
  ];
  const sheet = (F, u0, points, lift, slot, color) =>
    fan(
      out,
      slot,
      points.map(([x, y]) => F.P(u0 + x, y, lift)),
      color,
    );
  sheet(D, u, pointed(0.74, 0.05, 1.05), 0.05, 'dressed', WHITE_STONE);
  sheet(D, u, pointed(0.44, 0, 0.68), 0.09, 'shadow', DARK);
  fbox(out, 'iron', D, u - 0.72, u + 0.72, sill - 0.32, sill - 0.05, 0.02, 0.42, WOOD, {
    bottom: true,
  });
  // Second coat of arms, under a small cornice.
  const R = on(3);
  const box = (F, u0, u1, y0, y1, lift, slot, color) =>
    quad4(
      out,
      slot,
      F.P(u0, y0, lift),
      F.P(u1, y0, lift),
      F.P(u1, y1, lift),
      F.P(u0, y1, lift),
      color,
    );
  box(R, 1.95, 3.15, 0.12, 1.6, 0.05, 'dressed', TRIM);
  box(R, 2.07, 3.03, 0.24, 1.5, 0.09, 'dressed', WARM[3]);
  fbox(out, 'dressed', R, 1.85, 3.25, 1.58, 1.76, 0.02, 0.24, GREY[2], { bottom: true });
  if (tier < 2) return;
  figureRelief(out, (x, y, d) => R.P(2.55 + x, 0.84 + y * 0.95, 0.09 + d));
  for (let k = -1; k <= 1; k++)
    box(D, u + k * 0.2 - 0.02, u + k * 0.2 + 0.02, sill, 0.05, 0.13, 'iron', IRON);
  for (let k = 0; k < 3; k++)
    box(D, u - 0.42, u + 0.42, sill + 0.35 + k * 0.5, sill + 0.39 + k * 0.5, 0.13, 'iron', IRON);
  box(D, 1.95, 2.3, 2.15, 2.62, 0.035, 'shadow', DARK);
  // Loopholes under the coping, key-shaped gun ports by the water.
  const slits = [
    [2, 0.6, 2.4],
    [2, 1.1, 2.4],
    [3, 0.75, 2.5],
    [3, 1.5, 2.55],
    [3, 2.55, 2.75],
    [3, 3.1, 2.75],
    [4, 0.55, 2.75],
    [4, 1.35, 2.8],
    [4, 3.4, 2.95],
    [4, 4.1, 2.2],
  ];
  for (const [i, x, y] of slits) box(on(i), x - 0.07, x + 0.07, y, y + 0.55, 0.035, 'shadow', DARK);
  for (const [i, x, y] of [
    [3, 0.95, -1.4],
    [4, 0.4, -1.25],
  ]) {
    const ring = Array.from({ length: 8 }, (_, k) => [
      0.2 * Math.cos(rad(k * 45)),
      y + 0.2 * Math.sin(rad(k * 45)),
    ]);
    sheet(on(i), x, ring, 0.035, 'shadow', DARK);
    box(on(i), x - 0.05, x + 0.05, y + 0.19, y + 0.6, 0.035, 'shadow', DARK);
  }
}

/** Outline of an arched opening, from the left foot over the crown to the right one. */
const archLine = (half, y0, spring, rise, cuts) => [
  [-half, y0],
  ...Array.from({ length: cuts + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / cuts);
    return [half * Math.cos(a), spring + rise * Math.sin(a)];
  }),
  [half, y0],
];

/** A wall face from a to b with one arch; returns the points of the arch. */
function archedFace(out, tier, slot, a, b, y0, top, u, arch, colors) {
  const F = between(a, b);
  const length = span(a, b);
  const [half, , spring, rise, cuts] = arch;
  const color = colors[1];
  const put = (u0, u1, v0, v1) =>
    quad4(out, slot, F.P(u0, v0), F.P(u1, v0), F.P(u1, v1), F.P(u0, v1), color);
  put(0, u - half, y0, top);
  put(u + half, length, y0, top);
  const points = archLine(half, y0, spring, rise, cuts);
  for (let i = 1; i + 2 < points.length; i++) {
    const [p, q] = [points[i], points[i + 1]];
    quad4(
      out,
      slot,
      F.P(u + p[0], p[1]),
      F.P(u + q[0], q[1]),
      F.P(u + q[0], top),
      F.P(u + p[0], top),
      color,
    );
  }
  if (tier > 0) {
    // Dressed voussoirs and jambs, slightly proud of the rubble.
    const wide = archLine(half + 0.34, y0, spring, rise + 0.34, cuts);
    for (let i = 0; i + 1 < points.length; i++) {
      const at = ([x, y], d) => F.P(u + x, y, d);
      const [p, q, r, s] = [points[i], points[i + 1], wide[i + 1], wide[i]];
      quad4(
        out,
        'dressed',
        at(p, 0.07),
        at(q, 0.07),
        at(r, 0.07),
        at(s, 0.07),
        i % 2 ? COPING : TRIM,
      );
      quad4(out, 'dressed', at(s, 0.07), at(r, 0.07), at(r, 0), at(s, 0), TRIM);
    }
  }
  return points.map(([x, y]) => F.P(u + x, y, tier > 0 ? 0.07 : 0));
}

/** The vault between the arches on two faces. The far arch is seen from its own outside. */
function vault(out, near, far) {
  const other = far.toReversed();
  for (let i = 0; i + 1 < near.length; i++)
    quad4(out, 'stone', near[i], other[i], other[i + 1], near[i + 1], i % 2 ? GREY[0] : GREY[1]);
}

function gates(out, tier) {
  const cuts = [4, 6, 12, 18][tier];
  // Outer gate, in the short side of the lower wall behind the bridge.
  const c = LOWER.at(-1);
  const e = GATE_END;
  const along = [(e[0] - c[0]) / span(c, e), (e[1] - c[1]) / span(c, e)];
  const inner = [
    [e[0] + along[1] * 1.2, e[1] - along[0] * 1.2],
    [c[0] + along[1] * 1.2, c[1] - along[0] * 1.2],
  ];
  const arch = [1.2, 0, 2.05, 1.15, cuts];
  const front = archedFace(out, tier, 'stone', c, e, BASE, 4, 2.1, arch, WARM);
  const rear = archedFace(out, tier, 'stone', ...inner, -0.8, 4, span(c, e) - 2.1, arch, WARM);
  vault(out, front, rear);
  quad4(out, 'dressed', ...[c, e, ...inner].map(([x, z]) => [x, 4, z]), COPING);
  // Main gate: a vaulted way under the platform, out to the first street.
  const main = [1.24, 0, 2.35, 1.2, cuts];
  const [b, m] = [BODY[2], BODY[3]];
  const near = archedFace(
    out,
    tier,
    'bastion',
    b,
    m,
    -0.8,
    MAIN_TOP - 0.65,
    span(b, m) - 2.1,
    main,
    GREY,
  );
  const [p, q] = [BODY[6], BODY[7]];
  const far = archedFace(
    out,
    tier,
    'stone',
    p,
    q,
    -0.6,
    MAIN_TOP - 0.65,
    2.7,
    [1.24, 0, 2.7, 1.2, cuts],
    GREY,
  );
  vault(out, near, far);
}

/** The high platform between bastion and mountain. */
const BODY = [
  [-12.2, -12.6],
  [-11.2, -11.4],
  [-9.3, -11.95],
  [-2.4, -10.95],
  [-1.1, -9.7],
  [-3.1, -21.8],
  [-3.3, -25.1],
  [-9.5, -24.5],
  [-13, -23.4],
  [-16.3, -21.6],
];

function platform(out, tier) {
  const string = MAIN_TOP - 0.65;
  const n = BODY.length;
  for (let i = 0; i < n - 1; i++) {
    const [a, b] = [BODY[i], BODY[i + 1]];
    if (i !== 2 && i !== 6)
      wall(
        out,
        tier,
        'bastion',
        a,
        b,
        [i < 3 ? BASE : -0.8, i < 3 ? BASE : -0.8],
        [string, string],
        GREY,
        i,
      );
    const F = between(a, b);
    const l = span(a, b);
    quad4(
      out,
      'stone',
      F.P(0, string),
      F.P(l, string),
      F.P(l, MAIN_TOP),
      F.P(0, MAIN_TOP),
      GREY[3],
    );
    if (tier > 0)
      fbox(out, 'dressed', F, -0.05, l + 0.05, string - 0.12, string + 0.12, -0.05, 0.17, TRIM, {
        bottom: true,
      });
  }
  // Below the main gate the front goes on down to the walk behind the lower wall.
  const inner = inset(BODY, 0.55);
  inner[0] = [-11.78, -12.95];
  inner[4] = [-1.91, -11.24]; // the sharp corner at the passage
  inner[9] = [-16.04, -21.12];
  for (let i = 0; i < n - 1; i++) {
    const [a, b, c, d] = [BODY[i], BODY[i + 1], inner[i + 1], inner[i]];
    quad4(
      out,
      'dressed',
      [a[0], MAIN_TOP, a[1]],
      [b[0], MAIN_TOP, b[1]],
      [c[0], MAIN_TOP, c[1]],
      [d[0], MAIN_TOP, d[1]],
      COPING,
    );
    wall(out, 0, 'stone', c, d, [string - 0.2, string - 0.2], [MAIN_TOP, MAIN_TOP], GREY);
  }
  wall(
    out,
    0,
    'stone',
    inner[0],
    BODY[0],
    [string - 0.2, string - 0.2],
    [MAIN_TOP, MAIN_TOP],
    GREY,
  );
  // The paving reaches a little over the round deck of the bastion.
  flat(out, 'stone', [[-16.3, -20.6], [-12.48, -13.79], ...inner], string - 0.2, PAVING);
  if (tier < 2) return;
  const F = between(BODY[2], BODY[3]);
  fbox(out, 'bastion', F, 2.25, 2.75, WATER, string - 0.12, -0.05, 0.22, GREY[4]);
  // Iron railing round the platform.
  for (const i of [1, 2, 3, 4]) {
    const G = between(BODY[i], BODY[i + 1]);
    const l = span(BODY[i], BODY[i + 1]);
    const posts = Math.max(1, Math.round(l / 2));
    for (let k = 0; k <= posts; k++) {
      const u = (l * k) / posts;
      fbox(out, 'iron', G, u - 0.03, u + 0.03, MAIN_TOP, MAIN_TOP + 0.95, -0.34, -0.28, IRON);
    }
    for (const y of [0.5, 0.92])
      fbox(out, 'iron', G, 0, l, MAIN_TOP + y - 0.025, MAIN_TOP + y + 0.025, -0.33, -0.29, IRON, {
        bottom: true,
      });
  }
}

/** High curtain wall between the passage and the mountain, and the pillars of the bridge head. */
function curtain(out, tier) {
  const face = [
    [-2.55, -10.98],
    [-0.31, -7.42],
    [0.95, -1.9],
    [1.8, -2.2],
  ];
  const rear = [
    [3.05, -2.35],
    [1.05, -8.1],
    [-0.75, -11.6],
  ];
  const tops = [8.75, 9.05, 9.25, 9.25];
  for (let i = 0; i < 2; i++)
    wall(out, tier, 'stone', face[i], face[i + 1], [-0.8, -0.8], [tops[i], tops[i + 1]], WARM, i);
  const south = [face[2], rear[0]];
  wall(out, tier, 'stone', south[0], south[1], [-0.8, -0.8], [tops[2], tops[2]], WARM, 3);
  wall(out, tier, 'stone', rear[0], rear[1], [-0.8, -0.8], [tops[2], tops[1]], GREY, 4);
  wall(out, tier, 'stone', rear[1], rear[2], [-0.8, -0.8], [tops[1], tops[0]], GREY, 5);
  // Town end, beside the platform.
  wall(out, tier, 'stone', rear[2], face[0], [-0.8, -0.8], [tops[0], tops[0]], GREY, 6);
  const lift = ([x, z], y) => [x, y, z];
  quad4(
    out,
    'dressed',
    lift(face[1], tops[1]),
    lift(rear[1], tops[1]),
    lift(rear[2], tops[0]),
    lift(face[0], tops[0]),
    COPING,
  );
  quad4(
    out,
    'dressed',
    lift(face[2], tops[2]),
    lift(rear[0], tops[2]),
    lift(rear[1], tops[1]),
    lift(face[1], tops[1]),
    COPING,
  );

  // Low walls on both sides of the bridge head run out to two square pillars.
  const pillars = [
    [-1.35, 5.1],
    [2.15, 5.1],
  ];
  const west = [
    [-2.4, -0.2],
    [-2.05, 2.6],
    [-1.75, 4.7],
  ];
  const heights = [1.2, 1.45, 2.4];
  for (let i = 0; i + 1 < west.length; i++) {
    const back = west.map(([x, z]) => [x + 0.5, z]);
    wall(
      out,
      tier,
      'stone',
      west[i],
      west[i + 1],
      [BASE, BASE],
      [heights[i], heights[i + 1]],
      STREAK,
      i,
    );
    wall(out, 0, 'stone', back[i + 1], back[i], [-0.7, -0.7], [heights[i + 1], heights[i]], GREY);
    quad4(
      out,
      'dressed',
      lift(west[i], heights[i]),
      lift(west[i + 1], heights[i + 1]),
      lift(back[i + 1], heights[i + 1]),
      lift(back[i], heights[i]),
      COPING,
    );
  }
  const block = (x0, x1, z0, z1, y0, y1, slot, color, bottom = false) =>
    fbox(out, slot, facade([x0, z1], [1, 0]), 0, x1 - x0, y0, y1, z0 - z1, 0, color, { bottom });
  block(1.95, 2.55, -2, 4.7, -0.8, 1.7, 'stone', GREY[1]);
  for (const [x, z] of pillars) {
    const [h, y] = [0.56, 4.3];
    block(x - h, x + h, z - h, z + h, x < 0 ? BASE : -1, y, 'dressed', GREY[3]);
    block(x - h - 0.2, x + h + 0.2, z - h - 0.2, z + h + 0.2, y, y + 0.3, 'dressed', COPING, true);
    if (tier < 1) continue;
    lathe(
      out,
      'dressed',
      [x, z],
      (tier > 1
        ? [
            [y + 0.29, 0.62],
            [y + 0.5, 0.16],
            [y + 0.58, 0.24],
            [y + 0.76, 0.3],
            [y + 0.94, 0.22],
            [y + 1.02, 0.05],
          ]
        : [
            [y + 0.29, 0.6],
            [y + 0.98, 0.12],
          ]
      ).map(([h2, r]) => [h2, r, r]),
      [0, 6, 8, 12][tier],
      COPING,
    );
    if (tier > 1) {
      // Slots for the beams that lifted the bridge.
      const F = facade([x, z + h], [1, 0]);
      quad4(
        out,
        'shadow',
        F.P(-0.12, 1.4, 0.035),
        F.P(0.12, 1.4, 0.035),
        F.P(0.12, 3.9, 0.035),
        F.P(-0.12, 3.9, 0.035),
        DARK,
      );
    }
  }
}

function flags(out, tier) {
  if (tier < 1) return;
  for (const [turn, r, top, colors] of [
    [-78, 4.3, 14.65, ['e8e4dc', 'b8393a']],
    [-100, 2.2, 14.1, ['ad3a30', 'ad3a30']],
    [10, 3, 14.6, ['e6e8ec', 'dfe2ea']],
  ]) {
    const [x, , z] = inDrum(turn, 0, r);
    lathe(
      out,
      'iron',
      [x, z],
      [
        [DECK - 0.1, 0.07, 0.07],
        [top, 0.05, 0.05],
      ],
      [0, 3, 4, 6][tier],
      rgb('d5d6d3'),
    );
    for (const [k, color] of colors.entries()) {
      const [y0, y1] = [top - 0.15 - k * 0.6, top - 0.75 - k * 0.6];
      const cloth = [
        [x + 0.06, y1, z],
        [x + 0.8, y1 - 0.2, z + 0.24],
        [x + 0.8, y0 - 0.2, z + 0.24],
        [x + 0.06, y0, z],
      ];
      const more = [
        cloth[1],
        [x + 1.45, y1 - 0.42, z - 0.05],
        [x + 1.45, y0 - 0.42, z - 0.05],
        cloth[2],
      ];
      for (const part of [cloth, more]) {
        quad4(out, 'growth', ...part, rgb(color));
        quad4(out, 'growth', ...part.toReversed(), rgb(color));
      }
    }
  }
}

function build(out, tier) {
  bastion(out, tier);
  gateWall(out, tier);
  gates(out, tier);
  platform(out, tier);
  curtain(out, tier);
  flags(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
