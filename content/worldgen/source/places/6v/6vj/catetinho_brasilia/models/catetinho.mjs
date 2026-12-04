import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wood: { slot: 'wall', graph: 'wood_weatherboard', roughness: 0.92 },
  painted: { slot: 'trim', graph: 'wood_weatherboard', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.88 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  glass: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.41 },
};
const white = rgb('e3ded0'),
  grey = rgb('b6b3a7'),
  dark = rgb('676f65');
const blue = rgb('5d7276'),
  roof = rgb('aaa69b'),
  base = rgb('a39e8f');

function panel(out, x, y, z, half, h, tier) {
  box(out, 'glass', [x - half, y, z - 0.031], [x + half, y + h, z + 0.031], dark);
  if (tier) {
    const verticals = tier === 2 ? 5 : 3;
    for (let i = 0; i < verticals; i++) {
      const q = x - half + ((i + 0.5) * 2 * half) / verticals;
      box(out, 'painted', [q - 0.044, y, z - 0.07], [q + 0.044, y + h, z + 0.07], white);
    }
    box(
      out,
      'painted',
      [x - half - 0.05, y - 0.1, z - 0.075],
      [x + half + 0.05, y, z + 0.075],
      white,
    );
  }
}

function cover(out) {
  const left = -11.52,
    right = 11.52,
    rear = -4.85,
    front = 5.46;
  const a = [left, 6.055, rear],
    b = [right, 6.055, rear],
    c = [right, 6.79, front],
    d = [left, 6.79, front];
  quad4(out, 'roof', d, c, b, a, roof);
  quad4(out, 'painted', [left, 6.58, front], [right, 6.58, front], c, d, white);
  quad4(out, 'painted', a, b, [right, 5.93, rear], [left, 5.93, rear], grey);
  quad4(out, 'painted', a, [left, 5.93, rear], [left, 6.58, front], d, white);
  quad4(out, 'painted', c, [right, 6.58, front], [right, 5.93, rear], b, white);
}

function build(out, tier) {
  const y = 2.85;
  box(out, 'paving', [-11.55, 0, -4.88], [11.55, 0.16, 5.63], base);
  const supports = tier ? 7 : 5;
  for (let j = 0; j < supports; j++) {
    const x = -10.64 + (j * 21.28) / (supports - 1);
    for (const z of [-4.17, 2.61]) {
      box(out, 'painted', [x - 0.13, 0.16, z - 0.143], [x + 0.13, y, z + 0.143], blue);
    }
  }
  box(out, 'wood', [-11.13, y, -4.55], [11.13, 6.11, 2.65], white);
  box(out, 'painted', [-11.25, y - 0.21, -4.69], [11.25, y + 0.11, 5.11], grey);
  box(out, 'wood', [-10.6, 0.16, -4.56], [-5.84, 2.63, -1.91], white);
  cover(out);
  const railY = 3.89;
  for (const [x0, x1] of [
    [-11.18, -1.21],
    [1.18, 11.18],
  ]) {
    box(out, 'painted', [x0, railY - 0.071, 5.075], [x1, railY + 0.053, 5.164], blue);
    box(out, 'painted', [x0, y + 0.38, 5.075], [x1, y + 0.47, 5.164], blue);
    const posts = tier === 2 ? 11 : tier === 1 ? 6 : 3;
    for (let j = 0; j < posts; j++) {
      const x = x0 + ((x1 - x0) * (j + 0.5)) / posts;
      box(out, 'painted', [x - 0.05, y + 0.07, 5.064], [x + 0.05, railY, 5.172], blue);
    }
  }
  for (const x of [-11.08, 11.08]) {
    box(out, 'painted', [x - 0.05, 3.81, 2.59], [x + 0.05, 3.93, 5.19], blue);
  }
  const treads = tier === 2 ? 15 : tier === 1 ? 9 : 5;
  for (let j = 0; j < treads; j++) {
    const z = 8.33 - (3.36 * j) / treads;
    const top = ((j + 1) * y) / treads;
    box(out, 'painted', [-0.99, top - 0.12, z - 0.26], [0.99, top, z + 0.095], blue);
  }
  for (const x of [-1.01, 1.01]) {
    quad4(
      out,
      'painted',
      [x - 0.04, 0.79, 8.41],
      [x + 0.04, 0.79, 8.41],
      [x + 0.04, 3.79, 5.02],
      [x - 0.04, 3.79, 5.02],
      blue,
    );
    quad4(
      out,
      'painted',
      [x - 0.046, 0.71, 8.41],
      [x - 0.046, 0.84, 8.41],
      [x - 0.046, 3.84, 5.02],
      [x - 0.046, 3.71, 5.02],
      blue,
    );
    const count = tier === 2 ? 5 : 3;
    for (let k = 0; k < count; k++) {
      const f = k / (count - 1),
        y0 = y * f,
        z = 8.33 - 3.28 * f;
      box(
        out,
        'painted',
        [x - 0.043, y0 + 0.11, z - 0.042],
        [x + 0.043, y0 + 0.88, z + 0.042],
        blue,
      );
    }
  }
  for (const x of [-8.07, -4.58, 4.64, 8.03]) panel(out, x, 4.18, 2.673, 1.26, 1.35, tier);
  panel(out, 0.49, y + 0.12, 2.672, 0.71, 2.67, tier);
  if (tier) {
    for (const x of [-7.69, -1.65, 4.12, 8.09]) panel(out, x, 4.15, -4.574, 1.41, 1.21, tier);
    for (const x of [-9.7, 9.7]) {
      box(out, 'painted', [x - 0.09, y + 0.04, 5.03], [x + 0.09, 6.64, 5.19], white);
    }
  }
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
