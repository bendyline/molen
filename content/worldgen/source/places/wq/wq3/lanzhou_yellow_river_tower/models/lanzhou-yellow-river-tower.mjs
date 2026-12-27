import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  red: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.89 },
  slate: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87 },
  detail: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.31 },
};
const wood = ['9a6959', '9e6b5b', 'a26f5d', '986655'].map(rgb);
const slate = ['646c66', '697069', '666e66', '6c736b', '697169'].map(rgb);
const cream = ['b6ae9d', 'bdb3a1', 'b8b1a0', 'aea99b'].map(rgb);
const paving = rgb('aaa79a'),
  inside = rgb('74685a'),
  trim = rgb('9b8d74');
const levels = [
  [15.9, 23.7, 21.8, 17.4, 26.1, 20.7, 5.2],
  [23.1, 34.1, 19.56, 15.8, 23.59, 19.3, 5.7],
  [32.9, 44.6, 17.76, 14.1, 21.7, 17.4, 5.8],
  [43.5, 55.5, 15.35, 12.4, 19.21, 15.2, 5.9],
  [54.4, 66.25, 13.35, 10.95, 17.35, 13.9, 5.8],
  [65.7, 77.0, 11.5, 9.6, 14.95, 12.1, 5.4],
  [76.5, 86.75, 9.88, 8.3, 13.0, 10.67, 5.98],
];
function eaves(out, y, h, w, d, detail) {
  const n = detail === 'master' ? 9 : detail === 'district' ? 4 : 2;
  const rows = detail === 'master' ? 6 : detail === 'district' ? 3 : 1;
  function pt(side, u, t, o = 0) {
    const W = w * (1 - 0.43 * t),
      D = d * (1 - 0.948 * t);
    const perimeter = [
      [-W, D],
      [W, D],
      [W, -D],
      [-W, -D],
    ];
    const a = perimeter[side],
      b = perimeter[(side + 1) % 4];
    const flare = 0.71 * Math.pow(Math.abs(2 * u - 1), 3.2) * Math.pow(1 - t, 1.6);
    return [
      a[0] + (b[0] - a[0]) * u,
      y + h * Math.pow(t, 1.55) + flare + o,
      a[1] + (b[1] - a[1]) * u,
    ];
  }
  for (let s = 0; s < 4; s++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < rows; j++) {
        const u = i / n,
          U = (i + 1) / n,
          t = j / rows,
          T = (j + 1) / rows;
        const a = pt(s, u, t),
          b = pt(s, U, t),
          c = pt(s, U, T),
          d = pt(s, u, T);
        const A = pt(s, u, t, -0.41),
          B = pt(s, U, t, -0.41),
          C = pt(s, U, T, -0.41),
          D = pt(s, u, T, -0.41);
        const color = slate[(i + s) % 5];
        tri(out, 'slate', a, b, c, color);
        tri(out, 'slate', a, c, d, color);
        tri(out, 'red', A, C, B, inside);
        tri(out, 'red', A, D, C, inside);
        if (j === 0) quad4(out, 'slate', b, a, A, B, slate[1]);
      }
  abox(
    out,
    'slate',
    [-w * 0.574, y + h - 0.14, -d * 0.066],
    [w * 0.574, y + h + 0.26, d * 0.066],
    slate[2],
  );
}
function deck(out, y, Y, w, d, detail) {
  abox(out, 'detail', [-w, y - 0.11, -d], [w, y + 0.46, d], cream[2]);
  abox(out, 'red', [-w * 0.75, y + 0.44, -d * 0.71], [w * 0.75, Y, d * 0.71], wood[1]);
  if (detail === 'skyline') return;
  const n = detail === 'master' ? 7 : 4;
  for (const side of [-1, 1]) {
    const z = side * (d * 0.715 + 0.024),
      W = w * 0.75;
    for (let i = 0; i < n; i++) {
      const a = -W + (i * 2 * W) / n,
        b = -W + ((i + 1) * 2 * W) / n;
      const p = [a + 0.21, y + 1.22, z],
        q = [b - 0.21, y + 1.22, z],
        r = [b - 0.21, Y - 0.7, z],
        s = [a + 0.21, Y - 0.7, z];
      if (side > 0) quad4(out, 'glass', p, q, r, s, inside);
      else quad4(out, 'glass', q, p, s, r, inside);
      const z0 = side * (d * 0.89);
      beam(out, 'red', [a, y + 0.42, z0], [a, Y + 0.1, z0], 0.57, 0.61, wood[(i + 1) % 4]);
      if (detail === 'master')
        beam(out, 'detail', [a, y + 1.18, z0], [b, y + 1.18, z0], 0.15, 0.2, cream[1]);
    }
  }
}
function platform(target, detail) {
  function scaled(method) {
    return (slot, ref, points, normal, uv, color) => {
      const n = [normal[0] / 0.575, normal[1], normal[2] / 0.67],
        len = Math.hypot(...n);
      return target[method](
        slot,
        ref,
        points.map(([x, y, z]) => [x * 0.575, y, z * 0.67]),
        n.map((v) => v / len),
        uv,
        color,
      );
    };
  }
  const out = {
    addQuad: scaled('addQuad'),
    addTriangle: scaled('addTriangle'),
    addConvexPolygon: scaled('addConvexPolygon'),
  };
  abox(out, 'base', [-40, -1.5, -34], [40, 3.7, 34], paving);
  abox(out, 'wall', [-37.2, 3.7, -31.4], [37.2, 12.1, 30.55], cream[0]);
  abox(out, 'base', [-38.2, 12.1, -32], [38.2, 15.89, 31.2], cream[1]);
  const n = detail === 'master' ? 32 : detail === 'district' ? 19 : 10;
  for (let j = 0; j < n; j++) {
    const z = 58.89 - (j * 27.8) / n;
    abox(out, 'base', [-16.6, -1.5, z - 27.8 / n - 0.07], [16.6, ((j + 1) * 15.89) / n, z], paving);
  }
  for (const side of [-1, 1])
    beam(
      out,
      'detail',
      [side * 17.2, 0.65, 58.65],
      [side * 17.2, 16.12, 30.92],
      0.56,
      0.64,
      cream[2],
    );
  if (detail !== 'skyline') {
    for (const x of [-27, -19, -10, 0, 10, 19, 27]) {
      abox(out, 'detail', [x - 0.15, 12.23, 30.58], [x + 0.15, 15.76, 30.82], cream[3]);
    }
  }
}
function make(out, detail) {
  platform(out, detail);
  for (const [y, top, w, d, w0, d0, rise] of levels) {
    deck(out, y, top, w, d, detail);
    eaves(out, top - 0.48, rise, w0, d0, detail);
  }
  abox(out, 'slate', [-0.16, 92.33, -0.15], [0.16, 93.39, 0.15], trim);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
