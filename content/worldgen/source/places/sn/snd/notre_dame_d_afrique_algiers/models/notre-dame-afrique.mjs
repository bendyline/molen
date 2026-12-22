/** Notre-Dame d'Afrique: pale masonry, ribbed dome, belfry and apsidal terrace end. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  walls: { graph: 'stone_limestone', slot: 'wall', roughness: 0.84, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.87, metallic: 0 },
  trim: { graph: 'stone_marble', slot: 'trim', roughness: 0.81, metallic: 0 },
  tile: { graph: 'tile_glazed', slot: 'trim', roughness: 0.66, metallic: 0.015 },
  roof: { graph: 'metal_copper', slot: 'roof', roughness: 0.78, metallic: 0.14 },
  door: { graph: 'wood_vertical', slot: 'door', roughness: 0.81, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'arched basilica windows',
    slot: 'window',
    roughness: 0.44,
    metallic: 0.025,
  },
};
const cream = [0.76, 0.69, 0.56];
const light = [0.82, 0.77, 0.66];
const stone = [0.53, 0.52, 0.46];
const blue = [0.24, 0.43, 0.58];
const bluePale = [0.43, 0.62, 0.67];
const roof = [0.47, 0.51, 0.47];
const ribs = [0.57, 0.6, 0.53];
const glass = [0.22, 0.28, 0.27];
const dark = [0.31, 0.27, 0.205];
const ref = 'palette:#ffffff';
function block(out, slot, x0, y0, z0, x1, y1, z1, tint) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], tint);
}
function q(out, slot, pts, tint) {
  quad(out, slot, pts, normalFor(...pts.slice(0, 3)), tint);
}
function tri(out, slot, pts, tint) {
  out.addTriangle(
    slot,
    ref,
    pts,
    normalFor(...pts),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    tint,
  );
}
function arch(out, place, y, width, height, steps, slot, tint, flip = false) {
  const r = width / 2;
  const rise = y + height - r;
  const p = [place(-r, y), place(r, y), place(r, rise), place(-r, rise)];
  q(out, slot, flip ? [...p].reverse() : p, tint);
  for (let i = 0; i < steps; i++) {
    const point = (t) => place(r * Math.cos(t), rise + r * Math.sin(t));
    const p = [place(0, rise), point((Math.PI * i) / steps), point((Math.PI * (i + 1)) / steps)];
    tri(out, slot, flip ? [...p].reverse() : p, tint);
  }
}
function frieze(out, x0, z0, x1, z1, y0, y1, level) {
  block(out, 'tile', x0, y0, z0, x1, y1, z1, blue);
  if (level === 'skyline') return;
  const len = x1 - x0;
  const count = Math.round(len / (level === 'master' ? 2.6 : 5.2));
  for (let i = 1; i < count; i++) {
    const x = x0 + (len * i) / count;
    const y = (y0 + y1) / 2;
    const pts = [
      [x - 0.43, y, z1 + 0.013],
      [x, y - 0.31, z1 + 0.013],
      [x + 0.43, y, z1 + 0.013],
      [x, y + 0.31, z1 + 0.013],
    ];
    q(out, 'tile', pts, bluePale);
  }
}
function drum(out, level) {
  const n = level === 'master' ? 40 : level === 'district' ? 26 : 12;
  const cx = 0,
    cz = -7;
  const ring = (y, r) => radialRing(y, r, r, n, [cx, cz]);
  loft(out, 'walls', [ring(21, 10.6), ring(29.25, 10.55)], cream);
  loft(out, 'tile', [ring(28.2, 10.67), ring(29.3, 10.67)], blue);
  loft(out, 'trim', [ring(29.3, 10.82), ring(30.35, 10.73)], light);
  const shell = [
    [30.3, 10.58],
    [34.2, 10.1],
    [38.1, 8.82],
    [41.6, 6.65],
    [44.3, 4.17],
    [45.3, 2.35],
  ];
  loft(
    out,
    'roof',
    shell.map(([y, r]) => ring(y, r)),
    roof,
  );
  const count = level === 'master' ? 20 : level === 'district' ? 10 : 5;
  for (let j = 0; j < count; j++) {
    const a = (2 * Math.PI * j) / count;
    const pt = (y, r, offset = 0) => [
      cx + (r + 0.045) * Math.cos(a + offset),
      y,
      cz + (r + 0.045) * Math.sin(a + offset),
    ];
    for (let k = 0; k < shell.length - 1; k++) {
      const [b, c] = [shell[k], shell[k + 1]];
      q(
        out,
        'roof',
        [
          pt(b[0], b[1], 0.019),
          pt(b[0], b[1], -0.019),
          pt(c[0], c[1], -0.019),
          pt(c[0], c[1], 0.019),
        ],
        ribs,
      );
    }
  }
  block(out, 'trim', -0.78, 45.2, cz - 0.78, 0.78, 46.6, cz + 0.78, light);
  block(out, 'roof', -0.078, 46.6, cz - 0.09, 0.078, 48, cz + 0.09, ribs);
  block(out, 'roof', -0.53, 47.145, cz - 0.09, 0.53, 47.29, cz + 0.09, ribs);
}
function tower(out, level) {
  const x = -13,
    z = 16;
  block(out, 'base', x - 4.7, 0, z - 4.7, x + 4.7, 1.2, z + 4.7, stone);
  block(out, 'walls', x - 4.5, 1.2, z - 4.5, x + 4.5, 43.2, z + 4.5, cream);
  for (const y of [10, 21, 32, 42.25])
    block(out, 'trim', x - 4.63, y, z - 4.63, x + 4.63, y + 0.45, z + 4.63, light);
  frieze(out, x - 4.66, z - 4.66, x + 4.66, z + 4.66, 40.75, 41.75, level);
  const cuts = level === 'master' ? 9 : level === 'district' ? 6 : 4;
  for (const h of [18, 33.2, 35.8]) {
    arch(out, (u, v) => [x + u, v, z + 4.54], h, 2.13, 3.08, cuts, 'glass', glass);
    arch(out, (u, v) => [x - 4.54, v, z + u], h, 2.13, 3.08, cuts, 'glass', glass);
  }
  const sq = (y, r) => [
    [x - r, y, z - r],
    [x + r, y, z - r],
    [x + r, y, z + r],
    [x - r, y, z + r],
  ];
  loft(out, 'roof', [sq(43.2, 4.55), sq(46, 4), sq(49.7, 1.9), sq(51.55, 0.55)], roof);
  block(out, 'roof', x - 0.08, 51.55, z - 0.08, x + 0.08, 54, z + 0.08, ribs);
  block(out, 'roof', x - 0.69, 52.67, z - 0.08, x + 0.69, 52.85, z + 0.08, ribs);
}
function aisle(out, level) {
  block(out, 'base', -18, 0, -33, 18, 0.92, 25, stone);
  block(out, 'walls', -15, 0.92, -28, 15, 15.1, 23, cream);
  block(out, 'walls', -10, 14.4, -28, 10, 20, 24, cream);
  block(out, 'walls', -17, 1, -19, 17, 12.7, 12.5, cream);
  frieze(out, -15.08, -28.08, 15.08, 23.08, 13.5, 14.65, level);
  frieze(out, -10.12, -28.08, 10.12, 24.08, 18.35, 19.5, level);
  const p = [
    [
      [-10.15, 20, -28.2],
      [-10.15, 20, 24.2],
      [0, 22.6, 24.2],
      [0, 22.6, -28.2],
    ],
    [
      [0, 22.6, -28.2],
      [0, 22.6, 24.2],
      [10.15, 20, 24.2],
      [10.15, 20, -28.2],
    ],
  ];
  for (const a of p) q(out, 'roof', a, roof);
  tri(
    out,
    'walls',
    [
      [-10, 20, 24.05],
      [10, 20, 24.05],
      [0, 22.6, 24.05],
    ],
    cream,
  );
  const lod = level === 'master' ? 9 : level === 'district' ? 6 : 4;
  for (const side of [-1, 1]) {
    const bays = level === 'skyline' ? [-19, -7, 5, 18] : [-24, -19, -13, -6, 0, 7, 13, 19];
    for (const z of bays) {
      const x = side * (z > -19 && z < 12.5 ? 17.04 : 15.04);
      arch(out, (u, v) => [x, v, z + u], 6.8, 2.1, 4.4, lod, 'glass', glass, side === 1);
    }
  }
  const z = 21;
  block(out, 'walls', -10, 0, z, 10, 12.1, 29.2, cream);
  block(out, 'trim', -10.25, 11.7, z, 10.25, 12.55, 29.45, light);
  frieze(out, -10.16, z, 10.16, 29.35, 10.25, 11.4, level);
  for (const x of [-6, 0, 6]) {
    arch(out, (u, v) => [x + u, v, 29.255], 1.0, 4.09, 6.3, lod, 'trim', light);
    arch(out, (u, v) => [x + u, v, 29.275], 1.15, 3.42, 5.9, lod, 'door', dark);
  }
  const ns = level === 'master' ? 25 : level === 'district' ? 16 : 10;
  const center = [0, -28];
  const a = (y, r) => radialRing(y, r, r, ns, center);
  loft(out, 'walls', [a(1, 9.6), a(14.5, 9.55)], cream);
  loft(out, 'tile', [a(13.75, 9.68), a(14.52, 9.68)], blue);
  loft(out, 'roof', [a(14.52, 9.62), a(17.2, 8), a(19, 4.45), a(20, 0.95)], roof);
  for (let i = 0; i < 5; i++) {
    const t = Math.PI * (1.04 + i * 0.23);
    const pv = (u, h) => [
      9.65 * Math.cos(t + u * 0.1),
      h,
      center[1] + 9.65 * Math.sin(t + u * 0.1),
    ];
    arch(out, pv, 7.35, 1.74, 3.1, lod, 'glass', glass, true);
  }
  for (let i = 0; i < 4; i++) {
    block(
      out,
      'base',
      -11,
      i * 0.147,
      29.1 + i * 0.64,
      11,
      (i + 1) * 0.147,
      29.75 + i * 0.64,
      stone,
    );
  }
}
function build(out, level) {
  aisle(out, level);
  drum(out, level);
  tower(out, level);
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
