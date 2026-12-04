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
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.85 },
  ribbon: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.26 },
  glazing: { slot: 'trim', graph: 'metal_painted', roughness: 0.48 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86 },
};
const pale = rgb('c2baa6');
const parapet = rgb('a3a497');
const pavement = rgb('bab3a1');
const glass = rgb('516965');
const rust = ['7c3b29', 'af5e37', '984c2e', 'cd7445', '97412d', 'b95232'].map(rgb);

function ribbonPoint(index, angle, inner, upper) {
  const t = angle + [0.18, 0.09, -0.02, -0.21, -0.37, -0.51][index];
  const width = [32.9, 34.9, 36.0, 36.5, 39.0, 38.2][index] - inner * 0.41;
  const depth = [19.9, 21.1, 18.4, 22.5, 21.5, 25.6][index] - inner * 0.41;
  const x = width * Math.cos(t) + (2.6 + 0.35 * index) * Math.sin(t * 2);
  const z = depth * Math.sin(t) * (0.86 + 0.17 * Math.cos(t * 2)) - 3.8 * Math.cos(t);
  const wave = [1.78, 1.82, 2.03, 2.45, 2.78, 3.19][index];
  const rise =
    2.93 + index * 1.9 + wave * Math.sin(t + index * 0.19) + 0.82 * Math.sin(t * 2 - 0.52);
  return [x, rise + upper * (1.05 + 0.41 * (1 + Math.cos(t - index * 0.24))), z];
}

function ribbon(out, index, segments) {
  const section = (angle) => [
    ribbonPoint(index, angle, 0, 0),
    ribbonPoint(index, angle, 0, 1),
    ribbonPoint(index, angle, 1, 1),
    ribbonPoint(index, angle, 1, 0),
  ];
  for (let step = 0; step < segments; step++) {
    const a = section((step * 2 * Math.PI) / segments);
    const b = section((((step + 1) % segments) * 2 * Math.PI) / segments);
    for (let k = 0; k < 4; k++) {
      const next = (k + 1) % 4;
      const face = [a[k], a[next], b[next], b[k]];
      quad(out, 'ribbon', face, normalFor(...face), rust[index]);
    }
  }
}

function emit(out, detail) {
  const base = [
    [-0.21, 76, 47],
    [0.18, 76, 47],
  ].map(([y, w, d]) => chamferedRectangle(0, y, 0, w, d, 5));
  loft(out, 'trim', base, pavement);
  B(out, 'wall', -18.25, 0.11, -1.9, 25.3, 10.14, 27.9, pale);
  B(out, 'wall', 19.9, 0.11, -4.4, 23.9, 6.9, 28.0, pale);
  B(out, 'roof', -18.25, 10.01, -1.9, 25.7, 0.45, 28.26, parapet);
  B(out, 'roof', 19.9, 6.83, -4.4, 24.39, 0.61, 28.48, parapet);
  B(out, 'wall', -17.7, 10.38, -6.61, 22.14, 2.59, 17.7, pale);
  B(out, 'roof', -17.7, 12.79, -6.61, 22.17, 0.31, 17.91, parapet);
  B(out, 'glazing', -18.35, 0.52, 12.11, 19.8, 2.71, 0.2, glass);
  B(out, 'glazing', 19.9, 0.52, 9.66, 20.04, 2.82, 0.2, glass);
  B(out, 'wall', 0, -0.14, 22.39, 9.3, 0.33, 10.8, pavement);
  B(out, 'trim', -2.6, 0.07, 11.6, 1.3, 0.61, 13.3, parapet);
  B(out, 'trim', 2.6, 0.07, 11.6, 1.3, 0.61, 13.3, parapet);

  const segments = detail === 2 ? 58 : detail === 1 ? 34 : 15;
  for (let i = 0; i < rust.length; i++) ribbon(out, i, segments);
  for (const i of [0, 3, 5]) {
    const directions = detail ? [0.82, 2.02, 3.82, 5.32] : [2.02, 5.32];
    for (const direction of directions) {
      const [x, y, z] = ribbonPoint(i, direction, 0.5, 0);
      B(out, 'ribbon', x, -0.04, z, 0.4, y + 0.17, 0.46, rust[i]);
    }
  }
  if (detail)
    for (const [x, z] of [
      [-18.3, 12.23],
      [19.9, 9.79],
    ]) {
      for (let i = -4; i <= 4; i++) B(out, 'trim', x + i * 2.1, 0.49, z, 0.15, 2.83, 0.16, parapet);
    }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
