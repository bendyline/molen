import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
    [-0.487 * x, y + up - 0.13, -0.069 * z],
    [0.487 * x, y + up + 0.27, 0.069 * z],
    slate[2],
  );
}
function pillaredDeck(out, w, d, y, Y, detail) {
  abox(out, 'balustrade', [-w, y, -d], [w, y + 0.44, d], ivory);
  abox(out, 'red', [-w * 0.72, y + 0.44, -d * 0.7], [w * 0.72, Y, d * 0.7], red[0]);
  const n = detail === 'master' ? 6 : detail === 'district' ? 4 : 2;
  for (const sign of [-1, 1]) {
    for (let i = 0; i <= n; i++) {
      const x = -0.91 * w + (1.82 * w * i) / n,
        z = sign * 0.86 * d;
      if (detail !== 'skyline')
        beam(out, 'red', [x, y + 0.48, z], [x, Y + 0.22, z], 0.37, 0.45, red[(i + 2) % 4]);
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
function terrace(out, detail) {
  const rings = [
    [
      [-18, 24],
      [18, 24],
      [21, 20],
      [21, -17],
      [17, -21],
      [-17, -21],
      [-21, -17],
      [-21, 20],
    ],
    [
      [-17.5, 23.1],
      [17.5, 23.1],
      [20.5, 19.5],
      [20.5, -16.4],
      [16.9, -20.5],
      [-16.9, -20.5],
      [-20.5, -16.4],
      [-20.5, 19.5],
    ],
  ];
  loft(
    out,
    'stone',
    rings.map((pts, i) => pts.map(([x, z]) => [x, 4.46 * i, z])),
    gray,
  );
  const count = detail === 'master' ? 19 : detail === 'district' ? 11 : 6;
  for (let i = 0; i < count; i++) {
    const z = 35.4 - (i * 11.32) / count;
    abox(
      out,
      'stone',
      [-7.6, 0, z - 11.32 / count - 0.1],
      [7.6, (4.46 * (i + 1)) / count, z],
      gray,
    );
  }
  for (const sign of [-1, 1]) {
    beam(out, 'balustrade', [sign * 8.1, 0.33, 35.35], [sign * 8.1, 4.69, 24.1], 0.71, 0.49, ivory);
    beam(
      out,
      'balustrade',
      [sign * 8.15, 4.75, 23.3],
      [sign * 17.3, 4.75, 23.3],
      0.17,
      0.22,
      ivory,
    );
  }
  railing(out, 19.35, 21.6, 4.45, detail, true);
}
function make(out, detail) {
  terrace(out, detail);
  const decks = [
    [13.65, 11.1, 4.46, 11.25, 16.15, 13.6, 3.69],
    [11.2, 9.53, 10.29, 17.4, 14.6, 11.9, 3.62],
    [9.1, 7.78, 16.17, 23.2, 12.15, 10.13, 3.54],
    [7.5, 6.2, 22.14, 28.0, 10.4, 8.42, 4.93],
  ];
  for (const [w, d, y, Y, x, z, h] of decks) {
    pillaredDeck(out, w, d, y, Y, detail);
    tierRoof(out, x, z, Y - 0.33, h, detail);
  }
  railing(out, 12.2, 9.9, 4.85, detail, true);
  if (detail !== 'skyline') {
    for (const [w, d, y] of [
      [9.9, 8.2, 10.68],
      [7.91, 6.9, 16.56],
    ])
      railing(out, w, d, y, detail, false);
  }
  beam(out, 'face', [0, 32.45, 0], [0, 34.0, 0], 0.21, 0.21, trim);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
