import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  outwardRing,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.98 },
  tide: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.91 },
  scree: { slot: 'wall', graph: 'gravel', roughness: 0.96 },
  leaf: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'Coastal scrub color range',
    roughness: 0.98,
  },
  tidewater: {
    slot: 'foundation',
    localRef: 'palette:#ffffff',
    name: 'Flooded shoal',
    roughness: 0.44,
  },
};

const { east, south } = site.axes;
const P = (x, y, z) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const lithics = [
  '77776e',
  '807f74',
  '8a897d',
  '838477',
  '73726a',
  '89877d',
  '929184',
  '837e72',
].map(rgb);
const wet = ['3c3d32', '464639', '514d3c', '5d5542', '6c6252'].map(rgb);
const scrub = ['48513c', '535e43', '66704b', '3f4d39', '6c7554', '788163'].map(rgb);
const hash = (a, b, c) =>
  (((a * 3107 + b * 2137 + c * 1753) * 11) ^ ((a * 379 + b * 2999 + c * 601) * 19)) >>> 0;
const choose = (palette, a, b, c) => palette[hash(a, b, c) % palette.length];

// Height, center X/Z, half-width and half-depth. The undercut below the low shelf and
// asymmetric upper slices are controlled separately for the two stacks.
const rocks = [
  [
    [-1.24, -15.85, 4.17, 5.34, 3.98],
    [0.08, -15.79, 4.15, 5.03, 3.71],
    [0.83, -16.13, 4.19, 4.36, 3.25],
    [1.67, -15.1, 4.02, 7.08, 5.33],
    [2.39, -14.82, 3.91, 7.62, 5.81],
    [3.24, -14.63, 3.36, 6.83, 5.5],
    [5.17, -13.97, 2.68, 6.61, 5.42],
    [7.16, -12.79, 2.11, 5.7, 4.99],
    [8.93, -9.36, 1.57, 5.29, 4.46],
    [9.97, -9.65, 1.41, 5.11, 4.33],
    [10.89, -10.71, 1.21, 4.04, 3.63],
    [11.63, -10.36, 0.85, 3.03, 2.92],
    [11.98, -10.94, 0.6, 1.72, 1.41],
  ],
  [
    [-1.21, 11.84, -1.9, 5.41, 3.09],
    [0.08, 11.68, -1.63, 4.43, 2.81],
    [0.79, 11.83, -1.55, 4.76, 3.13],
    [1.62, 13.07, -1.18, 7.32, 4.89],
    [2.27, 13.69, -0.97, 7.57, 5.09],
    [3.11, 13.18, -1.1, 7.23, 4.65],
    [4.51, 11.95, -1.51, 6.03, 4.08],
    [5.95, 10.29, -1.99, 5.52, 3.83],
    [7.7, 8.57, -2.26, 4.87, 3.53],
    [9.14, 6.25, -2.68, 4.01, 3.16],
    [10.48, 5.61, -2.74, 3.37, 2.49],
    [11.22, 6.12, -2.83, 2.77, 2.03],
    [11.89, 7.27, -3.08, 1.74, 1.18],
  ],
];

function cliffPoint(rock, row, index, steps, detail) {
  const [h, x, z, rx, rz] = row,
    angle = (index / steps) * Math.PI * 2;
  const shift = rock === 0 ? 0.78 : 2.59;
  const edge =
    Math.cos(angle * 5 + shift + 0.23 * h) * 0.069 + Math.sin(angle * 3 + shift - 0.35 * h) * 0.097;
  const fine =
    detail *
    (Math.cos(angle * 9 + shift + h * 0.51) * 0.058 + Math.sin(angle * 13 - h * 0.91) * 0.035);
  const angularDistance = (a) => Math.abs(Math.atan2(Math.sin(angle - a), Math.cos(angle - a)));
  const fissureA =
    Math.max(0, 1 - angularDistance(1.17 + 0.089 * h + rock * 0.79) / 0.21) *
    Math.min(1, Math.max(0, (h - 2.3) * 0.68));
  const fissureB =
    Math.max(0, 1 - angularDistance(5.81 - 0.072 * h - rock * 0.31) / 0.16) *
    Math.min(1, Math.max(0, (h - 3.1) * 0.32));
  const magnitude = 1 + edge + fine - detail * (0.116 * fissureA + 0.099 * fissureB);
  const frost =
    (Math.sin(angle * 3 + shift) * 0.44 +
      Math.cos(angle * 7 + 0.39 * h) * 0.28 +
      detail * 0.16 * Math.sin(angle * 11 + h * 0.73)) *
    Math.min(1.21, Math.abs(h) * 0.37 + 0.22);
  return [x + Math.cos(angle) * rx * magnitude, h + frost, z + Math.sin(angle) * rz * magnitude];
}

function surfaceTri(o, slot, a, b, c, color) {
  tri(o, slot, P(...a), P(...b), P(...c), color);
}

function shoal(o) {
  // The archive excludes the entire combined outline from water. Use a narrow submerged
  // fill within that exact hole so the shoal reads wet when native water leaves it exposed.
  // Ocean overlays at sea datum sit above this surface when their coverage is continuous.
  const polygon = outwardRing(site.land);
  extrude(withFootprintCaps(o), 'tidewater', polygon, -0.16, -0.073, rgb('2d6571'), {
    bottom: true,
  });
}

function rockStack(o, rock, stage) {
  const rows = rocks[rock];
  const sample =
    stage === 0
      ? [0, 1, 2, 4, 6, 8, 10, 12]
      : stage === 1
        ? [0, 1, 2, 3, 4, 6, 8, 9, 10, 12]
        : rows.map((_, i) => i);
  const steps = [15, 24, 42, 68][stage],
    detail = [0, 0.44, 0.78, 1][stage];
  const mesh = sample.map((i) =>
    Array.from({ length: steps }, (_, j) => cliffPoint(rock, rows[i], j, steps, detail)),
  );
  for (let i = 1; i < mesh.length; i++)
    for (let j = 0; j < steps; j++) {
      const k = (j + 1) % steps,
        a = mesh[i - 1][j],
        b = mesh[i - 1][k],
        c = mesh[i][k],
        d = mesh[i][j];
      const h = rows[sample[i]][0],
        sur = h <= 2.39 ? 'tide' : 'rock';
      const t = choose(h < 1.67 ? wet : lithics, rock, Math.floor(j / (steps / 14)), i);
      const s = h > 2.39 && stage >= 2 && j % 3 === 0 ? choose(lithics, rock, j, i + 8) : t;
      if ((j + i) % 2 === 0) {
        surfaceTri(o, sur, a, d, c, t);
        surfaceTri(o, sur, a, c, b, s);
      } else {
        surfaceTri(o, sur, a, d, b, t);
        surfaceTri(o, sur, d, c, b, s);
      }
    }
  const last = mesh.at(-1),
    first = mesh[0],
    top = rows.at(-1);
  const crown = [top[1] - 0.2, top[0] + 0.23, top[2] + 0.28];
  const low = [rows[0][1], rows[0][0] - 0.04, rows[0][2]];
  for (let j = 0; j < steps; j++) {
    const k = (j + 1) % steps;
    surfaceTri(o, 'rock', crown, last[k], last[j], choose(lithics, j, 3, rock));
    surfaceTri(o, 'tide', low, first[j], first[k], wet[1]);
  }
}

function patch(o, id, x, y, z, rx, h, rz, stage, plant) {
  const sides = stage < 2 ? 5 : stage === 2 ? 8 : 10,
    slot = plant ? 'leaf' : 'scree';
  const colors = plant ? scrub : [wet[3], lithics[2], wet[4], lithics[5]];
  const top = [x + 0.22 * rx, y + h, z - 0.22 * rz];
  const rim = (i, profile) => {
    const a = (i / sides) * Math.PI * 2,
      noise = 1 + 0.16 * Math.sin(a * 3 + id * 0.71) + 0.09 * Math.cos(a * 5 + 0.54);
    return [
      x + Math.cos(a) * rx * profile * noise,
      y + h * (profile === 1 ? 0.28 : 0.73),
      z + Math.sin(a) * rz * profile * noise,
    ];
  };
  for (let i = 0; i < sides; i++) {
    if (stage === 0) {
      surfaceTri(o, slot, top, rim(i + 1, 1), rim(i, 1), choose(colors, 0, id, i));
      continue;
    }
    const a = rim(i, 1),
      b = rim(i + 1, 1),
      c = rim(i + 1, 0.64),
      d = rim(i, 0.64);
    surfaceTri(o, slot, a, d, c, choose(colors, 0, id, i));
    surfaceTri(o, slot, a, c, b, choose(colors, 0, id + 1, i));
    surfaceTri(o, slot, top, c, d, choose(colors, 1, id, i));
  }
}

function looseRock(o, stage) {
  const clusters = [
    [-9.05, 0.01, 1.18, 2.86, 0.67, 1.48],
    [-5.44, 0.01, -0.7, 1.92, 0.36, 1.13],
    [-2.78, -0.07, -2.39, 2.02, 0.42, 0.98],
    [0.28, -0.12, -3.3, 1.81, 0.28, 0.95],
    [2.22, -0.06, -4.33, 1.25, 0.49, 0.82],
    [4.19, -0.11, -4.82, 1.43, 0.28, 1.02],
  ];
  clusters.slice(0, stage === 0 ? 3 : 6).forEach((v, i) => {
    patch(o, i, ...v, stage, false);
  });
}

function shrubs(o, stage) {
  const profiles = [
    [
      [11, 0.23, 0.92, 0.39, 0.72],
      [11, 3.67, 0.8, 0.43, 0.65],
      [12, 2.04, 0.91, 0.46, 0.78],
      [10, 4.54, 0.51, 0.31, 0.49],
      [8, 1.47, 0.43, 0.31, 0.67],
      [9, 2.51, 0.55, 0.46, 0.54],
      [6, 0.68, 0.46, 0.29, 0.53],
      [7, 5.29, 0.47, 0.26, 0.41],
      [10, 3.31, 0.54, 0.34, 0.36],
    ],
    [
      [11, 1.05, 0.73, 0.46, 0.7],
      [12, 2.35, 0.6, 0.3, 0.58],
      [8, 0.74, 0.62, 0.43, 0.57],
      [7, 1.25, 0.4, 0.35, 0.53],
      [7, 2.43, 0.53, 0.33, 0.5],
      [6, 0.4, 0.59, 0.39, 0.52],
      [5, 6.03, 0.37, 0.31, 0.51],
      [9, 3.25, 0.57, 0.32, 0.51],
      [10, 3.54, 0.65, 0.39, 0.52],
    ],
  ];
  const count = [2, 4, 7, 9][stage];
  for (const [r, plants] of profiles.entries()) {
    plants.slice(0, count).forEach(([i, sector, w, h, z], j) => {
      const [x, y, v] = cliffPoint(r, rocks[r][i], sector, Math.PI * 2, 0.6);
      const row = rocks[r][i];
      const dx = x - row[1],
        dz = v - row[2],
        inset = i === 12 ? 0.74 : 0.91;
      patch(
        o,
        r * 23 + j,
        row[1] + dx * inset,
        y - 0.13,
        row[2] + dz * inset,
        w * 1.23,
        h * 1.44,
        z * 1.17,
        stage,
        true,
      );
      if (stage === 3 && j % 2 === 0)
        patch(
          o,
          r * 23 + j + 42,
          x - 0.26 * dx + 0.25 * w,
          y + 0.1,
          v - 0.26 * dz + 0.4 * z,
          0.52 * w,
          0.72 * h,
          0.67 * z,
          stage,
          true,
        );
    });
    const top = rocks[r].at(-1);
    patch(
      o,
      77 + r,
      top[1] - 0.33,
      top[0] - 0.11,
      top[2] + 0.24,
      r === 0 ? 1.53 : 0.81,
      r === 0 ? 0.78 : 0.44,
      1.04,
      stage,
      true,
    );
  }
}

export function buildLevel(o, stage) {
  shoal(o);
  rockStack(o, 0, stage);
  rockStack(o, 1, stage);
  looseRock(o, stage);
  shrubs(o, stage);
}
export const buildSkyline = (o) => buildLevel(o, 0);
export const buildDistrict = (o) => buildLevel(o, 1);
export const buildStreet = (o) => buildLevel(o, 2);
export const buildCloseup = (o) => buildLevel(o, 3);
export const buildMaster = buildCloseup;
