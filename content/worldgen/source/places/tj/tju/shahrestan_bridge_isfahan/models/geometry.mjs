import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { axisZ, deckY, ends, northLanding, pedestalY, planeBend } from './plan.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  rubble: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'brick_stack', roughness: 0.91 },
  paved: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
};
const brick = rgb('af8e69');
const rubble = rgb('a4987c');
const trim = rgb('a3825c');
const pavers = rgb('b7a78a');
const bodyHalf = 2.44;
const headX = [35.55, 52.03];
const total = ends[1] - ends[0];
const archPitch = (total - 3.0) / 13;
const positions = Array.from({ length: 13 }, (_, i) => ends[0] + 1.5 + i * archPitch);
const halfOpen = (i) => ([0, 12].includes(i) ? 1.75 : i % 4 === 0 ? 2.14 : 2.48);

function point(x, relativeY, z) {
  return [x, deckY(x) + relativeY, axisZ(x) + z];
}
function rectangle(out, slot, a, b, y1, y2, z0, z1, color, cap = true) {
  const height = (y, x) => (typeof y === 'function' ? y(x) : y);
  const a0 = height(y1, a);
  const b0 = height(y1, b);
  const a1 = height(y2, a);
  const b1 = height(y2, b);
  const A = point(a, a0, z0),
    B = point(b, b0, z0),
    C = point(b, b0, z1),
    D = point(a, a0, z1);
  const E = point(a, a1, z0),
    F = point(b, b1, z0),
    G = point(b, b1, z1),
    H = point(a, a1, z1);
  for (const [v, n] of [
    [
      [E, H, G, F],
      [0, 1, 0],
    ],
    [
      [A, B, C, D],
      [0, -1, 0],
    ],
    [
      [D, C, G, H],
      [0, 0, 1],
    ],
    [
      [B, A, E, F],
      [0, 0, -1],
    ],
  ])
    quad(out, slot, v, n, color);
  if (cap) {
    quad(out, slot, [A, D, H, E], [-1, 0, 0], color);
    quad(out, slot, [C, B, F, G], [1, 0, 0], color);
  }
}
function elevation(out, slot, a, b, ya, yb, ta, tb, z, sign, color) {
  quad(
    out,
    slot,
    [point(a, ya, z), point(b, yb, z), point(b, tb, z), point(a, ta, z)],
    [0, 0, sign],
    color,
  );
}
function archProfile(u, half, rise) {
  const offset = (rise * rise - half * half) / (2 * half);
  const radius = half + offset;
  const distance = Math.abs(u) + offset;
  return Math.sqrt(Math.max(0, radius * radius - distance * distance));
}
function facadeArch(out, x, half, spring, crown, top, sections, tier) {
  const interval = (2 * half) / sections;
  for (let k = 0; k < sections; k++) {
    const a = -half + k * interval;
    const b = a + interval;
    const xa = x + a;
    const xb = x + b;
    const ya = spring + archProfile(a, half, crown - spring);
    const yb = spring + archProfile(b, half, crown - spring);
    const trimWidth = tier > 1 ? 0.16 : 0;
    for (const sign of [-1, 1]) {
      const z = sign * bodyHalf;
      if (trimWidth)
        elevation(out, 'trim', xa, xb, ya, yb, ya + trimWidth, yb + trimWidth, z, sign, trim);
      elevation(out, 'brick', xa, xb, ya + trimWidth, yb + trimWidth, top, top, z, sign, brick);
    }
    if (tier) {
      quad(
        out,
        'brick',
        [
          point(xa, ya, -bodyHalf),
          point(xb, yb, -bodyHalf),
          point(xb, yb, bodyHalf),
          point(xa, ya, bodyHalf),
        ],
        [0, -1, 0],
        brick,
      );
    }
  }
}
function arches(out, tier) {
  let previous = ends[0];
  for (const [i, start] of positions.entries()) {
    const midpoint = start + archPitch / 2;
    const half = halfOpen(i);
    const a = midpoint - half;
    const b = midpoint + half;
    const pocket = i >= 2 && i <= 9;
    const low = i === 0 || i === 12;
    const spring = low ? -3.44 : -4.5;
    const crown = i === 0 ? -0.67 : i === 12 ? -1.0 : -0.78 - (i % 4) * 0.11;
    if (pocket) {
      const pier = (previous + a) / 2;
      const vent = 0.61;
      const ventSpring = -1.95;
      const ventCrown = -0.59;
      rectangle(out, 'rubble', previous, a, pedestalY, ventSpring, -bodyHalf, bodyHalf, rubble);
      rectangle(out, 'brick', previous, pier - vent, ventSpring, -0.24, -bodyHalf, bodyHalf, brick);
      rectangle(out, 'brick', pier + vent, a, ventSpring, -0.24, -bodyHalf, bodyHalf, brick);
      facadeArch(out, pier, vent, ventSpring, ventCrown, -0.24, [2, 4, 6, 8][tier], tier);
    } else
      rectangle(
        out,
        'rubble',
        previous,
        a,
        pedestalY,
        -0.24,
        -bodyHalf,
        bodyHalf,
        rubble,
        tier > 0,
      );
    facadeArch(out, midpoint, half, spring, crown, -0.24, [4, 6, 10, 14][tier], tier);
    previous = b;
  }
  rectangle(out, 'rubble', previous, ends[1], pedestalY, -0.24, -bodyHalf, bodyHalf, rubble);
}
function cutwaters(out) {
  for (let i = 1; i < positions.length; i++) {
    const x = positions[i];
    for (const sign of [-1, 1]) {
      const z = sign * bodyHalf;
      const tip = sign * (bodyHalf + 0.9);
      const a = x - 0.72;
      const b = x + 0.72;
      const low = -6;
      const shank = -3.2;
      const crown = -1.78;
      quad(
        out,
        'rubble',
        [point(a, low, z), point(x, low, tip), point(x, shank, tip), point(a, crown, z)],
        [-1, 0, sign],
        rubble,
      );
      quad(
        out,
        'rubble',
        [point(x, low, tip), point(b, low, z), point(b, crown, z), point(x, shank, tip)],
        [1, 0, sign],
        rubble,
      );
    }
  }
}
function pavement(out, tier) {
  const stations = [
    ...Array.from(
      { length: [8, 14, 26, 40][tier] + 1 },
      (_, i) => ends[0] + (total * i) / [8, 14, 26, 40][tier],
    ),
    planeBend[0],
    ...headX,
  ].sort((a, b) => a - b);
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1];
    const b = stations[i];
    const expanding = a >= headX[0] && b <= headX[1];
    const width = expanding ? 4.72 : bodyHalf;
    rectangle(out, 'paved', a, b, -0.24, 0, -width, width, pavers, false);
    if (expanding) continue;
    if (!tier) {
      elevation(out, 'brick', a, b, 0, 0, 0.59, 0.59, -bodyHalf, -1, brick);
      elevation(out, 'brick', a, b, 0, 0, 0.59, 0.59, bodyHalf, 1, brick);
      continue;
    }
    rectangle(out, 'brick', a, b, 0, 0.59, -bodyHalf, -bodyHalf + 0.26, brick, false);
    rectangle(out, 'brick', a, b, 0, 0.59, bodyHalf - 0.26, bodyHalf, brick, false);
    if (tier >= 2) {
      rectangle(out, 'trim', a, b, 0.59, 0.71, -bodyHalf - 0.02, -bodyHalf + 0.29, trim, false);
      rectangle(out, 'trim', a, b, 0.59, 0.71, bodyHalf - 0.29, bodyHalf + 0.02, trim, false);
    }
  }
}
function gateArch(out, x, minZ, maxZ, spring, crown, ceiling, sign, tier) {
  const middle = (minZ + maxZ) / 2;
  const half = (maxZ - minZ) / 2;
  const sections = [4, 6, 8, 12][tier];
  for (let i = 0; i < sections; i++) {
    const a = half * ((2 * i) / sections - 1);
    const b = half * ((2 * (i + 1)) / sections - 1);
    const y1 = spring + archProfile(a, half, crown - spring);
    const y2 = spring + archProfile(b, half, crown - spring);
    quad(
      out,
      'trim',
      [
        point(x, y1, middle + a),
        point(x, y2, middle + b),
        point(x, y2 + 0.13, middle + b),
        point(x, y1 + 0.13, middle + a),
      ],
      [sign, 0, 0],
      trim,
    );
    quad(
      out,
      'brick',
      [
        point(x, y1 + 0.13, middle + a),
        point(x, y2 + 0.13, middle + b),
        point(x, ceiling, middle + b),
        point(x, ceiling, middle + a),
      ],
      [sign, 0, 0],
      brick,
    );
  }
}
function gatehouse(out, tier) {
  const [a, b] = headX;
  const z0 = -4.72;
  const z1 = 4.72;
  const roofY = (x) => 5.36 - deckY(x);
  const width = 1.52;
  for (const [left, right] of [
    [z0, -bodyHalf],
    [bodyHalf, z1],
  ]) {
    rectangle(out, 'rubble', a, b, -0.65, -0.24, left, right, rubble);
    if (tier) rectangle(out, 'rubble', b - 1.8, b, -3.5, -0.65, left, right, rubble);
  }
  rectangle(out, 'brick', a + 0.5, b - 0.5, 0, roofY, z0, z0 + 0.58, brick);
  rectangle(out, 'brick', a + 0.5, b - 0.5, 0, roofY, z1 - 0.58, z1, brick);
  rectangle(out, 'trim', a, b, roofY, (x) => roofY(x) + 0.33, z0 - 0.12, z1 + 0.12, trim);
  for (const [x, sign] of [
    [a, -1],
    [b, 1],
  ]) {
    const x0 = x - 0.36;
    const x1 = x + 0.36;
    for (const start of [z0, 4.09])
      rectangle(out, 'brick', x0, x1, 0, roofY, start, start + 0.63, brick);
    for (const start of [-2.57, width])
      rectangle(out, 'brick', x0, x1, 0, roofY, start, start + 1.05, brick);
    gateArch(out, x, -width, width, 2.28, Math.min(4.4, roofY(x) - 0.22), roofY(x), sign, tier);
    gateArch(out, x, -4.09, -2.57, 1.72, 3.0, roofY(x), sign, tier);
    gateArch(out, x, 2.57, 4.09, 1.72, 3.0, roofY(x), sign, tier);
  }
}
function model(out, tier) {
  arches(out, tier);
  pavement(out, tier);
  const { start, end, endY, halfWidth } = northLanding;
  const surface = (x) => (x === start ? 0 : endY - deckY(x));
  rectangle(
    out,
    'paved',
    start,
    end,
    (x) => surface(x) - 0.42,
    surface,
    -halfWidth,
    halfWidth,
    pavers,
    tier > 0,
  );
  gatehouse(out, tier);
  if (tier > 0) cutwaters(out);
}
export const buildSkyline = outward((out) => model(out, 0), { grade: -6, maxTriangles: 1000 });
export const buildDistrict = outward((out) => model(out, 1), { grade: -6 });
export const buildStreet = outward((out) => model(out, 2), { grade: -6 });
export const buildCloseup = outward((out) => model(out, 3), { grade: -6 });
