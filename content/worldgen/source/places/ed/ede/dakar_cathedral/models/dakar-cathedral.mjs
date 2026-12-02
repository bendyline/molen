import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.92 },
  dome: { slot: 'roof', graph: 'metal_painted', roughness: 0.86 },
  recess: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.95 },
};
const pale = rgb('e2d5bd'),
  white = rgb('e9ddc8'),
  taupe = rgb('b9a994');
const gold = rgb('b49b72'),
  grey = rgb('b3a596'),
  dark = rgb('62584a');

function arch(out, x, y, z, w, h, direction, steps) {
  const e = y + h * 0.64;
  const face = (p) => (direction > 0 ? p : p.reverse());
  quad4(
    out,
    'recess',
    ...face([
      [x - w, y, z],
      [x + w, y, z],
      [x + w, e, z],
      [x - w, e, z],
    ]),
    dark,
  );
  for (let i = 0; i < steps; i++) {
    const a = (Math.PI * i) / steps,
      b = (Math.PI * (i + 1)) / steps;
    const p = [x + w * Math.cos(a), e + h * 0.36 * Math.sin(a), z],
      q = [x + w * Math.cos(b), e + h * 0.36 * Math.sin(b), z];
    tri(out, 'recess', ...face([[x, e, z], p, q]), dark);
  }
}

function tower(out, x, tier) {
  const z = 21.66;
  box(out, 'stone', [x - 2.59, 0.5, z - 3.62], [x + 2.59, 23.35, z + 3.62], white);
  box(out, 'trim', [x - 2.78, 21.64, z - 3.8], [x + 2.78, 22.08, z + 3.76], taupe);
  box(out, 'stone', [x - 2.64, 23.32, z - 3.67], [x + 2.64, 24.06, z + 3.67], pale);
  box(out, 'roof', [x - 2.26, 24.06, z - 3.25], [x + 2.26, 24.31, z + 3.25], grey);
  if (tier) {
    const seg = tier === 2 ? 9 : 5;
    for (const [y, h] of [[11.16, 2.86]]) arch(out, x, y, z + 3.64, 0.63, h, 1, seg);
    for (const o of [-0.78, 0, 0.78]) arch(out, x + o, 17.63, z + 3.65, 0.22, 4.04, 1, seg);
  }
}

function build(out, tier) {
  box(out, 'trim', [-15.8, 0, -20.6], [15.8, 0.55, 26.3], grey);
  box(out, 'stone', [-12.7, 0.55, -14.78], [12.7, 14.57, 20.9], pale);
  box(out, 'stone', [-18.07, 0.56, -9.23], [18.07, 12.55, 7.98], pale);
  box(out, 'roof', [-18.28, 12.46, -9.42], [18.28, 13.14, 8.16], grey);
  box(out, 'roof', [-13.08, 14.52, -15.0], [13.08, 15.1, 20.94], grey);
  box(out, 'stone', [-10.43, 0.55, 19.96], [10.43, 15.6, 24.83], white);
  box(out, 'trim', [-10.79, 15.33, 19.7], [10.79, 16.03, 25.12], taupe);
  const apseN = tier === 2 ? 26 : tier === 1 ? 16 : 10;
  for (let i = 0; i < apseN; i++) {
    const f = Math.PI + (i * Math.PI) / apseN,
      g = Math.PI + ((i + 1) * Math.PI) / apseN;
    const a = [11.3 * Math.cos(f), 0.55, -15.0 + 10.2 * Math.sin(f)];
    const b = [11.3 * Math.cos(g), 0.55, -15.0 + 10.2 * Math.sin(g)];
    quad4(out, 'stone', b, a, [a[0], 11.65, a[2]], [b[0], 11.65, b[2]], pale);
    tri(out, 'roof', [0, 11.65, -14.8], [b[0], 11.65, b[2]], [a[0], 11.65, a[2]], grey);
  }
  const domeN = tier === 2 ? 40 : tier === 1 ? 20 : 12;
  profile(
    out,
    [
      [15.08, 10.17, 10.17],
      [18.41, 10.17, 10.17, 'stone', pale],
      [18.74, 10.28, 10.28, 'trim', taupe],
      [18.91, 10.0, 10.0, 'dome', gold],
      [20.33, 9.45, 9.45, 'dome', gold],
      [22.31, 8.02, 8.02, 'dome', gold],
      [23.87, 5.93, 5.93, 'dome', gold],
      [24.95, 3.16, 3.16, 'dome', gold],
      [25.34, 0.18, 0.18, 'trim', taupe],
    ],
    domeN,
    [0, 0],
  );
  for (const x of [-10.8, 10.8]) tower(out, x, tier);
  if (!tier) return;
  for (const x of [-4.86, 0, 4.86])
    arch(out, x, 0.85, 24.853, x === 0 ? 1.94 : 1.51, 7.41, 1, tier === 2 ? 12 : 7);
  box(out, 'trim', [-8.71, 9.26, 24.85], [8.71, 10.01, 25.24], taupe);
  for (const x of [-6.0, -2.0, 2.0, 6.0]) {
    box(out, 'trim', [x - 0.39, 10.56, 24.86], [x + 0.39, 12.39, 25.15], taupe);
    if (tier === 2) box(out, 'trim', [x - 0.27, 12.37, 24.94], [x + 0.27, 12.99, 25.22], taupe);
  }
  const stairs = tier === 2 ? 8 : 5;
  for (let i = 0; i < stairs; i++)
    box(
      out,
      'trim',
      [-9.6, 0, 24.75],
      [9.6, ((i + 1) * 0.55) / stairs, 28.12 - (i * 3.32) / stairs],
      grey,
    );
  for (let i = 0; i < 20; i++) {
    const a = (i * 2 * Math.PI) / 20;
    const x = 10.19 * Math.cos(a),
      z = 10.19 * Math.sin(a);
    const dx = 0.33 * Math.sin(a),
      dz = -0.33 * Math.cos(a);
    quad4(
      out,
      'recess',
      [x - dx, 15.61, z - dz],
      [x + dx, 15.61, z + dz],
      [x + dx, 17.65, z + dz],
      [x - dx, 17.65, z - dz],
      dark,
    );
  }
  if (tier === 2) {
    const cross = 25.36;
    box(out, 'trim', [-0.12, cross, -0.12], [0.12, cross + 1.66, 0.12], taupe);
    box(out, 'trim', [-0.63, cross + 0.71, -0.12], [0.63, cross + 0.96, 0.12], taupe);
    for (const d of [-1, 1])
      for (const z of [-11.1, -5.6, 5.6, 11.1, 16.6]) {
        const x = d * 12.73;
        const v = [
          [x, 4, z - 0.38],
          [x, 4, z + 0.38],
          [x, 7.22, z + 0.38],
          [x, 7.22, z - 0.38],
        ];
        quad4(out, 'recess', ...(d > 0 ? v.reverse() : v), dark);
      }
  }
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
