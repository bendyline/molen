import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81 },
  planted: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const stone = ['bfae98', 'c5b59f', 'c1b29b', 'c8baa4'].map(rgb);
const glass = ['697a7a', '627172', '667676', '667471', '6c7b77'].map(rgb);
const gray = rgb('aba99d'),
  metal = rgb('9e9e93'),
  tile = rgb('a6a59a'),
  leaf = rgb('86916f');
function arc(a, r, y) {
  return [64.78 * r * Math.cos(a), y, 42.31 * r * Math.sin(a) + 0.61 * r * Math.sin(2 * a)];
}
function ringWall(out, detail) {
  const n = detail === 'master' ? 66 : detail === 'district' ? 36 : 19;
  const from = Math.PI * 0.655,
    to = Math.PI * 2.347;
  const levels = [1.23, 6.81, 12.39, 17.96, 23.5, 29.11, 34.65, 40.11];
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * i) / n,
      b = from + ((to - from) * (i + 1)) / n;
    const tint = stone[(i + 1) % 4],
      radius = 0.963;
    const span = (u, y, r) => arc(a + (b - a) * u, r, y);
    const wall = (slot, u, v, y, Y, r, col) =>
      quad4(out, slot, span(u, y, r), span(u, Y, r), span(v, Y, r), span(v, y, r), col);
    if (detail === 'skyline') {
      wall('masonry', 0, 1, 1.23, 40.11, 1, tint);
      wall('trim', 0, 1, 1.23, 40.11, radius, stone[2]);
    } else {
      for (let k = 0; k + 1 < levels.length; k++) {
        const y = levels[k],
          Y = levels[k + 1];
        wall('masonry', 0, 1, y, y + 1.12, 1, tint);
        wall('trim', 0, 1, Y - 0.39, Y, 1, stone[k % 4]);
        wall('masonry', 0, 0.19, y + 1.12, Y - 0.39, 1, stone[3]);
        wall('glass', 0.19, 0.98, y + 1.08, Y - 0.4, radius, glass[(i + k) % 5]);
        quad4(
          out,
          'masonry',
          span(0.19, y + 1.12, 1),
          span(0.19, Y - 0.39, 1),
          span(0.19, Y - 0.39, radius),
          span(0.19, y + 1.12, radius),
          stone[0],
        );
        if (detail === 'master' && i % 2 === 0) {
          const p = span(0.58, y + 1.12, radius + 0.001),
            q = span(0.58, Y - 0.39, radius + 0.001);
          beam(out, 'metal', p, q, 0.13, 0.14, metal);
        }
      }
    }
    quad4(
      out,
      'roof',
      span(0, 40.11, radius),
      span(1, 40.11, radius),
      span(1, 40.11, 1),
      span(0, 40.11, 1),
      tile,
    );
  }
  for (const a of [from, to]) {
    const p = arc(a, 0.961, 1.21),
      q = arc(a, 1, 1.21),
      r = arc(a, 1, 40.12),
      s = arc(a, 0.961, 40.12);
    if (a === from) quad4(out, 'masonry', p, q, r, s, stone[1]);
    else quad4(out, 'masonry', q, p, s, r, stone[1]);
  }
}
function core(out, detail) {
  abox(out, 'masonry', [-37.5, 1.21, -28.2], [34.4, 46.2, 23.8], stone[1]);
  abox(out, 'roof', [-37.77, 46.11, -28.33], [34.61, 46.43, 23.9], tile);
  abox(out, 'planted', [-28.29, 46.4, -23.12], [16.83, 46.61, 17.92], leaf);
  abox(out, 'masonry', [-9.21, 46.39, -11.8], [11.2, 49.09, 12.3], stone[2]);
  abox(out, 'roof', [-9.35, 49.04, -11.94], [11.37, 49.26, 12.48], tile);
  const n = detail === 'master' ? 16 : detail === 'district' ? 10 : 5;
  const z = 23.84;
  for (let k = 0; k < 7; k++) {
    const y = 3.4 + k * 5.58,
      Y = y + 3.92;
    for (let i = 0; i < n; i++) {
      const a = -34.9 + (i * 67.4) / n,
        b = -34.9 + ((i + 1) * 67.4) / n;
      quad4(
        out,
        'glass',
        [a, y, z],
        [b - 0.24, y, z],
        [b - 0.24, Y, z],
        [a, Y, z],
        glass[(i + k) % 5],
      );
      if (detail === 'master')
        beam(out, 'metal', [a, y, z + 0.05], [a, Y, z + 0.05], 0.11, 0.12, metal);
    }
  }
}
function atrium(out, detail) {
  const n = detail === 'master' ? 16 : detail === 'district' ? 9 : 5;
  const m = detail === 'master' ? 8 : detail === 'district' ? 6 : 3;
  const p = (u, v) => {
    const x = -34.94 + 66.8 * u,
      z = 24.01 + 15.07 * v,
      y = 30.4 + 3.9 * Math.sin(v * Math.PI);
    return [x, y, z];
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const a = p(i / n, j / m),
        b = p(i / n, (j + 1) / m),
        c = p((i + 1) / n, (j + 1) / m),
        d = p((i + 1) / n, j / m);
      tri(out, 'glass', a, b, c, glass[(i + j) % 5]);
      tri(out, 'glass', a, c, d, glass[(i + j) % 5]);
      if (detail !== 'skyline' && j % 2 === 0) beam(out, 'metal', a, b, 0.14, 0.17, metal);
    }
  for (let i = 0; i < n; i++) {
    const a = p(i / n, 1),
      b = p((i + 1) / n, 1);
    const q = [a[0], 1.29, a[2]],
      r = [b[0], 1.29, b[2]];
    quad4(out, 'glass', q, r, b, a, glass[i % 5]);
    if (detail !== 'skyline') beam(out, 'metal', q, a, 0.17, 0.19, metal);
  }
}
function make(out, detail) {
  abox(out, 'paving', [-65.7, 0, -44.4], [65.7, 1.23, 46.7], gray);
  ringWall(out, detail);
  core(out, detail);
  atrium(out, detail);
  for (let i = 0; i < 7; i++)
    abox(out, 'paving', [-31.5, 0, 46.1 + i * 0.7], [32.3, 1.2 - i * 0.16, 47.02 + i * 0.7], gray);
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => make(out, 'skyline'));
