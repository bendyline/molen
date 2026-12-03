import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const { outline, east, south } = JSON.parse(
  readFileSync(new URL('../sedlec-layout.json', import.meta.url)),
);
const wall = rgb('c5c0b5'),
  darker = rgb('aba69b'),
  whiteStone = rgb('d0cabb');
const roofColor = rgb('ad5137'),
  lowerRoof = rgb('b85f43'),
  slate = rgb('555b61');
const dark = rgb('45494a'),
  lead = rgb('74736c'),
  oak = rgb('524435');
const ref = 'palette:#ffffff';
export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.91 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.91 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.86 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.67 },
  oak: { slot: 'door', graph: 'wood_vertical', roughness: 0.93 },
};
const rotate = ([x, y, z]) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];

function face(out, slot, points, color) {
  const method = points.length === 3 ? 'addTriangle' : 'addQuad';
  out[method](slot, ref, points, normalFor(...points), [], color);
}

function top(out, slot, points, color) {
  if (normalFor(...points)[1] < 0) points.reverse();
  face(out, slot, points, color);
}

function frame(a, b) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return {
    length,
    at: (s, y, d = 0) => [
      a[0] + (s * (b[0] - a[0]) + d * (b[1] - a[1])) / length,
      y,
      a[1] + (s * (b[1] - a[1]) - d * (b[0] - a[0])) / length,
    ],
  };
}

function pane(out, slot, at, l, r, low, high, d, color) {
  if (l >= r || low >= high) return;
  face(out, slot, [at(l, low, d), at(l, high, d), at(r, high, d), at(r, low, d)], color);
}

function lancet(
  out,
  at,
  center,
  half,
  low,
  spring,
  ridge,
  tier,
  { slot = 'glass', d = 0.12, frameColor = whiteStone } = {},
) {
  const intervals = tier > 1 ? 8 : 4;
  const flare = (i) => {
    const u = (2 * i) / intervals - 1,
      t = 1 - Math.abs(u);
    return [center + half * u, spring + (ridge - spring) * t * (1 + 0.58 * (1 - t))];
  };
  pane(out, slot, at, center - half, center + half, low, spring, d, slot === 'oak' ? oak : dark);
  for (let i = 0; i < intervals; i++) {
    const [l, y] = flare(i),
      [r, h] = flare(i + 1);
    const gusset = [at(l, spring, d), at(l, y, d), at(r, h, d), at(r, spring, d)];
    if (i === 0) gusset.splice(1, 1);
    if (i === intervals - 1) gusset.pop();
    face(out, slot, gusset, slot === 'oak' ? oak : dark);
    if (tier >= 2)
      face(
        out,
        'trim',
        [
          at(l, y, d + 0.04),
          at(l, y + 0.16, d + 0.04),
          at(r, h + 0.16, d + 0.04),
          at(r, h, d + 0.04),
        ],
        frameColor,
      );
  }
  if (!tier) return;
  for (const u of [center - half, center + half])
    pane(out, 'trim', at, u - 0.067, u + 0.067, low, spring, d + 0.055, frameColor);
  if (slot === 'oak') return;
  const rails = tier === 3 ? [-0.46, 0, 0.46] : [0];
  for (const offset of rails) {
    const u = center + half * offset;
    pane(
      out,
      'trim',
      at,
      u - 0.047,
      u + 0.047,
      low,
      spring + (ridge - spring) * (1 - Math.abs(offset) - 0.12),
      d + 0.052,
      lead,
    );
  }
  if (tier === 3)
    for (const f of [0.33, 0.67, 0.95]) {
      const y = low + (spring - low) * f;
      pane(out, 'trim', at, center - half, center + half, y, y + 0.069, d + 0.053, lead);
    }
}

function body(out, ring, low, y, color) {
  for (let i = 0; i < ring.length; i++) {
    const { at, length } = frame(ring[i], ring[(i + 1) % ring.length]);
    pane(out, 'wall', at, 0, length, low, y, 0, color);
  }
  const triangles = earcut(ring.flat());
  for (let i = 0; i < triangles.length; i += 3)
    top(
      out,
      'wall',
      triangles.slice(i, i + 3).map((k) => [ring[k][0], y, ring[k][1]]),
      color,
    );
}

function trimOutline(ring, tolerance) {
  const points = ring.slice(0, -1);
  for (let i = 1; i < points.length - 1; i++) {
    const [a, z] = points[i - 1],
      [b, w] = points[i],
      [c, q] = points[i + 1];
    if (Math.abs((b - a) * (q - z) - (w - z) * (c - a)) < tolerance * Math.hypot(c - a, q - z)) {
      points.splice(i, 1);
      i--;
    }
  }
  return points;
}

function gable(out, x0, x1, z0, z1, y, ridge, axis, color) {
  const z = (z0 + z1) * 0.5,
    x = (x0 + x1) * 0.5;
  if (axis === 'east') {
    top(
      out,
      'tile',
      [
        [x0, y, z0],
        [x1, y, z0],
        [x1, ridge, z],
        [x0, ridge, z],
      ],
      color,
    );
    top(
      out,
      'tile',
      [
        [x0, ridge, z],
        [x1, ridge, z],
        [x1, y, z1],
        [x0, y, z1],
      ],
      color,
    );
    face(
      out,
      'wall',
      [
        [x0, y, z1],
        [x0, ridge, z],
        [x0, y, z0],
      ],
      wall,
    );
    face(
      out,
      'wall',
      [
        [x1, y, z0],
        [x1, ridge, z],
        [x1, y, z1],
      ],
      wall,
    );
  } else {
    top(
      out,
      'tile',
      [
        [x0, y, z0],
        [x0, y, z1],
        [x, ridge, z1],
        [x, ridge, z0],
      ],
      color,
    );
    top(
      out,
      'tile',
      [
        [x, ridge, z0],
        [x, ridge, z1],
        [x1, y, z1],
        [x1, y, z0],
      ],
      color,
    );
    face(
      out,
      'wall',
      [
        [x0, y, z0],
        [x, ridge, z0],
        [x1, y, z0],
      ],
      wall,
    );
    face(
      out,
      'wall',
      [
        [x1, y, z1],
        [x, ridge, z1],
        [x0, y, z1],
      ],
      wall,
    );
  }
}

function clerestory(out, tier) {
  const nave = [
    [-41.2, -8.95],
    [25.0, -8.95],
    [25.0, 9.18],
    [-41.2, 9.18],
  ];
  const transept = [
    [2.55, -19.9],
    [24.66, -19.9],
    [24.66, 19.86],
    [2.55, 19.86],
  ];
  body(out, nave, 9.5, 24.4, wall);
  body(out, transept, 9.5, 24.4, wall);
  gable(out, -41.42, 25.8, -9.32, 9.51, 24.42, 32.15, 'east', roofColor);
  gable(out, 2.44, 24.82, -20.05, 20.02, 24.44, 32.2, 'south', roofColor);
  for (const sign of [-1, 1]) {
    const z = sign < 0 ? -8.95 : 9.18,
      a = sign < 0 ? [-41.2, z] : [2.55, z],
      b = sign < 0 ? [2.55, z] : [-41.2, z];
    const { at, length } = frame(a, b);
    for (let i = 0; i < 9; i++) {
      const u = (length * (i + 0.5)) / 9;
      lancet(out, at, u, 1.24, 12.0, 19.32, 23.08, tier);
      if (tier >= 2) pane(out, 'trim', at, u + 2.15, u + 2.37, 11.75, 24.47, 0.12, whiteStone);
    }
    const [c, d] =
      sign < 0
        ? [
            [2.55, -19.9],
            [24.66, -19.9],
          ]
        : [
            [24.66, 19.86],
            [2.55, 19.86],
          ];
    const bay = frame(c, d);
    for (let i = 0; i < 5; i++)
      lancet(out, bay.at, (bay.length * (i + 0.5)) / 5, 1.39, 12.5, 19.79, 23.24, tier);
  }
}

function choir(out, tier) {
  const eave = 24.16,
    naveEnd = 24.68,
    a = 17.8,
    width = 9.43;
  const n = [5, 8, 10, 14][tier];
  const rim = Array.from({ length: n + 1 }, (_, i) => {
    const angle = (Math.PI * i) / n;
    return [naveEnd + a * Math.sin(angle), -width * Math.cos(angle)];
  });
  body(out, rim, 9.25, eave, wall);
  for (let i = 0; i < n; i++) {
    const h = rim[i],
      k = rim[i + 1];
    top(
      out,
      'tile',
      [
        [h[0], eave, h[1]],
        [k[0], eave, k[1]],
        [naveEnd, 32, 0],
      ],
      roofColor,
    );
    if (tier) {
      const { at, length } = frame(h, k);
      lancet(out, at, length * 0.5, Math.min(length * 0.29, 1.13), 12.32, 19.79, 23.02, tier);
    }
  }
  const outside = trimOutline(outline.slice(28, 97), tier >= 2 ? 0.4 : 0.9);
  const upperEdge = [16.9, 0];
  const inset = (coords) => [upperEdge[0] + (coords[0] - upperEdge[0]) * 0.76, coords[1] * 0.78];
  for (let i = 1; i < outside.length; i++) {
    const a = outside[i - 1],
      b = outside[i],
      c = inset(a),
      d = inset(b);
    top(
      out,
      'tile',
      [
        [a[0], 10.4, a[1]],
        [b[0], 10.4, b[1]],
        [d[0], 13.25, d[1]],
        [c[0], 13.25, c[1]],
      ],
      lowerRoof,
    );
    if (tier && i % 2) {
      const { at, length } = frame(a, b);
      if (length > 1.9)
        lancet(out, at, length * 0.5, Math.min(1.02, length * 0.32), 1.59, 5.83, 8.82, tier);
    }
  }
}

function aisles(out, tier) {
  for (const sign of [-1, 1]) {
    const z0 = sign < 0 ? -15.03 : 15.93,
      z1 = sign < 0 ? -8.54 : 8.8;
    top(
      out,
      'tile',
      [
        [-41.63, 10.32, z0],
        [2.55, 10.32, z0],
        [2.58, 14.1, z1],
        [-41.68, 14.1, z1],
      ],
      lowerRoof,
    );
    const a = sign < 0 ? [-41.29, -14.86] : [2.49, 15.79],
      b = sign < 0 ? [2.42, -14.86] : [-41.07, 15.79];
    const { at, length } = frame(a, b);
    for (let i = 0; i < 9; i++) {
      const u = (length * (i + 0.5)) / 9;
      if (tier) lancet(out, at, u, 1.18, 1.82, 6.68, 9.52, tier);
      if (tier >= 2)
        beam(
          out,
          'trim',
          [-38.32 + i * 4.58, 10.02, sign * 15.26],
          [-38.32 + i * 4.58, 15.33, sign * 8.75],
          0.33,
          0.72,
          darker,
        );
    }
  }
}

function flèche(out, tier) {
  const center = [13.55, 0.13],
    sides = tier >= 2 ? 8 : 5;
  const sections = [
    [30.8, 0.92],
    [33.4, 0.92],
    [35.3, 0.83],
    [35.72, 1.03],
    [36.16, 1.01],
    [42.82, 0.12],
    [44.22, 0.026],
  ];
  loft(
    out,
    'slate',
    sections.map(([y, r]) => radialRing(y, r, r, sides, center)),
    slate,
  );
}

function portal(out, tier) {
  const x = -45.58,
    r = 5.25,
    back = -40.6;
  box(out, 'wall', [x, 10, -r], [back, 25.42, r], wall);
  const { at } = frame([x, r], [x, -r]);
  lancet(out, at, r, 2.65, 10.95, 20.97, 24.56, tier, { d: 0.095, frameColor: darker });
  for (const u of [r - 1.6, r + 1.6])
    lancet(out, at, u, 1.35, -0.41, 3.74, 6.62, tier, { slot: 'oak', d: 0.1 });
  pane(out, 'trim', at, 0, 2 * r, 8.55, 9.05, 0.17, whiteStone);
  if (tier) {
    // The body outline keeps both short west-facing aisles and their distinct windows.
    for (const i of [146, 163]) {
      const bay = frame(outline[i], outline[i + 1]);
      lancet(
        out,
        bay.at,
        bay.length * 0.5,
        Math.min(0.96, bay.length * 0.27),
        1.75,
        5.73,
        7.53,
        tier,
        { d: 0.115, frameColor: darker },
      );
      const u = bay.length * 0.5,
        y = 8.92,
        ring = Array.from({ length: tier >= 2 ? 12 : 8 }, (_, j) => {
          const a = (-2 * Math.PI * j) / (tier >= 2 ? 12 : 8);
          return bay.at(u + 0.62 * Math.cos(a), y + 0.62 * Math.sin(a), 0.128);
        });
      out.addConvexPolygon('glass', ref, ring, normalFor(...ring), () => [0, 0], dark);
      if (tier >= 2)
        for (let j = 0; j < ring.length; j++)
          beam(out, 'trim', ring[j], ring[(j + 1) % ring.length], 0.115, 0.078, darker);
    }
  }
  const crest = [
    [-r, 25.37],
    [-4.35, 26.31],
    [-3.05, 27.18],
    [-2.08, 27.66],
    [-1.52, 29.0],
    [-0.62, 29.9],
    [0, 30.05],
    [0.62, 29.9],
    [1.52, 29],
    [2.08, 27.66],
    [3.05, 27.18],
    [4.35, 26.31],
    [r, 25.37],
  ];
  for (let i = 1; i < crest.length; i++) {
    const [a, y] = crest[i - 1],
      [b, h] = crest[i];
    const front = [
      [x, 25.15, a],
      [x, 25.15, b],
      [x, h, b],
      [x, y, a],
    ];
    face(out, 'wall', front, wall);
    if (tier) beam(out, 'trim', [x - 0.065, y, a], [x - 0.065, h, b], 0.21, 0.26, whiteStone);
    const back = front.map((p) => [p[0] + 0.58, p[1], p[2]]).reverse();
    face(out, 'wall', back, wall);
    face(out, 'trim', [front[3], front[2], back[1], back[0]], whiteStone);
  }
  if (tier) {
    const medallion = Array.from({ length: tier >= 2 ? 16 : 8 }, (_, i) => {
      const a = (-Math.PI * 2 * i) / (tier >= 2 ? 16 : 8),
        wave = 1 + 0.13 * Math.cos(a * 4);
      return [x - 0.105, 27.55 + 1.69 * Math.cos(a) * wave, 1.98 * Math.sin(a) * wave];
    });
    medallion.reverse();
    out.addConvexPolygon('trim', ref, medallion, normalFor(...medallion), () => [0, 0], darker);
  }
  for (const z of [-r, 0, r]) {
    const top = z === 0 ? 31.35 : 27.85;
    loft(
      out,
      'trim',
      [
        [22.6, 0.42],
        [top - 0.84, 0.4],
        [top + 0.5, 0.054],
      ].map(([y, s]) => radialRing(y, s, s, tier ? 6 : 4, [x - 0.1, z])),
      whiteStone,
    );
  }
  if (tier >= 2) {
    const statue = [
      [-0.28, 0.28],
      [0.02, 0.29],
      [0.3, 0.21],
      [0.68, 0.24],
      [0.9, 0.12],
      [1.16, 0.14],
      [1.29, 0.07],
    ];
    loft(
      out,
      'trim',
      statue.map(([y, d]) => radialRing(30.7 + y, d * 0.72, d, 7, [x + 0.12, 0])),
      darker,
    );
  }
  if (tier >= 2) {
    for (const z of [-4.05, -2.65, 0, 2.65, 4.05]) {
      box(out, 'trim', [x - 0.34, 5.66, z - 0.143], [x + 0.05, 10.12, z + 0.143], whiteStone);
      loft(
        out,
        'trim',
        [
          [10.1, 0.27],
          [11.18, 0.215],
          [12.13, 0.03],
        ].map(([y, s]) => radialRing(y, s, s, 6, [x - 0.22, z])),
        whiteStone,
      );
    }
  }
}

function build(raw, tier) {
  const wrap = (name) => (slot, m, points, n, uv, tint) =>
    raw[name](slot, m, points.map(rotate), rotate(n), uv, tint);
  const out = {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
  const lower = trimOutline(outline, [1.25, 0.44, 0.13, 0.035][tier]);
  body(out, lower, -1.72, 10.37, wall);
  clerestory(out, tier);
  choir(out, tier);
  aisles(out, tier);
  portal(out, tier);
  flèche(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
