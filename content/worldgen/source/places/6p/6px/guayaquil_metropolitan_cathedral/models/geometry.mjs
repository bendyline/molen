import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Stained glass and shaded openings',
    roughness: 0.64,
  },
};
const sandstone = rgb('c7ae7d'),
  light = rgb('d0bb94'),
  copper = rgb('856857'),
  gray = rgb('7b7667'),
  deep = rgb('5b5953'),
  window = rgb('687b7a'),
  stone = rgb('a29986');
function B(out, slot, x, z, y, w, d, h, c) {
  box(out, slot, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function pointed(out, x, z, y, w, h, detail) {
  B(out, 'glass', x, z, y, w, 0.17, h * 0.7, deep);
  if (!detail) return;
  const path = [
    [-w * 0.5, 0],
    [-w * 0.5, 0.7],
    [-w * 0.33, 0.91],
    [0, 1],
    [w * 0.33, 0.91],
    [w * 0.5, 0.7],
    [w * 0.5, 0],
  ];
  beamPath(
    out,
    'trim',
    path.map(([u, v]) => [x + u, y + h * v, z + 0.11]),
    0.24,
    0.24,
    light,
  );
  B(out, 'glass', x, z + 0.05, y + h * 0.62, w * 0.56, 0.18, h * 0.23, window);
}
function spire(out, x, detail) {
  const z = 33;
  B(out, 'wall', x, z, 0.74, 10.9, 13.1, 42.8, sandstone);
  const bands = detail ? [10.26, 19.4, 29.2, 40.85] : [19.4, 40.85];
  for (const y of bands) B(out, 'trim', x, z, y, 11.31, 13.56, 0.82, light);
  for (const dx of [-4.82, 4.82]) {
    B(out, 'trim', x + dx, z + 6.34, 1.08, 0.94, 1.28, 41.27, light);
    if (detail)
      for (const p of [-4.9, 4.9]) B(out, 'trim', x + dx, z + p, 41.48, 1.35, 1.65, 4.92, light);
  }
  const roofRing = (h, w, d) => chamferedRectangle(x, h, z, w, d, 0.36);
  loft(out, 'wall', [roofRing(42.91, 10.75, 12.8), roofRing(46.2, 8.4, 9.6)], sandstone);
  loft(
    out,
    'roof',
    [roofRing(45.8, 8.55, 9.7), roofRing(49.6, 6.45, 7.1), roofRing(67.01, 0.47, 0.55)],
    gray,
  );
  B(out, 'metal', x, z, 66.55, 0.31, 0.34, 3.45, gray);
  B(out, 'metal', x, z, 68.72, 2.07, 0.28, 0.33, gray);
  pointed(out, x, z + 6.56, 23.4, 2.4, 7.68, detail);
  if (detail) pointed(out, x, z + 6.56, 14.1, 2.43, 6.13, detail);
  const n = detail ? 14 : 6;
  const circle = Array.from({ length: n }, (_, i) => {
    const a = (i * Math.PI * 2) / n;
    return [x + 1.63 * Math.cos(a), 36.68 + 1.63 * Math.sin(a), z + 6.66];
  });
  for (let i = 0; i < n; i++) {
    const a = circle[i],
      b = circle[(i + 1) % n],
      c = [x, 36.68, z + 6.66];
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      [a, b, c],
      normalFor(a, b, c),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      light,
    );
  }
  if (detail) {
    beamPath(out, 'trim', circle, 0.25, 0.24, stone, true);
    beam(out, 'metal', [x, 36.68, z + 6.88], [x + 0.76, 37.47, z + 6.88], 0.12, 0.13, gray);
    beam(out, 'metal', [x, 36.68, z + 6.88], [x - 0.63, 37.01, z + 6.88], 0.1, 0.11, gray);
  }
}
function nave(out, detail) {
  B(out, 'base', 0, -0.1, -0.41, 44.3, 91, 1.16, stone);
  B(out, 'wall', 0, -5.9, 0.72, 34.4, 74, 24.1, sandstone);
  const ring = (h, w, d) => chamferedRectangle(0, h, -6, w, d, 0.26);
  loft(out, 'roof', [ring(24.64, 34.95, 75.57), ring(36.5, 0.95, 67.12)], copper);
  for (const sign of [-1, 1]) {
    const x = sign * 17.4;
    const n = detail ? 10 : 4;
    for (let i = 0; i < n; i++) {
      const z = -39 + ((i + 0.5) * 64) / n;
      B(out, 'trim', x, z, 0.74, 2, 2.1, 22.51, light);
      if (detail) B(out, 'glass', x, z + 2.05, 11.81, 0.26, 2.5, 8.65, window);
    }
  }
  B(out, 'wall', 0, 32, 0.73, 19, 14.72, 29.14, sandstone);
  loft(
    out,
    'wall',
    [
      chamferedRectangle(0, 29.63, 34, 17.9, 10.85, 0.18),
      chamferedRectangle(0, 43.08, 34, 1.58, 9.35, 0.18),
    ],
    sandstone,
  );
  const count = detail ? 18 : 8;
  const circ = Array.from({ length: count }, (_, i) => {
    const t = (i * Math.PI * 2) / count;
    return [4.24 * Math.cos(t), 23.45 + 4.24 * Math.sin(t), 39.5];
  });
  for (let i = 0; i < count; i++) {
    const a = circ[i],
      b = circ[(i + 1) % count],
      c = [0, 23.45, 39.5];
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      [a, b, c],
      normalFor(a, b, c),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      window,
    );
  }
  if (detail) {
    beamPath(out, 'trim', circ, 0.35, 0.31, light, true);
    for (let i = 0; i < count; i += 2)
      beam(out, 'trim', [0, 23.45, 39.64], circ[i], 0.19, 0.24, light);
  }
  for (const x of [-5.7, 0, 5.7])
    pointed(out, x, 39.55, 0.82, x === 0 ? 4.57 : 3.76, x === 0 ? 13 : 9.19, detail);
  for (let i = 0; i < 3; i++)
    B(out, 'base', 0, 41.15 + i * 0.86, -0.08, 16.75, 0.95, 0.83 - i * 0.24, stone);
}
function build(out, detail) {
  nave(out, detail);
  spire(out, -15.83, detail);
  spire(out, 15.83, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
