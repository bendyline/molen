import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.91 },
  panel: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  glass: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.38 },
};
const beige = rgb('c7b49a'),
  pale = rgb('dbccb3'),
  joint = rgb('ae9d89');
const roof = rgb('9f9b90'),
  jade = rgb('507775'),
  window = rgb('596963');
const dark = rgb('665d55'),
  pavement = rgb('a5a099');

function mass(out, tier) {
  box(out, 'roof', [-54.9, 0, -33.6], [54.9, 0.73, 34.15], pavement);
  box(out, 'stone', [-53.03, 0.73, -33.31], [53.03, 23.1, 26.46], beige);
  box(out, 'roof', [-53.75, 22.75, -34.04], [53.75, 23.73, 27.38], roof);
  box(out, 'stone', [-30.56, 23.72, -22.06], [30.56, 30.24, 12.12], beige);
  box(out, 'roof', [-31.57, 30.1, -23.11], [31.57, 31.28, 13.02], roof);
  box(out, 'stone', [-55.0, 19.47, 25.1], [55.0, 22.4, 35.0], pale);
  box(out, 'panel', [-54.88, 19.37, 34.91], [54.88, 20.98, 35.07], jade);
  box(out, 'stone', [-54.91, 22.32, 34.81], [54.91, 23.32, 35], pale);
  box(out, 'glass', [-41.9, 2.14, 26.49], [41.9, 19.4, 26.68], window);
  const count = tier ? 12 : 8;
  for (let i = 0; i < count; i++) {
    const x = ((i - (count - 1) / 2) * 101.0) / (count - 1);
    const z = 33.3;
    box(out, 'stone', [x - 0.72, 1.35, z - 0.66], [x + 0.72, 19.48, z + 0.66], beige);
    if (tier) {
      box(out, 'trim', [x - 0.86, 1.35, z - 0.77], [x + 0.86, 2.05, z + 0.77], pale);
      box(out, 'trim', [x - 0.91, 18.34, z - 0.77], [x + 0.91, 19.46, z + 0.77], pale);
      const courses = tier === 2 ? 9 : 3;
      for (let j = 0; j < courses; j++) {
        const y = 2.62 + (j * 15.16) / courses;
        box(out, 'trim', [x - 0.747, y, z - 0.68], [x + 0.747, y + 0.14, z + 0.68], joint);
      }
    }
  }
  const steps = tier === 2 ? 12 : tier === 1 ? 7 : 3;
  for (let i = 0; i < steps; i++) {
    const z = 33.6 + 6.2 * (1 - i / steps);
    box(out, 'roof', [-25.92, 0, 31.27], [25.92, ((i + 1) * 1.38) / steps, z], pavement);
  }
}

function details(out, tier) {
  for (const z of [-2.91, 8.03, 18.97]) {
    for (const side of [-1, 1]) {
      const a = side * 53.061;
      box(out, 'glass', [a - 0.031, 5.28, z - 1.64], [a + 0.031, 16.3, z + 1.64], window);
      box(out, 'panel', [a - 0.19, 16.2, z - 1.87], [a + 0.19, 16.84, z + 1.87], jade);
      if (tier === 2)
        for (const y of [7.41, 10.03, 12.65, 15.28]) {
          box(out, 'trim', [a - 0.083, y, z - 1.67], [a + 0.083, y + 0.09, z + 1.67], joint);
        }
    }
  }
  const count = tier === 2 ? 15 : 10;
  for (let i = 0; i < count; i++) {
    const x = ((i - (count - 1) / 2) * 80) / count;
    box(out, 'panel', [x - 0.1, 2.15, 26.69], [x + 0.1, 19.4, 26.88], dark);
  }
  for (const y of [5.32, 9.96, 14.6, 17.4])
    box(out, 'panel', [-41.95, y, 26.7], [41.95, y + 0.085, 26.9], dark);
  if (tier === 2) {
    profile(
      out,
      [
        [23.72, 2.45, 2.45],
        [24.22, 2.62, 2.62, 'roof', roof],
        [25.43, 2.32, 2.32, 'roof', roof],
      ],
      8,
      [-40.8, 13.2],
    );
    profile(
      out,
      [
        [23.72, 2.45, 2.45],
        [24.22, 2.62, 2.62, 'roof', roof],
        [25.43, 2.32, 2.32, 'roof', roof],
      ],
      8,
      [40.8, 13.2],
    );
  }
}
function build(out, tier) {
  mass(out, tier);
  if (tier) details(out, tier);
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
