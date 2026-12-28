import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.76 },
  fascia: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.89 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
};
const glazing = ['626f72', '657376', '677575', '5d6a70', '647373'].map(rgb);
const zinc = ['b3b7b2', 'b5bbb8', 'adb2ad', 'b4b7af'].map(rgb);
const warm = ['c2b292', 'baab90', 'bbad94', 'c1b8a2'].map(rgb);
const concrete = rgb('a4a398'),
  limestone = rgb('bdb9ab'),
  trim = rgb('858c8a');

// Paired chainages in the mapped headhouse outline. The adjacent hall remains separate.
const profile = [
  [-72, -16.35, -3],
  [-58, -15.45, -3],
  [-43, -11.2, 3.8],
  [-36, -7.1, 9.7],
  [-26, 0.1, 17],
  [-21, 3.1, 17],
  [15, 3.8, 17],
  [19, 1, 17],
  [27, -5, 10],
  [39, -10.3, 3],
  [55, -15.3, -2],
  [73, -16, -3.6],
];
function make(out, detail) {
  for (let i = 1; i < profile.length; i++) {
    const [x, z, a] = profile[i - 1],
      [X, Z, A] = profile[i];
    const h = (u) => 21.7 + 2.9 * (u / 73) ** 2;
    const n =
      detail === 'master'
        ? Math.ceil((X - x) / 3.4)
        : detail === 'district'
          ? Math.ceil((X - x) / 6.7)
          : 1;
    function band(slot, c, y, Y, front, rear, curve = false) {
      let row = (u, v, w, t) => {
        const step =
          slot === 'fascia'
            ? y < 10
              ? 0.22
              : 0.16
            : slot === 'stone'
              ? 0.35
              : slot === 'roof'
                ? 0.44
                : slot === 'wall'
                  ? 0.1
                  : 0;
        if (u === -72) u -= step;
        if (u === 73) u += step;
        return [
          [u, t + (curve ? h(u) : 0), v + rear],
          [u, t + (curve ? h(u) : 0), w + front],
        ];
      };
      let [b, f] = row(x, z, a, y),
        [B, F] = row(X, Z, A, y),
        [t, g] = row(x, z, a, Y),
        [T, G] = row(X, Z, A, Y);
      quad4(out, slot, f, F, G, g, c);
      quad4(out, slot, B, b, t, T, c);
      quad4(out, slot, g, G, T, t, c);
      quad4(out, slot, b, B, F, f, c);
      if (i === 1) quad4(out, slot, b, f, g, t, c);
      if (i === profile.length - 1) quad4(out, slot, F, B, T, G, c);
    }
    band('stone', concrete, -1.5, 1.03, 3.65, 0);
    band('glass', glazing[i % 5], 1.02, 20.81, 0, 0.28);
    band('fascia', warm[0], 6.04, 6.62, 0.29, 0.1);
    if (detail !== 'skyline') band('fascia', zinc[1], 14.96, 15.35, 0.23, 0.16);
    band('wall', limestone, 20.8, 21.58, 0.44, 0.17);
    // Carry the spandrel up to the rising soffit on both end wings.
    for (const [u, v, w] of [
      [a, A, 1],
      [z + 0.28, Z + 0.28, -1],
    ]) {
      const l = [x, 20.79, u + w * 0.08],
        r = [X, 20.79, v + w * 0.08],
        t = [x, h(x) - 0.64, u + w * 0.08],
        T = [X, h(X) - 0.64, v + w * 0.08];
      if (w === 1) quad4(out, 'wall', l, r, T, t, limestone);
      else quad4(out, 'wall', r, l, t, T, limestone);
    }
    for (const [u, v, w] of [
      [-72, -16.07, -3],
      [73, -15.72, -3.6],
    ])
      if ((i === 1 && u < 0) || (i === profile.length - 1 && u > 0)) {
        const a0 = [u, 21.56, v],
          a1 = [u, 21.56, w],
          a2 = [u, h(u) - 1, w],
          a3 = [u, h(u) - 1, v];
        if (u < 0) quad4(out, 'wall', a0, a1, a2, a3, limestone);
        else quad4(out, 'wall', a1, a0, a3, a2, limestone);
      }
    band('roof', zinc[i % 4], -1.47, 0.08, 4.42, -0.12, true);
    for (let j = 0; j < n; j++) {
      const u = x + ((X - x) * j) / n,
        w = a + ((A - a) * j) / n;
      if (detail !== 'skyline') {
        abox(out, 'trim', [u - 0.09, 1, w - 0.13], [u + 0.09, 20.98, w + 0.22], trim);
        if (detail === 'master')
          for (const y of [3.3, 10.73, 18.14])
            beam(
              out,
              'trim',
              [u, y, w + 0.1],
              [u + (X - x) / n, y, w + (A - a) / n + 0.1],
              0.12,
              0.12,
              trim,
            );
      }
      if (j === 0 || (X - x > 24 && j % 3 === 0))
        beam(out, 'fascia', [u, 1, w + 2.1], [u, h(u) - 1.25, w + 3.18], 0.74, 0.76, zinc[2]);
    }
  }
  abox(out, 'fascia', [-20, 19.85, 17.25], [14, 21.16, 21.66], warm[1]);
  // The low entrance projects onto the plaza.
  abox(out, 'stone', [-26, -1.5, 19], [19, 1.05, 29.4], concrete);
  abox(out, 'glass', [-25.68, 1, 16.92], [18.72, 8.68, 28.89], glazing[3]);
  abox(out, 'fascia', [-26.1, 8.65, 16.89], [19.1, 9.54, 30.1], zinc[2]);
  const count = detail === 'master' ? 18 : detail === 'district' ? 11 : 6;
  for (let j = 0; j <= count; j++) {
    const x = -25.57 + (44.12 * j) / count;
    abox(out, 'trim', [x - 0.1, 1, 28.75], [x + 0.1, 8.72, 29.08], trim);
  }
  abox(out, 'fascia', [-25.81, 5.22, 28.7], [18.85, 5.85, 29.5], warm[3]);
  for (let j = 0; j < 6; j++)
    abox(
      out,
      'stone',
      [-19, -0.4, 29.2 + j * 0.41],
      [13, 1 - j * 0.16, 29.66 + j * 0.41],
      concrete,
    );
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
