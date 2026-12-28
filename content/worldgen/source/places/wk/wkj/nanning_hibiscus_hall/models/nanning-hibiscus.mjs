import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  quad4,
  lathe,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  petal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.67, metallic: 0.23 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.69, metallic: 0.18 },
  podium: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  walls: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.26, metallic: 0.21 },
};
const white = ['e5e3d8', 'ddded4', 'e4e3d8', 'dedfd6'].map(rgb);
const dark = rgb('9da8a1');
const gray = rgb('aeafa2');
const stone = rgb('aaa899');
const glass = rgb('5e7980');
// Relation 13334926 supplies twelve radial folds and a footprint about
// 74 m across. Keep the adjoining main exhibition building in the map.
function build(out, detail) {
  const high = detail === 'master',
    mid = detail === 'district',
    n = high ? 96 : 24;
  const ring = (mat, rows, color) =>
    lathe(
      out,
      mat,
      [0, 0],
      rows.map(([y, r]) => [y, r, r]),
      detail === 'skyline' ? 12 : n,
      color,
    );
  ring(
    'podium',
    [
      [-5, 29],
      [1.8, 29],
      [2.4, 28.4],
    ],
    stone,
  );
  ring(
    'walls',
    [
      [2.3, 27.7],
      [7, 27.9],
      [9, 29.5],
    ],
    gray,
  );
  ring(
    'glass',
    [
      [8.9, 29.3],
      [18.6, 29.3],
    ],
    glass,
  );
  ring(
    'edge',
    [
      [18.5, 30],
      [19.4, 30],
    ],
    dark,
  );
  ring(
    'glass',
    [
      [19.3, 29],
      [24, 29.6],
    ],
    glass,
  );
  ring(
    'walls',
    [
      [23.9, 30.1],
      [25.1, 30.4],
    ],
    gray,
  );
  if (detail !== 'skyline')
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n,
        pt = (r, y) => [r * Math.cos(a), y, r * Math.sin(a)];
      beam(out, 'edge', pt(29.32, 8.6), pt(29.32, 18.9), 0.18, 0.19, gray);
      beam(out, 'edge', pt(29.02, 19.3), pt(29.61, 24.2), 0.17, 0.18, gray);
    }
  // The membrane narrows rapidly above the cornice and bends outward
  // slightly toward the tips. The ridges carry through to the crown.
  const rows = high ? 14 : mid ? 9 : 4;
  const point = (i, j, inside = 0) => {
    const u = i / (n / 12),
      a = (i * 2 * Math.PI) / n,
      t = j / rows,
      fold = Math.abs(2 * (u - Math.floor(u)) - 1);
    const radius = 7.4 + 22.6 * Math.pow(1 - t, 2.8) + 0.9 * t * t + (7 - 4.9 * t) * fold - inside;
    const y = 24.5 + 43.4 * t + fold * (3.6 + 1.1 * t) - inside * 0.5;
    return [radius * Math.cos(a), y, radius * Math.sin(a)];
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows; j++) {
      const a = point(i, j),
        b = point(i, j + 1),
        c = point(i + 1, j + 1),
        d = point(i + 1, j);
      const A = point(i, j, 0.27),
        B = point(i, j + 1, 0.27),
        C = point(i + 1, j + 1, 0.27),
        D = point(i + 1, j, 0.27);
      const tint = white[Math.floor(i / (n / 24)) % 4];
      quad4(out, 'petal', a, b, c, d, tint);
      quad4(out, 'petal', A, D, C, B, white[3]);
      if (!j) quad4(out, 'edge', a, d, D, A, gray);
      if (j === rows - 1) quad4(out, 'edge', c, b, B, C, gray);
      if (detail !== 'skyline' && i % (n / 12) === 0) beam(out, 'edge', a, b, 0.14, 0.14, white[0]);
    }
  // Sloped folds tie the outer tips to the rotunda eave.
  for (let i = 0; i < n; i++) {
    const pt = (k) => [
      29.5 * Math.cos((k * 2 * Math.PI) / n),
      24.96,
      29.5 * Math.sin((k * 2 * Math.PI) / n),
    ];
    quad4(out, 'walls', pt(i), point(i, 0), point(i + 1, 0), pt(i + 1), gray);
  }
}
export const buildMaster = outward((out) => build(out, 'master'), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
