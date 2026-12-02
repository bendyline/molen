import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  fabric: { slot: 'wall', graph: 'metal_perforated_round', roughness: 0.74 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.79 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.74 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const warm = ['a78a56', 'b1925d', 'aa8d5a', '9c8354', 'b39768'].map(rgb);
const metal = ['867f71', '8f8572', '968771', '897f70'].map(rgb);
const glazing = ['626f71', '586569', '687477', '606b68'].map(rgb);
const stone = rgb('a2a19a'),
  dark = rgb('726455');
function envelope(a, f) {
  const sweep = 1 + 0.022 * Math.sin(a * 3) - 0.019 * Math.cos(a * 2);
  return [76 * f * sweep * Math.cos(a), 65 * f * sweep * Math.sin(a)];
}
function wall(out, slot, n, p, q, colors) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    quad4(out, slot, p(a), q(a), q(b), p(b), colors[i % colors.length]);
  }
}
function ringPoint(a, f, y) {
  const [x, z] = envelope(a, f);
  return [x, y, z];
}
function brimY(a) {
  return 21 + 2.7 * Math.sin(a - 0.28) + 1.9 * Math.sin(2 * a + 0.68) + 0.73 * Math.cos(3 * a);
}
function brimTop(a, r, under = 0) {
  return ringPoint(a, r, brimY(a) + 5.6 * (1 - r) + under + 2.2 * Math.sin((1 - r) * 3.4));
}
function canopy(out, n) {
  for (let k = 0; k < 4; k++) {
    const r = 0.12 + k * 0.22,
      R = r + 0.22;
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n,
        b = ((i + 1) * 2 * Math.PI) / n;
      const p = brimTop(a, r),
        q = brimTop(b, r),
        s = brimTop(b, R),
        t = brimTop(a, R);
      tri(out, 'roof', p, q, s, metal[k]);
      tri(out, 'roof', p, s, t, metal[k]);
      const P = brimTop(a, r, -2.0),
        Q = brimTop(b, r, -2.0),
        S = brimTop(b, R, -2.0),
        T = brimTop(a, R, -2.0);
      tri(out, 'bronze', P, S, Q, dark);
      tri(out, 'bronze', P, T, S, dark);
      if (k === 0) {
        tri(out, 'roof', [0, 28.9, 0], q, p, metal[0]);
        tri(out, 'bronze', [0, 26.9, 0], P, Q, dark);
      }
    }
  }
  wall(
    out,
    'fabric',
    n,
    (a) => brimTop(a, 1, -2.0),
    (a) => brimTop(a, 1),
    warm,
  );
}
function roundHall(out, n, detail) {
  const top = (a) => ringPoint(a, 0.81, brimY(a) - 1.88);
  wall(out, 'glass', n, (a) => ringPoint(a, 0.77, 1.62), top, glazing);
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    for (const y of detail === 'skyline' ? [8.3] : [1.7, 7.2, 12.5]) {
      const q = ringPoint(a, 0.783, y),
        s = ringPoint(b, 0.783, y);
      beam(out, 'gold', q, s, 0.13, 0.18, dark);
    }
    if (detail !== 'skyline')
      beam(out, 'gold', ringPoint(a, 0.776, 1.58), top(a), 0.17, 0.17, warm[0]);
  }
}
function edgePipes(out, n) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    const h = brimY(a),
      rise = 0.1 + 1.4 * (0.5 + 0.5 * Math.sin(a * 19));
    const lower = h - 5.2 - 3.2 * (0.5 + 0.5 * Math.cos(a * 4 - 1));
    const thickness = 0.2 + 0.12 * (i % 3);
    beam(
      out,
      'gold',
      ringPoint(a, 1.003, lower),
      ringPoint(a, 1.003, h + rise),
      thickness,
      thickness,
      warm[i % 5],
    );
  }
}
function jewel(out, x, z, w, d, y, n, detail) {
  const topY = y + detail;
  const point = (a, f, h) => [x + Math.cos(a) * w * f, h, z + Math.sin(a) * d * f];
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    const p = point(a, 0.76, y - 2.2),
      q = point(b, 0.76, y - 2.2);
    const r = point(a, 1, y + 1.9),
      s = point(b, 1, y + 1.9);
    const t = point(a, 0.44, topY - 1.15),
      u = point(b, 0.44, topY - 1.15);
    quad4(out, 'bronze', p, r, s, q, warm[i % 5]);
    quad4(out, 'roof', r, t, u, s, metal[(i + 2) % 4]);
    tri(out, 'roof', t, [x + 1.2, topY, z - 0.6], u, metal[i % 4]);
  }
}
function make(out, detail) {
  const n = detail === 'master' ? 112 : detail === 'district' ? 40 : 20;
  lathe(
    out,
    'base',
    [0, 0],
    [
      [0, 80, 70],
      [0.5, 80, 70],
      [0.5, 78, 67],
      [1.5, 77, 66],
    ],
    n,
    stone,
  );
  roundHall(out, n, detail);
  canopy(out, n);
  if (detail !== 'skyline') edgePipes(out, detail === 'master' ? 224 : 52);
  jewel(out, -29, -9, 14, 12, 27, detail === 'skyline' ? 6 : 10, 11.4);
  jewel(out, 3, 9, 16, 14, 29, detail === 'skyline' ? 6 : 10, 12.7);
  jewel(out, 33, -10, 12, 11, 26, detail === 'skyline' ? 6 : 10, 10.1);
  for (let i = 0; i < 4; i++) {
    abox(out, 'base', [-24, 0, 64 + i * 1.25], [24, 0.6 - i * 0.13, 67 + i * 1.25], stone);
  }
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
