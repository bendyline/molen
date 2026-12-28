import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** A single waterfall-louvered tower in the Zendai Himalayas development. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86, metallic: 0 },
  fin: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.51, metallic: 0.21 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.84, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#526b78',
    name: 'slate blue facade glass',
    roughness: 0.26,
    metallic: 0.15,
  },
  planting: {
    slot: 'foundation',
    localRef: 'palette:#73835b',
    name: 'planted office terrace',
    roughness: 0.93,
    metallic: 0,
  },
};
const white = [0.83, 0.84, 0.82];
const pale = [0.73, 0.76, 0.75];
const zinc = [0.49, 0.52, 0.5];
const dark = [0.15, 0.21, 0.25];
const blues = [
  [0.26, 0.35, 0.39],
  [0.28, 0.38, 0.43],
  [0.3, 0.4, 0.45],
  [0.31, 0.39, 0.43],
];
const outline = [
  [-1, -0.43],
  [-0.94, 0.4],
  [-0.65, 0.85],
  [-0.17, 1],
  [0.43, 0.93],
  [0.82, 0.68],
  [1, 0.23],
  [0.89, -0.46],
  [0.45, -0.91],
  [-0.38, -1],
];

function lerp(a, b, t) {
  return a.map((value, i) => value + (b[i] - value) * t);
}
function face(out, surface, points, color) {
  quad(out, surface, points, normalFor(...points.slice(0, 3)), color);
}
function ring(t) {
  const fall = Math.max(0, t - 0.36);
  const w = 28.3 + 4.1 * Math.sin(t * 5.4) - fall * 13.4;
  const d = 18.2 + 1.5 * Math.sin(t * 4.8) - fall * 6.1;
  const shift = -3.4 * Math.sin(t * 5.3) + 7.1 * t;
  return outline.map(([u, v], i) => [
    u * w + shift + (i === 1 || i === 7 ? 2.3 : 0) * Math.sin(t * Math.PI),
    4 + 116 * t,
    v * d + 2.6 * Math.sin(3.1 * t) + u * Math.sin(t * 3.6) * 4.1,
  ]);
}

function facade(out, detail) {
  const rows = { master: 28, district: 13, skyline: 6 }[detail];
  const panes = { master: 8, district: 5, skyline: 2 }[detail];
  const rings = Array.from({ length: rows + 1 }, (_, j) => ring(j / rows));
  for (let j = 1; j < rings.length; j++) {
    for (let i = 0; i < outline.length; i++) {
      const k = (i + 1) % outline.length;
      const [a, b, c, d] = [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]];
      const recess = i === 4 && j / rows > 0.24 && j / rows < 0.43;
      for (let col = 0; col < panes; col++) {
        const lo = col / panes,
          hi = (col + 1) / panes;
        const shade = recess ? dark : blues[(i + j + 2 * col) % blues.length];
        face(out, 'glass', [lerp(a, b, lo), lerp(a, b, hi), lerp(d, c, hi), lerp(d, c, lo)], shade);
      }
      const finCount = { master: 5, district: 3, skyline: 1 }[detail];
      const normal = normalFor(a, b, c);
      const uOffset = 0.074 * Math.sin(i * 0.79 + (5.9 * (j - 1)) / rows);
      const vOffset = 0.074 * Math.sin(i * 0.79 + (5.9 * j) / rows);
      for (let col = 0; col < finCount; col++) {
        const axis = (col + 1) / (finCount + 1);
        const band = (detail === 'skyline' ? 0.14 : 0.055) * (1.13 - (0.33 * j) / rows);
        const shift = (point) =>
          point.map(
            (value, m) => value + normal[m] * (0.3 + 0.34 * Math.sin((j / rows) * Math.PI)),
          );
        face(
          out,
          'fin',
          [
            shift(lerp(a, b, axis + uOffset - band)),
            shift(lerp(a, b, axis + uOffset + band)),
            shift(lerp(d, c, axis + vOffset + band)),
            shift(lerp(d, c, axis + vOffset - band)),
          ],
          col % 4 === 0 ? white : pale,
        );
      }
    }
  }
  const crown = rings.at(-1);
  out.addConvexPolygon(
    'roof',
    'palette:#ffffff',
    crown,
    normalFor(...crown.slice(0, 3)),
    (v) => [v[0], v[2]],
    zinc,
  );
}

function base(out, detail) {
  const sides = detail === 'skyline' ? 10 : 22;
  loft(out, 'base', [radialRing(0, 35, 26, sides), radialRing(0.56, 35, 26, sides)], zinc);
  loft(out, 'wall', [radialRing(0.54, 24, 16.5, sides), radialRing(4.23, 26.5, 17.7, sides)], pale);
  box(out, 'glass', [-15, 0.59, 14.7], [15, 7.55, 19], dark);
  box(out, 'fin', [-17, 7.4, 14.4], [17.2, 8.22, 22.8], pale);
  if (detail === 'skyline') return;
  for (const x of [-12, -6, 0, 6, 12])
    box(out, 'fin', [x - 0.19, 0.58, 19.01], [x + 0.22, 7.59, 19.37], pale);
  for (const [x, y, z] of [
    [17, 30.1, 16.4],
    [-17, 41.3, 14.7],
  ]) {
    const center = [x, z];
    loft(
      out,
      'wall',
      [radialRing(y, 12, 9, 16, center), radialRing(y + 0.94, 14, 9.7, 16, center)],
      white,
    );
    loft(
      out,
      'planting',
      [radialRing(y + 0.91, 11.7, 8.1, 16, center), radialRing(y + 1.62, 11.7, 8.1, 16, center)],
      [0.35, 0.44, 0.26],
    );
  }
}
function build(out, detail) {
  base(out, detail);
  facade(out, detail);
}
export const buildModel = outward((out) => build(out, 'master'), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
