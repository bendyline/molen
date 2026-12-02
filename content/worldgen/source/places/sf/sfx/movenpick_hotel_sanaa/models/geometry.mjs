import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  limestone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.87, metallic: 0 },
  redstone: { graph: 'brick_longformat', slot: 'wall', roughness: 0.89, metallic: 0 },
  trim: { graph: 'stone_limestone_weathered', slot: 'trim', roughness: 0.87, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.92, metallic: 0 },
  aluminum: { graph: 'metal_stainless_beadblasted', slot: 'roof', roughness: 0.59, metallic: 0.3 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'turquoise hotel curtain wall',
    slot: 'window',
    roughness: 0.34,
    metallic: 0.15,
  },
};

const limestone = [0.82, 0.76, 0.64];
const sandstone = [0.79, 0.69, 0.56];
const brick = [0.61, 0.35, 0.3];
const brow = [0.6, 0.54, 0.47];
const gray = [0.54, 0.55, 0.51];
const glass = [0.21, 0.39, 0.43];
const turquoise = [0.29, 0.46, 0.49];
const shade = [0.19, 0.28, 0.3];

function face(out, x0, x1, y0, y1, z, slot, tint, side = 1) {
  const vertices = [
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ];
  const order = side > 0 ? vertices : vertices.toReversed();
  quad(out, slot, order, [0, 0, side], tint);
}

function wing(out, side, detail) {
  const at = (x) => side * x;
  const interval = (x0, x1) => [Math.min(at(x0), at(x1)), Math.max(at(x0), at(x1))];
  const bounds = (slot, a, b, tint) => {
    const [x0, x1] = interval(a[0], b[0]);
    box(out, slot, [x0, a[1], a[2]], [x1, b[1], b[2]], tint);
  };
  const modules = [
    [17.1, 34.4, 34.6, 27.43, 7, 'redstone', brick],
    [34.4, 50.3, 31.5, 23.92, 6, 'limestone', limestone],
    [50.3, 65.9, 25.3, 20.13, 5, 'limestone', sandstone],
    [65.9, 75.2, 21.1, 16.1, 4, 'redstone', brick],
  ];
  for (const [a, b, z, y, floors, material, tint] of modules) {
    bounds(material, [a, 0.62, -22.65], [b, y, z], tint);
    bounds('trim', [a - 0.18, y - 0.83, -22.9], [b + 0.18, y + 0.24, z + 0.39], sandstone);
    const [west, east] = interval(a, b);
    for (let floor = 0; floor < floors; floor++) {
      const base = 2.43 + 3.39 * floor;
      const depth = z + 0.051;
      const win = (left, right) => {
        face(out, left, right, base + 0.68, base + 2.64, depth, 'glazing', glass);
        face(out, left, right, base + 0.68, base + 2.64, -22.705, 'glazing', shade, -1);
      };
      if (!detail) {
        win(west + 1.59, east - 1.59);
        continue;
      }
      const bays = detail > 1 ? Math.round((east - west) / 3.1) : Math.round((east - west) / 4.0);
      for (let i = 0; i < bays; i++) {
        const w = (east - west) / bays;
        const x = west + w * (i + 0.5);
        win(x - 0.31 * w, x + 0.31 * w);
        if (detail > 1) {
          face(
            out,
            x - 0.36 * w,
            x + 0.36 * w,
            base + 0.56,
            base + 0.68,
            depth + 0.05,
            'trim',
            limestone,
          );
        }
      }
      face(out, west + 0.1, east - 0.1, base + 2.94, base + 3.18, depth + 0.08, 'trim', limestone);
    }
  }
}

function atrium(out, detail) {
  box(out, 'redstone', [-19.26, 0.62, -24.2], [19.26, 37.12, 28.55], brick);
  box(out, 'trim', [-19.5, 36.24, -24.55], [19.5, 37.56, 28.86], sandstone);
  box(out, 'redstone', [-15.92, 37.56, -18.1], [15.92, 40.17, 25.56], brick);
  box(out, 'trim', [-16.1, 39.77, -18.21], [16.1, 40.37, 25.75], limestone);
  box(out, 'glazing', [-11.32, 4.23, 28.31], [11.32, 31.48, 29.02], turquoise);
  for (const [a, b] of [
    [-16.57, -12.12],
    [12.12, 16.57],
  ]) {
    box(out, 'limestone', [a, 3.88, 28.38], [b, 33.97, 29.4], limestone);
  }
  const contour = (i) => [
    9.44 * Math.cos((Math.PI * i) / 12),
    31.47 + 5.43 * Math.sin((Math.PI * i) / 12),
    28.62,
  ];
  for (let i = 0; i < 12; i++) {
    out.addTriangle(
      'glazing',
      'palette:#ffffff',
      [[0, 31.47, 28.62], contour(i), contour(i + 1)],
      [0, 0, 1],
      [
        [0.5, 0],
        [1, 1],
        [0, 1],
      ],
      glass,
    );
  }
  const count = [4, 6, 9][detail];
  for (let i = 1; i < count; i++) {
    const x = -11.31 + (22.62 * i) / count;
    face(out, x - 0.064, x + 0.064, 4.23, 31.48, 29.068, 'aluminum', gray);
  }
  for (let i = 0; i < 9; i++) {
    const y = 4.45 + i * 3.04;
    face(out, -11.34, 11.34, y, y + 0.14, 29.05, 'aluminum', gray);
    face(out, -15.7, 15.7, y + 0.3, y + 2.44, -24.274, 'glazing', shade, -1);
    if (detail) {
      for (const x of [-17.93, 17.93]) {
        face(out, x - 0.53, x + 0.53, y + 0.29, y + 2.49, 28.62, 'glazing', shade);
      }
    }
  }
}

function entry(out, detail) {
  box(out, 'base', [-18.52, 0, 27], [18.52, 0.64, 47.31], brow);
  box(out, 'glazing', [-13.79, 0.64, 28.54], [13.79, 5.32, 30.22], shade);
  const roof = [
    [-18.35, 5.28, 43.44],
    [18.35, 5.28, 43.44],
    [18.35, 6.65, 28.21],
    [-18.35, 6.65, 28.21],
  ];
  quad(out, 'aluminum', roof, normalFor(...roof.slice(0, 3)), gray);
  box(out, 'aluminum', [-18.41, 4.99, 43.28], [18.41, 5.29, 43.61], gray);
  for (const x of [-16.38, -5.46, 5.46, 16.38]) {
    box(out, 'trim', [x - 0.42, 0.63, 42.03], [x + 0.42, 5.28, 42.77], limestone);
  }
  if (detail) {
    for (let i = 1; i < 5; i++) {
      const y = 5.28 + (1.37 * i) / 5;
      const z = 43.44 - (15.23 * i) / 5;
      box(out, 'aluminum', [-18.43, y, z - 0.073], [18.43, y + 0.08, z + 0.073], gray);
    }
  }
}

function building(out, detail) {
  box(out, 'base', [-76.47, 0, -24.81], [76.47, 0.63, 35.14], brow);
  for (const sign of [-1, 1]) wing(out, sign, detail);
  atrium(out, detail);
  entry(out, detail);
}

export const buildSkyline = (out) => building(out, 0);
export const buildDistrict = (out) => building(out, 1);
export const buildMaster = (out) => building(out, 2);
