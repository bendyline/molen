import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.88 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  moulding: { slot: 'trim', graph: 'concrete_plain', roughness: 0.9 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.78 },
  glass: { slot: 'window', localRef: 'palette:#526256', roughness: 0.5 },
};
const ivory = rgb('e5dcca');
const stone = rgb('ad9f8b');
const trim = rgb('eee8d7');
const clay = rgb('9e6554');
const ridge = rgb('784c40');
const timber = rgb('543b2d');
const glass = rgb('555951');
const porchCenter = -2.22;
const footprint = [
  [13.0634, -10.5962],
  [13.289, 6.1663],
  [1.3762, 6.4297],
  [1.2742, 10.3517],
  [-5.7155, 10.3683],
  [-5.8982, 6.3729],
  [-16.2404, 6.4347],
  [-16.3924, -10.6125],
];

function foundation(out) {
  for (const [i, [x, z]] of footprint.entries()) {
    const [u, v] = footprint[(i + 1) % footprint.length];
    quad(
      out,
      'base',
      [
        [x, -1.84, z],
        [u, -1.84, v],
        [u, 0.48, v],
        [x, 0.48, z],
      ],
      [v - z, 0, x - u],
      stone,
    );
  }
  const indices = earcut(footprint.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices.slice(i, i + 3).map((index) => footprint[index]);
    for (const [y, sign] of [
      [-1.84, -1],
      [0.48, 1],
    ])
      out.addTriangle(
        'base',
        'palette:#ffffff',
        points.map(([x, z]) => [x, y, z]),
        [0, sign, 0],
        points,
        stone,
      );
  }
}

function hip(out, x0, z0, x1, z1, eave, peak, ridgeLength) {
  const x = (x0 + x1) / 2,
    z = (z0 + z1) / 2;
  const ring = (a, b, c, d, y) => [
    [a, y, b],
    [a, y, d],
    [c, y, d],
    [c, y, b],
  ];
  loft(
    out,
    'clay',
    [
      ring(x0, z0, x1, z1, eave - 0.18),
      ring(x0, z0, x1, z1, eave),
      ring(x - ridgeLength / 2, z - 0.1, x + ridgeLength / 2, z + 0.1, peak),
    ],
    clay,
  );
  box(
    out,
    'clay',
    [x - ridgeLength / 2 - 0.05, peak - 0.05, z - 0.15],
    [x + ridgeLength / 2 + 0.05, peak + 0.12, z + 0.15],
    ridge,
  );
}

function sash(out, x, y, z, width, height, side, tier) {
  const front = z + side * 0.043;
  box(
    out,
    'timber',
    [x - width / 2, y, front - 0.04],
    [x + width / 2, y + height, front + 0.04],
    timber,
  );
  const inset = front + side * 0.06;
  box(
    out,
    'glass',
    [x - width / 2 + 0.12, y + 0.12, inset - 0.021],
    [x + width / 2 - 0.12, y + height - 0.12, inset + 0.021],
    glass,
  );
  if (tier) {
    const trimZ = inset + side * 0.04;
    box(
      out,
      'timber',
      [x - 0.05, y + 0.06, trimZ - 0.03],
      [x + 0.05, y + height - 0.06, trimZ + 0.03],
      timber,
    );
    if (tier > 1)
      for (const dy of [height * 0.35, height * 0.67])
        box(
          out,
          'timber',
          [x - width / 2 + 0.09, y + dy - 0.045, trimZ - 0.033],
          [x + width / 2 - 0.09, y + dy + 0.045, trimZ + 0.033],
          timber,
        );
    box(
      out,
      'moulding',
      [x - width / 2 - 0.13, y - 0.14, front - 0.17],
      [x + width / 2 + 0.13, y + 0.025, front + 0.17],
      trim,
    );
  }
}

function frontPorch(out, tier) {
  box(out, 'plaster', [-5.67, 0.45, 6.13], [1.23, 7.58, 6.4], ivory);
  box(out, 'base', [-5.61, 0.4, 6.37], [1.18, 0.53, 10.19], stone);
  for (const x of [-5.32, -3.25, -1.19, 0.88]) {
    const ring = (h, r) => radialRing(h, r, r, tier > 1 ? 12 : 7, [x, 9.89]);
    loft(
      out,
      'moulding',
      [ring(0.58, 0.234), ring(1.03, 0.185), ring(6.94, 0.142), ring(7.17, 0.2)],
      trim,
    );
    box(out, 'moulding', [x - 0.25, 0.46, 9.64], [x + 0.25, 0.63, 10.14], trim);
    if (tier) box(out, 'moulding', [x - 0.24, 7.11, 9.66], [x + 0.24, 7.31, 10.13], trim);
  }
  box(out, 'moulding', [-5.84, 7.09, 6.35], [1.36, 7.58, 10.41], trim);
  hip(out, -6, 6.17, 1.52, 10.6, 7.66, 8.99, 3.52);
  box(out, 'moulding', [-5.78, 3.71, 6.36], [1.32, 4.0, 10.32], ivory);
  if (tier) {
    box(out, 'timber', [-5.55, 4.67, 10.08], [1.07, 4.81, 10.18], timber);
    for (const x of [-5.17, -4.52, -3.86, -3.21, -2.56, -1.91, -1.24, -0.59, 0.07, 0.72])
      box(out, 'timber', [x - 0.032, 4, 10.105], [x + 0.032, 4.72, 10.167], timber);
  }
  sash(out, porchCenter, 0.48, 6.42, 2.4, 2.92, 1, tier);
  sash(out, porchCenter, 4.67, 6.42, 2.1, 1.9, 1, tier);
  for (let i = 0; i < 4; i++) {
    const low = i === 3 ? -1.2 : -0.43;
    box(
      out,
      'base',
      [porchCenter - 1.92, low, 10.19],
      [porchCenter + 1.92, 0.48 - i * 0.13, 10.43 + i * 0.35],
      stone,
    );
  }
}

function envelope(out, tier) {
  box(out, 'plaster', [-16.21, 0.45, -10.55], [13.1, 7.91, 6.35], ivory);
  box(out, 'moulding', [-16.31, 3.63, -10.6], [13.2, 3.85, 6.43], trim);
  box(out, 'moulding', [-16.39, 7.63, -10.7], [13.31, 8.03, 6.57], trim);
  hip(out, -16.66, -10.95, 13.58, 6.77, 8.09, 11.14, 17.7);
  for (const [z, side] of [
    [-10.55, -1],
    [6.35, 1],
  ]) {
    for (const [i, x] of [-13.4, -9.28, -5.15, -1.05, 3.08, 7.2, 11.26].entries()) {
      if (!tier && i % 2) continue;
      if (side === 1 && x > -6 && x < 1.5) continue;
      if (side === 1 && tier > 0) {
        for (const dx of [-1.37, 1.37])
          box(
            out,
            'moulding',
            [x + dx - 0.046, 0.62, z + 0.026],
            [x + dx + 0.046, 7.5, z + 0.163],
            trim,
          );
      }
      sash(out, x, 1.17, z, 1.84, 2.13, side, tier);
      sash(out, x, 4.63, z, 1.72, 1.92, side, tier);
    }
  }
  if (tier)
    for (const side of [-1, 1]) {
      const x = side < 0 ? -16.21 : 13.1;
      for (const [z, y] of [
        [-5.78, 1.3],
        [-1, 1.3],
        [3.12, 1.3],
        [-5.78, 4.78],
        [-1, 4.78],
        [3.12, 4.78],
      ]) {
        box(
          out,
          'timber',
          [x + side * 0.036 - 0.05, y, z - 0.92],
          [x + side * 0.036 + 0.05, y + 1.95, z + 0.92],
          timber,
        );
        box(
          out,
          'glass',
          [x + side * 0.093 - 0.029, y + 0.12, z - 0.76],
          [x + side * 0.093 + 0.029, y + 1.81, z + 0.76],
          glass,
        );
      }
    }
}
function build(out, tier) {
  foundation(out);
  envelope(out, tier);
  frontPorch(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
