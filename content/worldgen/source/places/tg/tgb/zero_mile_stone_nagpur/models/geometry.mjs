/**
 * Zero Mile Stone, Nagpur, from two open photographs of 2008 and 2016: a tall six-sided column of
 * sandstone courses on a pale stepped base, and four terracotta-colored horses that rear out of a
 * low grass mound beside it.
 *
 * Meters. The origin is the column at lawn level. +Z faces west towards the horses, +X runs south.
 * Sizes and places were solved from both photographs together, see the open review.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', metallic: 0, roughness: 0.86 },
  base: { slot: 'foundation', graph: 'stone_limestone_raw', metallic: 0, roughness: 0.86 },
  clay: { slot: 'trim', graph: 'plaster_lime', metallic: 0, roughness: 0.8 },
  lawn: { slot: 'roof', graph: 'plaster_lime', metallic: 0, roughness: 0.96 },
  dark: { slot: 'trim', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.7 },
};

const courseColors = ['a98357', 'b58f60', 'a37d53', 'b08a5c', 'b89465', 'a68056'].map(rgb),
  weathered = ['5f5141', '6d5c47', '7d6a4f', '8d7350', '97784f'].map(rgb),
  meanCourse = rgb('a78258'),
  pale = rgb('c6bba9'),
  paleTop = rgb('d0c7b7'),
  clay = rgb('b4763f'),
  clayLight = rgb('c08449'),
  clayDark = rgb('925a2f'),
  eye = rgb('3b2a1e'),
  grass = rgb('6d7b45');

const FOOT = -0.5;
const SHAFT = 0.77,
  TOP = 10.8,
  R0 = 0.93,
  R1 = 0.62;

/** Six-sided ring with a corner towards +Z. */
const hexagon = (r, y) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    return [r * Math.cos(a), y, r * Math.sin(a)];
  });

function ringWall(out, slot, low, high, color) {
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    quad4(out, slot, low[j], low[i], high[i], high[j], color);
  }
}
const lid = (out, slot, ring, color) => fan(out, slot, ring.slice().reverse(), color);

function column(out, detail) {
  const step = (r0, r1, y0, y1) => {
    ringWall(out, 'base', hexagon(r0, y0), hexagon(r1, y1), pale);
    lid(out, 'base', hexagon(r1, y1), paleTop);
  };
  step(1.6, 1.52, FOOT, 0.4);
  if (detail) step(1.24, 1.12, 0.4, SHAFT);
  const n = detail === 2 ? 27 : detail ? 9 : 3;
  const at = (i) => {
    const t = i / n;
    return hexagon(R0 + (R1 - R0) * t, (detail ? SHAFT : 0.4) + (TOP - (detail ? SHAFT : 0.4)) * t);
  };
  for (let i = 0; i < n; i++) {
    const fromTop = (n - 1 - i) * (27 / n);
    const color =
      fromTop < 5 && detail
        ? weathered[Math.floor(fromTop)]
        : detail
          ? courseColors[(i * 5 + (i % 3)) % 6]
          : meanCourse;
    ringWall(out, 'stone', at(i), at(i + 1), color);
  }
  lid(out, 'stone', at(n), weathered[1]);
}

/** Skin over oval rings along a path in the upright plane of one horse; [f, y, half width, half depth]. */
function tube(out, slot, frame, path, sides, color, { shift = 0, tip = true, foot = false } = {}) {
  const rings = path.map(([f, y, w, h], i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return Array.from({ length: sides }, (_, k) => {
      const q = ((k + 0.5) / sides) * Math.PI * 2,
        s = shift + w * Math.cos(q),
        d = h * Math.sin(q);
      return frame(f + t[1] * d, y - t[0] * d, s);
    });
  });
  for (let i = 0; i + 1 < rings.length; i++)
    for (let k = 0; k < sides; k++) {
      const j = (k + 1) % sides;
      tri(out, slot, rings[i][j], rings[i][k], rings[i + 1][k], color);
      tri(out, slot, rings[i][j], rings[i + 1][k], rings[i + 1][j], color);
    }
  const cap = (ring, flip) => {
    const m = ring[0].map((_, i) => ring.reduce((a, p) => a + p[i], 0) / ring.length);
    ring.forEach((p, k) => {
      const q = ring[(k + 1) % ring.length];
      tri(out, slot, m, ...(flip ? [p, q] : [q, p]), color);
    });
  };
  if (tip) cap(rings.at(-1), false);
  if (foot) cap(rings[0], true);
}

/** Trunk and neck of a horse: forward, up, half width, half depth. */
const TRUNK = [
  [-0.04, -0.5, 0.49, 0.54],
  [-0.04, 0.1, 0.52, 0.57],
  [-0.02, 0.45, 0.545, 0.59],
  [0.02, 0.78, 0.52, 0.57],
  [0.03, 1.02, 0.43, 0.5],
  [0.01, 1.2, 0.33, 0.42],
  [-0.03, 1.4, 0.25, 0.34],
  [-0.06, 1.62, 0.2, 0.28],
  [-0.05, 1.84, 0.17, 0.23],
  [0.0, 2.0, 0.13, 0.15],
];
/** Trunk at height y. */
const trunkAt = (y) => {
  const i = Math.max(
      1,
      TRUNK.findIndex((v) => v[1] >= y),
    ),
    a = TRUNK[i - 1],
    b = TRUNK[i],
    t = (y - a[1]) / (b[1] - a[1]);
  return a.map((v, k) => v + (b[k] - v) * t);
};

/** Forepart of a rearing horse at [x, z], looking `turn` degrees from +Z towards +X. */
function horse(out, [x, z], ground, turn, size, detail) {
  const a = (turn * Math.PI) / 180,
    f = [Math.sin(a), Math.cos(a)],
    r = [Math.cos(a), -Math.sin(a)];
  // Side +1 is the horse's left; the frame keeps the skin facing out.
  const frame = (u, y, s) => [
    x + (f[0] * u + r[0] * s) * size,
    ground + y * size,
    z + (f[1] * u + r[1] * s) * size,
  ];
  const pick = (path) =>
    detail === 2 ? path : path.filter((_, i) => i % 2 === 0 || i === path.length - 1);
  const n = [5, 8, 20][detail];
  tube(out, 'clay', frame, pick(TRUNK), n, clay);
  tube(
    out,
    'clay',
    frame,
    pick([
      [-0.11, 2.02, 0.12, 0.1],
      [0.0, 1.99, 0.165, 0.18],
      [0.15, 1.9, 0.18, 0.205],
      [0.32, 1.78, 0.135, 0.15],
      [0.48, 1.66, 0.11, 0.105],
      [0.6, 1.58, 0.115, 0.1],
      [0.66, 1.53, 0.08, 0.07],
    ]),
    [4, 6, 14][detail],
    clayLight,
    { foot: true },
  );
  if (!detail) return;
  const legs = detail === 2 ? 10 : 5;
  for (const s of [-1, 1]) {
    const lift = s > 0 ? 0.06 : -0.03;
    tube(
      out,
      'clay',
      frame,
      pick([
        [0.12, 0.98 + lift, 0.13, 0.19],
        [0.42, 1.07 + lift, 0.105, 0.13],
        [0.7, 1.12 + lift, 0.09, 0.1],
        [0.82, 1.02 + lift, 0.08, 0.085],
        [0.84, 0.8 + lift, 0.055, 0.06],
        [0.84, 0.58 + lift, 0.06, 0.06],
        [0.9, 0.46 + lift, 0.075, 0.09],
      ]),
      legs,
      clay,
      { shift: s * 0.37, foot: true },
    );
    // Ears.
    const b = (u, y, w) => frame(u, y, s * w),
      tip = b(-0.02, 2.27, 0.12),
      ear = [b(-0.07, 2.02, 0.05), b(-0.07, 2.02, 0.16), b(0.03, 2.03, 0.16), b(0.05, 2.03, 0.05)];
    ear.forEach((p, i) => {
      const q = ear[(i + 1) % 4];
      tri(out, 'clay', ...(s > 0 ? [q, p, tip] : [p, q, tip]), clayLight);
    });
  }
  // Mane down the back of the neck.
  tube(
    out,
    'clay',
    frame,
    pick([
      [-0.36, 1.12, 0.04, 0.05],
      [-0.39, 1.35, 0.07, 0.1],
      [-0.34, 1.6, 0.06, 0.09],
      [-0.27, 1.84, 0.07, 0.1],
      [-0.13, 2.05, 0.06, 0.08],
      [0.06, 2.12, 0.05, 0.05],
    ]),
    detail === 2 ? 8 : 4,
    clayDark,
    { foot: true },
  );
  if (detail < 2) return;
  // Lower jaw of the open mouth, noseband and two beaded breast straps.
  tube(
    out,
    'clay',
    frame,
    [
      [0.1, 1.76, 0.1, 0.07],
      [0.32, 1.59, 0.075, 0.05],
      [0.47, 1.47, 0.055, 0.035],
    ],
    8,
    clay,
  );
  tube(
    out,
    'clay',
    frame,
    [
      [0.35, 1.76, 0.142, 0.16],
      [0.41, 1.715, 0.136, 0.148],
    ],
    10,
    clayDark,
    { foot: true },
  );
  for (const [y0, lean] of [
    [1.34, 0.12],
    [1.12, 0.15],
  ])
    strap(out, frame, y0, lean);
  for (const s of [-1, 1]) {
    const c = [0.17, 1.92, s * 0.18],
      e = (u, y) => frame(c[0] + u, c[1] + y, c[2] + s * 0.012);
    const ring = [e(-0.045, 0), e(0, -0.035), e(0.05, -0.01), e(0.01, 0.035)];
    fan(out, 'dark', s > 0 ? ring.slice().reverse() : ring, eye);
  }
}

/** Strap round the neck, hanging lower at the breast, with a row of beads. */
function strap(out, frame, y0, lean) {
  const n = 24;
  const at = (i, y, proud) => {
    const q = (i / n) * Math.PI * 2,
      h = y0 + y - lean * Math.cos(q),
      [f, , w, d] = trunkAt(h);
    return frame(f + (d * 1.02 + proud) * Math.cos(q), h, (w * 1.02 + proud) * Math.sin(q));
  };
  for (let i = 0; i < n; i++) {
    const low = [at(i, -0.05, 0), at(i + 1, -0.05, 0)],
      high = [at(i, 0.05, 0), at(i + 1, 0.05, 0)],
      bead = at(i + 0.5, 0, i % 2 ? 0.02 : 0.045);
    tri(out, 'clay', low[0], low[1], bead, clayDark);
    tri(out, 'clay', low[1], high[1], bead, clayDark);
    tri(out, 'clay', high[1], high[0], bead, clayDark);
    tri(out, 'clay', high[0], low[0], bead, clayDark);
  }
}

/** Low grass mound under the horses, long from north to south. */
function mound(out, detail) {
  const c = [-4, 7.05],
    l = [0.885, -0.465],
    n = [8, 14, 26][detail];
  const ring = (a, b, y) =>
    Array.from({ length: n }, (_, i) => {
      const q = (i / n) * Math.PI * 2,
        u = a * Math.cos(q),
        v = b * Math.sin(q);
      return [c[0] + l[0] * u - l[1] * v, y, c[1] + l[1] * u + l[0] * v];
    });
  const levels =
    detail === 0
      ? [
          [4.8, 3.5, FOOT],
          [2.6, 1.4, 0.5],
        ]
      : [
          [4.9, 3.6, FOOT],
          [4.2, 2.95, 0],
          [3.6, 2.35, 0.2],
          [3.0, 1.75, 0.42],
          [2.3, 1.15, 0.56],
        ];
  const rings = levels.map((v) => ring(...v));
  for (let i = 0; i + 1 < rings.length; i++) ringWall(out, 'lawn', rings[i], rings[i + 1], grass);
  lid(out, 'lawn', rings.at(-1), grass);
}

const horses = [
  [[-5.74, 7.93], 0.42, 14, 1],
  [[-4.42, 7.18], 0.5, 50, 0.99],
  [[-2.95, 7.03], 0.48, 70, 1],
  [[-2.31, 6.13], 0.42, 74, 0.97],
];

const build = (detail) =>
  layered(
    (out) => {
      column(out, detail);
      mound(out, detail);
      for (const [at, ground, turn, size] of horses) horse(out, at, ground, turn, size, detail);
    },
    { over: ['roof', 'trim'] },
  );

export const buildSkyline = build(0);
export const buildDistrict = build(1);
export const buildMaster = build(2);
