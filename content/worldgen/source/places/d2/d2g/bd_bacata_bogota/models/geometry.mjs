/** Two unequal stepped glazed towers above the Carrera 5 retail podium. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  podium: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.81, metallic: 0 },
  frame: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.58, metallic: 0.17 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6a8694',
    name: 'blue-grey glazed tower bays',
    roughness: 0.26,
    metallic: 0.15,
  },
  entry: {
    slot: 'door',
    localRef: 'palette:#34464e',
    name: 'shadowed podium frontage',
    roughness: 0.5,
    metallic: 0.08,
  },
};

const cement = [0.55, 0.53, 0.49];
const frame = [0.57, 0.6, 0.6];
const slot = [0.18, 0.23, 0.27];
const slate = [0.28, 0.34, 0.38];
const panes = [
  [0.32, 0.42, 0.48],
  [0.35, 0.45, 0.51],
  [0.36, 0.44, 0.48],
  [0.31, 0.4, 0.44],
];
const north = [
  [-36.7, -2.8, -18.7, 14.4, 11.4, 62.5],
  [-35.2, -3.8, -17.4, 14.4, 62.4, 117.1],
  [-33.5, -3.8, -17.4, 12.4, 117, 148.3],
  [-32.6, -6.9, -15.6, 10.7, 148.2, 166.25],
];
const south = [
  [0.1, 35.2, -14.5, 20.2, 11.4, 87.7],
  [1.8, 36.9, -14.5, 18.7, 87.6, 148],
  [5.9, 36.9, -12.9, 16.8, 147.9, 177.4],
  [9.3, 36.5, -10.7, 16.3, 177.3, 215.25],
];

function face(out, surface, points, color) {
  quad(out, surface, points, normalFor(...points.slice(0, 3)), color);
}

function curtain(out, level, detail) {
  const [x0, x1, z0, z1, y0, y1] = level;
  const high = y1 - 0.55;
  const low = y0 + 0.61;
  const corners = [
    [x0 - 0.04, z1 + 0.04],
    [x1 + 0.04, z1 + 0.04],
    [x1 + 0.04, z0 - 0.04],
    [x0 - 0.04, z0 - 0.04],
  ];
  const rows = detail === 'master' ? Math.ceil((high - low) / 3.25) : detail === 'district' ? 5 : 2;
  const columns = { master: 9, district: 5, skyline: 3 }[detail];
  for (let side = 0; side < corners.length; side++) {
    const [startX, startZ] = corners[side];
    const [endX, endZ] = corners[(side + 1) % corners.length];
    const at = (u, y) => [startX + (endX - startX) * u, y, startZ + (endZ - startZ) * u];
    for (let column = 0; column < columns; column++) {
      const a = column / columns + 0.004;
      const b = (column + 1) / columns - 0.004;
      if (column === Math.floor(columns / 2) && side % 2 === 0) {
        face(out, 'glass', [at(a, low), at(b, low), at(b, high), at(a, high)], slot);
        continue;
      }
      for (let row = 0; row < rows; row++) {
        const y = low + ((high - low) * row) / rows;
        const top = low + ((high - low) * (row + 1)) / rows - 0.12;
        face(
          out,
          'glass',
          [at(a, y), at(b, y), at(b, top), at(a, top)],
          panes[(row + column * 3 + side * 2) % panes.length],
        );
      }
    }
  }
}

function tower(out, levels, height, detail) {
  for (const level of levels) {
    const [x0, x1, z0, z1, y0, y1] = level;
    box(out, 'wall', [x0, y0, z0], [x1, y1, z1], slate);
    box(out, 'frame', [x0 - 0.36, y0 + 0.12, z0 - 0.36], [x1 + 0.36, y0 + 0.6, z1 + 0.36], frame);
    box(out, 'frame', [x0 - 0.44, y1 - 0.55, z0 - 0.44], [x1 + 0.44, y1, z1 + 0.44], frame);
    if (detail !== 'skyline') {
      for (const x of [x0 - 0.2, x1 - 0.51]) {
        for (const z of [z0 - 0.2, z1 - 0.51])
          box(out, 'frame', [x, y0 + 0.59, z], [x + 0.72, y1 - 0.53, z + 0.72], frame);
      }
    }
    curtain(out, level, detail);
  }
  const [x0, x1, z0, z1, , y] = levels.at(-1);
  box(out, 'roof', [x0 + 2.4, y - 0.08, z0 + 1.9], [x1 - 3.1, height, z1 - 2.7], cement);
}

function podium(out, detail) {
  box(out, 'podium', [-43.6, 0, -25.1], [44.1, 0.45, 26.7], cement);
  box(out, 'wall', [-39.8, 0.44, -22.3], [41.2, 12.5, 20.9], slate);
  box(out, 'wall', [-40.3, 11.5, -22.5], [41.8, 12.75, 22.7], cement);
  box(out, 'entry', [-39.5, 0.54, 20.89], [40.8, 7.4, 21.28], slot);
  box(out, 'glass', [-40.42, 0.56, -20.8], [-39.79, 9.1, 21.15], panes[0]);
  box(out, 'frame', [-40.9, 6.8, 20.6], [41.1, 7.25, 23.8], frame);
  box(out, 'wall', [-5.9, 0.46, 20.88], [6.1, 8.4, 22.02], cement);
  box(out, 'entry', [-4.8, 0.51, 22], [4.9, 6.2, 22.18], slot);
  const columnCount = { master: 19, district: 11, skyline: 4 }[detail];
  for (let i = 0; i < columnCount; i++) {
    const x = -38.15 + (76.3 * i) / (columnCount - 1);
    box(out, 'frame', [x, 0.58, 21.28], [x + 0.29, 6.8, 21.62], frame);
  }
}

function build(out, detail) {
  podium(out, detail);
  tower(out, north, 167, detail);
  tower(out, south, 216, detail);
}

export const buildModel = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
