/** Two wings of the former Hotel Majestic, with the raised galleries across Travessa dos Cataventos. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'stucco', slot: 'wall', roughness: 0.84, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.82, metallic: 0 },
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.81, metallic: 0.1 },
  iron: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0.18 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Majestic Hotel glazed window bays',
    slot: 'window',
    roughness: 0.42,
    metallic: 0.035,
  },
};
const pink = [0.73, 0.57, 0.51];
const bright = [0.79, 0.685, 0.615];
const stone = [0.52, 0.488, 0.442];
const roof = [0.404, 0.43, 0.392];
const iron = [0.32, 0.34, 0.3];
const glass = [0.25, 0.33, 0.34];
const ref = 'palette:#ffffff';

function slab(out, slot, a, b, tint) {
  box(out, slot, a, b, tint);
}
function face(out, slot, pts, tint) {
  quad(out, slot, pts, normalFor(...pts.slice(0, 3)), tint);
}
function wing(out, level, x0, z0, x1, z1, top) {
  slab(out, 'base', [x0, 0, z0], [x1, 1, z1], stone);
  slab(out, 'wall', [x0, 1, z0], [x1, top, z1], pink);
  slab(out, 'roof', [x0 + 0.65, top - 0.04, z0 + 0.65], [x1 - 0.65, top + 0.19, z1 - 0.65], roof);
  for (const y of [5.3, 10.7, 20.65, top - 0.3]) {
    slab(out, 'trim', [x0 - 0.15, y - 0.1, z0 - 0.17], [x1 + 0.17, y + 0.34, z1 + 0.17], bright);
  }
  const ring = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  for (let side = 0; side < 4; side++) {
    const [a, b] = [ring[side], ring[(side + 1) % ring.length]];
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      len = Math.hypot(dx, dz);
    const p = (u, y, d) => [a[0] + dx * u + (dz * d) / len, y, a[1] + dz * u - (dx * d) / len];
    const bays = Math.max(
      3,
      Math.round(len / (level === 'master' ? 3.6 : level === 'district' ? 5 : 9.5)),
    );
    const rows = level === 'skyline' ? 4 : 7;
    for (let n = 0; n < bays; n++)
      for (let m = 0; m < rows; m++) {
        const pitch = (top - 1.4) / rows;
        const y = 0.8 + (m + 0.22) * pitch,
          Y = 0.8 + (m + 0.84) * pitch;
        const x = (n + 0.5) / bays,
          w = 0.31 / bays;
        face(
          out,
          'glass',
          [p(x + w, y, 0.023), p(x - w, y, 0.023), p(x - w, Y, 0.023), p(x + w, Y, 0.023)],
          glass,
        );
        if (level === 'master')
          face(
            out,
            'trim',
            [
              p(x + w, y - 0.19, 0.041),
              p(x - w, y - 0.19, 0.041),
              p(x - w, y - 0.07, 0.041),
              p(x + w, y - 0.07, 0.041),
            ],
            bright,
          );
      }
  }
}
function turret(out, level, x, z) {
  const n = level === 'master' ? 18 : level === 'district' ? 12 : 8;
  const ring = (y, r) => radialRing(y, r, r, n, [x, z]);
  loft(out, 'wall', [ring(1, 3.1), ring(26.75, 3.06)], pink);
  for (const y of level === 'skyline' ? [26.75] : [5.5, 10.7, 20.72, 25.5, 26.75]) {
    loft(out, 'trim', [ring(y, 3.29), ring(y + 0.22, 3.25)], bright, { cap: false });
  }
  loft(out, 'roof', [ring(27, 3.17), ring(28.45, 2.87), ring(30.35, 1.79), ring(31.3, 0.6)], roof);
  for (const y of [13.15, 17.2, 22.5]) {
    slab(out, 'glass', [x - 0.76, y, z + 2.84], [x + 0.76, y + 2.15, z + 3.13], glass);
  }
}
function portal(out, level, z) {
  const n = level === 'master' ? 18 : level === 'district' ? 13 : 8;
  const a = (t, r) => [Math.cos(t) * r, 9.35 + Math.sin(t) * r];
  for (let j = 0; j < n; j++) {
    const inside = a((Math.PI * j) / n, 5.1),
      outer = a((Math.PI * j) / n, 6.3);
    const ni = a((Math.PI * (j + 1)) / n, 5.1),
      no = a((Math.PI * (j + 1)) / n, 6.3);
    for (const side of [-1, 1]) {
      const pos = ([x, y]) => [x, y, z + side * 0.49];
      const p = [pos(inside), pos(outer), pos(no), pos(ni)];
      face(out, 'trim', side === 1 ? p : p.reverse(), bright);
    }
    const a0 = [inside[0], inside[1], z - 0.49],
      a1 = [inside[0], inside[1], z + 0.49];
    const b0 = [ni[0], ni[1], z - 0.49],
      b1 = [ni[0], ni[1], z + 0.49];
    face(out, 'wall', [a0, b0, b1, a1], pink);
  }
  slab(out, 'wall', [-6, 15.18, z - 2.45], [6, 20.2, z + 2.43], pink);
  slab(out, 'trim', [-6.25, 19.62, z - 2.6], [6.25, 20.21, z + 2.58], bright);
  const width = level === 'skyline' ? 2 : 4;
  for (let i = 0; i < width; i++) {
    const x = -4.2 + (8.4 * (i + 0.5)) / width;
    slab(out, 'glass', [x - 0.64, 16.3, z + 2.43], [x + 0.64, 18.97, z + 2.52], glass);
  }
}
function build(out, level) {
  wing(out, level, -30, -25, -5.55, 20.3, 26);
  wing(out, level, 5.55, -28, 31, 19.7, 27);
  turret(out, level, -8.65, 20.05);
  turret(out, level, 8.65, 19.5);
  portal(out, level, 16.35);
  slab(out, 'wall', [-5.59, 13.05, -10.5], [5.59, 17.05, -6.2], pink);
  slab(out, 'glass', [-4.77, 14, -6.205], [4.77, 16.27, -6.13], glass);
  slab(out, 'trim', [-5.77, 16.7, -10.62], [5.77, 17.12, -6.08], bright);
  if (level !== 'skyline') {
    for (const x of [-20, -16, 16, 20])
      slab(out, 'iron', [x - 0.7, 5.35, 20.1], [x + 0.7, 6.25, 20.46], iron);
  }
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
