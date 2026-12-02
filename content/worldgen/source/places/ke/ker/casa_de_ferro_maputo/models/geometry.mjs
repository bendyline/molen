import {
  beam,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.87 },
  iron: { slot: 'wall', graph: 'metal_painted', roughness: 0.77 },
  rails: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.78 },
  glass: {
    slot: 'window',
    localRef: 'palette:#677675',
    name: 'Tall house sash glazing',
    roughness: 0.64,
  },
};
const stone = rgb('aaa291'),
  iron = rgb('9eaeb0'),
  pale = rgb('b8c5c0'),
  darker = rgb('748987'),
  roof = rgb('777f7b'),
  glass = rgb('657675');
// The retained house rectangle fixes the long and short axes. Exterior stairs
// extend a little beyond the mapped roof edge, on the open frontage only.
const widthScale = 0.78;
const heightScale = 0.78;
const depthScale = 0.61;
const depthOrigin = 1.4175;
function sitePoint([x, y, z]) {
  return [x * widthScale, y * heightScale, (z - depthOrigin) * depthScale];
}
function stairBeam(out, start, end, width, height) {
  beam(
    out,
    'rails',
    sitePoint(start),
    sitePoint(end),
    width * widthScale,
    height * heightScale,
    darker,
  );
}
function B(out, s, x, y, z, w, h, d, c) {
  box(out, s, sitePoint([x - w / 2, y, z - d / 2]), sitePoint([x + w / 2, y + h, z + d / 2]), c);
}
function hip(out, x, z, y, w, d, h) {
  const ring = (y, w, d) => chamferedRectangle(x, y, z, w, d, 0.2);
  loft(
    out,
    'roof',
    [ring(y, w, d).map(sitePoint), ring(y + h, w * 0.75, d * 0.065).map(sitePoint)],
    roof,
  );
}
function porch(out, detail) {
  B(out, 'iron', 0, 4.38, 6.55, 22.7, 0.28, 5.1, pale);
  B(out, 'iron', 0, 8.93, 6.72, 23.9, 0.25, 5.7, pale);
  const points = detail
    ? [-10.4, -7.75, -5, -2.45, 0, 2.45, 5, 7.75, 10.4]
    : [-10.4, -5.2, 0, 5.2, 10.4];
  for (const x of points) B(out, 'rails', x, 0.62, 8.27, 0.22, 8.45, 0.25, darker);
  for (const h of [4.54, 8.98]) {
    B(out, 'rails', 0, h + 0.9, 8.44, 22.7, 0.14, 0.14, darker);
    if (detail)
      for (let i = 0; i < 28; i++)
        B(out, 'rails', -10.8 + i * 0.8, h, 8.44, 0.078, 0.87, 0.08, darker);
  }
  B(out, 'iron', 0, 4.41, 10.12, 4.35, 0.28, 2.5, pale);
  for (const side of [-1, 1]) {
    const count = detail > 1 ? 13 : detail ? 9 : 6;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1),
        x = side * (9.1 - 7.1 * t),
        y = 0.57 + 3.73 * t;
      B(out, 'iron', x, y, 10.44, 7.1 / count + 0.29, 0.19, 1.42, pale);
    }
    for (const z of [9.68, 11.19]) {
      stairBeam(out, [9.45 * side, 0.59, z], [2.04 * side, 4.39, z], 0.15, 0.25);
      stairBeam(out, [9.55 * side, 1.49, z], [2.14 * side, 5.23, z], 0.102, 0.105);
      if (detail)
        for (let i = 0; i < 7; i++) {
          const f = i / 6;
          B(out, 'rails', side * (9.24 - 7.1 * f), 0.69 + 3.73 * f, z, 0.1, 0.86, 0.1, darker);
        }
    }
  }
}
function build(out, detail) {
  box(out, 'base', [-9.05, -1.45, -4.9], [9.05, 0.44, 4.9], stone);
  for (const x of [-7.1, 7.1]) {
    box(out, 'base', [x - 0.42, -1.45, 5.1], [x + 0.42, 0.47, 6.14], stone);
  }
  B(out, 'iron', 0, 0.55, -0.38, 22.1, 9.22, 11.2, iron);
  B(out, 'iron', 0, 0.57, 4.04, 7.9, 10.43, 6.4, pale);
  hip(out, 0, -0.57, 9.43, 23.51, 12.35, 2.26);
  hip(out, 0, 4.1, 10.83, 8.67, 7.32, 3.37);
  B(out, 'iron', 0, 4.32, -0.38, 22.35, 0.28, 11.38, pale);
  B(out, 'iron', 0, 8.99, -0.38, 22.43, 0.24, 11.41, pale);
  for (const x of detail ? [-8.9, -6.02, -3.01, 0, 3.01, 6.02, 8.9] : [-8.1, -3.98, 0, 3.98, 8.1]) {
    for (const y of [1.36, 5.62]) {
      const z = Math.abs(x) < 4 ? 7.31 : 5.33;
      B(out, 'glass', x, y, z, 1.21, 2.42, 0.12, glass);
      if (detail) {
        B(out, 'rails', x, y + 0.98, z + 0.08, 1.25, 0.08, 0.1, pale);
        B(out, 'rails', x, y, z + 0.09, 0.08, 2.43, 0.1, pale);
      }
      if (detail > 1) B(out, 'glass', x, y, -6.0, 1.18, 2.36, 0.105, glass);
    }
  }
  B(out, 'glass', 0, 9.15, 7.37, 1.45, 1.81, 0.15, glass);
  if (detail)
    for (let i = 0; i < 27; i++) {
      const x = -10.8 + 0.83 * i;
      B(out, 'rails', x, 0.6, -6.03, 0.064, 8.32, 0.08, darker);
    }
  porch(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
