import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  grade: { graph: 'stone_limestone', slot: 'foundation', metallic: 0, roughness: 0.9 },
  fascia: { graph: 'wood_plain', slot: 'roof', metallic: 0, roughness: 0.78 },
  structure: { graph: 'metal_painted', slot: 'trim', metallic: 0.12, roughness: 0.68 },
  screen: { graph: 'metal_bronze_cast', slot: 'wall', metallic: 0.25, roughness: 0.63 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'cool station glazing',
    slot: 'window',
    metallic: 0.2,
    roughness: 0.26,
  },
};

const sand = [0.58, 0.54, 0.46],
  warm = [0.62, 0.47, 0.3],
  metal = [0.75, 0.73, 0.66];
const bronze = [0.53, 0.39, 0.24],
  glass = [0.18, 0.27, 0.3],
  roofGlass = [0.36, 0.45, 0.47];

function branch(out, x, z, detail) {
  tube(out, 'structure', [x, 0.28, z], [x, 10.21, z], 0.42, metal, 6);
  if (detail)
    for (let step = 0; step < 8; step += detail === 1 ? 2 : 1) {
      const a = (Math.PI * 2 * step) / 8;
      const p = [x + 1.56 * Math.cos(a), 12.12, z + 1.56 * Math.sin(a)];
      const q = [x + 4.33 * Math.cos(a), 15.32, z + 4.1 * Math.sin(a)];
      tube(out, 'structure', [x, 10.08, z], p, 0.19, metal, 4);
      tube(out, 'structure', p, q, 0.108, metal, 4);
    }
}

function hallWindow(out, x0, x1, z, facing) {
  const points = [
    [x0, 0.27, z],
    [x1, 0.27, z],
    [x1, 15.2, z],
    [x0, 15.2, z],
  ];
  quad(out, 'glass', facing > 0 ? points : points.reverse(), [0, 0, facing], glass);
}

function station(out, detail) {
  box(out, 'grade', [-46, 0, -26], [46, 0.28, 30], sand);
  hallWindow(out, -42, -9, 22.5, 1);
  hallWindow(out, 9, 42, 22.5, 1);
  hallWindow(out, -42, 42, -25, -1);
  box(out, 'glass', [-42, 0, -25], [-41.72, 15.23, 22.5], glass);
  box(out, 'glass', [41.72, 0, -25], [42, 15.23, 22.5], glass);
  box(out, 'glass', [-8.94, 5.8, 22.49], [8.94, 15.21, 22.72], glass);
  box(out, 'structure', [-8.94, 5.56, 22.48], [8.94, 5.96, 22.89], metal);
  for (const x of [-37.5, -12.5, 12.5, 37.5])
    for (const z of [-15.6, 6.4, 27.7]) branch(out, x, z, detail);
  box(out, 'fascia', [-50, 15.45, -30], [50, 16.48, -29.1], warm);
  box(out, 'fascia', [-50, 15.45, 31.1], [50, 16.48, 32], warm);
  box(out, 'fascia', [-50, 15.45, -29.1], [-49.1, 16.48, 31.1], warm);
  box(out, 'fascia', [49.1, 15.45, -29.1], [50, 16.48, 31.1], warm);
  if (detail) {
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 5; j++) {
        const x = -49.08 + i * 12.27;
        const z = -29.08 + j * 12.04;
        box(out, 'fascia', [x, 15.7, z], [x + 12.25, 16.42, z + 10.15], warm);
        box(out, 'glass', [x + 0.01, 15.69, z + 10.15], [x + 12.24, 16.22, z + 12], roofGlass);
        if (detail > 1) {
          tube(out, 'structure', [x, 15.66, z], [x + 12.23, 15.66, z + 12], 0.093, metal, 4);
          tube(out, 'structure', [x + 12.23, 15.63, z], [x, 15.63, z + 12], 0.093, metal, 4);
        }
      }
    for (const z of [-25.035, 22.535])
      for (let i = 0; i <= 40; i += detail === 1 ? 4 : 1) {
        const x = -41.9 + i * 2.095;
        const y = Math.abs(x) < 9 && z > 0 ? 5.83 : 0.3;
        tube(out, 'structure', [x, y, z], [x, 15.23, z], 0.065, metal, 4);
      }
    for (let i = 0; i < (detail > 1 ? 21 : 10); i++) {
      const z = -25 + i * (detail > 1 ? 2.28 : 4.78);
      tube(out, 'screen', [-42.16, 0.28, z], [-42.16, 15.4, z], 0.13, bronze, 4);
      if (detail > 1 && i < 20)
        for (const y of [1.15, 4.48, 7.81, 11.14]) {
          tube(out, 'screen', [-42.16, y, z], [-42.16, y + 3.28, z + 2.28], 0.078, bronze, 4);
          tube(out, 'screen', [-42.18, y + 3.28, z], [-42.18, y, z + 2.28], 0.078, bronze, 4);
        }
    }
  } else box(out, 'fascia', [-49.1, 15.7, -29.08], [49.1, 16.39, 31.1], warm);
  box(out, 'fascia', [43, 7.25, -18], [75, 7.73, -5], warm);
  for (const x of [47, 60, 73])
    for (const z of [-16.5, -6.5])
      box(out, 'structure', [x - 0.18, 0, z - 0.18], [x + 0.18, 7.42, z + 0.18], metal);
}

export const buildSkyline = outward((out) => station(out, 0));
export const buildDistrict = outward((out) => station(out, 1));
export const buildMaster = outward((out) => station(out, 2));
