import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
  floor: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
};
const stone = ['c0b29b', 'c7b9a1', 'c5b8a4', 'c1b59f'].map(rgb);
const glass = ['647977', '697c79', '637671', '6e7e7b', '657876'].map(rgb);
const gray = rgb('a9a89d'),
  metal = rgb('9da099'),
  top = rgb('a4a59d');
function glazing(out, x0, x1, z, y, h, detail, back = false) {
  const count = detail === 'master' ? 20 : detail === 'district' ? 12 : 5;
  for (let i = 0; i < count; i++) {
    const x = x0 + (i * (x1 - x0)) / count,
      X = x0 + ((i + 1) * (x1 - x0)) / count;
    const a = [x, y, z],
      b = [X, y, z],
      c = [X, h, z],
      d = [x, h, z];
    if (back) quad4(out, 'glass', b, a, d, c, glass[i % 5]);
    else quad4(out, 'glass', a, b, c, d, glass[i % 5]);
    if (detail !== 'skyline') {
      const Z = z + (back ? -0.08 : 0.08);
      beam(out, 'trim', [x, y, Z], [x, h, Z], 0.17, 0.18, metal);
      if (detail === 'master')
        for (const Y of [y + (h - y) * 0.34, y + (h - y) * 0.68])
          beam(out, 'trim', [x, Y, Z], [X, Y, Z], 0.16, 0.17, metal);
    }
  }
}
function volume(out, detail) {
  const n = detail === 'master' ? 48 : detail === 'district' ? 30 : 14;
  lathe(
    out,
    'wall',
    [-3, -11.5],
    [
      [1.19, 35.7, 29.4],
      [16.8, 35.7, 29.3],
      [17.4, 36.3, 30.01],
      [22.37, 35.88, 29.4],
    ],
    n,
    stone[1],
  );
  lathe(
    out,
    'trim',
    [-3, -11.5],
    [
      [16.7, 35.85, 29.57],
      [17.1, 36.04, 29.63],
    ],
    n,
    metal,
    { capTop: false },
  );
  lathe(
    out,
    'roof',
    [-3, -11.5],
    [
      [22.3, 35.92, 29.69],
      [22.69, 35.6, 29.3],
    ],
    n,
    top,
  );
  abox(out, 'wall', [-12.5, 22.67, -25.2], [10.7, 25.68, -3.32], stone[1]);
  abox(out, 'roof', [-12.65, 25.59, -25.38], [10.85, 26.04, -3.18], top);
}
function wing(out, side, detail) {
  const min = side < 0 ? -67 : -14.25,
    max = side < 0 ? -21.5 : 66.4;
  const front = side < 0 ? 20.62 : 21.39;
  abox(out, 'wall', [min, 1.19, -48.6], [max, 17.9, front], stone[side < 0 ? 0 : 2]);
  abox(out, 'roof', [min - 0.18, 17.77, -48.89], [max + 0.18, 18.19, front + 0.15], top);
  abox(out, 'wall', [min - 0.13, 15.24, -48.74], [max + 0.19, 16.12, front + 0.14], stone[3]);
  glazing(out, min + 1.4, max - 1.2, front + 0.04, 4.49, 14.08, detail, false);
  const windows = detail === 'master' ? 9 : detail === 'district' ? 5 : 4;
  for (let i = 0; i < windows; i++) {
    const x = min + 3.2 + (i * (max - min - 6.4)) / windows;
    quad4(
      out,
      'glass',
      [x + 2.2, 6.39, -48.67],
      [x, 6.39, -48.67],
      [x, 12.2, -48.67],
      [x + 2.2, 12.2, -48.67],
      glass[i % 5],
    );
  }
}
function make(out, detail) {
  abox(out, 'floor', [-68.4, 0, -50.33], [67.9, 1.19, 28.18], gray);
  volume(out, detail);
  for (const side of [-1, 1]) wing(out, side, detail);
  abox(out, 'wall', [-30.2, 1.19, 6.25], [26.3, 17.41, 26.79], stone[2]);
  abox(out, 'wall', [-32.48, 14.33, 22.2], [28.59, 17.72, 28.33], stone[1]);
  abox(out, 'roof', [-32.49, 17.64, 22.13], [28.63, 17.96, 28.47], top);
  glazing(out, -27.8, 23.8, 26.86, 1.25, 14.15, detail, false);
  for (let i = 0; i < 9; i++)
    abox(
      out,
      'floor',
      [-29.34, 0, 27.61 + i * 0.57],
      [25.38, 1.22 - i * 0.129, 28.24 + i * 0.57],
      gray,
    );
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
