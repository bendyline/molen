/** Three concrete palms of the Algiers Martyrs Memorial. */
import {
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.86, metallic: 0 },
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.89, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.82, metallic: 0 },
  roof: { graph: 'metal_copper', slot: 'roof', roughness: 0.76, metallic: 0.17 },
  bronze: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.64, metallic: 0.25 },
  window: {
    localRef: 'palette:#ffffff',
    name: 'observation chamber shadow',
    slot: 'window',
    roughness: 0.56,
    metallic: 0.02,
  },
};
const white = [0.75, 0.72, 0.65];
const rim = [0.62, 0.58, 0.5];
const green = [0.37, 0.54, 0.47];
const stone = [0.51, 0.495, 0.446];
const dark = [0.25, 0.29, 0.27];
const bronze = [0.36, 0.3, 0.21];
const fullProfile = [
  [1, 23.6, 4.5, 3.25],
  [3.6, 23.3, 4.3, 3.3],
  [9, 23.1, 4.3, 3.15],
  [17, 22.15, 4.18, 2.95],
  [28, 20.55, 4.0, 2.8],
  [39, 18.05, 3.8, 2.65],
  [49, 14.2, 3.6, 2.48],
  [57, 10.3, 3.42, 2.22],
  [63, 7.65, 3.3, 2.0],
  [69, 7.26, 3.19, 1.7],
  [75, 8.4, 3.04, 1.3],
  [80.2, 9.9, 2.65, 0.96],
  [84.8, 11.82, 2.11, 0.71],
  [88.65, 13.42, 1.17, 0.42],
  [90.23, 14.64, 0.28, 0.19],
];
function leaf(out, angle, level) {
  const choice =
    level === 'master'
      ? fullProfile
      : level === 'district'
        ? fullProfile.filter((_, i) => i % 2 === 0 || i === 13)
        : fullProfile.filter((_, i) => i % 3 === 0 || i === 14);
  const points = choice.map(([y, r, w, d]) => {
    const ring =
      level === 'skyline'
        ? [
            [-w, -d],
            [w, -d],
            [w, d],
            [-w, d],
          ]
        : [
            [-w * 0.83, -d],
            [w * 0.83, -d],
            [w, -0.04],
            [w * 0.75, d * 0.57],
            [0, d],
            [-w * 0.75, d * 0.57],
            [-w, -0.04],
          ];
    return ring.map(([x, z]) => [
      x * Math.cos(angle) + (z + r) * Math.sin(angle),
      y,
      (z + r) * Math.cos(angle) - x * Math.sin(angle),
    ]);
  });
  loft(out, 'concrete', points, white);
}
function ring(out, slot, y0, y1, r0, r1, tint, steps) {
  loft(out, slot, [radialRing(y0, r0, r0, steps), radialRing(y1, r1, r1, steps)], tint);
}
function build(out, level) {
  const steps = level === 'master' ? 56 : level === 'district' ? 32 : 20;
  ring(out, 'base', 0, 0.48, 31.6, 31.6, stone, steps);
  ring(out, 'trim', 0.48, 1.04, 29.1, 29.1, rim, steps);
  ring(out, 'trim', 60.7, 63.6, 6.46, 7.16, rim, steps);
  ring(out, 'window', 63.6, 73.3, 6.55, 6.55, dark, steps);
  ring(out, 'trim', 73.3, 77.2, 7.35, 7.95, white, steps);
  profile(
    out,
    [
      [77.2, 7.3, 7.3, 'roof', green],
      [82.4, 6.3, 6.3, 'roof', green],
      [86.8, 3.8, 3.8, 'roof', green],
      [88.25, 0.94, 0.94, 'roof', green],
    ],
    steps,
  );
  ring(out, 'bronze', 88.2, 92, 0.23, 0.09, bronze, 8);
  ring(out, 'bronze', 1.04, 1.65, 1.6, 1.25, bronze, 12);
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3;
    leaf(out, a, level);
    const x = 26.5 * Math.sin(a),
      z = 26.5 * Math.cos(a);
    box(out, 'base', [x - 1.6, 1, z - 1.5], [x + 1.6, 2.45, z + 1.5], stone);
    if (level !== 'skyline') {
      box(out, 'bronze', [x - 0.32, 2.45, z - 0.33], [x + 0.35, 5.29, z + 0.33], bronze);
      box(out, 'bronze', [x - 0.22, 5.28, z - 0.22], [x + 0.22, 5.73, z + 0.22], bronze);
    }
  }
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'));
