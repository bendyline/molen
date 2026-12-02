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
const ivory = rgb('d8c5a6');
const darkOchre = rgb('b78648');
const masonry = rgb('bba17d');
const shadow = rgb('626459');
const cream = rgb('e0cfb4');

function emit(out, detail) {
  const sides = detail === 0 ? 12 : detail === 1 ? 24 : 40;
  const supports = [
    [0, 22, 6.2],
    [3, 21, 5.9],
    [8.4, 18.4, 5.2],
    [16, 14, 4.5],
    [23.5, 10.8, 3.5],
    [33, 8.3, 2.8],
    [43, 5.9, 2.2],
    [47.4, 5.2, 1.55],
  ];
  round(
    out,
    'stone',
    [
      [-0.15, 28],
      [0.22, 28],
      [0.48, 26.9],
    ],
    sides,
    masonry,
  );
  round(
    out,
    'concrete',
    [
      [0.46, 11.4],
      [2.1, 11.4],
      [2.6, 10.4],
    ],
    sides,
    cream,
  );
  for (let arm = 0; arm < 4; arm++) {
    const rotation = Math.PI / 4 + (arm * Math.PI) / 2;
    const sx = Math.sin(rotation);
    const sz = Math.cos(rotation);
    const profile = detail
      ? supports
      : supports.filter((_, index) => index % 2 === 0 || index === 7);
    const armRing = (y, distance, width, depth) =>
      radialRing(y, width, depth, 4, [distance * sx, distance * sz], rotation);
    loft(
      out,
      'concrete',
      profile.map(([y, d, w]) => armRing(y, d, w, 0.68 * w)),
      ivory,
    );
    if (detail) {
      const nearEdge = profile.map(([y, d, w]) => [(d + w * 0.75) * sx, y, (d + w * 0.75) * sz]);
      for (let i = 1; i < nearEdge.length; i++) {
        const [a, b] = [nearEdge[i - 1], nearEdge[i]];
        const inset = ([x, y, z]) => [x - 0.2 * sx, y, z - 0.2 * sz];
        beam(out, 'stone', inset(a), inset(b), 0.52, 0.3, darkOchre);
      }
    }
  }
  round(
    out,
    'concrete',
    [
      [21.8, 11.9],
      [22.6, 14.8],
      [23.75, 14.7],
    ],
    sides,
    cream,
  );
  round(
    out,
    'metal',
    [
      [23.73, 13.6],
      [26.1, 13.6],
    ],
    sides,
    shadow,
  );
  round(
    out,
    'concrete',
    [
      [26.1, 14.15],
      [26.8, 14.15],
      [27.2, 12.7],
    ],
    sides,
    ivory,
  );
  round(
    out,
    'stone',
    [
      [2.6, 8.75],
      [4, 8.4],
      [6.7, 6.12],
      [9.3, 2.6],
    ],
    sides,
    darkOchre,
  );
  round(
    out,
    'concrete',
    [
      [9.22, 2.6],
      [42, 2.65],
      [48.4, 2.8],
    ],
    sides,
    ivory,
  );
  round(
    out,
    'stone',
    [
      [44.9, 1.6],
      [46.9, 3.35],
      [49.4, 5.1],
      [51.8, 5.5],
      [53.8, 4.75],
      [55, 3.25],
    ],
    sides,
    darkOchre,
  );
  B(out, 'metal', 0, 0.42, 8.35, 5.8, 3.65, 0.33, shadow);
  for (let step = 0; step < 5; step++) {
    B(out, 'stone', 0, 0.2, 11.4 + step * 0.44, 8 - step * 0.3, 0.61 - step * 0.08, 1.2, masonry);
  }
  if (detail === 2) {
    for (let panel = 0; panel < 24; panel++) {
      const angle = (panel * Math.PI) / 12;
      const p = [13.75 * Math.sin(angle), 23.75, 13.75 * Math.cos(angle)];
      beam(out, 'concrete', p, [p[0], 26.15, p[2]], 0.27, 0.34, ivory);
    }
    for (const x of [-2.15, 0, 2.15]) {
      B(out, 'metal', x, 0.42, 8.57, 0.1, 3.75, 0.13, rgb('777168'));
    }
  }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
