import {
  beam,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.89 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.83 },
  inset: {
    slot: 'window',
    localRef: 'palette:#534b3d',
    name: 'Shaded bungalow openings',
    roughness: 0.79,
  },
};
const stone = rgb('a39680'),
  pale = rgb('d3cbb5'),
  shade = rgb('9d9985'),
  cream = rgb('c7bca3'),
  brick = rgb('a56650'),
  ridge = rgb('824d3c'),
  dark = rgb('55493b'),
  wood = rgb('78614b');
function B(out, slot, x, z, y, w, d, h, c) {
  box(out, slot, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function roof(out, x, z, eave, width, depth, rise, detail) {
  const ring = (y, w, d) => chamferedRectangle(x, y, z, w, d, 0.13);
  loft(
    out,
    'wood',
    [ring(eave - 0.25, width + 0.03, depth + 0.05), ring(eave, width, depth)],
    wood,
  );
  loft(
    out,
    'roof',
    [ring(eave, width, depth), ring(eave + rise, width * 0.6, depth * 0.04)],
    brick,
  );
  B(out, 'roof', x, z, eave + rise - 0.08, width * 0.6 + 0.16, 0.19, 0.2, ridge);
  if (detail > 1)
    for (const s of [-1, 1])
      for (let i = 1; i <= 16; i++) {
        const u = x + (i / 17 - 0.5) * width * 0.94;
        const a = [u, eave - 0.16, z + s * depth * 0.44],
          b = [u, eave - 0.19, z + s * depth * 0.502];
        beam(out, 'wood', a, b, 0.065, 0.067, wood);
      }
}
function window(out, x, z, y, w, d, h, side, detail) {
  const direction = side === 1 || side === -1;
  B(out, 'inset', x, z, y, w, d, h, dark);
  if (detail) {
    if (direction) {
      B(out, 'wood', x + w * 0.34, z, y, 0.072, d + 0.035, h, wood);
      B(out, 'wood', x - w * 0.34, z, y, 0.072, d + 0.035, h, wood);
      B(out, 'wood', x, z, y + h * 0.48, w, d + 0.026, 0.078, wood);
    } else {
      B(out, 'wood', x, z + d * 0.32, y, w + 0.028, 0.076, h, wood);
      B(out, 'wood', x, z - d * 0.32, y, w + 0.028, 0.076, h, wood);
    }
  }
}
function build(out, detail) {
  B(out, 'base', 0, 0, -0.24, 33.2, 23.35, 0.83, stone);
  B(out, 'wall', 0, -1.98, 0.55, 30.67, 18.02, 4.16, pale);
  roof(out, 0, -2.03, 4.79, 33.4, 20.5, 3.29, detail);
  B(out, 'wall', 0, 8.95, 0.57, 31.45, 5.3, 0.26, cream);
  roof(out, 0, 9.37, 3.98, 34.2, 7.04, 0.89, detail);
  for (const x of [-14.6, -9.65, -4.6, 4.6, 9.65, 14.6]) {
    B(out, 'wall', x, 11.38, 0.61, 0.3, 0.29, 3.37, pale);
    B(out, 'base', x, 11.38, 0.6, 0.51, 0.51, 0.24, stone);
    if (detail) B(out, 'wall', x, 11.38, 3.76, 0.47, 0.49, 0.25, cream);
  }
  for (const x of [-11.6, -6, 0, 6, 11.6]) {
    const h = x === 0 ? 2.95 : 1.78;
    const y = x === 0 ? 0.57 : 1.8;
    window(out, x, 7.08, y, x === 0 ? 2.74 : 2.1, 0.14, h, 1, detail);
    if (detail) window(out, x, -11.03, 1.72, 1.87, 0.13, 1.88, -1, detail > 1);
  }
  for (const x of [-15.36, 15.36]) {
    B(out, 'base', x, -1.88, 0.6, 0.16, 17.87, 0.52, shade);
    for (const z of [-8.5, -3.3, 1.7]) window(out, x, z, 1.82, 0.13, 1.8, 1.74, 2, detail);
  }
  for (let i = 0; i < 4; i++)
    B(out, 'base', 0, 11.84 + i * 0.35, -0.1, 5.6 + i * 0.16, 0.38, 0.64 - i * 0.137, stone);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
