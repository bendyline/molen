import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  gableRoof,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  old: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
  screen: { slot: 'trim', graph: 'glass_frit_triangular', roughness: 0.81 },
  line: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  apron: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81 },
};
const brick = ['aba595', 'afa797', 'aa9e8c', 'ada795'].map(rgb);
const screen = ['c7cac2', 'c7c7be', 'bcc4bd', 'c3c6be'].map(rgb);
const glass = ['667574', '6b7b77', '687773', '6e7d7a', '65746e'].map(rgb);
const trim = rgb('989b92'),
  plaza = rgb('aeaa9e'),
  roof = rgb('8e9186'),
  bone = rgb('bcb7aa');
function olderWing(out, x, z, w, d, h, index, detail) {
  const base = 1.17;
  abox(out, 'old', [x - w, base, z - d], [x + w, h, z + d], brick[index % 4]);
  abox(
    out,
    'wall',
    [x - w - 0.14, h - 0.54, z - d - 0.12],
    [x + w + 0.14, h - 0.11, z + d + 0.12],
    bone,
  );
  gableRoof(out, 'roof', [x - w, z], [x + w, z], 2 * d, h, h + (index === 1 ? 3.1 : 2.5), roof, {
    overhang: 0.62,
    endSlot: 'old',
    endColor: brick[index % 4],
  });
  const n = detail === 'master' ? 12 : detail === 'district' ? 7 : 4;
  for (let i = 0; i < n; i++) {
    const x0 = x - w + 1.5 + (i * (2 * w - 3.0)) / n,
      w0 = ((2 * w - 3.0) / n) * 0.58;
    for (const side of [-1, 1]) {
      const z0 = z + side * (d + 0.037);
      const a = [x0, 4.26, z0],
        b = [x0 + w0, 4.26, z0],
        c = [x0 + w0, 10.97, z0],
        e = [x0, 10.97, z0];
      if (side > 0) quad4(out, 'glass', a, b, c, e, glass[(index + i) % 5]);
      else quad4(out, 'glass', b, a, e, c, glass[(index + i) % 5]);
      if (detail === 'master') beam(out, 'line', a, e, 0.13, 0.15, trim);
    }
  }
}
function extension(out, lo, hi, detail) {
  const [x, y, z] = lo,
    [X, Y, Z] = hi;
  abox(out, 'wall', lo, hi, bone);
  abox(out, 'roof', [x - 0.08, Y - 0.07, z - 0.09], [X + 0.08, Y + 0.21, Z + 0.09], roof);
  if (detail === 'skyline') return;
  const n = detail === 'master' ? 12 : 7;
  for (let i = 0; i < n; i++) {
    const a = x + (i * (X - x)) / n,
      b = x + ((i + 1) * (X - x)) / n;
    const p = [a + 0.03, y + 0.21, Z + 0.09],
      q = [b - 0.03, y + 0.21, Z + 0.09],
      r = [b - 0.03, Y - 0.23, Z + 0.09],
      s = [a + 0.03, Y - 0.23, Z + 0.09];
    quad4(out, 'screen', p, q, r, s, screen[i % 4]);
    if (detail === 'master') beam(out, 'line', p, s, 0.13, 0.15, trim);
  }
}
function passage(out, x, X, z, Z, detail) {
  const y = 1.17,
    Y = 8.13;
  abox(out, 'apron', [x, 0, z], [X, y, Z], plaza);
  abox(out, 'wall', [x, Y, z], [X, Y + 0.36, Z], bone);
  abox(out, 'roof', [x, Y + 0.36, z], [X, Y + 0.53, Z], roof);
  const n = detail === 'master' ? 20 : detail === 'district' ? 12 : 6;
  for (let i = 0; i < n; i++) {
    const from = x + (i * (X - x)) / n,
      to = x + ((i + 1) * (X - x)) / n;
    const a = [from, y, Z],
      b = [to, y, Z],
      c = [to, Y, Z],
      d = [from, Y, Z];
    quad4(out, 'glass', a, b, c, d, glass[i % 5]);
    quad4(out, 'glass', [to, y, z], [from, y, z], [from, Y, z], [to, Y, z], glass[(i + 1) % 5]);
    if (detail !== 'skyline') beam(out, 'line', a, d, 0.21, 0.22, trim);
  }
}
function make(out, detail) {
  abox(out, 'apron', [-107, 0, -62], [106, 1.17, 36], plaza);
  olderWing(out, -49, -23, 19.6, 23.7, 15.47, 0, detail);
  olderWing(out, 0, -26.3, 19.6, 25.7, 17.4, 1, detail);
  olderWing(out, 50, -22.2, 19.1, 21.7, 15.1, 2, detail);
  passage(out, -77, 81, -24.9, -9.84, detail);
  extension(out, [-103, 1.17, -38.1], [-67, 17.2, 27.1], detail);
  extension(out, [68, 1.17, -42.8], [102, 17.8, 22.9], detail);
  for (const x of [-83.2, 84.1])
    abox(out, 'apron', [x - 15.2, 0, 25.9], [x + 15.2, 0.94, 33.54], plaza);
  if (detail !== 'skyline') {
    for (const x of [-47, -29, 29, 47]) {
      abox(out, 'apron', [x - 3.41, 1.17, 11.6], [x + 3.41, 1.74, 13.56], bone);
    }
  }
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
