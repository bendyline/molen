import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.76 },
  fascia: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.89 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
};
const glazing = ['626f72', '657376', '677575', '5d6a70', '647373'].map(rgb);
const zinc = ['b3b7b2', 'b5bbb8', 'adb2ad', 'b4b7af'].map(rgb);
const warm = ['c2b292', 'baab90', 'bbad94', 'c1b8a2'].map(rgb);
const concrete = rgb('a4a398'),
  limestone = rgb('bdb9ab'),
  trim = rgb('858c8a');
function glazingFacade(out, x0, x1, z, y0, y1, detail, back = false) {
  const n = detail === 'master' ? 34 : detail === 'district' ? 19 : 9;
  const levels = detail === 'master' ? [y0, y0 + 5.16, y0 + 10.2, y1] : [y0, y0 + 7.4, y1];
  for (let i = 0; i < n; i++) {
    const x = x0 + (i * (x1 - x0)) / n,
      X = x0 + ((i + 1) * (x1 - x0)) / n;
    for (let j = 0; j + 1 < levels.length; j++) {
      const a = [x, levels[j], z],
        b = [X, levels[j], z],
        c = [X, levels[j + 1], z],
        d = [x, levels[j + 1], z];
      if (back) quad4(out, 'glass', b, a, d, c, glazing[(i + j) % 5]);
      else quad4(out, 'glass', a, b, c, d, glazing[(i + j) % 5]);
    }
    if (detail === 'skyline') continue;
    const Z = z + (back ? -0.08 : 0.08);
    beam(out, 'trim', [x, y0, Z], [x, y1, Z], 0.14, 0.18, trim);
    if (detail === 'master') {
      const m = (x + X) * 0.5;
      for (const y of levels.slice(1, -1))
        beam(out, 'trim', [x, y, Z], [X, y, Z], 0.12, 0.13, trim);
      beam(out, 'trim', [m, y0, Z], [m, y0 + 5.16, Z], 0.12, 0.13, trim);
    }
  }
}
function top(x, z) {
  const edge = Math.abs(x) / 82.5,
    t = (z + 32) / 75;
  return [x, 22.55 + 2.9 * Math.pow(edge, 2) + 2.5 * Math.sin(Math.PI * t * 0.66) + 0.65 * t, z];
}
function floatingCanopy(out, detail) {
  const n = detail === 'master' ? 26 : detail === 'district' ? 14 : 7;
  const segments = detail === 'master' ? 8 : detail === 'district' ? 5 : 3;
  const section = (x, z, d) => top(x, z).map((v, i) => (i === 1 ? v - d : v));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < segments; j++) {
      const x = -82.5 + (i * 165) / n,
        X = -82.5 + ((i + 1) * 165) / n;
      const z = -32 + (j * 75) / segments,
        Z = -32 + ((j + 1) * 75) / segments;
      const a = section(x, z, 0),
        b = section(x, Z, 0),
        c = section(X, Z, 0),
        d = section(X, z, 0);
      const A = section(x, z, 1.9),
        B = section(x, Z, 1.9),
        C = section(X, Z, 1.9),
        D = section(X, z, 1.9);
      tri(out, 'roof', a, b, c, zinc[i % 4]);
      tri(out, 'roof', a, c, d, zinc[i % 4]);
      tri(out, 'fascia', A, C, B, warm[2]);
      tri(out, 'fascia', A, D, C, warm[2]);
      if (j === 0) quad4(out, 'fascia', a, d, D, A, warm[2]);
      if (j === segments - 1) quad4(out, 'fascia', c, b, B, C, warm[i % 4]);
      if (i === 0) quad4(out, 'fascia', b, a, A, B, warm[1]);
      if (i === n - 1) quad4(out, 'fascia', d, c, C, D, warm[0]);
    }
}
function platform(out, detail) {
  abox(out, 'stone', [-82.5, 0, -37], [82.5, 1.1, 41], concrete);
  for (let i = 0; i < 6; i++)
    abox(
      out,
      'stone',
      [-53, 0, 39.5 + i * 0.56],
      [53, 1.05 - i * 0.16, 40.22 + i * 0.56],
      concrete,
    );
  for (const side of [-1, 1]) {
    const cx = side * 72;
    abox(out, 'wall', [cx - 9.8, 1.1, -31.1], [cx + 9.8, 21.87, 23.1], limestone);
    abox(out, 'wall', [cx - 8.5, 1.1, 22.6], [cx + 8.5, 12.1, 28.3], limestone);
    if (detail !== 'skyline') {
      const slope = side * 0.48;
      beam(out, 'stone', [cx - 8.6, 0.6, 31], [cx - 8.6 + slope, 2.06, 44], 0.64, 0.82, concrete);
      beam(out, 'stone', [cx + 8.6, 0.6, 31], [cx + 8.6 + slope, 2.06, 44], 0.64, 0.82, concrete);
    }
  }
}
function make(out, detail) {
  platform(out, detail);
  abox(out, 'wall', [-66, 1.1, -30.55], [66, 21.52, 20.8], limestone);
  glazingFacade(out, -64.5, 64.5, 21.07, 1.11, 21.5, detail, false);
  glazingFacade(out, -64.5, 64.5, -30.63, 1.11, 21.5, detail, true);
  floatingCanopy(out, detail);
  const posts = detail === 'master' ? 12 : detail === 'district' ? 10 : 6;
  for (let i = 0; i < posts; i++) {
    const x = -71 + (i * 142) / (posts - 1),
      a = [x, 1.1, 33.5],
      b = [x + 0.8, top(x, 38)[1] - 1.92, 38];
    beam(out, 'fascia', a, b, 0.98, 1.08, zinc[2]);
    if (detail === 'master')
      beam(out, 'trim', [x, 17.7, 38.16], [x, 20.91, 41.63], 0.24, 0.38, trim);
  }
  abox(out, 'fascia', [-45, 20.8, 37.2], [45, 22.03, 38.7], warm[0]);
  if (detail !== 'skyline') {
    abox(out, 'fascia', [-66, 6.29, 20.95], [66, 7.19, 22.1], warm[3]);
    abox(out, 'fascia', [-66, 15.25, 20.95], [66, 15.85, 21.78], zinc[1]);
  }
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
