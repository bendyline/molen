/** Carved travertine drums and the twelve round seats of Brâncuși's Table of Silence. */
import { readFileSync } from 'node:fs';
import {
  fan,
  lathe,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
const { geometry, ground, visibleSurfaceLift } = site;
const tableSide = rgb('c8bfae');
const tableLower = rgb('bbb29f');
const buriedFoot = -0.235;
const upper = rgb('e1d9c9');
const seatSide = ['c9bfae', 'c4bba9', 'ccc2b0', 'c7beae'].map(rgb);

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.94 },
};

function disk(out, x, z, y, radius, sides, color) {
  const points = Array.from({ length: sides }, (_, i) => {
    const angle = -(i / sides) * Math.PI * 2;
    return [x + radius * Math.cos(angle), y, z + radius * Math.sin(angle)];
  });
  fan(out, 'stone', points, color);
}

function turn(out, center, floor, points, radius, sides, color, top, bottom = false) {
  lathe(
    out,
    'stone',
    center,
    points.map(([height, width]) => [floor + height, radius * width, radius * width]),
    sides,
    color,
    { capTop: top, capBottom: bottom },
  );
}

function tabletop(out, tier) {
  const sides = [12, 20, 34, 52][tier];
  const floor = ground[0][2] + visibleSurfaceLift;
  const low = geometry.lowerDiameter / 2;
  const high = geometry.topDiameter / 2;
  const slab = geometry.diskHeight;
  const base =
    tier === 0
      ? [
          [buriedFoot, 0.994],
          [slab, 0.99],
        ]
      : [
          [buriedFoot, 0.994],
          [0.02, 0.998],
          [0.06, 1],
          [slab - 0.02, 1],
          [slab, 0.99],
        ];
  turn(out, [0, 0], floor, base, low, sides, tableLower, true);
  const profile =
    tier === 0
      ? [
          [slab, 1],
          [2 * slab, 0.991],
        ]
      : [
          [slab, 0.987],
          [slab + 0.017, 0.996],
          [slab + 0.071, 1],
          [2 * slab - 0.026, 1],
          [2 * slab, 0.993],
        ];
  turn(out, [0, 0], floor, profile, high, sides, tableSide, false, true);
  disk(out, 0, 0, floor + 2 * slab, high * profile.at(-1)[1], sides, upper);
}

const stoolProfiles = [
  [
    [buriedFoot, 0.93],
    [0.04, 1],
    [0.225, 0.31],
    [0.45, 0.99],
  ],
  [
    [buriedFoot, 0.93],
    [0.042, 1],
    [0.135, 0.84],
    [0.225, 0.3],
    [0.315, 0.84],
    [0.45, 0.99],
  ],
  [
    [buriedFoot, 0.93],
    [0.025, 0.99],
    [0.06, 1],
    [0.133, 0.86],
    [0.185, 0.64],
    [0.225, 0.3],
    [0.262, 0.61],
    [0.321, 0.86],
    [0.39, 0.975],
    [0.45, 0.991],
  ],
  [
    [buriedFoot, 0.93],
    [0.019, 0.975],
    [0.037, 0.998],
    [0.07, 1],
    [0.106, 0.94],
    [0.144, 0.827],
    [0.183, 0.65],
    [0.208, 0.45],
    [0.225, 0.3],
    [0.242, 0.453],
    [0.27, 0.646],
    [0.308, 0.82],
    [0.349, 0.929],
    [0.394, 0.988],
    [0.432, 1],
    [0.45, 0.984],
  ],
];

function seating(out, tier) {
  const sides = [9, 14, 21, 32][tier];
  const profile = stoolProfiles[tier];
  const radius = geometry.seatDiameter / 2;
  for (const [i, [x, z, grade]] of ground.slice(1).entries()) {
    const floor = grade + visibleSurfaceLift;
    turn(out, [x, z], floor, profile, radius, sides, seatSide[i % seatSide.length], false);
    disk(out, x, z, floor + geometry.seatHeight, radius * profile.at(-1)[1], sides, upper);
  }
}

function build(out, tier) {
  tabletop(out, tier);
  seating(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
export const buildCloseup = buildMaster;
