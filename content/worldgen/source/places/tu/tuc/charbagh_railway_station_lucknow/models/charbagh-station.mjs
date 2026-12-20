import {
  fan,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['dressed'];

export const surfaces = {
  masonry: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.93 },
  dressed: { slot: 'trim', graph: 'plaster_lime', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.88 },
  opening: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.93 },
};
const brick = rgb('a65f4b'),
  edge = rgb('ddc6a2'),
  foot = rgb('a18a70');
const roof = rgb('846950'),
  dark = rgb('4d413d'),
  glazing = rgb('536370');

function archedPanel(out, x, y, z, w, h, tier, tinted = false) {
  const radius = w / 2;
  const rise = Math.min(h * 0.36, radius * 0.73);
  const spring = y + h - rise;
  const n = tier > 1 ? 12 : 4;
  const outline = [
    [x - radius, y, z],
    [x + radius, y, z],
    ...Array.from({ length: n + 1 }, (_, j) => {
      const angle = (j * Math.PI) / n;
      return [x + radius * Math.cos(angle), spring + rise * Math.sin(angle), z];
    }),
  ];
  fan(out, 'opening', outline, tinted ? glazing : dark);
  for (const s of [-1, 1]) {
    const px = x + s * (radius + 0.19);
    box(out, 'dressed', [px - 0.12, y - 0.1, z - 0.18], [px + 0.12, spring + 0.06, z + 0.13], edge);
  }
  for (let j = 1; j <= n; j++) {
    const p = outline[j + 1],
      q = outline[j + 2];
    const widen = ([px, py]) => [x + (px - x) * 1.13, py + 0.32, z + 0.025];
    quad4(
      out,
      'dressed',
      [p[0], p[1], z + 0.025],
      [q[0], q[1], z + 0.025],
      widen(q),
      widen(p),
      edge,
    );
  }
}

function dome(out, x, z, y, r, h, tier) {
  const sides = tier < 1 ? 8 : 16;
  const layers =
    tier === 0
      ? [
          [y, r, r],
          [y + h * 0.43, r * 0.91, r * 0.91, 'roof', roof],
          [y + h, 0.11, 0.11, 'dressed', edge],
        ]
      : [
          [y, r, r],
          [y + h * 0.11, r * 1.04, r * 1.04, 'dressed', edge],
          [y + h * 0.31, r * 1.01, r * 1.01, 'roof', roof],
          [y + h * 0.52, r * 0.82, r * 0.82, 'roof', roof],
          [y + h * 0.72, r * 0.55, r * 0.55, 'roof', roof],
          [y + h * 0.86, r * 0.23, r * 0.23, 'dressed', edge],
          [y + h, 0.09, 0.09, 'roof', roof],
        ];
  profile(out, layers, sides, [x, z]);
}

function pavilion(out, x, z, bottom, r, height, tier) {
  const bodyTop = bottom + height * 0.65;
  const body = (slot, s, lo, hi, color) =>
    box(out, slot, [x - s, lo, z - s], [x + s, hi, z + s], color);
  body('masonry', r, bottom, bodyTop, brick);
  body('dressed', r + 0.32, bodyTop - 0.75, bodyTop, edge);
  if (tier) {
    archedPanel(out, x, bottom + height * 0.25, z + r + 0.03, r * 0.86, height * 0.32, tier, true);
    body('dressed', r + 0.16, bottom + 0.46, bottom + 0.73, edge);
  }
  dome(out, x, z, bodyTop, r * 1.05, height * 0.35, tier);
}

function build(out, tier) {
  box(out, 'base', [-73.8, 0, -16.0], [73.8, 0.55, 20.7], foot);
  box(out, 'masonry', [-70, 0.55, -14.7], [70, 12.35, 15.5], brick);
  box(out, 'dressed', [-70.45, 11.95, -15.2], [70.45, 12.45, 15.87], edge);
  box(out, 'dressed', [-70.1, 5.91, 15.48], [70.1, 6.22, 15.83], edge);
  for (const sign of [-1, 1]) {
    const x = sign * 57.5;
    pavilion(out, x, 13.5, 0.55, 6.33, 21, tier);
    pavilion(out, sign * 19.3, 14.0, 0.55, 4.77, 18.5, tier);
    dome(out, sign * 69, 18.0, 10.9, 1.45, 4.2, tier);
    if (tier)
      for (let j = 0; j < 7; j++) {
        const bx = sign * (25.25 + 3.88 * j);
        archedPanel(out, bx, 0.75, 15.61, 2.78, 4.78, tier);
        archedPanel(out, bx, 6.73, 15.56, 1.7, 3.42, tier, true);
      }
  }
  box(out, 'masonry', [-13.9, 0.55, -1.4], [13.9, 16.5, 18.4], brick);
  box(out, 'dressed', [-15.2, 15.3, -1.72], [15.2, 15.77, 18.72], edge);
  box(out, 'dressed', [-14.14, 7.7, 18.35], [14.14, 8.08, 18.78], edge);
  dome(out, 0, 8.4, 16.5, 5.58, 8.23, tier);
  for (const sign of [-1, 1]) dome(out, sign * 8.6, 15.0, 16.1, 2.03, 4.42, tier);
  if (!tier) return;
  for (const x of [-8.82, 0, 8.82]) {
    archedPanel(out, x, 0.61, 18.52, x === 0 ? 7.07 : 5.1, 6.8, tier);
    archedPanel(out, x, 9.25, 18.47, 3.2, 4.49, tier, true);
  }
  for (const x of [-13.02, -4.72, 4.72, 13.02])
    box(out, 'dressed', [x - 0.38, 0.5, 18.24], [x + 0.38, 15.33, 19.07], edge);
  for (let i = -13; i <= 13; i++) {
    const x = i * 4.86;
    if (Math.abs(x) < 16) continue;
    box(out, 'dressed', [x - 0.4, 12.25, 14.89], [x + 0.4, 13.15, 15.55], edge);
  }
  const x = 10.5,
    z = 18.46;
  box(out, 'base', [-x, 0.55, z], [x, 0.88, z + 1.67], foot);
  box(out, 'base', [-x - 0.3, 0.16, z], [x + 0.3, 0.55, z + 2.3], foot);
}

export const buildMaster = layered(outward((out) => build(out, 2)), { over: LAYERS });
export const buildDistrict = layered(outward((out) => build(out, 1), { maxTriangles: 4000 }), { over: LAYERS });
export const buildSkyline = layered(outward((out) => build(out, 0)), { over: LAYERS });
