import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  trim: { slot: 'trim', graph: 'concrete_panel', roughness: 0.79 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.78 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const plaster = rgb('d0cbb8');
const lime = rgb('ded8c6');
const base = rgb('a5a295');
const graphite = rgb('797b6e');
const roof = rgb('b6b5a6');
const glass = ['48676c', '537175', '69807f', '596e71'].map(rgb);
const hull = [
  [-34, -16],
  [-29, -24],
  [-19, -32],
  [-3, -36],
  [19, -34],
  [28, -27],
  [33, -18],
  [33, 13],
  [30, 20],
  [22, 27],
  [12, 31],
  [0, 32],
  [-12, 31],
  [-22, 27],
  [-30, 21],
  [-33, 13],
];

function shell(out, slot, ring, low, top, paint, cap = false, bottomCap = false) {
  const middle = ring.reduce(
    ([x, z], [nx, nz]) => [x + nx / ring.length, z + nz / ring.length],
    [0, 0],
  );
  const center = [middle[0], top(...middle), middle[1]];
  const bottom = typeof low === 'function' ? low : () => low;
  for (let j = 0; j < ring.length; j++) {
    const [x, z] = ring[j],
      [x1, z1] = ring[(j + 1) % ring.length];
    const a = [x, top(x, z), z],
      b = [x1, top(x1, z1), z1];
    quad4(out, slot, [x, bottom(x, z), z], a, b, [x1, bottom(x1, z1), z1], paint);
    if (cap) tri(out, slot, center, b, a, paint);
    if (bottomCap)
      tri(
        out,
        slot,
        [middle[0], bottom(...middle), middle[1]],
        [x, bottom(x, z), z],
        [x1, bottom(x1, z1), z1],
        paint,
      );
  }
}
function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, color) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], color);
  shell(
    out,
    'base',
    hull.map(([x, z]) => [x * 1.015, z * 1.014]),
    0,
    () => 0.51,
    base,
    true,
  );
  const capHeight = (x, z) => 14.6 - (z + 2) * 0.054 - Math.abs(x) * 0.042;
  shell(out, 'wall', hull, 0.49, capHeight, plaster);
  shell(
    out,
    'roof',
    hull.map(([x, z]) => [x * 1.012, z * 1.015]),
    (x, z) => capHeight(x, z) - 0.21,
    (x, z) => capHeight(x, z) + 0.48,
    roof,
    true,
  );
  for (const [x, z0, z1] of [
    [-27, -25, -17],
    [14, -34, -26],
    [28, -23, -17],
  ]) {
    box('roof', x, 14.51, z0, x + 5.37, 16.82, z1, plaster);
  }
  const bows = [
    [-31, 18.4],
    [-25.9, 26.2],
    [-20.9, 29.42],
    [-13, 32.06],
    [-6, 33.76],
    [8, 33.38],
    [16, 31.72],
    [23, 28.32],
    [30.4, 22.83],
  ];
  for (let j = 0; j < bows.length - 1; j++) {
    const [x, z] = bows[j],
      [x1, z1] = bows[j + 1];
    quad4(out, 'glass', [x, 0.51, z], [x1, 0.51, z1], [x1, 8.5, z1], [x, 8.5, z], glass[j % 4]);
    quad4(out, 'trim', [x, 8.49, z], [x1, 8.49, z1], [x1, 9.24, z1], [x, 9.24, z], lime);
    if (detail > 0) {
      const n = detail === 1 ? 3 : 5;
      for (let k = 1; k < n; k++) {
        const t = k / n,
          cx = x + (x1 - x) * t,
          cz = z + (z1 - z) * t + 0.05;
        box('trim', cx - 0.08, 1.55, cz - 0.06, cx + 0.08, 8.42, cz + 0.08, lime);
      }
    }
  }
  box('base', -23.96, 0, 22.2, 22.45, 0.46, 41.25, base);
  for (let i = 0; i < 3; i++)
    box(
      'base',
      -20.42 + i * 0.41,
      i * 0.15,
      37.26,
      19.73 - i * 0.41,
      (i + 1) * 0.155,
      42.3 - i * 0.89,
      plaster,
    );
  const canopy = [
    [-22.6, 31.2],
    [-24.4, 39.5],
    [-13.6, 42.32],
    [15.81, 42.08],
    [24, 39.19],
    [20.57, 30.24],
  ];
  shell(out, 'roof', canopy.slice().reverse(), 6.99, () => 7.74, lime, true, true);
  for (const x of [-20, -10.51, 10.54, 20.28]) {
    box('trim', x - 0.37, 0.46, 38.12, x + 0.37, 7.1, 38.83, plaster);
  }
  for (const [x0, z0, x1, z1] of [
    [-30.7, 18.87, -17.85, 30.63],
    [19.12, 29.76, 30.16, 23.12],
  ]) {
    const columns = detail === 0 ? 5 : detail === 1 ? 8 : 13;
    const rows = detail === 0 ? 2 : detail === 1 ? 3 : 5;
    const p = (u, v) => [x0 + (x1 - x0) * u, 8.97 + v * 4.7, z0 + (z1 - z0) * u + 0.27];
    quad4(out, 'glass', p(0, 0), p(1, 0), p(1, 1), p(0, 1), glass[0]);
    for (let k = 0; k <= columns; k++) {
      const u = k / columns;
      beam(out, 'trim', p(u, 0), p(u, 1), 0.19, 0.22, lime);
    }
    for (let j = 0; j <= rows; j++)
      beam(out, 'trim', p(0, j / rows), p(1, j / rows), 0.19, 0.19, plaster);
  }
  if (detail > 0) {
    for (const i of [1, 2, 3, 4]) {
      const [x, z] = hull[i],
        [nextX, nextZ] = hull[i + 1];
      const dx = nextX - x,
        dz = nextZ - z,
        length = Math.hypot(dx, dz);
      const point = (u, y, offset) => [
        x + dx * (0.5 + u / length) + (offset * dz) / length,
        y,
        z + dz * (0.5 + u / length) - (offset * dx) / length,
      ];
      quad4(
        out,
        'glass',
        point(1.27, 0.57, 0.061),
        point(-1.27, 0.57, 0.061),
        point(-1.27, 4.23, 0.061),
        point(1.27, 4.23, 0.061),
        glass[0],
      );
      beam(out, 'trim', point(-1.36, 0.65, 0.07), point(-1.36, 4.36, 0.07), 0.16, 0.18, plaster);
      beam(out, 'trim', point(1.36, 0.65, 0.07), point(1.36, 4.36, 0.07), 0.16, 0.18, plaster);
      beam(out, 'trim', point(-1.36, 4.35, 0.071), point(1.36, 4.35, 0.071), 0.16, 0.18, plaster);
    }
    for (const z of [-20.3, -8.43, 4.27]) {
      box('trim', -34.13, 4.91, z, -33.77, 9.13, z + 5.37, graphite);
      box('trim', 32.92, 4.91, z, 33.37, 9.13, z + 5.37, graphite);
    }
  }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
