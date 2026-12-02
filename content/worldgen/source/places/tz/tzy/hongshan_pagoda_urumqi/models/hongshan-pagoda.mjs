import {
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_granite', roughness: 0.92 },
};
const brick = ['aa7967', '9f6d59', 'ad826b', '9f7361'].map(rgb);
const mortar = rgb('a48b77');
const stone = rgb('9a8980');
const finial = rgb('4e4740');
const aspect = Math.PI / 3;
const widths = [1.85, 1.71, 1.58, 1.44, 1.32, 1.2, 1.08, 0.96, 0.79];
const heights = [1.74, 1.35, 1.25, 1.13, 1.03, 0.93, 0.84, 0.75, 0.68];
const center = [0, 0];

function ring(out, slot, bands, color, top = true) {
  lathe(
    out,
    slot,
    center,
    bands.map(([y, r]) => [y, r, r]),
    6,
    color,
    { capTop: top },
  );
}
function recessedFace(out, angle, radius, y, height, width) {
  const flat = radius * Math.cos(Math.PI / 6) + 0.006;
  const ahead = (x, vertical, offset = 0) => [
    Math.cos(angle) * (flat + offset) - Math.sin(angle) * x,
    y + vertical,
    Math.sin(angle) * (flat + offset) + Math.cos(angle) * x,
  ];
  const left = ahead(-width, 0);
  const right = ahead(width, 0);
  const shoulderLeft = ahead(-width, height * 0.72);
  const shoulderRight = ahead(width, height * 0.72);
  quad4(out, 'brick', left, shoulderLeft, shoulderRight, right, brick[1]);
  tri(out, 'brick', shoulderLeft, ahead(0, height), shoulderRight, brick[1]);
}
function build(out, detail) {
  ring(
    out,
    'footing',
    [
      [0, 2.38],
      [0.16, 2.38],
      [0.27, 2.2],
      [0.55, 2.2],
      [0.63, 1.95],
    ],
    stone,
  );
  let bottom = 0.63;
  for (const [i, r] of widths.entries()) {
    const h = heights[i];
    const top = bottom + h;
    const e = Math.min(h * 0.23, 0.24);
    const body = [
      [bottom, r],
      [top - e, r],
      [top - e * 0.84, r + 0.075],
      [top - e * 0.64, r + 0.075],
      [top - e * 0.49, r + 0.19],
      [top - e * 0.23, r + 0.19],
      [top, r + 0.12],
    ];
    ring(
      out,
      'brick',
      detail === 'skyline'
        ? [
            [bottom, r],
            [top - e, r],
            [top - e * 0.4, r + 0.17],
            [top, r + 0.1],
          ]
        : body,
      brick[i % brick.length],
    );
    if (detail === 'master') {
      for (let j = 0; j < 6; j += 2)
        recessedFace(out, (j + 0.5) * aspect, r, bottom + h * 0.16, h * 0.47, r * 0.2);
      ring(
        out,
        'brick',
        [
          [top - e * 0.64, r + 0.077],
          [top - e * 0.61, r + 0.077],
        ],
        mortar,
        false,
      );
    }
    bottom = top;
  }
  ring(
    out,
    'trim',
    [
      [bottom, 0.64],
      [10.4, 0.25],
      [10.44, 0.13],
    ],
    finial,
  );
  ring(
    out,
    'trim',
    [
      [10.44, 0.1],
      [10.5, 0.1],
    ],
    finial,
  );
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
