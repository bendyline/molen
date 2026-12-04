import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  ground: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};
const stone = ['bfb8a9', 'c5bcac', 'c1b8a9', 'bbbaaa'].map(rgb);
const glass = ['687572', '687776', '667674', '64726e', '6b7974'].map(rgb);
const ground = rgb('aba79b'),
  roof = rgb('949a91'),
  trim = rgb('9b9a8f'),
  copper = rgb('7b897b');
function facade(out, x0, x1, z, y, Y, detail, back, rows) {
  const n = detail === 'master' ? 12 : detail === 'district' ? 8 : 5;
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n,
      width = Math.min(1.64, (0.63 * (x1 - x0)) / n);
    for (let j = 0; j < rows; j++) {
      const a = y + ((Y - y) * j) / rows + 0.08,
        b = y + ((Y - y) * (j + 0.75)) / rows;
      const p = [x - width / 2, a, z],
        q = [x + width / 2, a, z],
        r = [x + width / 2, b, z],
        s = [x - width / 2, b, z];
      if (back) quad4(out, 'glass', q, p, s, r, glass[(i + j) % 5]);
      else quad4(out, 'glass', p, q, r, s, glass[(i + j) % 5]);
      if (detail !== 'skyline') {
        const zz = z + (back ? -0.07 : 0.07);
        beam(out, 'metal', [x, a, zz], [x, b, zz], 0.085, 0.11, trim);
      }
    }
  }
}
function civicWing(out, side, detail) {
  const min = side < 0 ? -40.5 : 13.8,
    max = side < 0 ? -13.8 : 40.5;
  abox(out, 'wall', [min, 2.78, -18.79], [max, 16.47, 17.43], stone[side < 0 ? 0 : 2]);
  abox(out, 'trim', [min - 0.15, 15.86, -18.97], [max + 0.15, 16.31, 17.62], stone[1]);
  abox(out, 'roof', [min - 0.05, 16.39, -18.86], [max + 0.054, 16.65, 17.51], roof);
  facade(out, min + 1.1, max - 1.1, 17.47, 5.09, 14.95, detail, false, 2);
  facade(out, min + 1.0, max - 1.0, -18.845, 4.88, 14.76, detail, true, 2);
}
function civicTower(out, detail) {
  const floors = [
    [14.67, 28.8, 15.19],
    [24.92, 21.44, 13.89],
    [45.63, 18.02, 12.62],
    [50.44, 14.61, 10.7],
    [56.28, 10.72, 8.89],
  ];
  abox(out, 'wall', [-16.4, 2.78, -19], [16.4, 16.8, 18.7], stone[0]);
  for (let i = 0; i + 1 < floors.length; i++) {
    const [y, w, d] = floors[i],
      [Y] = floors[i + 1];
    const W = w / 2;
    abox(out, 'wall', [-W, y, -d], [W, Y, d], stone[(i + 1) % 4]);
    abox(out, 'trim', [-W - 0.17, Y - 0.49, -d - 0.15], [W + 0.17, Y - 0.02, d + 0.15], stone[3]);
    if (i < 3) {
      const count = i === 1 ? 5 : 2;
      facade(out, -W * 0.86, W * 0.86, d + 0.04, y + 1.21, Y - 1.19, detail, false, count);
      facade(out, -W * 0.86, W * 0.86, -d - 0.046, y + 1.21, Y - 1.19, detail, true, count);
    }
  }
  abox(out, 'roof', [-5.46, 56.09, -9.03], [5.46, 56.6, 9.03], copper);
  abox(out, 'wall', [-2.65, 56.57, -3.14], [2.65, 58.08, 3.14], stone[3]);
  abox(out, 'roof', [-2.75, 57.97, -3.27], [2.75, 58.58, 3.27], copper);
  if (detail !== 'skyline') {
    for (const x of [-8.3, -6.1, 6.1, 8.3]) {
      beam(out, 'trim', [x, 25.34, 14.02], [x, 45.14, 14.02], 0.14, 0.18, stone[1]);
    }
  }
}
function entry(out, detail) {
  const y = 2.81,
    z = 18.75;
  abox(out, 'trim', [-8.84, 10.42, 17.99], [8.84, 11.16, 23.04], stone[2]);
  for (let i = 0; i < 6; i++) {
    const x = -7.9 + (i * 15.8) / 5;
    abox(out, 'trim', [x - 0.48, y, 21.35], [x + 0.48, 10.47, 22.34], stone[(i + 1) % 4]);
  }
  facade(out, -7.89, 7.89, z, y + 0.045, 9.88, detail, false, 1);
  for (let i = 0; i < 11; i++) {
    const t = 31.48 - i * 0.83;
    abox(out, 'ground', [-11.44, 0, t - 0.9], [11.44, (2.78 * (i + 1)) / 11, t], ground);
  }
}
function make(out, detail) {
  abox(out, 'ground', [-44.2, 0, -23], [44.2, 2.78, 23.1], ground);
  civicWing(out, -1, detail);
  civicWing(out, 1, detail);
  civicTower(out, detail);
  entry(out, detail);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
