import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  quarry: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.93, metallic: 0 },
  plinth: { graph: 'stone_sandstone', slot: 'foundation', roughness: 0.9, metallic: 0 },
  coping: { graph: 'stone_limestone', slot: 'trim', roughness: 0.88, metallic: 0 },
  dome: { graph: 'clay_fired', slot: 'roof', roughness: 0.9, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.67, metallic: 0.21 },
  glass: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.42, metallic: 0.14 },
};
const stone = [0.66, 0.58, 0.46];
const dark = [0.57, 0.54, 0.45];
const plinth = [0.76, 0.68, 0.54];
const coping = [0.78, 0.71, 0.61];
const clay = [0.55, 0.39, 0.3];
const glass = [0.22, 0.24, 0.2];
const metal = [0.38, 0.36, 0.3];

function ring(y, radius, steps, centerZ) {
  return Array.from({ length: steps }, (_, i) => {
    const angle = (-2 * Math.PI * i) / steps;
    return [radius * Math.cos(angle), y, centerZ + radius * Math.sin(angle)];
  });
}

function museum(out, detail) {
  box(out, 'plinth', [-14.68, 0, -21.5], [14.68, 0.63, 8.32], plinth);
  box(out, 'quarry', [-14.68, 0.63, -21.5], [14.68, 8.42, 8.32], stone);
  box(out, 'coping', [-14.75, 8.25, -21.57], [14.75, 8.58, 8.38], coping);
  box(out, 'quarry', [-13.28, 8.58, -20.09], [13.28, 9.12, 6.95], dark);
  box(out, 'plinth', [-6.09, 0, 8.3], [5.6, 0.64, 21.5], plinth);
  box(out, 'quarry', [-6.09, 0.64, 8.3], [5.6, 3.98, 21.5], dark);
  box(out, 'coping', [-6.16, 3.98, 8.25], [5.64, 4.32, 21.56], coping);
  const arch = [10, 20, 40][detail];
  loft(
    out,
    'coping',
    [ring(9.1, 8.98, arch, -6.5), ring(9.36, 8.98, arch, -6.5), ring(9.59, 8.58, arch, -6.5)],
    coping,
  );
  const profile =
    detail === 0
      ? [
          [9.56, 8.59],
          [12.73, 3.85],
          [14.12, 1.31],
        ]
      : [
          [9.56, 8.59],
          [10.12, 8.29],
          [10.92, 7.25],
          [12.73, 3.85],
          [13.7, 1.85],
          [14.12, 1.31],
        ];
  loft(
    out,
    'dome',
    profile.map(([y, r]) => ring(y, r, arch, -6.5)),
    clay,
  );
  loft(out, 'frame', [ring(14.03, 1.35, arch, -6.5), ring(14.32, 1.36, arch, -6.5)], metal);

  for (const [x, y, z] of [
    [-10.4, 2.5, 8.33],
    [10.0, 2.5, 8.33],
    [-7.0, 2.09, -21.51],
  ]) {
    box(out, 'coping', [x - 1.62, y - 0.13, z - 0.11], [x + 1.62, y + 3.13, z + 0.11], coping);
    box(out, 'glass', [x - 1.49, y, z - 0.133], [x + 1.49, y + 3, z + 0.133], glass);
    if (detail > 0)
      box(out, 'frame', [x - 0.06, y, z - 0.148], [x + 0.06, y + 3, z + 0.148], metal);
  }
  box(out, 'glass', [-1.54, 0.67, 21.5], [1.23, 3.58, 21.61], glass);
  if (detail > 0) {
    box(out, 'frame', [-0.21, 0.68, 21.61], [-0.13, 3.59, 21.66], metal);
    for (const [x, y, z] of [
      [-1.65, 0.65, 21.48],
      [1.27, 0.65, 21.48],
    ]) {
      box(out, 'coping', [x - 0.09, y, z], [x + 0.09, 3.68, z + 0.16], coping);
    }
    for (const side of [-1, 1]) {
      const x = side * 14.68;
      const z = side < 0 ? -1.14 : -8.73;
      box(out, 'glass', [x - 0.055, 2.78, z - 1.5], [x + 0.055, 5.78, z + 1.5], glass);
      box(out, 'coping', [x - 0.12, 2.62, z - 1.59], [x + 0.12, 2.76, z + 1.59], coping);
    }
  }
  if (detail === 2) {
    for (const [y, r] of [
      [10.12, 8.29],
      [10.92, 7.25],
      [12.73, 3.85],
    ]) {
      loft(
        out,
        'dome',
        [ring(y - 0.04, r + 0.047, arch, -6.5), ring(y + 0.05, r + 0.037, arch, -6.5)],
        [0.51, 0.37, 0.29],
        { cap: false },
      );
    }
    box(out, 'plinth', [-3.5, 0, 20.8], [3.14, 0.28, 22.32], plinth);
    box(out, 'plinth', [-3.27, 0.28, 20.81], [2.92, 0.53, 21.95], plinth);
  }
}

export const buildSkyline = (out) => museum(out, 0);
export const buildDistrict = (out) => museum(out, 1);
export const buildMaster = (out) => museum(out, 2);
