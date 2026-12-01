/** The folded Nangang concert hall and the connected Cultural Cube and Creative Hub. */

import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  darkMetal: { slot: 'roof', graph: 'metal_painted', roughness: 0.79, metallic: 0.17 },
  lightMetal: {
    slot: 'trim',
    graph: 'metal_stainless_beadblasted',
    roughness: 0.72,
    metallic: 0.21,
  },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.26, metallic: 0.22 },
  studioGlass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.16 },
};

const slate = ['777c7c', '74787a', '878a87', '858b8d', '8b8d84', '989a90'].map(rgb);
const light = ['bdc0b7', 'bbc2bf', 'a9b8b7', 'c5c8be', '98acad'].map(rgb);
const glass = ['59717a', '6b8689', '536a71', '7b8e8b', '687e84', '5b7780'].map(rgb);
const cubeGlass = ['485258', '4e5c5e', '566164', '424e54', '4b575b', '535e60'].map(rgb);
const concrete = rgb('b2aa9a');
const paving = rgb('b9b3a3');
const unlit = rgb('7d827d');
const trim = rgb('9b9f94');

const detail = {
  skyline: { bay: 3, floors: 2, steps: 3, seams: 0, rails: false },
  district: { bay: 6, floors: 4, steps: 6, seams: 0, rails: false },
  street: { bay: 13, floors: 7, steps: 11, seams: 4, rails: true },
  closeup: { bay: 20, floors: 11, steps: 17, seams: 7, rails: true },
};
const tween = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

function foldedRoof(out, slot, ring, visor, ridge, tint, seams) {
  for (let i = 0; i < ring.length; i++) {
    const next = (i + 1) % ring.length;
    const color = tint[i % tint.length];
    tri(out, slot, ring[i], ring[next], ridge, color);
    tri(out, slot, visor[i], visor[next], ring[next], tint[(i + 2) % tint.length]);
    tri(out, slot, visor[i], ring[next], ring[i], color);
    if (seams) {
      for (let j = 1; j < seams; j++) {
        const a = tween(ring[i], ridge, j / seams);
        const b = tween(ring[next], ridge, j / seams);
        beam(
          out,
          'lightMetal',
          [a[0], a[1] + 0.037, a[2]],
          [b[0], b[1] + 0.037, b[2]],
          0.036,
          0.055,
          color,
        );
      }
    }
  }
  fan(out, 'darkMetal', visor.toReversed(), unlit);
}

function glazing(out, slot, bounds, tint, options) {
  const [lo, hi] = bounds;
  const walls = [
    [facade([lo[0], hi[2]], [1, 0]), hi[0] - lo[0]],
    [facade([hi[0], hi[2]], [0, -1]), hi[2] - lo[2]],
    [facade([hi[0], lo[2]], [-1, 0]), hi[0] - lo[0]],
    [facade([lo[0], lo[2]], [0, 1]), hi[2] - lo[2]],
  ];
  for (const [side, [F, length]] of walls.entries()) {
    for (let col = 0; col < options.bay; col++) {
      const a = (length * col) / options.bay;
      const b = (length * (col + 1)) / options.bay;
      for (let floor = 0; floor < options.floors; floor++) {
        const y0 = lo[1] + ((hi[1] - lo[1]) * floor) / options.floors;
        const y1 = lo[1] + ((hi[1] - lo[1]) * (floor + 1)) / options.floors;
        quad4(
          out,
          slot,
          F.P(a, y0),
          F.P(b, y0),
          F.P(b, y1),
          F.P(a, y1),
          tint[(floor * 2 + col + side) % tint.length],
        );
      }
      if (options.seams && col)
        fbox(out, 'lightMetal', F, a - 0.043, a + 0.043, lo[1], hi[1], 0.013, 0.074, trim);
    }
  }
}

function concertHall(out, options) {
  const ring = [
    [-39, 22.2, 48],
    [8, 17.7, 58],
    [47, 23.6, 36],
    [56, 29.9, 6],
    [40, 33.8, -47],
    [6, 35.5, -58],
    [-38, 31.4, -55],
    [-56, 27.2, -17],
  ].map(([x, y, z]) => [x, y, z]);
  const visor = ring.map(([x, y, z], i) => [x * 1.05, i < 3 ? y * 0.43 : y * 0.55, z * 1.02]);
  foldedRoof(out, 'darkMetal', ring, visor, [-12, 34.8, -10], slate, options.seams);
  abox(out, 'paving', [-56, 0, -55], [59, 1.15, 59], concrete);
  abox(out, 'paving', [-43, 1.15, -39], [42, 4.95, 40], concrete);
  glazing(
    out,
    'glass',
    [
      [-42.9, 4.95, -37.5],
      [41.25, 19.8, 40.7],
    ],
    glass,
    options,
  );
  abox(out, 'darkMetal', [-43, 19.8, -38], [42, 20.38, 41], slate[1]);
  for (const x of [-34, -10, 19, 39])
    abox(out, 'paving', [x - 0.57, 1.15, 40.4], [x + 0.57, 13.4, 41.7], concrete);
  for (let i = 0; i < options.steps; i++) {
    const y = 4.9 - (3.65 * i) / options.steps;
    const z = 40.5 + (18 * i) / options.steps;
    abox(out, 'paving', [-36.6, 1.15, z], [36.2, y, z + 18.2 / options.steps], paving);
  }
}

function culturalCube(out, options) {
  const x = 8.12;
  const z = 130.38;
  abox(out, 'paving', [x - 25, 0, z - 26], [x + 27, 1.12, z + 26], concrete);
  glazing(
    out,
    'studioGlass',
    [
      [x - 21.8, 1.13, z - 21.8],
      [x + 22.8, 46.15, z + 22.1],
    ],
    cubeGlass,
    options,
  );
  abox(out, 'darkMetal', [x - 22.2, 46.14, z - 22], [x + 23.1, 46.7, z + 22.3], slate[2]);
  for (const y of [12, 24.6, 36.4])
    abox(out, 'darkMetal', [x - 22, y, z - 21.94], [x + 23, y + 0.14, z + 22.26], slate[0]);
  if (options.seams)
    for (let i = 0; i < options.bay; i++) {
      const u = x - 21 + i * (43.6 / options.bay);
      abox(out, 'darkMetal', [u, 1.2, z + 22.16], [u + 0.085, 46.15, z + 22.28], slate[2]);
    }
}

function creativeHub(out, options) {
  const x = 181.94;
  const z = 84.62;
  const ring = [
    [-49, 20, 11],
    [-24, 27, 29],
    [23, 24.7, 24],
    [56, 17, 5],
    [40, 26, -21],
    [-7, 26.7, -22],
  ].map(([a, y, b]) => [a + x, y, b + z]);
  const visor = ring.map(([a, y, b]) => [x + (a - x) * 0.98, y * 0.51, z + (b - z) * 0.96]);
  foldedRoof(out, 'lightMetal', ring, visor, [x - 2.2, 30.0, z + 1.5], light, options.seams);
  abox(out, 'paving', [x - 51, 0, z - 24], [x + 51, 1.12, z + 29], concrete);
  glazing(
    out,
    'glass',
    [
      [x - 47, 1.12, z - 18],
      [x + 47, 15.32, z + 23],
    ],
    glass,
    options,
  );
  abox(out, 'lightMetal', [x - 47, 15.32, z - 18], [x + 47, 15.73, z + 23], light[0]);
}

function publicLoop(out, options) {
  abox(out, 'paving', [39, 0, 111], [139, 0.3, 146], paving);
  const connector = [
    [32, 6.9, 37.2],
    [36, 6.9, 70],
    [44, 6.9, 101.5],
    [59, 6.9, 116],
    [94, 6.9, 116],
  ];
  beamPath(out, 'paving', connector, 5.3, 0.58, concrete);
  if (options.rails) {
    connector.slice(1).forEach((b, i) => {
      const a = connector[i];
      const dx = b[0] - a[0],
        dz = b[2] - a[2];
      const length = Math.hypot(dx, dz);
      for (const side of [-2.55, 2.55]) {
        const shiftX = (side * dz) / length,
          shiftZ = (-side * dx) / length;
        beam(
          out,
          'lightMetal',
          [a[0] + shiftX, a[1] + 1.22, a[2] + shiftZ],
          [b[0] + shiftX, b[1] + 1.22, b[2] + shiftZ],
          0.083,
          0.11,
          trim,
        );
      }
    });
  }
  for (const [x, z] of [
    [34, 55.5],
    [48.9, 106.6],
    [92.6, 116],
  ])
    abox(out, 'paving', [x - 0.45, 0, z - 0.48], [x + 0.45, 6.78, z + 0.48], concrete);
  for (let i = 0; i < options.steps; i++) {
    const x = 94.0 + (13 * i) / options.steps;
    const y = 6.4 - (6.0 * i) / options.steps;
    abox(out, 'paving', [x, 0.3, 113.2], [x + 13.1 / options.steps, y, 119], paving);
  }
}

function build(out, options) {
  concertHall(out, options);
  culturalCube(out, options);
  creativeHub(out, options);
  publicLoop(out, options);
}

export const buildSkyline = (out) => build(out, detail.skyline);
export const buildDistrict = (out) => build(out, detail.district);
export const buildStreet = (out) => build(out, detail.street);
export const buildCloseup = (out) => build(out, detail.closeup);
