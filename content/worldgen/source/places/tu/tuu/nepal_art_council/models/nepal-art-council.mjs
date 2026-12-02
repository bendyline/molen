import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  painted: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.87 },
  stair: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.93 },
  glass: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const cyan = rgb('8caeb8'),
  blue = rgb('7697a8'),
  pale = rgb('b5c5c3');
const concrete = rgb('a4a7a1'),
  roof = rgb('626f6c'),
  glass = rgb('526861');
const front = 12.6;

function mass(out, tier) {
  // Continue the gallery plinth below grade on the downhill side of the site.
  box(out, 'stair', [-7.73, -3.65, -12.84], [7.73, 0.61, front + 0.2], concrete);
  box(out, 'painted', [-7.49, 0.61, -12.65], [7.49, 8.28, front], blue);
  box(out, 'trim', [-7.64, 8.21, -12.83], [7.64, 8.68, front + 0.19], pale);
  for (const x of [-7.47, 7.47])
    box(out, 'painted', [x - 0.12, 8.69, -12.72], [x + 0.12, 9.38, front + 0.18], cyan);
  for (const z of [-12.69, front + 0.12])
    box(out, 'painted', [-7.54, 8.68, z - 0.13], [7.54, 9.38, z + 0.13], cyan);
  box(out, 'painted', [-3.11, 8.68, -4.91], [3.11, 11.37, 2.58], cyan);
  profile(
    out,
    [
      [11.37, 5.1, 5.84],
      [11.61, 4.98, 5.72, 'trim', pale],
      [12.08, 4.2, 4.86, 'roof', roof],
      [12.79, 3.3, 3.83, 'roof', roof],
      [13.29, 1.1, 1.32, 'roof', roof],
    ],
    4,
    [0, -1.14],
    Math.PI / 4,
  );
  box(out, 'trim', [-0.24, 13.27, -1.38], [0.24, 13.96, -0.9], pale);
  box(out, 'painted', [-4.37, 2.79, 12.4], [4.37, 3.93, 13.43], cyan);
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
      box(out, 'trim', [x - 0.029, 6.81, z - 0.041], [x + 0.029, 7.61, z + 0.041], pale);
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
