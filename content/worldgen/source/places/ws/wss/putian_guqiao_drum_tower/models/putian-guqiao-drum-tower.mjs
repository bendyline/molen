import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wash: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  frame: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86 },
  relief: { slot: 'trim', graph: 'stone_limestone', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.31 },
};
const red = ['a35745', 'ac5a46', '9d5142', 'b5594b'].map(rgb);
const tile = ['68716b', '6a736e', '65706a', '68726b', '6e756c'].map(rgb);
const base = rgb('9f9c90'),
  pale = rgb('b4ad9e'),
  dark = rgb('70685a'),
  glass = rgb('514443');
function gateBlock(out, detail) {
  const w = 21.6,
    d = 8.7,
    span = 3.37,
    spring = 2.44,
    arch = 2.01,
    height = 7.93;
  const sideZ = (x, z) => z * (d - 0.019 * Math.abs(x));
  for (const s of [-1, 1]) {
    const z = s * d;
    const p = (x, y) => [x, y, sideZ(x, s) * (1 - (0.043 * y) / height)];
    function face(a, b, c, d, slot, color) {
      if (s > 0) quad4(out, slot, a, b, c, d, color);
      else quad4(out, slot, b, a, d, c, color);
    }
    for (const [x, X] of [
      [-w, -span],
      [span, w],
    ]) {
      face(p(x, 0), p(X, 0), p(X, 1.42), p(x, 1.42), 'stone', base);
      face(p(x, 1.42), p(X, 1.42), p(X, height), p(x, height), 'wash', red[0]);
    }
    const n = detail === 'master' ? 20 : detail === 'district' ? 12 : 6;
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI) / n,
        b = ((i + 1) * Math.PI) / n;
      const x = span * Math.cos(a),
        X = span * Math.cos(b),
        y = spring + arch * Math.sin(a),
        Y = spring + arch * Math.sin(b);
      const outer = (a, o) => [
        (span + 0.35) * Math.cos(a),
        spring + (arch + 0.35) * Math.sin(a),
        z * (1 - (0.043 * o) / height) + s * 0.05,
      ];
      face(p(X, Y), p(x, y), p(x, height), p(X, height), 'wash', red[1]);
      const A = outer(a, y),
        B = outer(b, Y);
      face(p(X, Y), p(x, y), A, B, 'relief', pale);
      if (s > 0) {
        const m = p(x, y),
          n = p(X, Y);
        quad4(out, 'relief', m, n, [n[0], n[1], -n[2]], [m[0], m[1], -m[2]], base);
      }
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * w;
    const a = [x, 0, d - 0.019 * w],
      b = [x, 0, -d + 0.019 * w],
      c = [x, height, (-d + 0.019 * w) * 0.957],
      e = [x, height, (d - 0.019 * w) * 0.957];
    if (sign > 0) quad4(out, 'wash', a, b, c, e, red[2]);
    else quad4(out, 'wash', b, a, e, c, red[2]);
    const X = sign * span;
    const u = [X, 0, d],
      v = [X, 0, -d],
      t = [X, spring, -d * 0.975],
      q = [X, spring, d * 0.975];
    if (sign < 0) quad4(out, 'relief', u, v, t, q, pale);
    else quad4(out, 'relief', v, u, q, t, pale);
  }
  abox(out, 'stone', [-22, 7.89, -8.46], [22, 8.27, 8.46], pale);
}
function eaves(out, y, h, w, d, detail) {
  const n = detail === 'master' ? 13 : detail === 'district' ? 7 : 3;
  const rows = detail === 'master' ? 6 : detail === 'district' ? 4 : 2;
  function p(side, u, t, o = 0) {
    const W = w * (1 - 0.39 * t),
      D = d * (1 - 0.943 * t);
    const corners = [
      [-W, D],
      [W, D],
      [W, -D],
      [-W, -D],
    ];
    const a = corners[side],
      b = corners[(side + 1) % 4];
    const flare = 1.35 * Math.pow(Math.abs(2 * u - 1), 3.8) * Math.pow(1 - t, 1.46);
    return [
      a[0] + (b[0] - a[0]) * u,
      y + h * Math.pow(t, 1.68) + flare + o,
      a[1] + (b[1] - a[1]) * u,
    ];
  }
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < n; i++)
      for (let k = 0; k < rows; k++) {
        const u = i / n,
          U = (i + 1) / n,
          t = k / rows,
          T = (k + 1) / rows;
        const a = p(side, u, t),
          b = p(side, U, t),
          c = p(side, U, T),
          d = p(side, u, T);
        const A = p(side, u, t, -0.4),
          B = p(side, U, t, -0.4),
          C = p(side, U, T, -0.4),
          D = p(side, u, T, -0.4);
        const c0 = tile[(i + side) % 5];
        tri(out, 'roof', a, b, c, c0);
        tri(out, 'roof', a, c, d, c0);
        tri(out, 'frame', A, C, B, dark);
        tri(out, 'frame', A, D, C, dark);
        if (k === 0) quad4(out, 'roof', b, a, A, B, tile[0]);
      }
  abox(
    out,
    'roof',
    [-w * 0.625, y + h - 0.57, -d * 0.078],
    [w * 0.625, y + h + 0.28, d * 0.078],
    tile[2],
  );
  if (detail === 'master')
    for (const x of [-w * 0.61, w * 0.61]) {
      const s = x > 0 ? 1 : -1;
      beam(
        out,
        'roof',
        [x, y + h - 0.05, 0],
        [x + 0.71 * s, y + h + 0.64, 0.08],
        0.14,
        0.2,
        tile[3],
      );
    }
}
function hall(out, y, top, w, d, detail) {
  abox(out, 'frame', [-w * 0.79, y - 0.05, -d * 0.72], [w * 0.79, top + 0.2, d * 0.72], red[1]);
  const n = detail === 'master' ? 11 : detail === 'district' ? 7 : 4;
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const x = -w * 0.75 + (i * 1.5 * w) / n,
        X = -w * 0.75 + ((i + 1) * 1.5 * w) / n,
        z = s * (d * 0.72 + 0.055);
      const a = [x + 0.17, y + 0.7, z],
        b = [X - 0.17, y + 0.7, z],
        c = [X - 0.17, top - 0.39, z],
        e = [x + 0.17, top - 0.39, z];
      if (s > 0) quad4(out, 'glass', a, b, c, e, glass);
      else quad4(out, 'glass', b, a, e, c, glass);
      if (detail !== 'skyline') {
        const Z = s * d * 0.89;
        beam(out, 'frame', [x, y, Z], [x, top, Z], 0.46, 0.45, red[i % 4]);
      }
    }
    if (detail !== 'skyline') {
      const z = s * d * 0.91;
      beam(out, 'frame', [-w * 0.83, y + 0.9, z], [w * 0.83, y + 0.9, z], 0.17, 0.18, red[0]);
    }
  }
}
function make(out, detail) {
  gateBlock(out, detail);
  for (const x of [-21.6, 3.37]) abox(out, 'stone', [x, -2, -8.67], [x + 18.23, 0.1, 8.67], base);
  if (detail !== 'skyline')
    for (const z of [-8.23, 8.23]) {
      for (const y of [8.5, 9.32])
        beam(out, 'relief', [-21.8, y, z], [21.8, y, z], 0.14, 0.15, pale);
      const count = detail === 'master' ? 26 : 16;
      for (let j = 0; j <= count; j++) {
        const x = -21.7 + (43.4 * j) / count;
        beam(out, 'relief', [x, 8.24, z], [x, 9.37, z], 0.18, 0.19, pale);
      }
    }
  hall(out, 8.27, 13.03, 17.8, 6.8, detail);
  eaves(out, 12.59, 4.17, 20.4, 8.75, detail);
  hall(out, 14.42, 17.92, 14.2, 5.45, detail);
  eaves(out, 17.55, 4.58, 17.3, 7.21, detail);
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'));
export const buildSkyline = outward((out) => make(out, 'skyline'));
