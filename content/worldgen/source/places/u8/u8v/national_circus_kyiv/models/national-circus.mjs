import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', roughness: 0.88, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.81, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.78, metallic: 0.12 },
  doors: {
    localRef: 'palette:#ffffff',
    name: 'recessed circus foyer glazing',
    slot: 'window',
    roughness: 0.43,
    metallic: 0.08,
  },
};
const grey = [0.72, 0.71, 0.66],
  stone = [0.86, 0.83, 0.73],
  granite = [0.61, 0.49, 0.43],
  zinc = [0.59, 0.63, 0.6],
  dark = [0.26, 0.32, 0.31];
function ring(y, r, n, z = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n;
    return [r * Math.sin(a), y, z + r * Math.cos(a)];
  });
}
function cylinder(out, slot, rows, n, color, z = 0) {
  loft(
    out,
    slot,
    rows.map(([y, r]) => ring(y, r, n, z)),
    color,
  );
}
function panel(out, x, y, w, h, z) {
  const p = [
    [x - w / 2, y, z],
    [x + w / 2, y, z],
    [x + w / 2, y + h, z],
    [x - w / 2, y + h, z],
  ];
  quad(out, 'doors', p, normalFor(...p.slice(0, 3)), dark);
}
function circus(out, detail) {
  const n = [16, 28, 48][detail];
  box(out, 'base', [-31.8, 0, -26.7], [31.8, 1.16, 26.5], granite);
  cylinder(
    out,
    'wall',
    [
      [1.1, 27.1],
      [20.7, 27.1],
      [21.85, 26.8],
    ],
    n,
    grey,
    -2.6,
  );
  box(out, 'wall', [-30.7, 1.13, -26.55], [30.7, 17.37, -7.31], grey);
  box(out, 'stone', [-30.87, 16.91, -27.01], [30.87, 17.58, -7.02], stone);
  box(out, 'wall', [-23.9, 1.1, 14.48], [23.9, 18.21, 22.14], grey);
  box(out, 'stone', [-24.99, 17.64, 17.91], [24.99, 19.23, 26.18], stone);
  box(out, 'stone', [-25.21, 19.16, 17.65], [25.21, 19.72, 26.39], stone);
  const dome = [
    [21.61, 27.24],
    [22.98, 27.39],
    [25.66, 25.43],
    [28.72, 22.0],
    [31.09, 17.43],
    [32.88, 11.02],
    [34.09, 3.95],
  ];
  const profile = detail === 0 ? dome.filter((_, i) => i % 2 === 0) : dome;
  cylinder(out, 'roof', profile, n, zinc, -2.6);
  cylinder(
    out,
    'stone',
    [
      [33.97, 3.31],
      [34.7, 3.42],
      [36.26, 2.91],
      [36.68, 3.05],
    ],
    detail ? 16 : 8,
    stone,
    -2.6,
  );
  cylinder(
    out,
    'roof',
    [
      [36.49, 3.12],
      [37.29, 2.55],
      [38.07, 0.34],
    ],
    detail ? 16 : 8,
    zinc,
    -2.6,
  );
  tube(out, 'roof', [0, 38.0, -2.6], [0, 40.2, -2.6], 0.12, zinc, 6);
  for (let i = 0; i < 10; i++) {
    const x = -22.6 + (45.2 * i) / 9;
    if (detail)
      tube(out, 'stone', [x, 1.15, 24.24], [x, 18.14, 24.24], 0.43, stone, detail === 2 ? 8 : 5);
    else box(out, 'stone', [x - 0.41, 1.15, 23.82], [x + 0.41, 18.02, 24.64], stone);
    if (detail === 2) {
      box(out, 'stone', [x - 0.57, 1.16, 23.67], [x + 0.57, 1.55, 24.81], stone);
      box(out, 'stone', [x - 0.55, 17.06, 23.67], [x + 0.55, 17.61, 24.81], stone);
    }
  }
  const steps = detail === 2 ? 8 : 3;
  for (let i = 0; i < steps; i++) {
    const z = 26.39 + (i * 4.5) / steps;
    box(out, 'base', [-24.2, 0, z], [24.2, (1.16 * (steps - i)) / steps, z + 4.5 / steps], granite);
  }
  if (detail)
    for (let i = 0; i < 9; i++) {
      const x = -20.18 + i * 5.04;
      panel(out, x, 1.2, 2.54, 5.8, 22.19);
      panel(out, x, 9.3, 1.78, 3.78, 22.19);
    }
}
export function buildMaster(out) {
  circus(out, 2);
}
export function buildDistrict(out) {
  circus(out, 1);
}
export function buildSkyline(out) {
  circus(out, 0);
}
