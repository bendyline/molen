import {
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.36, metallic: 0.14 },
  frame: { slot: 'trim', graph: 'metal_stainless', roughness: 0.58, metallic: 0.18 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.79 },
};
const glazing = ['648996', '70929b', '7496a0', '547a88', '5e8793', '698991'].map(rgb);
const metal = rgb('bac4c5');
const shade = rgb('4c6974');
const podium = rgb('b0b5ab');
const limestone = rgb('c0b59e');
const roof = rgb('929e9d');

function profile(index, y) {
  const t = (y - 16.7) / 221.8;
  const direction = index ? 0.2 - t * 0.51 : -0.13 - t * 0.46;
  const scale = 1 - 0.05 * t;
  const c = Math.cos(direction);
  const s = Math.sin(direction);
  const centerX = index ? 12.8 + 0.4 * t : -11.79 + 2.3 * t;
  const centerZ = index ? -5.7 - 4 * t : 4.3 + 1.3 * t;
  const points = index
    ? [
        [-16.72, -16.5],
        [-13.58, 17.9],
        [15.7, 15.3],
        [18.3, -14.05],
      ]
    : [
        [-18.05, -12.47],
        [-18.65, 15.72],
        [15.2, 18.3],
        [17.25, -17.5],
      ];
  return points.map(([x, z]) => [
    centerX + (x * c - z * s) * scale,
    y,
    centerZ + (x * s + z * c) * scale,
  ]);
}

const mixPoint = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);

function facade(out, index, detail) {
  const base = 16.7;
  const crown = index ? 232.2 : 238.5;
  const levels = detail === 2 ? 53 : detail === 1 ? 24 : 7;
  const bays = detail === 2 ? 6 : detail === 1 ? 3 : 1;
  for (let i = 0; i < levels; i++) {
    const y = base + ((crown - base) * i) / levels;
    const end = base + ((crown - base) * (i + 1)) / levels;
    const a = profile(index, y);
    const b = profile(index, end);
    const topOfGlass = b.map((corner, j) =>
      mixPoint(corner, a[j], i === levels - 1 ? 0.39 : detail ? 0.08 : 0.035),
    );
    for (let edge = 0; edge < 4; edge++) {
      const next = (edge + 1) % 4;
      for (let bay = 0; bay < bays; bay++) {
        const f = bay / bays;
        const g = (bay + 1) / bays;
        const panel = [
          mixPoint(a[edge], a[next], f),
          mixPoint(a[edge], a[next], g),
          mixPoint(topOfGlass[edge], topOfGlass[next], g),
          mixPoint(topOfGlass[edge], topOfGlass[next], f),
        ];
        const color = glazing[(edge * 2 + bay + index + (i % 13 === 8 ? 1 : 0)) % glazing.length];
        quad(out, 'glass', panel, normalFor(...panel), color);
      }
      const strip = [topOfGlass[edge], topOfGlass[next], b[next], b[edge]];
      quad(out, 'frame', strip, normalFor(...strip), i === levels - 1 ? shade : metal);
    }
  }
  const top = profile(index, crown);
  out.addConvexPolygon(
    'roof',
    'palette:#ffffff',
    top,
    normalFor(...top),
    (p) => [p[0], p[2]],
    roof,
  );
}

function emit(out, detail) {
  const base = [
    [-0.24, 74.3, 57.6],
    [0.42, 74.3, 57.6],
  ].map(([y, w, d]) => chamferedRectangle(0, y, -2.44, w, d, 10));
  loft(out, 'stone', base, limestone);
  const mall = [
    [0.35, 68.4, 51],
    [12.26, 66.9, 48.9],
    [16.99, 60.4, 44.6],
  ].map(([y, w, d]) => chamferedRectangle(0, y, -3.44, w, d, 9.0));
  loft(out, 'wall', mall, podium);
  B(out, 'stone', -2.16, -0.14, 25.37, 27.45, 0.63, 9.36, limestone);
  B(out, 'glass', -1.0, 0.43, 22.15, 34.28, 11.0, 0.62, shade);
  B(out, 'frame', -0.85, 4.65, 24.26, 37.61, 0.48, 5.41, metal);
  B(out, 'frame', -1.0, 8.7, 22.18, 35.4, 0.24, 0.82, metal);
  if (detail)
    for (const x of [-15.9, -10.6, -5.3, 0, 5.3, 10.6, 15.9]) {
      B(out, 'frame', x, 0.43, 22.52, 0.19, 10.65, 0.25, metal);
    }
  facade(out, 0, detail);
  facade(out, 1, detail);
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
