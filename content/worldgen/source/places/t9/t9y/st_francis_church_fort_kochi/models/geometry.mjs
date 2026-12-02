import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  beamPath,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.91 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.87 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.84 },
  recess: { slot: 'window', localRef: 'palette:#443f35', roughness: 0.92 },
};
const white = rgb('e3dfcf');
const ivory = rgb('ebe8db');
const plinth = rgb('bcb0a0');
const tile = rgb('9f6151');
const ridge = rgb('805346');
const timber = rgb('713d31');
const deep = rgb('443b34');
const brass = rgb('77705c');
const center = -0.93;
const front = 26.225;
const footprint = [
  [6.4711, 26.2055],
  [-8.3291, 26.3159],
  [-8.3285, -26.1099],
  [4.888, -26.2318],
  [5.1287, -14.325],
  [15.2853, -14.1962],
  [15.0609, -5.8971],
  [7.5239, -5.7883],
  [7.6589, 13.1078],
  [13.6123, 12.9874],
  [13.6617, 21.1793],
  [6.3985, 21.1809],
];

function triangles(out, slot, ring, at, normal, tint) {
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices.slice(i, i + 3).map((index) => ring[index]);
    out.addTriangle(slot, 'palette:#ffffff', points.map(at), normal, points, tint);
  }
}

function mass(out, slot, ring, low, high, tint) {
  const orientation = Math.sign(
    ring.reduce((a, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return a + x * v - u * z;
    }, 0),
  );
  for (const [i, [x, z]] of ring.entries()) {
    const [u, v] = ring[(i + 1) % ring.length];
    quad(
      out,
      slot,
      [
        [x, low, z],
        [u, low, v],
        [u, high, v],
        [x, high, z],
      ],
      [(v - z) * orientation, 0, (x - u) * orientation],
      tint,
    );
  }
  triangles(out, slot, ring, ([x, z]) => [x, low, z], [0, -1, 0], tint);
  triangles(out, slot, ring, ([x, z]) => [x, high, z], [0, 1, 0], tint);
}

function rect(x0, z0, x1, z1, y) {
  return [
    [x0, y, z0],
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
  ];
}

function facadePanel(out, slot, ring, z, tint) {
  triangles(out, slot, ring, ([x, y]) => [x + center, y, z], [0, 0, 1], tint);
}

function archRing(x, bottom, spring, half, arc, divisions) {
  const curve = Array.from({ length: divisions + 1 }, (_, i) => {
    const angle = (i * Math.PI) / divisions;
    return [x + Math.cos(angle) * half, spring + Math.sin(angle) * arc];
  });
  return [[x - half, bottom], [x + half, bottom], ...curve];
}

function arch(out, x, low, spring, half, crown, z, tier, closed = true) {
  const ring = archRing(x, low, spring, half, crown, tier ? 12 : 7);
  facadePanel(out, closed ? 'timber' : 'recess', ring, z, closed ? timber : deep);
  if (!tier && half < 1) return;
  const frame = ring.slice(2).map(([u, y]) => [u + center, y, z + 0.047]);
  beamPath(
    out,
    'trim',
    [[x + half + center, low, z + 0.047], ...frame, [x - half + center, low, z + 0.047]],
    0.16,
    0.11,
    ivory,
  );
  if (tier) {
    box(
      out,
      'timber',
      [x + center - 0.038, low, z + 0.018],
      [x + center + 0.038, spring + crown - 0.055, z + 0.08],
      deep,
    );
    if (closed)
      for (const f of [-0.56, 0.56])
        box(
          out,
          'timber',
          [x + center + f * half - 0.028, low + 0.13, z + 0.029],
          [x + center + f * half + 0.028, spring + 0.25, z + 0.075],
          deep,
        );
  }
}

function facade(out, tier) {
  const right = [
    [0, 13.16],
    [1.17, 13.16],
    [1.27, 12.73],
    [1.45, 12.48],
    [1.71, 12.1],
    [2.21, 11.66],
    [2.72, 11.57],
    [2.86, 10.95],
    [3.21, 10.52],
    [3.89, 10.34],
    [4.25, 9.96],
    [4.42, 9.33],
    [4.94, 9.06],
    [5.42, 9.05],
    [5.66, 8.59],
    [6.44, 8.36],
    [7.18, 8.36],
    [7.18, 0.28],
  ];
  const profile = [
    ...right,
    ...right
      .slice(1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
  facadePanel(out, 'lime', profile, front, white);
  triangles(out, 'lime', profile, ([x, y]) => [x + center, y, front - 0.69], [0, 0, -1], white);
  for (const [i, [x, y]] of profile.entries()) {
    const [u, v] = profile[(i + 1) % profile.length];
    quad(
      out,
      'trim',
      [
        [x + center, y, front],
        [u + center, v, front],
        [u + center, v, front - 0.69],
        [x + center, y, front - 0.69],
      ],
      [y - v, u - x, 0],
      ivory,
    );
  }
  for (const y of [4.83, 8.36]) {
    box(
      out,
      'trim',
      [center - 7.28, y - 0.16, front - 0.72],
      [center + 7.28, y + 0.17, front + 0.154],
      ivory,
    );
    box(
      out,
      'trim',
      [center - 7.21, y + 0.14, front - 0.39],
      [center + 7.21, y + 0.25, front + 0.105],
      white,
    );
  }
  for (const side of [-1, 1]) {
    const x = center + side * 6.65;
    box(out, 'trim', [x - 0.27, 0.33, front - 0.55], [x + 0.27, 8.43, front + 0.11], ivory);
    box(out, 'trim', [x - 0.52, 8.38, front - 0.31], [x + 0.52, 8.88, front + 0.27], ivory);
    loft(
      out,
      'trim',
      [
        radialRing(8.87, 0.44, 0.4, 6, [x, front - 0.06]),
        radialRing(9.46, 0.29, 0.28, 6, [x, front - 0.06]),
        radialRing(9.93, 0.08, 0.08, 6, [x, front - 0.06]),
      ],
      ivory,
    );
  }
  arch(out, 0, 0.275, 3.21, 1.42, 1.14, front + 0.02, tier);
  for (const x of [-2.54, 0, 2.54]) arch(out, x, 5.49, 7.0, 0.67, 0.68, front + 0.023, tier);
  const oculus = Array.from({ length: tier ? 20 : 12 }, (_, i) => {
    const a = (i * 2 * Math.PI) / (tier ? 20 : 12);
    return [Math.cos(a) * 0.64, 9.68 + Math.sin(a) * 0.64];
  });
  facadePanel(out, 'recess', oculus, front + 0.036, deep);
  if (tier)
    beamPath(
      out,
      'trim',
      oculus.map(([x, y]) => [x + center, y, front + 0.076]),
      0.105,
      0.105,
      ivory,
      true,
    );
  box(
    out,
    'lime',
    [center - 1.31, 11.98, front - 1.55],
    [center + 1.31, 13.67, front - 0.016],
    white,
  );
  arch(out, 0, 12.03, 13.07, 0.62, 0.59, front + 0.05, 0, false);
  if (tier)
    box(
      out,
      'timber',
      [center - 0.24, 12.2, front + 0.071],
      [center + 0.24, 12.64, front + 0.111],
      brass,
    );
  loft(
    out,
    'trim',
    [
      radialRing(13.64, 1.49, 0.92, 8, [center, front - 0.68]),
      radialRing(13.9, 1.35, 0.89, 8, [center, front - 0.68]),
      radialRing(14.49, 0.69, 0.62, 8, [center, front - 0.68]),
      radialRing(14.82, 0.19, 0.18, 8, [center, front - 0.68]),
    ],
    ivory,
  );
  box(
    out,
    'trim',
    [center - 0.073, 14.79, front - 0.732],
    [center + 0.073, 15.58, front - 0.608],
    ivory,
  );
  box(
    out,
    'trim',
    [center - 0.23, 15.11, front - 0.737],
    [center + 0.23, 15.23, front - 0.603],
    ivory,
  );
  for (const [i, z] of [26.69, 27.12, 27.56].entries()) {
    const lower = i === 2 ? -1.8 : -0.48;
    box(
      out,
      'foundation',
      [center - 1.7, lower, 26.18],
      [center + 1.7, 0.28 - i * 0.11, z],
      plinth,
    );
  }
}

function roof(out) {
  const westCenter = -0.93;
  const eastCenter = -1.69;
  const z0 = -26.2,
    z1 = 25.69;
  const y = 8.08,
    high = 12.1;
  const west = [
    [-8.48, y, z1],
    [6.63, y, z1],
    [westCenter, high, z1],
  ];
  const east = [
    [-8.49, y, z0],
    [5.12, y, z0],
    [eastCenter, high, z0],
  ];
  quad(out, 'tile', [east[0], west[0], west[2], east[2]], [-0.5, 0.85, 0], tile);
  quad(out, 'tile', [west[1], east[1], east[2], west[2]], [0.5, 0.85, 0], tile);
  out.addTriangle(
    'lime',
    'palette:#ffffff',
    east,
    [0, 0, -1],
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    white,
  );
  quad(
    out,
    'tile',
    [
      [eastCenter - 0.12, high, z0],
      [westCenter - 0.12, high, z1],
      [westCenter + 0.12, high, z1],
      [eastCenter + 0.12, high, z0],
    ],
    [0, 1, 0],
    ridge,
  );
}

function annex(out, x0, z0, x1, z1, height, tier) {
  box(out, 'lime', [x0, 0.31, z0], [x1, height, z1], white);
  const x = (x0 + x1) / 2,
    z = (z0 + z1) / 2;
  loft(
    out,
    'tile',
    [
      rect(x0 - 0.21, z0 - 0.19, x1 + 0.22, z1 + 0.2, height - 0.07),
      rect(x - 0.22, z0 + 0.69, x + 0.22, z1 - 0.69, height + 1.56),
    ],
    tile,
  );
  if (tier) {
    box(out, 'timber', [x1 + 0.026, 1.88, z - 0.69], [x1 + 0.074, 3.38, z + 0.69], timber);
    box(out, 'trim', [x1 + 0.061, 1.78, z - 0.85], [x1 + 0.16, 1.98, z + 0.85], ivory);
  }
}

function sideDetails(out, tier) {
  const west = -8.31;
  for (const [i, z] of [-19.9, -11.4, -2.9, 5.6, 14.1, 22.6].entries()) {
    if (!tier && i % 2) continue;
    const east = 4.82 + (z + 26.06) * (1.6 / 52.21);
    for (const [side, x] of [
      [-1, west],
      [1, east],
    ]) {
      const q = x + side * 0.035;
      box(out, 'trim', [q - 0.18, 4.01, z - 0.83], [q + 0.18, 5.98, z + 0.83], ivory);
      box(
        out,
        'timber',
        [q + side * 0.23 - 0.027, 4.19, z - 0.59],
        [q + side * 0.23 + 0.027, 5.76, z + 0.59],
        timber,
      );
      if (tier > 1)
        for (const d of [-0.29, 0, 0.29]) {
          const w = q + side * 0.265;
          box(
            out,
            'timber',
            [w - 0.018, 4.21, z + d - 0.026],
            [w + 0.018, 5.74, z + d + 0.026],
            deep,
          );
        }
    }
  }
}

function build(out, tier) {
  mass(out, 'foundation', footprint, -2.95, 0.31, plinth);
  mass(
    out,
    'lime',
    [
      [-8.31, -26.06],
      [-8.31, 26.15],
      [6.42, 26.15],
      [4.82, -26.06],
    ],
    0.29,
    8.1,
    white,
  );
  roof(out);
  annex(out, 4.83, -14.16, 15.06, -5.94, 4.67, tier);
  annex(out, 6.05, 13.2, 13.55, 21.125, 4.46, tier);
  facade(out, tier);
  sideDetails(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
