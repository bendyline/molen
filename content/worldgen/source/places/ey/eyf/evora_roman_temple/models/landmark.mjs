import { readFileSync } from 'node:fs';
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  outwardRing,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.86 },
  fill: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
};

const { u, v, width, depth, columnPositions } = JSON.parse(
  readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'),
);
const plan = (x, z) => [u[0] * x + v[0] * z, u[1] * x + v[1] * z];
const point = (x, y, z) => {
  const [east, south] = plan(x, z);
  return [east, y, south];
};
const tones = Object.fromEntries(
  Object.entries({
    granite: '94918b',
    rubble: '99938a',
    coolBlock: '92918e',
    saltBlock: 'a6a29b',
    lichen: '8f8672',
    marble: 'b4ad99',
    leaf: 'a69f8b',
    fill: '9e968a',
  }).map(([key, value]) => [key, rgb(value)]),
);
const podiumTop = 2.48;

function slab(out, slot, x0, x1, z0, z1, y0, y1, tint) {
  const ring = outwardRing([plan(x0, z0), plan(x1, z0), plan(x1, z1), plan(x0, z1)]);
  loft(
    out,
    slot,
    [y0, y1].map((y) => ring.map(([x, z]) => [x, y, z])),
    tint,
    { cap: true },
  );
}

function deck(out, level) {
  const halfWidth = width / 2 - 0.025;
  const halfDepth = depth / 2 - 0.03;
  // The stepped lower courses extend down to contact the unmodified plaza DEM.
  for (const [y0, y1, inset, slot] of [
    [-1.52, -0.34, 0.02, 'rubble'],
    [-0.34, 0.19, 0.04, 'granite'],
    [0.19, 0.42, 0.19, 'granite'],
    [0.42, 2.23, 0.36, 'rubble'],
    [2.23, podiumTop, 0.24, 'granite'],
  ]) {
    slab(
      out,
      slot,
      -halfWidth + inset,
      halfWidth - inset,
      -halfDepth + inset,
      halfDepth - inset,
      y0,
      y1,
      tones[slot],
    );
  }
  slab(
    out,
    'fill',
    -halfWidth + 0.86,
    halfWidth - 0.86,
    -halfDepth + 0.96,
    halfDepth - 0.82,
    podiumTop,
    podiumTop + 0.035,
    tones.fill,
  );
  if (level < 2) return;

  const rows = level === 3 ? 6 : 4;
  const blockTints = [
    tones.rubble,
    tones.granite,
    tones.coolBlock,
    tones.saltBlock,
    tones.lichen,
    tones.coolBlock,
    tones.rubble,
  ];
  const faces = [
    { along: halfDepth - 0.37, fixed: halfWidth - 0.36, rotate: true, side: -1 },
    { along: halfDepth - 0.37, fixed: halfWidth - 0.36, rotate: true, side: 1 },
    { along: halfWidth - 0.37, fixed: halfDepth - 0.36, rotate: false, side: -1 },
    { along: halfWidth - 0.37, fixed: halfDepth - 0.36, rotate: false, side: 1 },
  ];
  for (const [face, { along, fixed, side, rotate }] of faces.entries()) {
    const steps = Math.ceil((along * 2) / (level === 3 ? 0.88 : 1.67));
    const step = (along * 2) / steps;
    for (let row = 0; row < rows; row += 1) {
      const bottom = 0.43 + (1.79 * row) / rows;
      const top = bottom + 1.79 / rows;
      const phase = row % 2 ? step * 0.45 : 0;
      for (let i = 0; i <= steps; i += 1) {
        const j = face * 147 + row * 31 + i * 5;
        const offset = Math.sin(j * 1.36) * step * 0.16;
        const start = Math.max(-along, -along + (i - 1) * step + phase + offset) + 0.013;
        const next =
          Math.min(along, -along + i * step + phase + Math.sin((j + 5) * 1.36) * step * 0.16) -
          0.013;
        if (next - start < 0.1) continue;
        const shoulder = fixed + 0.015 + 0.052 * (1 + Math.sin(j * 2.67));
        const p0 = Math.min(fixed * side - 0.008 * side, shoulder * side);
        const p1 = Math.max(fixed * side - 0.008 * side, shoulder * side);
        const x = rotate ? [p0, p1] : [start, next];
        const z = rotate ? [start, next] : [p0, p1];
        const color = blockTints[(j + row * i * 3 + i * i * 7) % blockTints.length];
        slab(out, 'rubble', ...x, ...z, bottom + 0.017, top - 0.012, color);
      }
    }
  }
  const interiorW = halfWidth - 1.18,
    interiorDepth = halfDepth - 1.19;
  const count = level === 3 ? 85 : 42;
  for (let i = 0; i < count; i += 1) {
    const x = Math.sin(i * 22.45 + 2.1) * interiorW * 0.94,
      z = Math.sin(i * 14.91 + 0.7) * interiorDepth * 0.97;
    const r = 0.066 + (1 + Math.sin(i * 17.09)) * 0.061;
    const r2 = r * (0.62 + (1 + Math.sin(i * 1.91)) * 0.31);
    const color = blockTints[i % blockTints.length];
    slab(
      out,
      'fill',
      x - r,
      x + r,
      z - r2,
      z + r2,
      podiumTop + 0.02,
      podiumTop + 0.05 + (1 + Math.sin(i * 1.26)) * 0.046,
      color,
    );
  }
}

function column(out, row, level) {
  const { x, z, cap, top } = row;
  const shaftSegments = [5, 12, 36, 72][level];
  const detailSegments = [5, 8, 12, 24][level];
  const ring = (y, radius, n, fluted = false) =>
    Array.from({ length: n }, (_, i) => {
      const angle = (i * Math.PI * 2) / n;
      const r = radius - (fluted && i % 3 !== 0 ? 0.038 : 0);
      return point(x + Math.cos(angle) * r, y, z + Math.sin(angle) * r);
    });
  const profile = (slot, sections, n, tint, useFluting = false, close = false) => {
    loft(
      out,
      slot,
      sections.map(([height, radius]) => ring(height, radius, n, useFluting)),
      tint,
      { cap: close },
    );
  };
  if (level > 0)
    slab(
      out,
      'marble',
      x - 0.61,
      x + 0.61,
      z - 0.61,
      z + 0.61,
      podiumTop,
      podiumTop + 0.11,
      tones.marble,
    );
  const foot =
    level < 2
      ? [
          [podiumTop, 0.57],
          [podiumTop + 0.34, 0.475],
        ]
      : [
          [podiumTop + 0.09, 0.59],
          [podiumTop + 0.16, 0.59],
          [podiumTop + 0.23, 0.49],
          [podiumTop + 0.28, 0.54],
          [podiumTop + 0.38, 0.475],
        ];
  profile('marble', foot, detailSegments, tones.marble);
  const shaftBase = foot.at(-1)[0];
  profile(
    'granite',
    level > 1
      ? [
          [shaftBase, 0.474],
          [shaftBase + 0.83, 0.478],
          [top - 0.17, 0.385],
          [top, 0.381],
        ]
      : [
          [shaftBase, 0.475],
          [top, 0.381],
        ],
    shaftSegments,
    tones.granite,
    level > 1,
    !cap,
  );
  if (!cap) return;
  const crown =
    level === 0
      ? [
          [top, 0.38],
          [top + 0.77, 0.64],
        ]
      : [
          [top, 0.385],
          [top + 0.1, 0.43],
          [top + 0.36, 0.46],
          [top + 0.62, 0.56],
          [top + 0.77, 0.64],
        ];
  profile('marble', crown, detailSegments, tones.marble);
  if (level === 0) return;
  slab(out, 'marble', x - 0.65, x + 0.65, z - 0.65, z + 0.65, top + 0.69, top + 0.81, tones.marble);
  if (level < 2) return;

  // Two overlapping crowns of carved, outward-swept acanthus leaves.
  function petal(angle, start, mid, end, width, bulb) {
    const leaf = (y, r, tangent) =>
      point(
        x + r * Math.cos(angle) - tangent * Math.sin(angle),
        y,
        z + r * Math.sin(angle) + tangent * Math.cos(angle),
      );
    const lower = leaf(start, bulb, -width * 0.35),
      edge = leaf(mid, bulb + 0.1, -width);
    const upper = leaf(end, bulb + 0.19, 0),
      right = leaf(mid, bulb + 0.1, width),
      center = leaf(mid, bulb + 0.14, 0);
    for (const triangle of [
      [lower, edge, center],
      [edge, upper, center],
      [upper, right, center],
      [right, lower, center],
    ]) {
      const n = normalFor(...triangle);
      if (Math.hypot(...n) < 0.6) continue;
      const outward = plan(Math.cos(angle), Math.sin(angle));
      if (n[0] * outward[0] + n[2] * outward[1] < 0) triangle.reverse();
      out.addTriangle('marble', '', triangle, normalFor(...triangle), null, tones.leaf);
    }
  }
  const count = level === 3 ? 12 : 8;
  for (let i = 0; i < count; i += 1) {
    const a = (i * Math.PI * 2) / count;
    petal(a, top + 0.08, top + 0.19, top + 0.38, 0.082, 0.42);
    petal(a + Math.PI / count, top + 0.28, top + 0.45, top + 0.65, 0.096, 0.49);
  }
}

function lintels(out, level) {
  const north = -10.95;
  const edge = 5.73;
  for (const [x0, x1, z0, z1] of [
    [-6.22, 6.22, north - 0.43, north + 0.52],
    [-6.2, -5.18, north + 0.52, -5.59],
    [5.18, 6.2, north + 0.52, -0.96],
  ]) {
    slab(out, 'granite', x0, x1, z0, z1, 9.35, 9.67, tones.granite);
    slab(out, 'granite', x0 - 0.07, x1 + 0.07, z0 - 0.06, z1 + 0.06, 9.67, 9.91, tones.coolBlock);
  }
  for (const [x0, x1, z0, z1, top] of [
    [-6.28, -3.49, north - 0.46, north + 0.52, 10.21],
    [-0.71, 0.24, north - 0.45, north + 0.51, 10.16],
    [2.57, 6.25, north - 0.45, north + 0.51, 10.27],
    [-edge - 0.51, -edge + 0.52, -8.84, -7.38, 10.12],
    [edge - 0.51, edge + 0.54, -6.56, -5.65, 10.09],
  ])
    slab(out, 'granite', x0, x1, z0, z1, 9.91, top, tones.granite);
  if (level < 2) return;
  for (const [x, z, h] of [
    [-2.2, 0.2, 0.27],
    [0.6, 0.9, 0.43],
    [1.5, 1.58, 0.31],
    [-0.6, 4.4, 0.34],
    [2.8, 8.6, 0.21],
    [0.35, 6.27, 0.19],
  ]) {
    slab(out, 'granite', x - 0.42, x + 0.35, z - 0.32, z + 0.37, 2.51, 2.51 + h, tones.coolBlock);
  }
}

function build(out, level) {
  deck(out, level);
  for (const row of columnPositions) column(out, row, level);
  lintels(out, level);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
