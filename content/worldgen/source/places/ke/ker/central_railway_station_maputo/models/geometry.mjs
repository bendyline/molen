import {
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.83 },
  cream: { slot: 'trim', graph: 'tile_ceramic', roughness: 0.8 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.77 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  glass: { slot: 'window', localRef: 'palette:#667572', name: 'Station glazing', roughness: 0.56 },
};
const sandstone = rgb('afa899'),
  green = rgb('aabca4'),
  lightGreen = rgb('b5c6aa'),
  white = rgb('d0cbb4'),
  copper = rgb('808e7f'),
  oxide = rgb('746f63'),
  dark = rgb('626f69'),
  glass = rgb('70827c');
function B(out, s, x, y, z, w, h, d, c) {
  box(out, s, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function dome(out, x, z, y, r, h, detail) {
  const ring = (dy, k) => radialRing(y + dy * h, r * k, r * k, detail > 1 ? 18 : 10, [x, z]);
  loft(
    out,
    'roof',
    [ring(0, 1), ring(0.29, 0.93), ring(0.58, 0.77), ring(0.83, 0.51), ring(1, 0.115)],
    copper,
  );
}
function canopy(out, detail) {
  const span = detail > 1 ? 10 : 6;
  const curve = (z) =>
    Array.from({ length: span + 1 }, (_, i) => {
      const a = (Math.PI * i) / span;
      return [17.3 * Math.cos(a), 9.4 + 5.62 * Math.sin(a), z];
    });
  const back = curve(-53),
    front = curve(-6.75);
  for (let i = 0; i < span; i++) {
    const p = [back[i], back[i + 1], front[i + 1], front[i]];
    quad(out, 'roof', p, normalFor(p[0], p[1], p[2]), oxide);
  }
  for (const z of detail ? [-49, -40, -31, -22, -10.3] : [-49, -11]) {
    for (const x of [-17.05, 17.05]) B(out, 'metal', x, 0.26, z, 0.52, 9.45, 0.5, copper);
    if (detail) beamPath(out, 'metal', curve(z), 0.16, 0.22, copper);
  }
}
function front(out, detail) {
  B(out, 'base', 0, -0.45, -11, 130.4, 0.94, 88.5, sandstone);
  B(out, 'wall', 0, 0.45, 5.1, 128.1, 16.83, 24.59, green);
  B(out, 'roof', 0, 17.08, 4.91, 129.25, 1.55, 25.72, oxide);
  B(out, 'cream', 0, 8.15, 17.4, 129.1, 0.42, 0.49, white);
  B(out, 'cream', 0, 16.34, 17.52, 129.77, 0.71, 0.62, white);
  for (const side of [-1, 1]) {
    B(out, 'wall', 55 * side, 0.45, 9.32, 18.6, 22.21, 22.56, green);
    B(out, 'cream', 55 * side, 20.85, 9.32, 19.23, 1.07, 23.43, white);
    dome(out, 55 * side, 9.32, 22.22, 7.8, 5.85, detail);
    const bays = detail ? [18.1, 24.2, 30.3, 36.4, 42.5, 49.1, 55.1, 61.2] : [20, 31, 42, 55];
    for (const x of bays) {
      const z = x > 46 ? 20.72 : 17.44;
      for (const y of [2.37, 10.34]) {
        B(out, 'glass', x * side, y, z, 2.73, 4.7, 0.18, glass);
        if (detail) B(out, 'cream', x * side, y + 4.61, z + 0.12, 3.16, 0.27, 0.31, white);
        if (detail > 1) B(out, 'cream', (x + 1.91) * side, y, z + 0.04, 0.32, 4.6, 0.31, white);
      }
    }
  }
  B(out, 'wall', 0, 0.44, 9.46, 34.8, 25.75, 28.33, lightGreen);
  B(out, 'cream', 0, 23.65, 9.46, 35.76, 0.89, 29.18, white);
  B(out, 'wall', 0, 25.19, 9.46, 23.4, 9.13, 24.47, green);
  B(out, 'cream', 0, 32.51, 9.46, 24.78, 0.83, 25.05, white);
  dome(out, 0, 9.46, 33.02, 11.66, 15.29, detail);
  B(out, 'metal', 0, 48.18, 9.46, 0.45, 2.82, 0.51, copper);
  const z = 23.65;
  const arch = Array.from({ length: detail ? 13 : 7 }, (_, i) => {
    const a = (Math.PI * i) / (detail ? 12 : 6);
    return [6.08 * Math.cos(a), 12.5 + 6.08 * Math.sin(a), z];
  });
  const trim = [[-6.08, 0.7, z], ...[...arch].reverse(), [6.08, 0.7, z]];
  beamPath(out, 'cream', trim, 0.62, 0.8, white);
  B(out, 'glass', 0, 0.67, z + 0.044, 11.88, 11.92, 0.2, dark);
  for (let i = 0; i < arch.length - 1; i++) {
    const c = [0, 12.49, z + 0.06],
      a = [...arch[i]],
      b = [...arch[i + 1]];
    a[2] += 0.06;
    b[2] += 0.06;
    out.addTriangle(
      'glass',
      'palette:#ffffff',
      [c, a, b],
      normalFor(c, a, b),
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      glass,
    );
  }
  for (const x of [-14.45, -10.7, 10.7, 14.45])
    B(out, 'cream', x, 0.53, z, 0.86, 21.17, 0.77, white);
  B(out, 'cream', 0, 20.11, z, 5.48, 4.12, 0.41, white);
  const clock = Array.from({ length: detail ? 18 : 10 }, (_, i) => {
    const a = (2 * Math.PI * i) / (detail ? 18 : 10);
    return [1.69 * Math.cos(a), 22.26 + 1.69 * Math.sin(a), z + 0.25];
  });
  for (let i = 0; i < clock.length; i++) {
    const c = [0, 22.26, z + 0.25],
      a = clock[i],
      b = clock[(i + 1) % clock.length];
    out.addTriangle(
      'cream',
      'palette:#ffffff',
      [c, a, b],
      normalFor(c, a, b),
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      sandstone,
    );
  }
  beamPath(
    out,
    'metal',
    [
      [-0.57, 22.89, z + 0.32],
      [0, 22.26, z + 0.32],
      [0.76, 22.63, z + 0.32],
    ],
    0.11,
    0.09,
    dark,
  );
}
function build(out, detail) {
  front(out, detail);
  canopy(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
