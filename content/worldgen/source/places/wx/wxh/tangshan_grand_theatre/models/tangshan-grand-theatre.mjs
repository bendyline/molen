import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  shell: { slot: 'wall', graph: 'concrete_panel', roughness: 0.9 },
  screen: { slot: 'trim', graph: 'glass_frit_triangular', roughness: 0.8 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  floor: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const wall = ['c6c6bc', 'c8c8bd', 'c4c6bf', 'c7c7c0'].map(rgb);
const screen = ['a8a8a1', 'a5a59e', 'aaa9a2', 'a3a69d'].map(rgb);
const glass = ['647574', '677779', '637474', '697b79', '697979'].map(rgb);
const gray = rgb('a7a79d'),
  crisp = rgb('8e7460'),
  shadow = rgb('a3a79f');
function cladVolume(out, lo, hi, detail, section) {
  const [x, y, z] = lo,
    [X, Y, Z] = hi;
  abox(out, 'shell', lo, hi, wall[section]);
  abox(out, 'roof', [x - 0.19, Y - 0.05, z - 0.2], [X + 0.19, Y + 0.34, Z + 0.2], crisp);
  if (detail === 'skyline') return;
  const n = detail === 'master' ? 22 : detail === 'district' ? 10 : 5;
  for (let i = 0; i < n; i++) {
    const a = x + (i * (X - x)) / n,
      b = x + ((i + 1) * (X - x)) / n;
    const v = Z + 0.08;
    const s = [a + 0.022, y + 0.18, v],
      t = [b - 0.022, y + 0.18, v],
      u = [b - 0.022, Y - 0.1, v],
      p = [a + 0.022, Y - 0.1, v];
    quad4(out, 'screen', s, t, u, p, screen[(i + section) % 4]);
    if (detail === 'master') beam(out, 'metal', s, p, 0.13, 0.13, shadow);
    const B = z - 0.076;
    quad4(
      out,
      'screen',
      [b - 0.022, y + 0.15, B],
      [a + 0.022, y + 0.15, B],
      [a + 0.022, Y - 0.1, B],
      [b - 0.022, Y - 0.1, B],
      screen[(i + 2) % 4],
    );
  }
}
function bayGlazing(out, x, X, z, y, Y, detail, back) {
  const n = detail === 'master' ? 21 : detail === 'district' ? 12 : 6;
  for (let i = 0; i < n; i++) {
    const a = x + (i * (X - x)) / n,
      b = x + ((i + 1) * (X - x)) / n;
    const p = [a, y, z],
      q = [b, y, z],
      r = [b, Y, z],
      s = [a, Y, z];
    if (back) quad4(out, 'glass', q, p, s, r, glass[i % 5]);
    else quad4(out, 'glass', p, q, r, s, glass[i % 5]);
    if (detail !== 'skyline') {
      const Z = z + (back ? -0.07 : 0.07);
      beam(out, 'metal', [a, y, Z], [a, Y, Z], 0.17, 0.21, shadow);
      if (detail === 'master')
        beam(out, 'metal', [a, (Y + y) * 0.56, Z], [b, (Y + y) * 0.56, Z], 0.13, 0.14, shadow);
    }
  }
}
function base(out, detail) {
  for (const side of [-1, 1]) {
    const x = side < 0 ? -103 : 17,
      X = side < 0 ? -17 : 103;
    abox(out, 'floor', [x, -1.6, -70], [X, 1.26, 69], gray);
  }
  abox(out, 'floor', [-18.1, -1.45, -67], [18.1, 0.29, 67], gray);
  const n = detail === 'master' ? 9 : detail === 'district' ? 6 : 4;
  for (let i = 0; i < n; i++) {
    const z = 68.19 + i * 0.8;
    for (const [x, X] of [
      [-89, -17],
      [17, 91],
    ])
      abox(out, 'floor', [x, 0, z], [X, 1.24 - (i * 1.1) / n, z + 0.85], gray);
  }
}

// Fit every tier to the same mapped envelope. Transform normals by inverse transpose.
function make(target, detail) {
  const scale = [1.04, 1.2649800266311586, 0.6],
    offset = [0, 0, 0];
  function fit(method) {
    return (slot, ref, points, normal, uv, color) => {
      const n = normal.map((v, j) => v / scale[j]),
        length = Math.hypot(...n);
      return target[method](
        slot,
        ref,
        points.map((p) => p.map((v, j) => v * scale[j] + offset[j])),
        n.map((v) => v / length),
        uv,
        color,
      );
    };
  }
  const out = {
    addQuad: fit('addQuad'),
    addTriangle: fit('addTriangle'),
    addConvexPolygon: fit('addConvexPolygon'),
  };

  base(out, detail);
  abox(out, 'shell', [-98, 1.26, -66], [-17, 12.3, 64], wall[0]);
  abox(out, 'shell', [17, 1.26, -66], [98, 12.3, 64], wall[1]);
  cladVolume(out, [-101, 12.29, -66], [-16, 35.9, 65.6], detail, 0);
  cladVolume(out, [16, 12.29, -65], [101, 31.9, 65.6], detail, 1);
  cladVolume(out, [36, 31.8, -59], [93, 37.21, -12.2], detail, 2);
  for (const z of [-66.03, 64.04]) {
    const back = z < 0;
    bayGlazing(out, -95, -19, z, 1.28, 12.16, detail, back);
    bayGlazing(out, 19, 96, z, 1.28, 12.16, detail, back);
  }
  abox(out, 'metal', [-18.2, 21.17, -64], [18.2, 22.21, 62.2], crisp);
  abox(out, 'roof', [-18.25, 22.17, -64.06], [18.25, 22.5, 62.27], crisp);
  if (detail !== 'skyline') {
    const n = detail === 'master' ? 27 : 13;
    for (let i = 0; i < n; i++) {
      const z = -63 + (i * 125) / n;
      beam(out, 'metal', [-17.02, 0.3, z], [-17.02, 21.18, z], 0.27, 0.3, shadow);
      beam(out, 'metal', [17.02, 0.3, z], [17.02, 21.18, z], 0.27, 0.3, shadow);
    }
  }
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
