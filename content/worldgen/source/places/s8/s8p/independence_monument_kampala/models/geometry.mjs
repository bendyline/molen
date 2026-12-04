import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  figure: { graph: 'concrete_plain', slot: 'wall', roughness: 0.91, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.89, metallic: 0 },
  trim: { graph: 'concrete_panel', slot: 'trim', roughness: 0.89, metallic: 0 },
};

const figure = [0.63, 0.54, 0.44];
const light = [0.68, 0.59, 0.47];
const dark = [0.56, 0.48, 0.39];
const stone = [0.59, 0.58, 0.54];
const tread = [0.69, 0.66, 0.59];
const plaque = [0.43, 0.42, 0.37];

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function drape(out, detail) {
  const rings = [
    [0.73, -0.07, 0, 0.595, 0.43],
    [0.91, -0.1, 0.01, 0.64, 0.458],
    [1.25, -0.09, 0, 0.66, 0.42],
    [1.74, -0.14, -0.033, 0.585, 0.38],
    [2.28, -0.11, -0.066, 0.45, 0.332],
    [2.91, -0.03, -0.064, 0.44, 0.305],
    [3.36, 0.075, -0.058, 0.45, 0.27],
    [3.57, 0.11, -0.033, 0.253, 0.237],
  ];
  const count = [9, 14, 24][detail];
  function point([y, x, z, rx, rz], sector) {
    const t = (2 * Math.PI * sector) / count;
    const fold = 0.062 * Math.cos(5 * t + y * 0.3) + 0.039 * Math.cos(3 * t - y * 0.53);
    return [x + (rx + fold) * Math.cos(t), y, z + (rz + fold) * Math.sin(t)];
  }
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < count; i++) {
      const points = [
        point(rings[j], i),
        point(rings[j + 1], i),
        point(rings[j + 1], i + 1),
        point(rings[j], i + 1),
      ];
      const color = detail === 2 ? [figure, light, figure, dark, figure][i % 5] : figure;
      face(out, 'figure', points, color);
    }
  if (detail) {
    const rolls = [
      [
        [0.37, 0.93, 0.29],
        [0.32, 1.46, 0.38],
        [0.44, 2.07, 0.297],
        [0.31, 2.76, 0.25],
      ],
      [
        [-0.15, 0.93, 0.47],
        [-0.133, 1.46, 0.443],
        [-0.23, 1.91, 0.388],
        [-0.25, 2.65, 0.233],
      ],
      [
        [-0.54, 1.12, 0.205],
        [-0.51, 1.54, 0.231],
        [-0.39, 2.02, 0.211],
        [-0.31, 2.44, 0.212],
      ],
    ];
    for (const roll of rolls)
      for (let i = 1; i < roll.length; i++) {
        tube(
          out,
          'figure',
          roll[i - 1],
          roll[i],
          detail === 2 ? 0.045 : 0.033,
          light,
          detail === 2 ? 5 : 4,
        );
      }
  }
}

function limb(out, path, radii, detail) {
  for (let i = 0; i < path.length - 1; i++) {
    tube(
      out,
      'figure',
      path[i],
      path[i + 1],
      radii[i],
      i === 0 ? figure : light,
      [5, 7, 10][detail],
    );
  }
}

function head(out, x, y, z, scale, detail) {
  const layers = [
    [-0.15, 0.081, 0.091],
    [-0.1, 0.12, 0.109],
    [-0.029, 0.144, 0.118],
    [0.069, 0.142, 0.128],
    [0.148, 0.102, 0.11],
    [0.176, 0.051, 0.067],
  ];
  const row = layers.map(([d, rx, rz]) => [y + d * scale, rx * scale, rz * scale, 'figure', light]);
  profile(out, row, [7, 10, 16][detail], [x, z]);
  if (detail === 2) {
    profile(
      out,
      [
        [y - 0.04 * scale, 0.031 * scale, 0.025 * scale, 'figure', figure],
        [y + 0.012 * scale, 0.041 * scale, 0.029 * scale, 'figure', light],
        [y + 0.055 * scale, 0.02 * scale, 0.017 * scale, 'figure', light],
      ],
      5,
      [x, z + 0.112 * scale],
    );
  }
}

function adult(out, detail) {
  drape(out, detail);
  limb(
    out,
    [
      [0.038, 3.45, -0.023],
      [0.023, 3.63, 0.043],
    ],
    [0.094],
    detail,
  );
  head(out, 0.032, 3.71, 0.041, 1.16, detail);
  limb(
    out,
    [
      [-0.297, 3.28, -0.073],
      [-0.439, 3.69, 0.02],
      [-0.421, 4.07, 0.117],
      [-0.223, 4.52, 0.243],
    ],
    [0.151, 0.128, 0.093],
    detail,
  );
  limb(
    out,
    [
      [0.38, 3.25, -0.08],
      [0.51, 3.71, 0.007],
      [0.438, 4.15, 0.108],
      [0.337, 4.76, 0.145],
    ],
    [0.151, 0.12, 0.091],
    detail,
  );
  limb(
    out,
    [
      [-0.229, 4.49, 0.236],
      [-0.176, 4.61, 0.249],
    ],
    [0.095],
    detail,
  );
  limb(
    out,
    [
      [0.334, 4.7, 0.145],
      [0.283, 4.84, 0.163],
    ],
    [0.103],
    detail,
  );
}

function child(out, detail) {
  limb(
    out,
    [
      [-0.217, 4.63, 0.225],
      [-0.021, 4.777, 0.192],
      [0.254, 5.083, 0.133],
      [0.368, 5.21, 0.111],
    ],
    [0.136, 0.144, 0.081],
    detail,
  );
  head(out, 0.394, 5.325, 0.114, 0.83, detail);
  limb(
    out,
    [
      [-0.202, 4.64, 0.23],
      [-0.443, 4.397, 0.312],
      [-0.498, 4.554, 0.453],
    ],
    [0.095, 0.075],
    detail,
  );
  limb(
    out,
    [
      [-0.16, 4.676, 0.167],
      [-0.356, 4.469, 0.136],
      [-0.487, 4.448, 0.184],
    ],
    [0.093, 0.064],
    detail,
  );
  limb(
    out,
    [
      [0.282, 5.037, 0.101],
      [0.58, 5.461, 0.109],
      [0.622, 5.789, 0.091],
      [0.645, 5.92, 0.108],
    ],
    [0.079, 0.064, 0.051],
    detail,
  );
  limb(
    out,
    [
      [0.197, 5.032, 0.181],
      [-0.061, 5.178, 0.253],
      [-0.244, 5.386, 0.166],
    ],
    [0.075, 0.061],
    detail,
  );
  profile(
    out,
    [
      [5.887, 0.063, 0.039, 'figure', light],
      [5.96, 0.063, 0.038, 'figure', light],
      [6, 0.036, 0.026, 'figure', light],
    ],
    detail ? 8 : 5,
    [0.649, 0.109],
  );
}

function pedestal(out, detail) {
  box(out, 'stone', [-1.48, 0, -1.34], [1.48, 0.16, 1.44], stone);
  box(out, 'trim', [-1.3, 0.14, -1.16], [1.3, 0.33, 1.29], tread);
  box(out, 'stone', [-1.09, 0.3, -1.0], [1.09, 0.5, 1.08], stone);
  box(out, 'stone', [-0.87, 0.48, -0.77], [0.87, 0.71, 0.84], tread);
  box(out, 'figure', [-0.68, 0.69, -0.53], [0.57, 0.79, 0.53], figure);
  box(out, 'trim', [-0.48, 0.523, 0.837], [0.48, 0.655, 0.862], plaque);
  if (detail)
    for (const y of [0.558, 0.586, 0.614]) {
      face(
        out,
        'trim',
        [
          [-0.35, y, 0.867],
          [0.35, y, 0.867],
          [0.35, y + 0.009, 0.867],
          [-0.35, y + 0.009, 0.867],
        ],
        tread,
      );
    }
}

function build(out, detail) {
  pedestal(out, detail);
  adult(out, detail);
  child(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
