import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'stone_limestone', slot: 'wall', roughness: 0.89, metallic: 0 },
  foundation: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.94, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.73, metallic: 0.18 },
  steel: { graph: 'metal_stainless_beadblasted', slot: 'trim', roughness: 0.61, metallic: 0.41 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark blue-green pavilion glazing',
    slot: 'window',
    roughness: 0.39,
    metallic: 0.12,
  },
};

const ivory = [0.84, 0.81, 0.73];
const plaster = [0.78, 0.75, 0.67];
const foundation = [0.66, 0.63, 0.54];
const roof = [0.72, 0.72, 0.67];
const steel = [0.56, 0.58, 0.56];
const screen = [0.6, 0.56, 0.47];
const pane = [0.26, 0.34, 0.34];

const pavilions = [
  [-103, -32, -189, -135, 21.5],
  [31, 102, -187, -129, 20.6],
  [-108, -36, -122, -69, 24.3],
  [35, 109, -118, -67, 26.2],
  [-97, -25, -57, -14, 20.8],
  [26, 97, -54, -10, 23.3],
  [-89, -30, -4, 42, 17.1],
  [34, 92, 3, 43, 18.8],
];
const spine = [
  [6, 42, 13.4],
  [-1, 19, 14.8],
  [-8, -6, 16.4],
  [-4, -31, 16.9],
  [9, -53, 18.3],
  [14, -75, 20.2],
  [8, -96, 20.5],
  [-6, -118, 20.0],
  [-13, -143, 19.3],
  [-6, -165, 17.7],
  [3, -187, 16.2],
];

function panel(out, slot, vertices, facing, tint) {
  const normal = normalFor(...vertices.slice(0, 3));
  const order =
    normal.reduce((sum, n, i) => sum + n * facing[i], 0) > 0 ? vertices : vertices.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), tint);
}

function pavilion(out, info, index, detail) {
  const [x0, x1, z0, z1, h] = info;
  const innerX = index % 2 ? x0 : x1;
  const facing = index % 2 ? -1 : 1;
  box(out, 'foundation', [x0 - 0.35, 0, z0 - 0.35], [x1 + 0.35, 1.18, z1 + 0.35], foundation);
  box(out, 'wall', [x0, 1.18, z0], [x1, h - 0.84, z1], index % 3 === 0 ? ivory : plaster);
  box(out, 'roof', [x0 - 0.55, h - 0.85, z0 - 0.55], [x1 + 0.55, h, z1 + 0.55], roof);
  if (index !== 3 && index !== 6) {
    box(out, 'wall', [x0 + 8, h, z0 + 9], [x1 - 10, h + 2.8 + index * 0.13, z1 - 9], ivory);
    if (detail)
      box(
        out,
        'roof',
        [x0 + 7.7, h + 2.76 + index * 0.13, z0 + 8.7],
        [x1 - 9.7, h + 3.14 + index * 0.13, z1 - 8.7],
        roof,
      );
  }
  const x = innerX + facing * 0.022;
  const windowHeight = h * 0.62;
  panel(
    out,
    'glass',
    [
      [x, 2.1, z0 + 6],
      [x, 2.1, z1 - 6],
      [x, windowHeight, z1 - 6],
      [x, windowHeight, z0 + 6],
    ],
    [facing, 0, 0],
    pane,
  );
  const frontMin = x0 + 7.5,
    frontMax = x1 - 9,
    frontZ = z1 + 0.035;
  panel(
    out,
    'glass',
    [
      [frontMin, 3.15, frontZ],
      [frontMax, 3.15, frontZ],
      [frontMax, 7.04, frontZ],
      [frontMin, 7.04, frontZ],
    ],
    [0, 0, 1],
    pane,
  );
  if (!detail) return;
  const count = detail > 1 ? 13 : 7;
  for (let i = 0; i <= count; i++) {
    const z = z0 + 5.85 + ((z1 - z0 - 11.7) * i) / count;
    box(
      out,
      'steel',
      [x - 0.22, 2.06, z - 0.15],
      [x + 0.22, windowHeight + 0.22, z + 0.15],
      screen,
    );
  }
  const returnZ = z1 - 2.2;
  box(
    out,
    'wall',
    [innerX - 3.15, windowHeight + 0.12, returnZ],
    [innerX + 3.15, windowHeight + 1.08, z1 + 1.77],
    ivory,
  );
}

function canopy(out, detail) {
  const rail = (i, side) => {
    const [x, z, y] = spine[i];
    const halfWidth = 15.1 + 3.6 * Math.cos(i * 0.79);
    return [x + side * halfWidth, y - (side ? 2.95 : 0), z];
  };
  for (let i = 0; i < spine.length - 1; i++) {
    const a = rail(i, -1),
      b = rail(i, 0),
      c = rail(i, 1);
    const d = rail(i + 1, -1),
      e = rail(i + 1, 0),
      f = rail(i + 1, 1);
    if (!detail || i % 3 !== 1) {
      panel(out, 'roof', [a, d, e, b], [0, 1, 0], roof);
      panel(out, 'roof', [b, e, f, c], [0, 1, 0], roof);
    }
    const members = detail
      ? [
          [a, d],
          [b, e],
          [c, f],
          [a, c],
          [a, e],
          [c, e],
        ]
      : [
          [a, d],
          [c, f],
        ];
    for (const [from, to] of members) {
      tube(out, 'steel', from, to, detail ? 0.36 : 0.61, steel, 4);
    }
    if (detail > 1) {
      tube(out, 'steel', b, d, 0.21, steel, 4);
      tube(out, 'steel', b, f, 0.21, steel, 4);
    }
    if (i % 2 === 0) {
      const [x, y, z] = a;
      const [u, v] = c;
      tube(out, 'steel', [x, 0.22, z], [x, y, z], 0.54, steel, 8);
      tube(out, 'steel', [u, 0.22, z], [u, v, z], 0.54, steel, 8);
    }
  }
}

function architecture(out, detail) {
  for (const [i, info] of pavilions.entries()) pavilion(out, info, i, detail);
  box(out, 'foundation', [-28, 0, -189], [27, 0.21, 44], foundation);
  canopy(out, detail);
}

export const buildSkyline = (out) => architecture(out, 0);
export const buildDistrict = (out) => architecture(out, 1);
export const buildMaster = (out) => architecture(out, 2);
