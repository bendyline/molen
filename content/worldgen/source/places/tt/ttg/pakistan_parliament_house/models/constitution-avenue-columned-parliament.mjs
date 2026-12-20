/** Edward Durell Stone's pale colonnaded Parliament House viewed from the public parade axis. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  plinth: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  wall: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.86 },
  roof: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.78 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.58 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark recessed parliamentary glazing',
    slot: 'window',
    metallic: 0.09,
    roughness: 0.45,
  },
};

const facade = [0.8, 0.79, 0.73],
  columns = [0.87, 0.86, 0.81],
  warm = [0.73, 0.72, 0.65];
const white = [0.91, 0.89, 0.83],
  roof = [0.66, 0.66, 0.61],
  paving = [0.58, 0.56, 0.49];
const shade = [0.35, 0.37, 0.37],
  glazing = [0.24, 0.31, 0.32],
  solar = [0.23, 0.29, 0.36];

function glassBand(out, tier, floor, x0, x1, z, facing) {
  const center = z - facing * 1.74;
  const step = (x1 - x0) / (tier === 2 ? 16 : 9);
  box(out, 'glass', [x0, floor + 0.77, center - 0.1], [x1, floor + 3.94, center + 0.1], glazing);
  if (tier === 2) {
    for (let x = x0 + step / 2; x < x1; x += step) {
      box(
        out,
        'trim',
        [x - 0.047, floor + 0.78, center - 0.16],
        [x + 0.047, floor + 3.94, center + 0.16],
        shade,
      );
    }
  }
  box(
    out,
    'wall',
    [x0 - 0.36, floor + 4.03, z - 0.35],
    [x1 + 0.36, floor + 4.66, z + 0.35],
    facade,
  );
}

function colonnade(out, tier, floor, x0, x1, z, facing) {
  glassBand(out, tier, floor, x0, x1, z, facing);
  const count = [5, 10, 16][tier];
  const columnWidth = [0.61, 0.53, 0.48][tier];
  for (let i = 0; i < count; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.43)) / count;
    box(
      out,
      'wall',
      [x - columnWidth, floor, z - 0.5],
      [x + columnWidth, floor + 4.13, z + 0.45],
      i % 3 === 0 ? white : columns,
    );
    if (tier === 2)
      box(out, 'wall', [x - 0.62, floor, z - 0.59], [x + 0.62, floor + 0.28, z + 0.56], facade);
  }
}

function pairOfWings(out, tier) {
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -85 : 25.8,
      x1 = side < 0 ? -25.8 : 85;
    box(out, 'wall', [x0, 1.14, -45.2], [x1, 10.78, 39.0], warm);
    box(out, 'roof', [x0 - 0.58, 10.57, -46.4], [x1 + 0.48, 11.38, 42.9], facade);
    box(out, 'wall', [x0 + 3.82, 11.37, -37.76], [x1 - 3.82, 16.83, 35.15], facade);
    box(out, 'roof', [x0 + 3.3, 16.65, -38.28], [x1 - 3.3, 17.3, 36.58], roof);
    for (const [y, z0, z1] of [
      [1.16, -47.1, 41.6],
      [5.7, -47.1, 41.6],
      [11.39, -39.4, 37.11],
    ]) {
      for (const [z, facing] of [
        [z1, 1],
        [z0, -1],
      ]) {
        if (facing === 1 || tier > 0)
          colonnade(out, tier, y, x0 + (y > 10 ? 5.0 : 1.1), x1 - (y > 10 ? 5.0 : 1.1), z, facing);
      }
    }
    const outer = side < 0 ? x0 : x1;
    for (const [z0, z1, floor] of [
      [-43.6, 38.4, 1.72],
      [-43.6, 38.4, 6.5],
    ]) {
      const x0 = Math.min(outer, outer + side * 0.2),
        x1 = Math.max(outer, outer + side * 0.2);
      box(out, 'glass', [x0, floor, z0], [x1, floor + 2.95, z1], shade);
      if (tier > 0) {
        const count = tier === 2 ? 19 : 11;
        for (let i = 0; i < count; i++) {
          const z = z0 + ((z1 - z0) * (i + 0.5)) / count;
          box(
            out,
            'wall',
            [x0 - 0.15, floor - 0.19, z - 0.51],
            [x1 + 0.15, floor + 3.12, z + 0.51],
            columns,
          );
        }
      }
    }
  }
}

function publicEntrance(out, tier) {
  box(out, 'wall', [-28.2, 1.14, -47.7], [28.2, 14.61, 37.6], warm);
  box(out, 'wall', [-24.1, 14.55, -35.6], [24.1, 21.95, 38.2], facade);
  box(out, 'roof', [-24.81, 21.92, -36.17], [24.81, 22.9, 38.74], roof);
  box(out, 'wall', [-26.3, 8.92, 36.55], [26.3, 15.05, 47.2], columns);
  box(out, 'roof', [-27.01, 14.93, 36.32], [27.01, 15.66, 47.88], white);
  box(out, 'wall', [-26.3, 8.3, 43.81], [26.3, 9.0, 47.32], warm);
  box(out, 'glass', [-23.8, 2.3, 37.6], [23.8, 8.17, 38.1], glazing);
  box(out, 'wall', [-25.4, 1.13, 38.04], [25.4, 2.2, 47.16], paving);
  const entranceColumns = [6, 8, 10][tier];
  for (let i = 0; i < entranceColumns; i++) {
    const x = -23.3 + (46.6 * i) / (entranceColumns - 1);
    box(out, 'wall', [x - 0.53, 2.19, 45.8], [x + 0.53, 8.36, 46.75], columns);
    if (tier > 0) box(out, 'wall', [x - 0.62, 2.19, 45.62], [x + 0.62, 2.51, 46.91], white);
  }
  if (tier > 0) {
    const steps = tier === 2 ? 10 : 5;
    for (let i = 0; i < steps; i++) {
      const x = 20.3 - i * 0.05,
        z = 54.7 - (7.55 * i) / steps;
      box(out, 'plinth', [-x, (2.19 * i) / steps, 46.9], [x, (2.19 * (i + 1)) / steps, z], paving);
    }
    for (let i = -7; i <= 7; i++) {
      const x = i * 3.05;
      box(out, 'trim', [x - 0.083, 2.31, 38.1], [x + 0.083, 8.1, 38.34], shade);
    }
  } else {
    box(out, 'plinth', [-20.1, 0, 46.9], [20.1, 1.06, 54.7], paving);
    box(out, 'plinth', [-19.7, 1.06, 46.9], [19.7, 2.2, 50.7], paving);
  }
}

function rooftop(out, tier) {
  if (tier === 0) return;
  for (const side of [-1, 1]) {
    const count = tier === 2 ? 10 : 6;
    const x0 = side < 0 ? -76.4 : 32.1;
    for (const z of [-27.2, -19.0, -10.9, -2.6, 5.9, 14.2, 22.3]) {
      const back = z - 2.1,
        front = z + 1.65;
      for (let i = 0; i < count; i++) {
        const x = x0 + (43.0 * i) / count,
          end = x + 43.0 / count - 0.27;
        const p = [
          [x, 17.76, back],
          [x, 17.44, front],
          [end, 17.44, front],
          [end, 17.76, back],
        ];
        quad(out, 'trim', p, normalFor(...p.slice(0, 3)), solar);
      }
    }
  }
}

function build(out, tier) {
  box(out, 'plinth', [-87.6, 0, -49.1], [87.6, 1.17, 44.7], facade);
  pairOfWings(out, tier);
  publicEntrance(out, tier);
  rooftop(out, tier);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildMaster = layered((out) => build(out, 2));
