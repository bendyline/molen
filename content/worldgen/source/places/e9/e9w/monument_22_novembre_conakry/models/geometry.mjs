import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.91, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  bronze: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.72, metallic: 0.28 },
};

const pale = [0.75, 0.71, 0.64];
const paleStone = [0.69, 0.66, 0.6];
const tile = [0.66, 0.62, 0.55];
const dark = [0.25, 0.35, 0.31];
const green = [0.33, 0.43, 0.37];
const hammered = [0.38, 0.45, 0.39];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function shaft(out, detail) {
  const tiers = [
    [1.69, 2.32, 1.88],
    [2.28, 2.12, 1.68],
    [4.0, 1.97, 1.61],
    [5.25, 1.71, 1.37],
    [8.68, 1.29, 1.09],
    [12.67, 0.98, 0.8],
    [16.96, 0.83, 0.7],
    [19.39, 0.85, 0.71],
    [20.75, 0.99, 0.96],
  ];
  const p = (a, x, y, z) => {
    if (a === 0) return [x, y, z];
    if (a === 1) return [z, y, -x];
    if (a === 2) return [-x, y, -z];
    return [-z, y, x];
  };
  for (let i = 0; i < tiers.length - 1; i++) {
    const [y, wx, wz] = tiers[i];
    const [upper, sx, sz] = tiers[i + 1];
    for (let side = 0; side < 4; side++) {
      const a = side % 2 ? wz : wx;
      const b = side % 2 ? wx : wz;
      const c = side % 2 ? sz : sx;
      const d = side % 2 ? sx : sz;
      const points = [
        [-a, y, b],
        [a, y, b],
        [c, upper, d],
        [-c, upper, d],
      ].map((u) => p(side, ...u));
      face(out, i < 2 ? 'concrete' : 'stone', points, side === 0 ? pale : paleStone);
    }
  }
  box(out, 'stone', [-1.15, 20.52, -0.96], [1.15, 20.96, 0.96], pale);
  box(out, 'bronze', [-1.1, 20.88, -0.66], [1.1, 21.03, 0.66], dark);
  if (detail) {
    for (let i = 0; i < 3; i++) {
      const z = 1.6 - i * 0.027;
      const y = 4.28 + 0.15 * i;
      box(out, 'bronze', [-0.96, y, z], [0.96, y + 0.07, z + 0.031], paleStone);
    }
  }
}

function relief(out, x, z, y, side, detail) {
  const p = (a, b, c) => (side === 0 ? [a, b, c] : [-a, b, -c]);
  const a = [x - 1.68, y, z];
  const b = [x + 1.68, y, z];
  const c = [x + 1.68, y + 1.54, z];
  const d = [x - 1.68, y + 1.54, z];
  face(
    out,
    'bronze',
    [a, b, c, d].map((v) => p(...v)),
    dark,
  );
  if (detail) {
    const length = detail === 2 ? 6 : 4;
    for (let i = 0; i < length; i++) {
      const center = x - 1.33 + (2.7 * i) / (length - 1);
      const h = 0.61 + (i % 3) * 0.09;
      const lean = (i % 2) * 0.09 - 0.05;
      tube(
        out,
        'bronze',
        p(center, y + 0.16, z + 0.033),
        p(center + lean, y + h + 0.36, z + 0.05),
        0.069,
        green,
        4,
      );
      const zf = z + 0.07;
      const hands = [p(center - 0.2, y + h + 0.36, zf), p(center + 0.2, y + h + 0.32, zf)];
      tube(out, 'bronze', hands[0], hands[1], 0.038, hammered, 4);
      profile(
        out,
        [
          [y + h + 0.37, 0.056, 0.047, 'bronze', green],
          [y + h + 0.46, 0.075, 0.061, 'bronze', green],
          [y + h + 0.55, 0.058, 0.05, 'bronze', green],
        ],
        5,
        [side === 0 ? center : -center, side === 0 ? zf : -zf],
      );
    }
  }
}

function figure(out, x, z, motion, detail) {
  const p = ([a, b, c]) => [x + a * motion, 21.01 + b, z + c];
  const legA = [
    [-0.18, 0.06, 0.055],
    [-0.13, 0.49, -0.014],
    [-0.125, 1.14, 0.015],
  ];
  const legB = [
    [0.23, 0.06, -0.07],
    [0.16, 0.52, 0.02],
    [0.16, 1.14, 0.016],
  ];
  const armA = [
    [-0.27, 1.69, 0.035],
    [-0.43, 1.96, 0.022],
    [-0.62, 2.35, 0.035],
  ];
  const armB = [
    [0.27, 1.66, 0.035],
    [0.49, 1.51, 0.028],
    [0.77, 1.67, 0.048],
  ];
  const limbs = [legA, legB, armA, armB];
  const radii = [0.137, 0.14, 0.094, 0.092];
  for (let i = 0; i < limbs.length; i++) {
    const [a, b, c] = limbs[i].map(p);
    tube(out, 'bronze', a, b, radii[i], dark, detail ? 6 : 4);
    tube(out, 'bronze', b, c, radii[i] * 0.81, green, detail ? 6 : 4);
  }
  profile(
    out,
    [
      [22.04, 0.23, 0.155, 'bronze', dark],
      [22.42, 0.28, 0.15, 'bronze', green],
      [22.74, 0.34, 0.135, 'bronze', green],
      [22.83, 0.135, 0.108, 'bronze', dark],
    ],
    detail ? 8 : 5,
    [x, z],
  );
  profile(
    out,
    [
      [22.8, 0.093, 0.086, 'bronze', green],
      [22.91, 0.136, 0.122, 'bronze', green],
      [23.06, 0.145, 0.13, 'bronze', green],
      [23.16, 0.09, 0.087, 'bronze', dark],
    ],
    detail ? 8 : 5,
    [x - motion * 0.015, z + 0.01],
  );
  if (detail === 2) {
    for (const [a, b, c] of [legA[0], legB[0]]) {
      const [px, py, pz] = p([a, b, c]);
      box(
        out,
        'bronze',
        [px - 0.127, py - 0.075, pz - 0.16],
        [px + 0.127, py + 0.063, pz + 0.17],
        dark,
      );
    }
  }
}

function build(out, detail) {
  box(out, 'concrete', [-8.85, 0, -6.93], [8.85, 0.37, 7.62], tile);
  box(out, 'concrete', [-7.95, 0.35, -6.09], [7.95, 0.63, 6.82], paleStone);
  box(out, 'concrete', [-7.01, 0.61, -5.58], [7.01, 0.91, 6.2], pale);
  box(out, 'concrete', [-6.24, 0.89, -4.72], [6.24, 1.16, 5.37], tile);
  box(out, 'concrete', [-5.44, 1.14, -4.15], [5.44, 1.44, 4.68], pale);
  box(out, 'concrete', [-4.59, 1.41, -3.55], [4.59, 1.73, 3.89], paleStone);
  box(out, 'concrete', [-3.93, 1.69, -2.68], [3.93, 3.61, 2.69], pale);
  box(out, 'stone', [-3.98, 3.6, -2.76], [3.98, 3.84, 2.76], paleStone);
  shaft(out, detail);
  for (const x of [-1.85, 1.85]) {
    relief(out, x, 2.704, 1.99, 0, detail);
    if (detail) relief(out, x, 2.704, 1.99, 2, detail);
  }
  figure(out, -0.48, 0.02, 1, detail);
  figure(out, 0.49, -0.16, -1, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
