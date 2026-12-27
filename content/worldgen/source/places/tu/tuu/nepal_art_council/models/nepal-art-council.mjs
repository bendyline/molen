import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  painted: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.87 },
  stair: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.93 },
  glass: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const lightPlaster = rgb('cfbea8'),
  plaster = rgb('bfaa91'),
  pale = rgb('ded2bd');
const concrete = rgb('a4a7a1'),
  roof = rgb('626f6c'),
  glass = rgb('526861');
const front = 12.6;

/** Small hip-roofed room on the terrace, square to the house, with its doors to the terrace. */
function pagoda(out, tier) {
  const mid = -1.14;
  const ring = (y, x, z) => [
    [-x, y, mid + z],
    [x, y, mid + z],
    [x, y, mid - z],
    [-x, y, mid - z],
  ];
  loft(out, 'painted', [ring(8.6, 2.85, 3.45), ring(11.3, 2.85, 3.45)], lightPlaster);
  loft(out, 'trim', [ring(11.22, 3.9, 4.5), ring(11.42, 3.9, 4.5)], pale);
  // The slope steepens toward the top, as on the pagodas of the valley.
  loft(
    out,
    'roof',
    [
      ring(11.42, 3.84, 4.44),
      ring(11.95, 2.75, 3.3),
      ring(12.75, 1.55, 1.95),
      ring(13.75, 0.3, 0.42),
    ],
    roof,
  );
  loft(out, 'trim', [ring(13.7, 0.2, 0.2), ring(14.35, 0.05, 0.05)], pale);
  if (!tier) return;
  const face = mid + 3.45;
  box(out, 'glass', [-1.6, 8.72, face - 0.05], [1.6, 10.85, face + 0.05], glass);
  for (const x of [-2.85, 2.85])
    for (const z of [-2, 0, 2])
      box(out, 'glass', [x - 0.05, 9.6, mid + z - 0.55], [x + 0.05, 10.85, mid + z + 0.55], glass);
  if (tier === 2)
    for (const x of [-1.6, -0.8, 0, 0.8, 1.6])
      box(out, 'trim', [x - 0.04, 8.72, face], [x + 0.04, 10.9, face + 0.1], pale);
}

function mass(out, tier) {
  // Continue the gallery plinth below grade on the downhill side of the site.
  box(out, 'stair', [-7.73, -3.65, -12.84], [7.73, 0.61, front + 0.2], concrete);
  box(out, 'painted', [-7.49, 0.61, -12.65], [7.49, 8.28, front], plaster);
  box(out, 'trim', [-7.64, 8.21, -12.83], [7.64, 8.68, front + 0.19], pale);
  for (const x of [-7.47, 7.47])
    box(out, 'painted', [x - 0.12, 8.69, -12.72], [x + 0.12, 9.38, front + 0.18], lightPlaster);
  for (const z of [-12.69, front + 0.12])
    box(out, 'painted', [-7.54, 8.68, z - 0.13], [7.54, 9.38, z + 0.13], lightPlaster);
  pagoda(out, tier);
  box(out, 'painted', [-4.37, 2.79, 12.4], [4.37, 3.93, 13.43], lightPlaster);
  box(out, 'glass', [-2.8, 0.61, front + 0.014], [2.8, 2.78, front + 0.066], glass);
  const count = tier === 2 ? 6 : tier === 1 ? 4 : 3;
  for (let i = 0; i < count; i++) {
    const length = 1.53 * (1 - i / count);
    box(
      out,
      'stair',
      [-3.82, i === 0 ? -1.25 : 0, 12.42],
      [3.82, (0.62 * (i + 1)) / count, 12.6 + length],
      concrete,
    );
  }
}
function build(out, tier) {
  mass(out, tier);
  if (!tier) return;
  for (const z of [-12.675, 12.626]) {
    const sign = Math.sign(z);
    box(out, 'glass', [-6.03, 6.84, z - 0.018], [6.03, 7.58, z + 0.018], glass);
    const n = tier === 2 ? 9 : 4;
    for (let i = 0; i < n; i++) {
      const x = ((i - (n - 1) / 2) * 11.7) / n;
      box(out, 'trim', [x - 0.029, 6.81, z - 0.055], [x + 0.029, 7.61, z + 0.055], pale);
    }
    if (tier === 2 && sign < 0) {
      for (const x of [-4.89, 0, 4.89])
        box(out, 'glass', [x - 0.83, 1.56, z - 0.018], [x + 0.83, 3.15, z + 0.018], glass);
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * 7.517;
    box(out, 'glass', [x - 0.023, 6.83, -10.65], [x + 0.023, 7.53, 10.62], glass);
    const n = tier === 2 ? 12 : 6;
    for (let i = 0; i < n; i++) {
      const z = ((i - (n - 1) / 2) * 20.51) / n;
      box(out, 'trim', [x - 0.055, 6.81, z - 0.042], [x + 0.055, 7.56, z + 0.042], pale);
    }
  }
  for (const x of [-2.58, -1.29, 0, 1.29, 2.58]) {
    box(out, 'trim', [x - 0.039, 0.63, 12.672], [x + 0.039, 2.77, 12.702], pale);
  }
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
