/** Gorai's octagonal stone pagoda, with a bell, tapering spire and small companions. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import ground from '../map-frame.json' with { type: 'json' };

export const surfaces = {
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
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

const cream = [0.71, 0.61, 0.43];
const gilt = [0.79, 0.56, 0.17];
const goldLight = [0.89, 0.68, 0.26];
const darkGold = [0.64, 0.41, 0.105];
const burgundy = [0.41, 0.16, 0.092];
const shadow = [0.085, 0.056, 0.046];
const pavement = [0.68, 0.65, 0.59];
const pinkStone = [0.67, 0.47, 0.39];
const octagonOffset = Math.PI / 8;
const stairAngle = (5 * Math.PI) / 4;
const modelDatum = ground.modelDatumElevationMeters;

function polarPoint(angle, along, height, outward, center = [0, 0]) {
  return [
    center[0] + Math.cos(angle) * outward + Math.sin(angle) * along,
    height,
    center[1] + Math.sin(angle) * outward - Math.cos(angle) * along,
  ];
}

function radialBlock(out, slot, angle, [left, right, inside, outside], y0, y1, color, center) {
  const ring = (y) =>
    [
      [left, inside],
      [left, outside],
      [right, outside],
      [right, inside],
    ].map(([x, r]) => polarPoint(angle, x, y, r, center));
  loft(out, slot, [ring(y0), ring(y1)], color);
}

function lathe(out, slot, profile, sides, color, center = [0, 0], offset = 0) {
  loft(
    out,
    slot,
    profile.map(([y, radius]) => radialRing(y, radius, radius, sides, center, offset)),
    color,
  );
}

function plinth(out, detail) {
  lathe(
    out,
    'footing',
    [
      [-10.5, 59.0],
      [-0.1, 59.0],
      [0.15, 58.8],
    ],
    8,
    pavement,
    [0, 0],
    octagonOffset,
  );
  lathe(
    out,
    'stone',
    [
      [0.13, 51.31],
      [3.3, 50.52],
      [3.5, 49.82],
      [9.2, 49.82],
      [10.85, 49.82],
    ],
    8,
    cream,
    [0, 0],
    octagonOffset,
  );
  lathe(
    out,
    'rim',
    detail === 'skyline'
      ? [
          [8.3, 59.2],
          [9.82, 50.5],
        ]
      : [
          [8.15, 51.2],
          [8.15, 58.8],
          [8.37, 59.2],
          [9.18, 59.2],
          [9.82, 50.5],
        ],
    8,
    darkGold,
    [0, 0],
    octagonOffset,
  );
  if (detail === 'skyline') return;
  lathe(
    out,
    'red',
    [
      [8.47, 59.23],
      [8.72, 59.23],
    ],
    8,
    burgundy,
    [0, 0],
    octagonOffset,
  );
  const accents = detail === 'master' ? [-17, -11, -5.5, 0, 5.5, 11, 17] : [-13, 0, 13];
  for (let side = 0; side < 8; side++) {
    const angle = (side * Math.PI) / 4;
    for (const t of accents) {
      const a = polarPoint(angle, t - 1.6, 9.12, 54.7);
      const b = polarPoint(angle, t + 1.6, 9.12, 54.7);
      const top = polarPoint(angle, t, t === 0 ? 12.2 : 11.35, 54.1);
      const face = [a, b, top],
        back = [a, top, b];
      const uv = [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ];
      out.addTriangle('rim', 'palette:#ffffff', face, normalFor(...face), uv, goldLight);
      out.addTriangle('rim', 'palette:#ffffff', back, normalFor(...back), uv, gilt);
    }
  }
}

function terraces(out, detail) {
  const tiers =
    detail === 'master'
      ? [
          [10.65, 51.3],
          [13.31, 47.9],
          [16.28, 44.2],
          [19.6, 40.9],
          [23.15, 37.3],
          [26.8, 33.8],
        ]
      : [
          [10.65, 51.3],
          [14.2, 47.0],
          [18.7, 42.1],
          [23.55, 37.25],
          [26.8, 33.8],
        ];
  const profile = [tiers[0]];
  for (let i = 1; i < tiers.length; i++) {
    const [top, radius] = tiers[i];
    const lower = tiers[i - 1][1];
    profile.push([top - 0.55, lower], [top - 0.27, lower + 0.19], [top, radius]);
  }
  lathe(out, 'gold', detail === 'skyline' ? tiers : profile, 8, gilt, [0, 0], octagonOffset);
  if (detail !== 'master') return;
  for (let side = 0; side < 8; side++) {
    const angle = (side * Math.PI) / 4;
    for (const offset of [-13, -9, -5, 5, 9, 13]) {
      for (let i = 1; i < tiers.length; i++) {
        const [lo, before] = tiers[i - 1];
        const [hi, after] = tiers[i];
        const t = (offset * before) / tiers[0][1],
          next = (offset * after) / tiers[0][1];
        const rim = before * Math.cos(octagonOffset) + 0.78;
        const lip = after * Math.cos(octagonOffset) + 0.78;
        const points = [
          polarPoint(angle, t - 0.7, lo, rim),
          polarPoint(angle, t + 0.7, lo, rim),
          polarPoint(angle, t + 0.68, hi - 0.58, rim),
          polarPoint(angle, t - 0.68, hi - 0.58, rim),
          polarPoint(angle, next + 0.62, hi, lip),
          polarPoint(angle, next - 0.62, hi, lip),
        ];
        for (const [indices, color] of [
          [[0, 1, 2], goldLight],
          [[0, 2, 3], goldLight],
          [[3, 2, 4], darkGold],
          [[3, 4, 5], darkGold],
        ]) {
          const face = indices.map((index) => points[index]);
          out.addTriangle(
            'rim',
            'palette:#ffffff',
            face,
            normalFor(...face),
            [
              [0, 0],
              [1, 0],
              [1, 1],
            ],
            color,
          );
        }
      }
    }
  }
}

function dome(out, detail) {
  const sides = { master: 64, district: 24, skyline: 12 }[detail];
  const bell = [
    [25.7, 32.3],
    [27.7, 32.33],
    [31.4, 30.55],
    [36.6, 26.65],
    [41.8, 22.78],
    [45.3, 19.65],
    [47, 17.1],
    [48, 16.7],
  ];
  const skylineBell = bell.filter((_, index) => [0, 2, 4, 6, 7].includes(index));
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
          [27.98, 32.46],
          [34.65, 28.26],
          [41.4, 23.4],
          [47.36, 17.6],
          [48.95, 18.23],
          [51.13, 17.18],
          [59.25, 11.1],
          [73.8, 5.44],
          [86.05, 2.17],
        ]
      : [
          [27.98, 32.46],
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
  const point = (along, y, r) => polarPoint(angle, along, y, r);
  const width = angle === Math.PI / 4 ? 8.35 : 4.3;
  const block = (slot, color, bounds, y0, y1) =>
    radialBlock(out, slot, angle, bounds, y0, y1, color);
  block('red', burgundy, [-width, width, 46.65, 47.48], 0.18, 8.05);
  block('recess', shadow, [-width + 0.75, width - 0.75, 47.46, 47.64], 0.24, 7.03);
  const apex = point(0, 12.45, 51.1);
  for (const sign of [-1, 1]) {
    const shoulder = point(sign * (width + 0.2), 8.07, 51.05);
    beam(out, 'rim', apex, shoulder, 0.47, 0.52, goldLight);
    if (detail === 'master')
      beam(
        out,
        'rim',
        point(sign * (width - 0.38), 0.15, 47.58),
        point(sign * (width - 0.38), 7.82, 47.58),
        0.36,
        0.34,
        goldLight,
      );
  }
}

function mainStairs(out, detail) {
  const { upperRadius, lowerRadius, toeElevation } = ground.entrance;
  const top = 0.15;
  const toe = toeElevation - modelDatum;
  const count = { master: 40, district: 10, skyline: 2 }[detail];
  radialBlock(out, 'footing', stairAngle, [-7.9, 7.9, 53.6, upperRadius], -10.5, top, pavement);
  for (let i = 0; i < count; i++) {
    const start = upperRadius + ((lowerRadius - upperRadius) * i) / count;
    const end = upperRadius + ((lowerRadius - upperRadius) * (i + 1)) / count;
    const tread = top + ((toe - top) * (i + 0.5)) / count;
    radialBlock(out, 'footing', stairAngle, [-7.9, 7.9, start, end], -10.5, tread, pavement);
  }
  if (detail === 'skyline') return;
  for (const [left, right] of [
    [-20.3, -9.7],
    [9.7, 20.3],
  ]) {
    radialBlock(out, 'recess', stairAngle, [left, right, 54.48, 54.66], -2.55, -0.48, shadow);
    radialBlock(out, 'recess', stairAngle, [left, right, 54.48, 54.66], -5.15, -3.2, shadow);
  }
}

function companion(out, { position: center, floor }, detail) {
  const sides = { master: 32, district: 16, skyline: 8 }[detail];
  const rise = floor - modelDatum;
  const shifted = (profile) => profile.map(([y, radius]) => [y + rise, radius]);
  const base = [
    [-2.1, 11.7],
    [0.44, 11.7],
    [0.72, 10.8],
    [3.0, 10.8],
    [3.4, 10.0],
  ];
  lathe(
    out,
    'stone',
    shifted(detail === 'skyline' ? [base[0], base[4]] : base),
    8,
    pinkStone,
    center,
    octagonOffset,
  );
  const profile = [
    [3.21, 10.15],
    [4.05, 10.15],
    [4.72, 8.5],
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
    shifted(
      detail === 'skyline' ? profile.filter((_, i) => [0, 2, 5, 7, 9, 11].includes(i)) : profile,
    ),
    sides,
    gilt,
    center,
  );
  if (detail !== 'skyline')
    lathe(
      out,
      'rim',
      shifted([
        [11.7, 3.47],
        [11.95, 3.62],
        [12.11, 3.46],
      ]),
      sides,
      goldLight,
      center,
    );
  if (detail === 'master') {
    const portalDirection = Math.atan2(-center[1], -center[0]);
    for (const offset of [-2.3, 2.3])
      radialBlock(
        out,
        'recess',
        portalDirection,
        [offset - 1.15, offset + 1.15, 10.1, 10.72],
        0.5 + rise,
        2.95 + rise,
        shadow,
        center,
      );
  }
}

function pagoda(out, detail) {
  plinth(out, detail);
  terraces(out, detail);
  dome(out, detail);
  mainStairs(out, detail);
  if (detail !== 'skyline')
    for (let index = 0; index < 8; index++) gate(out, (index * Math.PI) / 4, detail);
  for (const site of ground.companions) companion(out, site, detail);
}

export const buildModel = (out) => pagoda(out, 'master');
export const buildDistrict = (out) => pagoda(out, 'district');
export const buildSkyline = (out) => pagoda(out, 'skyline');
