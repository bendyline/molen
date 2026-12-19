import {
  radialRing,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.9 },
  ashlar: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.89 },
  carved: { slot: 'trim', graph: 'stone_limestone', roughness: 0.78 },
  dome: { slot: 'roof', graph: 'metal_painted', roughness: 0.73, metallic: 0.16 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.83 },
  glass: {
    slot: 'window',
    localRef: 'palette:#53606b',
    name: 'Dark exterior glazing',
    roughness: 0.39,
  },
};
const footprint = [
  [-63.578, 10.706],
  [-60.879, 10.706],
  [-60.879, 19.48],
  [-18.359, 19.705],
  [-18.359, 24.654],
  [15.162, 24.654],
  [15.162, 19.705],
  [58.132, 19.705],
  [58.132, 11.381],
  [60.606, 11.381],
  [60.606, -21.015],
  [57.907, -21.015],
  [57.907, -29.339],
  [16.962, -29.564],
  [16.962, -42.162],
  [10.887, -42.162],
  [10.887, -42.837],
  [-13.859, -42.837],
  [-13.859, -42.387],
  [-20.159, -42.387],
  [-20.159, -29.789],
  [-60.879, -29.789],
  [-60.879, -21.24],
  [-63.578, -21.24],
];
const capTriangles = [
  1, 0, 23, 1, 23, 22, 22, 21, 20, 20, 19, 18, 18, 17, 16, 18, 16, 15, 15, 14, 13, 13, 12, 11, 11,
  10, 9, 11, 9, 8, 11, 8, 7, 11, 7, 6, 6, 5, 4, 6, 4, 3, 6, 3, 2, 6, 2, 1, 6, 1, 22, 6, 22, 20, 6,
  20, 18, 6, 18, 15, 6, 15, 13, 6, 13, 11,
];
const base = rgb('a8a59a');
const wall = rgb('cbc9bf');
const pale = rgb('d6d3c5');
const trim = rgb('b8b6ab');
const silver = rgb('a6aaa9');
const darkSlate = rgb('787b78');
const glazing = rgb('47545a');
const domeCenter = [-1.48, -4.55];

function cap(out, ring, y, isTop) {
  for (let i = 0; i < capTriangles.length; i += 3) {
    const points = capTriangles.slice(i, i + 3).map((j) => [ring[j][0], y, ring[j][1]]);
    if (normalFor(...points)[1] * (isTop ? 1 : -1) < 0) points.reverse();
    out.addTriangle(
      'ashlar',
      'palette:#ffffff',
      points,
      normalFor(...points),
      points.map(([x, , z]) => [x, z]),
      base,
    );
  }
}
function foundation(out, detail) {
  cap(out, footprint, -4.6, false);
  cap(out, footprint, 7.3, true);
  const levels = detail === 0 ? [-4.6, 7.3] : [-4.6, 1.9, 2.03, 4.25, 4.39, 6.78, 7.3];
  for (const [i, [x, z]] of footprint.entries()) {
    const [a, b] = footprint[(i + 1) % footprint.length];
    for (let k = 1; k < levels.length; k++) {
      const y = levels[k - 1],
        top = levels[k];
      const p = [
        [x, y, z],
        [a, y, b],
        [a, top, b],
        [x, top, z],
      ];
      quad(out, 'ashlar', p, normalFor(...p), detail && k % 2 === 0 ? trim : base);
    }
  }
}

function local(facing, position, y, depth) {
  const { x, z, dx, dz } = facing;
  return [x + dz * position + dx * depth, y, z - dx * position + dz * depth];
}
function panel(out, facing, slot, u, y, w, h, d, color) {
  const points = [
    local(facing, u - w / 2, y, d),
    local(facing, u + w / 2, y, d),
    local(facing, u + w / 2, y + h, d),
    local(facing, u - w / 2, y + h, d),
  ];
  quad(out, slot, points, [facing.dx, 0, facing.dz], color);
}
function pointOn(facing, u, d) {
  const [x, , z] = local(facing, u, 0, d);
  return [x, z];
}
function wingWall(out, facing, detail) {
  for (const { from, to, bays } of facing.rows) {
    const spacing = (to - from) / bays;
    for (let i = 0; i < bays; i++) {
      const u = from + (i + 0.5) * spacing;
      panel(out, facing, 'glass', u, 10, Math.min(spacing * 0.53, 3.3), 9.65, 0.023, glazing);
      panel(out, facing, 'glass', u, 22, Math.min(spacing * 0.45, 2.7), 2.9, 0.023, glazing);
      if (detail) {
        panel(out, facing, 'carved', u, 9.75, Math.min(spacing * 0.68, 3.72), 0.23, 0.075, pale);
        panel(out, facing, 'carved', u, 20.05, Math.min(spacing * 0.65, 3.46), 0.62, 0.075, trim);
        panel(out, facing, 'carved', u, 14.9, Math.min(spacing * 0.53, 3.3), 0.22, 0.085, trim);
        if (detail > 1) panel(out, facing, 'carved', u, 10, 0.14, 9.65, 0.085, trim);
      }
    }
  }
}
function plazaEntrances(out, detail) {
  for (const door of [
    { x: -1.04, z: -42.86, dx: 0, dz: -1, y: -0.51 },
    { x: 60.63, z: -4.56, dx: 1, dz: 0, y: -2.01 },
    { x: -63.6, z: -5.2, dx: -1, dz: 0, y: 1.02 },
  ]) {
    panel(out, door, 'carved', 0, door.y, 4.4, 3.84, 0.05, trim);
    panel(out, door, 'glass', 0, door.y, 3.42, 3.29, 0.095, glazing);
    if (detail > 1) panel(out, door, 'carved', 0, door.y, 0.095, 3.29, 0.12, pale);
  }
}
function southStair(out, detail) {
  const center = -1.48,
    width = 23.6;
  const flights = [
    { near: 24.58, far: 35.93, upper: 7.3, lower: 5.27, steps: 11 },
    { near: 37.83, far: 42.85, upper: 5.27, lower: 4.12, steps: 6 },
  ];
  for (const { near, far, upper, lower, steps } of flights) {
    const count = detail ? steps : 1;
    for (let i = 0; i < count; i++) {
      const a = near + (i * (far - near)) / count,
        b = near + ((i + 1) * (far - near)) / count;
      const y = upper - (i * (upper - lower)) / count;
      B(out, 'ashlar', center, 1.7, (a + b) / 2, width, y - 1.7, b - a, i % 2 ? base : trim);
    }
  }
  B(out, 'ashlar', center, 1.7, 36.88, width, 3.57, 1.9, trim);
}
function shaft(out, x, z, bottom, upper, r, detail) {
  const sides = [4, 6, 12, 16][detail];
  const steps = [
    [bottom, r * 1.27, r * 1.27],
    [bottom + 0.47, r * 1.27, r * 1.27, 'granite', trim],
    [bottom + 0.83, r * 1.04, r * 1.04, 'carved', pale],
    [upper - 1.35, r * 0.85, r * 0.85, 'granite', pale],
    [upper - 0.46, r * 1.22, r * 1.22, 'carved', pale],
    [upper, r * 1.33, r * 1.33, 'carved', trim],
  ];
  const layers =
    detail === 0
      ? [steps[0], steps[3].map((value, i) => (i === 0 ? upper : value))]
      : detail === 1
        ? [steps[0], steps[3], steps[5]]
        : steps;
  profile(out, layers, sides, [x, z]);
}
function portico(out, facing, width, count, detail, { depth = 4.3, pediment = false } = {}) {
  const spacing = (width - 3.6) / (count - 1);
  for (let i = 0; i < count; i++) {
    const [x, z] = pointOn(facing, -width / 2 + 1.8 + i * spacing, depth);
    shaft(out, x, z, 7.3, 26.2, pediment ? 1.18 : 0.96, detail);
  }
  const eave = depth + 1.42;
  const [midX, midZ] = pointOn(facing, 0, eave / 2);
  const [spanX, spanZ] = facing.dx ? [eave, width] : [width, eave];
  B(out, 'granite', midX, 26.2, midZ, spanX, 3.3, spanZ, wall);
  B(out, 'carved', midX, 29.5, midZ, spanX, 0.85, spanZ, pale);
  if (!pediment) return;
  const end = depth + 1.42;
  const left = local(facing, -width / 2, 30.35, end),
    right = local(facing, width / 2, 30.35, end),
    peak = local(facing, 0, 36.1, end);
  const inner = [
    local(facing, -width / 2 + 1.15, 31.04, end + 0.07),
    local(facing, width / 2 - 1.15, 31.04, end + 0.07),
    local(facing, 0, 35.18, end + 0.07),
  ];
  out.addTriangle(
    'carved',
    'palette:#ffffff',
    [left, right, peak],
    [facing.dx, 0, facing.dz],
    [
      [0, 0],
      [width, 0],
      [width / 2, 5.75],
    ],
    pale,
  );
  out.addTriangle(
    'granite',
    'palette:#ffffff',
    inner,
    [facing.dx, 0, facing.dz],
    [
      [0, 0],
      [width, 0],
      [width / 2, 5.75],
    ],
    wall,
  );
  for (const [one, two] of [
    [left, peak],
    [peak, right],
  ]) {
    const joist = [
      one,
      two,
      two.map((v, i) => v - (i === 0 ? facing.dx * end : i === 2 ? facing.dz * end : 0)),
      one.map((v, i) => v - (i === 0 ? facing.dx * end : i === 2 ? facing.dz * end : 0)),
    ];
    quad(out, 'slate', joist, normalFor(...joist), darkSlate);
  }
  // The inner end of the little gable roof stands clear above the main roof: close it with the wall.
  const back = [right, left, peak].map((p) => [p[0] - facing.dx * end, p[1], p[2] - facing.dz * end]);
  out.addTriangle(
    'granite',
    'palette:#ffffff',
    back,
    [-facing.dx, 0, -facing.dz],
    [
      [0, 0],
      [width, 0],
      [width / 2, 5.75],
    ],
    wall,
  );
}
const bridgeBands = [
  {
    x: -1.48,
    z: 13.2,
    dx: 0,
    dz: 1,
    rows: [
      { from: -54, to: -18, bays: 6 },
      { from: -16, to: 16, bays: 5 },
      { from: 18, to: 54, bays: 6 },
    ],
  },
  {
    x: -1.48,
    z: -24,
    dx: 0,
    dz: -1,
    rows: [
      { from: -51, to: -18, bays: 6 },
      { from: 18, to: 51, bays: 6 },
    ],
  },
  { x: 52.6, z: -4.55, dx: 1, dz: 0, rows: [{ from: -14, to: 14, bays: 5 }] },
  { x: -55.55, z: -4.55, dx: -1, dz: 0, rows: [{ from: -14, to: 14, bays: 5 }] },
];

function mainBuilding(out, detail) {
  foundation(out, detail);
  southStair(out, detail);
  B(out, 'granite', -1.48, 7.28, -5.4, 108.16, 22.98, 37.2, wall);
  B(out, 'granite', -1.48, 7.28, -24.4, 34.4, 22.98, 23.7, wall);
  B(out, 'carved', -1.48, 29.55, -5.4, 109.1, 0.9, 38.1, pale);
  B(out, 'slate', -1.48, 30.45, -5.4, 108.48, 0.38, 37.45, darkSlate);
  B(out, 'granite', -1.48, 30.82, -5.4, 119.0, 1.15, 47.9, wall);
  B(out, 'slate', -1.48, 31.97, -5.4, 118.7, 0.36, 47.4, darkSlate);
  B(out, 'slate', -1.48, 29.95, -24.4, 33.9, 1.35, 23.15, darkSlate);
  if (detail) for (const f of bridgeBands) wingWall(out, f, detail);
  if (detail) {
    for (const side of [-1, 1]) {
      const f = { ...bridgeBands[0], x: -1.48 + side * 36.25 };
      portico(out, f, 37.2, 8, detail, { depth: 4.45 });
    }
  }
  portico(out, bridgeBands[0], 33.4, 6, detail, { depth: 9.6, pediment: true });
  const northEntry = { ...bridgeBands[1], z: -36.25 };
  portico(out, northEntry, 33.6, 6, detail, { depth: 3.9, pediment: true });
  portico(out, bridgeBands[2], 30.4, 6, detail, { depth: 5.8, pediment: true });
  portico(out, bridgeBands[3], 30.4, 6, detail, { depth: 5.8, pediment: true });
  if (detail) {
    plazaEntrances(out, detail);
    for (const side of [0, 1, 2, 3]) {
      const f = side === 1 ? northEntry : bridgeBands[side];
      for (const u of [-8.2, 0, 8.2]) panel(out, f, 'glass', u, 7.55, 3.04, 5.95, 0.11, glazing);
    }
  }
}

function dome(out, detail) {
  const sides = [14, 24, 40, 52][detail];
  const tiers = [
    [31.95, 15.6, 'granite', wall],
    [34.4, 15.6, 'granite', wall],
    [35.3, 14.9, 'carved', pale],
    [38.0, 12.9, 'granite', wall],
    [39.2, 11.6, 'carved', trim],
    [41.0, 11.6, 'granite', wall],
    [42.3, 10.55, 'carved', pale],
    [52.3, 10.55, 'granite', wall],
    [53.1, 11.36, 'carved', pale],
    [54.5, 11.36, 'granite', wall],
    [55.2, 9.75, 'carved', pale],
    [56.7, 9.75, 'dome', silver],
    [61.1, 9.45, 'dome', silver],
    [64.8, 8.71, 'dome', silver],
    [68.5, 7.35, 'dome', silver],
    [71.45, 5.54, 'dome', silver],
    [74.08, 3.52, 'dome', silver],
    [76.2, 2.15, 'dome', silver],
    [76.9, 2.33, 'carved', pale],
    [78.5, 2.18, 'carved', pale],
    [82.5, 1.81, 'granite', wall],
    [83.1, 2.08, 'carved', pale],
    [84.0, 1.75, 'dome', silver],
    [85.18, 0.9, 'dome', silver],
    [86.868, 0.064, 'dome', silver],
  ];
  const ringsForModel =
    detail > 1
      ? tiers
      : tiers.filter((_, i) => [0, 2, 4, 6, 7, 10, 11, 13, 15, 17, 20, 22, 24].includes(i));
  profile(
    out,
    ringsForModel.map(([y, r, slot, tint]) => [y, r, r, slot, tint]),
    sides,
    domeCenter,
  );
  if (!detail) return;
  const count = 16;
  for (let i = 0; i < count; i++) {
    const t = (Math.PI * 2 * i) / count;
    const dx = Math.cos(t),
      dz = Math.sin(t);
    const at = { x: domeCenter[0] + dx * 10.55, z: domeCenter[1] + dz * 10.55, dx, dz };
    panel(out, at, 'glass', 0, 44.15, 1.74, 5.55, 0.042, glazing);
    panel(out, at, 'carved', 0, 43.83, 2.03, 0.34, 0.11, pale);
    const angle = t + Math.PI / count;
    shaft(
      out,
      domeCenter[0] + 10.57 * Math.cos(angle),
      domeCenter[1] + 10.57 * Math.sin(angle),
      42.35,
      52.3,
      0.5,
      detail,
    );
    const lantern = { x: domeCenter[0] + dx * 2.05, z: domeCenter[1] + dz * 2.05, dx, dz };
    if (i % 2 === 0) panel(out, lantern, 'glass', 0, 79.05, 0.51, 2.07, 0.11, glazing);
  }
  if (detail === 1) return;
  const rings = tiers.slice(10, 18);
  for (let rib = 0; rib < 16; rib++) {
    const angle = (rib * Math.PI) / 8;
    for (let i = 1; i < rings.length; i++) {
      const [low, upper] = [rings[i - 1], rings[i]];
      const ring = (tier, a) =>
        radialRing(tier[0], tier[1] + 0.056, tier[1] + 0.056, sides, domeCenter, a)[0];
      const p = [
        ring(low, angle - 0.009),
        ring(low, angle + 0.009),
        ring(upper, angle + 0.009),
        ring(upper, angle - 0.009),
      ];
      quad(out, 'dome', p, normalFor(...p), trim);
    }
  }
}

function build(out, detail) {
  mainBuilding(out, detail);
  dome(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
