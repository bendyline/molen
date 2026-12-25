/**
 * Tuti Bridge, the suspension bridge over the Blue Nile between Khartoum and Tuti Island. Two
 * portals of leaning stone-coloured legs with an arched beam on top, cream cables with pairs of
 * hangers, straight backstays, a deck on blue-gray steel girders with footways, stairs at the four
 * corners and a walled ramp at each end. The ramp in Khartoum curves to the southeast.
 * Frame: +X runs north along the main span to Tuti Island, +Z looks east, y = 0 is 378 m above the sea.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { abox, fan, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  tower: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  cable: { slot: 'trim', localRef: 'palette:#ffffff', name: 'painted cables, rails and curbs', roughness: 0.6 },
  road: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
};
const stone = rgb('bda88c'),
  stoneDark = rgb('a08d74'),
  cream = rgb('e2d5a9'),
  girder = rgb('6f9198'),
  under = rgb('4b5b60'),
  rail = rgb('6b8a8f'),
  asphalt = rgb('595b5c'),
  walk = rgb('97948b'),
  yellow = rgb('d2a73a'),
  black = rgb('35342f'),
  lampGray = rgb('8b9294'),
  wall = rgb('ab9878');

/** Half of the main span, end of the side spans, half widths of the deck, cable planes. */
export const MAIN = 105,
  SIDE = 157,
  SOUTH = -323.2,
  NORTH = 322.3;
const WIDE = 10,
  NARROW = 7.9,
  CABLE = 8.2,
  DEEP = -4;
/** Mapped center line [x, z] and road level [x, y]. */
const LINE = [
  [-323.2, 74.2],
  [-315, 68.1],
  [-286, 47.6],
  [-261, 30.7],
  [-246, 22.1],
  [-232, 15.8],
  [-213, 9.3],
  [-194.6, 5],
  [-178, 2.5],
  [-150, 0.6],
  [-125, 0],
  [125, 0],
  [200, -0.2],
  [260, -0.8],
  [322.3, -1.4],
];
const LEVEL = [
  [-323.2, 5.6],
  [-290, 6.4],
  [-250, 7.9],
  [-200, 9.6],
  [-157, 11],
  [-105, 12.4],
  [-55, 14.1],
  [0, 14.8],
  [55, 14.1],
  [105, 12.4],
  [157, 11],
  [200, 9.8],
  [260, 7.9],
  [322.3, 6.4],
];
/** Smooth curve through a table. */
function through(table, x) {
  let i = 0;
  while (i < table.length - 2 && x > table[i + 1][0]) i++;
  const slope = (k) => {
    const [a, b] = [table[Math.max(0, k - 1)], table[Math.min(table.length - 1, k + 1)]];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  const [p, q] = [table[i], table[i + 1]],
    h = q[0] - p[0],
    t = Math.min(1, Math.max(0, (x - p[0]) / h));
  const t2 = t * t,
    t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p[1] + (t3 - 2 * t2 + t) * h * slope(i) + (3 * t2 - 2 * t3) * q[1] + (t3 - t2) * h * slope(i + 1);
}
export const centerline = (x) => (Math.abs(x) <= 125 ? 0 : through(LINE, x));
export const roadLevel = (x) => through(LEVEL, x);
/** Point beside the center line: `off` to the +Z side, `y` above the road. */
export function beside(x, off, y, absolute = false) {
  const e = 0.5;
  const d = (centerline(Math.min(NORTH, x + e)) - centerline(Math.max(SOUTH, x - e))) / (2 * e);
  const n = Math.hypot(1, d);
  return [x - (d / n) * off, absolute ? y : roadLevel(x) + y, centerline(x) + off / n];
}
const stations = (a, b, step) => {
  const n = Math.max(1, Math.round((b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};
/** Sweep a profile [offset, height] along the bridge; left to right on top, then down on the right. */
function sweep(out, slot, xs, profile, color, absolute = []) {
  for (let i = 0; i + 1 < xs.length; i++)
    for (let k = 0; k + 1 < profile.length; k++) {
      const p = (x, j) => beside(x, profile[j][0], profile[j][1], absolute.includes(j));
      quad4(out, slot, p(xs[i], k + 1), p(xs[i + 1], k + 1), p(xs[i + 1], k), p(xs[i], k), color);
    }
}
function closeEnd(out, slot, x, z0, z1, y0, y1, color, sign) {
  const a = [beside(x, z0, y0), beside(x, z1, y0), beside(x, z1, y1), beside(x, z0, y1)];
  if (sign > 0) a.reverse();
  quad4(out, slot, ...a, color);
}
/** Pipe without caps. */
function pipe(out, slot, a, b, r, color, n = 4) {
  const d = b.map((v, i) => v - a[i]),
    len = Math.hypot(...d),
    t = d.map((v) => v / len);
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const unit = (v) => v.map((c) => c / Math.hypot(...v));
  const u = unit(cross(Math.abs(t[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0], t)),
    w = cross(t, u);
  const ring = (c, i) => {
    const g = (i / n) * Math.PI * 2 + Math.PI / n;
    return c.map((v, k) => v + r * (Math.cos(g) * u[k] + Math.sin(g) * w[k]));
  };
  for (let i = 0; i < n; i++) quad4(out, slot, ring(a, i), ring(a, i + 1), ring(b, i + 1), ring(b, i), color);
}

function deck(out, tier) {
  const step = [52.5, 17.5, 10.5][tier];
  const main = stations(-MAIN - 1.5, MAIN + 1.5, step);
  const sides = [stations(-SIDE, -MAIN - 1.5, step), stations(MAIN + 1.5, SIDE, step)];
  if (tier === 0) {
    sweep(out, 'road', main, [[-WIDE, 0], [WIDE, 0]], asphalt);
    sweep(out, 'steel', main, [[WIDE, 0], [WIDE, -2.3], [-WIDE, -2.3], [-WIDE, 0]], girder);
    for (const s of sides) {
      sweep(out, 'road', s, [[-NARROW, 0], [NARROW, 0]], asphalt);
      sweep(out, 'steel', s, [[NARROW, 0], [NARROW, -1.9], [-NARROW, -1.9], [-NARROW, 0]], girder);
    }
    return;
  }
  sweep(out, 'road', main, [[-7.2, 0], [7.2, 0]], asphalt);
  for (const s of [-1, 1]) {
    const o = (list) => (s > 0 ? list : list.map(([z, y]) => [-z, y]).reverse());
    // Footway with a cream edge, then the steel girder set back below it.
    sweep(out, 'road', main, o([[7.2, 0], [7.2, 0.2], [WIDE - 0.25, 0.2]]), walk);
    sweep(out, 'cable', main, o([[WIDE - 0.25, 0.2], [WIDE, 0.2], [WIDE, -0.35], [8.9, -0.45]]), cream);
    sweep(out, 'steel', main, o([[8.9, -0.45], [8.9, -2.25], [8.5, -2.25], [8.5, -0.5]]), girder);
  }
  sweep(out, 'steel', main, [[8.5, -0.5], [-8.5, -0.5]], under);
  for (const s of sides) {
    sweep(out, 'road', s, [[-NARROW, 0.02], [NARROW, 0.02]], asphalt);
    sweep(out, 'cable', s, [[NARROW, 0.02], [NARROW, -0.45]], cream);
    sweep(out, 'cable', s, [[-NARROW, -0.45], [-NARROW, 0.02]], cream);
    sweep(out, 'steel', s, [[NARROW, -0.45], [NARROW - 0.3, -0.5], [NARROW - 0.3, -1.9], [-NARROW + 0.3, -1.9], [-NARROW + 0.3, -0.5], [-NARROW, -0.45]], girder);
  }
  for (const x of [-MAIN - 1.5, MAIN + 1.5]) for (const s of [-1, 1]) closeEnd(out, 'cable', x, s > 0 ? 7.9 : -WIDE, s > 0 ? WIDE : -7.9, -0.45, 0.2, cream, Math.sign(-x));
  if (tier < 2) return;
  // Cross girders below the main span.
  for (const x of stations(-MAIN + 5.25, MAIN - 5.25, 10.5)) {
    const [a, b] = [beside(x, -8.5, -1.3), beside(x, 8.5, -1.3)];
    beam(out, 'steel', a, b, 0.3, 1.4, under);
  }
}

/** Ramps on solid walls between the side spans and the streets. */
function ramps(out, tier) {
  for (const [a, b] of [
    [SOUTH, -SIDE],
    [SIDE, NORTH],
  ]) {
    const xs = stations(a, b, [56, 18, 9][tier]);
    if (tier === 0) {
      sweep(out, 'road', xs, [[-NARROW, 0], [NARROW, 0]], asphalt);
      sweep(out, 'tower', xs, [[NARROW, 0], [NARROW, 0.5]], wall, [1]);
      sweep(out, 'tower', xs, [[-NARROW, 0.5], [-NARROW, 0]], wall, [0]);
      continue;
    }
    sweep(out, 'road', xs, [[-NARROW + 0.3, 0.02], [NARROW - 0.3, 0.02]], asphalt);
    sweep(out, 'tower', xs, [[NARROW - 0.3, 0.02], [NARROW - 0.3, 0.8], [NARROW, 0.8], [NARROW, 0.5]], wall, [3]);
    sweep(out, 'tower', xs, [[-NARROW, 0.5], [-NARROW, 0.8], [-NARROW + 0.3, 0.8], [-NARROW + 0.3, 0.02]], wall, [0]);
    for (const x of [a, b]) for (const s of [-1, 1]) closeEnd(out, 'tower', x, s > 0 ? NARROW - 0.3 : -NARROW, s > 0 ? NARROW : -NARROW + 0.3, -0.5, 0.8, wall, x === a ? 1 : -1);
  }
  // Abutments with the anchor blocks of the backstays.
  for (const s of [-1, 1]) {
    const x = s * (SIDE + 0.6),
      y = roadLevel(s * SIDE);
    const c = centerline(x);
    abox(out, 'tower', [x - 1.4, DEEP, c - NARROW + 0.1], [x + 1.4, y - 0.5, c + NARROW - 0.1], wall, { bottom: false });
    for (const z of [-1, 1]) {
      const [z0, z1] = [c + z * (NARROW - 0.35), c + z * (NARROW + 2.2)].sort((p, q) => p - q);
      abox(out, 'tower', [s * SIDE - 3.4, DEEP, z0], [s * SIDE + 3.4, y + 1.1, z1], stone, { bottom: false });
    }
  }
}

/** Leaning legs, heads with saddles, arched top beam and a second beam below the deck. */
function towers(out, tier) {
  const TOP = 36.4,
    HEAD = 33.9;
  const axis = (y) => 9.75 - ((y - 5) / 31.4) * 1.55;
  for (const s of [-1, 1]) {
    const x = s * MAIN;
    const beamAcross = (y0, y1, arch, half, w, n) => {
      const zs = Array.from({ length: n + 1 }, (_, i) => -half + (2 * half * i) / n);
      const low = (z) => y0 + arch * (1 - (z / half) ** 2);
      for (let i = 0; i < n; i++) {
        const [a, b] = [zs[i], zs[i + 1]];
        quad4(out, 'tower', [x + w, low(b), b], [x + w, low(a), a], [x + w, y1, a], [x + w, y1, b], stone);
        quad4(out, 'tower', [x - w, low(a), a], [x - w, low(b), b], [x - w, y1, b], [x - w, y1, a], stone);
        quad4(out, 'tower', [x - w, low(a), a], [x + w, low(a), a], [x + w, low(b), b], [x - w, low(b), b], stoneDark);
      }
      quad4(out, 'tower', [x - w, y1, half], [x + w, y1, half], [x + w, y1, -half], [x - w, y1, -half], stone);
    };
    beamAcross(33.2, 35.8, 1.35, 7.3, 0.85, tier > 1 ? 10 : tier ? 6 : 2);
    if (tier) beamAcross(6.6, 9.3, 0.8, 8.6, 0.85, tier > 1 ? 8 : 2);
    for (const z of [-1, 1]) {
      const ring = (y) => {
        const f = (y - DEEP) / (HEAD - DEEP);
        const [w, d] = [1.45 - 0.35 * f, 1.15 - 0.2 * f];
        const c = z * axis(y);
        return [
          [x + w, y, c + d],
          [x + w, y, c - d],
          [x - w, y, c - d],
          [x - w, y, c + d],
        ];
      };
      const levels = tier > 1 ? stations(DEEP, HEAD, 6.3) : [DEEP, HEAD];
      for (let k = 0; k + 1 < levels.length; k++) {
        const [lo, hi] = [ring(levels[k]), ring(levels[k + 1])];
        for (let j = 0; j < 4; j++) quad4(out, 'tower', lo[j], lo[(j + 1) % 4], hi[(j + 1) % 4], hi[j], stone);
      }
      const c = z * CABLE;
      const [lo, hi] = [c - 1.2, c + 1.2];
      if (tier) {
        // Head flares out to a block.
        const a = ring(HEAD),
          b = [
            [x + 1.4, HEAD + 0.7, hi],
            [x + 1.4, HEAD + 0.7, lo],
            [x - 1.4, HEAD + 0.7, lo],
            [x - 1.4, HEAD + 0.7, hi],
          ];
        for (let j = 0; j < 4; j++) quad4(out, 'tower', a[j], a[(j + 1) % 4], b[(j + 1) % 4], b[j], stoneDark);
      }
      abox(out, 'tower', [x - 1.4, HEAD + (tier ? 0.7 : 0), lo], [x + 1.4, TOP, hi], stone, { bottom: !tier });
      // Saddle: a half drum with ribs that carries the cable.
      const n = tier > 1 ? 8 : tier ? 4 : 2,
        r = 1.15;
      for (let k = 0; k < n; k++) {
        const [g, h] = [(k / n) * Math.PI, ((k + 1) / n) * Math.PI];
        const p = (q, zz) => [x + r * Math.cos(q), TOP + r * 0.85 * Math.sin(q), zz];
        quad4(out, 'cable', p(g, c + 0.55), p(g, c - 0.55), p(h, c - 0.55), p(h, c + 0.55), cream);
        if (tier) for (const e of [-0.55, 0.55]) fan(out, 'cable', e > 0 ? [[x, TOP, c + e], p(g, c + e), p(h, c + e)] : [p(h, c + e), p(g, c + e), [x, TOP, c + e]], cream);
        if (tier > 1 && k % 2) beam(out, 'cable', [x + (r + 0.05) * Math.cos(g), TOP + (r + 0.05) * 0.85 * Math.sin(g), c - 0.62], [x + (r + 0.05) * Math.cos(g), TOP + (r + 0.05) * 0.85 * Math.sin(g), c + 0.62], 0.12, 0.12, cream);
      }
    }
  }
}

const SADDLE = 37.25;
const cableY = (x) => 17 + (SADDLE - 17) * (x / MAIN) ** 2;
function cables(out, tier) {
  const n = [8, 20, 40][tier],
    r = [0.3, 0.24, 0.2][tier],
    sides = [3, 4, 6][tier];
  for (const s of [-1, 1]) {
    const z = s * CABLE;
    const xs = stations(-MAIN, MAIN, (2 * MAIN) / n);
    for (let i = 0; i < n; i++) pipe(out, 'cable', [xs[i], cableY(xs[i]), z], [xs[i + 1], cableY(xs[i + 1]), z], r, cream, sides);
    for (const e of [-1, 1]) {
      const c = centerline(e * SIDE);
      pipe(out, 'cable', [e * MAIN, SADDLE, z], [e * (SIDE + 1), roadLevel(e * SIDE) + 0.7, c + s * (NARROW + 0.9)], r, cream, sides);
    }
    // Pairs of hangers on every clamp, 10.5 m apart.
    for (let i = 1; i < 20; i++) {
      const x = -MAIN + i * 10.5;
      if (tier === 0) {
        if (Math.abs(i - 10) < 3) continue;
        const w = 0.14;
        quad4(out, 'cable', [x - w, roadLevel(x), z], [x + w, roadLevel(x), z], [x + w, cableY(x), z], [x - w, cableY(x), z], cream);
        continue;
      }
      const low = roadLevel(x) + 0.1;
      for (const d of tier > 1 ? [-0.16, 0.16] : [0]) pipe(out, 'cable', [x + d, low, z], [x + d, cableY(x), z], tier > 1 ? 0.045 : 0.09, cream, 3);
      if (tier > 1) abox(out, 'cable', [x - 0.32, cableY(x) - 0.5, z - 0.24], [x + 0.32, cableY(x) + 0.26, z + 0.24], cream);
    }
  }
}

/** Rails, curbs with yellow and black blocks, and lamps. */
function furniture(out, tier) {
  if (tier === 0) return;
  const rails = (xs, off, heights, posts) => {
    for (let i = 0; i + 1 < xs.length; i++)
      for (const h of heights) beam(out, 'cable', beside(xs[i], off, h), beside(xs[i + 1], off, h), 0.07, 0.09, rail);
    if (posts) for (const x of stations(xs[0], xs[xs.length - 1], posts)) beam(out, 'cable', beside(x, off, 0), beside(x, off, heights[0]), 0.09, 0.09, rail);
  };
  const main = stations(-MAIN + 2, MAIN - 2, tier > 1 ? 14.7 : 52);
  for (const s of [-1, 1]) {
    if (tier > 1) {
      rails(main, s * (WIDE - 0.12), [1.3, 0.8, 0.4], 2.9);
      rails(main, s * 7.35, [0.85, 0.5], 4.2);
    } else
      for (const off of [WIDE - 0.12])
        for (let i = 0; i + 1 < main.length; i++) quad4(out, 'cable', beside(main[i], s * off, 0.7), beside(main[i + 1], s * off, 0.7), beside(main[i + 1], s * off, 1.3), beside(main[i], s * off, 1.3), rail);
    for (const e of [-1, 1]) {
      const [a, b] = [e * (MAIN + 2), e * (SIDE - 3.4)].sort((p, q) => p - q);
      if (tier > 1) rails(stations(a, b, 16), s * (NARROW - 0.15), [1.1, 0.7, 0.35], 3.2);
    }
  }
  // Median curb.
  const xs = stations(SOUTH + 2, NORTH - 2, tier > 1 ? 5 : 30);
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    const half = [a, (a + b) / 2, b];
    if (tier === 1) {
      sweep(out, 'cable', [a, b], [[-0.3, 0.06], [0.3, 0.06]], yellow);
      continue;
    }
    sweep(out, 'cable', half.slice(0, 2), [[-0.22, 0], [-0.22, 0.3], [0.22, 0.3], [0.22, 0]], yellow);
    sweep(out, 'cable', half.slice(1), [[-0.22, 0], [-0.22, 0.3], [0.22, 0.3], [0.22, 0]], black);
  }
  // Lamps on both edges.
  for (const s of [-1, 1])
    for (let i = 0; i < 14; i++) {
      const x = -SIDE + 12 + i * 22.4 + (s > 0 ? 0 : 6);
      const off = Math.abs(x) < MAIN ? WIDE - 0.4 : NARROW - 0.35;
      const [a, b] = [beside(x, s * off, 0), beside(x, s * off, 9)];
      if (Math.abs(Math.abs(x) - MAIN) < 3) continue;
      if (tier === 1) {
        if (i % 2) continue;
        pipe(out, 'cable', a, b, 0.11, lampGray, 3);
        continue;
      }
      pipe(out, 'cable', a, b, 0.09, lampGray, 4);
      pipe(out, 'cable', beside(x, s * off, 8.6), beside(x, s * (off - 1.9), 9), 0.05, lampGray, 3);
      const c = beside(x, s * (off - 2.2), 9);
      abox(out, 'cable', [c[0] - 0.16, c[1] - 0.05, c[2] - 0.4], [c[0] + 0.16, c[1] + 0.1, c[2] + 0.4], cream);
    }
}

/** Stairs from the footways at the four corners: out from the deck, then along the bank. */
function stairs(out, tier) {
  if (tier === 0) return;
  for (const e of [-1, 1])
    for (const s of [-1, 1]) {
      const x = e * (MAIN - 3.2),
        y = roadLevel(x) + 0.2;
      const z0 = s * (WIDE - 0.1),
        z1 = s * 18.6;
      const mid = y - 4.4,
        low = e < 0 ? 3.2 : 0;
      const run = (a, b, across) => {
        const lift = (p, k, h = 0) => [p[0] + across[0] * k, p[1] + h, p[2] + across[2] * k];
        for (const k of [-1, 1]) beam(out, 'cable', lift(a, k, -0.15), lift(b, k, -0.15), 0.2, 0.45, cream);
        quad4(out, 'road', lift(a, -1, -0.05), lift(b, -1, -0.05), lift(b, 1, -0.05), lift(a, 1, -0.05), walk);
        if (tier < 2) return;
        for (const k of [-1, 1]) for (const h of [1.05, 0.6]) beam(out, 'cable', lift(a, k, h), lift(b, k, h), 0.06, 0.06, rail);
        const n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.6);
        for (let i = 0; i <= n; i++) {
          const p = a.map((v, c) => v + ((b[c] - v) * i) / n);
          for (const k of [-1, 1]) beam(out, 'cable', lift(p, k, -0.1), lift(p, k, 1.05), 0.06, 0.06, rail);
        }
        const m = Math.round(Math.abs(b[1] - a[1]) / 0.35);
        for (let i = 1; i < m; i++) {
          const p = a.map((v, c) => v + ((b[c] - v) * i) / m);
          const [f, g] = [Math.sign(b[0] - a[0]) * 0.15, Math.sign(b[2] - a[2]) * 0.15];
          const q = (k, w) => [p[0] + f * w + across[0] * k, p[1] + 0.1, p[2] + g * w + across[2] * k];
          quad4(out, 'road', q(-0.9, -1), q(-0.9, 1), q(0.9, 1), q(0.9, -1), walk);
        }
      };
      run([x, y, z0], [x, mid, z1], [1, 0, 0]);
      abox(out, 'road', [x - 1.1, mid - 0.35, Math.min(z1, z1 + s * 2.2)], [x + 1.1, mid, Math.max(z1, z1 + s * 2.2)], walk);
      const zc = z1 + s * 1.1;
      run([x + e * 1.1, mid, zc], [x + e * (1.1 + (mid - low) * 1.9), low, zc], [0, 0, 1]);
      abox(out, 'tower', [x - 0.3, DEEP, zc - 0.3], [x + 0.3, mid - 0.35, zc + 0.3], stone, { bottom: false });
    }
}

function build(out, tier) {
  deck(out, tier);
  ramps(out, tier);
  towers(out, tier);
  cables(out, tier);
  furniture(out, tier);
  stairs(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
