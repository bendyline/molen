import {
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86 },
  cross: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  glass: {
    slot: 'window',
    localRef: 'palette:#647370',
    name: 'Stained cathedral glazing',
    roughness: 0.62,
  },
};
const stone = rgb('beb5a1'),
  white = rgb('d4d3c2'),
  eaves = rgb('bebfb0'),
  tile = rgb('867061'),
  pane = rgb('6e8180'),
  steel = rgb('626d62'),
  ivory = rgb('dad9c8');
function B(out, s, x, y, z, w, h, d, c) {
  box(out, s, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function roof(out, z, y, w, d, h) {
  loft(
    out,
    'roof',
    [
      chamferedRectangle(0, y, z, w, d, 0.24),
      chamferedRectangle(0, y + h, z, w * 0.08, d * 0.82, 0.22),
    ],
    tile,
  );
}
function build(out, detail) {
  B(out, 'base', 0, -0.45, -0.6, 36.1, 1.34, 65.2, stone);
  B(out, 'wall', 0, 0.88, -8.2, 30.7, 14.5, 43.7, white);
  roof(out, -8.4, 14.9, 30.5, 44.3, 5.91);
  B(out, 'wall', 0, 0.87, 12.51, 29.8, 18.3, 11.7, ivory);
  B(out, 'wall', 0, 0.89, 17.65, 15.6, 24.14, 11.6, white);
  B(out, 'wall', 0, 16.82, 18, 10.8, 21.2, 9.9, white);
  const ring = (y, w, d) => chamferedRectangle(0, y, 18, w, d, 0.46);
  loft(
    out,
    'wall',
    [
      ring(37.5, 10.55, 9.71),
      ring(43.7, 7.4, 6.96),
      ring(51.8, 4.31, 4.51),
      ring(58.38, 1.12, 1.1),
    ],
    white,
  );
  B(out, 'cross', 0, 58.15, 18, 0.22, 2.85, 0.28, steel);
  B(out, 'cross', 0, 59.52, 18, 1.47, 0.22, 0.28, steel);
  for (const [x, w, h, z] of [
    [-10.4, 2.27, 18.5, 17.95],
    [-7.55, 1.95, 22.3, 23.45],
    [7.55, 1.95, 22.3, 23.45],
    [10.4, 2.27, 18.5, 17.95],
  ])
    B(out, 'wall', x, 0.9, z, w, h, 1.26, eaves);
  for (const side of [-1, 1]) {
    for (const z of detail ? [-24, -16, -8, 0, 8] : [-24, -9, 6]) {
      B(out, 'wall', side * 15.21, 0.85, z, 1.37, 15.6, 1.18, white);
      B(out, 'glass', side * 15.32, 6.01, z + 2.67, 0.22, 5.64, 2.21, pane);
      if (detail > 1) B(out, 'wall', side * 15.5, 5.83, z + 2.67, 0.26, 0.27, 2.53, eaves);
    }
  }
  for (const x of detail ? [-5.45, -3.25, -1.1, 1.1, 3.25, 5.45] : [-5, -1.6, 1.6, 5]) {
    B(out, 'glass', x, 7.4, 23.51, 1.25, 13.2, 0.12, pane);
    if (detail > 1)
      for (const y of [9.37, 12.22, 15.08, 17.99])
        B(out, 'wall', x, y, 23.6, 1.37, 0.11, 0.14, eaves);
  }
  B(out, 'glass', 0, 2.2, 23.5, 5.3, 4.88, 0.2, pane);
  for (let i = 0; i < (detail ? 6 : 4); i++)
    B(out, 'base', 0, 0.35, 23.75 + i * 0.53, 16.8 + i * 0.21, 2.06 - i * 0.28, 0.55, stone);
  const clock = Array.from({ length: detail ? 18 : 9 }, (_, i) => {
    const a = (2 * Math.PI * i) / (detail ? 18 : 9);
    return [1.51 * Math.cos(a), 31.6 + 1.51 * Math.sin(a), 23.03];
  });
  for (let i = 0; i < clock.length; i++) {
    const c = [0, 31.6, 23.03],
      a = clock[i],
      b = clock[(i + 1) % clock.length];
    out.addTriangle(
      'cross',
      'palette:#ffffff',
      [c, a, b],
      normalFor(c, a, b),
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      stone,
    );
  }
  if (detail) beamPath(out, 'cross', clock, 0.08, 0.08, steel, true);
  beamPath(
    out,
    'cross',
    [
      [-0.77, 31.99, 23.09],
      [0, 31.6, 23.09],
      [0.64, 32.37, 23.09],
    ],
    0.14,
    0.09,
    steel,
  );
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
