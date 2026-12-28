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
const brick = ['a6a29a', 'a7a7a3', 'aaa8a4', 'a9a598'].map(rgb);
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

function make(out, detail) {
  // Local X points north. The two long galleries frame an open court to the east.
  abox(out, 'apron', [-103, -1.65, -66], [102, 1.17, 68], plaza);
  olderWing(out, 0, -49.5, 49, 11, 14, 1, detail);
  for (const side of [-1, 1]) {
    const x = side * 73;
    olderWing(out, x, 21, 23, side > 0 ? 45 : 40, 15.1, side > 0 ? 2 : 3, detail);
    extension(out, [x - 23, 1.16, -62], [x + 23, 13.5, side > 0 ? -24 : -19], detail);
    abox(out, 'wall', [x - 24, 9, -41], [x + 24, 9.55, -31], bone);
    // Shallow stone porch on the courtyard side.
    const X = side * 49.98;
    abox(out, 'line', [X - 2.3, 12.2, 7], [X + 2.3, 13.15, 31], trim);
    abox(out, 'glass', [X - 0.1, 1.18, 9], [X + 0.1, 11.8, 29], glass[0]);
    for (let j = 0; j < 6; j++) {
      let z = 8 + j * 4.4;
      abox(
        out,
        'wall',
        [X - side * 1.62 - 0.5, 1.15, z - 0.55],
        [X - side * 1.62 + 0.5, 12.22, z + 0.55],
        bone,
      );
    }
    for (const z of [4, 34])
      abox(out, 'line', [X - 0.2, 5, z - 1.1], [X + 0.2, 11.7, z + 1.1], rgb('713d35'));
  }
  for (let j = 0; j < 9; j++)
    abox(
      out,
      'apron',
      [-24 + j * 0.04, -0.65, 68 + j * 0.8],
      [24 - j * 0.04, 1.16 - 0.13 * j, 68.81 + j * 0.8],
      plaza,
    );
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
