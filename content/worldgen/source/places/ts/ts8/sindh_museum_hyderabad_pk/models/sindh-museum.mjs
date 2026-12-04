import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.87, metallic: 0 },
  line: { graph: 'stone_limestone', slot: 'trim', roughness: 0.84, metallic: 0 },
  plaster: { graph: 'plaster_lime', slot: 'roof', roughness: 0.92, metallic: 0 },
  post: { graph: 'metal_painted', slot: 'trim', roughness: 0.71, metallic: 0.05 },
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  door: {
    localRef: 'palette:#ffffff',
    name: 'screened doorway',
    slot: 'door',
    roughness: 0.66,
    metallic: 0.1,
  },
};
const burnt = [0.68, 0.417, 0.26],
  red = [0.57, 0.312, 0.214],
  lime = [0.81, 0.75, 0.58],
  top = [0.61, 0.51, 0.39];
const turquoise = [0.37, 0.59, 0.54],
  deep = [0.25, 0.35, 0.32],
  sand = [0.65, 0.59, 0.49];
function door(out, x, z, w, bottom, height, color) {
  const p = [
    [x - w / 2, bottom, z],
    [x + w / 2, bottom, z],
    [x + w / 2, bottom + height, z],
    [x - w / 2, bottom + height, z],
  ];
  quad(out, 'door', p, normalFor(...p.slice(0, 3)), color);
}
function museum(out, detail) {
  box(out, 'foundation', [-33.5, 0, -23.1], [33.5, 0.43, 19.17], sand);
  box(out, 'brick', [-32.1, 0.41, -22.6], [32.1, 8.88, 4.47], burnt);
  box(out, 'plaster', [-32.35, 8.44, -22.85], [32.35, 9.01, 4.62], top);
  box(out, 'brick', [-19.7, 0.43, -22.65], [20.3, 12.69, -8.4], red);
  box(out, 'plaster', [-19.9, 12.43, -22.85], [20.5, 12.82, -8.2], top);
  box(out, 'brick', [-32.1, 0.43, 3.8], [-7.0, 8.96, 16.6], burnt);
  box(out, 'brick', [7.0, 0.43, 3.8], [32.1, 8.96, 16.6], burnt);
  box(out, 'brick', [-7.0, 6.5, 11.8], [7.0, 8.99, 16.84], red);
  box(out, 'line', [-32.45, 8.49, 16.3], [32.45, 8.92, 16.82], lime);
  box(out, 'line', [-6.98, 5.25, 12.19], [6.98, 5.57, 17.51], lime);
  box(out, 'foundation', [-6.55, 0, 16.11], [6.55, 0.68, 21.09], sand);
  for (const side of [-1, 1]) {
    box(out, 'line', [side * 6.36 - 0.28, 0.44, 15.84], [side * 6.36 + 0.28, 5.43, 16.42], lime);
    const x = side * 26.0;
    box(out, 'brick', [x - 1.1, 0.41, 16.51], [x + 1.1, 8.47, 16.99], red);
    const wx = side * 13.2;
    box(out, 'brick', [wx - 1.1, 0.41, 16.51], [wx + 1.1, 8.47, 16.95], red);
  }
  door(out, 0, 4.52, 7.85, 0.46, 4.56, turquoise);
  if (detail) {
    for (const x of [-3.95, 0, 3.95]) {
      box(out, 'post', [x - 0.069, 0.43, 4.49], [x + 0.069, 5.09, 4.67], deep);
    }
    box(out, 'post', [-3.98, 3.07, 4.55], [3.98, 3.14, 4.66], deep);
    box(out, 'line', [-5.62, 7.29, 16.83], [5.62, 8.08, 17.0], lime);
    const vents = detail === 2 ? 7 : 3;
    for (const side of [-1, 1])
      for (let i = 0; i < vents; i++) {
        const x = side * (9.5 + i * 2.95);
        door(out, x, 16.64, 0.55, 6.37, 0.64, deep);
      }
    if (detail === 2) {
      for (const side of [-1, 1])
        for (let i = 0; i < 5; i++) {
          const x = side * (8.7 + 4.43 * i);
          door(out, x, 16.64, 1.05, 3.26, 1.62, red);
        }
      for (const x of [-5.73, 5.73])
        tube(out, 'post', [x, 0.66, 19.43], [x, 5.25, 17.24], 0.054, deep, 5);
    }
  }
}
export function buildMaster(out) {
  museum(out, 2);
}
export function buildDistrict(out) {
  museum(out, 1);
}
export function buildSkyline(out) {
  museum(out, 0);
}
