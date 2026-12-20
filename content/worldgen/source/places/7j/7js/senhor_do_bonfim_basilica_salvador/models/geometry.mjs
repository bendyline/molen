import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

import site from './site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.84, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.86, metallic: 0 },
  roof: { graph: 'clay_fired', slot: 'roof', roughness: 0.83, metallic: 0 },
  footing: { graph: 'stone_granite', slot: 'foundation', roughness: 0.9, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.72, metallic: 0.1 },
  tile: { graph: 'tile_glazed', slot: 'wall', roughness: 0.66, metallic: 0 },
  inset: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.78, metallic: 0 },
};

const plaster = [0.89, 0.86, 0.77];
const ivory = [0.93, 0.9, 0.8];
const limestone = [0.72, 0.64, 0.52];
const pale = [0.81, 0.73, 0.58];
const tile = [0.42, 0.56, 0.67];
const clay = [0.6, 0.32, 0.22];
const stone = [0.54, 0.52, 0.46];
const dome = [0.65, 0.52, 0.33];
const dark = [0.23, 0.25, 0.22];

const tri = (out, slot, points, color) =>
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    color,
  );

function gable(out, x0, x1, z0, z1, eave, high, color) {
  const ridge = (x0 + x1) / 2;
  const left = [
    [x0, eave, z0],
    [x0, eave, z1],
    [ridge, high, z1],
    [ridge, high, z0],
  ];
  const right = [
    [ridge, high, z0],
    [ridge, high, z1],
    [x1, eave, z1],
    [x1, eave, z0],
  ];
  for (const side of [left, right]) quad(out, 'roof', side, normalFor(...side.slice(0, 3)), color);
  tri(
    out,
    'wall',
    [
      [x0, eave, z1],
      [x1, eave, z1],
      [ridge, high, z1],
    ],
    plaster,
  );
  tri(
    out,
    'wall',
    [
      [x1, eave, z0],
      [x0, eave, z0],
      [ridge, high, z0],
    ],
    plaster,
  );
}

function arch(out, point, r, low, shoulder, border, steps) {
  for (const side of [-1, 1]) {
    const a = side * (r - border);
    const b = side * (r + border);
    const points = [
      point(Math.min(a, b), low),
      point(Math.max(a, b), low),
      point(Math.max(a, b), shoulder),
      point(Math.min(a, b), shoulder),
    ];
    quad(out, 'trim', points, normalFor(...points.slice(0, 3)), limestone);
  }
  const sweep = (i, radius) =>
    point(
      Math.cos((i / steps) * Math.PI) * radius,
      shoulder + Math.sin((i / steps) * Math.PI) * radius,
    );
  for (let j = 0; j < steps; j++) {
    const face = [
      sweep(j, r - border),
      sweep(j, r + border),
      sweep(j + 1, r + border),
      sweep(j + 1, r - border),
    ];
    quad(out, 'trim', face, normalFor(...face.slice(0, 3)), ivory);
    tri(
      out,
      'inset',
      [point(0, shoulder, -0.06), sweep(j, r - border), sweep(j + 1, r - border)],
      dark,
    );
  }
  const lower = [
    point(-r + border, low, -0.04),
    point(r - border, low, -0.04),
    point(r - border, shoulder, -0.04),
    point(-r + border, shoulder, -0.04),
  ];
  quad(out, 'inset', lower, normalFor(...lower.slice(0, 3)), dark);
}

function ring(x, y, z, radius, sides) {
  return Array.from({ length: sides }, (_, j) => {
    const angle = (-2 * Math.PI * (j + 0.5)) / sides;
    return [x + radius * Math.cos(angle), y, z + radius * Math.sin(angle)];
  });
}

function stonePlatform(out) {
  const profile = site.foundation;
  const foot = ([x, z, y]) => [x, y, z];
  const sill = ([x, z]) => [x, 0, z];
  const face = (points) => quad(out, 'footing', points, normalFor(...points.slice(0, 3)), stone);
  for (const [i, point] of profile.entries()) {
    const next = profile[(i + 1) % profile.length];
    face([foot(next), foot(point), sill(point), sill(next)]);
  }
  const [west, south] = site.apron[0], [east, north] = site.apron[2];
  box(out, 'footing', [west, -0.60, south], [east, 0.02, north], stone);
  const [nearLeft, nearRight, farRight, farLeft] = site.connector;
  const at = ([x, z], y) => [x, y, z];
  const farY = -site.drop;
  face([at(farLeft, farY), at(farRight, farY), at(nearRight, 0.02), at(nearLeft, 0.02)]);
  face([at(nearLeft, -0.58), at(farLeft, -0.58), at(farLeft, farY), at(nearLeft, 0.02)]);
  face([at(farRight, -0.58), at(nearRight, -0.58), at(nearRight, 0.02), at(farRight, farY)]);
}

function basilica(out, detail) {
  stonePlatform(out);
  box(out, 'footing', [-13.09, 0, -21.04], [13.09, 0.7, 20.87], stone);
  box(out, 'wall', [-8.5, 0.64, -20.62], [8.5, 11.55, 17.7], plaster);
  gable(out, -8.95, 8.95, -21.03, 18.46, 11.53, 15.18, clay);
  for (const side of [-1, 1]) {
    const [a, b] = side > 0 ? [8.15, 13.1] : [-13.1, -8.15];
    box(out, 'wall', [a, 0.62, -18.52], [b, 6.25, 19.55], plaster);
    gable(out, a - 0.15, b + 0.15, -18.77, 19.45, 6.2, 7.76, clay);
    const towerX = side * 9.7;
    const bellZ = 17.7;
    box(out, 'tile', [towerX - 2.71, 0.65, 14.29], [towerX + 2.71, 15.13, 21.04], ivory);
    for (const y of [6.2, 12.3, 15.01, 18.73]) {
      box(out, 'trim', [towerX - 2.9, y, 14.12], [towerX + 2.9, y + 0.27, 21.23], pale);
    }
    box(out, 'wall', [towerX - 2.42, 15.15, 15.31], [towerX + 2.42, 18.87, 20.78], plaster);
    const domeRings = [
      [18.88, 2.02],
      [19.57, 2.02],
      [20.14, 1.68],
      [20.83, 1.27],
      [21.79, 0.58],
      [22.12, 0.13],
    ];
    loft(
      out,
      'roof',
      domeRings.map(([y, r]) => ring(towerX, y, bellZ, r, detail === 0 ? 8 : 12)),
      dome,
    );
    tube(out, 'metal', [towerX, 22.1, bellZ], [towerX, 23.26, bellZ], 0.057, dark, 6);
    tube(
      out,
      'metal',
      [towerX - 0.39, 22.87, bellZ],
      [towerX + 0.39, 22.87, bellZ],
      0.052,
      dark,
      6,
    );
    if (detail) {
      arch(
        out,
        (x, y, off = 0) => [towerX + x, y, 20.82 + off],
        1.02,
        15.24,
        17.36,
        0.13,
        detail === 2 ? 10 : 6,
      );
      arch(
        out,
        (x, y, off = 0) => [towerX - x, y, 15.29 - off],
        0.94,
        15.26,
        17.25,
        0.12,
        detail === 2 ? 10 : 6,
      );
      for (const z of [-15.2, -9.85, -4.5, 0.85, 6.2, 11.55]) {
        arch(
          out,
          (x, y, off = 0) => [side * (13.14 + off), y, z - side * x],
          1.3,
          0.95,
          3.7,
          0.14,
          detail === 2 ? 8 : 5,
        );
      }
      for (const x of [towerX - 2.3, towerX + 2.3]) {
        box(out, 'trim', [x - 0.15, 0.82, 21.02], [x + 0.15, 15.04, 21.17], pale);
      }
      if (side === -1) {
        for (let j = 0; j < 16; j++) {
          const p = (i, r) => [
            towerX + r * Math.cos((i * Math.PI) / 8),
            11.11 + r * Math.sin((i * Math.PI) / 8),
            21.12,
          ];
          tri(out, 'inset', [[towerX, 11.11, 21.12], p(j, 1.0), p(j + 1, 1.0)], dark);
        }
        tube(out, 'metal', [towerX, 11.11, 21.17], [towerX + 0.5, 11.52, 21.17], 0.03, ivory, 6);
        tube(out, 'metal', [towerX, 11.11, 21.17], [towerX + 0.13, 10.66, 21.17], 0.03, ivory, 6);
      }
    }
  }
  box(out, 'tile', [-7.32, 0.7, 17.3], [7.32, 13.1, 21.06], ivory);
  box(out, 'trim', [-7.52, 12.8, 20.96], [7.52, 13.32, 21.32], pale);
  const crown = [
    [-7.3, 13.1],
    [-6.4, 14.3],
    [-4.1, 14.7],
    [-2.4, 16.2],
    [0, 16.97],
    [2.4, 16.2],
    [4.1, 14.7],
    [6.4, 14.3],
    [7.3, 13.1],
  ];
  for (let i = 0; i + 1 < crown.length; i++) {
    const [a, ya] = crown[i];
    const [b, yb] = crown[i + 1];
    tri(
      out,
      'wall',
      [
        [a, 12.99, 21.065],
        [b, 12.99, 21.065],
        [b, yb, 21.065],
      ],
      ivory,
    );
    tri(
      out,
      'wall',
      [
        [a, 12.99, 21.065],
        [b, yb, 21.065],
        [a, ya, 21.065],
      ],
      ivory,
    );
    const trimPoints = [
      [a, ya - 0.11, 21.11],
      [b, yb - 0.11, 21.11],
      [b, yb + 0.1, 21.11],
      [a, ya + 0.1, 21.11],
    ];
    quad(out, 'trim', trimPoints, [0, 0, 1], limestone);
  }
  tube(out, 'metal', [0, 16.95, 21.02], [0, 18.31, 21.02], 0.061, dark, 6);
  tube(out, 'metal', [-0.43, 17.9, 21.02], [0.43, 17.9, 21.02], 0.058, dark, 6);
  for (const step of [0, 1, 2, 3]) {
    box(out, 'footing', [-11.26, 0, 20.7], [11.26, 0.16 * (step + 1), 25.03 - 0.95 * step], stone);
  }
  if (detail) {
    for (const x of [-4.3, 0, 4.3]) {
      arch(
        out,
        (u, y, off = 0) => [x + u, y, 21.15 + off],
        x === 0 ? 1.18 : 0.78,
        0.71,
        3.47,
        0.15,
        10,
      );
      arch(out, (u, y, off = 0) => [x + u, y, 21.15 + off], 0.79, 7.37, 9.45, 0.15, 8);
    }
    for (const y of [6.05, 10.95]) {
      box(out, 'trim', [-7.28, y, 20.99], [7.28, y + 0.23, 21.27], limestone);
    }
  }
}

export const buildSkyline = layered(outward((out) => basilica(out, 0), { grade: -2 }));
export const buildDistrict = layered(outward((out) => basilica(out, 1), { grade: -2 }));
export const buildMaster = layered(outward((out) => basilica(out, 2), { grade: -2 }));
