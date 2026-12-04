import {
  abox,
  fan,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'metal_painted', roughness: 0.69 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
  dark: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.94 },
};

const tier = (detail, coarse, middle, fine) =>
  detail === 0 ? coarse : detail === 1 ? middle : fine;
const box = (out, slot, x, z, w, d, bottom, top, paint) =>
  abox(out, slot, [x - w / 2, bottom, z - d / 2], [x + w / 2, top, z + d / 2], paint);
function exportLevels(make) {
  return {
    buildSkyline: (out) => make(out, 0),
    buildDistrict: (out) => make(out, 1),
    buildMaster: (out) => make(out, 2),
  };
}

const pale = rgb('b9c5c6'),
  bright = rgb('d2d7d1'),
  steel = rgb('a1b3b8'),
  shadow = rgb('8f9fa3'),
  floor = rgb('afada4'),
  glass = rgb('667b7e');
function poly(out, location, points, faces, tints) {
  const P = points.map((p) => p.map((v, i) => v + location[i]));
  const center = [0, 1, 2].map((i) => P.reduce((sum, p) => sum + p[i], 0) / P.length);
  for (const [i, face] of faces.entries()) {
    const verts = face.map((j) => P[j]);
    const [a, b, c] = verts,
      u = b.map((v, j) => v - a[j]),
      v = c.map((m, j) => m - a[j]);
    const normal = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ];
    if (normal.reduce((sum, k, j) => sum + k * (a[j] - center[j]), 0) < 0) verts.reverse();
    fan(out, 'wall', verts, tints[i % tints.length]);
  }
}
function make(out, detail) {
  box(out, 'base', -3, 1, 75, 63, 0, 0.54, floor);
  box(out, 'wall', 0, -7, 70, 41, 0.54, 12.5, shadow);
  poly(
    out,
    [0, 0, 0],
    [
      [-35, 0.54, -31],
      [29, 0.54, -29],
      [33, 0.54, 26],
      [-30, 0.54, 20],
      [-43, 13.2, -26],
      [-7, 27.34, -37],
      [31, 20.4, -16],
      [27, 14.7, 29],
      [-22, 16.9, 21],
    ],
    [
      [0, 1, 2, 3],
      [4, 0, 1, 5],
      [5, 1, 6],
      [1, 2, 6],
      [2, 7, 6],
      [2, 3, 7],
      [7, 3, 8],
      [8, 3, 0, 4],
      [4, 5, 8],
      [5, 6, 8],
      [6, 7, 8],
    ],
    [pale, bright, shadow, steel],
  );
  poly(
    out,
    [0, 0, 0],
    [
      [-13, 5.4, 2],
      [19, 5.4, 0],
      [25, 11.2, 25],
      [-7, 10.4, 22],
      [-13, 23.5, -1],
      [24, 20.1, -4],
      [10, 25.1, 46],
    ],
    [
      [0, 1, 2],
      [0, 2, 3],
      [0, 3, 4],
      [0, 4, 5, 1],
      [1, 5, 2],
      [2, 5, 6],
      [2, 6, 3],
      [3, 6, 4],
      [4, 6, 5],
    ],
    [shadow, pale, bright, steel],
  );
  box(out, 'glass', 0.8, 25.3, 18.9, 9.2, 0.54, 5.5, glass);
  box(out, 'roof', 17, 32.8, 9.3, 19.5, 7.2, 8.98, shadow);
  if (detail) {
    const n = tier(detail, 0, 8, 16);
    for (let i = 0; i < n; i++) {
      const z = 23.8 + ((i + 0.5) * 18) / n;
      box(out, 'glass', 17, z, 9.32, 0.55, 7.59, 8.68, glass);
    }
    for (const x of [-8.13, -4.23, 0.22, 4.75, 8.6]) {
      box(out, 'trim', x, 29.96, 0.15, 0.16, 0.54, 5.32, steel);
    }
  }
}
export const { buildSkyline, buildDistrict, buildMaster } = exportLevels(make);
