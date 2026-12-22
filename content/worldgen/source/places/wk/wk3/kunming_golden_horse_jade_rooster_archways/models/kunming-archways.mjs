import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  column: { slot: 'wall', graph: 'wood_painted_lap', roughness: 0.83 },
  masonry: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  tiles: { slot: 'roof', graph: 'tile_glazed', roughness: 0.86 },
  paint: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
};
const red = rgb('9a5a48');
const brick = rgb('915f4b');
const slate = ['ad794d', 'bd8652', 'a97246', 'b7804a'].map(rgb);
const light = rgb('918b67');
const cream = rgb('b3a58c');
const gold = rgb('b59c63');
const wood = rgb('545f53');

function roof(out, detail, cx, half, depth, base, top) {
  const n = detail === 'master' ? 20 : detail === 'district' ? 10 : 4;
  const rows = detail === 'master' ? 5 : detail === 'district' ? 3 : 2;
  const at = (x, t, side) => {
    const a = x * 2 - 1;
    const edge = Math.pow(Math.abs(a), 4);
    return [
      cx + half * a * (0.82 + 0.18 * t),
      Math.min(top, base + (top - base) * (1 - t) * (1 - 0.22 * edge) + 0.65 * edge * t),
      side * depth * t,
    ];
  };
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i++)
      for (let j = 0; j < rows; j++) {
        const p = at(i / n, j / rows, side),
          q = at((i + 1) / n, j / rows, side);
        const r = at((i + 1) / n, (j + 1) / rows, side),
          s = at(i / n, (j + 1) / rows, side);
        const under = ([x, y, z]) => [x, y - 0.13, z];
        if (side === 1) {
          tri(out, 'tiles', p, s, r, slate[i % 4]);
          tri(out, 'tiles', p, r, q, slate[(i + j) % 4]);
          if (detail === 'master') {
            tri(out, 'tiles', under(p), under(r), under(s), wood);
            tri(out, 'tiles', under(p), under(q), under(r), wood);
          }
        } else {
          tri(out, 'tiles', p, q, r, slate[i % 4]);
          tri(out, 'tiles', p, r, s, slate[(i + j) % 4]);
          if (detail === 'master') {
            tri(out, 'tiles', under(p), under(r), under(q), wood);
            tri(out, 'tiles', under(p), under(s), under(r), wood);
          }
        }
      }
  }
  if (detail !== 'skyline') {
    for (const side of [-1, 1])
      for (let i = 0; i < n; i++) {
        const p = at(i / n, 1, side),
          q = at((i + 1) / n, 1, side);
        beam(out, 'paint', p, q, 0.16, 0.14, gold);
      }
  }
}
function gateway(out, detail, cx) {
  const baseColor = cx > 0 ? red : brick;
  const columnSides = detail === 'master' ? 16 : detail === 'district' ? 10 : 6;
  for (const [x, tall] of [
    [-7.4, 5.17],
    [-3.46, 7.74],
    [3.46, 7.74],
    [7.4, 5.17],
  ]) {
    const p = cx + x;
    abox(out, 'masonry', [p - 0.86, 0, -0.89], [p + 0.86, 0.23, 0.89], cream);
    lathe(
      out,
      'masonry',
      [p, 0],
      [
        [0.22, 0.74, 0.74],
        [0.62, 0.66, 0.66],
        [0.85, 0.41, 0.41],
      ],
      columnSides,
      cream,
    );
    lathe(
      out,
      'column',
      [p, 0],
      [
        [0.84, 0.37, 0.37],
        [tall, 0.35, 0.35],
      ],
      columnSides,
      baseColor,
    );
    abox(out, 'paint', [p - 0.6, tall - 0.12, -0.51], [p + 0.6, tall + 0.29, 0.53], light);
  }
  abox(out, 'column', [cx - 4.42, 7.12, -0.45], [cx + 4.42, 8.26, 0.45], baseColor);
  abox(out, 'paint', [cx - 2.42, 7.26, 0.41], [cx + 2.42, 8.07, 0.54], gold);
  abox(out, 'column', [cx - 8.44, 4.76, -0.42], [cx + 8.44, 5.31, 0.42], baseColor);
  roof(out, detail, cx - 5.58, 3.42, 1.46, 5.37, 7.66);
  roof(out, detail, cx + 5.58, 3.42, 1.46, 5.37, 7.66);
  roof(out, detail, cx, 5.25, 2.45, 8.66, 12);
  if (detail !== 'skyline')
    for (const x of [-3.73, -2.62, -1.51, -0.4, 0.71, 1.82, 2.93, 4.04]) {
      beam(out, 'column', [cx + x, 8.0, 0.33], [cx + x * 0.96, 8.82, 1.08], 0.19, 0.22, red);
      beam(out, 'paint', [cx + x, 8.0, -0.33], [cx + x * 0.96, 8.82, -1.08], 0.16, 0.17, wood);
    }
}
function build(out, detail) {
  for (const x of [-31.777, 31.777]) gateway(out, detail, x);
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
