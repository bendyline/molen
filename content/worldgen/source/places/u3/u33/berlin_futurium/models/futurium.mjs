/** Cast-glass wings, deep forecourts, and solar roof of the Futurium on the Spree. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

import site from './site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  plinth: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  skin: { graph: 'glass_frit_triangular', slot: 'wall', roughness: 0.33, metallic: 0.12 },
  flashing: { graph: 'metal_stainless_beadblasted', slot: 'trim', roughness: 0.46, metallic: 0.22 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.77, metallic: 0 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'large-glazed-walls',
    slot: 'window',
    baseColorFactor: [0.48, 0.66, 0.72, 0.76],
    alphaMode: 'BLEND',
    doubleSided: true,
    roughness: 0.24,
    metallic: 0.06,
  },
  solar: {
    localRef: 'palette:#fefefe',
    name: 'roof-solar-cells',
    slot: 'roof',
    roughness: 0.28,
    metallic: 0.27,
  },
};

const { outer: upper, lower } = site;
const approachByEdge = new Map(site.approaches.map((side) => [side.edge, side]));
const silver = [0.74, 0.81, 0.82];
const flashing = [0.5, 0.58, 0.6];
const dark = [0.19, 0.23, 0.25];
const darkGlass = [0.53, 0.66, 0.68];
const concrete = [0.67, 0.65, 0.61];
const ref = 'palette:#ffffff';

function roofHeight(x, z) {
  return 17.82 + 0.102 * Math.abs(z + 0.08 * x) + 0.012 * x;
}

function mix(a, b, t) {
  return a.map((value, axis) => value + (b[axis] - value) * t);
}

function face(out, surface, points, color) {
  quad(out, surface, points, normalFor(points[0], points[1], points[2]), color);
}

function ridge([x, z]) {
  return z + 0.08 * x;
}

function roofFace(out, ring) {
  const tint = [0.36, 0.39, 0.38];
  const points = ring.map(([x, z]) => [x, roofHeight(x, z), z]);
  for (let i = 1; i < points.length - 1; i++) {
    const triangle = [points[0], points[i + 1], points[i]];
    out.addTriangle(
      'roof',
      ref,
      triangle,
      normalFor(...triangle),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      tint,
    );
  }
}

function roofFacets(ring, sign) {
  return ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const u = sign * ridge(a),
      v = sign * ridge(b);
    const crossing = u > 0 !== v > 0;
    const hits = crossing ? [mix(a, b, u / (u - v))] : [];
    return u > 0 ? [a, ...hits] : hits;
  });
}

function inside([x, z], ring) {
  return ring.every(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length];
    return (c - a) * (z - b) - (d - b) * (x - a) > 0.025;
  });
}

function crown(out, level) {
  roofFace(out, roofFacets(upper, -1));
  roofFace(out, roofFacets(upper, 1));
  if (level === 'skyline') return;
  const rows = level === 'master' ? 12 : 7;
  const columns = level === 'master' ? 9 : 5;
  const xmin = -27,
    xmax = 27,
    zmin = -35,
    zmax = 36;
  const width = (xmax - xmin) / columns,
    depth = (zmax - zmin) / rows;
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < columns; col++) {
      const x0 = xmin + col * width,
        x1 = x0 + width - 0.5,
        z0 = zmin + row * depth,
        z1 = z0 + depth - 0.42;
      const corners = [
        [x0, z1],
        [x1, z1],
        [x1, z0],
        [x0, z0],
      ];
      if (corners.some((p) => !inside(p, upper))) continue;
      if (corners.some((p) => ridge(p) < 0) && corners.some((p) => ridge(p) > 0)) continue;
      const points = corners.map(([x, z]) => [x, roofHeight(x, z) + 0.17, z]);
      const tint = 0.83 + ((row * 17 + col * 11) % 7) * 0.038;
      face(out, 'solar', points, [0.18 * tint, 0.27 * tint, 0.34 * tint]);
    }
  const rail = upper.map(([x, z]) => [x * 0.87, roofHeight(x * 0.87, z * 0.87) + 1.1, z * 0.87]);
  tubePath(out, 'flashing', [...rail, rail[0]], 0.072, flashing, 5);
  if (level === 'master')
    for (const [x, y, z] of rail) {
      box(out, 'flashing', [x - 0.06, y - 1.1, z - 0.06], [x + 0.06, y, z + 0.06], flashing);
    }
}

function viewingSize(edge) {
  const side = approachByEdge.get(edge);
  return side ? [side.width, side.height] : null;
}

function lowerFacade(out, edge, level, canopyA, canopyB) {
  const [x, z] = lower[edge];
  const [u, v] = lower[(edge + 1) % lower.length];
  const approach = approachByEdge.get(edge);
  const delta = [u - x, v - z];
  const length = Math.hypot(...delta);
  const floor = (along) =>
    approach
      ? approach.sill + (along - approach.doorFraction) * length * approach.crossSlope
      : 0.26;
  const p = (s, y, offset = 0) => [
    x + delta[0] * s + (offset * delta[1]) / length,
    y,
    z + delta[1] * s - (offset * delta[0]) / length,
  ];
  const head = 4.6;
  face(out, 'flashing', [p(0, head), p(1, head), canopyB, canopyA], [0.58, 0.63, 0.63]);
  const count = level === 'master' ? Math.ceil(length / 2.6) : level === 'district' ? 5 : 1;
  const key = approach ? 'glazing' : 'skin';
  for (let i = 0; i < count; i++) {
    const a = i / count,
      b = (i + 1) / count;
    face(
      out,
      key,
      [p(b, floor(b)), p(a, floor(a)), p(a, head), p(b, head)],
      approach ? darkGlass : silver,
    );
    face(
      out,
      'plinth',
      [p(b, site.foot), p(a, site.foot), p(a, floor(a)), p(b, floor(b))],
      concrete,
    );
    if (level !== 'skyline')
      tubePath(out, 'flashing', [p(a, floor(a)), p(a, head)], 0.057, dark, 5);
  }
  if (!approach || level === 'skyline') return;
  const d = approach.doorFraction;
  const height = Math.min(2.78, head - floor(d) - 0.12);
  const half = 1.71 / length;
  const a = d - half,
    b = d + half;
  face(
    out,
    'glazing',
    [
      p(b, floor(b) + 0.03, 0.025),
      p(a, floor(a) + 0.03, 0.025),
      p(a, floor(a) + height, 0.025),
      p(b, floor(b) + height, 0.025),
    ],
    [0.43, 0.56, 0.61],
  );
  for (const s of [a, d, b]) {
    tubePath(
      out,
      'flashing',
      [p(s, floor(s), 0.03), p(s, floor(s) + height, 0.03)],
      0.055,
      dark,
      5,
    );
  }
}

function envelope(out, level) {
  for (let edge = 0; edge < upper.length; edge++) {
    const following = (edge + 1) % upper.length;
    const [x, z] = upper[edge];
    const [nx, nz] = upper[following];
    const lowA = [x, 6.5, z];
    const lowB = [nx, 6.5, nz];
    const topA = [x, roofHeight(x, z), z];
    const topB = [nx, roofHeight(nx, nz), nz];
    const distance = Math.hypot(nx - x, nz - z);
    const cassettes =
      level === 'skyline'
        ? 2
        : level === 'district'
          ? Math.ceil(distance / 3.1)
          : Math.ceil(distance / 1.45);
    const tiers = level === 'skyline' ? 1 : level === 'district' ? 4 : 9;
    const glazing = viewingSize(edge);
    const openLeft = glazing ? (1 - glazing[0] / distance) / 2 : 1;
    const openRight = 1 - openLeft;
    const pointAt = (u, v) => mix(mix(lowA, lowB, u), mix(topA, topB, u), v);
    const topOfOpening = glazing ? Math.min(0.94, glazing[1] / (pointAt(0.5, 1)[1] - 6.5)) : 0;
    const ranges = glazing
      ? [
          [0, openLeft, 0, 1],
          [openLeft, openRight, topOfOpening, 1],
          [openRight, 1, 0, 1],
        ]
      : [[0, 1, 0, 1]];
    for (const [a, b, lower, upper] of ranges) {
      const n = Math.max(1, Math.ceil(cassettes * (b - a)));
      const rows = Math.max(1, Math.ceil(tiers * (upper - lower)));
      for (let row = 0; row < rows; row++)
        for (let col = 0; col < n; col++) {
          const u0 = a + ((b - a) * col) / n;
          const u1 = a + ((b - a) * (col + 1)) / n;
          const v0 = lower + ((upper - lower) * row) / rows;
          const v1 = lower + ((upper - lower) * (row + 1)) / rows;
          const variation = 0.86 + ((edge * 9 + col * 17 + row * 29) % 13) * 0.018;
          const panel = [pointAt(u1, v0), pointAt(u0, v0), pointAt(u0, v1), pointAt(u1, v1)];
          face(
            out,
            'skin',
            panel,
            silver.map((value) => value * variation),
          );
        }
    }
    if (glazing) {
      const columns = level === 'master' ? 10 : level === 'district' ? 5 : 1;
      for (let i = 0; i < columns; i++) {
        const left = openLeft + ((openRight - openLeft) * i) / columns;
        const right = openLeft + ((openRight - openLeft) * (i + 1)) / columns;
        const bottom = pointAt(left, 0);
        const top = pointAt(left, topOfOpening);
        face(
          out,
          'glazing',
          [pointAt(right, 0), bottom, top, pointAt(right, topOfOpening)],
          darkGlass,
        );
        if (level !== 'skyline') {
          const insideGlass = (p) => [
            p[0] + (0.063 * (z - nz)) / distance,
            p[1],
            p[2] + (0.063 * (nx - x)) / distance,
          ];
          tubePath(out, 'flashing', [insideGlass(bottom), insideGlass(top)], 0.054, dark, 5);
        }
      }
    }
    lowerFacade(out, edge, level, lowA, lowB);
  }
}

function futurium(out, level) {
  envelope(out, level);
  crown(out, level);
  box(out, 'flashing', [-11.4, site.foot, -4.0], [2.9, 4.0, 5.5], dark);
}

export const buildMaster = outward((out) => futurium(out, 'master'), { open: ['glazing'] });
export const buildDistrict = outward((out) => futurium(out, 'district'), { open: ['glazing'] });
export const buildSkyline = outward((out) => futurium(out, 'skyline'), { open: ['glazing'] });
