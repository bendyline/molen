import {
  beam,
  beamPath,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.87 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.73 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  glass: {
    slot: 'window',
    localRef: 'palette:#7a9da0',
    name: 'Segmented aquarium roof glazing',
    roughness: 0.49,
  },
};
const pale = rgb('c7cabe'),
  light = rgb('c0c7ba'),
  gray = rgb('949c90'),
  dark = rgb('66888c'),
  steel = rgb('a8b6ae'),
  purple = rgb('777590'),
  red = rgb('a87465');
const tint = ['728f98', '73969e', '859ea0', '6c8e92', '819ca5'].map(rgb);
function B(out, slot, x, z, y, w, d, h, c) {
  box(out, slot, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function hull(out, detail) {
  B(out, 'base', 0, 0, -0.48, 125, 95, 1.06, gray);
  B(out, 'wall', 0, -7.45, 0.57, 120.8, 74.53, 12.75, pale);
  B(out, 'roof', 0, -7.45, 13.08, 121.5, 75.16, 0.41, gray);
  B(out, 'wall', 30.88, -21.54, 12.95, 57.8, 42.9, 4.34, light);
  B(out, 'roof', 30.88, -21.54, 17.23, 58.45, 43.49, 0.27, gray);
  B(out, 'wall', -22.65, 29.8, 0.53, 46.7, 21.6, 7.86, purple);
  B(out, 'roof', -22.65, 29.8, 8.34, 48.05, 22.36, 0.45, gray);
  B(out, 'glass', -21.64, 40.63, 1.03, 29.6, 0.19, 4.57, dark);
  B(out, 'wall', -21.64, 41.8, 5.61, 31.7, 6.8, 0.58, purple);
  for (const x of [-35.3, -26.17, -17.27, -8.77]) {
    B(out, 'trim', x, 44.43, 0.5, 0.55, 0.59, 5.4, red);
    if (detail) B(out, 'glass', x, 40.75, 1.12, 0.085, 0.11, 4.33, steel);
  }
  if (detail)
    for (const x of [-49, -27, -5.8, 16, 37.8, 57]) {
      B(out, 'glass', x, 29.89, 2.3, 12.6, 0.16, 5.08, dark);
      B(out, 'wall', x, 30.06, 7.18, 13.1, 0.23, 0.29, light);
    }
}
function shell(out, detail) {
  const ringN = [12, 18, 24, 32][detail];
  const profile = [
    [7.1, 13.62, 1.3, 30.1, 23.9],
    [9.8, 15.2, 1.7, 31.6, 24.3],
    [12.44, 18.59, 2.51, 29.8, 20.6],
    [16.14, 21.75, 3.48, 24.48, 15.91],
    [21.8, 23.15, 4.77, 16.2, 10.9],
    [29.7, 24.12, 4.22, 7.8, 4.9],
    [34.5, 24.384, 3.37, 0.42, 0.37],
  ];
  const rings = profile.map(([x, y, z, a, b]) =>
    radialRing(y, a, b, ringN).map(([u, v, w], j) => {
      const swell = 1 + 0.09 * Math.sin((j * Math.PI * 4) / ringN);
      return [x + u * swell, v, z + w * swell];
    }),
  );
  loft(
    out,
    'trim',
    [radialRing(12.68, 30, 23.9, ringN).map(([x, y, z]) => [x + 7.1, y, z + 1.3]), rings[0]],
    steel,
  );
  function tri(a, b, c, color) {
    out.addTriangle(
      'glass',
      'palette:#7a9da0',
      [a, b, c],
      normalFor(a, b, c),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
  }
  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < ringN; i++) {
      const j = (i + 1) % ringN,
        a = rings[r][i],
        b = rings[r][j],
        c = rings[r + 1][i],
        d = rings[r + 1][j];
      tri(a, b, c, tint[(r + i) % 5]);
      tri(b, d, c, tint[(r + i + 2) % 5]);
      if (detail > 1 || (detail && i % 2 === 0))
        beam(out, 'trim', a, c, detail > 1 ? 0.116 : 0.2, detail > 1 ? 0.134 : 0.21, steel);
    }
    if (detail > 0 || r % 3 === 0) beamPath(out, 'trim', rings[r], 0.119, 0.15, steel, true);
  }
  const round = rings.at(-1);
  for (let i = 0; i < ringN; i++)
    tri(round[i], round[(i + 1) % ringN], [34.5, 24.384, 3.37], tint[i % 5]);
}
function build(out, detail) {
  hull(out, detail);
  shell(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
