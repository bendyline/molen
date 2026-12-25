/**
 * The great wheel of Mellat Park, Mashhad: a thin net of dark red spokes and rings with 56 cabins standing
 * outside the rim, on two tan towers that lean outward, and a mast on the hub that reaches above the wheel.
 * The wheel turns in the X-Y plane; +Z is the east side with the mast, toward the eye-shaped pool. Meters,
 * y = 0 at the ground. Sizes were measured on one photograph (Ehsan Abedin, CC BY 3.0) whose camera was
 * solved from the mapped outline of that pool, and set so that the mast ends near the published 80 m.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  chamferedRectangle,
  loft,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  net: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.15 },
  tower: { slot: 'wall', graph: 'metal_painted', roughness: 0.66, metallic: 0.12 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  cabin: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'Cabin paint',
    roughness: 0.6,
    metallic: 0.05,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#aebfc4',
    name: 'Cabin glazing',
    roughness: 0.3,
    metallic: 0.1,
  },
};
const red = rgb('8c3f3b'),
  brightRed = rgb('a8322f'),
  tan = rgb('ad8d5e'),
  gray = rgb('7b7d7a'),
  concrete = rgb('b3aea2'),
  white = rgb('ffffff'),
  frame = rgb('d9ddda'),
  roof = rgb('555956'),
  blue = rgb('6898ae'),
  orange = rgb('b8623f'),
  farBlue = rgb('c9dce2'),
  farOrange = rgb('e2bba3');

const HUB = 39.7,
  CABIN = 33.8,
  CABINS = 56;
/** Radii of the six rings of the net, from the rim inward. */
const RINGS = [31.1, 26.5, 22.6, 17.3, 11.7, 6.5];
/** The two layers of the net stand wide apart at the hub and close together at the rim. */
const depth = (r) => 1.95 - 0.0355 * r;
const turn = (i, n) => (2 * Math.PI * i) / n;
const node = (a, r, z = 0) => [r * Math.cos(a), HUB + r * Math.sin(a), z];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** A thin three-sided bar without end faces. */
function bar(out, slot, a, b, width, color) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const across = normalize(cross(axis, Math.abs(axis[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0]));
  const other = cross(axis, across);
  const ring = (center) =>
    [0.5, 2.594, 4.689].map((t) =>
      center.map(
        (v, i) => v + 0.577 * width * (across[i] * Math.cos(t) + other[i] * Math.sin(t)),
      ),
    );
  loft(out, slot, [ring(a), ring(b)], color, { cap: false });
}
function circle(out, r, z, n, width) {
  for (let i = 0; i < n; i++)
    bar(out, 'net', node(turn(i, n), r, z), node(turn(i + 1, n), r, z), width, red);
}

/** Spokes, rings and braces of one layer: 28 spokes start at the hub, each forks into three at the fourth ring. */
function layer(out, side, tier) {
  const z = (r) => side * (tier === 0 ? 0 : depth(r));
  const [thin, thick] = [
    [0.4, 0.5],
    [0.24, 0.32],
    [0.17, 0.26],
  ][tier];
  const [rim, second, third, fork, inner, small] = RINGS;
  circle(out, rim, z(rim), tier === 2 ? CABINS : 28, thick);
  if (tier === 2) {
    circle(out, second, z(second), CABINS, thin);
    circle(out, small, z(small), 28, thin);
  }
  if (tier === 2) {
    circle(out, third, z(third), CABINS, thin);
    circle(out, fork, z(fork), 28, thin);
    circle(out, inner, z(inner), 28, thin);
  } else if (side >= 0) {
    circle(out, third, 0, tier ? 28 : 14, thin);
    circle(out, fork, 0, tier ? 28 : 14, thin);
  }
  if (tier === 0) {
    for (let i = 0; i < 14; i++)
      bar(out, 'net', node(turn(i, 28), rim, 0), node(turn(i, 28) + Math.PI, rim, 0), thin, red);
    return;
  }
  for (let i = 0; i < 28; i++) {
    const a = turn(i, 28),
      half = turn(0.5, 28);
    bar(out, 'net', node(a, 1.1, z(1.1)), node(a, rim, z(rim)), thin, red);
    if (tier === 1 && side < 0) continue;
    const mid = (r) => (tier === 2 ? z(r) : 0);
    bar(out, 'net', node(a + half, third, mid(third)), node(a + half, rim, mid(rim)), thin, red);
    for (const s of [-1, 1])
      bar(out, 'net', node(a, fork, mid(fork)), node(a + s * half, third, mid(third)), thin, red);
  }
}

/** One cabin, upright whatever its place on the wheel, held by arms from both layers of the net. */
function cabin(out, i, tier) {
  const a = turn(i, CABINS);
  const [x, y] = node(a, CABIN);
  const second = i >= 28 && i < 42;
  const paint = tier === 0 ? (second ? farOrange : farBlue) : second ? orange : blue;
  if (tier === 0) {
    const plan = (h, w) => [
      [x - w, h, -0.8],
      [x, h, 1.15],
      [x + w, h, -0.8],
    ];
    loft(out, 'cabin', [plan(y - 1.2, 1.2), plan(y + 1.2, 1.2)], paint);
    return;
  }
  if (tier === 1) {
    bar(out, 'net', node(a, RINGS[0]), [x, y, 0], 0.3, red);
    const plan = (h, w) => [
      [x - w, y + h, -w],
      [x - w, y + h, w],
      [x + w, y + h, w],
      [x + w, y + h, -w],
    ];
    loft(out, 'cabin', [plan(-1.2, 0.9), plan(-0.2, 1.05)], paint, { cap: false });
    fan(out, 'cabin', plan(-1.2, 0.9).reverse(), paint);
    loft(out, 'glass', [plan(-0.2, 0.99), plan(0.8, 0.99)], white, { cap: false });
    loft(out, 'cabin', [plan(0.8, 1.05), plan(1.2, 0.75)], roof, { cap: false });
    fan(out, 'cabin', plan(1.2, 0.75), roof);
    return;
  }
  for (const s of [-1, 1])
    bar(out, 'net', node(a, RINGS[0], s * depth(RINGS[0])), [x, y + 0.1, s * 1.12], 0.15, red);
  const plan = (h, w) => chamferedRectangle(x, y + h, 0, w, w, 0.36);
  loft(out, 'cabin', [plan(-1.25, 1.6), plan(-1, 2.04), plan(-0.2, 2.1)], paint);
  loft(out, 'glass', [plan(-0.2, 1.98), plan(0.78, 1.98)], white, { cap: false });
  loft(out, 'cabin', [plan(0.78, 2.14), plan(0.95, 2.14), plan(1.25, 1.3)], roof);
  for (const [dx, dz] of [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ])
    bar(
      out,
      'cabin',
      [x + dx, y - 0.25, dz],
      [x + dx, y + 0.82, dz],
      0.15,
      frame,
    );
  // The pin through the cabin on which it hangs level.
  beam(out, 'net', [x, y + 0.1, -1.2], [x, y + 0.1, 1.2], 0.22, 0.22, red);
}

/** A tower on one side: two frames of two legs each, one behind the other, leaning away from the wheel. */
function tower(out, side, tier) {
  const top = HUB - 1.6;
  const at = (s, k, y) => {
    const drop = top - y;
    return [s * (1.2 + 0.236 * drop), y, side * ((k ? 6 : 2.9) + 0.377 * drop)];
  };
  const width = [1.1, 0.95, 0.95][tier];
  for (const k of [0, 1])
    for (const s of [-1, 1]) {
      const [a, b] = [at(s, k, tier === 2 ? 0.5 : -1.2), at(s, k, top + 0.1)];
      if (tier === 0) bar(out, 'tower', a, b, width * 1.2, tan);
      else beam(out, 'tower', a, b, width, width, tan);
      if (tier !== 2) continue;
      const [x, , z] = at(s, k, 0);
      box(out, 'base', [x - 1.5, -1.2, z - 1.5], [x + 1.5, 0.75, z + 1.5], concrete);
    }
  box(
    out,
    'tower',
    [-1.9, top, side > 0 ? 2.3 : -6.7],
    [1.9, HUB - 0.35, side > 0 ? 6.7 : -2.3],
    gray,
  );
  if (tier === 0) return;
  const levels = tier === 2 ? [HUB - 5, HUB - 15, HUB - 25] : [HUB - 15, HUB - 25];
  const w = tier === 2 ? 0.3 : 0.4;
  levels.forEach((y, i) => {
    for (const k of [0, 1]) bar(out, 'net', at(-1, k, y), at(1, k, y), w, red);
    for (const s of [-1, 1]) bar(out, 'net', at(s, 0, y), at(s, 1, y), w, red);
    if (tier === 2 && i > 0) {
      const low = i === 1 ? levels[2] : 1.2;
      for (const k of [0, 1])
        for (const s of [-1, 1]) bar(out, 'net', at(s, k, y), at(-s, k, low), 0.24, red);
    }
  });
}

/** The axle and the mast that stands on its east bearing and carries a small cross-arm and a rod. */
function hub(out, tier) {
  const n = tier === 2 ? 16 : tier === 1 ? 8 : 6;
  const ring = (r, z) =>
    Array.from({ length: n }, (_, i) => [
      r * Math.cos(turn(i, n)),
      HUB + 0.35 + r * Math.sin(turn(i, n)) - 0.35,
      z,
    ]);
  loft(out, 'net', [ring(0.75, -6.4), ring(0.75, 6.4)], gray);
  if (tier !== 0)
    for (const s of [-1, 1])
      loft(out, 'net', [ring(1.5, s * 1.95 - 0.16), ring(1.5, s * 1.95 + 0.16)], gray);
  const z = 4.4,
    mast = (y0, y1, w, color) =>
      tier === 0
        ? bar(out, 'net', [0, y0, z], [0, y1, z], w * 1.5, color)
        : beam(out, 'net', [0, y0, z], [0, y1, z], w, w, color);
  if (tier === 0) {
    mast(HUB, 76, 0.4, gray);
    return;
  }
  mast(HUB - 0.4, 47.5, 0.62, brightRed);
  mast(47.5, 60.5, 0.5, gray);
  mast(60.5, 74, 0.36, brightRed);
  mast(74, 78.6, 0.16, gray);
  box(out, 'net', [-1.4, 62.8, z - 0.28], [1.4, 63.2, z + 0.28], brightRed);
}

/** The boarding deck under the lowest cabins with a stair on the east side. */
function deck(out, tier) {
  const [x, z, y] = [10, 4.2, 4.15];
  if (tier === 0) {
    box(out, 'base', [-x, -1.2, -z], [x, y, z], concrete);
    return;
  }
  box(out, 'base', [-x, y - 0.35, -z], [x, y, z], concrete);
  for (const px of tier === 2 ? [-9.2, -3.1, 3.1, 9.2] : [-9.2, 9.2])
    for (const pz of [-3.6, 3.6])
      box(out, 'base', [px - 0.3, -1.2, pz - 0.3], [px + 0.3, y - 0.35, pz + 0.3], concrete);
  const n = tier === 2 ? 14 : 4;
  for (let i = 0; i < n; i++) {
    const [z0, high] = [z + (i * 7) / n, y - ((i + 1) * y) / (n + 1)];
    box(out, 'base', [-2.4, i === n - 1 ? -1.2 : Math.max(0, high - 0.9), z0], [2.4, high, z0 + 7 / n], concrete);
  }
  const rail = (a, b) => {
    const up = (p, h) => [p[0], p[1] + h, p[2]];
    bar(out, 'net', up(a, 1.05), up(b, 1.05), 0.12, red);
    if (tier !== 2) return;
    bar(out, 'net', up(a, 0.55), up(b, 0.55), 0.08, red);
    const m = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 2));
    for (let i = 0; i <= m; i++) {
      const p = a.map((v, j) => v + ((b[j] - v) * i) / m);
      bar(out, 'net', p, up(p, 1.05), 0.09, red);
    }
  };
  const [rx, rz] = [x - 0.12, z - 0.12];
  rail([-rx, y, -rz], [rx, y, -rz]);
  for (const s of [-1, 1]) {
    rail([s * rx, y, -rz], [s * rx, y, rz]);
    rail([s * 2.45, y, rz], [s * rx, y, rz]);
    rail([s * 2.3, y, z], [s * 2.3, 0.35, z + 6.8]);
  }
}

function wheel(out, tier) {
  for (const side of tier === 0 ? [0] : [-1, 1]) layer(out, side, tier);
  if (tier === 2)
    for (let i = 0; i < CABINS; i++) {
      const r = RINGS[0];
      bar(out, 'net', node(turn(i, CABINS), r, -depth(r)), node(turn(i, CABINS), r, depth(r)), 0.16, red);
      const s = i % 2 ? 1 : -1;
      bar(
        out,
        'net',
        node(turn(i, CABINS), r, s * depth(r)),
        node(turn(i + 1, CABINS), r, -s * depth(r)),
        0.13,
        red,
      );
    }
  for (let i = 0; i < CABINS; i++) cabin(out, i, tier);
  for (const side of [-1, 1]) tower(out, side, tier);
  hub(out, tier);
  deck(out, tier);
}
export const buildModel = (out) => wheel(out, 2);
export const buildDistrict = (out) => wheel(out, 1);
export const buildSkyline = (out) => wheel(out, 0);
