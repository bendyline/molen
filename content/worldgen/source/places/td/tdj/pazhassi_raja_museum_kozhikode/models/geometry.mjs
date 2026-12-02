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
  B(out, 'base', 0.22, 4.33, -2.1, 24.6, 21.2, 2.69, stone);
  B(out, 'wall', 0.22, 2.07, 0.55, 22.78, 15.2, 4.16, pale);
  roof(out, 0.22, 2.05, 4.79, 25.12, 17.48, 3.29, detail);

  // The rear exhibition hall projects beyond the bungalow's main roof.
  B(out, 'base', -1.1, -11.21, -2.1, 11.52, 10.12, 4.09, stone);
  B(out, 'wall', -1.1, -10.69, 1.95, 10.63, 10.47, 3.82, pale);
  roof(out, -1.1, -10.97, 5.8, 12.05, 10.97, 2.04, 0);
  for (const x of [-3.78, 1.61])
    window(out, x, -15.95, 3.05, 1.6, 0.13, 1.86, -1, detail);

  B(out, 'wall', 0.22, 12.16, 0.57, 23.34, 5.2, 0.26, cream);
  roof(out, 0.22, 11.94, 3.98, 25.06, 6.5, 0.89, detail);
  for (const x of [-10.96, -7.19, -3.36, 3.78, 7.61, 11.42]) {
    B(out, 'wall', x, 14.02, 0.61, 0.3, 0.29, 3.37, pale);
    B(out, 'base', x, 14.02, 0.6, 0.51, 0.51, 0.24, stone);
    if (detail) B(out, 'wall', x, 14.02, 3.76, 0.47, 0.49, 0.25, cream);
  }
  for (const x of [-8.8, -4.35, 0.22, 4.79, 9.24]) {
    const isDoor = x === 0.22;
    window(out, x, 9.72, isDoor ? 0.57 : 1.8, isDoor ? 2.22 : 1.63, 0.14, isDoor ? 2.95 : 1.78, 1, detail);
    if (detail && Math.abs(x) > 7) window(out, x, -5.57, 1.72, 1.62, 0.13, 1.88, -1, detail > 1);
  }
  for (const x of [-11.18, 11.62]) {
    B(out, 'base', x, 2.08, 0.6, 0.16, 15.11, 0.52, shade);
    for (const z of [-3.7, 1.28, 6.15]) window(out, x, z, 1.82, 0.13, 1.8, 1.74, 2, detail);
  }
  for (let i = 0; i < 4; i++) {
    const bottom = i === 3 ? -0.85 : -0.15;
    B(out, 'base', 0.22, 15.06 + i * 0.31, bottom, 4.9 + i * 0.13, 0.37, 0.57 - i * 0.15 - bottom, stone);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
