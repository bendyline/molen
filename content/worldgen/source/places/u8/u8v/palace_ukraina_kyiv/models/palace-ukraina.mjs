import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.78, metallic: 0 },
  plinth: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.89, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.89, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.66, metallic: 0.11 },
  glass: {
    localRef: 'palette:#becbd0',
    name: 'concert foyers and facade glazing',
    slot: 'window',
    roughness: 0.26,
    metallic: 0.13,
    baseColorFactor: [0.57, 0.69, 0.74, 1],
  },
};
const offwhite = [0.76, 0.75, 0.69],
  pale = [0.84, 0.83, 0.76],
  roof = [0.65, 0.64, 0.6],
  door = [0.34, 0.42, 0.43],
  deck = [0.58, 0.56, 0.53],
  grey = [0.46, 0.53, 0.53];
function quadFace(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
function shell(out, slot, profile, color) {
  const points = profile.map(([y, side]) => [
    [-40 * side, y, 31 * side],
    [40 * side, y, 31 * side],
    [31 * side, y, -59 * side],
    [-31 * side, y, -59 * side],
  ]);
  loft(out, slot, points, color);
}
function theatre(out, detail) {
  box(out, 'plinth', [-43.6, 0, -58.4], [43.6, 1.82, 36.1], deck);
  shell(
    out,
    'concrete',
    [
      [1.78, 0.98],
      [13.55, 1],
      [27.58, 0.956],
    ],
    offwhite,
  );
  shell(
    out,
    'roof',
    [
      [27.46, 0.955],
      [28, 0.955],
    ],
    roof,
  );
  box(out, 'glass', [-37.3, 2.06, 30.25], [37.3, 20.13, 31.065], door);
  box(out, 'stone', [-40.3, 19.55, 30.13], [40.3, 21.42, 32.38], pale);
  box(out, 'stone', [-40.1, 25.47, 28.2], [40.1, 27.69, 31.1], pale);
  box(out, 'stone', [-40.3, 1.76, 30.08], [40.3, 3.21, 33.61], pale);
  box(out, 'stone', [-39.2, 20.74, 31.77], [39.2, 21.11, 33.11], pale);
  const columns = [9, 15, 27][detail];
  for (let i = 0; i < columns; i++) {
    const x = -38.7 + (77.4 * i) / (columns - 1);
    box(out, 'stone', [x - 0.12, 2.12, 31.063], [x + 0.12, 20.02, 31.48], pale);
  }
  for (const y of [6.01, 11.73, 15.84])
    box(out, 'metal', [-37.3, y, 31.066], [37.3, y + 0.14, 31.12], grey);
  const steps = detail === 2 ? 13 : 4;
  for (let i = 0; i < steps; i++) {
    const z = 35.96 + (i * 9.62) / steps;
    box(out, 'plinth', [-39.1, 0, z], [39.1, (1.82 * (steps - i)) / steps, z + 9.62 / steps], deck);
  }
  if (detail) {
    for (const x of [-29, -19, -9, 1, 11, 21, 31]) {
      const p = [
        [x - 1.49, 2.17, 31.18],
        [x + 1.49, 2.17, 31.18],
        [x + 1.49, 5.72, 31.18],
        [x - 1.49, 5.72, 31.18],
      ];
      quadFace(out, 'glass', p, grey);
    }
  }
  if (detail === 2)
    for (let i = 0; i < 11; i++) {
      const z = -50.02 + i * 7.04;
      const x = 31.7 + ((z + 59) * 9) / 90;
      for (const sign of [-1, 1]) {
        const q = sign * x;
        box(out, 'metal', [q - 0.12, 2.14, z - 0.14], [q + 0.12, 18.62, z + 0.14], grey);
      }
    }
}
export function buildMaster(out) {
  theatre(out, 2);
}
export function buildDistrict(out) {
  theatre(out, 1);
}
export function buildSkyline(out) {
  theatre(out, 0);
}
