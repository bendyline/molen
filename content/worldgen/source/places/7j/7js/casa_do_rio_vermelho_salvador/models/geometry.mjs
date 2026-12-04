import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import footing from './footing-profile.json' with { type: 'json' };

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.85, metallic: 0 },
  roof: { graph: 'clay_fired', slot: 'roof', roughness: 0.86, metallic: 0 },
  tile: { graph: 'tile_glazed', slot: 'trim', roughness: 0.62, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.88, metallic: 0 },
  wood: { graph: 'wood_plain', slot: 'trim', roughness: 0.79, metallic: 0 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.12 },
  dark: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.37, metallic: 0.05 },
};
const plaster = [0.9, 0.86, 0.76];
const clay = [0.67, 0.39, 0.25];
const timber = [0.4, 0.28, 0.19];
const paving = [0.58, 0.56, 0.49];
const cast = [0.19, 0.25, 0.22];
const ceramic = [0.89, 0.9, 0.84];
const blue = [0.38, 0.56, 0.68];
const glass = [0.23, 0.31, 0.29];

function hip(out, a, b, c, d, eave, ridge) {
  const inset = Math.min((b - a) * 0.36, (d - c) * 0.36);
  const ring = (w, e, n, s, y) => [
    [w, y, s],
    [e, y, s],
    [e, y, n],
    [w, y, n],
  ];
  loft(
    out,
    'roof',
    [ring(a, b, c, d, eave), ring(a + inset, b - inset, c + inset, d - inset, ridge)],
    clay,
  );
  box(out, 'wood', [a + 0.03, eave - 0.13, c + 0.03], [b - 0.03, eave, d - 0.03], timber);
}

function frontage(out, x, bottom, z, width, height, detail) {
  box(
    out,
    'wood',
    [x - width / 2 - 0.1, bottom - 0.09, z - 0.08],
    [x + width / 2 + 0.1, bottom + height + 0.09, z + 0.065],
    timber,
  );
  box(
    out,
    'dark',
    [x - width / 2, bottom, z + 0.04],
    [x + width / 2, bottom + height, z + 0.095],
    glass,
  );
  if (detail === 2) {
    for (const mul of [-0.26, 0, 0.26]) {
      box(
        out,
        'wood',
        [x + mul * width - 0.025, bottom, z + 0.093],
        [x + mul * width + 0.025, bottom + height, z + 0.113],
        timber,
      );
    }
    box(
      out,
      'wood',
      [x - width / 2, bottom + height * 0.51, z + 0.094],
      [x + width / 2, bottom + height * 0.51 + 0.048, z + 0.119],
      timber,
    );
  }
}

function sideWindow(out, x, z, detail) {
  box(out, 'wood', [x - 0.075, 1.14, z - 0.94], [x + 0.075, 2.89, z + 0.94], timber);
  box(out, 'dark', [x - 0.091, 1.28, z - 0.81], [x + 0.091, 2.74, z + 0.81], glass);
  if (detail === 2) {
    for (const shift of [-0.42, 0, 0.42]) {
      box(
        out,
        'wood',
        [x - 0.103, 1.27, z + shift - 0.029],
        [x + 0.103, 2.75, z + shift + 0.029],
        timber,
      );
    }
  }
}

function diamond(out, x, y) {
  const z = 14.59;
  const points = [
    [x, y - 0.09, z],
    [x + 0.09, y, z],
    [x, y + 0.09, z],
    [x - 0.09, y, z],
  ];
  for (const indices of [
    [0, 1, 2],
    [0, 2, 3],
  ]) {
    const triangle = indices.map((i) => points[i]);
    out.addTriangle(
      'tile',
      'palette:#ffffff',
      triangle,
      normalFor(...triangle),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      blue,
    );
  }
}

function retainingSkirt(out) {
  const points = footing.perimeter;
  const bottom = ([x, z, y]) => [x, y, z];
  const sill = ([x, z]) => [x, 0, z];
  for (const [index, point] of points.entries()) {
    const next = points[(index + 1) % points.length];
    const corners = [bottom(next), bottom(point), sill(point), sill(next)];
    quad(out, 'stone', corners, normalFor(...corners.slice(0, 3)), paving);
  }
}

function house(out, detail) {
  retainingSkirt(out);
  box(out, 'stone', [-11.91, 0, -1.37], [10.79, 0.32, 14.51], paving);
  box(out, 'stone', [-3.25, 0, -14.57], [10.79, 0.32, -1.19], paving);
  box(out, 'wall', [-11.91, 0.3, -1.37], [10.79, 3.69, 14.5], plaster);
  box(out, 'wall', [-3.28, 0.3, -12.68], [10.79, 3.75, -1.22], plaster);
  hip(out, -11.89, 11.02, -1.67, 14.75, 3.66, 5.63);
  hip(out, -3.51, 11.01, -14.81, -1.01, 3.68, 5.28);
  box(out, 'stone', [-3.22, 0.16, -14.8], [10.54, 0.32, -12.07], paving);
  box(out, 'roof', [-3.2, 0.29, -14.54], [10.48, 0.35, -12.37], clay);
  box(out, 'wood', [-3.2, 3.47, -14.49], [10.75, 3.71, -14.21], timber);
  for (const x of [-2.95, 1.37, 5.68, 10.45]) {
    box(out, 'wall', [x - 0.11, 0.34, -14.44], [x + 0.11, 3.63, -14.2], plaster);
  }
  for (const x of [-0.46, 4.12, 8.25]) {
    box(out, 'wood', [x - 0.83, 0.47, -12.76], [x + 0.83, 2.91, -12.58], timber);
    box(out, 'dark', [x - 0.69, 0.57, -12.79], [x + 0.69, 2.83, -12.66], glass);
  }
  box(out, 'tile', [-6.33, 0.42, 14.49], [4.88, 3.23, 14.58], ceramic);
  box(out, 'iron', [-2.21, 0.39, 14.56], [0.3, 2.93, 14.66], cast);
  box(out, 'stone', [-2.9, 0, 14.47], [1.01, 0.18, 15.31], paving);
  box(out, 'stone', [-2.63, 0.14, 14.5], [0.74, 0.31, 14.93], paving);
  if (detail) {
    for (const x of [-9.12, 7.42]) frontage(out, x, 1.35, 14.5, 1.95, 1.49, detail);
    for (const x of [-1.85, -1.43, -1.02, -0.61, -0.18]) {
      box(out, 'wood', [x - 0.028, 0.56, 14.64], [x + 0.028, 2.76, 14.69], timber);
    }
    for (const x of [-3.28, 10.79]) for (const z of [-10.8, -6.5]) sideWindow(out, x, z, detail);
    for (const x of [-11.91, 10.79])
      for (const z of [3.1, 7.6, 11.4]) sideWindow(out, x, z, detail);
    for (const x of [-6.1, 3.1]) box(out, 'tile', [x, 2.0, 14.59], [x + 1.49, 2.66, 14.62], blue);
  }
  if (detail === 2) {
    for (let column = 0; column < 32; column++) {
      const x = -6.14 + column * 0.34;
      if (x < -2.21 || x > 0.3)
        for (let row = 0; row < 5; row++) diamond(out, x, 0.68 + row * 0.48);
    }
  }
}

export const buildSkyline = (out) => house(out, 0);
export const buildDistrict = (out) => house(out, 1);
export const buildMaster = (out) => house(out, 2);
