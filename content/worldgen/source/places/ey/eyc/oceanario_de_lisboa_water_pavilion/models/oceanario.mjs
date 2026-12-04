import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: {
    localRef: 'palette:#b7d7d8',
    name: 'muted aquamarine curtain glazing',
    slot: 'window',
    roughness: 0.28,
    metallic: 0.16,
    baseColorFactor: [0.65, 0.76, 0.76, 1],
  },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.7, metallic: 0.12 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.7, metallic: 0.14 },
  deck: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.86, metallic: 0 },
  screen: {
    localRef: 'palette:#ffffff',
    name: 'smoky water level louver',
    slot: 'wall',
    roughness: 0.69,
    metallic: 0.05,
  },
};
const glass = [0.46, 0.57, 0.57],
  green = [0.4, 0.5, 0.48],
  silver = [0.67, 0.68, 0.64],
  light = [0.8, 0.78, 0.68],
  concrete = [0.64, 0.62, 0.56];
const dark = [0.33, 0.39, 0.38],
  floor = [0.56, 0.54, 0.49];
function q(out, slot, points, c) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), c);
}
function spin([x, y, z], i) {
  return [
    [x, y, z],
    [z, y, -x],
    [-x, y, -z],
    [-z, y, x],
  ][i];
}
function rail(out, z1, z2, x, detail) {
  for (const yp of detail === 2 ? [5.48, 5.98] : [5.98]) {
    tube(out, 'metal', [x, yp, z1], [x, yp, z2], 0.045, light, 4);
  }
  for (let i = 0; i <= (detail === 2 ? 11 : 5); i++) {
    const z = z1 + ((z2 - z1) * i) / (detail === 2 ? 11 : 5);
    tube(out, 'metal', [x, 4.99, z], [x, 5.99, z], 0.043, light, 4);
  }
}
function pavilion(out, detail) {
  box(out, 'deck', [-31.4, 4.04, -30.9], [31.4, 5.0, 31.7], concrete);
  box(out, 'wall', [-26.8, 4.93, -26.85], [26.8, 11.95, 26.75], dark);
  box(out, 'glass', [-26.99, 11.9, -27.02], [26.99, 21.7, 27.02], glass);
  box(out, 'wall', [-26.994, 10.56, -27.03], [26.994, 11.04, 27.03], light);
  box(out, 'metal', [-29.0, 21.3, -28.94], [29.0, 22.44, 28.94], silver);
  box(out, 'roof', [-30.1, 22.33, -30.14], [30.1, 23.7, 30.14], silver);
  box(out, 'roof', [-18.56, 23.7, -20.12], [18.7, 24.35, 20.04], green);
  box(out, 'wall', [-5.8, 24.21, -5.85], [5.8, 26.51, 5.95], light);
  box(out, 'roof', [-6.11, 26.43, -6.14], [6.11, 26.85, 6.27], green);
  for (const x of [-27.9, -17.1, -5.7, 5.7, 17.1, 27.9]) {
    for (const z of [-27.85, 27.85]) {
      tube(
        out,
        'deck',
        [x, 0, z],
        [x, 4.2, z],
        detail === 0 ? 0.73 : 0.62,
        concrete,
        detail === 2 ? 8 : 5,
      );
    }
  }
  for (const z of [-16.5, 0, 16.5])
    for (const x of [-25.4, 25.4])
      tube(out, 'deck', [x, 0, z], [x, 4.1, z], 0.69, concrete, detail === 2 ? 8 : 5);
  box(out, 'deck', [-3.26, 4.2, 29.2], [3.26, 5.01, 58.6], floor);
  for (const x of [-2.93, 2.93]) {
    for (const z of [34.6, 45.64, 57.03])
      tube(out, 'deck', [x, 0, z], [x, 4.43, z], 0.31, concrete, 6);
    if (detail) rail(out, 29.18, 58.5, x, detail);
  }
  if (!detail) return;
  for (let i = 0; i < 4; i++) {
    const façade = detail === 2 ? 22 : 11;
    for (let j = 0; j <= façade; j++) {
      const x = -26.91 + (53.82 * j) / façade;
      const points = [
        [x - 0.059, 11.92, 27.07],
        [x + 0.059, 11.92, 27.07],
        [x + 0.059, 21.66, 27.07],
        [x - 0.059, 21.66, 27.07],
      ];
      q(
        out,
        'metal',
        points.map((p) => spin(p, i)),
        silver,
      );
    }
    for (const y of [12.71, 15.89, 19.02]) {
      const points = [
        [-26.94, y - 0.066, 27.09],
        [26.94, y - 0.066, 27.09],
        [26.94, y + 0.066, 27.09],
        [-26.94, y + 0.066, 27.09],
      ];
      q(
        out,
        'metal',
        points.map((p) => spin(p, i)),
        silver,
      );
    }
  }
  if (detail === 2) {
    for (const x of [-21.8, -13.38, 13.38, 21.8]) {
      box(out, 'screen', [x - 0.8, 5.18, 26.66], [x + 0.8, 9.8, 26.89], green);
    }
    tube(out, 'metal', [0, 26.81, 0], [0, 28.27, 0], 0.075, silver, 5);
  }
}
export function buildMaster(out) {
  pavilion(out, 2);
}
export function buildDistrict(out) {
  pavilion(out, 1);
}
export function buildSkyline(out) {
  pavilion(out, 0);
}
