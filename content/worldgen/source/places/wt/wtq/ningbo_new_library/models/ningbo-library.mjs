import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  facade: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.24 },
};
const warm = ['d2c6ad', 'cfc4ad', 'd3c8b0', 'cfc5b2', 'd2c6b0'].map(rgb);
const stone = rgb('aeac9e');

const glass = ['46575d', '455963', '475b62', '44565c', '4a5e66'].map(rgb);
const gray = rgb('919b97');
// The upper block follows the stepped edge of OSM relation 21455399.
// The lower reading rooms occupy the three cutbacks. Both are approximate.
const upper = [
  [-39, -50],
  [-9, -50],
  [1, -9],
  [40, -19],
  [40, 25],
  [-5, 37],
  [-3, 45],
  [-22, 50],
  [-39, 50],
  [-39, 18],
  [-13, 12],
  [-19, -11],
  [-39, -6],
];
const lower = [
  [-39, -50],
  [40, -50],
  [40, 50],
  [-39, 50],
];
function gallery(out, ring, level, height, detail, phase) {
  const slabs = [level, level + (height - level) * 0.6, height];
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [u, v] = ring[(i + 1) % ring.length];
    const length = Math.hypot(u - x, v - z);
    const count = Math.max(
      1,
      Math.round(length / (detail === 'skyline' ? 10 : detail === 'district' ? 4 : 1.35)),
    );
    function p(k, y) {
      return [x + ((u - x) * k) / count, y, z + ((v - z) * k) / count];
    }
    for (let j = 0; j < (detail === 'skyline' ? 1 : 2); j++) {
      const y = slabs[j],
        h = detail === 'skyline' ? height : slabs[j + 1];
      for (let k = 0; k < count; k++) {
        const slit =
          detail !== 'skyline' &&
          ((k + i * 4 + j * 5 + phase) % (detail === 'district' ? 5 : 11) === 1 ||
            (length > 28 && k === count - 1));
        quad4(
          out,
          slit ? 'window' : 'facade',
          p(k, y),
          p(k, h),
          p(k + 1, h),
          p(k + 1, y),
          slit ? glass[(k + i) % 5] : warm[(k * 7 + i + j) % 5],
        );
        if (slit && detail === 'master')
          for (let m = 1; m <= 2; m++)
            beam(
              out,
              'trim',
              p(k, y + ((h - y) * m) / 3),
              p(k + 1, y + ((h - y) * m) / 3),
              0.1,
              0.11,
              gray,
            );
      }
    }
  }
  extrude(out, 'roof', ring, height, height + 0.18, stone);
}
function build(out, detail) {
  abox(out, 'base', [-40, 0, -51], [41, 0.38, 51], stone);
  abox(out, 'window', [-37, 0.37, -49], [38, 6.15, 48], glass[2]);
  extrude(out, 'facade', lower, 5.96, 6.2, warm[1], { bottom: true });
  gallery(out, lower, 6.2, 13.6, detail, 3);
  gallery(out, upper, 13.78, 28.7, detail, 8);
  abox(out, 'window', [-11, 28.8, -6], [28, 29.6, 22], glass[1]);
  abox(out, 'roof', [-11.3, 29.6, -6.3], [28.3, 29.94, 22.3], stone);
  if (detail !== 'skyline') {
    for (let side of [-1, 1]) {
      for (let k = -35; k <= 36; k += 5.8) {
        const z = side === 1 ? 48.06 : -49.06;
        beam(out, 'trim', [k, 0.39, z], [k, 6, z], 0.14, 0.15, gray);
        if (k > 0) abox(out, 'facade', [k - 0.32, 0.37, 49.1], [k + 0.32, 5.99, 49.76], warm[1]);
      }
      for (let z = -47; z <= 47; z += 6) {
        const x = side === 1 ? 38.06 : -37.06;
        beam(out, 'trim', [x, 0.39, z], [x, 6, z], 0.14, 0.15, gray);
      }
    }
  }
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'));
