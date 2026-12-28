import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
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
const brick = rgb('703f2c');
const slate = ['b37839', 'bb7e36', 'a36a33', 'b16e2c'].map(rgb);
const light = rgb('8e8679');
const cream = rgb('b3a58c');
const gold = rgb('b59c63');
const wood = rgb('413425');

function roof(out, detail, cx, half, depth, base, top) {
  const n = detail === 'master' ? 20 : detail === 'district' ? 10 : 4;
  const rows = detail === 'master' ? 5 : detail === 'district' ? 3 : 2;
  const at = (x, t, side) => {
    const a = x * 2 - 1;
    const edge = Math.pow(Math.abs(a), 4);
    return [
      cx + half * a * (0.82 + 0.18 * t),
      Math.min(top, base + (top - base) * (1 - t) * (1 - 0.1 * edge) + 1.15 * edge * t),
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
function gateway(out, detail, horse) {
  const close = detail === 'master';
  const far = detail === 'skyline';
  const post = horse ? light : cream;
  for (const x of [-7.2, -3.2, 3.2, 7.2]) {
    const tall = Math.abs(x) < 5 ? 7.65 : 5.75;
    abox(out, 'masonry', [x - 0.79, -0.6, -0.9], [x + 0.79, 0.45, 0.9], post);
    abox(out, 'masonry', [x - 0.51, 0.4, -0.61], [x + 0.51, tall, 0.61], post);
    if (far) continue;
    abox(out, 'masonry', [x - 0.65, 1.25, -0.76], [x + 0.65, 1.47, 0.76], cream);
    abox(out, 'masonry', [x - 0.73, tall - 0.45, -0.76], [x + 0.73, tall - 0.17, 0.76], post);
    abox(out, 'column', [x - 0.18, 0.42, -0.81], [x + 0.18, tall, -0.59], red);
  }
  for (const x of [-5.2, 0, 5.2]) {
    const h = x ? 5.5 : 7.2,
      half = x ? 2.74 : 3.75,
      base = h + (x ? 1.18 : 2.12);
    abox(out, 'column', [x - half, h - 0.75, -0.53], [x + half, base + 0.4, 0.53], wood);
    for (const f of [-1, 1]) {
      const lower = f === 1 ? 0.5 : -0.61;
      abox(
        out,
        'paint',
        [x - half + 0.47, h - 0.59, lower],
        [x + half - 0.47, h + 0.55, lower + 0.11],
        gold,
      );
      abox(
        out,
        'column',
        [x - half + 0.58, h - 0.48, lower - 0.035],
        [x + half - 0.58, h + 0.44, lower + 0.145],
        brick,
      );
      if (!far) {
        for (const k of [-1, 0, 1]) {
          const w = x ? 0.38 : 0.56,
            mid = x + k * w * 2.25;
          abox(
            out,
            'paint',
            [mid - w * 0.63, h - 0.21, lower - 0.05],
            [mid + w * 0.63, h + 0.25, lower + 0.16],
            gold,
          );
        }
        const n = close ? 9 : 5;
        for (let i = 0; i < n; i++) {
          const u = ((i / (n - 1)) * 2 - 1) * (half - 0.25);
          beam(
            out,
            'column',
            [x + u, h + 0.55, 0.49 * f],
            [x + u, base + 0.45, 1.34 * f],
            0.16,
            0.17,
            wood,
          );
          if (close)
            for (let j = 0; j < 3; j++) {
              const y = h + 0.74 + j * (base - h) * 0.25,
                z = f * (0.56 + j * 0.23);
              abox(
                out,
                'paint',
                [x + u - 0.21, y, z - 0.12],
                [x + u + 0.21, y + 0.1, z + 0.12],
                gold,
              );
            }
        }
      }
    }
    roof(out, detail, x, x ? 3.8 : 5.15, x ? 1.82 : 2.24, base, x ? 8.63 : 12);
  }
}
function build(out, detail) {
  for (const sign of [-1, 1]) {
    // Both passage axes cross the plaza east to west.
    const turn = ([x, y, z]) => [sign * z, y, -sign * x];
    const point = (v) => {
      const [x, y, z] = turn(v);
      return [x + sign * 32.1, y, z];
    };
    const transfer = (op) => (slot, ref, pts, normal, uv, color) =>
      out[op](slot, ref, pts.map(point), turn(normal), uv, color);
    gateway(
      {
        addTriangle: transfer('addTriangle'),
        addQuad: transfer('addQuad'),
        addConvexPolygon: transfer('addConvexPolygon'),
      },
      detail,
      sign > 0,
    );
  }
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
