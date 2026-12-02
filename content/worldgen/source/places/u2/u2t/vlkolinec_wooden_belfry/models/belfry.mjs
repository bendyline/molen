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
  rubble: 'aba999',
  rubbleLight: 'bcb8a5',
  oldLog: '53483b',
  knot: '695c4d',
  oldBoard: '807773',
  darkerBoard: '766e67',
  frame: '68594c',
  newWood: 'c6ad97',
  shingleLight: 'd1b8a1',
  shingleDeep: 'baa08e',
  shingleEdges: '8c7462',
  cross: 'a08670',
  metal: '675b43',
});
export const surfaces = {
  rock: surface('foundation', 'stone_limestone_weathered', 0.99),
  timber: surface('wall', 'wood_log', 0.98),
  boards: surface('wall', 'wood_vertical', 0.96),
  shingle: surface('roof', 'shingle_cedar', 0.95),
  posts: surface('trim', 'wood_plain', 0.94),
  bronze: surface('trim', 'metal_bronze_cast', 0.66, 0.7),
};
const width = site.dimensions[0] / 2;
const depth = site.dimensions[1] / 2;
const datum = site.foundationTop;
const point = ([x, y, z]) => [
  x * site.east[0] + z * site.south[0],
  y + datum,
  x * site.east[1] + z * site.south[1],
];
const corners = (left, right, north, south) => [
  [left, south],
  [right, south],
  [right, north],
  [left, north],
];
const slabRing = (left, right, north, south, y) =>
  corners(left, right, north, south).map(([x, z]) => point([x, y, z]));
const ring = (w, d, y) => slabRing(-w, w, -d, d, y);
const block = (out, slot, x, X, z, Z, y, Y, tint) =>
  loft(out, slot, [slabRing(x, X, z, Z, y), slabRing(x, X, z, Z, Y)], tint);
const normal = ([x, y, z]) => [
  x * site.east[0] + z * site.south[0],
  y,
  x * site.east[1] + z * site.south[1],
];
const outward = [
  [0, 0, 1],
  [1, 0, 0],
  [0, 0, -1],
  [-1, 0, 0],
].map(normal);
const up = [0, 1, 0];

function footing(out, tier) {
  const rim = ring(width + 0.015, depth + 0.015, 0);
  const bottom = corners(-width - 0.02, width + 0.02, -depth - 0.02, depth + 0.02).map(
    ([x, z], i) => point([x, site.foundationBottom[i] - datum, z]),
  );
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, 'rock', [bottom[i], bottom[j], rim[j], rim[i]], outward[i], color.rubble);
    if (tier < 2) continue;
    for (let k = 0; k < 5; k++) {
      const t = k / 5 + (i % 2) * 0.018;
      const middle = bottom[i].map((value, axis) => mix(value, bottom[j][axis], t + 0.1));
      const h = Math.min(
        rim[i][1] - 0.02,
        Math.max(middle[1] + 0.14, datum - 0.23 - (k % 2) * 0.17),
      );
      const [x, , z] = middle;
      const lo = [x - 0.12 * outward[i][2], h - 0.094, z + 0.12 * outward[i][0]];
      const hi = [x + 0.12 * outward[i][2], h + 0.07, z - 0.12 * outward[i][0]];
      const shift = (p, k) => p.map((v, axis) => v + outward[i][axis] * k);
      face(
        out,
        'rock',
        [
          shift(lo, 0.022),
          shift([hi[0], lo[1] + 0.024, hi[2]], 0.031),
          shift(hi, 0.026),
          shift([lo[0], hi[1] - 0.026, lo[2]], 0.018),
        ],
        outward[i],
        color.rubbleLight,
      );
    }
  }
  face(out, 'rock', rim, up, color.rubbleLight);
}

function frame(out, tier) {
  const offset = 0.058;
  if (tier === 0) block(out, 'timber', -width, width, -depth, depth, -0.015, 0.91, color.oldLog);
  else
    for (let course = 0; course < 5; course++) {
      const y = course * 0.181 + 0.009;
      const h = 0.18;
      const tint = course % 3 === 1 ? color.knot : color.oldLog;
      const dim = course % 2 === 0 ? offset : 0.012;
      for (const side of [-1, 1]) {
        const z = side * (depth - 0.125);
        block(out, 'timber', -width - dim, width + dim, z - 0.103, z + 0.103, y, y + h, tint);
        const x = side * (width - 0.129);
        block(
          out,
          'timber',
          x - 0.102,
          x + 0.102,
          -depth - offset + dim,
          depth + offset - dim,
          y + 0.014,
          y + h + 0.014,
          tint,
        );
      }
      if (tier >= 2)
        block(
          out,
          'timber',
          -width + 0.17,
          width - 0.17,
          -depth + 0.17,
          depth - 0.17,
          y - 0.012,
          y + 0.045,
          color.oldLog,
        );
    }
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const px = x * 0.984,
        pz = z * 0.829;
      block(out, 'posts', px - 0.091, px + 0.091, pz - 0.09, pz + 0.09, 2.86, 4.973, color.frame);
    }
}

function sheathing(out, tier) {
  const halfWidth = 1.116,
    halfDepth = 0.982;
  const tint = (i) => (i % 4 === 2 ? color.darkerBoard : color.oldBoard);
  const rows = tier < 2 ? 1 : tier === 2 ? 8 : 14;
  const board = slabRing(-halfWidth, halfWidth, -halfDepth, halfDepth, 2.93);
  const cap = slabRing(-halfWidth, halfWidth, -halfDepth, halfDepth, 3.91);
  if (tier >= 2)
    block(
      out,
      'boards',
      -halfWidth + 0.012,
      halfWidth - 0.012,
      -halfDepth + 0.012,
      halfDepth - 0.012,
      2.932,
      3.9,
      color.darkerBoard,
    );
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    for (let k = 0; k < rows; k++) {
      const a = (k + 0.028) / rows,
        b = (k + 0.972) / rows;
      const along = (ring, t) => ring[i].map((v, axis) => mix(v, ring[j][axis], t));
      face(
        out,
        'boards',
        [along(board, a), along(board, b), along(cap, b), along(cap, a)],
        outward[i],
        tint(k + i * 3),
      );
    }
  }
  block(out, 'posts', -1.09, 1.09, -0.945, 0.945, 3.81, 3.91, color.frame);
}

function shingleCourse(out, tier, radii, yLow, yHigh, count) {
  for (let row = 0; row < count; row++) {
    const start = row / count,
      end = (row + 1) / count;
    const laps = tier === 0 ? 0 : 0.029;
    const low = radii(start).map((r) => r + laps);
    const high = radii(end);
    const a = ring(...low, mix(yLow, yHigh, start));
    const b = ring(...high, mix(yLow, yHigh, end));
    const hue =
      row % 4 === 1 ? color.shingleLight : row % 4 === 3 ? color.shingleDeep : color.newWood;
    loft(out, 'shingle', [a, b], hue, { cap: false });
    if (tier >= 1) {
      const bottom = ring(...radii(start), mix(yLow, yHigh, start));
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        face(out, 'shingle', [a[j], a[i], bottom[i], bottom[j]], [0, -1, 0], color.shingleEdges);
      }
    }
  }
}

function roof(out, tier) {
  const skirt = (t) => [mix(1.735, 1.115, t), mix(1.5, 0.982, t)];
  shingleCourse(out, tier, skirt, 0.91, 2.95, tier === 0 ? 2 : 6);
  const cone = (t) => [mix(1.476, 0.036, t), mix(1.285, 0.036, t)];
  shingleCourse(out, tier, cone, 4.91, 6.31, tier === 0 ? 3 : 6);
  const bottom = ring(...cone(0), 4.902);
  face(out, 'posts', [...bottom].reverse(), [0, -1, 0], color.frame);
  block(out, 'posts', -0.053, 0.053, -0.043, 0.043, 6.26, 7.01, color.cross);
  block(out, 'posts', -0.237, 0.235, -0.04, 0.04, 6.743, 6.828, color.cross);
}

function details(out, tier) {
  const n = tier < 2 ? 8 : 14;
  const ringOfBell = (r, y) =>
    Array.from({ length: n }, (_, i) => {
      const angle = (-i / n) * Math.PI * 2;
      return point([r * Math.cos(angle), y, r * Math.sin(angle)]);
    });
  loft(
    out,
    'bronze',
    [
      [0.273, 4.251],
      [0.244, 4.302],
      [0.199, 4.45],
      [0.126, 4.626],
      [0.065, 4.678],
    ].map(([r, y]) => ringOfBell(r, y)),
    color.metal,
  );
  block(out, 'posts', -0.98, 0.98, -0.075, 0.075, 4.668, 4.813, color.frame);
  block(out, 'bronze', -0.036, 0.036, -0.036, 0.036, 4.185, 4.285, color.metal);
  const tint = tier === 0 ? color.oldBoard : color.oldLog;
  block(out, 'boards', -0.32, 0.35, -depth - 0.219, -depth - 0.189, 0.59, 2.25, tint);
  for (const x of [-0.37, 0.38])
    block(
      out,
      'posts',
      x - 0.033,
      x + 0.033,
      -depth - 0.28,
      -depth - 0.183,
      0.51,
      2.32,
      color.frame,
    );
  const hood = (w, y, z) => [point([-w, y, z]), point([w, y, z])];
  const [a, b] = hood(0.455, 2.27, -depth - 0.46),
    [c, d] = hood(0.455, 2.43, -depth - 0.32),
    [e, f] = hood(0.431, 2.56, -depth - 0.13);
  face(out, 'shingle', [a, b, d, c], up, color.newWood);
  face(out, 'shingle', [c, d, f, e], up, color.shingleLight);
  if (tier >= 2) {
    block(out, 'bronze', 0.249, 0.28, -depth - 0.239, -depth - 0.21, 1.28, 1.352, color.metal);
    block(out, 'boards', -0.24, 0.08, depth + 0.041, depth + 0.063, 0.495, 0.81, color.frame);
  }
}

function build(out, tier) {
  footing(out, tier);
  frame(out, tier);
  sheathing(out, tier);
  roof(out, tier);
  details(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
