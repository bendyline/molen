import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  weathering: { graph: 'metal_painted', slot: 'wall', roughness: 0.86, metallic: 0.21 },
  terracotta: { graph: 'clay_fired', slot: 'wall', roughness: 0.88, metallic: 0 },
  limestone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.9, metallic: 0 },
  paving: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.92, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.78, metallic: 0.16 },
  glazing: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.43, metallic: 0.11 },
};
const rust = [0.52, 0.28, 0.17];
const deepRust = [0.43, 0.23, 0.14];
const terra = [0.59, 0.39, 0.25];
const band = [0.34, 0.24, 0.19];
const stone = [0.81, 0.74, 0.58];
const paving = [0.66, 0.61, 0.5];
const roof = [0.38, 0.31, 0.26];
const glass = [0.24, 0.32, 0.3];

function gallery(out, detail, { x0, z0, x1, z1, height, surface, shade }) {
  box(out, 'paving', [x0 - 0.38, 0, z0 - 0.38], [x1 + 0.38, 0.31, z1 + 0.38], paving);
  box(out, surface, [x0, 0.31, z0], [x1, height, z1], shade);
  box(out, 'roof', [x0 + 0.35, height, z0 + 0.35], [x1 - 0.35, height + 0.27, z1 - 0.35], roof);
  const step = detail === 2 ? 3.4 : 6.8;
  if (detail > 0) {
    for (const z of [z0, z1]) {
      for (let x = x0 + step; x < x1 - 1; x += step) {
        box(
          out,
          surface,
          [x - 0.047, 0.32, z - 0.045],
          [x + 0.047, height - 0.04, z + 0.045],
          surface === 'limestone' ? paving : band,
        );
      }
    }
    if (detail === 2) {
      for (const x of [x0, x1]) {
        for (let z = z0 + 4.1; z < z1 - 1; z += 4.1) {
          box(
            out,
            surface,
            [x - 0.04, 0.32, z - 0.045],
            [x + 0.04, height - 0.035, z + 0.045],
            surface === 'limestone' ? paving : band,
          );
        }
      }
    }
  }
}

function connector(out, [x0, z0], [x1, z1], detail) {
  box(out, 'limestone', [x0, 0, z0], [x1, 0.34, z1], stone);
  box(out, 'glazing', [x0 + 0.5, 0.34, z0 + 0.5], [x1 - 0.5, 5.01, z1 - 0.5], glass);
  box(out, 'limestone', [x0, 5.01, z0], [x1, 5.83, z1], stone);
  if (detail > 0) {
    for (let x = x0 + 1; x < x1; x += 4.45) {
      for (const z of [z0 + 0.46, z1 - 0.46]) {
        box(out, 'weathering', [x - 0.09, 0.34, z - 0.11], [x + 0.09, 5.01, z + 0.11], band);
      }
    }
  }
}

function surface(out, slot, corners, shade) {
  quad(out, slot, corners, normalFor(...corners.slice(0, 3)), shade);
}

function canopy(out, detail) {
  const form = [
    [-35, 12.65, 39],
    [21, 12.1, 33],
    [36, 8.86, 73],
    [-30, 8.02, 79],
  ];
  const split = [
    [form[0], form[1], form[3]],
    [form[1], form[2], form[3]],
  ];
  for (const triangle of split) {
    const lower = triangle.map(([x, y, z]) => [x, y - 1.03, z]);
    for (const [slot, points, tint] of [
      ['roof', [...triangle].reverse(), deepRust],
      ['weathering', lower, band],
    ]) {
      out.addTriangle(
        slot,
        'palette:#ffffff',
        points,
        normalFor(...points),
        [
          [0, 0],
          [0, 1],
          [1, 0],
        ],
        tint,
      );
    }
  }
  for (let i = 0; i < form.length; i++) {
    const a = form[i];
    const b = form[(i + 1) % 4];
    surface(out, 'weathering', [a, b, [b[0], b[1] - 1.03, b[2]], [a[0], a[1] - 1.03, a[2]]], rust);
  }
  for (const [x, z, height] of [
    [-28, 49, 10.6],
    [21.2, 44, 10.46],
  ]) {
    box(out, 'limestone', [x - 1.3, 0.04, z - 0.74], [x + 1.3, height, z + 0.74], stone);
  }
  if (detail > 0) {
    for (let i = 1; i < 18; i++) {
      const t = i / 18;
      const from = [
        form[3][0] + t * (form[2][0] - form[3][0]),
        form[3][1] + t * (form[2][1] - form[3][1]),
        form[3][2] + t * (form[2][2] - form[3][2]),
      ];
      const [x, y, z] = from;
      box(
        out,
        'weathering',
        [x - 0.09, y - 0.96, z - 0.03],
        [x + 0.09, y - 0.05, z + 0.04],
        deepRust,
      );
    }
  }
}

function campus(out, detail) {
  const blocks = [
    { x0: -84, z0: 15, x1: -29, z1: 66, height: 11.8, surface: 'weathering', shade: rust },
    { x0: 29, z0: 3, x1: 84, z1: 58, height: 10.9, surface: 'weathering', shade: rust },
    { x0: -83, z0: -56, x1: -33, z1: -13, height: 12.7, surface: 'terracotta', shade: terra },
    { x0: -22, z0: -63, x1: 41, z1: -18, height: 15.9, surface: 'weathering', shade: deepRust },
    { x0: 48, z0: -59, x1: 84, z1: -17, height: 11.8, surface: 'terracotta', shade: terra },
    { x0: -32, z0: 10, x1: 17, z1: 38, height: 8.58, surface: 'limestone', shade: stone },
  ];
  for (const block of blocks) gallery(out, detail, block);

  connector(out, [-69, -14], [-53, 16], detail);
  connector(out, [62, -18], [74, 4], detail);
  connector(out, [-36, -39], [-20, -27], detail);
  connector(out, [40, -53], [49, -41], detail);
  connector(out, [-7, -20], [13, 11], detail);
  connector(out, [13, 13], [31, 26], detail);

  box(out, 'paving', [-38, 0, 36], [41, 0.19, 84], paving);
  box(out, 'glazing', [-23.3, 0.21, 37.97], [11.1, 6.49, 38.19], glass);
  box(out, 'limestone', [-25.4, 6.49, 37.84], [13.15, 7.09, 38.74], stone);
  box(out, 'paving', [-51, 0, -14], [-10, 0.18, 10], paving);
  box(out, 'paving', [16, 0, -14], [58, 0.16, 6], paving);
  if (detail > 0) {
    for (let i = -6; i <= 3; i++) {
      const x = 3.45 * i;
      box(out, 'weathering', [x - 0.11, 0.21, 38.13], [x + 0.11, 6.49, 38.27], band);
    }
    if (detail === 2) {
      for (const [left, right, lo, hi] of [
        [-38, 41, 36, 84],
        [-51, -10, -14, 10],
        [16, 58, -14, 6],
      ]) {
        for (let z = lo + 3.2; z < hi; z += 3.2) {
          box(
            out,
            'paving',
            [left, 0.195, z - 0.042],
            [right, 0.206, z + 0.042],
            [0.53, 0.49, 0.4],
          );
        }
      }
    }
  }
  canopy(out, detail);

  const hip = (y, x0, x1, z0, z1) => [
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
    [x0, y, z0],
  ];
  loft(out, 'roof', [hip(16.17, -17, 38, -58, -22), hip(17.31, -15, 36, -55, -25)], roof);
}

export const buildSkyline = (out) => campus(out, 0);
export const buildDistrict = (out) => campus(out, 1);
export const buildMaster = (out) => campus(out, 2);
