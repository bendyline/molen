import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['stone'];

export const surfaces = {
  brick: { graph: 'brick', slot: 'wall', roughness: 0.91, metallic: 0 },
  basement: { graph: 'plaster_lime', slot: 'foundation', roughness: 0.91, metallic: 0 },
  stone: { graph: 'stone_sandstone', slot: 'trim', roughness: 0.91, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.79, metallic: 0.2 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0.24 },
  glass: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.42, metallic: 0.15 },
};
const brick = [0.58, 0.28, 0.22];
const warm = [0.65, 0.34, 0.26];
const reduced = [0.47, 0.27, 0.22];
const oldMortar = [0.71, 0.65, 0.54];
const roof = [0.5, 0.5, 0.45];
const metal = [0.41, 0.43, 0.39];
const glass = [0.27, 0.37, 0.37];
const modern = [0.38, 0.49, 0.51];

function window(out, x, y, plane, width, height, side, detail) {
  const z = plane + side * 0.034;
  const x0 = x - width / 2;
  const x1 = x + width / 2;
  const points = [
    [x0, y, z],
    [x1, y, z],
    [x1, y + height, z],
    [x0, y + height, z],
  ];
  quad(out, 'glass', side > 0 ? points : points.reverse(), [0, 0, side], glass);
  if (detail) {
    box(out, 'stone', [x0 - 0.13, y - 0.13, z - 0.12], [x1 + 0.13, y + 0.045, z + 0.12], oldMortar);
    for (const f of [0.33, 0.67]) {
      const a = x0 + width * f;
      box(out, 'metal', [a - 0.034, y, z - 0.05], [a + 0.034, y + height, z + 0.05], metal);
    }
    for (const f of [0.48, 0.76]) {
      const dy = y + height * f;
      box(out, 'metal', [x0, dy - 0.032, z - 0.035], [x1, dy + 0.032, z + 0.035], metal);
    }
  }
}

function hallRoof(out, x0, x1, z0, z1, y, top, detail) {
  const outer = (x) => [
    [x, y - 0.32, z0],
    [x, y - 0.32, z1],
    [x, y, z1],
    [x, top, (z0 + z1) / 2],
    [x, y, z0],
  ];
  loft(out, 'roof', [outer(x0).reverse(), outer(x1).reverse()], roof);
  const center = (z0 + z1) / 2;
  box(out, 'metal', [x0, top - 0.07, center - 0.17], [x1, top + 0.08, center + 0.17], metal);
  if (detail === 2) {
    const a = [x0 + 0.12, y + 0.035, z0],
      b = [x1 - 0.12, y + 0.035, z0];
    for (let x = x0 + 1.4; x < x1 - 0.7; x += 1.93) {
      for (const [t, z] of [
        [0, a[2]],
        [0.5, z1],
      ]) {
        const end = center + (t === 0 ? -0.22 : 0.22);
        const points = [
          [x - 0.043, y + 0.04, z],
          [x + 0.043, y + 0.04, z],
          [x + 0.043, top - 0.11, end],
          [x - 0.043, top - 0.11, end],
        ];
        quad(out, 'roof', points, normalFor(...points.slice(0, 3)), t === 0 ? metal : roof);
      }
    }
  }
}

function wing(out, [x0, z0], [x1, z1], height, hip, tint, detail) {
  box(out, 'basement', [x0, 0, z0], [x1, 2.75, z1], oldMortar);
  box(out, 'brick', [x0, 2.75, z0], [x1, height, z1], tint);
  box(
    out,
    'stone',
    [x0 - 0.18, height - 0.4, z0 - 0.17],
    [x1 + 0.18, height, z1 + 0.15],
    oldMortar,
  );
  hallRoof(out, x0 - 0.28, x1 + 0.28, z0 - 0.2, z1 + 0.2, height, height + hip, detail);
}

function powerhouse(out, detail) {
  wing(out, [-33.8, -18.32], [33.9, 7.85], 23.9, 4.22, brick, detail);
  wing(out, [-32.8, 7.83], [-3.6, 23.7], 15.26, 2.57, warm, detail);
  wing(out, [-3.6, 7.83], [34.4, 17.31], 16.73, 2.25, brick, detail);
  wing(out, [21.8, -26.7], [36.1, -18.32], 18.06, 1.62, reduced, detail);
  box(out, 'brick', [-39.85, 0, -18.7], [-33.75, 20.24, -12.08], reduced);
  box(out, 'stone', [-40.01, 20.24, -18.88], [-33.57, 20.57, -11.87], oldMortar);
  box(out, 'brick', [-39.1, 0, -12.12], [-37.02, 12.5, 12.52], reduced);

  for (const [z, left, right, bays, height] of [
    [23.7, -32.8, -3.6, 5, 15.26],
    [17.31, -3.6, 34.4, 6, 16.73],
  ]) {
    const width = (right - left) / bays;
    for (let i = 0; i < bays; i++) {
      const x = left + (i + 0.5) * width;
      window(out, x, 5.12, z, width * 0.69, 4.3, 1, detail === 2);
      window(out, x, 10.53, z, width * 0.69, 3.21, 1, detail > 0);
      if (detail > 0) {
        box(
          out,
          'brick',
          [x + width / 2 - 0.21, 2.75, z - 0.02],
          [x + width / 2 + 0.21, height - 0.28, z + 0.31],
          reduced,
        );
      }
    }
    box(out, 'stone', [left, 3.03, z - 0.05], [right, 3.43, z + 0.17], oldMortar);
  }
  for (let x = -30.4; x < 32.3; x += detail === 0 ? 8.8 : 5.56) {
    window(out, x, 18.14, 7.85, 3.67, 3.4, 1, detail > 0);
    if (detail > 0) window(out, x, 11.94, -18.32, 3.1, 6.42, -1, detail === 2);
  }

  box(out, 'basement', [-7.2, 0, -24.4], [4.1, 0.48, -18.32], oldMortar);
  box(out, 'glass', [-7.2, 0.48, -24.4], [4.1, 15.86, -18.29], modern);
  box(out, 'roof', [-7.46, 15.85, -24.66], [4.36, 16.47, -18.1], metal);
  box(out, 'roof', [-18.49, 4.61, -24.12], [8.5, 5.08, -18.21], metal);
  if (detail > 0) {
    for (let x = -6.88; x < 4.1; x += 1.45) {
      for (const [y, top] of [
        [0.49, 4.62],
        [5.09, 15.86],
      ]) {
        box(out, 'metal', [x - 0.071, y, -24.46], [x + 0.071, top, -24.34], metal);
      }
    }
    for (const y of [4.45, 9.24, 12.7]) {
      box(out, 'metal', [-7.24, y, -24.45], [4.12, y + 0.14, -24.34], metal);
    }
  }
  box(out, 'basement', [-28.6, 0, 23.69], [-3.5, 1.01, 27.62], oldMortar);
  if (detail === 2) {
    box(out, 'brick', [1.4, 17.78, 0.38], [6.28, 28.65, 1.37], reduced);
    box(out, 'roof', [1.29, 28.65, 0.25], [6.4, 29.05, 1.5], roof);
  }
}

export const buildSkyline = layered((out) => powerhouse(out, 0), { over: LAYERS });
export const buildDistrict = layered((out) => powerhouse(out, 1), { over: LAYERS });
export const buildMaster = layered((out) => powerhouse(out, 2), { over: LAYERS });
