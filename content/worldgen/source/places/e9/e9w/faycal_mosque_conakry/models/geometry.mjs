import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.92, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.88, metallic: 0 },
  ceramic: { graph: 'tile_glazed', slot: 'trim', roughness: 0.74, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.78, metallic: 0.12 },
  window: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.51,
    metallic: 0.11,
    name: 'Dark jade grille backing',
  },
};

const sand = [0.82, 0.68, 0.46];
const ivory = [0.88, 0.81, 0.66];
const ochre = [0.75, 0.58, 0.33];
const jade = [0.25, 0.58, 0.5];
const green = [0.28, 0.48, 0.38];
const shade = [0.26, 0.35, 0.33];
const gold = [0.72, 0.58, 0.34];
const stone = [0.68, 0.65, 0.55];

function arch(out, x, y, w, height, z, slot, color, dir) {
  const coords = [
    [-0.5, 0],
    [0.5, 0],
    [0.5, 0.56],
    [0.39, 0.77],
    [0.22, 0.91],
    [0, 1],
    [-0.22, 0.91],
    [-0.39, 0.77],
    [-0.5, 0.56],
  ];
  const p = (u, v) => {
    const a = x + w * u;
    const b = y + height * v;
    if (dir === 0) return [a, b, z];
    if (dir === 1) return [z, b, -a];
    if (dir === 2) return [-a, b, -z];
    return [-z, b, a];
  };
  const points = coords.map(([u, v]) => p(u, v));
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points.slice(0, 3)),
    (p) => [p[0] + p[2], p[1]],
    color,
  );
}

function doorway(out, x, y, w, h, z, dir, detail) {
  arch(out, x, y - 0.11, w + 0.39, h + 0.31, z + 0.016, 'ceramic', jade, dir);
  arch(out, x, y, w, h, z + 0.031, 'window', shade, dir);
  if (detail === 2 && dir === 0) {
    for (const offset of [-0.27, 0, 0.27]) {
      const a = x + w * offset;
      quad(
        out,
        'ceramic',
        [
          [a - 0.04, y + 0.09, z + 0.046],
          [a + 0.04, y + 0.09, z + 0.046],
          [a + 0.04, y + 0.68 * h, z + 0.046],
          [a - 0.04, y + 0.68 * h, z + 0.046],
        ],
        [0, 0, 1],
        green,
      );
    }
  }
}

function minaret(out, x, z, detail) {
  box(out, 'stone', [x - 3.24, 0, z - 3.24], [x + 3.24, 2.5, z + 3.24], stone);
  box(out, 'plaster', [x - 2.6, 2.45, z - 2.6], [x + 2.6, 10.6, z + 2.6], sand);
  if (detail) box(out, 'ceramic', [x - 2.73, 10.6, z - 2.73], [x + 2.73, 10.94, z + 2.73], jade);
  const master = [
    [10.92, 2.65, 2.65, 'plaster', sand],
    [12.15, 2.13, 2.13, 'plaster', ivory],
    [26.02, 1.88, 1.88, 'plaster', sand],
    [26.65, 2.62, 2.62, 'plaster', ivory],
    [27.75, 2.66, 2.66, 'ceramic', jade],
    [28.23, 1.73, 1.73, 'plaster', ivory],
    [42.1, 1.54, 1.54, 'plaster', sand],
    [42.72, 2.2, 2.2, 'plaster', ivory],
    [43.63, 2.23, 2.23, 'ceramic', jade],
    [44.38, 1.36, 1.36, 'plaster', ivory],
    [49.25, 1.32, 1.32, 'plaster', sand],
    [49.47, 1.55, 1.55, 'ceramic', jade],
    [50.1, 1.3, 1.3, 'roof', green],
    [54.2, 0.58, 0.58, 'roof', jade],
    [56.2, 0.17, 0.17, 'roof', gold],
    [57, 0.055, 0.055, 'roof', gold],
  ];
  const layers = detail ? master : [0, 2, 4, 5, 8, 9, 11, 15].map((i) => master[i]);
  profile(out, layers, [6, 8, 12][detail], [x, z]);
  if (detail === 2) {
    for (const h of [17.2, 33.1, 46.6]) {
      const r = h > 45 ? 1.18 : h > 30 ? 1.5 : 1.72;
      arch(out, x, h, 0.33, 2, z + r, 'window', shade, 0);
    }
  }
}

function dome(out, x, z, height, radius, rise, detail) {
  const levels = [
    [height, radius * 0.96, radius * 0.96, 'ceramic', jade],
    [height + 0.44, radius, radius, 'plaster', ivory],
    [height + rise * 0.22, radius * 0.95, radius * 0.95, 'roof', gold],
    [height + rise * 0.52, radius * 0.78, radius * 0.78, 'roof', gold],
    [height + rise * 0.81, radius * 0.5, radius * 0.5, 'roof', gold],
    [height + rise, radius * 0.12, radius * 0.12, 'roof', gold],
    [height + rise + 0.42, radius * 0.036, radius * 0.036, 'roof', green],
  ];
  profile(out, detail ? levels : [0, 2, 4, 6].map((i) => levels[i]), [6, 12, 20][detail], [x, z]);
}

function hall(out, detail) {
  box(out, 'stone', [-49, 0, -40], [49, 0.59, 44], stone);
  box(out, 'plaster', [-42, 0.55, -35], [42, 12.84, 34.9], sand);
  box(out, 'plaster', [-33.4, 12.65, -32.2], [33.4, 16.94, 28.4], ochre);
  box(out, 'plaster', [-22, 16.74, -19], [22, 20.42, 17.75], ivory);
  box(out, 'ceramic', [-42.42, 11.59, -35.48], [42.42, 11.99, 35.2], jade);
  box(out, 'plaster', [-43.0, 12.46, -35.9], [43.0, 13.47, 35.95], ivory);
  box(out, 'ceramic', [-33.56, 16.37, -32.45], [33.56, 16.83, 28.62], jade);
  box(out, 'plaster', [-34, 16.86, -32.66], [34, 17.63, 28.82], ivory);
  box(out, 'ceramic', [-22.26, 20.09, -19.33], [22.26, 20.48, 17.95], jade);
  box(out, 'plaster', [-27.4, 8.8, 34.56], [27.4, 13.22, 40.6], ivory);
  box(out, 'ceramic', [-27.49, 9.45, 40.38], [27.49, 9.8, 40.74], jade);
  const cols = detail
    ? [-25, -18.75, -12.5, -6.25, 0, 6.25, 12.5, 18.75, 25]
    : [-25, -12.5, 0, 12.5, 25];
  for (const x of cols) {
    box(out, 'plaster', [x - 0.52, 0.57, 39.1], [x + 0.52, 9.63, 40.14], ochre);
    if (detail) box(out, 'ceramic', [x - 0.65, 7.58, 39], [x + 0.65, 7.86, 40.24], jade);
  }
  for (const x of detail ? [-19, -12.67, -6.33, 0, 6.33, 12.67, 19] : [-19, -9.5, 0, 9.5, 19])
    doorway(out, x, 1.12, 2.8, 6.65, 34.91, 0, detail);
  if (detail) {
    for (const dir of [1, 2, 3])
      for (const x of [-27, -19, -11, -3, 5, 13, 21, 29]) {
        doorway(out, x, 3.25, 2.74, 6.83, dir === 2 ? 35 : 42.01, dir, detail);
      }
    for (const x of [-25, -18.75, -12.5, -6.25, 0, 6.25, 12.5, 18.75, 25]) {
      arch(out, x, 14.26, 1.54, 1.79, 28.435, 'ceramic', jade, 0);
    }
  }
  for (let i = 0; i < (detail ? 6 : 3); i++)
    box(out, 'stone', [-24, 0, 39.9], [24, 0.26 + 0.105 * i, 44.75 - i * 0.55], stone);
}

function build(out, detail) {
  hall(out, detail);
  for (const x of [-36, 36]) for (const z of [-29.2, 29.2]) minaret(out, x, z, detail);
  dome(out, 0, 1.12, 20.38, 13.7, 6.4, detail);
  for (const x of [-24.5, 24.5])
    for (const z of [-19.9, 15.8]) dome(out, x, z, 17.6, 5.38, 3.25, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
