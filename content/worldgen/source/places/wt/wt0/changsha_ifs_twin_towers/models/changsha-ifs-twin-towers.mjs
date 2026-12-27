import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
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
const tall = { x: 40.5, z: 65.6, w: 29.9, d: 23.2, h: 452, drift: 0 };
const short = { x: 155.4, z: -17.5, w: 27.1, d: 22.2, h: 315, drift: 0 };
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
    cz = tower.z;
  return [cx + mx * tower.w * scale * (1 - 0.032 * progress), level, cz + mz * tower.d * scale];
}
function mass(out, t, detail) {
  const floors = story.map(([level, scale]) => [
    59.5 + ((t.h - 59.5) * (level - 39)) / (452 - 39),
    scale,
  ]);
  const sides = contour.length;
  const uCount = detail === 'master' ? 7 : detail === 'district' ? 3 : 1;
  const vCount = detail === 'master' ? 4 : 1;
  function on(i, u, y, scale) {
    const p = ring(t, i, y, scale),
      q = ring(t, (i + 1) % sides, y, scale);
    return [p[0] + (q[0] - p[0]) * u, y, p[2] + (q[2] - p[2]) * u];
  }
  for (let i = 0; i < sides; i++) {
    const narrow = i % 2 === 1;
    const nx = narrow ? Math.max(1, Math.floor(uCount / 2)) : uCount;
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
          const color =
            j > 0 && v === 0 && j % 2 === 1 && detail === 'master'
              ? rgb('415968')
              : glass[(i * 2 + Math.floor(k / 3) + (j % 2)) % 6];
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
        if (detail !== 'skyline' && (k === 0 || (detail === 'master' && !narrow && k % 4 === 0))) {
          const a = on(i, u, lo, LO),
            b = on(i, u, hi, HI);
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
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
function volume(out, plan, bands, base, top) {
  const indices = earcut(plan.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => plan[j]);
    const cap = (y, k, r, s, t) =>
      tri(out, k[0], [r[0], y, r[1]], [s[0], y, s[1]], [t[0], y, t[1]], k[1]);
    cap(bands[0][0], base, a, b, c);
    cap(bands.at(-1)[0], top, c, b, a);
  }
  for (let k = 1; k < bands.length; k++) {
    const y = bands[k - 1][0],
      [Y, material, color] = bands[k];
    for (let j = 0; j < plan.length; j++) {
      const [x, z] = plan[j],
        [X, Z] = plan[(j + 1) % plan.length];
      quad4(out, material, [x, y, z], [x, Y, z], [X, Y, Z], [X, y, Z], color);
    }
  }
}

const plan = [
  [187.8, -45.7],
  [187.2, 90.9],
  [66.5, 93],
  [9.7, 94],
  [9.6, 88.9],
  [5, 89],
  [5.3, 65.3],
  [-2.4, 65.2],
  [-2.5, 76.9],
  [-13.8, 76.6],
  [-13.7, 67.3],
  [-24, 66.9],
  [-23.1, 46],
  [-75.1, 45.1],
  [-76.1, 48.9],
  [-114.6, 48.5],
  [-122.9, 86.5],
  [-132.2, 85.3],
  [-129.1, 69.2],
  [-137.9, 69.6],
  [-138.2, 74.2],
  [-183.3, 72.6],
  [-183.6, 65.5],
  [-187.8, -47.4],
  [-136, -60.7],
  [-132.2, -53.4],
  [-129.7, -56.1],
  [-124.8, -57.1],
  [-120.5, -56.5],
  [-118.1, -54.2],
  [-114.5, -43.7],
  [-102.9, -44.5],
  [-98.6, -69.4],
  [-84.2, -66.7],
  [-86.7, -52],
  [1.6, -53.2],
  [7.8, -53.8],
  [11.3, -56.9],
  [13.7, -63.2],
  [14.2, -70.6],
  [16, -77.9],
  [19.5, -85.3],
  [25.8, -89.7],
  [32.8, -92.8],
  [40.8, -94],
  [49.3, -91.8],
  [57.6, -86],
  [67.6, -77.9],
  [84.3, -68.9],
  [101.1, -63.3],
  [121.9, -61.7],
  [163.3, -61.5],
  [163.4, -45.6],
];
function podium(out, detail) {
  const bands =
    detail === 'skyline'
      ? [[-9], [9, 'stone', stone[0]], [42, 'glass', storefront[0]], [60, 'podium', stone[2]]]
      : [
          [-9],
          [9, 'stone', stone[0]],
          [17, 'glass', storefront[1]],
          [19, 'podium', stone[1]],
          [26, 'glass', storefront[0]],
          [30, 'podium', stone[2]],
          [38, 'glass', storefront[2]],
          [41, 'podium', stone[2]],
          [50, 'glass', storefront[3]],
          [60, 'podium', stone[1]],
        ];
  volume(out, plan, bands, ['stone', stone[0]], ['roofing', top[1]]);
  if (detail === 'master')
    for (let i = 0; i < plan.length; i++) {
      const [x, z] = plan[i],
        [X, Z] = plan[(i + 1) % plan.length],
        n = Math.ceil(Math.hypot(X - x, Z - z) / 6);
      for (let j = 0; j < n; j++) {
        const a = x + ((X - x) * j) / n,
          b = z + ((Z - z) * j) / n;
        beam(out, 'painted', [a, 9, b], [a, 50, b], 0.24, 0.25, mullion);
      }
    }
}
function make(out, detail) {
  podium(out, detail);
  mass(out, tall, detail);
  mass(out, short, detail);
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'));
export const buildSkyline = outward((out) => make(out, 'skyline'));
