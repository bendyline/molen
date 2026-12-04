/** The MuBE portico, stepped sculpture plaza and low gallery cuts. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  boardform: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.88, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.92, metallic: 0 },
  planting: {
    slot: 'foundation',
    localRef: 'palette:#66704c',
    name: 'low planting courts',
    roughness: 0.98,
    metallic: 0,
  },
  water: {
    slot: 'foundation',
    localRef: 'palette:#557478',
    name: 'still basin surface',
    roughness: 0.19,
    metallic: 0.15,
  },
  shadow: {
    slot: 'window',
    localRef: 'palette:#3a4c4b',
    name: 'shaded gallery glazing and doors',
    roughness: 0.32,
    metallic: 0.17,
  },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.54, metallic: 0.13 },
};

const concrete = [0.64, 0.6, 0.53];
const paving = [0.58, 0.54, 0.48];
const planted = [0.28, 0.34, 0.19];
const water = [0.28, 0.39, 0.4];
const shutter = [0.26, 0.29, 0.29];
const metal = [0.37, 0.39, 0.38];

function face(out, slot, polygon, color) {
  quad(out, slot, polygon, normalFor(...polygon.slice(0, 3)), color);
}

function ground(out, slot, polygon, bottom, top, color) {
  const ring = (y) => polygon.map(([x, z]) => [x, y, z]);
  loft(out, slot, [ring(bottom), ring(top)], color);
}

function portico(out) {
  box(out, 'boardform', [-30, 6.7, -6], [30, 8.7, 6], concrete);
  for (const x of [-27, 24.5]) {
    box(out, 'boardform', [x, 1.0, -5.25], [x + 2.3, 6.72, 5.25], concrete);
  }
}

function museum(out, detail) {
  ground(
    out,
    'footing',
    [
      [-41, -22],
      [-39, 30],
      [32, 27],
      [39, -19],
    ],
    0,
    1,
    [0.53, 0.49, 0.44],
  );
  ground(
    out,
    'paving',
    [
      [-39, -18],
      [-37, 21],
      [32, 22],
      [37, -17],
    ],
    1,
    1.17,
    paving,
  );
  ground(
    out,
    'boardform',
    [
      [-39, -19],
      [-36, -8],
      [35, -8],
      [37, -16],
    ],
    1.17,
    3.94,
    concrete,
  );
  ground(
    out,
    'paving',
    [
      [-39.3, -19.1],
      [-36.2, -7.9],
      [35.1, -8],
      [37.2, -16],
    ],
    3.94,
    4.09,
    paving,
  );
  ground(
    out,
    'paving',
    [
      [-35, 21],
      [-33.5, 29],
      [31.8, 26.9],
      [32.5, 21],
    ],
    1.02,
    2.68,
    paving,
  );
  ground(
    out,
    'planting',
    [
      [5, 18],
      [4.7, 26],
      [30, 25.6],
      [31, 18],
    ],
    2.62,
    2.72,
    planted,
  );
  ground(
    out,
    'planting',
    [
      [-38.5, -18.7],
      [-37.1, -13],
      [-10, -13],
      [-9.5, -18],
    ],
    4.075,
    4.15,
    planted,
  );
  box(out, 'boardform', [28, 1.14, -6.2], [35.4, 4.45, 12.1], concrete);
  // Lower gallery entry runs along the retaining face of the upper terrace.
  box(out, 'shadow', [-17.5, 1.19, -8], [2.8, 3.65, -7.89], shutter);
  box(out, 'paving', [-19, 3.6, -8.3], [4.4, 3.98, -7.26], concrete);
  box(out, 'boardform', [-26.4, 1.16, 13.3], [-6.4, 1.77, 19.9], concrete);
  box(out, 'water', [-25.95, 1.79, 13.75], [-6.85, 1.83, 19.45], water);
  const steps = detail === 'master' ? 8 : detail === 'district' ? 5 : 3;
  for (let i = 0; i < steps; i++) {
    const z = 7.25 + i * 0.64;
    const top = 1.17 + (i + 1) * (1.5 / steps);
    box(out, 'paving', [-2.8, 1.1, z], [5.0, top, 21.18], paving);
    const start = -8 + i * (3.85 / steps);
    box(
      out,
      'paving',
      [-35.5, 1.13, -8.02],
      [-23.5, 4.09 - i * (2.92 / steps), start + 0.47],
      paving,
    );
  }
  if (detail === 'skyline') return;
  for (const x of [-17.3, -12.25, -7.2, -2.15, 2.72])
    box(out, 'rail', [x, 1.16, -7.88], [x + 0.055, 3.62, -7.82], metal);
  for (const z of [7.25, 9.81, 12.37]) {
    const y = 1.17 + (z - 7.25) * 0.295;
    beam(out, 'rail', [5.14, y, z], [5.14, y + 0.91, z], 0.034, 0.034, metal);
  }
  beam(out, 'rail', [5.14, 2.08, 7.16], [5.14, 3.6, 12.45], 0.05, 0.048, metal);
  const panelRows = detail === 'master' ? 7 : 3;
  for (let i = 1; i < panelRows; i++) {
    const x = -37.6 + i * (66 / panelRows);
    face(
      out,
      'rail',
      [
        [x, 1.173, -7.5],
        [x, 1.173, 7],
        [x + 0.035, 1.173, 7],
        [x + 0.035, 1.173, -7.5],
      ],
      paving,
    );
  }
}

function mube(out, detail) {
  museum(out, detail);
  portico(out);
}

export const buildModel = (out) => mube(out, 'master');
export const buildDistrict = (out) => mube(out, 'district');
export const buildSkyline = (out) => mube(out, 'skyline');
