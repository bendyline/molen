import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.87 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
  glass: {
    slot: 'window',
    localRef: 'palette:#526460',
    name: 'Foyer glazing and window openings',
    roughness: 0.59,
  },
};
const base = rgb('ab9e89'),
  white = rgb('d4c9af'),
  pink = rgb('c49b8a'),
  mint = rgb('a6b09a'),
  ash = rgb('8a9081'),
  shadow = rgb('58665f'),
  zinc = rgb('a3a79a');
function B(out, slot, x, z, y, w, d, h, c) {
  box(out, slot, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function opening(out, x, z, y, w, h, detail) {
  B(out, 'glass', x, z, y, w, 0.18, h * 0.72, shadow);
  if (!detail) return;
  const a = Array.from({ length: 7 }, (_, i) => {
    const t = (i * Math.PI) / 6;
    return [x + w * 0.5 * Math.cos(t), y + h * 0.7 + w * 0.48 * Math.sin(t), z + 0.1];
  });
  beamPath(out, 'trim', a, 0.21, 0.18, white);
  for (const sign of [-1, 1])
    beam(
      out,
      'trim',
      [x + w * 0.5 * sign, y, z + 0.12],
      [x + w * 0.5 * sign, y + h * 0.7, z + 0.12],
      0.21,
      0.18,
      white,
    );
  B(out, 'metal', x, z + 0.15, y, 0.072, 0.084, h * 0.71, ash);
}
function theatre(out, detail) {
  B(out, 'base', 0, -1.8, -0.45, 60.2, 48.5, 1.34, base);
  B(out, 'wall', 0, -6.3, 0.88, 57.65, 37.3, 15.4, pink);
  B(out, 'wall', 0, -10.9, 15.79, 30.58, 24.2, 4.13, mint);
  B(out, 'roof', 0, -10.9, 19.8, 30.95, 24.45, 0.45, ash);
  B(out, 'roof', 0, -6.3, 15.99, 58.1, 37.65, 0.42, ash);
  B(out, 'wall', 0, 13.62, 0.83, 60, 6.8, 15.65, pink);
  for (const y of [1.03, 7.86, 13.6, 15.95])
    B(out, 'trim', 0, 14.23, y, 60.75, 7.28, 0.45, y === 7.86 ? mint : white);
  const bays = detail ? [-26, -19, -12, 0, 12, 19, 26] : [-24, -12, 0, 12, 24];
  for (const x of bays) {
    const w = x === 0 ? 7.04 : 3.92;
    opening(out, x, 17.04, 1.89, w, 4.99, detail);
    opening(out, x, 17.04, 8.73, w * 0.9, 4.24, detail);
    if (detail > 1) B(out, 'trim', x, 17.65, 8.32, w + 1.09, 1.77, 0.27, mint);
  }
  for (const x of [-28.87, -21.46, -10.17, 10.17, 21.46, 28.87]) {
    B(out, 'trim', x, 17.21, 1.19, 0.65, 0.73, 14.61, mint);
    if (detail) {
      B(out, 'trim', x, 17.24, 1.18, 0.92, 1, 0.47, white);
      B(out, 'trim', x, 17.24, 14.97, 0.95, 1.02, 0.41, white);
    }
  }
  for (const x of [-28.85, 28.85])
    for (const z of [-19.8, -10.6, -1.44, 7.72]) {
      B(out, 'trim', x, z, 1.1, 0.46, 0.51, 14.55, mint);
      if (detail) B(out, 'glass', x, z + 2.2, 4.01, 0.22, 2.74, 5.13, shadow);
    }
  for (let i = 0; i < 6; i++)
    B(out, 'base', 0, 17.38 + i * 0.43, -0.055, 16.4, 0.48, 1.35 - i * 0.21, base);
}
function canopy(out, detail) {
  const xs = [29.4, 39.4, 48.7];
  const zs = [1.05, 9.67, 18.3];
  const top = (i, j) => [xs[i], i === 1 ? 9.38 : j === 1 ? 6.38 : 7.62, zs[j]];
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      const pts = [top(i, j), top(i, j + 1), top(i + 1, j + 1), top(i + 1, j)];
      quad(out, 'roof', pts, normalFor(...pts), white);
      const back = pts.reverse().map(([x, y, z]) => [x, y - 0.15, z]);
      quad(out, 'roof', back, normalFor(...back), zinc);
    }
  for (const i of [0, 2])
    for (const j of [0, 2]) {
      const p = top(i, j);
      beam(out, 'metal', [p[0], 0.05, p[2]], p, 0.19, 0.23, ash);
      if (detail) beam(out, 'metal', p, top(1, 1), 0.095, 0.11, zinc);
    }
  B(out, 'base', 39.02, 9.61, -0.19, 20.4, 19.2, 0.53, base);
}
function build(out, detail) {
  theatre(out, detail);
  canopy(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
