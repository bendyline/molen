import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

const color = palette({
  stone: 'aaa69c',
  exposedStone: 'b9b5aa',
  wood: '49413d',
  darkWood: '3c3633',
  warmWood: '57504b',
  door: '57453d',
  shingle: '817e80',
  silver: '918f90',
  faded: '888689',
  roofSeam: '555157',
  wheel: '6c6255',
  iron: '504841',
  plaque: 'ad875f',
  smallSign: 'c4b89a',
});
export const surfaces = {
  stone: surface('foundation', 'stone_limestone_weathered', 0.99),
  siding: surface('wall', 'wood_vertical', 0.97),
  roof: surface('roof', 'wood_plain', 0.96),
  trim: surface('trim', 'wood_plain', 0.95),
  iron: surface('trim', 'metal_bronze_cast', 0.86, 0.45),
};

const [width, depth] = site.dimensions.map((value) => value / 2);
const transform = ([x, y, z]) => [
  x * site.east[0] + z * site.south[0],
  y,
  x * site.east[1] + z * site.south[1],
];
const point = ([x, y, z]) => transform([x, y + site.foundationTop, z]);
const perimeter = (left, right, north, south, y) => [
  [left, y, south],
  [right, y, south],
  [right, y, north],
  [left, y, north],
];
const rectangle = (x, z, y) => perimeter(-x, x, -z, z, y);
const box = (out, slot, left, right, north, south, bottom, top, tint) =>
  loft(
    out,
    slot,
    [perimeter(left, right, north, south, bottom), perimeter(left, right, north, south, top)].map(
      (ring) => ring.map(point),
    ),
    tint,
  );
const panel = (out, slot, vertices, normal, tint) =>
  face(out, slot, vertices.map(point), transform(normal), tint);
const outward = [
  [0, 0, 1],
  [1, 0, 0],
  [0, 0, -1],
  [-1, 0, 0],
];
const interpolate = (from, to, t) => from.map((value, index) => mix(value, to[index], t));

function masonry(out, tier) {
  const boundary = rectangle(width, depth, 0);
  const bottom = boundary.map(([x, , z], i) => transform([x, site.foundationBottom[i], z]));
  loft(out, 'stone', [bottom, boundary.map(point)], color.stone);
  if (tier >= 2) {
    for (let i = 0; i < boundary.length; i++) {
      const end = boundary[(i + 1) % boundary.length];
      const normal = outward[i];
      for (let stone = 0; stone < 8; stone++) {
        const a = interpolate(boundary[i], end, (stone + 0.08) / 8);
        const b = interpolate(boundary[i], end, (stone + 0.92) / 8);
        const facePoint = ([x, , z], y) => [x + normal[0] * 0.009, y, z + normal[2] * 0.009];
        panel(
          out,
          'stone',
          [facePoint(a, -0.128), facePoint(b, -0.137), facePoint(b, -0.038), facePoint(a, -0.024)],
          normal,
          stone % 3 === 1 ? color.exposedStone : color.stone,
        );
      }
    }
  }
}

function enclosure(out, tier) {
  const x = width - 0.045;
  const z = depth - 0.047;
  const top = 1.99;
  box(out, 'siding', -x, x, -z, z, 0, top, color.wood);
  if (tier > 0) {
    const walls = rectangle(x + 0.011, z + 0.011, 0.1);
    for (let side = 0; side < 4; side++) {
      const end = walls[(side + 1) % walls.length];
      const columns = tier === 1 ? 6 : side % 2 ? 22 : 18;
      for (let i = 0; i < columns; i++) {
        const a = interpolate(walls[side], end, (i + 0.05) / columns);
        const b = interpolate(walls[side], end, (i + 0.95) / columns);
        const hue = [color.wood, color.warmWood, color.wood, color.darkWood][(i + side * 3) % 4];
        panel(out, 'siding', [a, b, [b[0], top, b[2]], [a[0], top, a[2]]], outward[side], hue);
      }
    }
  }
  box(out, 'trim', -x - 0.035, x + 0.035, -z - 0.035, z + 0.035, 0.015, 0.16, color.darkWood);
  box(out, 'trim', -x - 0.046, x + 0.046, -z - 0.046, z + 0.046, 1.92, 2.05, color.darkWood);
  box(out, 'siding', x + 0.012, x + 0.031, -0.39, 0.59, 0.11, 1.81, color.darkWood);
  box(out, 'siding', x + 0.031, x + 0.05, -0.348, 0.55, 0.136, 1.78, color.door);
  box(out, 'trim', x + 0.048, x + 0.065, -0.22, 0.18, 1.2, 1.54, color.plaque);
  box(out, 'trim', x + 0.031, x + 0.042, 0.823, 0.934, 1.243, 1.45, color.smallSign);
  if (tier > 1) {
    for (let i = 1; i < 7; i++) {
      const z = mix(-0.348, 0.55, i / 7);
      box(out, 'siding', x + 0.05, x + 0.051, z - 0.004, z + 0.004, 0.158, 1.76, color.darkWood);
    }
    for (const y of [0.38, 1.52]) {
      box(out, 'iron', x + 0.048, x + 0.072, -0.365, -0.278, y, y + 0.038, color.iron);
    }
    box(out, 'iron', x + 0.05, x + 0.095, 0.419, 0.474, 0.876, 0.946, color.iron);
  }
}

function shingles(out, tier) {
  const base = [width + 0.18, depth + 0.18];
  const y = (t) => mix(2.045, 3.54, t);
  const profile = (t, lap) =>
    rectangle(mix(base[0], 0.03, t) + lap, mix(base[1], 0.105, t) + lap, y(t));
  const edges = [0, 0.35, 0.62, 0.83, 1];
  for (let course = 0; course < 4; course++) {
    const lower = profile(edges[course], course === 0 ? 0 : 0.047);
    const upper = profile(edges[course + 1], 0);
    for (let side = 0; side < 4; side++) {
      const next = (side + 1) % 4;
      panel(
        out,
        'roof',
        [lower[side], lower[next], upper[next], upper[side]],
        outward[side],
        color.roofSeam,
      );
      const count =
        tier < 2 ? (tier === 1 ? 5 : 1) : Math.ceil((1 - edges[course]) * (tier === 2 ? 18 : 29));
      const tints = [color.shingle, color.faded, color.shingle, color.silver, color.faded];
      for (let i = 0; i < count; i++) {
        const start = (i + 0.038) / count;
        const end = (i + 0.962) / count;
        const tile = [
          interpolate(lower[side], lower[next], start),
          interpolate(lower[side], lower[next], end),
          interpolate(upper[side], upper[next], end),
          interpolate(upper[side], upper[next], start),
        ].map(([x, y, z]) => [
          x + outward[side][0] * 0.004,
          y + 0.004,
          z + outward[side][2] * 0.004,
        ]);
        panel(out, 'roof', tile, outward[side], tints[(i + side + course * 2) % tints.length]);
      }
      if (course) {
        const under = profile(edges[course], 0);
        panel(
          out,
          'roof',
          [under[side], under[next], lower[next], lower[side]],
          [0, -1, 0],
          color.roofSeam,
        );
      }
    }
  }
  panel(out, 'roof', profile(1, 0), [0, 1, 0], color.shingle);
  panel(out, 'trim', profile(0, 0), [0, -1, 0], color.darkWood);
  box(out, 'trim', -0.047, 0.047, -0.052, 0.052, 3.524, 3.946, color.darkWood);
  box(out, 'trim', -0.171, 0.171, -0.042, 0.042, 3.78, 3.851, color.darkWood);
}

function windlass(out, tier) {
  const centerX = 0.14;
  const centerY = 1.01;
  const front = -depth - 0.142;
  const back = -depth - 0.056;
  const count = [10, 16, 24, 32][tier];
  const ring = (angle, radius, z) => [
    centerX + Math.cos(angle) * radius,
    centerY + Math.sin(angle) * radius,
    z,
  ];
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count;
    const b = (Math.PI * 2 * (i + 1)) / count;
    for (const z of [front, back]) {
      panel(
        out,
        'trim',
        [ring(a, 0.59, z), ring(b, 0.59, z), ring(b, 0.517, z), ring(a, 0.517, z)],
        [0, 0, z === front ? -1 : 1],
        color.wheel,
      );
    }
    for (const [radius, sign] of [
      [0.59, 1],
      [0.517, -1],
    ]) {
      panel(
        out,
        'trim',
        [
          ring(a, radius, back),
          ring(b, radius, back),
          ring(b, radius, front),
          ring(a, radius, front),
        ],
        [Math.cos((a + b) / 2) * sign, Math.sin((a + b) / 2) * sign, 0],
        color.wheel,
      );
    }
  }
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    panel(
      out,
      'trim',
      [
        ring(angle - 0.29, 0.093, front),
        ring(angle - 0.06, 0.55, front),
        ring(angle + 0.06, 0.55, front),
        ring(angle + 0.29, 0.093, front),
      ],
      [0, 0, -1],
      color.wheel,
    );
    if (tier > 1) {
      panel(
        out,
        'trim',
        [
          ring(angle - 0.29, 0.093, back),
          ring(angle - 0.06, 0.55, back),
          ring(angle + 0.06, 0.55, back),
          ring(angle + 0.29, 0.093, back),
        ],
        [0, 0, 1],
        color.wheel,
      );
    }
  }
  box(
    out,
    'trim',
    centerX - 0.105,
    centerX + 0.105,
    front - 0.013,
    -depth + 0.065,
    centerY - 0.108,
    centerY + 0.108,
    color.wheel,
  );
  box(
    out,
    'iron',
    centerX - 0.039,
    centerX + 0.039,
    front - 0.04,
    front - 0.01,
    centerY - 0.041,
    centerY + 0.041,
    color.iron,
  );
}

function build(out, tier) {
  masonry(out, tier);
  enclosure(out, tier);
  shingles(out, tier);
  windlass(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
