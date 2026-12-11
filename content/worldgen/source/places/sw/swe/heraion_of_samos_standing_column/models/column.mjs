import {
  chamferedRectangle,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.87 },
  masonry: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.94 },
};

const baseColor = rgb('aaa391');
const socleColor = rgb('c2bcad');
const mouldingColor = rgb('d8d1bd');
const courses = [
  { top: 1.73, radius: 0.89, tint: 'c0b8a6' },
  { top: 2.61, radius: 0.875, tint: 'cdc5b2' },
  { top: 3.55, radius: 0.856, tint: 'c6bfac' },
  { top: 4.34, radius: 0.861, tint: 'dad2ba' },
  { top: 5.14, radius: 0.873, tint: 'c5bdab' },
  { top: 6.27, radius: 0.857, tint: 'cec7b6' },
  { top: 7.04, radius: 0.831, tint: 'c1baab' },
  { top: 7.92, radius: 0.813, tint: 'd5cdb8' },
  { top: 8.98, radius: 0.797, tint: 'd0c8b3' },
  { top: 9.72, radius: 0.792, tint: 'd1cbb9' },
  { top: 10.28, radius: 0.762, tint: 'cec6b0' },
];

function base(out, sides, detail) {
  const ring = (y, width, depth, clip) => chamferedRectangle(0, y, 0, width, depth, clip);
  loft(
    out,
    'masonry',
    [ring(-0.32, 2.83, 2.62, 0.16), ring(0.16, 2.8, 2.59, 0.17), ring(0.24, 2.68, 2.46, 0.21)],
    baseColor,
  );
  loft(
    out,
    'masonry',
    [ring(0.215, 2.41, 2.34, 0.16), ring(0.5, 2.37, 2.27, 0.13), ring(0.57, 2.25, 2.16, 0.15)],
    socleColor,
  );
  const profile = detail
    ? [
        [0.5, 1.04],
        [0.56, 1.09],
        [0.67, 1.09],
        [0.73, 1.045],
        [0.8, 1.027],
        [0.86, 0.981],
        [0.96, 0.915],
      ]
    : [
        [0.5, 1.04],
        [0.6, 1.09],
        [0.74, 1.045],
        [0.96, 0.915],
      ];
  loft(
    out,
    'marble',
    profile.map(([y, r]) => radialRing(y, r, r, sides)),
    mouldingColor,
  );
}

function drumRing(y, radius, sides, damage, progress) {
  return radialRing(y, radius, radius, sides).map(([x, h, z], i) => {
    const angle = (i / sides) * Math.PI * 2;
    const dent = damage * Math.pow(Math.max(0, Math.cos(angle - 4.4)), 4);
    const wear =
      (Math.sin(angle * 7 + progress) * 0.008 + Math.sin(angle * 13 - progress) * 0.003) / radius;
    return [x * (1 - dent + wear), h + dent * 0.19, z * (1 - dent + wear)];
  });
}

function build(out, sides, detail) {
  base(out, sides, detail >= 2);
  let bottom = 0.94;
  for (const [index, { top, radius, tint }] of courses.entries()) {
    const damage = index === 4 ? 0.46 : index === 2 ? 0.075 : index === 10 ? 0.085 : 0.018;
    const edge = detail >= 2 ? 0.026 : 0.036;
    const heights =
      index === 4
        ? [
            [bottom - 0.012, radius * 0.965, damage * 0.72],
            [bottom + 0.12, radius, damage],
            [(bottom + top) / 2, radius * 1.002, damage * 0.58],
            [top - edge, radius * 0.994, damage * 0.08],
            [top, radius * 0.968, 0],
          ]
        : detail >= 2
          ? [
              [bottom - 0.012, radius * 0.965, 0],
              [bottom + edge, radius, damage * 0.3],
              [(bottom + top) / 2, radius * 1.002, damage],
              [top - edge, radius * 0.994, damage * 0.42],
              [top, radius * 0.968, damage * 0.18],
            ]
          : [
              [bottom - 0.012, radius * 0.97, 0],
              [bottom + edge, radius, 0],
              [top - edge, radius * 0.99, damage * 0.28],
              [top, radius * 0.968, 0],
            ];
    loft(
      out,
      'marble',
      heights.map(([y, r, wear]) => drumRing(y, r, sides, wear, index)),
      rgb(tint),
    );
    bottom = top;
  }
}

export const buildSkyline = (out) => build(out, 8, 0);
export const buildDistrict = (out) => build(out, 14, 1);
export const buildStreet = (out) => build(out, 22, 2);
export const buildCloseup = (out) => build(out, 36, 2);
export const buildMaster = buildCloseup;
