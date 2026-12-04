/** Gorai's octagonal stone pagoda, with a bell, tapering spire and small companions. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'stone_basalt', roughness: 0.91, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.86, metallic: 0 },
  gold: {
    slot: 'roof',
    localRef: 'palette:#e0aa39',
    name: 'warm gilt dome',
    roughness: 0.39,
    metallic: 0.41,
  },
  rim: {
    slot: 'trim',
    localRef: 'palette:#deb04a',
    name: 'gold collar moulding',
    roughness: 0.33,
    metallic: 0.49,
  },
  recess: {
    slot: 'window',
    localRef: 'palette:#382621',
    name: 'shadowed entry doors',
    roughness: 0.86,
    metallic: 0,
  },
  red: {
    slot: 'wall',
    localRef: 'palette:#91513c',
    name: 'red-brown portal panels',
    roughness: 0.82,
    metallic: 0,
  },
};

const basalt = [0.28, 0.25, 0.23];
const cream = [0.71, 0.61, 0.43];
const gilt = [0.79, 0.56, 0.17];
const goldLight = [0.89, 0.68, 0.26];
const darkGold = [0.64, 0.41, 0.105];
const burgundy = [0.41, 0.16, 0.092];
const shadow = [0.085, 0.056, 0.046];
const octagonOffset = Math.PI / 8;

function lathe(out, slot, profile, sides, color, center = [0, 0], offset = 0) {
  loft(
    out,
    slot,
    profile.map(([y, radius]) => radialRing(y, radius, radius, sides, center, offset)),
    color,
  );
}

function plinth(out) {
  lathe(
    out,
    'footing',
    [
      [0, 51.31],
      [0.71, 51.31],
      [1.15, 50.51],
      [2.35, 50.51],
    ],
    8,
    basalt,
    [0, 0],
    octagonOffset,
  );
  lathe(
    out,
    'stone',
    [
      [2.34, 50.52],
      [3.3, 50.52],
      [3.5, 49.82],
      [9.2, 49.82],
      [10.25, 50.16],
      [11.1, 50.16],
      [11.75, 48.7],
      [13.8, 44.1],
    ],
    8,
    cream,
    [0, 0],
    octagonOffset,
  );
  lathe(
    out,
    'rim',
    [
      [10.55, 50.27],
      [10.96, 50.27],
    ],
    8,
    darkGold,
    [0, 0],
    octagonOffset,
  );
}

function dome(out, detail) {
  const sides = { master: 64, district: 24, skyline: 12 }[detail];
  const bell = [
    [12.75, 45.2],
    [14.05, 45.2],
    [14.73, 43.0],
    [16.1, 42.9],
    [17.1, 40.54],
    [18.7, 39.3],
    [22.2, 38.4],
    [26, 37],
    [31.4, 34.55],
    [36.6, 30.3],
    [41.8, 24.8],
    [45.3, 19.65],
    [47, 17.1],
    [48, 16.7],
  ];
  const skylineBell = bell.filter((_, index) => [0, 2, 4, 7, 9, 11, 13].includes(index));
  lathe(out, 'gold', detail === 'skyline' ? skylineBell : bell, sides, gilt);
  const spire = [
    [47.8, 16.6],
    [49, 17.8],
    [50.45, 17.8],
    [52, 15.6],
    [54.9, 13.6],
    [58.7, 11.15],
    [63, 8.7],
    [68.2, 6.8],
    [74.4, 4.9],
    [81.3, 2.9],
    [88.95, 1.5],
  ];
  lathe(
    out,
    'gold',
    detail === 'skyline' ? spire.filter((_, i) => [0, 2, 4, 6, 8, 10].includes(i)) : spire,
    sides,
    gilt,
  );
  const bands =
    detail === 'master'
      ? [
          [13.85, 45.5],
          [16.39, 42.58],
          [18.18, 39.99],
          [47.36, 17.6],
          [48.95, 18.23],
          [51.13, 17.18],
          [59.25, 11.1],
          [73.8, 5.44],
          [86.05, 2.17],
        ]
      : [
          [13.85, 45.5],
          [48.95, 18.23],
          [73.8, 5.44],
        ];
  if (detail !== 'skyline') {
    for (const [y, radius] of bands)
      lathe(
        out,
        'rim',
        [
          [y - 0.27, radius - 0.25],
          [y, radius],
          [y + 0.32, radius - 0.21],
        ],
        detail === 'master' ? sides : 16,
        goldLight,
      );
  }
  const crown = [
    [88.8, 1.62],
    [89.6, 2.85],
    [90.13, 2.91],
    [90.52, 2.35],
    [91.3, 2.45],
    [91.65, 2.89],
    [92.0, 2.0],
    [92.7, 1.2],
    [94.05, 0.9],
    [96.12, 0.11],
  ];
  lathe(
    out,
    'rim',
    detail === 'skyline' ? crown.filter((_, i) => [0, 2, 5, 7, 9].includes(i)) : crown,
    detail === 'skyline' ? 8 : 16,
    goldLight,
  );
}

function gate(out, angle, detail) {
  const point = (along, y, outwards) => [
    Math.cos(angle) * outwards + Math.sin(angle) * along,
    y,
    Math.sin(angle) * outwards - Math.cos(angle) * along,
  ];
  const block = (slot, color, bounds, y0, y1) => {
    const [left, right, inside, outside] = bounds;
    const ring = (y) =>
      [
        [left, inside],
        [right, inside],
        [right, outside],
        [left, outside],
      ].map(([x, r]) => point(x, y, r));
    loft(out, slot, [ring(y0), ring(y1)], color);
  };
  block('stone', cream, [-4.25, 4.25, 45.6, 49], 2.35, 9.8);
  block('red', burgundy, [-3.46, 3.46, 48.86, 49.25], 2.6, 8.56);
  block('recess', shadow, [-1.74, 1.74, 49.23, 49.37], 2.71, 6.85);
  const apex = point(0, 13.37, 49.23);
  for (const sign of [-1, 1]) {
    const shoulder = point(sign * 4.55, 9.55, 49.11);
    beam(out, 'rim', apex, shoulder, 0.47, 0.52, goldLight);
    if (detail === 'master')
      beam(
        out,
        'rim',
        point(sign * 3.52, 2.55, 49.22),
        point(sign * 3.52, 9.65, 49.22),
        0.36,
        0.34,
        goldLight,
      );
  }
  block('rim', goldLight, [-4.68, 4.68, 45.4, 49.31], 9.47, 9.88);
}

function companion(out, center, detail) {
  const sides = { master: 32, district: 16, skyline: 8 }[detail];
  const base = [
    [0, 10.6],
    [0.44, 10.6],
    [0.72, 9.83],
    [3.0, 9.83],
    [3.4, 9.25],
  ];
  lathe(
    out,
    'stone',
    detail === 'skyline' ? [base[0], base[4]] : base,
    8,
    cream,
    center,
    octagonOffset,
  );
  const profile = [
    [3.21, 9.1],
    [4.05, 9.15],
    [4.72, 8],
    [6.05, 7.65],
    [8.07, 6.35],
    [10.1, 4.7],
    [11.3, 3.3],
    [12.2, 3.5],
    [13.05, 2.45],
    [15, 1.42],
    [17.26, 0.75],
    [18.28, 0.17],
  ];
  lathe(
    out,
    'gold',
    detail === 'skyline' ? profile.filter((_, i) => [0, 2, 5, 7, 9, 11].includes(i)) : profile,
    sides,
    gilt,
    center,
  );
  if (detail !== 'skyline')
    lathe(
      out,
      'rim',
      [
        [11.7, 3.47],
        [11.95, 3.62],
        [12.11, 3.46],
      ],
      sides,
      goldLight,
      center,
    );
}

function pagoda(out, detail) {
  plinth(out);
  dome(out, detail);
  if (detail !== 'skyline')
    for (let index = 0; index < 8; index++) gate(out, (index * Math.PI) / 4, detail);
  companion(out, [-17, 69], detail);
  companion(out, [13, -67], detail);
}

export const buildModel = (out) => pagoda(out, 'master');
export const buildDistrict = (out) => pagoda(out, 'district');
export const buildSkyline = (out) => pagoda(out, 'skyline');
