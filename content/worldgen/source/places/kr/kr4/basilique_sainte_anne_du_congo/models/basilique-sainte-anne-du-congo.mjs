import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_glazed', roughness: 0.49 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.71 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.47 },
};
const sand = rgb('a98c70');
const sandstone = rgb('ba9c7e');
const light = rgb('c5aa89');
const deeper = rgb('827360');
const base = rgb('9b9180');
const frame = rgb('adae99');
const openingDark = rgb('594e3f');
const towerCore = rgb('699291');
const roofTile = ['4d7f72', '508979', '589082', '4f8378', '5f9382'].map(rgb);
const profile = [
  [-12, 8.6],
  [-10.9, 14.3],
  [-8.35, 20.31],
  [-4.52, 25.9],
  [0, 29.42],
  [4.52, 25.9],
  [8.35, 20.31],
  [10.9, 14.3],
  [12, 8.6],
];

function chapel(out, x, z, w, d, height, detail) {
  const count = detail === 0 ? 8 : detail === 1 ? 13 : 20;
  for (let j = 0; j < count; j++) {
    const a = (j / count) * 2 * Math.PI,
      b = ((j + 1) / count) * 2 * Math.PI;
    const p = (t, y, s = 1) => [x + w * Math.cos(t) * s, y, z + d * Math.sin(t) * s];
    quad4(
      out,
      'stone',
      p(a, 0.52),
      p(a, 8.24),
      p(b, 8.24),
      p(b, 0.52),
      j % 3 === 0 ? sandstone : sand,
    );
    quad4(
      out,
      'roof',
      p(a, 8.18),
      p(a, height - 3.07, 0.46),
      p(b, height - 3.07, 0.46),
      p(b, 8.18),
      roofTile[j % 5],
    );
    tri(
      out,
      'roof',
      p(a, height - 3.07, 0.46),
      p(a, height, 0),
      p(b, height - 3.07, 0.46),
      roofTile[(j + 1) % 5],
    );
  }
}
function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, paint) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], paint);
  box('base', -13, 0, -30, 13, 0.54, 43, base);
  box('base', -10.7, 0, 35, 10.7, 0.31, 45.1, base);
  box('base', -10.3, 0.24, 35, 10.3, 0.51, 43.83, light);
  box('stone', -11.75, 0.49, -30, 11.75, 8.83, 40.03, sandstone);
  for (const [x, z, w, d, h] of [
    [0, -32.2, 10.3, 10.2, 21.98],
    [-13.7, -20.7, 8.8, 10.8, 20.16],
    [13.7, -20.7, 8.8, 10.8, 20.16],
  ]) {
    box('base', x - w, 0, z - d, x + w, 0.56, z + d, base);
    chapel(out, x, z, w, d, h, detail);
  }
  const zCuts = detail === 0 ? 3 : detail === 1 ? 6 : 14;
  for (let k = 0; k < zCuts; k++) {
    const z0 = -30.6 + (70.8 * k) / zCuts,
      z1 = -30.6 + (70.8 * (k + 1)) / zCuts;
    for (let j = 0; j < profile.length - 1; j++) {
      const [x, y] = profile[j],
        [x1, y1] = profile[j + 1];
      quad4(
        out,
        'roof',
        [x, y, z0],
        [x, y, z1],
        [x1, y1, z1],
        [x1, y1, z0],
        roofTile[(j + k * 2) % 5],
      );
    }
  }
  for (const z of [-30.49, 40.03]) {
    const center = [0, 8.62, z];
    for (let j = 0; j < profile.length - 1; j++) {
      const [x, y] = profile[j],
        [x1, y1] = profile[j + 1];
      const a = [x, y, z],
        b = [x1, y1, z];
      tri(out, 'stone', center, z > 0 ? b : a, z > 0 ? a : b, sandstone);
    }
  }
  const door = facade([0, 40.07], [1, 0]);
  opening(out, door, 0, 1.05, 10.82, 18.5, {
    head: 'pointed',
    rise: 8.9,
    frameSlot: 'trim',
    frame: light,
    frameWidth: 0.66,
    frameDepth: 0.51,
    glassSlot: 'glazing',
    glass: openingDark,
    d: 0.045,
    sill: false,
  });
  box('stone', -4.7, 0.52, 40.02, 4.7, 6.12, 40.36, deeper);
  box('trim', -0.08, 0.73, 40.38, 0.08, 5.79, 40.42, light);
  for (const x of [-11.78, 11.78]) {
    const side = Math.sign(x),
      F = facade([x, 0], [0, -side]);
    for (const [i, z] of [-10, 1, 12, 23, 34].entries()) {
      const rx = x + side * 1.55;
      const a = [x, 0.52, z + 0.8],
        b = [rx, 0.52, z + 2.5],
        c = [x, 10.7, z + 0.5];
      const d = [x, 0.52, z - 0.8],
        e = [rx, 0.52, z + 0.95],
        f = [x, 10.7, z - 0.7];
      quad4(out, 'stone', a, b, e, d, sand);
      quad4(out, 'stone', b, c, f, e, sandstone);
      tri(out, 'stone', a, c, b, light);
      tri(out, 'stone', d, e, f, sandstone);
      if (detail > 0)
        opening(out, F, -side * (z - 5.7), 3.21, 1.64, 4.47, {
          head: 'pointed',
          d: 0.025,
          frameSlot: 'trim',
          frame: light,
          glassSlot: 'glazing',
          glass: openingDark,
          frameWidth: detail === 1 ? 0 : 0.16,
          sill: false,
        });
    }
  }
  box('stone', -4.86, 0.55, -11, 4.86, 29.4, -1.7, sandstone);
  box('trim', -5.04, 28.9, -11.18, 5.04, 30.07, -1.54, light);
  const centerZ = -6.35;
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const start = [x * 4.45, 29.7, centerZ + z * 4.45],
        elbow = [x * 2.61, 46.6, centerZ + z * 2.61],
        top = [x * 0.29, 76.1, centerZ + z * 0.29];
      beam(out, 'trim', start, elbow, 0.46, 0.46, frame);
      beam(out, 'trim', elbow, top, 0.31, 0.31, frame);
    }
  for (const [axis, face] of [
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 1],
  ]) {
    const panel = (y, radius, edge) =>
      axis === 0 ? [face * radius, y, centerZ + edge] : [edge, y, centerZ + face * radius];
    const lowerA = panel(30.06, 4.42, -1.5),
      lowerB = panel(30.06, 4.42, 1.5);
    const upperA = panel(50.12, 2.3, -0.47),
      upperB = panel(50.12, 2.3, 0.47);
    const reverse = (axis === 0 && face < 0) || (axis === 1 && face > 0);
    quad4(
      out,
      'glazing',
      ...(reverse ? [lowerB, upperB, upperA, lowerA] : [lowerA, upperA, upperB, lowerB]),
      towerCore,
    );
  }
  for (const [y, r] of [
    [39.3, 3.46],
    [50.1, 2.29],
    [61.1, 1.42],
    [70.5, 0.77],
  ]) {
    const loop = [
      [-r, y, centerZ - r],
      [r, y, centerZ - r],
      [r, y, centerZ + r],
      [-r, y, centerZ + r],
    ];
    for (let i = 0; i < loop.length; i++) {
      const j = (i + 1) % loop.length;
      beam(out, 'trim', loop[i], loop[j], 0.22, 0.22, frame);
      if (detail > 0) {
        const p = loop[j];
        beam(
          out,
          'trim',
          loop[i],
          [p[0] * 0.79, y + 6.6, centerZ + (p[2] - centerZ) * 0.79],
          0.105,
          0.105,
          towerCore,
        );
      }
    }
  }
  box('trim', -0.15, 76, -6.5, 0.15, 80, -6.2, frame);
  box('trim', -1.24, 78.1, -6.45, 1.24, 78.36, -6.25, frame);
}
export const buildSkyline = outward((out) => make(out, 0));
export const buildDistrict = outward((out) => make(out, 1));
export const buildMaster = outward((out) => make(out, 2));
