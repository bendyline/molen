import {
  beam,
  chamferedRectangle,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  earth: { slot: 'wall', graph: 'plaster_tadelakt', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'plaster_tadelakt', roughness: 0.98 },
  timbers: { slot: 'trim', graph: 'wood_log', roughness: 0.96 },
  pigment: { slot: 'trim', graph: 'plaster_tadelakt', roughness: 0.94 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
};

const clay = rgb('ae7459'),
  undercut = rgb('7f4f3b'),
  roofClay = rgb('a67157');
const lip = rgb('93634c'),
  bark = rgb('644838'),
  grain = rgb('99765d');
const charcoal = rgb('383032'),
  ochre = rgb('cb946b'),
  chalk = rgb('e2d5be');
const fieldStone = rgb('82756a');
const mix = (color, key, amount = 0.08) =>
  color.map((value, i) => value * (1 + amount * Math.sin(key * 2.37 + i)));
const floorHeight = (x, z) => 0.145 + 0.068 * x + 0.082 * z;

function earthMass(out, slot, center, sizes, color) {
  const [x, z] = center;
  loft(
    out,
    slot,
    sizes.map(([height, width, depth, round, shift = 0]) =>
      chamferedRectangle(x + shift, height, z, width, depth, round),
    ),
    color,
  );
}

function shell(out, tier) {
  // Battered hand-built rear and side walls keep the center of the open front clear.
  earthMass(
    out,
    'earth',
    [0, -1.58],
    [
      [-0.55, 5.94, 0.62, 0.17],
      [0.35, 5.83, 0.57, 0.14],
      [1.76, 5.66, 0.39, 0.12],
    ],
    clay,
  );
  for (const side of [-1, 1]) {
    earthMass(
      out,
      'earth',
      [side * 2.62, -0.42],
      [
        [-0.55, 0.73, 3.17, 0.19],
        [0.23, 0.71, 3.13, 0.18],
        [1.73, 0.53, 2.99, 0.1, -side * 0.04],
      ],
      mix(clay, side),
    );
    earthMass(
      out,
      'earth',
      [side * 2.58, 1.43],
      [
        [-0.55, 0.83, 0.61, 0.2],
        [0.18, 0.79, 0.61, 0.18],
        [1.53, 0.66, 0.48, 0.13],
        [1.74, 0.68, 0.48, 0.14],
      ],
      mix(clay, side + 3),
    );
  }
  earthMass(
    out,
    'roof',
    [0.014, -0.1],
    [
      [1.61, 5.96, 3.99, 0.28],
      [1.72, 6.2, 4.15, 0.32],
      [1.86, 6.15, 4.09, 0.31],
    ],
    lip,
  );
  earthMass(
    out,
    'roof',
    [-0.01, -0.095],
    [
      [1.85, 6.15, 4.08, 0.31],
      [1.99, 6.03, 3.99, 0.27],
      [2.035, 5.85, 3.86, 0.25],
    ],
    roofClay,
  );
  // The fitted clay floor follows the rendered native grade within the shelter.
  const floorTop = chamferedRectangle(0, 0, -0.49, 5.55, 3.04, 0.22).map(([x, , z]) => [
    x,
    floorHeight(x, z),
    z,
  ]);
  loft(out, 'earth', [chamferedRectangle(0, -0.54, -0.49, 5.67, 3.08, 0.2), floorTop], undercut);
  if (!tier) return;
  // Low mud bench is part of the sheltered court, set back from the open front.
  const bench = [
    [-0.16, 4.54, 0.54],
    [0.2, 4.45, 0.52],
    [0.26, 4.4, 0.49],
  ].map(([y, w, d]) =>
    chamferedRectangle(0, y, -1.14, w, d, 0.11).map(([x, h, z]) => [x, h + floorHeight(x, z), z]),
  );
  loft(out, 'earth', bench, undercut);
}

function timber(out, tier) {
  const posts = [
    [-2.17, 0.11],
    [-0.77, -0.105],
    [0.75, 0.095],
    [2.17, -0.058],
  ];
  for (const [i, [x, lean]] of posts.entries()) {
    const n = [5, 8, 11, 16][tier],
      z = 1.61 + 0.04 * Math.sin(i * 3.1);
    loft(
      out,
      'timbers',
      [
        [-0.26, 0.115, 0],
        [0.27, 0.109, -lean * 0.14],
        [0.77, 0.083, lean * 0.58],
        [1.67, 0.115, lean],
      ].map(([y, r, dx]) =>
        radialRing(y, r, r * 0.86, n, [x + dx, z + 0.045 * Math.sin(y * 2 + i)]),
      ),
      mix(bark, i),
    );
    if (tier >= 2)
      beam(
        out,
        'timbers',
        [x - 0.093, 0.22, z + 0.034],
        [x + lean - 0.103, 1.59, z + 0.065],
        0.013,
        0.009,
        mix(grain, i),
      );
  }
  beam(out, 'timbers', [-2.78, 1.568, 1.68], [2.77, 1.588, 1.64], 0.17, 0.19, bark);
  if (!tier) return;
  const count = [0, 13, 21, 31][tier];
  for (let i = 0; i < count; i++) {
    const x = -2.59 + (5.19 * i) / (count - 1),
      bend = 0.026 * Math.sin(i * 1.9);
    beam(
      out,
      'timbers',
      [x, 1.6 + bend, -1.71],
      [x + 0.045 * Math.sin(i), 1.61 - bend, 1.9],
      0.032 + 0.022 * (1 + Math.cos(i * 1.71)),
      0.035,
      mix(i % 4 === 0 ? grain : bark, i, 0.17),
    );
  }
}

function paintedReturns(out, tier) {
  // Restrained Kasena mineral-pigment bands on the earthen entrance shoulders.
  for (const side of [-1, 1]) {
    const x = side * 2.58;
    const face = (y) => 1.735 - (0.065 * Math.max(0, y - 0.18)) / 1.35;
    const patch = (corners, color, offset) =>
      fan(
        out,
        'pigment',
        corners.map(([u, y]) => [x + u, y, face(y) + 0.007 + offset]),
        color,
      );
    patch(
      [
        [-0.224, 0.135],
        [0.224, 0.135],
        [0.224, 1.334],
        [-0.224, 1.334],
      ],
      charcoal,
      0,
    );
    for (let j = 0; j < 3; j++) {
      const y = 0.345 + j * 0.366;
      patch(
        [
          [-0.175, y],
          [0, y - 0.146],
          [0.175, y],
          [0, y + 0.146],
        ],
        mix(j === 2 ? chalk : ochre, j + 3 * side, 0.065),
        0.007,
      );
    }
    if (tier >= 2) {
      patch(
        [
          [-0.229, 0.196],
          [-0.199, 0.196],
          [-0.199, 1.299],
          [-0.229, 1.299],
        ],
        ochre,
        0.008,
      );
      patch(
        [
          [0.199, 0.196],
          [0.229, 0.196],
          [0.229, 1.299],
          [0.199, 1.299],
        ],
        ochre,
        0.008,
      );
    }
  }
}

function stones(out, tier) {
  if (tier === 0) return;
  for (const [i, [x, z, r]] of [
    [-2.43, 1.68, 0.28],
    [-2.56, 1.98, 0.21],
    [-2.26, 1.86, 0.15],
    [2.35, 1.65, 0.24],
    [2.7, 1.74, 0.17],
    [-1.81, -0.91, 0.24],
    [-1.12, -1.04, 0.24],
    [-0.37, -1.07, 0.16],
    [0.26, -1.06, 0.22],
    [0.78, -1.02, 0.16],
    [1.48, -0.97, 0.2],
  ].entries()) {
    const n = tier === 1 ? 5 : 8;
    const ground = z > 1 ? 0.216 + 0.067 * x + 0.084 * (z - 1.6) : floorHeight(x, z);
    loft(
      out,
      'granite',
      [
        [-0.16, r * 0.84],
        [0.045 + r * 0.18, r],
        [0.09 + r * 0.21, r * 0.72],
      ].map(([y, width]) =>
        radialRing(ground + y, width, width * (0.8 + 0.09 * Math.sin(i)), n, [
          x + 0.03 * Math.sin(y * 19 + i),
          z,
        ]),
      ),
      mix(fieldStone, i, 0.17),
    );
  }
}

function build(out, tier) {
  shell(out, tier);
  timber(out, tier);
  paintedReturns(out, tier);
  stones(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
