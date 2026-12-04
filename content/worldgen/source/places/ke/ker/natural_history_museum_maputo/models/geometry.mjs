import {
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6d796f',
    name: 'Museum lancet windows',
    roughness: 0.63,
  },
};
const stone = rgb('b6aa92'),
  plaster = rgb('cdc5aa'),
  cream = rgb('d3cab0'),
  dark = rgb('68766b'),
  clay = rgb('9c8270');
function B(out, s, x, y, z, w, h, d, c) {
  box(out, s, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function tip(out, x, z, y, h, r, detail) {
  const n = detail ? 8 : 4;
  const ring = (y, k) => radialRing(y, r * k, r * k, n, [x, z], Math.PI / 4);
  loft(out, 'trim', [ring(y, 1), ring(y + h * 0.25, 0.9), ring(y + h, 0.14)], cream);
}
function peaked(out, x, y, z, w, h, detail) {
  const shape = [
    [-w / 2, 0],
    [-w / 2, h * 0.57],
    [-w * 0.37, h * 0.76],
    [0, h],
    [w * 0.37, h * 0.76],
    [w / 2, h * 0.57],
    [w / 2, 0],
  ];
  const pts = shape.map(([dx, dy]) => [x + dx, y + dy, z]);
  const center = [x, y + h * 0.4, z];
  for (let i = pts.length - 1; i >= 0; i--) {
    const a = pts[i],
      b = pts[(i + pts.length - 1) % pts.length];
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      [center, a, b],
      normalFor(center, a, b),
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      dark,
    );
  }
  if (detail)
    beamPath(
      out,
      'trim',
      pts.map((p) => [p[0], p[1], p[2] + 0.11]),
      w > 4 ? 0.42 : 0.16,
      0.21,
      cream,
    );
}
function build(out, detail) {
  B(out, 'base', 0, -0.42, 0, 58.1, 1.22, 41.3, stone);
  B(out, 'wall', 0, 0.77, -2.9, 54.7, 12.85, 31.15, plaster);
  const roof = (y, w, d) => chamferedRectangle(0, y, -2.87, w, d, 0.28);
  loft(out, 'roof', [roof(13.38, 55.7, 32.2), roof(17.51, 50.3, 3.07)], clay);
  B(out, 'trim', 0, 12.5, 12.82, 55.1, 0.65, 0.63, cream);
  B(out, 'trim', 0, 15.1, 12.92, 55.5, 0.83, 0.71, cream);
  B(out, 'wall', 0, 0.74, 13.51, 15.64, 16.25, 7.2, cream);
  B(out, 'trim', 0, 15.55, 17.24, 16.53, 0.91, 0.91, cream);
  B(out, 'wall', 0, 16.2, 14.64, 10.61, 3.54, 4.3, plaster);
  tip(out, 0, 17.03, 19.66, 1.34, 0.69, detail);
  for (const x of [-26, -19.5, -8, 8, 19.5, 26]) {
    B(out, 'trim', x, 0.78, 13.39, 1.07, 14.76, 1.09, cream);
    tip(out, x, 13.39, 15.1, 3.81, 0.87, detail);
  }
  const crenels = detail ? 17 : 9;
  for (let i = 0; i < crenels; i++) {
    const x = -25.8 + (51.6 * i) / (crenels - 1);
    if (Math.abs(x) > 8.6) B(out, 'trim', x, 15.38, 12.86, 0.94, 1.31, 0.77, cream);
  }
  for (const side of [-1, 1]) {
    for (const x of [10.8, 14.63, 18.45, 22.29]) {
      peaked(out, x * side, 4.72, 12.72, 2.31, 6.32, detail);
      if (detail > 1) B(out, 'trim', x * side, 4.4, 12.83, 2.59, 0.25, 0.39, cream);
    }
    for (const z of [-14.24, -8.12, -2, 4.12]) {
      B(out, 'glass', side * 27.39, 4.52, z, 0.16, 5.08, 2.23, dark);
      if (detail) B(out, 'trim', side * 27.55, 4.28, z, 0.27, 0.24, 2.45, cream);
    }
  }
  peaked(out, 0, 2.64, 17.15, 6.67, 10.28, Math.max(1, detail));
  const count = detail ? 8 : 5;
  for (let i = 0; i < count; i++)
    B(
      out,
      'base',
      0,
      0.52,
      17.08 + 0.48 * i,
      17.22 + 0.33 * i,
      2.31 - (i * 1.88) / (count - 1),
      0.51,
      stone,
    );
  for (const side of [-1, 1]) {
    B(out, 'trim', side * 9.9, 0.6, 18.48, 1.18, 0.94, 4.14, cream);
    B(out, 'trim', side * 9.9, 1.51, 20.42, 1.41, 0.81, 0.88, cream);
  }
  if (detail) {
    for (const x of [-20, -13.8, -7.4, 0, 7.4, 13.8, 20])
      B(out, 'glass', x, 4.7, -18.53, 2.15, 5.28, 0.18, dark);
    for (const x of [-6, -3, 3, 6]) tip(out, x, 17.19, 16.55, 2.72, 0.5, detail);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
