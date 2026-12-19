import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.85 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.76 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.56, metallic: 0.22 },
};
const round = (out, material, levels, sides, color, center = [0, 0]) => {
  const rings = levels.map(([y, radius]) => radialRing(y, radius, radius, sides, center));
  loft(out, material, rings, color);
};
const red = rgb('aa5942');
const sunRed = rgb('b7694c');
const dark = rgb('735044');
const dome = rgb('b77862');
const grade = rgb('b99b7a');
const gate = rgb('c59540');
const pale = rgb('d3b68d');
const polar = (r, y, a) => [r * Math.sin(a), y, r * Math.cos(a)];

function emit(out, detail) {
  const n = detail === 0 ? 14 : detail === 1 ? 28 : 52;
  round(
    out,
    'stone',
    [
      [-0.12, 18.15],
      [0.34, 18.15],
      [0.48, 17.72],
    ],
    n,
    grade,
  );
  const layers = [
    [4.2, 17],
    [5.15, 16.98],
    [7, 15.8],
    [9.0, 12.75],
    [10.58, 8.3],
    [11.35, 2.6],
    [11.46, 0.43],
  ];
  round(out, 'roof', detail ? layers : [layers[0], layers[2], layers[4], layers[6]], n, dome);
  // Radial masonry bays leave the width of the facing louvred gates readable.
  for (let bay = 0; bay < 13; bay++) {
    const center = ((bay + 0.5) * Math.PI * 2) / 13;
    const wallAngle = Math.PI / 13;
    const gateDistance = Math.abs(Math.sin(center));
    const width = gateDistance < 0.35 ? wallAngle * 0.61 : wallAngle * 0.92;
    const panels = detail ? 3 : 2;
    for (let j = 0; j < panels; j++) {
      const a = center - width + (2 * width * j) / panels;
      const b = center - width + (2 * width * (j + 1)) / panels;
      const lower = [
        polar(16.42, 0.48, a),
        polar(16.42, 0.48, b),
        polar(16.42, 3.55, b),
        polar(16.42, 3.55, a),
      ];
      quad(out, 'brick', lower, normalFor(...lower), bay % 2 ? red : sunRed);
      const top = [
        polar(16.42, 3.55, a),
        polar(16.42, 3.55, b),
        polar(16.79, 4.24, b),
        polar(16.79, 4.24, a),
      ];
      quad(out, 'brick', top, normalFor(...top), red);
    }
    const from = polar(16.35, 0.48, center);
    const to = polar(16.85, 4.38, center);
    beam(out, 'brick', from, to, detail ? 1.32 : 1.46, 0.76, sunRed);
  }
  for (const side of [-1, 1]) {
    const z = side * 16.56;
    B(out, 'metal', 0, 0.49, z, 4.5, 3.9, 0.23, dark);
    for (const x of [-2.3, 0, 2.3]) B(out, 'metal', x, 0.49, z + side * 0.15, 0.14, 4, 0.22, gate);
    const count = detail === 2 ? 14 : detail === 1 ? 8 : 4;
    for (let row = 0; row < count; row++) {
      B(
        out,
        'metal',
        0,
        0.64 + (3.42 * row) / count,
        z + side * 0.22,
        4.38,
        detail ? 0.085 : 0.16,
        0.28,
        gate,
      );
    }
  }
  // Short entry walkway and interpretive pavilion volume; the full park is outside the asset.
  B(out, 'stone', 0, -0.03, 21.5, 4.8, 0.2, 9.0, pale);
  B(out, 'brick', -5.9, -0.03, 23.3, 3.5, 3.5, 8.2, red);
  B(out, 'brick', -9.05, -0.03, 23.3, 0.55, 3.5, 8.2, sunRed);
  B(out, 'roof', -7.25, 3.45, 23.3, 5.7, 0.33, 9.7, red);
  if (detail !== 0) {
    for (const z of [19.47, 22.15, 24.82, 27.13]) {
      B(out, 'metal', -7.05, 0.12, z, 0.13, 3.41, 0.16, gate);
    }
  }
  if (detail === 2) {
    for (let a = 0; a < 13; a++) {
      const theta = ((a + 0.5) * Math.PI * 2) / 13;
      const start = polar(16.93, 4.6, theta);
      const end = polar(16.02, 6.81, theta);
      beam(out, 'brick', start, end, 0.13, 0.13, red);
    }
  }
}
export const buildSkyline = outward((out) => emit(out, 0));
export const buildDistrict = outward((out) => emit(out, 1));
export const buildMaster = outward((out) => emit(out, 2));
