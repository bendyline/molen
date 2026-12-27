import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  red: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.87 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  balustrade: { slot: 'trim', graph: 'stone_marble', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87 },
  face: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.29 },
};
const red = ['a46d5b', 'a16757', 'a8715d', 'a06652'].map(rgb);
const slate = ['6a706a', '6c746d', '68706a', '727870', '6c736c'].map(rgb);
const ivory = rgb('c5c1b5'),
  gray = rgb('a9a69a'),
  beamDark = rgb('7f6d58'),
  trim = rgb('938b74');
const glass = ['79675a', '6b665b', '726b60'].map(rgb);
function roofPoint(halfX, halfZ, y, rise, side, t, v, offset) {
  const w = halfX * (1 - 0.52 * v),
    d = halfZ * (1 - 0.95 * v);
  const p = [
    [-w, d],
    [w, d],
    [w, -d],
    [-w, -d],
  ];
  const a = p[side],
    b = p[(side + 1) % 4];
  const lift = 1.43 * Math.pow(Math.abs(t * 2 - 1), 4) * Math.pow(1 - v, 1.7);
  return [
    a[0] + (b[0] - a[0]) * t,
    y + rise * Math.pow(v, 1.77) + lift + offset,
    a[1] + (b[1] - a[1]) * t,
  ];
}
function tierRoof(out, x, z, y, up, detail) {
  const n = detail === 'master' ? 12 : detail === 'district' ? 6 : 3;
  const rows = detail === 'master' ? 6 : detail === 'district' ? 3 : 1;
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < rows; j++) {
        const u = i / n,
          U = (i + 1) / n,
          t = j / rows,
          T = (j + 1) / rows;
        const at = (u, v, off = 0) => roofPoint(x, z, y, up, side, u, v, off);
        const a = at(u, t),
          b = at(U, t),
          c = at(U, T),
          d = at(u, T);
        tri(out, 'roof', a, b, c, slate[(i + side) % 5]);
        tri(out, 'roof', a, c, d, slate[(i + side) % 5]);
        const A = at(u, t, -0.4),
          B = at(U, t, -0.4),
          C = at(U, T, -0.4),
          D = at(u, T, -0.4);
        tri(out, 'red', A, C, B, beamDark);
        tri(out, 'red', A, D, C, beamDark);
        if (j === 0) quad4(out, 'face', b, a, A, B, trim);
      }
  abox(
    out,
    'roof',
    [-0.487 * x, y + up - 0.58, -0.069 * z],
    [0.487 * x, y + up + 0.27, 0.069 * z],
    slate[2],
  );
}
function pillaredDeck(out, w, d, y, Y, detail, roofX, roofZ, rise) {
  if (y > 5) abox(out, 'red', [-w + 0.21, y - 2, -d + 0.21], [w - 0.21, y, d - 0.21], red[1]);
  abox(out, 'balustrade', [-w, y, -d], [w, y + 0.44, d], ivory);
  abox(out, 'red', [-w * 0.72, y + 0.44, -d * 0.7], [w * 0.72, Y + 1, d * 0.7], red[0]);
  const n = detail === 'master' ? 6 : detail === 'district' ? 4 : 2;
  for (const sign of [-1, 1]) {
    for (let i = 0; i <= n; i++) {
      const x = -0.91 * w + (1.82 * w * i) / n,
        z = sign * 0.86 * d;
      if (detail !== 'skyline') {
        const v = (1 - Math.abs(z) / roofZ) / 0.95;
        const t = (1 + x / (roofX * (1 - 0.52 * v))) / 2;
        const cap = roofPoint(roofX, roofZ, Y - 0.33, rise, 0, t, v, -0.16);
        beam(out, 'red', [x, y + 0.42, z], [x, cap[1], z], 0.37, 0.45, red[(i + 2) % 4]);
      }
      if (i === n || detail === 'skyline') continue;
      const next = x + (1.82 * w) / n,
        z1 = sign * (d * 0.7 + 0.042);
      const l = Math.max(x + 0.26, -w * 0.717),
        r = Math.min(next - 0.26, w * 0.717);
      if (r <= l) continue;
      const a = [l, y + 1.45, z1],
        b = [r, y + 1.45, z1],
        c = [r, Y - 0.78, z1],
        e = [l, Y - 0.78, z1];
      if (sign > 0) quad4(out, 'window', a, b, c, e, glass[i % 3]);
      else quad4(out, 'window', b, a, e, c, glass[i % 3]);
    }
  }
}
function railing(out, w, d, level, detail, frontOpen) {
  if (detail === 'skyline') return;
  const n = detail === 'master' ? 8 : 4,
    height = 0.89;
  const ring = [
    [-w, d],
    [w, d],
    [w, -d],
    [-w, -d],
  ];
  for (let side = 0; side < 4; side++) {
    if (side === 0 && frontOpen) continue;
    const a = ring[side],
      b = ring[(side + 1) % 4];
    const P = (i, y) => [a[0] + ((b[0] - a[0]) * i) / n, y, a[1] + ((b[1] - a[1]) * i) / n];
    beam(out, 'balustrade', P(0, level + height), P(n, level + height), 0.16, 0.2, ivory);
    for (let i = 0; i <= n; i++)
      beam(out, 'balustrade', P(i, level), P(i, level + height), 0.11, 0.14, ivory);
  }
}
function make(out, detail) {
  abox(out, 'stone', [-17.5, -5, -14.5], [17.5, 4.5, 14.5], gray);
  const n = detail === 'master' ? 23 : detail === 'district' ? 11 : 6;
  for (let i = 0; i < n; i++)
    abox(
      out,
      'stone',
      [-7, -4, 14.5 + (9 * i) / n],
      [7, 4.5 - (4 * i) / n, 14.5 + (9 * (i + 1)) / n],
      gray,
    );
  const decks = [
    [15.5, 12.5, 4.5, 12.5, 17.5, 14, 4.5],
    [12.5, 10, 14, 21, 15, 12.8, 4.5],
    [10, 8, 22, 29, 13, 10.7, 6],
  ];
  for (const [w, d, y, Y, x, z, h] of decks) {
    pillaredDeck(out, w, d, y, Y, detail, x, z, h);
    tierRoof(out, x, z, Y - 0.33, h, detail);
    railing(out, w - 0.2, d - 0.2, y + 0.43, detail, y === 4.5);
  }
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'));
export const buildSkyline = outward((out) => make(out, 'skyline'));
