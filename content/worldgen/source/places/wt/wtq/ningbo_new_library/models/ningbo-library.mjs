import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  facade: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.24 },
};
const warm = ['bcb5a5', 'c4bead', 'c5bdb0', 'c9c1ae', 'b9b3a4'].map(rgb);
const stone = rgb('aeac9e');
const shadow = rgb('6b6e64');
const glass = ['66848a', '65818a', '577278', '627b83', '74929a'].map(rgb);
const gray = rgb('919b97');
const slabs = [
  { lo: [-53, 3.7, -42], hi: [53, 9.7, 35], omit: [0, 3] },
  { lo: [-49, 10.5, -40], hi: [44, 15.7, 34], omit: [0] },
  { lo: [-43, 16.6, -37], hi: [43, 22.25, 30], omit: [0, 1] },
  { lo: [-36, 22.8, -31], hi: [31, 28.8, 26], omit: [0] },
];
function ledge(out, slab, detail) {
  const { lo, hi, omit } = slab;
  const corners = [
    [lo[0], hi[2]],
    [lo[0], lo[2]],
    [hi[0], lo[2]],
    [hi[0], hi[2]],
  ];
  const wall = (a, b, u, y) => [a[0] + (b[0] - a[0]) * u, y, a[1] + (b[1] - a[1]) * u];
  for (let side = 0; side < 4; side++) {
    const a = corners[side],
      b = corners[(side + 1) % 4];
    const count = detail === 'master' ? 16 : detail === 'district' ? 8 : 4;
    for (let i = 0; i < count; i++) {
      const p = i / count,
        q = (i + 1) / count;
      const recess = omit.includes(side) && Math.abs((p + q) * 0.5 - 0.52) < 0.27;
      const face = recess ? 'window' : 'facade';
      const palette = recess ? glass : warm;
      const y = lo[1] + 0.05,
        Y = hi[1] - 0.15;
      quad4(
        out,
        face,
        wall(a, b, p, y),
        wall(a, b, p, Y),
        wall(a, b, q, Y),
        wall(a, b, q, y),
        palette[(i + side) % palette.length],
      );
      if (detail !== 'skyline' && recess)
        beam(out, 'trim', wall(a, b, p, y), wall(a, b, p, Y), 0.13, 0.15, gray);
    }
  }
  abox(
    out,
    'roof',
    [lo[0] - 0.31, hi[1] - 0.04, lo[2] - 0.33],
    [hi[0] + 0.33, hi[1] + 0.28, hi[2] + 0.3],
    warm[2],
  );
  abox(
    out,
    'facade',
    [lo[0] - 0.1, lo[1] - 0.19, lo[2] - 0.2],
    [hi[0] + 0.11, lo[1] + 0.1, hi[2] + 0.2],
    warm[0],
  );
}
function build(out, detail) {
  abox(out, 'base', [-58, 0, -45], [57, 0.42, 42], stone);
  abox(out, 'window', [-49, 0.42, -37], [48, 4.0, 37], glass[2]);
  abox(out, 'window', [-37, 3.65, -24], [36, 28.4, 22], glass[0]);
  for (const slab of slabs) ledge(out, slab, detail);
  abox(out, 'window', [-15, 28.5, -11], [21, 29.6, 14], glass[2]);
  abox(out, 'roof', [-15.6, 29.6, -11.55], [21.55, 29.94, 14.57], stone);
  if (detail !== 'skyline') {
    for (let x = -48; x < 49; x += 4.4)
      beam(out, 'trim', [x, 0.44, 37.1], [x, 3.86, 37.1], 0.13, 0.15, gray);
    for (const y of [9.8, 15.9, 22.3]) {
      abox(out, 'trim', [-14, y, 27], [12, y + 0.13, 33.7], gray);
      abox(out, 'base', [-11, y - 0.04, 24.4], [14, y + 0.16, 31.0], shadow);
    }
  }
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
