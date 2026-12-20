import {
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, prism } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', roughness: 0.84, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.75, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.89, metallic: 0 },
  plinth: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.89, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'horizontal library glazing',
    slot: 'window',
    roughness: 0.44,
    metallic: 0.04,
  },
};
const pale = [0.74, 0.71, 0.63],
  light = [0.84, 0.8, 0.72],
  shade = [0.58, 0.55, 0.45],
  pane = [0.24, 0.33, 0.35],
  roof = [0.62, 0.61, 0.53];

function ribbon(out, b, y, detail) {
  const [x0, z0, x1, z1] = b;
  for (const z of [z0 - 0.025, z1 + 0.025]) {
    box(out, 'glass', [x0 + 1.4, y, z - 0.04], [x1 - 1.4, y + 0.92, z + 0.04], pane);
    if (detail === 2)
      for (let x = x0 + 4; x < x1 - 1.6; x += 3.45)
        box(out, 'trim', [x - 0.085, y, z - 0.085], [x + 0.085, y + 1.05, z + 0.085], light);
  }
  for (const x of [x0 - 0.028, x1 + 0.028]) {
    box(out, 'glass', [x - 0.04, y, z0 + 1.48], [x + 0.04, y + 0.92, z1 - 1.48], pane);
    if (detail === 2)
      for (let z = z0 + 4; z < z1 - 1.5; z += 3.45)
        box(out, 'trim', [x - 0.085, y, z - 0.085], [x + 0.085, y + 1.05, z + 0.085], light);
  }
}

function block(out, b, y0, y1, detail) {
  const [x0, z0, x1, z1] = b;
  box(out, 'wall', [x0, y0, z0], [x1, y1, z1], pale);
  box(out, 'trim', [x0 - 0.45, y1 - 0.31, z0 - 0.42], [x1 + 0.45, y1, z1 + 0.42], light);
  if (detail > 0) ribbon(out, b, y0 + 0.72, detail);
}
function library(out, level) {
  prism(
    out,
    'plinth',
    [
      [-39, -19],
      [32, -22],
      [38, -9],
      [38, 16],
      [27, 24],
      [-35, 24],
      [-39, 17],
    ],
    0,
    1.2,
    shade,
  );
  box(out, 'wall', [-37, 1.2, -19], [-14, 5.2, 19], pale);
  box(out, 'wall', [-5.2, 1.2, -20], [35, 5.2, 17.7], pale);
  box(out, 'wall', [-35, 1.2, -20], [-5.2, 5.2, -11], pale);
  const tiers = [
    [[-30, -16, 36, 15.8], 5.2, 9.6],
    [[-34, -17.8, 36, 17.5], 9.6, 13.7],
    [[-35.8, -18.8, 33.2, 18.5], 13.7, 17.3],
    [[-29.5, -16, 29.8, 15.1], 17.3, 21.1],
    [[-18.5, -12, 26.2, 12.3], 21.1, 24.6],
  ];
  for (const [b, from, to] of tiers) block(out, b, from, to, level);
  block(out, [-41, -5.4, -21, 18.3], 1.2, 8.6, level);
  block(out, [-42.2, -5.5, -25.7, 17], 8.55, 11.7, level);
  box(out, 'roof', [-42.55, 11.69, -5.8], [-25.45, 12.01, 17.4], roof);
  box(out, 'roof', [-18.8, 24.59, -12.35], [26.6, 24.94, 12.66], roof);
  for (const x of [-12, 13]) {
    const circular = [
      [24.93, 3.1],
      [26.15, 2.65],
      [27.18, 1.58],
      [27.52, 0.43],
    ];
    const rings = circular.map(([y, r]) => radialRing(y, r, r, level === 2 ? 12 : 8, [x, -0.9]));
    loft(out, 'glass', rings, pane);
  }
  const steps = level === 0 ? 2 : 8;
  for (let i = 0; i < steps; i++) {
    const z = 21 + (i * 7.5) / steps;
    box(
      out,
      'plinth',
      [-12, 0, z],
      [-5.0, (1.2 * (steps - i)) / steps, z + 7.5 / steps + 0.025],
      shade,
    );
  }
  if (level > 0) {
    for (const x of [-34, -28, -22, -16, -2.4, 3.4, 9.2, 15, 20.8, 26.6, 32.4])
      box(out, 'trim', [x - 0.26, 1.2, 13.8], [x + 0.26, 5.11, 14.7], light);
    box(out, 'glass', [-12.7, 1.2, -11.1], [-5.31, 4.55, -10.95], pane);
    box(out, 'glass', [-4.9, 1.2, 15.7], [19, 4.7, 15.9], pane);
  }
}
export const buildMaster = layered(function buildMaster(out) {
  library(out, 2);
});
export const buildDistrict = layered(function buildDistrict(out) {
  library(out, 1);
});
export const buildSkyline = layered(function buildSkyline(out) {
  library(out, 0);
});
