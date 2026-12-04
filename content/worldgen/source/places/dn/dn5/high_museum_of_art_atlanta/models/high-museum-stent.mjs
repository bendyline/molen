/** The 1983 Stent Wing with its carved quarter and long Peachtree ramp. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.84, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.71, metallic: 0.16 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.33, metallic: 0.12 },
};

const white = rgb('e4e2d5');
const pearl = rgb('d7d8ce');
const steel = rgb('c3c7bf');
const seam = rgb('b9c0bb');
const dark = rgb('546866');
const glass = ['5f7472', '657b7a', '596e70', '6e8380'].map(rgb);
const paving = rgb('acac9d');

const levels = {
  skyline: { curve: 11, columns: 2, rows: 0, ramp: 3, rail: 0 },
  district: { curve: 20, columns: 6, rows: 3, ramp: 5, rail: 5 },
  street: { curve: 36, columns: 12, rows: 7, ramp: 9, rail: 10 },
  closeup: { curve: 54, columns: 18, rows: 11, ramp: 15, rail: 16 },
};

function atrium(out, options) {
  const point = (i, y, dx = 0) => {
    const a = ((Math.PI / 2) * i) / options.curve;
    return [1 + (26.1 + dx) * Math.cos(a), y, -2 + (26.1 + dx) * Math.sin(a)];
  };
  for (let i = 0; i < options.curve; i++) {
    const strip = (slot, y0, y1, color, setback = 0) =>
      quad4(
        out,
        slot,
        point(i + 1, y0, setback),
        point(i, y0, setback),
        point(i, y1, setback),
        point(i + 1, y1, setback),
        color,
      );
    strip('panel', 0.6, 5.05, white);
    strip('glass', 5.05, 18.72, glass[i % glass.length], -0.13);
    strip('panel', 18.71, 22.63, white);
    if (options.rows) {
      for (const y of [9.62, 14.31, 18.6]) strip('trim', y, y + 0.14, steel, -0.056);
      const a = point(i, 5.07, -0.07);
      beam(out, 'trim', a, point(i, 18.72, -0.07), 0.102, 0.13, steel);
    }
  }
  const roof = [
    [1, 22.63, -2],
    ...Array.from({ length: options.curve + 1 }, (_, i) => point(options.curve - i, 22.63)),
  ];
  fan(out, 'panel', roof, pearl);
  abox(out, 'panel', [1.17, 22.46, -2.11], [9.33, 23.22, 6.21], steel);
  abox(out, 'glass', [1.2, 23.19, -2.04], [9.3, 23.71, 6.14], dark);
}

function clad(out, F, run, top, options) {
  if (!options.rows) return;
  for (let row = 1; row <= options.rows; row++) {
    const y = 0.61 + ((top - 0.72) * row) / (options.rows + 1);
    fbox(out, 'panel', F, 0, run, y, y + 0.032, 0.001, 0.025, seam);
  }
  for (let col = 1; col <= options.columns; col++) {
    const u = (run * col) / (options.columns + 1);
    fbox(out, 'panel', F, u - 0.019, u + 0.019, 0.59, top, -0.005, 0.027, seam);
  }
}

function cubes(out, options) {
  abox(out, 'paving', [-30.5, 0, -29.8], [28.3, 0.67, 29.6], paving);
  abox(out, 'panel', [-28.28, 0.66, -26.9], [1.07, 23.15, 24.15], white);
  abox(out, 'panel', [0.94, 0.66, -26.9], [27.1, 22.65, -1.93], pearl);
  abox(out, 'panel', [-28.7, 17.89, 24.08], [-13.48, 24.6, 31.24], white);
  abox(out, 'panel', [-16.7, 6.07, 23.86], [0.29, 10.43, 27.71], white);
  abox(out, 'panel', [-12.5, 23.1, -23.4], [0.3, 24.33, -9.5], pearl);
  abox(out, 'glass', [-10.63, 5.14, 24.16], [0.12, 13.89, 24.26], dark);
  for (const x of [-22.0, -16.18, -0.62]) {
    abox(out, 'panel', [x - 0.24, 0.59, 28.22], [x + 0.24, 6.14, 28.7], pearl);
  }

  const walls = [
    [facade([-28.28, -26.9], [0, 1]), 51.05, 23.11],
    [facade([27.1, -26.9], [-1, 0]), 55.38, 22.63],
    [facade([27.1, -1.93], [0, -1]), 24.97, 22.61],
    [facade([-28.28, 24.15], [1, 0]), 17.44, 17.86],
  ];
  for (const [F, run, height] of walls) {
    clad(out, F, run, height, options);
    for (let i = 0; i < options.columns; i++) {
      const u = ((i + 1) * run) / (options.columns + 1);
      const width = Math.min(1.19, (run * 0.3) / options.columns);
      for (const y of [11.26, 16.6]) {
        if (height - y < 1.7) continue;
        fbox(out, 'glass', F, u - width / 2, u + width / 2, y, y + 1.64, 0.033, 0.078, dark);
      }
    }
  }
}

function entranceRamp(out, options) {
  const width = 3.14;
  const P = (t, side, up = 0) => [
    -4.6 + 26.8 * t + side * width * 0.719,
    5.22 - 4.9 * t + up,
    25.91 + 25.25 * t - side * width * 0.696,
  ];
  for (let i = 0; i < options.ramp; i++) {
    const a = i / options.ramp;
    const b = (i + 1) / options.ramp;
    quad4(out, 'paving', P(a, 1), P(a, -1), P(b, -1), P(b, 1), paving);
    for (const side of [-1, 1]) {
      const edge = [P(a, side, -0.3), P(a, side), P(b, side), P(b, side, -0.3)];
      quad4(out, 'panel', ...(side > 0 ? edge : edge.reverse()), white);
    }
  }
  for (const side of [-1, 1]) {
    beam(out, 'trim', P(0, side, 1.0), P(1, side, 1.0), 0.115, 0.13, pearl);
    for (let i = 0; i < options.rail; i++) {
      const t = (i + 0.15) / options.rail;
      beam(out, 'trim', P(t, side, -0.02), P(t, side, 1.03), 0.068, 0.071, pearl);
    }
  }
  for (const t of [0.22, 0.52, 0.79]) {
    const [x, y, z] = P(t, 0);
    abox(out, 'panel', [x - 0.32, 0, z - 0.33], [x + 0.32, y - 0.02, z + 0.33], white);
  }
}

function build(out, options) {
  cubes(out, options);
  atrium(out, options);
  entranceRamp(out, options);
}

export const buildSkyline = (out) => build(out, levels.skyline);
export const buildDistrict = (out) => build(out, levels.district);
export const buildStreet = (out) => build(out, levels.street);
export const buildCloseup = (out) => build(out, levels.closeup);
