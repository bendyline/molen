import {
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.82 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6e8580',
    name: 'Conference pavilion glazing and roof panels',
    roughness: 0.56,
  },
};
const stone = rgb('aba38f'),
  sand = rgb('b8ad97'),
  cream = rgb('d2cbb4'),
  pale = rgb('c7c1ac'),
  gray = rgb('a2a99b'),
  blue = rgb('70847e'),
  solar = rgb('758592'),
  frame = rgb('a5ae9e');
function B(out, s, x, y, z, w, h, d, c) {
  box(out, s, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function terrace(out, detail) {
  const ring = (y, w, d) => chamferedRectangle(0, y, 1.3, w, d, 12.3);
  loft(
    out,
    'base',
    [ring(-0.41, 150.3, 112.7), ring(1.2, 149.9, 112.3), ring(4.38, 146.1, 99.2)],
    stone,
  );
  B(out, 'base', 0, 3.92, 31.2, 116.5, 0.97, 41.8, sand);
  const t = detail ? 23 : 8;
  for (let i = 0; i < t; i++) {
    const top = 4.76 - (4.52 * i) / (t - 1);
    B(
      out,
      'base',
      0,
      -0.02,
      52.25 + (i * 10.6) / (t - 1),
      29.36 + (4.08 * i) / (t - 1),
      top + 0.02,
      10.6 / (t - 1) + 0.11,
      stone,
    );
  }
  B(out, 'wall', -40, 4.89, 46.95, 29.1, 0.54, 0.5, cream);
  B(out, 'wall', 40, 4.89, 46.95, 29.1, 0.54, 0.5, cream);
}
function pavilion(out, detail, x, z, w, d, y, h, central) {
  B(out, 'wall', x, y, z, w, h, d, central ? cream : pale);
  B(out, 'roof', x, y + h - 0.29, z, w + 1.19, 0.52, d + 1.05, gray);
  B(out, 'trim', x, y + h - 1.86, z + d / 2, w + 0.91, 0.48, 0.49, cream);
  const front = z + d / 2 + 0.17;
  B(out, 'glass', x, y + 1.19, front, w * 0.91, 4.87, 0.19, blue);
  B(out, 'glass', x, y + 7.06, front, w * 0.89, 3.51, 0.19, blue);
  const bays = detail > 1 ? (central ? 17 : 12) : detail ? 9 : 4;
  for (let i = 0; i < bays; i++) {
    const dx = -w * 0.46 + ((i + 0.5) * w * 0.92) / bays;
    B(out, 'trim', x + dx, y + 0.47, front + 0.14, central ? 0.47 : 0.38, 10.45, 0.34, cream);
    if (detail)
      B(out, 'glass', x + dx, y + 2.42, z - d / 2 - 0.09, (w * 0.76) / bays, 3.22, 0.2, blue);
  }
  if (detail > 1 && !central)
    for (let iz = 0; iz < 3; iz++)
      for (let ix = 0; ix < 5; ix++) {
        const x0 = x - w * 0.36 + ix * w * 0.179,
          z0 = z - d * 0.15 + iz * d * 0.105;
        B(out, 'glass', x0, y + h + 0.31, z0, w * 0.141, 0.18, d * 0.081, solar);
      }
}
function build(out, detail) {
  terrace(out, detail);
  pavilion(out, detail, 0, -3.1, 58.3, 66.2, 4.7, 17.07, true);
  pavilion(out, detail, -46.4, -4.83, 45.3, 47.67, 4.7, 13.77, false);
  pavilion(out, detail, 48.74, -6.15, 45.42, 49.2, 4.7, 13.25, false);
  B(out, 'wall', 0, 21.58, -5.34, 44.11, 2.72, 48.13, pale);
  B(out, 'roof', 0, 24.21, -5.34, 45.27, 0.59, 49.23, gray);
  B(out, 'trim', 0, 4.81, 34.74, 43.1, 0.53, 12.42, cream);
  B(out, 'trim', 0, 11.13, 34.73, 45.36, 0.81, 12.82, cream);
  B(out, 'glass', 0, 5.19, 29.97, 35.88, 4.31, 0.2, blue);
  for (const x of [-18.67, -9.4, 0, 9.4, 18.67])
    B(out, 'trim', x, 5.31, 39.3, 0.66, 5.78, 0.6, pale);
  if (detail)
    for (let i = 0; i < 27; i++)
      B(out, 'metal', -20.82 + i * 1.61, 11.94, 40.66, 0.1, 1.02, 0.13, frame);
  B(out, 'metal', 0, 12.94, 40.64, 43.0, 0.12, 0.16, frame);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
