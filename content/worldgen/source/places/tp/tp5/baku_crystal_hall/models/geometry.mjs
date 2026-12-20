import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8 },
  skin: { slot: 'wall', graph: 'metal_painted', roughness: 0.72 },
  edge: { slot: 'trim', graph: 'metal_standing_seam', roughness: 0.71 },
  glass: {
    slot: 'window',
    localRef: 'palette:#626e71',
    name: 'Recessed arena glazing',
    roughness: 0.55,
  },
};
const gray = rgb('aaaead'),
  roof = rgb('939c9e'),
  edge = rgb('bec9c8'),
  glass = rgb('637476'),
  door = rgb('9d655a');
const tints = ['a0a9ac', 'b2bdbe', 'cbd1cc', 'b6bcb6', '909da3', '8c979c'].map(rgb);
function profile(y, rx, rz, n, wave = 0, phase = 0) {
  return radialRing(y, 1, 1, n, [0, 0], phase).map(([x, h, z], i) => {
    const broad = (u) => Math.sign(u) * Math.pow(Math.abs(u), 0.58);
    const ripple = Math.sin(i * 1.94);
    return [broad(x) * (rx + wave * ripple), h, broad(z) * (rz + wave * ripple)];
  });
}
function triangle(out, a, b, c, color) {
  out.addTriangle(
    'skin',
    'palette:#ffffff',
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
function build(out, detail) {
  const n = [16, 24, 32, 40][detail];
  const phase = Math.PI / n;
  loft(
    out,
    'base',
    [profile(-0.44, 94, 77, n, 0, phase), profile(0.62, 94, 77, n, 0, phase)],
    gray,
  );
  loft(
    out,
    'glass',
    [profile(0.58, 89, 72, n, 0, phase), profile(13.3, 89, 72, n, 0, phase)],
    glass,
  );
  const start = profile(6.3, 96.3, 75.8, n, 3.1, phase).map(([x, y, z], i) => [
    x,
    y + (i % 3 === 0 ? 4.42 : 0),
    z,
  ]);
  const upper = profile(23.36, 100, 82.3, n, 2.3, phase).map(([x, y, z], i) => [
    x,
    y + (i % 4 === 0 ? 1.64 : 0),
    z,
  ]);
  const panel = profile(16.04, 98.6, 80.5, n, 1.8).map(([x, y, z], i) => [
    x,
    y + (i % 2 ? 2.55 : -1.83),
    z,
  ]);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    triangle(out, start[i], start[j], panel[i], tints[(i + 1) % 6]);
    triangle(out, start[j], panel[j], panel[i], tints[(i + 4) % 6]);
    triangle(out, panel[i], panel[j], upper[i], tints[(i + 2) % 6]);
    triangle(out, panel[j], upper[j], upper[i], tints[(i + 3) % 6]);
    if (detail) {
      beam(out, 'edge', start[i], panel[i], 0.24, 0.32, edge);
      beam(out, 'edge', panel[i], upper[j], 0.24, 0.32, edge);
    }
  }
  loft(
    out,
    'roof',
    [upper, profile(24.15, 83, 66, n, 0, phase), profile(24.52, 56, 43, n, 0, phase)],
    roof,
  );
  for (const sign of [-1, 1]) {
    for (const x of [-48, -23, 0, 23, 48]) {
      box(
        out,
        'skin',
        [x - 4.6, 0.55, sign * 71.4 - 0.27],
        [x + 4.6, 5.2, sign * 71.4 + 0.27],
        door,
      );
      if (detail > 1)
        box(
          out,
          'glass',
          [x - 3.9, 0.58, sign * 71.4 - 0.31],
          [x + 3.9, 4.56, sign * 71.4 + 0.31],
          glass,
        );
    }
  }
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = (out) => build(out, 3);
