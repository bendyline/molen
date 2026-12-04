import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.87 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.83 },
  masonry: { slot: 'wall', graph: 'plaster_lime', roughness: 0.89 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.84 },
  inset: {
    slot: 'window',
    localRef: 'palette:#60594b',
    name: 'Carved timber recess',
    roughness: 0.84,
  },
};
const stone = rgb('a78e69'),
  umber = rgb('765039'),
  warm = rgb('9b684a'),
  shade = rgb('534335'),
  paintedGreen = rgb('59948a'),
  red = rgb('a66049'),
  ridge = rgb('814738');
function boxAt(out, part, x, z, y, w, d, h, tint) {
  box(out, part, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], tint);
}
function tiledRoof(out, width, depth, eave, rise, detail) {
  const ring = (w, d, h) => chamferedRectangle(0, h, 0, w, d, 0.17);
  loft(
    out,
    'trim',
    [ring(width + 0.12, depth + 0.12, eave - 0.36), ring(width, depth, eave)],
    shade,
  );
  loft(out, 'roof', [ring(width, depth, eave), ring(width * 0.49, depth * 0.1, eave + rise)], red);
  boxAt(out, 'roof', 0, 0, eave + rise - 0.07, width * 0.49 + 0.26, 0.25, 0.19, ridge);
  if (!detail) return;
  for (const side of [-1, 1])
    for (let i = 0; i < detail * 3 + 3; i++) {
      const x = (i / (detail * 3 + 2) - 0.5) * width * 0.86;
      beam(
        out,
        'trim',
        [x, eave - 0.34, side * depth * 0.48],
        [x, eave - 0.37, side * (depth * 0.51)],
        0.085,
        0.09,
        shade,
      );
    }
}
function level(out, detail, part) {
  const { width, depth, start, end, roofW, roofD, rise, lower } = part;
  boxAt(out, lower ? 'masonry' : 'wood', 0, 0, start, width, depth, end - start, lower ? paintedGreen : umber);
  const count = detail ? Math.max(3, Math.round(width * 0.38)) : 4;
  for (const s of [-1, 1]) {
    for (let i = 0; i < count; i++) {
      const x = ((i + 0.5 - count / 2) * width) / count;
      boxAt(
        out,
        'inset',
        x,
        s * (depth * 0.5 + 0.025),
        start + 0.32,
        (width / count) * 0.75,
        0.13,
        end - start - 0.49,
        shade,
      );
      if (detail) {
        boxAt(
          out,
          'trim',
          x + 0.42 * (width / count),
          s * (depth * 0.5 + 0.1),
          start + 0.18,
          0.14,
          0.18,
          end - start - 0.29,
          warm,
        );
        boxAt(
          out,
          'trim',
          x,
          s * (depth * 0.5 + 0.12),
          end - 0.55,
          (width / count) * 0.76,
          0.16,
          0.13,
          warm,
        );
      }
    }
    if (detail > 1)
      for (const z of [-depth * 0.29, 0, depth * 0.29])
        boxAt(
          out,
          'inset',
          s * (width * 0.5 + 0.04),
          z,
          start + 0.37,
          0.11,
          depth * 0.19,
          end - start - 0.62,
          shade,
        );
  }
  tiledRoof(out, roofW, roofD, end, rise, detail);
}
function build(out, detail) {
  // The stone base follows the retained site below the visible four-step plinth.
  boxAt(out, 'base', 0, 0, -2.75, 24.1, 24.7, 2.82, stone);
  for (let i = 0; i < 3; i++) {
    boxAt(out, 'base', 0, 0, 0.07 + i * 0.1, 23.66 - i * 0.44, 24.26 - i * 0.44, 0.1, stone);
  }
  boxAt(out, 'base', 0, 12.5, -2.75, 12, 2.3, 3.035, stone);
  for (const x of [-8.4, -5.6, -2.8, 0, 2.8, 5.6, 8.4]) {
    boxAt(out, 'trim', x, 10.7, 0.32, 0.32, 0.34, 3.2, warm);
    if (detail) boxAt(out, 'trim', x, 10.7, 3.29, 0.52, 0.53, 0.27, umber);
  }
  if (detail) {
    for (const x of [-5.6, 0, 5.6]) {
      const points = Array.from({ length: 7 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return [x + 0.96 * Math.cos(a), 2.29 + 0.96 * Math.sin(a), 10.62];
      });
      beamPath(out, 'trim', points, 0.15, 0.12, warm);
    }
  }
  const parts = [
    { width: 18.8, depth: 20.1, start: 0.36, end: 4.7, roofW: 23.7, roofD: 24.3, rise: 2.45, lower: true },
    { width: 15.3, depth: 14.8, start: 6.5, end: 7.95, roofW: 18.6, roofD: 18, rise: 2.34 },
    { width: 12.1, depth: 11, start: 9.85, end: 11.23, roofW: 15.5, roofD: 14.5, rise: 2.04 },
    { width: 8.4, depth: 8, start: 12.9, end: 14.38, roofW: 11.75, roofD: 11.1, rise: 1.9 },
  ];
  for (const p of parts) level(out, detail, p);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
