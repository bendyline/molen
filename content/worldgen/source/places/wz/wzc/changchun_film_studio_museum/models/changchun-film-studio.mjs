import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  gableRoof,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  masonry: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  limestone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.95 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
};
const yellow = ['ad997c', 'b3a083', 'ae997b', 'ab9678'].map(rgb);
const stucco = rgb('ada294'),
  limestone = rgb('beb7a4'),
  base = rgb('9d9b90'),
  roof = rgb('727571');
const glass = ['697778', '697171', '5f6c6f', '667373'].map(rgb),
  dark = rgb('796d5e');
function frontBay(out, x, y, z, w, h, detail, back) {
  const X = x + w,
    Y = y + h;
  const a = [x, y, z],
    b = [X, y, z],
    c = [X, Y, z],
    d = [x, Y, z];
  if (back) quad4(out, 'glass', b, a, d, c, glass[Math.abs(Math.round(x)) % 4]);
  else quad4(out, 'glass', a, b, c, d, glass[Math.abs(Math.round(x)) % 4]);
  if (detail === 'skyline') return;
  const faceZ = z + (back ? -0.12 : 0.12),
    point = (x, y) => [x, y, faceZ];
  beam(
    out,
    'limestone',
    point(x - 0.14, y - 0.11),
    point(X + 0.14, y - 0.11),
    0.13,
    0.14,
    limestone,
  );
  if (detail === 'district') {
    beam(out, 'trim', point(x + w / 2, y), point(x + w / 2, Y), 0.08, 0.11, dark);
    return;
  }
  for (const dx of [w / 3, (w * 2) / 3])
    beam(out, 'trim', point(x + dx, y), point(x + dx, Y), 0.08, 0.11, dark);
  for (const dy of [h * 0.26, h * 0.58])
    beam(out, 'trim', point(x, y + dy), point(X, y + dy), 0.075, 0.11, dark);
  beam(
    out,
    'limestone',
    point(x - 0.14, Y + 0.12),
    point(X + 0.14, Y + 0.12),
    0.13,
    0.15,
    limestone,
  );
}
function studioWing(out, start, end, detail, index) {
  const y0 = 0.92,
    z0 = -18.8,
    z1 = 14.4,
    y1 = 15.24;
  abox(out, 'masonry', [start, y0, z0], [end, y1, z1], yellow[index]);
  abox(out, 'limestone', [start - 0.14, 7.23, z0 - 0.21], [end + 0.14, 7.55, z1 + 0.22], stucco);
  abox(
    out,
    'limestone',
    [start - 0.24, 14.78, z0 - 0.27],
    [end + 0.24, 15.14, z1 + 0.27],
    limestone,
  );
  const axisZ = (z0 + z1) / 2;
  gableRoof(out, 'roof', [start, axisZ], [end, axisZ], z1 - z0, y1, y1 + 2.21, roof, {
    overhang: 0.47,
    endSlot: 'masonry',
    endColor: yellow[index],
  });
  const bays = detail === 'master' ? 9 : detail === 'district' ? 7 : 5;
  const span = (end - start) / bays;
  for (let i = 0; i < bays; i++) {
    const x = start + (i + 0.5) * span - 0.43 * span;
    for (const [level, h] of [
      [2.2, 4.41],
      [8.34, 4.62],
    ]) {
      frontBay(out, x, level, z1 + 0.022, span * 0.68, h, detail, false);
      frontBay(out, x, level, z0 - 0.022, span * 0.68, h, detail, true);
    }
  }
}
function entry(out, detail) {
  abox(out, 'masonry', [-9.3, 0.92, -16.3], [9.3, 18.28, 15.8], yellow[1]);
  abox(out, 'limestone', [-9.72, 17.78, -16.6], [9.72, 18.48, 16.3], limestone);
  abox(out, 'roof', [-9.73, 18.45, -16.62], [9.73, 18.72, 16.32], roof);
  abox(out, 'base', [-8.7, 0, 14.8], [8.7, 0.94, 20.4], base);
  for (let i = 0; i < 6; i++)
    abox(out, 'base', [-8.2, 0, 19.78 + i * 0.36], [8.2, 0.89 - i * 0.136, 20.2 + i * 0.36], base);
  const doorZ = 16.03;
  frontBay(out, -5.42, 0.94, doorZ, 10.84, 5.11, detail, false);
  const ribs = detail === 'master' ? 16 : detail === 'district' ? 12 : 7;
  for (const side of [-1, 1]) {
    const x = side * 6.48;
    abox(out, 'limestone', [x - 0.76, 0.93, 15.88], [x + 0.76, 7.83, 18.44], limestone);
    abox(out, 'limestone', [x - 0.99, 0.93, 15.75], [x + 0.99, 1.36, 18.69], base);
    abox(out, 'limestone', [x - 0.95, 7.8, 15.83], [x + 0.95, 8.28, 18.57], limestone);
  }
  for (let i = 0; i < ribs; i++) {
    const a = (Math.PI * i) / ribs,
      b = (Math.PI * (i + 1)) / ribs;
    const point = (angle, span, height, depth) => [
      span * Math.cos(angle),
      5.62 + height * Math.sin(angle),
      depth,
    ];
    const p = point(a, 5.64, 2.37, 18.32),
      q = point(b, 5.64, 2.37, 18.32);
    const r = point(b, 6.62, 3.09, 18.32),
      s = point(a, 6.62, 3.09, 18.32);
    quad4(out, 'limestone', q, p, s, r, limestone);
    const P = point(a, 5.64, 2.37, 16.13),
      Q = point(b, 5.64, 2.37, 16.13);
    quad4(out, 'limestone', P, p, q, Q, stucco);
    tri(
      out,
      'glass',
      [0, 5.62, doorZ],
      point(a, 5.43, 2.34, doorZ),
      point(b, 5.43, 2.34, doorZ),
      glass[1],
    );
  }
  abox(out, 'limestone', [-8.3, 8.72, 15.82], [8.3, 9.42, 18.54], limestone);
  for (const x of [-6.63, -2.18, 2.18]) frontBay(out, x, 11.65, 15.82, 3.25, 4.33, detail, false);
}
function make(out, detail) {
  abox(out, 'base', [-45, 0, -19.27], [45, 0.94, 16.4], base);
  studioWing(out, -44, -9.2, detail, 0);
  studioWing(out, 9.2, 44, detail, 1);
  entry(out, detail);
}
export const buildMaster = (out) => make(out, 'master');
export const buildDistrict = (out) => make(out, 'district');
export const buildSkyline = (out) => make(out, 'skyline');
