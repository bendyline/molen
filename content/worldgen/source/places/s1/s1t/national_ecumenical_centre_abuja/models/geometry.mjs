import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  beam,
  beamPath,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.9 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.8 },
  copper: { slot: 'roof', graph: 'metal_painted', roughness: 0.64 },
  glass: { slot: 'window', localRef: 'palette:#587875', roughness: 0.5 },
};
const cream = rgb('bab4a2');
const limestone = rgb('98917f');
const trim = rgb('d8d0bc');
const copper = rgb('b38c4b');
const copperShade = rgb('977342');
const glass = rgb('505e5b');
const stained = [rgb('628376'), rgb('93805b'), rgb('735f61')];

const nave = [
  [-29.26, 42.64],
  [-34.08, 36.59],
  [-28.61, 31.03],
  [-33.43, 26.04],
  [-28.37, 20.56],
  [-33.11, 15.98],
  [-27.71, 11.07],
  [-27.47, 0.6],
  [-32.22, -3.97],
  [-27.72, -9.13],
  [-27.24, -19.43],
  [-31.57, -24.09],
  [-27.57, -29.57],
  [-31.17, -34.8],
  [-27, -39.47],
  [-30.52, -44.29],
  [-30.28, -50.51],
  [-21.28, -59.75],
  [28.11, -58.38],
  [34.17, -53.64],
  [33.84, -48.9],
  [39.32, -43.83],
  [34.42, -38.59],
  [39.08, -33.36],
  [33.93, -28.29],
  [38.76, -23.3],
  [33.61, -18.23],
  [33.2, -8.58],
  [38.11, -3.18],
  [32.64, 1.32],
  [32.8, 11.7],
  [37.47, 16.93],
  [32.32, 22.01],
  [37.96, 26.83],
  [32.24, 32.23],
  [38.62, 37.54],
  [32.33, 43.27],
  [15, 66.09],
  [13.28, 66.01],
  [5.26, 57.84],
  [-19.51, 65.78],
];
const towerPad = [
  [-57.62, 76.18],
  [-58.19, 74.38],
  [-57.7, 70.46],
  [-56.56, 68.74],
  [-55.09, 67.59],
  [-53.04, 67.18],
  [-50.92, 67.18],
  [-49.28, 67.92],
  [-47.73, 69.31],
  [-46.75, 71.03],
  [-46.58, 72.91],
  [-46.83, 74.87],
  [-47.72, 76.75],
  [-49.2, 77.9],
  [-50.75, 78.63],
  [-52.79, 79.04],
  [-56.07, 77.57],
];
const crossPlan = [
  [-50.42, 74.95],
  [-50.67, 77.98],
  [-54.51, 77.9],
  [-54.27, 74.87],
  [-57.46, 74.87],
  [-57.21, 70.78],
  [-54.19, 71.03],
  [-54.19, 67.84],
  [-50.1, 68.08],
  [-50.34, 71.11],
  [-47.32, 71.35],
  [-47.4, 75.2],
];

function face(out, slot, points, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    tint,
  );
}

function mass(out, ring, low, high, slot, tint) {
  for (const [i, [x, z]] of ring.entries()) {
    const [u, v] = ring[(i + 1) % ring.length];
    quad(
      out,
      slot,
      [
        [x, low, z],
        [u, low, v],
        [u, high, v],
        [x, high, z],
      ],
      [v - z, 0, x - u],
      tint,
    );
  }
  const tris = earcut(ring.flat());
  for (let i = 0; i < tris.length; i += 3) {
    const points = [tris[i], tris[i + 1], tris[i + 2]].map((index) => ring[index]);
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points.map(([x, z]) => [x, high, z]),
      [0, 1, 0],
      points,
      tint,
    );
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points.map(([x, z]) => [x, low, z]),
      [0, -1, 0],
      points,
      tint,
    );
  }
}

function roofRing(x, z, y, width, length) {
  return [
    [x - width / 2, y, z - length / 2],
    [x - width / 2, y, z + length / 2],
    [x + width / 2, y, z + length / 2],
    [x + width / 2, y, z - length / 2],
  ];
}

function roof(out, x, z, width, length, eave, peak, narrowWidth, narrowLength, tint) {
  loft(
    out,
    'copper',
    [
      roofRing(x, z, eave - 0.35, width, length),
      roofRing(x, z, eave, width, length),
      roofRing(x, z, peak, narrowWidth, narrowLength),
    ],
    tint,
  );
}

function gable(out, x, z, width, depth, low, peak) {
  const left = x - width / 2;
  const right = x + width / 2;
  const back = z - depth;
  const a = [left, low, z];
  const b = [right, low, z];
  const c = [x, peak, z];
  face(out, 'trim', [a, b, c], trim);
  loft(
    out,
    'copper',
    [
      roofRing(x, z - depth / 2, low, width + 0.44, depth),
      roofRing(x, z - depth / 2, peak + 0.24, 0.4, depth + 0.28),
    ],
    copper,
  );
  const apex = [x, peak - 0.95, z + 0.022];
  face(
    out,
    'glass',
    [[left + 0.99, low + 0.24, z + 0.022], [right - 0.99, low + 0.24, z + 0.022], apex],
    glass,
  );
  beamPath(out, 'trim', [[left, low, z + 0.08], c, [right, low, z + 0.08]], 0.39, 0.28, trim);
}

function glazing(out, edge, fraction, width, top, detail, tint) {
  const [[x, z], [u, v]] = edge;
  const length = Math.hypot(u - x, v - z);
  const nx = (v - z) / length;
  const nz = (x - u) / length;
  const point = (offset, y, depth = 0.06) => [
    x + (u - x) * (fraction + offset / length) + nx * depth,
    y,
    z + (v - z) * (fraction + offset / length) + nz * depth,
  ];
  const left = -width / 2;
  const right = width / 2;
  const spring = top - 1.44;
  quad(
    out,
    'glass',
    [point(left, 0.51), point(right, 0.51), point(right, spring), point(left, spring)],
    [nx, 0, nz],
    tint,
  );
  face(out, 'glass', [point(right, spring), point(left, spring), point(0, top)], tint);
  if (!detail) return;
  beamPath(
    out,
    'trim',
    [
      point(left, 0.51, 0.12),
      point(left, spring, 0.12),
      point(0, top, 0.12),
      point(right, spring, 0.12),
      point(right, 0.51, 0.12),
    ],
    0.15,
    0.12,
    trim,
  );
  beam(out, 'trim', point(0, 0.52, 0.12), point(0, top - 0.25, 0.12), 0.12, 0.1, trim);
}

function front(out, detail) {
  gable(out, -12.8, 61.8, 13.4, 14.2, 7.9, 14.2);
  gable(out, 0.76, 59.5, 13.8, 13.5, 8.1, 17.6);
  gable(out, 13.6, 62.8, 11.8, 13, 7.9, 13.1);
  const westFacade = [
    [5.26, 57.84],
    [-19.51, 65.78],
  ];
  const eastFacade = [
    [13.28, 66.01],
    [5.26, 57.84],
  ];
  glazing(out, westFacade, 0.176, 6.9, 6.86, detail, glass);
  glazing(out, westFacade, 0.675, 5.7, 6.48, detail, stained[0]);
  glazing(out, eastFacade, 0.4, 5.5, 6.61, detail, stained[1]);
  if (detail) {
    const wing = [
      [32.33, 43.27],
      [15, 66.09],
    ];
    for (const [index, fraction] of [0.22, 0.43, 0.65, 0.84].entries())
      glazing(out, wing, fraction, 3.2, 5.24, 0, stained[index % stained.length]);
  }
  for (let i = 0; i < 10; i++) {
    const bottom = i === 9 ? -2.1 : -1.6;
    box(out, 'base', [-4.5, bottom, 58.48], [5.3, 0.56 - i * 0.228, 60.5 + i * 0.54], limestone);
  }
}

function bays(out, tier) {
  const stations = [-43.7, -33.4, -23.7, -3.6, 16.5, 26.5, 37.1];
  for (const s of [-1, 1]) {
    for (const z of stations) {
      const edge = s > 0 ? 33.3 : -27.4;
      const fin = s > 0 ? 38.0 : -32.0;
      beamPath(
        out,
        'concrete',
        [
          [fin, 0.42, z],
          [edge + s * 0.66, 7.9, z],
          [edge - s * 3.7, 13.5, z],
        ],
        0.81,
        0.96,
        cream,
      );
    }
  }
  if (!tier) return;
  for (const [i, [x, z]] of nave.entries()) {
    const [u, v] = nave[(i + 1) % nave.length];
    const length = Math.hypot(u - x, v - z);
    if (length < 7 || Math.abs(z - v) < 6 || Math.abs(x - u) > 12) continue;
    const dx = (0.04 * (v - z)) / length;
    const dz = (0.04 * (x - u)) / length;
    const onWall = (t, y) => [x + (u - x) * t + dx, y, z + (v - z) * t + dz];
    const count = tier === 1 ? 2 : 3;
    for (let j = 0; j < count; j++) {
      const t = (j + 0.5) / count;
      face(
        out,
        'glass',
        [onWall(t + 0.09, 1.65), onWall(t - 0.09, 1.65), onWall(t, 6.1)],
        stained[(i + j) % stained.length],
      );
      if (tier === 3) beam(out, 'trim', onWall(t, 1.66), onWall(t, 5.65), 0.044, 0.044, trim);
    }
  }
}

function bellTower(out, detail) {
  const x = -52.4,
    z = 73.15;
  mass(out, towerPad, -2.6, 2.1, 'base', limestone);
  mass(out, crossPlan, -0.3, 12.8, 'concrete', cream);
  const ring = (y, width) => roofRing(x, z, y, width, width);
  loft(out, 'concrete', [ring(11.55, 4.12), ring(40.3, 2.98), ring(49.55, 1.96)], cream);
  beam(out, 'concrete', [x - 4.4, 44.65, z], [x + 4.4, 44.65, z], 1.55, 1.24, cream);
  beam(out, 'concrete', [x, 44.65, z - 3.33], [x, 44.65, z + 3.33], 1.34, 1.12, cream);
  face(
    out,
    'trim',
    [
      [x - 1.12, 49.55, z - 1.12],
      [x, 51.5, z],
      [x + 1.12, 49.55, z - 1.12],
    ],
    trim,
  );
  if (detail) {
    for (const s of [-1, 1]) {
      const v = z + s * 2.04;
      box(out, 'glass', [x - 0.54, 4.1, v - 0.1], [x + 0.54, 10.1, v + 0.1], glass);
    }
  }
  box(out, 'trim', [x - 0.31, 49.5, z - 0.31], [x + 0.31, 55, z + 0.31], trim);
  box(out, 'trim', [x - 1.81, 52.6, z - 0.3], [x + 1.81, 53.18, z + 0.3], trim);
}

function build(out, tier) {
  mass(out, nave, -3.4, 0.48, 'base', limestone);
  mass(out, nave, 0.44, 7.04, 'concrete', cream);
  roof(out, 2, -2.3, 63.1, 111.2, 7.3, 20.4, 13.7, 58.8, copperShade);
  roof(out, 4.86, -3.05, 27.5, 29, 17.65, 25, 1.3, 2.7, copper);
  roof(out, 2.35, -42.5, 58.4, 26.8, 7.42, 16.85, 16.2, 8.1, copper);
  box(out, 'trim', [4.63, 24.82, -3.23], [5.11, 29.45, -2.77], trim);
  box(out, 'trim', [3.36, 27.8, -3.23], [6.38, 28.25, -2.77], trim);
  front(out, tier);
  if (tier) bays(out, tier);
  bellTower(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
