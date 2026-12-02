import {
  fan,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  sandstone: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.91 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'tile_glazed', roughness: 0.86 },
  shade: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 1 },
};
const wall = rgb('c5b098'),
  trim = rgb('d5c0a8'),
  base = rgb('a59076'),
  glaze = rgb('586652'),
  dark = rgb('5e5046');

function niche(out, x, y, z, width, spring, rise, detail) {
  const half = width / 2;
  const steps = detail === 2 ? 12 : 6;
  const coordinates = [
    [x - half, y, z],
    [x + half, y, z],
    ...Array.from({ length: steps + 1 }, (_, i) => {
      const t = 1 - (2 * i) / steps;
      return [x + t * half, y + spring + rise * (1 - Math.pow(Math.abs(t), 1.42)), z];
    }),
  ];
  fan(out, 'shade', coordinates, dark);
  if (detail < 2) return;
  for (const sign of [-1, 1]) {
    const edge = x + sign * (half + 0.18);
    box(out, 'trim', [edge - 0.11, y, z - 0.17], [edge + 0.11, y + spring + 0.06, z + 0.08], trim);
  }
  box(
    out,
    'trim',
    [x - half - 0.21, y - 0.13, z - 0.21],
    [x + half + 0.21, y + 0.05, z + 0.14],
    trim,
  );
}

function cupola(out, x, z, y, radius, height, tier) {
  if (tier === 0) {
    box(
      out,
      'lime',
      [x - radius * 0.7, y, z - radius * 0.7],
      [x + radius * 0.7, y + height * 0.39, z + radius * 0.7],
      wall,
    );
    profile(
      out,
      [
        [y + height * 0.39, radius * 1.12, radius * 1.12],
        [y + height * 0.69, radius * 0.95, radius * 0.95, 'lime', wall],
        [y + height, 0.08, 0.08, 'tile', glaze],
      ],
      8,
      [x, z],
    );
    return;
  }
  profile(
    out,
    [
      [y, 1.11 * radius, 1.11 * radius],
      [y + 0.27, 1.18 * radius, 1.18 * radius, 'trim', trim],
    ],
    8,
    [x, z],
  );
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const px = x + radius * 0.9 * Math.cos(a),
      pz = z + radius * 0.9 * Math.sin(a);
    box(
      out,
      'trim',
      [px - 0.15, y + 0.15, pz - 0.15],
      [px + 0.15, y + height * 0.42, pz + 0.15],
      trim,
    );
  }
  profile(
    out,
    [
      [y + height * 0.4, radius * 1.11, radius * 1.11],
      [y + height * 0.52, radius * 1.17, radius * 1.17, 'trim', trim],
      [y + height * 0.7, radius * 0.92, radius * 0.92, 'lime', wall],
      [y + height * 0.87, radius * 0.63, radius * 0.63, 'lime', wall],
      [y + height * 0.95, radius * 0.22, radius * 0.22, 'lime', wall],
      [y + height, 0.07, 0.07, 'tile', glaze],
    ],
    tier > 0 ? 12 : 8,
    [x, z],
  );
}

function build(out, tier) {
  box(out, 'sandstone', [-42, 0, -21], [42, 0.45, 21.8], base);
  box(out, 'sandstone', [-40.5, 0.45, -20], [40.5, 1.25, 20.7], base);
  for (let n = 0; n < 4; n++)
    box(
      out,
      'sandstone',
      [-29, n * 0.3, 20.58 - n * 0.38],
      [29, (n + 1) * 0.3, 22.38 - n * 0.39],
      base,
    );
  box(out, 'lime', [-39, 1.25, -18], [39, 13.45, 18.0], wall);
  box(out, 'lime', [-27.4, 13.45, -11], [27.4, 18.65, 7.4], wall);
  box(out, 'trim', [-28.2, 18.4, -11.7], [28.2, 18.83, 8.0], trim);
  for (const side of [-1, 1]) {
    const x = side * 36.5;
    box(out, 'lime', [x - 2.7, 1.25, -20], [x + 2.7, 17, 19.1], wall);
    box(out, 'trim', [x - 2.96, 16.8, -20.27], [x + 2.96, 17.37, 19.37], trim);
    cupola(out, x, 16.6, 17.37, 1.65, 4.35, tier);
    cupola(out, x, -17.5, 17.37, 1.65, 4.35, tier);
    cupola(out, side * 20.8, 1.35, 18.83, 1.62, 5.09, tier);
    cupola(out, side * 29.6, 18.25, 13.5, 1.09, 3.35, tier);
  }
  for (const y of [6.5, 10.8, 13.45])
    box(out, 'trim', [-39.1, y, 17.93], [39.1, y + 0.31, 18.36], trim);
  if (tier === 0) return;
  for (let i = -8; i <= 8; i++) {
    const x = i * 4.27;
    const central = Math.abs(i) <= 2;
    niche(
      out,
      x,
      1.37,
      18.04,
      central ? 3.12 : 2.75,
      central ? 3.1 : 2.6,
      central ? 1.42 : 1.12,
      tier,
    );
    niche(out, x, 6.96, 18.06, 2.44, 1.73, 0.92, tier);
    niche(out, x, 11.37, 18.05, 1.15, 0.81, 0.69, tier);
  }
  for (let i = -11; i <= 11; i++) {
    const x = i * 2.21;
    niche(out, x, 14.72, 7.45, 1.28, 1.55, 0.8, tier);
    if (tier === 2)
      profile(
        out,
        [
          [18.76, 0.25, 0.25],
          [19.03, 0.28, 0.28, 'trim', trim],
          [19.58, 0.06, 0.06, 'tile', glaze],
        ],
        6,
        [x, 7.56],
      );
  }
  for (const x of [-38.4, -26.5, 26.5, 38.4])
    box(out, 'trim', [x - 0.25, 1.18, 18.15], [x + 0.25, 14.32, 18.6], trim);
  quad4(
    out,
    'trim',
    [-5.8, 10.6, 18.4],
    [5.8, 10.6, 18.4],
    [5.2, 11.2, 18.4],
    [-5.2, 11.2, 18.4],
    trim,
  );
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
