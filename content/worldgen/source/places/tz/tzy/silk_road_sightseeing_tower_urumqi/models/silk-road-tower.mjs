import {
  lathe,
  quad4,
  rgb,
  tower,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  crown: { slot: 'trim', graph: 'stone_granite', roughness: 0.88 },
  plinth: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.12 },
};
const rust = rgb('a76e45');
const deep = rgb('815536');
const light = rgb('c89861');
const sandstone = rgb('c7a57a');
const stone = rgb('a28c73');
const glass = rgb('344044');
const center = [0, 0];
const shaft = [
  [0.72, 8.65],
  [5.5, 8.65],
  [12, 8.32],
  [15.0, 8.2],
  [33, 7.6],
  [51, 7.04],
  [62, 6.68],
  [68.1, 6.52],
];

function solid(out, slot, bands, sides, color, top = true) {
  lathe(
    out,
    slot,
    center,
    bands.map(([y, r]) => [y, r, r]),
    sides,
    color,
    { capTop: top },
  );
}
function face(out, slot, y, high, lowRadius, highRadius, a, b, color) {
  const v = (r, angle, elevation) => [r * Math.cos(angle), elevation, r * Math.sin(angle)];
  quad4(
    out,
    slot,
    v(lowRadius, a, y),
    v(highRadius, a, high),
    v(highRadius, b, high),
    v(lowRadius, b, y),
    color,
  );
}
function patterns(out, sides) {
  for (const [y, r] of [
    [4.5, 8.65],
    [11.6, 8.34],
    [15.7, 8.21],
    [38.2, 7.48],
    [55.5, 6.94],
    [62.4, 6.69],
    [65.1, 6.61],
  ]) {
    solid(
      out,
      'brick',
      [
        [y, r + 0.065],
        [y + 0.47, r + 0.07],
      ],
      sides,
      deep,
      false,
    );
    solid(
      out,
      'brick',
      [
        [y + 0.47, r + 0.04],
        [y + 0.64, r + 0.02],
      ],
      sides,
      light,
      false,
    );
  }
  const rows = [
    [17, 32, 8.13, 7.68, 1.89],
    [41, 51, 7.38, 7.09, 1.75],
  ];
  for (const [low, high, r0, r1, spacing] of rows) {
    const count = Math.floor((high - low) / spacing);
    for (let j = 0; j < count; j++) {
      const y = low + j * spacing;
      const rr = r0 + ((r1 - r0) * j) / count + 0.036;
      for (let i = 0; i < sides; i++) {
        const a = ((i + (j % 2) * 0.41) * 2 * Math.PI) / sides;
        const d = (0.34 * 2 * Math.PI) / sides;
        const point = (r, angle, elev) => [r * Math.cos(angle), elev, r * Math.sin(angle)];
        const diamond = [
          point(rr, a, y),
          point(rr, a - d, y + 0.44),
          point(rr - 0.025, a, y + 0.88),
          point(rr, a + d, y + 0.44),
        ];
        quad4(out, 'brick', ...diamond, j % 3 === 0 ? light : deep);
      }
    }
  }
}
function build(out, detail) {
  const sides = detail === 'master' ? 54 : detail === 'district' ? 24 : 12;
  solid(
    out,
    'plinth',
    [
      [0, 9.65],
      [0.3, 9.65],
      [0.49, 9.13],
      [0.72, 9.13],
    ],
    sides,
    stone,
  );
  solid(out, 'brick', shaft, sides, rust, false);
  for (const [y, r, h] of [
    [14.9, 8.27, 0.45],
    [32.8, 7.67, 0.84],
    [61.5, 6.74, 0.64],
  ]) {
    solid(
      out,
      'brick',
      [
        [y, r + 0.08],
        [y + h * 0.28, r + 0.24],
        [y + h * 0.73, r + 0.24],
        [y + h, r + 0.06],
      ],
      sides,
      light,
      false,
    );
  }
  solid(
    out,
    'crown',
    [
      [68, 6.53],
      [69.5, 6.76],
      [71.1, 7.7],
      [72.4, 8.13],
      [73.5, 8.12],
    ],
    sides,
    sandstone,
    false,
  );
  solid(
    out,
    'glass',
    [
      [73.5, 7.85],
      [77.2, 7.92],
    ],
    sides,
    glass,
    false,
  );
  for (let i = 0; i < (detail === 'skyline' ? 12 : 24); i++) {
    const slices = detail === 'skyline' ? 12 : 24;
    const a = (i * 2 * Math.PI) / slices;
    const d = (0.17 * 2 * Math.PI) / slices;
    face(out, 'crown', 73.47, 77.25, 8.08, 8.14, a - d, a + d, sandstone);
  }
  solid(
    out,
    'crown',
    [
      [77.14, 8.13],
      [77.56, 8.63],
      [78.17, 8.56],
      [78.7, 7.72],
      [79.55, 6.32],
      [80, 5.63],
    ],
    sides,
    sandstone,
  );
  if (detail === 'master') {
    patterns(out, sides);
    for (let i = 0; i < 12; i++) {
      const a = (i * 2 * Math.PI) / 12,
        d = 0.058;
      face(out, 'glass', 1.03, 4.12, 8.74, 8.74, a - d, a + d, glass);
      const p = (b, y) => [8.74 * Math.cos(b), y, 8.74 * Math.sin(b)];
      tri(out, 'glass', p(a - d, 4.12), p(a, 5.46), p(a + d, 4.12), glass);
    }
  }
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
