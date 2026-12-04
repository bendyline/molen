import {
  beam,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.88 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.8 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.46 },
};
const brick = rgb('986049');
const bright = rgb('c7b99e');
const dark = rgb('4f4238');
const shadow = rgb('4e6669');
const tile = rgb('995741');
const tileShade = rgb('784c3d');

function hip(out, x, z, y, w, d, height, ridge, color = tile) {
  const from = chamferedRectangle(x, y, z, w, d, 0.59);
  const skirt = chamferedRectangle(x, y + height * 0.17, z, w * 0.9, d * 0.85, 0.55);
  const cap = chamferedRectangle(x, y + height, z, ridge, 0.43, 0.09);
  loft(out, 'roof', [from, skirt, cap], color);
}

function arched(out, x, y, z, width, height, side, detail) {
  const r = width / 2;
  const span = detail ? 8 : 4;
  const shape = (radius, bottom, offset) => {
    const shoulder = y + height - r;
    return [
      [x - radius, bottom, z + side * offset],
      [x + radius, bottom, z + side * offset],
      ...Array.from({ length: span + 1 }, (_, i) => {
        const angle = (Math.PI * i) / span;
        return [
          x + radius * Math.cos(angle),
          shoulder + radius * Math.sin(angle),
          z + side * offset,
        ];
      }),
    ];
  };
  for (const [slot, radius, bottom, offset, color] of [
    ['stone', r + 0.12, y - 0.15, 0, bright],
    ['glass', r, y, 0.021, shadow],
  ]) {
    const outline = shape(radius, bottom, offset);
    if (side < 0) outline.reverse();
    out.addConvexPolygon(
      slot,
      'palette:#ffffff',
      outline,
      [0, 0, side],
      (p) => [p[0], p[1]],
      color,
    );
  }
  if (detail) {
    B(out, 'timber', x, y, z + side * 0.06, 0.105, height - 0.14, 0.13, dark);
    B(out, 'stone', x, y - 0.2, z, width + 0.42, 0.2, 0.39, bright);
  }
}

function stairs(out, z, width, rise, depth, detail) {
  const steps = detail === 2 ? 9 : detail === 1 ? 6 : 3;
  for (let i = 0; i < steps; i++) {
    const p = i / steps;
    B(
      out,
      'stone',
      0,
      -0.14,
      z + depth * p,
      width + p * 0.3,
      rise * (1 - p) + 0.14,
      depth / steps + 0.36,
      bright,
    );
  }
}

const white = rgb('d6c8a8');
const red = rgb('a15c47');

function tower(out, x, z, detail, rear) {
  B(out, 'brick', x, -0.15, z, 3.08, 12.96, 3.08, brick);
  for (const [y, w, h, material, color] of [
    [0.13, 3.56, 0.48, 'stone', bright],
    [5.88, 3.28, 0.26, 'stone', bright],
    [8.72, 3.34, 0.29, 'timber', dark],
    [11.98, 3.55, 0.46, 'stone', bright],
    [12.77, 4.03, 0.42, 'timber', dark],
  ])
    B(out, material, x, y, z, w, h, w, color);
  B(out, 'timber', x, 12.8, z, 2.82, 2.37, 2.82, dark);
  B(out, 'glass', x, 13.15, z + (rear ? -1.43 : 1.43), 1.9, 1.8, 0.12, shadow);
  B(out, 'stone', x, 14.78, z, 3.47, 0.29, 3.42, bright);
  hip(out, x, z, 15.05, 3.9, 3.9, 4.18, 0.35, tileShade);
  B(out, 'timber', x, 19.17, z, 0.19, 0.43, 0.19, dark);
  if (detail) {
    arched(out, x, 9.43, z + (rear ? -1.555 : 1.555), 1.04, 1.86, rear ? -1 : 1, detail === 2);
    for (const dx of [-1.13, 1.13])
      B(out, 'stone', x + dx, 13.06, z + (rear ? -1.49 : 1.49), 0.16, 1.8, 0.25, white);
  }
}

function emit(out, detail) {
  B(out, 'stone', 0, -0.23, -0.17, 83.56, 0.39, 20.3, bright);
  B(out, 'brick', 0, 0.09, 0, 24.0, 7.61, 12.0, brick);
  B(out, 'stone', 0, 0.12, 0, 24.3, 0.68, 12.43, bright);
  B(out, 'timber', 0, 7.37, 0, 25.02, 0.33, 12.96, dark);
  hip(out, 0, 0, 7.63, 25.7, 13.9, 3.17, 18.9, tile);
  B(out, 'timber', 0, 10.44, 0, 20.3, 1.97, 5.89, dark);
  B(out, 'stone', 0, 11.77, 0, 20.18, 0.39, 6.11, bright);
  hip(out, 0, 0, 12.13, 22.8, 8.09, 4.03, 15.37, tileShade);

  for (const x of [-11.18, 11.18]) for (const z of [-5.71, 5.71]) tower(out, x, z, detail, z < 0);
  for (const side of [-1, 1]) {
    const corridorX = side * 18.43;
    B(out, 'brick', corridorX, 0.12, 0, 13.5, 5.13, 7.6, red);
    hip(out, corridorX, 0, 5.19, 14.42, 9.01, 3.66, 9.7);
    B(out, 'brick', side * 32.96, 0.14, 0, 16.8, 5.7, 8.6, brick);
    B(out, 'stone', side * 32.96, 5.74, 0, 17.03, 0.34, 8.95, bright);
    hip(out, side * 32.96, 0, 6, 17.73, 10.4, 4.88, 12.33, tileShade);
    B(out, 'stone', side * 40.9, -0.12, 0, 5.8, 0.6, 8.3, bright);
    B(out, 'timber', side * 42.3, 4.28, 0, 3.5, 0.58, 7.33, dark);
    hip(out, side * 42.3, 0, 4.84, 5.3, 8.08, 1.8, 2.49);
    for (const z of [-2.88, 2.88]) B(out, 'timber', side * 43.24, 0.42, z, 0.36, 3.99, 0.36, dark);
    if (detail)
      for (const z of [-4.32, 4.32])
        for (const shift of [-4.98, 0, 4.98])
          arched(out, side * 32.96 + shift, 1.11, z, 1.26, 3.9, Math.sign(z), detail === 2);
  }
  B(out, 'stone', 0, -0.14, 9.3, 8.8, 1.19, 7.33, bright);
  stairs(out, 12.43, 8.82, 1.07, 2.81, detail);
  B(out, 'brick', 0, 1.05, 5.32, 6.44, 5.98, 4.62, red);
  B(out, 'timber', 0, 5.9, 9.28, 8.11, 0.37, 5.18, dark);
  hip(out, 0, 9.37, 6.25, 8.7, 6.6, 2.81, 5.27);
  for (const x of [-3.57, 3.57]) B(out, 'timber', x, 1.02, 11.37, 0.47, 5.14, 0.46, dark);
  arched(out, 0, 1.01, 7.66, 3.22, 4.35, 1, detail === 2);
  if (detail) {
    for (const [z, side] of [
      [6.04, 1],
      [-6.04, -1],
    ])
      for (const x of [-6.28, 6.28]) arched(out, x, 1.38, z, 1.68, 4.4, side, detail === 2);
    for (const y of [1.02, 5.69, 6.79]) {
      B(out, 'stone', 0, y, -6.06, 19.62, 0.17, 0.15, bright);
      for (const x of [-5.8, 5.8]) B(out, 'stone', x, y, 6.06, 7.06, 0.17, 0.15, bright);
    }
    if (detail === 2) {
      for (const z of [-3.03, 3.03])
        for (const x of [-8.01, -4.58, -1.55, 1.55, 4.58, 8.01])
          B(out, 'stone', x, 10.97, z, 0.57, 0.91, 0.2, bright);
      beam(out, 'timber', [-4.19, 6.26, 12.55], [0, 9.04, 12.55], 0.24, 0.23, dark);
      beam(out, 'timber', [4.19, 6.26, 12.55], [0, 9.04, 12.55], 0.24, 0.23, dark);
    }
  }
}
export function buildSkyline(out) {
  B(out, 'stone', 0, -0.23, -0.17, 83.56, 0.39, 20.3, bright);
  B(out, 'brick', 0, 0.09, 0, 24.0, 7.61, 12.0, brick);
  hip(out, 0, 0, 7.63, 25.7, 13.9, 3.17, 18.9, tile);
  B(out, 'timber', 0, 10.44, 0, 20.3, 1.97, 5.89, dark);
  hip(out, 0, 0, 12.13, 22.8, 8.09, 4.03, 15.37, tileShade);
  for (const x of [-11.18, 11.18])
    for (const z of [-5.71, 5.71]) {
      B(out, 'brick', x, -0.15, z, 3.08, 15.2, 3.08, brick);
      B(out, 'timber', x, 13.8, z, 3.18, 1.26, 3.19, dark);
      hip(out, x, z, 15.05, 3.9, 3.9, 4.18, 0.35, tileShade);
      B(out, 'timber', x, 19.17, z, 0.19, 0.43, 0.19, dark);
    }
  for (const side of [-1, 1]) {
    const x = side * 18.43;
    B(out, 'brick', x, 0.12, 0, 13.5, 5.13, 7.6, red);
    hip(out, x, 0, 5.19, 14.42, 9.01, 3.66, 9.7);
    B(out, 'brick', side * 32.96, 0.14, 0, 16.8, 5.7, 8.6, brick);
    hip(out, side * 32.96, 0, 5.76, 17.73, 10.4, 5.12, 12.33, tileShade);
    B(out, 'stone', side * 42.3, -0.12, 0, 3.98, 0.6, 7.98, bright);
    B(out, 'timber', side * 42.3, 4.16, 0, 5.3, 0.58, 8.08, dark);
    for (const z of [-2.88, 2.88]) B(out, 'timber', side * 43.24, 0.42, z, 0.36, 3.99, 0.36, dark);
  }
  B(out, 'stone', 0, -0.14, 9.3, 8.8, 1.19, 7.33, bright);
  stairs(out, 12.43, 8.82, 1.07, 2.81, 0);
  B(out, 'brick', 0, 1.05, 5.32, 6.44, 5.98, 4.62, red);
  hip(out, 0, 9.37, 6.25, 8.7, 6.6, 2.81, 5.27);
  for (const x of [-3.57, 3.57]) B(out, 'timber', x, 1.02, 11.37, 0.47, 5.24, 0.46, dark);
}
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
