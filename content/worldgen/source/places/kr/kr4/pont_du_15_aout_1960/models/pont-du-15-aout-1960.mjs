/**
 * Pont du 15 Août 1960 with its access viaduct, Brazzaville, in meters: +X along the bridge to the
 * north-east, +Z toward the river Congo, +Y up from the ravine floor below the main span. The axis
 * is the middle of the two mapped carriageways (OpenStreetMap ways 448547804 and 618529860);
 * spans, slope, width, pylon height and stays are the engineers' published figures
 * (reference-rights/open-review.md).
 */
import {
  fan,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  deck: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.74, metallic: 0.1 },
  strand: {
    localRef: 'palette:#ffffff',
    name: 'white stay sheaths',
    slot: 'trim',
    roughness: 0.7,
    metallic: 0,
  },
};

const WHITE = rgb('e4e1d8');
const WARM = rgb('cfcabd');
const GREY = rgb('aeaaa0');
const RAIL = rgb('c9d0cd');
const ASPHALT = rgb('5f6263');
const PAVING = rgb('bdb7a8');
const LINE = rgb('e6e2d6');
const SHEATH = rgb('e9e9e4');
const LAMP = rgb('8d9594');

/** Axis every 15 m: [x, z] of the smoothed middle line. */
const AXIS = [
  [-275.01, 28.46],
  [-260.43, 25.01],
  [-245.84, 21.59],
  [-231.24, 18.22],
  [-216.6, 15],
  [-201.91, 12.03],
  [-187.17, 9.32],
  [-172.39, 6.86],
  [-157.57, 4.62],
  [-142.71, 2.67],
  [-127.81, 1.09],
  [-112.87, -0.03],
  [-97.9, -0.71],
  [-82.91, -1.01],
  [-67.93, -1.04],
  [-52.94, -0.9],
  [-37.96, -0.67],
  [-22.98, -0.41],
  [-7.99, -0.14],
  [6.99, 0.13],
  [21.98, 0.4],
  [36.96, 0.67],
  [51.94, 0.94],
  [66.93, 1.22],
  [81.91, 1.5],
  [96.89, 1.79],
  [111.88, 2.08],
  [126.86, 2.38],
  [141.84, 2.66],
  [156.83, 2.92],
  [171.81, 3.13],
  [186.8, 3.28],
  [201.78, 3.43],
  [216.77, 3.61],
  [231.75, 3.89],
  [246.73, 4.24],
  [261.72, 4.59],
  [276.7, 4.91],
  [291.68, 5.2],
  [306.67, 5.49],
  [321.65, 5.82],
  [336.63, 6.17],
  [351.61, 6.53],
  [366.59, 6.93],
  [381.57, 7.39],
  [396.55, 7.97],
  [411.51, 8.73],
  [426.47, 9.69],
  [441.4, 10.9],
  [456.31, 12.43],
  [471.18, 14.31],
  [486, 16.55],
  [500.75, 19.17],
  [515.45, 22.1],
  [530.1, 25.23],
  [544.74, 28.44],
  [559.38, 31.68],
  [574.01, 34.91],
  [588.64, 38.15],
  [603.27, 41.38],
  [617.91, 44.62],
];
const STEP = 15;
const END = 900;
/** Supports of the stayed bridge along the axis: spans of 49, 81, 285, 81 and 49 m. */
const C0 = 5;
const P1 = 54;
const P2 = 135;
const P3 = 420;
const P4 = 501;
const P5 = 550;
const GROUND = 0;
const FOOT = -5;

/** Roadway height: 2 % down along the stayed bridge, then on to the street in the north-east. */
export function deckY(s) {
  const bridge = 23 - 0.02 * Math.min(s, P5);
  if (s <= P5) return bridge;
  const t = (s - P5) / (END - P5);
  return bridge - 9 * t;
}

/** Point `t` to the river side of the axis at station `s`, `dy` above the roadway. */
export function at(s, t, dy, y = deckY(s) + dy) {
  const k = Math.min(AXIS.length - 2, Math.max(0, Math.floor(s / STEP)));
  const u = s / STEP - k;
  const point = (i) => AXIS[Math.min(AXIS.length - 1, Math.max(0, i))];
  const [a, b, c, d] = [point(k - 1), point(k), point(k + 1), point(k + 2)];
  const spline = (j) =>
    b[j] +
    0.5 *
      u *
      (c[j] -
        a[j] +
        u * (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j] + u * (3 * (b[j] - c[j]) + d[j] - a[j])));
  const slope = (j) =>
    0.5 *
    (c[j] -
      a[j] +
      u *
        (2 * (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) + 3 * u * (3 * (b[j] - c[j]) + d[j] - a[j])));
  const inner = k > 0 && k < AXIS.length - 2;
  const x = inner ? spline(0) : b[0] + (c[0] - b[0]) * u;
  const z = inner ? spline(1) : b[1] + (c[1] - b[1]) * u;
  const dx = inner ? slope(0) : c[0] - b[0];
  const dz = inner ? slope(1) : c[1] - b[1];
  const len = Math.hypot(dx, dz);
  return [x - (dz / len) * t, y, z + (dx / len) * t];
}

/** Sweep a cross-section ([across, up] pairs, clockwise seen toward +X) from s0 to s1. */
function sweep(out, slot, section, s0, s1, steps, color, { caps = true, closed = true } = {}) {
  const ring = (s) => section.map(([t, dy]) => at(s, t, dy));
  let before = ring(s0);
  if (caps) fan(out, slot, before.toReversed(), color);
  for (let i = 1; i <= steps; i++) {
    const next = ring(s0 + ((s1 - s0) * i) / steps);
    for (let k = 0; k < section.length - (closed ? 0 : 1); k++) {
      const m = (k + 1) % section.length;
      quad4(out, slot, before[k], before[m], next[m], next[k], color);
    }
    before = next;
  }
  if (caps) fan(out, slot, before, color);
}
/** Rectangle from t0 to t1 across and y0 to y1 up, in the order `sweep` expects. */
const bar = (t0, t1, y0, y1) => [
  [t1, y0],
  [t0, y0],
  [t0, y1],
  [t1, y1],
];

/** A block standing on the axis: `half` along it, t0..t1 across, absolute heights. */
function block(out, slot, s, half, t0, t1, y0, y1, color, { top = true } = {}) {
  const ring = (y) => [
    at(s - half, t1, 0, y),
    at(s + half, t1, 0, y),
    at(s + half, t0, 0, y),
    at(s - half, t0, 0, y),
  ];
  const [low, high] = [ring(y0), ring(y1)];
  for (let k = 0; k < 4; k++) {
    const m = (k + 1) % 4;
    quad4(out, slot, low[k], low[m], high[m], high[k], color);
  }
  if (top) fan(out, slot, high, color);
}

/** A leaning box leg between two levels; each level is [t, y, half along, half across, drop of the inner edge]. */
function leg(out, slot, s, levels, color, { cap = true } = {}) {
  const ring = ([t, y, a, b, drop = 0]) => [
    at(s - a, t + b, 0, t < 0 ? y - drop : y),
    at(s + a, t + b, 0, t < 0 ? y - drop : y),
    at(s + a, t - b, 0, t > 0 ? y - drop : y),
    at(s - a, t - b, 0, t > 0 ? y - drop : y),
  ];
  const rings = levels.map(ring);
  for (let i = 1; i < rings.length; i++)
    for (let k = 0; k < 4; k++) {
      const m = (k + 1) % 4;
      quad4(out, slot, rings[i - 1][k], rings[i - 1][m], rings[i][m], rings[i][k], color);
    }
  if (cap) fan(out, slot, rings.at(-1), color);
}

const KNEE = 56.5; // height above the roadway where the leaning legs turn into the two masts
const TOP = 99.5;
const MAST = 3.95;

function pylon(out, s, detail) {
  const road = deckY(s);
  const beam = road - 2.35;
  block(out, 'footing', s, 8, -13, 13, FOOT, GROUND + 0.6, GREY);
  for (const side of [-1, 1]) {
    leg(
      out,
      'deck',
      s,
      [
        [side * 8.2, GROUND, 3.2, 2],
        [side * 13.4, beam - 1.5, 2.7, 1.6],
        [side * 13.4, road + 1.5, 2.7, 1.6],
        [side * MAST, road + KNEE, 2.5, 1.6],
        [side * MAST, road + TOP, 2.3, 1.6, 4],
      ],
      WHITE,
    );
  }
  block(out, 'deck', s, 2.4, -12, 12, beam - 3, beam, WHITE);
  if (!detail) return;
  for (const [y, h] of [
    [KNEE - 2.4, 4.8],
    [77.2, 5],
  ]) {
    const reach = MAST - 1.2;
    const low = road + y;
    block(out, 'deck', s, 1.9, -reach, reach, low, low + h, WHITE);
    fan(
      out,
      'deck',
      [
        at(s - 1.9, -reach, 0, low),
        at(s + 1.9, -reach, 0, low),
        at(s + 1.9, reach, 0, low),
        at(s - 1.9, reach, 0, low),
      ],
      WHITE,
    );
  }
}

/** Distances of the fifteen stays from their pylon, in the main span and in the side span. */
const MAIN = Array.from({ length: 15 }, (_, i) => 12 + 9 * i);
const SIDE = [12, 21, 30, 39, 48, 57, 66, 75, 84, 90, 96, 102, 108, 114, 120];
const RIB = 9.3;

function stays(out, s, detail) {
  const inward = s < 300 ? 1 : -1;
  const picks = detail ? MAIN.map((_, i) => i) : [0, 5, 10, 14];
  for (const i of picks) {
    const high = 60 + (31 * i) / 14;
    for (const [way, far] of [
      [inward, MAIN[i]],
      [-inward, SIDE[i]],
    ])
      for (const side of [-1, 1]) {
        const from = at(s + way * 1.9, side * MAST, 0, deckY(s) + high);
        const to = at(s + way * far, side * RIB, 0.1);
        if (detail > 1) tube(out, 'strand', from, to, 0.11, SHEATH, 4);
        else if (detail) tube(out, 'strand', from, to, 0.13, SHEATH, 3);
        else {
          const w = 0.22;
          const ring = [
            [from[0] - w, from[1], from[2]],
            [from[0] + w, from[1], from[2]],
            [to[0] + w, to[1], to[2]],
            [to[0] - w, to[1], to[2]],
          ];
          fan(out, 'strand', ring, SHEATH);
          fan(out, 'strand', ring.toReversed(), SHEATH);
        }
      }
  }
}

function columns(out, s, detail, width = 1.1) {
  const under = deckY(s) - 2.05;
  if (under < 1.6) return;
  for (const side of [-1, 1])
    leg(
      out,
      'footing',
      s,
      [
        [side * 7, FOOT, width, 1.4],
        [side * 7, under - 1.3, width, 1.4],
      ],
      WARM,
      { cap: false },
    );
  block(out, 'footing', s, width + 0.25, -9.8, 9.8, under - 1.3, under, WARM);
  if (detail)
    fan(
      out,
      'footing',
      [
        at(s - width - 0.25, -9.8, 0, under - 1.3),
        at(s + width + 0.25, -9.8, 0, under - 1.3),
        at(s + width + 0.25, 9.8, 0, under - 1.3),
        at(s - width - 0.25, 9.8, 0, under - 1.3),
      ],
      WARM,
    );
}

function bridge(out, detail) {
  const steps = [12, 24, 60][detail];
  // Two edge ribs under a thin slab.
  const slab = detail
    ? [
        [11, -0.45],
        [10.4, -2],
        [8.4, -2],
        [8, -0.4],
        [-8, -0.4],
        [-8.4, -2],
        [-10.4, -2],
        [-11, -0.45],
        [-11, 0],
        [11, 0],
      ]
    : [
        [11, -1.8],
        [-11, -1.8],
        [-11, 0],
        [11, 0],
      ];
  const hull = (s0, s1, n) => {
    const ring = (s) => slab.map(([t, dy]) => at(s, t, dy));
    let before = ring(s0);
    for (let i = 1; i <= n; i++) {
      const next = ring(s0 + ((s1 - s0) * i) / n);
      for (let k = 0; k < slab.length; k++) {
        const m = (k + 1) % slab.length;
        quad4(out, 'deck', before[k], before[m], next[m], next[k], WHITE);
      }
      before = next;
    }
  };
  hull(0, END, steps);
  const ends = (s, flip) => {
    const face = bar(-11, 11, -2, 0).map(([t, dy]) => at(s, t, dy));
    fan(out, 'deck', flip ? face.toReversed() : face, WHITE);
  };
  ends(0, true);
  ends(END, false);
  // Roadways, walkways and the middle kerb.
  const upward = (t0, t1, dy, slot, color) => {
    let before = [at(0, t0, dy), at(0, t1, dy)];
    for (let i = 1; i <= steps; i++) {
      const s = (END * i) / steps;
      const next = [at(s, t0, dy), at(s, t1, dy)];
      quad4(out, slot, before[1], next[1], next[0], before[0], color);
      before = next;
    }
  };
  if (!detail) {
    upward(-8.4, 8.4, 0.06, 'road', ASPHALT);
    return;
  }
  for (const side of [-1, 1]) {
    const [a, b] = side < 0 ? [-8.4, -0.5] : [0.5, 8.4];
    upward(a, b, 0.05, 'road', ASPHALT);
    const [c, d] = side < 0 ? [-10.9, -8.4] : [8.4, 10.9];
    sweep(out, 'deck', bar(c, d, 0, 0.25), 0, END, steps, PAVING);
    // A solid concrete kerb wall parts the walkway from the traffic.
    const [e, f] = side < 0 ? [-8.75, -8.35] : [8.35, 8.75];
    sweep(out, 'deck', bar(e, f, 0.2, 0.95), 0, END, steps, WARM);
  }
  sweep(out, 'deck', bar(-0.4, 0.4, 0, 0.55), 0, END, steps, WARM);
  if (detail === 1) {
    for (const t of [-10.75, 10.75])
      sweep(out, 'trim', bar(t - 0.06, t + 0.06, 0.6, 1.3), 0, END, steps, RAIL);
    return;
  }
  for (const t of [-10.75, 10.75])
    for (const [y0, y1] of [
      [1.2, 1.34],
      [0.72, 0.8],
      [0.45, 0.53],
    ])
      sweep(out, 'trim', bar(t - 0.06, t + 0.06, y0, y1), 0, END, steps, RAIL);
  for (let i = 0; i <= 120; i++) {
    const s = 0.2 + (i * (END - 0.4)) / 120;
    for (const t of [-10.75, 10.75]) {
      const y = deckY(s);
      block(out, 'trim', s, 0.06, t - 0.06, t + 0.06, y + 0.2, y + 1.3, RAIL, { top: false });
    }
  }
  // Lane marks, crossbeams under the slab, lamps on the walkways.
  for (let s = 4; s < END - 4; s += 9)
    for (const t of [-4.45, 4.45]) {
      const [p, q, r, u] = [
        at(s, t - 0.08, 0.08),
        at(s, t + 0.08, 0.08),
        at(s + 3.5, t + 0.08, 0.08),
        at(s + 3.5, t - 0.08, 0.08),
      ];
      quad4(out, 'road', q, r, u, p, LINE);
    }
  for (let s = C0 + 9; s < P5; s += 9) {
    const y = deckY(s);
    const [a, b] = [at(s - 0.2, 8.1, 0, y - 1.5), at(s + 0.2, 8.1, 0, y - 1.5)];
    const [c, d] = [at(s + 0.2, -8.1, 0, y - 1.5), at(s - 0.2, -8.1, 0, y - 1.5)];
    const lift = (p) => [p[0], y - 0.38, p[2]];
    quad4(out, 'deck', d, a, lift(a), lift(d), WHITE);
    quad4(out, 'deck', b, c, lift(c), lift(b), WHITE);
    quad4(out, 'deck', d, c, b, a, WHITE);
  }
  for (let s = 15; s < END; s += 30)
    for (const side of [-1, 1]) {
      const foot = at(s, side * 10.2, 0.25);
      const head = at(s, side * 10.2, 9);
      tube(out, 'trim', foot, head, 0.09, LAMP, 4);
      tube(out, 'trim', head, at(s, side * 7.8, 9.5), 0.06, LAMP, 3);
      const y = deckY(s) + 9.45;
      block(out, 'trim', s, 0.16, side < 0 ? -8.3 : 7.5, side < 0 ? -7.5 : 8.3, y, y + 0.14, LAMP);
    }
}

function shape(out, detail) {
  bridge(out, detail);
  for (const s of [P2, P3]) {
    pylon(out, s, detail);
    stays(out, s, detail);
  }
  for (const s of [P1, P4, P5]) columns(out, s, detail, 1.3);
  // The access viaduct on closer supports, and solid ends.
  for (let s = P5 + 30; s < END - 20; s += detail ? 30 : 60) columns(out, s, detail);
  block(out, 'footing', C0 - 1.5, 3.4, -10.6, 10.6, FOOT, deckY(C0) - 1.9, WARM);
  block(out, 'footing', END - 6, 5.8, -10.6, 10.6, FOOT, deckY(END) - 1.9, WARM);
}

export const buildSkyline = (out) => shape(out, 0);
export const buildDistrict = (out) => shape(out, 1);
export const buildMaster = (out) => shape(out, 2);
