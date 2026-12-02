import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'tile_glazed', roughness: 0.8 },
  frame: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.89 },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  rail: { slot: 'trim', graph: 'stone_marble', roughness: 0.89 },
  pier: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32 },
};
const tile = ['657569', '647165', '707b6d', '68786c', '65766a'].map(rgb);
const red = ['a66c58', '9f6552', 'a46a57', 'a16a57'].map(rgb);
const granite = rgb('aaa59a'),
  pale = rgb('c7c1ad'),
  pier = rgb('b4ad9b');
const under = rgb('746c59'),
  window = rgb('6c6659');
function roof(out, halfX, halfZ, y, h, detail) {
  const n = detail === 'master' ? 12 : detail === 'district' ? 7 : 3;
  const levels = detail === 'master' ? 7 : detail === 'district' ? 4 : 2;
  const p = (i, u, t, off = 0) => {
    const x = halfX * (1 - 0.47 * t),
      z = halfZ * (1 - 0.93 * t);
    const vertices = [
      [-x, z],
      [x, z],
      [x, -z],
      [-x, -z],
    ];
    const a = vertices[i],
      b = vertices[(i + 1) % 4];
    const rise = 0.99 * Math.pow(Math.abs(2 * u - 1), 3.5) * Math.pow(1 - t, 1.8);
    return [
      a[0] + (b[0] - a[0]) * u,
      y + h * Math.pow(t, 1.78) + rise + off,
      a[1] + (b[1] - a[1]) * u,
    ];
  };
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < levels; j++) {
        const u = i / n,
          v = (i + 1) / n,
          t = j / levels,
          T = (j + 1) / levels;
        const a = p(side, u, t),
          b = p(side, v, t),
          c = p(side, v, T),
          d = p(side, u, T);
        const A = p(side, u, t, -0.43),
          B = p(side, v, t, -0.43),
          C = p(side, v, T, -0.43),
          D = p(side, u, T, -0.43);
        const color = tile[(side + i) % 5];
        tri(out, 'roof', a, b, c, color);
        tri(out, 'roof', a, c, d, color);
        tri(out, 'frame', A, C, B, under);
        tri(out, 'frame', A, D, C, under);
        if (j === 0) quad4(out, 'roof', b, a, A, B, tile[(side + i + 1) % 5]);
      }
  abox(
    out,
    'roof',
    [-halfX * 0.535, y + h - 0.085, -halfZ * 0.087],
    [halfX * 0.535, y + h + 0.27, halfZ * 0.087],
    tile[3],
  );
}
function deck(out, w, d, y, Y, detail, level) {
  abox(out, 'rail', [-w, y - 0.29, -d], [w, y + 0.09, d], pale);
  abox(out, 'frame', [-w * 0.68, y + 0.1, -d * 0.66], [w * 0.68, Y, d * 0.66], red[level]);
  const n = detail === 'master' ? 8 : detail === 'district' ? 6 : 4;
  for (const z of [-d * 0.664, d * 0.664]) {
    for (let i = 0; i < n; i++) {
      const x = -w * 0.65 + (i * w * 1.3) / n,
        X = x + (w * 1.3) / n;
      const a = [x + 0.12, y + 0.92, z],
        b = [X - 0.12, y + 0.92, z],
        c = [X - 0.12, Y - 0.31, z],
        d = [x + 0.12, Y - 0.31, z];
      if (z > 0) quad4(out, 'glass', a, b, c, d, window);
      else quad4(out, 'glass', b, a, d, c, window);
    }
  }
  if (detail === 'skyline') return;
  for (const z of [-d * 0.83, d * 0.83]) {
    for (const k of [0, 1, 2, 3, 4]) {
      const x = w * (-0.91 + k * 0.455);
      if (level === 0)
        lathe(
          out,
          'rail',
          [x, z],
          [
            [y, 0.4, 0.4],
            [y + 0.28, 0.31, 0.31],
            [Y, 0.27, 0.27],
          ],
          detail === 'master' ? 9 : 6,
          pale,
        );
      else beam(out, 'frame', [x, y, z], [x, Y, z], 0.37, 0.39, red[(k + level) % 4]);
    }
  }
  for (const x of [-w * 0.91, w * 0.91]) {
    if (level === 0)
      lathe(
        out,
        'rail',
        [x, 0],
        [
          [y, 0.4, 0.4],
          [y + 0.28, 0.31, 0.31],
          [Y, 0.27, 0.27],
        ],
        detail === 'master' ? 9 : 6,
        pale,
      );
    else beam(out, 'frame', [x, y, 0], [x, Y, 0], 0.33, 0.38, red[0]);
  }
}
function railing(out, x0, x1, z, y, n) {
  beam(out, 'rail', [x0, y + 0.88, z], [x1, y + 0.88, z], 0.17, 0.2, pale);
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    beam(out, 'rail', [x, y, z], [x, y + 0.9, z], 0.17, 0.17, pale);
  }
}
function platform(out, detail) {
  const ring = [
    [-11, 8],
    [8.5, 8.7],
    [12.4, 4.2],
    [11.8, -7.1],
    [4.5, -10.2],
    [-10.1, -9.2],
    [-13, -3],
  ];
  const rings = [0, 2.42, 3.12].map((y, i) =>
    ring.map(([x, z]) => [x * (1 - i * 0.023), y, z * (1 - i * 0.028)]),
  );
  loft(out, 'foundation', rings, granite);
  abox(out, 'rail', [-11.8, 3.07, -8.55], [11.7, 3.39, 8.72], pale);
  const bridgeZ = 2.75,
    x = 10.2,
    X = 26.4,
    h = 3.24;
  abox(out, 'pier', [x, 2.96, -bridgeZ], [X, h, bridgeZ], pier);
  for (const center of [14, 22.25]) {
    const n = detail === 'master' ? 10 : detail === 'district' ? 7 : 4;
    for (const sign of [-1, 1]) {
      const z = sign * bridgeZ,
        radius = 3.15;
      for (let i = 0; i < n; i++) {
        const a = (i * Math.PI) / n,
          b = ((i + 1) * Math.PI) / n;
        const p = [center + radius * Math.cos(a), 1.92 * Math.sin(a), z];
        const q = [center + radius * Math.cos(b), 1.92 * Math.sin(b), z];
        const P = [p[0], h, z],
          Q = [q[0], h, z];
        if (sign > 0) quad4(out, 'pier', q, p, P, Q, pier);
        else quad4(out, 'pier', p, q, Q, P, pier);
        if (sign > 0) quad4(out, 'foundation', p, q, [q[0], q[1], -z], [p[0], p[1], -z], granite);
      }
    }
    abox(out, 'pier', [center - 4.1, 0, -bridgeZ], [center - 3.14, 2.99, bridgeZ], pier);
    abox(out, 'pier', [center + 3.14, 0, -bridgeZ], [center + 4.18, 2.99, bridgeZ], pier);
  }
  if (detail !== 'skyline') {
    for (const z of [-2.63, 2.63]) railing(out, 11.1, 25.8, z, h, detail === 'master' ? 12 : 7);
    for (const z of [-8.12, 8.12]) railing(out, -11.1, 10.9, z, 3.39, detail === 'master' ? 12 : 7);
  }
}
function make(out, detail) {
  platform(out, detail);
  const levels = [
    [6.8, 5.5, 3.39, 8.3, 8.43, 7.22, 3.32],
    [5.41, 4.63, 8.1, 12.42, 7.02, 5.88, 3.44],
    [4.17, 3.6, 12.19, 16.4, 5.68, 4.78, 4.99],
  ];
  for (let i = 0; i < levels.length; i++) {
    const [w, d, y, Y, x, z, h] = levels[i];
    deck(out, w, d, y, Y, detail, i);
    roof(out, x, z, Y - 0.2, h, detail);
  }
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
