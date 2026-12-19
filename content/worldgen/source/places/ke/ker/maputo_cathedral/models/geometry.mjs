import {
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.86 },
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
  roofGray = rgb('bbbeb4'),
  pane = rgb('6e8180'),
  steel = rgb('626d62'),
  ivory = rgb('dad9c8');
function B(out, s, x, y, z, w, h, d, c) {
  box(out, s, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
const apse = [
  [-3.7, -25.1],
  [-2.9, -27.2],
  [-1.2, -28.8],
  [1.2, -30.05],
  [3.5, -29.59],
  [5.15, -28.88],
  [6.57, -27.14],
  [7.08, -25.1],
];
const shellFootings = [
  [-7.63, 9.12, -25.1, 30.52],
  [-12.75, 12.75, 29.2, 34.56],
  [-21.57, -5.2, -25.2, -11.78],
  [8.8, 23.55, -24.98, -11.8],
  [-13.16, -5.2, -11.75, -1.38],
  [8.5, 13.98, -11.65, -1.43],
  [-10.25, 10.25, 34.25, 39.62],
];
function roof(out, detail) {
  const segments = detail ? 7 : 4;
  const rings = Array.from({ length: segments }, (_, i) => {
    const angle = ((i / segments) * Math.PI) / 2;
    return chamferedRectangle(
      0.745,
      16.11 + 3.2 * Math.sin(angle),
      2.14,
      16.68 * Math.cos(angle),
      53.79,
      0.12,
    );
  });
  rings.push(chamferedRectangle(0.745, 19.31, 2.14, 0.29, 53.79, 0.05));
  loft(out, 'roof', rings, roofGray);
}
function build(out, detail) {
  for (const [a, b, c, d] of shellFootings)
    box(out, 'base', [a, -1.62, c], [b, c > 34 ? 0.1 : 0.72, d], stone);
  const apseRing = (y) => apse.map(([x, z]) => [x, y, z]);
  loft(out, 'base', [apseRing(-1.62), apseRing(0.72)], stone);
  loft(out, 'wall', [apseRing(0.72), apseRing(10.55)], white);
  B(out, 'wall', 0.745, 0.72, 2.71, 16.47, 15.43, 54.74, white);
  roof(out, detail);
  for (const [a, b, c, d, h] of [
    [-21.43, -5.11, -25.02, -11.83, 7.38],
    [8.78, 23.44, -24.82, -11.86, 8.55],
    [-12.99, -5.08, -11.64, -1.56, 8.95],
    [8.51, 13.86, -11.52, -1.64, 9.36],
  ]) {
    box(out, 'wall', [a, 0.72, c], [b, h, d], white);
    box(out, 'roof', [a, h - 0.02, c], [b, h + 0.28, d], roofGray);
  }
  B(out, 'wall', 0, 0.72, 31.645, 25.25, 18.3, 4.9, ivory);
  B(out, 'wall', 0, 0.72, 30.25, 15.6, 24.31, 7.7, white);
  B(out, 'wall', 0, 16.82, 28.7, 10.8, 21.2, 9.9, white);
  const ring = (y, w, d) => chamferedRectangle(0, y, 28.7, w, d, 0.46);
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
  B(out, 'cross', 0, 58.15, 28.7, 0.22, 2.85, 0.28, steel);
  B(out, 'cross', 0, 59.52, 28.7, 1.47, 0.22, 0.28, steel);
  for (const [x, w, h, z] of [
    [-10.4, 2.27, 18.5, 33.55],
    [-7.55, 1.95, 22.3, 34.1],
    [7.55, 1.95, 22.3, 34.1],
    [10.4, 2.27, 18.5, 33.55],
  ])
    B(out, 'wall', x, 0.9, z, w, h, 0.95, eaves);
  for (const [edge, side] of [
    [-7.49, -1],
    [8.98, 1],
  ]) {
    for (const z of detail ? [-1, 4.5, 10, 15.5, 21, 26.5] : [1, 12, 23]) {
      B(out, 'wall', edge + side * 0.22, 0.85, z, 0.53, 15.3, 1.1, white);
      B(out, 'glass', edge + side * 0.14, 6.01, z + 1.48, 0.12, 5.64, 1.55, pane);
      if (detail > 1) B(out, 'wall', edge + side * 0.18, 5.9, z + 1.48, 0.17, 0.27, 1.7, eaves);
    }
  }
  for (const x of detail ? [-5.45, -3.25, -1.1, 1.1, 3.25, 5.45] : [-5, -1.6, 1.6, 5]) {
    B(out, 'glass', x, 7.4, 34.27, 1.25, 13.2, 0.12, pane);
    if (detail > 1)
      for (const y of [9.37, 12.22, 15.08, 17.99])
        B(out, 'wall', x, y, 34.38, 1.37, 0.11, 0.14, eaves);
  }
  B(out, 'glass', 0, 1.76, 34.17, 5.3, 5.0, 0.2, pane);
  const steps = detail ? 9 : 5;
  const stepDepth = 5.13 / steps;
  box(out, 'base', [-10.18, 0.1, 34.02], [10.18, 1.76, 34.45], stone);
  for (let i = 0; i < steps; i++) {
    const front = 34.45 + i * stepDepth;
    box(
      out,
      'base',
      [-10.18, 0.1, front],
      [10.18, 1.76 - (1.58 * i) / (steps - 1), front + stepDepth],
      stone,
    );
  }
  const clock = Array.from({ length: detail ? 18 : 9 }, (_, i) => {
    const a = (2 * Math.PI * i) / (detail ? 18 : 9);
    return [1.51 * Math.cos(a), 31.6 + 1.51 * Math.sin(a), 33.73];
  });
  for (let i = 0; i < clock.length; i++) {
    const c = [0, 31.6, 33.73],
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
      [-0.77, 31.99, 33.79],
      [0, 31.6, 33.79],
      [0.64, 32.37, 33.79],
    ],
    0.14,
    0.09,
    steel,
  );
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
