import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91 },
  podium: { slot: 'wall', graph: 'stone_limestone', roughness: 0.89 },
  painted: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
  roofing: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
};
const glass = ['667881', '62717c', '687c83', '6b7e83', '6a7c81', '65747e'].map(rgb);
const top = ['7f8b8b', '818d8e', '7d8a89', '82908d'].map(rgb);
const stone = ['aea99c', 'b7afa1', 'b5ac9e', 'bab0a0'].map(rgb),
  mullion = rgb('899394');
const storefront = ['687275', '717c7c', '6b797b', '687478'].map(rgb);
const tall = { x: 0, z: 0, w: 34, d: 28, h: 452, drift: 2.0 };
const short = { x: 114.8, z: -83.3, w: 30, d: 29, h: 315, drift: -2.5 };
const contour = [
  [-0.74, 1],
  [0.73, 1],
  [1, 0.66],
  [1, -0.63],
  [0.67, -1],
  [-0.74, -1],
  [-1, -0.61],
  [-1, 0.68],
];
const story = [
  [39, 1],
  [52, 1],
  [137, 0.99],
  [225, 0.97],
  [286, 0.91],
  [354, 0.88],
  [408, 0.83],
  [433, 0.78],
  [447, 0.73],
];
function ring(tower, index, level, scale) {
  const [mx, mz] = contour[index];
  const progress = Math.max(0, (level - 39) / (tower.h - 39));
  const cx = tower.x + tower.drift * progress,
    cz = tower.z + 2.18 * Math.sin(progress * 1.87);
  return [cx + mx * tower.w * scale * (1 - 0.032 * progress), level, cz + mz * tower.d * scale];
}
function mass(out, t, detail) {
  const floors = story.map(([level, scale]) => [
    39 + ((t.h - 39) * (level - 39)) / (452 - 39),
    scale,
  ]);
  const sides = contour.length;
  const uCount = detail === 'master' ? 8 : detail === 'district' ? 4 : 3;
  const vCount = detail === 'master' ? 4 : detail === 'district' ? 2 : 1;
  function on(i, u, y, scale) {
    const p = ring(t, i, y, scale),
      q = ring(t, (i + 1) % sides, y, scale);
    return [p[0] + (q[0] - p[0]) * u, y, p[2] + (q[2] - p[2]) * u];
  }
  for (let i = 0; i < sides; i++) {
    const narrow = i % 2 === 1;
    const nx = narrow ? Math.floor(uCount / 2) : uCount;
    for (let j = 0; j + 1 < floors.length; j++) {
      const [lo, LO] = floors[j],
        [hi, HI] = floors[j + 1];
      for (let k = 0; k < nx; k++) {
        const u = k / nx,
          U = (k + 1) / nx;
        for (let v = 0; v < vCount; v++) {
          const q = v / vCount,
            r = (v + 1) / vCount;
          const y = lo + (hi - lo) * q,
            Y = lo + (hi - lo) * r;
          const l = LO + (HI - LO) * q,
            h = LO + (HI - LO) * r;
          const a = on(i, u, y, l),
            b = on(i, U, y, l),
            c = on(i, U, Y, h),
            d = on(i, u, Y, h);
          const color = glass[(i * 2 + Math.floor(k / 3) + (j % 2)) % 6];
          tri(out, 'glass', a, b, c, color);
          tri(out, 'glass', a, c, d, color);
          if (detail === 'master' && !narrow && k % 4 === 0 && v % 3 === 0)
            beam(
              out,
              'painted',
              a.map((p, j) => p + (j === 1 ? 0.15 : 0)),
              b.map((p, j) => p + (j === 1 ? 0.15 : 0)),
              0.11,
              0.18,
              mullion,
            );
        }
        if (detail !== 'skyline' && (k === 0 || (detail === 'master' && !narrow && k % 3 === 0))) {
          const a = on(i, u, lo, LO + 0.0028),
            b = on(i, u, hi, HI + 0.0028);
          beam(out, 'painted', a, b, 0.17, 0.2, top[(i + k) % 4]);
        }
      }
    }
    const [y, yScale] = floors.at(-1);
    const heights = [0.4, 1, 0.95, 0.79, 0.7, 0.42, 0.4, 0.36];
    const a = ring(t, i, y, yScale),
      b = ring(t, (i + 1) % sides, y, yScale);
    const c = ring(t, (i + 1) % sides, y + (t.h - y) * heights[(i + 1) % sides], yScale * 0.98);
    const d = ring(t, i, y + (t.h - y) * heights[i], yScale * 0.98);
    tri(out, 'painted', a, b, c, top[i % 4]);
    tri(out, 'painted', a, c, d, top[i % 4]);
    const inside = [t.x + t.drift, t.h - 3.2, t.z + 2.1];
    tri(out, 'roofing', d, c, inside, top[2]);
    if (detail === 'master') {
      for (let k = 1; k < 6; k++) {
        const A = a.map((v, i) => v + ((b[i] - v) * k) / 6),
          B = d.map((v, i) => v + ((c[i] - v) * k) / 6);
        beam(out, 'painted', A, B, 0.25, 0.22, top[(k + i) % 4]);
      }
    }
  }
}
function podium(out, detail) {
  abox(out, 'stone', [-57, 0, -128], [173, 0.96, 47], stone[0]);
  abox(out, 'podium', [-53, 0.96, -122], [169, 39.2, 42], stone[1]);
  abox(out, 'podium', [-49, 38.87, -117], [162, 43.51, 35], stone[2]);
  abox(out, 'roofing', [-48.1, 43.42, -116], [161.6, 43.82, 34], top[0]);
  const count = detail === 'master' ? 42 : detail === 'district' ? 18 : 10;
  for (let i = 0; i < count; i++) {
    const x = -52.8 + (i * 221.6) / count,
      X = -52.8 + ((i + 1) * 221.6) / count;
    for (const [y, Y, z] of [
      [1, 8.12, 42.15],
      [10.2, 16.68, 42.15],
      [22.1, 27.32, 42.2],
    ]) {
      quad4(out, 'glass', [x, y, z], [X, y, z], [X, Y, z], [x, Y, z], storefront[i % 4]);
      if (detail !== 'skyline')
        beam(out, 'painted', [x, y, z + 0.03], [x, Y, z + 0.03], 0.18, 0.19, mullion);
    }
  }
  const layers = [
    [-54, 8.06, -122.9, 170, 9.94, 42.54],
    [-55, 17.33, -123.4, 170, 20.26, 42.84],
    [-53, 28.31, -122.22, 169, 32.41, 42.91],
  ];
  for (const [x, y, z, X, Y, Z] of layers) abox(out, 'podium', [x, y, z], [X, Y, Z], stone[2]);
}
function make(out, detail) {
  podium(out, detail);
  mass(out, tall, detail);
  mass(out, short, detail);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
