/** The Avenida Afonso Pena arts-center front, with pale blades over inset glass. */
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.73 },
  blade: { slot: 'trim', graph: 'metal_painted', roughness: 0.71 },
  glass: {
    slot: 'window',
    localRef: 'palette:#607478',
    name: 'Recessed lobby glazing',
    roughness: 0.46,
  },
};
const white = rgb('d9d9ce'),
  warm = rgb('c1c4b9'),
  pale = rgb('cbd0cb');
const roof = rgb('a4aeab'),
  base = rgb('a6a89a'),
  glass = rgb('62777a'),
  dark = rgb('475b60');
const teal = rgb('708589'),
  interior = rgb('697878'),
  steel = rgb('9ca7a7');
function frontFin(out, x, z, detail) {
  const f = (y, depth, w) => [
    [x - w, y, z],
    [x - w * 0.39, y, z + depth],
    [x + w * 0.46, y, z + depth],
    [x + w, y, z],
  ];
  const rings = [
    f(6.21, 0.31, 0.16),
    f(6.67, 1.09, 0.19),
    f(9.56, 1.64, 0.21),
    f(10.58, 1.73, 0.18),
  ];
  loft(out, 'blade', detail > 1 ? rings : [rings[0], rings.at(-1)], white);
}
function front(out, detail) {
  box(out, 'stone', [-50.8, -0.22, 18.4], [50.8, 0.46, 41.85], base);
  box(out, 'wall', [-48.1, 5.75, 17.86], [48.1, 10.77, 34.1], warm);
  box(out, 'wall', [-50.4, 10.57, 18], [50.28, 11.65, 37.56], white);
  box(out, 'roof', [-50.43, 11.6, 17.78], [50.31, 11.79, 37.62], roof);
  for (const [x0, x1, z] of [
    [-48.1, -17.8, 30.75],
    [-17.82, 15.6, 29.28],
    [15.62, 48.08, 30.6],
  ]) {
    box(out, 'glass', [x0, 0.44, z - 0.1], [x1, 5.73, z + 0.23], glass);
    if (!detail) continue;
    const n = [0, 11, 16, 23][detail];
    for (let i = 0; i < n; i++) {
      const w = (x1 - x0) / n,
        x = x0 + w * i;
      box(
        out,
        'glass',
        [x + 0.07, 0.55, z + 0.235],
        [x + w - 0.1, 5.64, z + 0.269],
        i % 5 === 1 ? teal : i % 4 === 3 ? dark : glass,
      );
      box(out, 'blade', [x - 0.041, 0.48, z + 0.28], [x + 0.041, 5.67, z + 0.37], steel);
    }
    for (const y of [2.69, 4.82])
      box(out, 'blade', [x0, y, z + 0.22], [x1, y + 0.09, z + 0.36], steel);
  }
  for (const x of [-48.0, -37.1, -23.2, -15.92, 15.87, 23.2, 36.4, 48.0]) {
    box(out, 'wall', [x - 0.23, 0.38, 33.37], [x + 0.23, 6.15, 34.02], pale);
  }
  const count = [16, 33, 63, 86][detail];
  for (let i = 0; i < count; i++) {
    const x = -47.8 + (95.6 * (i + 0.5)) / count;
    frontFin(out, x, 34.42, detail);
  }
  if (detail) {
    for (let i = 0; i < 3; i++) {
      box(
        out,
        'stone',
        [-18, 0.03, 39.07 + i * 0.61],
        [16.0, 0.42 - i * 0.12, 41.53 + i * 0.73],
        base,
      );
    }
    box(out, 'glass', [-5.6, 0.49, 29.57], [6.6, 3.45, 29.61], dark);
    for (const x of [-5.6, -2.6, 0.5, 3.6, 6.6]) {
      beam(out, 'blade', [x, 0.47, 29.68], [x, 3.49, 29.68], 0.1, 0.09, steel);
    }
  }
}
function backstage(out, detail) {
  box(out, 'wall', [-22, -0.21, -37.21], [27.8, 15.83, 18.57], warm);
  box(out, 'roof', [-23.02, 15.73, -38.24], [28.88, 16.58, 19.45], roof);
  box(out, 'wall', [-8.7, 15.9, -37.3], [15.97, 18.37, -6.75], pale);
  box(out, 'roof', [-9.2, 18.25, -37.74], [16.46, 18.5, -6.33], roof);
  box(out, 'wall', [-47.8, -0.21, -33.2], [-22.03, 8.66, 19.94], warm);
  box(out, 'roof', [-48.72, 8.51, -34.07], [-21.38, 9.62, 20.19], roof);
  box(out, 'wall', [28.18, -0.21, -29.8], [48.4, 9.89, 19.94], warm);
  box(out, 'roof', [27.48, 9.73, -30.67], [49.36, 10.67, 20.24], roof);
  box(out, 'glass', [-48.03, 0.48, -26.61], [-47.77, 6.65, 14.83], interior);
  box(out, 'glass', [48.3, 0.44, -27.38], [48.57, 7.61, 14.6], glass);
  if (!detail) return;
  const n = [0, 12, 22, 31][detail];
  for (const x of [-48.1, 48.6]) {
    for (let i = 0; i < n; i++) {
      const z = -27 + (41.9 * i) / n;
      box(out, 'blade', [x - 0.055, 0.4, z - 0.1], [x + 0.055, 7.2, z + 0.1], steel);
    }
  }
}
function palace(out, detail) {
  backstage(out, detail);
  front(out, detail);
}
export const buildSkyline = (out) => palace(out, 0);
export const buildDistrict = (out) => palace(out, 1);
export const buildStreet = (out) => palace(out, 2);
export const buildCloseup = (out) => palace(out, 3);
