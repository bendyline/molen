import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  white: { graph: 'stone_marble', slot: 'wall', roughness: 0.76, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.82, metallic: 0 },
  base: { graph: 'stone_sandstone', slot: 'foundation', roughness: 0.9, metallic: 0 },
  gold: { graph: 'metal_painted', slot: 'trim', roughness: 0.48, metallic: 0.47 },
  glass: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.38, metallic: 0.13 },
};
const marble = [0.93, 0.88, 0.77];
const pale = [0.97, 0.93, 0.82];
const ivory = [0.84, 0.79, 0.66];
const base = [0.74, 0.69, 0.58];
const gold = [0.83, 0.58, 0.18];
const glass = [0.22, 0.29, 0.29];
const recess = [0.25, 0.22, 0.17];

function radial(out, slot, x, z, profile, sides, tint, fluting = 0) {
  loft(
    out,
    slot,
    profile.map(([y, radius]) =>
      Array.from({ length: sides }, (_, i) => {
        const angle = (-2 * Math.PI * i) / sides;
        const r = radius * (1 + fluting * Math.cos((sides / 2) * angle));
        return [x + r * Math.cos(angle), y, z + r * Math.sin(angle)];
      }),
    ),
    tint,
  );
}

function dome(out, x, y, z, radius, height, main, detail) {
  const sides = main ? [12, 20, 40][detail] : [6, 10, 16][detail];
  const shape =
    main && detail > 0
      ? [
          [0, 0.71],
          [0.1, 0.75],
          [0.3, 0.96],
          [0.46, 1],
          [0.61, 0.94],
          [0.76, 0.77],
          [0.89, 0.54],
          [0.97, 0.31],
          [1, 0.16],
        ]
      : [
          [0, 0.71],
          [0.42, 1],
          [0.72, 0.8],
          [1, 0.16],
        ];
  radial(
    out,
    'white',
    x,
    z,
    shape.map(([t, r]) => [y + t * height, r * radius]),
    sides,
    pale,
    main && detail ? 0.045 : 0,
  );
  const start = y + height;
  const end = start + (main ? 3.27 : 1.51);
  const r = radius * 0.145;
  if (detail === 0 && !main) {
    box(out, 'gold', [x - r, start, z - r], [x + r, end, z + r], gold);
  } else {
    radial(
      out,
      'gold',
      x,
      z,
      [
        [start, r],
        [start + 0.29, r],
        [start + 0.48, r * 0.45],
        [end - 0.58, r * 0.38],
        [end - 0.35, r * 0.63],
        [end, r * 0.13],
      ],
      main ? 8 : 6,
      gold,
    );
  }
}

function inset(out, x, y, z, width, shoulder, face, segments, framed, tint) {
  const r = width * 0.5;
  const faceZ = z + face * 0.028;
  const window = [
    [x - r, y, faceZ],
    [x + r, y, faceZ],
    [x + r, y + shoulder, faceZ],
    [x - r, y + shoulder, faceZ],
  ];
  if (face < 0) window.reverse();
  quad(out, 'glass', window, [0, 0, face], tint);
  const arc = (i, radius, depth) => {
    const a = (face * i * Math.PI) / segments;
    return [x + Math.cos(a) * radius, y + shoulder + Math.abs(Math.sin(a)) * radius * 0.93, depth];
  };
  for (let i = 0; i < segments; i++) {
    const points = [[x, y + shoulder, faceZ], arc(i, r, faceZ), arc(i + 1, r, faceZ)];
    if (face < 0) [points[1], points[2]] = [points[2], points[1]];
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      points,
      [0, 0, face],
      [
        [0.5, 0],
        [0, 1],
        [1, 1],
      ],
      tint,
    );
    if (framed) {
      const fz = faceZ + face * 0.046;
      const arch = [
        arc(i, r, fz),
        arc(i, r + 0.16, fz),
        arc(i + 1, r + 0.16, fz),
        arc(i + 1, r, fz),
      ];
      if (face < 0) arch.reverse();
      quad(out, 'stone', arch, normalFor(...arch.slice(0, 3)), pale);
    }
  }
}

function ledge(out, y, width, near, far, thickness, tint = pale) {
  box(out, 'stone', [-width, y, far], [width, y + thickness, near], tint);
}

function shrine(out, detail) {
  box(out, 'base', [-21.4, 0, -16.2], [21.4, 0.52, 18.1], base);
  box(out, 'white', [-18.8, 0.52, -14.73], [18.8, 7.1, 11.95], marble);
  box(out, 'white', [-17.6, 7.1, -14.3], [17.6, 13.24, 11.62], marble);
  box(out, 'white', [-16.4, 13.24, -13.5], [16.4, 19, 11.3], marble);
  ledge(out, 6.45, 19.3, 15.72, -15.1, 0.61);
  ledge(out, 12.19, 18.3, 15.32, -14.7, 0.55);
  ledge(out, 18.55, 17.9, 13.14, -14.33, 0.67);
  ledge(out, 19.22, 16.98, 12.35, -14.08, 0.52, ivory);
  box(out, 'white', [-6.92, 0.52, 11.94], [6.92, 10.28, 14.4], marble);
  box(out, 'stone', [-6.49, 0.53, 14.39], [6.49, 1.11, 19.4], ivory);
  box(out, 'gold', [-4.78, 5.91, 14.39], [4.78, 6.49, 14.66], gold);
  box(out, 'stone', [-7.33, 10.28, 11.83], [7.33, 11, 14.83], pale);
  inset(out, 0, 1.11, 14.4, 5.55, 2.1, 1, detail ? 9 : 5, detail > 0, recess);

  const bays =
    detail > 0
      ? [-15.7, -12.54, -9.39, -6.26, -3.13, 0, 3.13, 6.26, 9.39, 12.54, 15.7]
      : [-14.4, -9.6, -4.8, 0, 4.8, 9.6, 14.4];
  for (const x of bays) {
    if (Math.abs(x) > 7)
      inset(out, x, 1.2, 11.95, 2.16, 3.22, 1, detail ? 7 : 4, detail > 0, glass);
    inset(out, x, 7.35, 11.62, 2.2, 2.31, 1, detail === 2 ? 8 : 4, detail === 2, glass);
    inset(out, x, 13.37, 11.3, 2.1, 2.18, 1, detail ? 6 : 4, detail === 2, glass);
    if (detail) {
      for (const [lo, hi, z] of [
        [7.07, 12.19, 14.81],
        [12.74, 18.54, 12.72],
      ]) {
        box(out, 'white', [x - 0.25, lo, z - 0.25], [x + 0.25, hi, z + 0.25], pale);
      }
      if (detail === 2) {
        inset(out, x, 8.12, -14.3, 1.92, 1.84, -1, 6, false, glass);
        inset(out, x, 13.94, -13.5, 1.96, 1.96, -1, 6, false, glass);
      }
    }
  }
  if (detail > 0) {
    for (const [y, z] of [
      [7.36, 15.48],
      [13.18, 13.1],
    ]) {
      box(out, 'stone', [-17.46, y, z - 0.19], [17.46, y + 0.32, z + 0.02], ivory);
      box(out, 'white', [-17.46, y + 0.73, z - 0.19], [17.46, y + 0.96, z + 0.02], pale);
      if (detail === 2) {
        for (let i = -21; i <= 21; i++) {
          const x = 0.81 * i;
          box(out, 'white', [x - 0.09, y + 0.28, z - 0.15], [x + 0.09, y + 0.75, z], pale);
        }
      }
    }
  }
  const drumSides = [10, 16, 24][detail];
  radial(
    out,
    'stone',
    0,
    -0.9,
    [
      [19.7, 7.5],
      [20.31, 7.53],
      [21.96, 6.8],
      [22.3, 6.89],
    ],
    drumSides,
    ivory,
  );
  dome(out, 0, 22.3, -0.9, 8.48, 8.73, true, detail);
  for (const x of [-14.35, 14.35]) {
    for (const z of [-10.61, 9.85]) {
      box(out, 'stone', [x - 2.39, 19.55, z - 2.39], [x + 2.39, 20.07, z + 2.39], ivory);
      if (detail > 0) {
        for (const u of [-1.52, 1.52]) {
          for (const v of [-1.52, 1.52]) {
            box(
              out,
              'white',
              [x + u - 0.26, 20.07, z + v - 0.26],
              [x + u + 0.26, 23.15, z + v + 0.26],
              pale,
            );
          }
        }
      } else {
        box(out, 'white', [x - 1.25, 20.07, z - 1.25], [x + 1.25, 23.15, z + 1.25], marble);
      }
      box(out, 'stone', [x - 2.42, 23.15, z - 2.42], [x + 2.42, 23.55, z + 2.42], pale);
      dome(out, x, 23.55, z, 2.56, 2.76, false, detail);
    }
  }
  if (detail > 0) {
    for (const s of [-1, 1]) {
      for (const y of [7.42, 13.52]) {
        for (const z of [-9.4, -4.4, 0.6, 5.6]) {
          const x = s * (y < 10 ? 17.63 : 16.43);
          box(out, 'glass', [x - 0.055, y, z - 0.93], [x + 0.055, y + 2.92, z + 0.93], glass);
          box(out, 'stone', [x - 0.13, y - 0.15, z - 1.16], [x + 0.13, y + 0.03, z + 1.16], pale);
        }
      }
    }
  }
}

export const buildSkyline = (out) => shrine(out, 0);
export const buildDistrict = (out) => shrine(out, 1);
export const buildMaster = (out) => shrine(out, 2);
