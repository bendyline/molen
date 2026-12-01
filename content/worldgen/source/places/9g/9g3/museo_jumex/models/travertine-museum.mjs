import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  walls: { slot: 'wall', graph: 'stone_travertine', roughness: 0.88, metallic: 0 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  roof: { slot: 'roof', graph: 'stone_travertine', roughness: 0.91, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_stainless', roughness: 0.66, metallic: 0.24 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.09 },
};
const pale = rgb('d5c9b6');
const light = rgb('e4dccc');
const oldStone = rgb('bab2a2');
const window = rgb('465d60');
const metal = rgb('8a9190');

function face(out, s, points, tint) {
  const normal = normalFor(...points);
  const uv = points.map(([x, y, z]) => [x + z, y]);
  if (points.length === 3) out.addTriangle(s, 'palette:#ffffff', points, normal, uv, tint);
  else out.addQuad(s, 'palette:#ffffff', points, normal, uv, tint);
}
function platform(out, surface, ring, y0, y1, tint) {
  const point = ([x, z], y) => [x, y, z];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    face(out, surface, [point(a, y0), point(a, y1), point(b, y1), point(b, y0)], tint);
  }
  for (let i = 2; i < ring.length; i++) {
    face(out, surface, [point(ring[0], y1), point(ring[i], y1), point(ring[i - 1], y1)], tint);
    face(out, surface, [point(ring[0], y0), point(ring[i - 1], y0), point(ring[i], y0)], tint);
  }
}
function taperedColumn(out, x, z, detail) {
  const n = detail > 0 ? 8 : 4;
  const rings = [
    [1.6, 0.72],
    [2.52, 0.77],
    [6.0, 1.12],
  ].map(([y, radius]) =>
    Array.from({ length: n }, (_, i) => {
      const a = (Math.PI * (i * 2 + 0.25)) / n;
      return [x + Math.cos(a) * radius, y, z + Math.sin(a) * radius];
    }),
  );
  for (let level = 1; level < rings.length; level++) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      face(
        out,
        'concrete',
        [rings[level - 1][i], rings[level][i], rings[level][j], rings[level - 1][j]],
        light,
      );
    }
  }
}
function galleryRoof(out, detail) {
  const widths = [6.0, 6.1, 6.05, 6.1, 5.35];
  let x = -15.25;
  const zStart = (xx) => -16.2 + (xx + 15.25) * 0.055;
  const zEnd = (xx) => 13.8 - (xx + 15.25) * 0.09;
  for (const width of widths) {
    const hi = x + width;
    const peak = 20.95;
    const eave = 17.7;
    const a = [x, peak, zStart(x)];
    const b = [x, peak, zEnd(x)];
    const c = [hi, eave, zEnd(hi)];
    const d = [hi, eave, zStart(hi)];
    face(out, 'roof', [a, b, c, d], pale);
    face(out, 'glass', [[x, eave, zStart(x)], [x, eave, zEnd(x)], b, a], window);
    face(out, 'walls', [[x, eave, zEnd(x)], c, b], light);
    face(out, 'walls', [[x, eave, zStart(x)], a, d], pale);
    if (detail > 0) {
      const start = zStart(x);
      const end = zEnd(x);
      for (let i = 1; i <= (detail === 2 ? 8 : 4); i++) {
        const z = start + (i * (end - start)) / (detail === 2 ? 9 : 5);
        B(out, 'trim', x - 0.035, eave, z, 0.08, peak - eave, 0.075, metal);
      }
    }
    x = hi;
  }
}
function build(out, detail) {
  platform(
    out,
    'concrete',
    [
      [-19.5, -18.5],
      [17.4, -17.6],
      [17.65, 11.6],
      [-12.8, 23.5],
      [-19.5, 18],
    ],
    0,
    1.61,
    oldStone,
  );
  for (let i = 0; i < 6; i++) {
    B(out, 'concrete', -4, i * 0.25, 20.75 - i * 0.51, 13.8 - i * 0.16, 0.25, 2.0, light);
  }
  B(out, 'glass', -0.6, 1.6, -1.4, 24, 4.32, 20, window);
  B(out, 'concrete', -7.7, 1.6, -12.4, 11.8, 4.4, 6.7, oldStone);
  for (const [x, z] of [
    [-14, -13],
    [-14, -5],
    [-14, 3],
    [-14, 10],
    [13.5, -11],
    [13.5, -3],
    [13.5, 5],
    [13.5, 9.8],
    [-8.3, -14],
    [-2.1, -14],
    [4.2, -13.7],
    [10.1, -12.8],
    [-8.7, 12],
    [4.8, 11.0],
  ])
    taperedColumn(out, x, z, detail);
  const gallery = [
    [-15.25, -16.2],
    [14.35, -14.57],
    [14.35, 11.13],
    [-15.25, 13.8],
  ];
  platform(out, 'walls', gallery, 6.48, 17.7, pale);
  platform(out, 'concrete', gallery, 5.86, 6.48, light);
  B(out, 'glass', -8.0, 9.97, 13.35, 9.8, 3.36, 0.161, window);
  B(out, 'glass', 8.0, 7.88, 11.8, 4.75, 2.64, 0.173, window);
  if (detail) {
    for (const x of [-11.2, -8.0, -4.85]) B(out, 'trim', x, 9.97, 13.45, 0.074, 3.37, 0.066, metal);
    for (let i = 0; i < 8; i++)
      B(out, 'trim', -10.6 + i * 2.85, 1.61, 8.73, 0.075, 4.28, 0.12, metal);
  }
  galleryRoof(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
