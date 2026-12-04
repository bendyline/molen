import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.82 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6e8d89',
    name: 'Blue-green opera glazing and sphere',
    roughness: 0.44,
  },
};
const stone = rgb('b4ad9c'),
  pale = rgb('c5bda7'),
  limestone = rgb('d3cbb5'),
  gray = rgb('9aa79e'),
  glass = rgb('6c8583'),
  blue = rgb('6a8591'),
  green = rgb('617f79'),
  shadow = rgb('a4b1a2');
const shades = ['617e77', '66837d', '729289', '617e7a', '708a81'].map(rgb);
function B(out, s, x, y, z, w, h, d, c) {
  box(out, s, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function face(out, s, p, tint) {
  quad(out, s, p, normalFor(p[0], p[1], p[2]), tint);
}
function arch(out, x, y, z, w, h, detail) {
  const n = detail ? 10 : 5,
    spring = y + h - w / 2;
  const curve = Array.from({ length: n + 1 }, (_, i) => {
    const a = (Math.PI * i) / n;
    return [x + (w * Math.cos(a)) / 2, spring + (w * Math.sin(a)) / 2, z];
  });
  B(out, 'glass', x, y, z, w, h - w / 2, 0.133, glass);
  for (let i = 0; i < n; i++) {
    const a = curve[i],
      b = curve[i + 1],
      c = [x, spring, z];
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      [c, a, b],
      normalFor(c, a, b),
      [
        [0.5, 0],
        [0, 1],
        [1, 1],
      ],
      glass,
    );
  }
  if (detail > 1)
    beamPath(out, 'trim', [[x + w / 2, y, z], ...curve, [x - w / 2, y, z]], 0.1, 0.19, shadow);
}
function hall(out, detail) {
  B(out, 'base', 0, -0.42, -6.72, 182.2, 0.95, 124.38, stone);
  B(out, 'wall', -26.25, 0.53, -7.73, 113.0, 21.15, 88.2, pale);
  B(out, 'roof', -26.25, 20.88, -7.73, 114.38, 0.68, 90.11, gray);
  B(out, 'wall', -54.82, 0.52, -23.45, 60.2, 29.04, 62.8, limestone);
  B(out, 'roof', -54.82, 29.02, -23.45, 61.45, 0.62, 63.81, gray);
  B(out, 'wall', 53.8, 0.53, -21.85, 62.52, 23.29, 65.26, limestone);
  B(out, 'roof', 53.8, 23.49, -21.85, 63.47, 0.62, 66.22, gray);
  const n = detail > 1 ? 28 : detail ? 18 : 12;
  const curve = (y, w, d) => radialRing(y, w, d, n, [42.8, 13.4]);
  loft(out, 'wall', [curve(0.61, 42.91, 32.54), curve(6.89, 42.78, 32.4)], limestone);
  loft(out, 'glass', [curve(6.74, 42.65, 32.2), curve(26.65, 42.39, 31.81)], blue);
  loft(out, 'roof', [curve(26.45, 42.86, 32.4), curve(27.42, 42.03, 31.92)], gray);
  for (const y of [9.31, 15.67, 22.08])
    loft(out, 'trim', [curve(y, 42.71, 32.48), curve(y + 0.26, 42.71, 32.48)], shadow, {
      cap: false,
    });
  if (detail)
    for (const [x, , z] of curve(0, 42.63, 32.23).filter((_, i) => detail > 1 || i % 2 === 0))
      B(out, 'trim', x, 6.91, z, 0.12, 19.54, 0.14, shadow);
  B(out, 'glass', -41.3, 8.4, 36.5, 74.23, 11.52, 0.22, glass);
  B(out, 'trim', -41.1, 13.69, 36.62, 76.3, 0.39, 0.54, shadow);
  const bays = detail > 1 ? 12 : detail ? 8 : 5;
  for (let i = 0; i < bays; i++) {
    const x = -78.12 + ((i + 0.5) * 75.0) / bays;
    arch(out, x, 0.94, 36.58, 3.9, 6.2, detail);
    B(out, 'wall', x - 36 / bays, 5.4, 36.65, 0.32, 15.41, 0.32, limestone);
  }
}
function globe(out, detail) {
  const center = [-21.6, 10.68];
  for (const x of [-10.34, 10.34])
    for (const z of [-8.6, 8.6]) {
      B(out, 'wall', center[0] + x, 18.52, center[1] + z, 3.47, 41.48, 3.96, limestone);
    }
  for (const z of [-8.61, 8.61])
    B(out, 'wall', center[0], 55.59, center[1] + z, 22.08, 4.41, 3.47, pale);
  for (const x of [-10.3, 10.3])
    B(out, 'wall', center[0] + x, 55.59, center[1], 3.48, 4.41, 17.43, pale);
  for (const z of [-8.6, 8.6]) {
    B(out, 'wall', center[0], 30.95, center[1] + z, 22.21, 2.38, 3.9, limestone);
    for (const x of [-1, 1])
      beam(
        out,
        'trim',
        [center[0] + 10.34 * x, 54.38, center[1] + z],
        [center[0] + 4.25 * x, 48.98, center[1] + z * 0.41],
        0.36,
        0.43,
        shadow,
      );
  }
  const sectors = [10, 16, 24, 30][detail],
    rows = [7, 10, 14, 17][detail];
  const sphere = Array.from({ length: rows + 1 }, (_, i) => {
    const a = -0.484 * Math.PI + (i * 0.968 * Math.PI) / rows;
    return radialRing(
      43.86 + 8.6 * Math.sin(a),
      8.6 * Math.cos(a),
      8.6 * Math.cos(a),
      sectors,
      center,
    );
  });
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < sectors; i++) {
      const j = (i + 1) % sectors;
      face(
        out,
        'glass',
        [sphere[r][i], sphere[r][j], sphere[r + 1][j], sphere[r + 1][i]],
        shades[(r + i) % 5],
      );
    }
  }
  for (const [i, reverse] of [
    [0, true],
    [rows, false],
  ]) {
    const ring = sphere[i],
      y = ring[0][1],
      centerPoint = [center[0], y, center[1]];
    for (let j = 0; j < sectors; j++) {
      const a = ring[j],
        b = ring[(j + 1) % sectors],
        p = reverse ? [centerPoint, b, a] : [centerPoint, a, b];
      out.addTriangle(
        'glass',
        'palette:#ffffff',
        p,
        normalFor(p[0], p[1], p[2]),
        [
          [0.5, 0.5],
          [0, 0],
          [1, 0],
        ],
        green,
      );
    }
  }
  if (detail > 1) {
    for (let i = 0; i < sectors; i += 3)
      beamPath(
        out,
        'trim',
        sphere.map((row) => row[i]),
        0.073,
        0.09,
        shadow,
      );
  }
}
function build(out, detail) {
  hall(out, detail);
  globe(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
