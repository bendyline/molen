import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  seams: { slot: 'trim', graph: 'concrete_plain', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  shade: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.95 },
};
const white = rgb('c4bbae'),
  pale = rgb('d3cbba'),
  rim = rgb('aaa094');
const base = rgb('ada69a'),
  shadow = rgb('5e5c52'),
  steel = rgb('888780');

function ringCap(out, y, r, n) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    tri(
      out,
      'roof',
      [0, y, 0],
      [r * Math.cos(b), y, r * Math.sin(b)],
      [r * Math.cos(a), y, r * Math.sin(a)],
      rim,
    );
  }
}
function tank(out, level) {
  const facets = level === 2 ? 64 : level === 1 ? 32 : 16;
  const shape = [
    [0, 2.39, 2.39],
    [0.43, 2.39, 2.39, 'concrete', base],
    [1.17, 2.13, 2.13, 'concrete', white],
    [15.01, 2.02, 2.02, 'concrete', white],
    [17.32, 2.16, 2.16, 'concrete', white],
    [18.46, 2.55, 2.55, 'concrete', pale],
    [20.2, 3.64, 3.64, 'concrete', white],
    [21.78, 5.17, 5.17, 'concrete', white],
    [23.45, 6.8, 6.8, 'concrete', pale],
    [24.7, 7.14, 7.14, 'concrete', white],
    [26.2, 7.14, 7.14, 'concrete', white],
    [26.57, 7.3, 7.3, 'seams', rim],
    [26.88, 7.31, 7.31, 'seams', pale],
    [27, 7.16, 7.16, 'roof', rim],
  ];
  profile(
    out,
    level ? shape : shape.filter((_, i) => [0, 1, 2, 4, 5, 7, 8, 10, 13].includes(i)),
    facets,
  );
  ringCap(out, 27, 7.16, facets);
  if (level) {
    const number = level === 2 ? 36 : 20;
    const p = (a, r, y) => [r * Math.cos(a), y, r * Math.sin(a)];
    const curve = [
      [18.51, 2.6],
      [20.26, 3.72],
      [21.85, 5.25],
      [23.48, 6.85],
      [24.74, 7.19],
      [26.25, 7.19],
    ];
    for (let i = 0; i < number; i++) {
      const a = (i * 2 * Math.PI) / number;
      const half = 0.0064;
      for (let j = 1; j < curve.length; j++) {
        const [y0, r0] = curve[j - 1],
          [y1, r1] = curve[j];
        quad4(
          out,
          'seams',
          p(a + half, r0, y0),
          p(a - half, r0, y0),
          p(a - half, r1, y1),
          p(a + half, r1, y1),
          rim,
        );
      }
    }
    box(out, 'shade', [-0.54, 0.31, 2.136], [0.54, 2.67, 2.196], shadow);
    box(out, 'seams', [-0.68, 2.66, 2.1], [0.68, 2.81, 2.21], pale);
    box(out, 'metal', [-0.63, 0.33, 2.185], [-0.57, 2.59, 2.23], steel);
    box(out, 'metal', [0.57, 0.33, 2.185], [0.63, 2.59, 2.23], steel);
  }
}
export const buildMaster = (out) => tank(out, 2);
export const buildDistrict = (out) => tank(out, 1);
export const buildSkyline = (out) => tank(out, 0);
