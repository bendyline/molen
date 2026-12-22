/** Porto Alegre waterfront power station, separated 104 m concrete stack and event hall. */
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.82, metallic: 0 },
  base: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.85, metallic: 0 },
  stack: { graph: 'concrete_boardformed', slot: 'trim', roughness: 0.84, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.82, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.8, metallic: 0.11 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'deep industrial windows',
    slot: 'window',
    roughness: 0.34,
    metallic: 0.045,
  },
};
const plaster = [0.72, 0.681, 0.53];
const trim = [0.8, 0.77, 0.65];
const concrete = [0.62, 0.6, 0.55];
const roof = [0.43, 0.45, 0.41];
const glass = [0.24, 0.33, 0.34];
const dark = [0.33, 0.33, 0.29];

function block(out, slot, x0, y0, z0, x1, y1, z1, tint) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], tint);
}
function p(out, slot, pts, tint) {
  quad(out, slot, pts, normalFor(...pts.slice(0, 3)), tint);
}
function hall(out, level, [x0, z0, x1, z1], top, floors) {
  block(out, 'base', x0, 0, z0, x1, 0.74, z1, concrete);
  block(out, 'wall', x0, 0.74, z0, x1, top, z1, plaster);
  block(out, 'trim', x0 - 0.2, top - 0.66, z0 - 0.18, x1 + 0.2, top + 0.26, z1 + 0.18, trim);
  const ridge = (z0 + z1) / 2,
    inset = 4.5;
  const lower = [
    [x0 - 0.12, top, z0 - 0.15],
    [x1 + 0.12, top, z0 - 0.15],
    [x1 + 0.12, top, z1 + 0.15],
    [x0 - 0.12, top, z1 + 0.15],
  ];
  const up = [
    [x0 + inset, top + 3.1, ridge - 0.13],
    [x1 - inset, top + 3.1, ridge - 0.13],
    [x1 - inset, top + 3.1, ridge + 0.13],
    [x0 + inset, top + 3.1, ridge + 0.13],
  ];
  loft(out, 'roof', [lower, up], roof);
  const ring = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  for (let side = 0; side < ring.length; side++) {
    const [a, b] = [ring[side], ring[(side + 1) % ring.length]];
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      len = Math.hypot(dx, dz);
    const count = Math.max(
      3,
      Math.round(len / (level === 'master' ? 5 : level === 'district' ? 7 : 13)),
    );
    const point = (u, y, d) => [a[0] + dx * u + (dz * d) / len, y, a[1] + dz * u - (dx * d) / len];
    for (let i = 0; i < count; i++)
      for (let row = 0; row < floors; row++) {
        const pitch = (top - 2.1) / floors;
        const low = 1.1 + (row + 0.17) * pitch,
          high = 1.1 + (row + 0.88) * pitch;
        const x = (i + 0.5) / count,
          r = 0.33 / count;
        p(
          out,
          'glass',
          [
            point(x + r, low, 0.026),
            point(x - r, low, 0.026),
            point(x - r, high, 0.026),
            point(x + r, high, 0.026),
          ],
          glass,
        );
        if (level === 'master')
          p(
            out,
            'trim',
            [
              point(x + 0.026 / count, low, 0.041),
              point(x - 0.026 / count, low, 0.041),
              point(x - 0.026 / count, high, 0.041),
              point(x + 0.026 / count, high, 0.041),
            ],
            trim,
          );
      }
  }
}
function chimney(out, level) {
  const x = 31,
    z = -28,
    n = level === 'master' ? 40 : level === 'district' ? 26 : 12;
  const radius = [
    [0, 4],
    [2.35, 4],
    [4, 3.74],
    [34, 3.24],
    [65, 2.67],
    [100, 1.99],
    [104, 1.99],
  ];
  loft(
    out,
    'stack',
    radius.map(([h, r]) => radialRing(h, r, r, n, [x, z])),
    concrete,
  );
  loft(
    out,
    'stack',
    [radialRing(100.9, 2.06, 2.06, n, [x, z]), radialRing(101.45, 2.06, 2.06, n, [x, z])],
    dark,
    { cap: false },
  );
  block(out, 'glass', x - 0.62, 1.45, z + 3.83, x + 0.62, 3.34, z + 3.97, dark);
  for (const at of level === 'master' ? [14, 37, 63, 82] : []) {
    loft(
      out,
      'stack',
      [
        radialRing(at, 3.8 - at * 0.018, 3.8 - at * 0.018, n, [x, z]),
        radialRing(at + 0.18, 3.8 - at * 0.018, 3.8 - at * 0.018, n, [x, z]),
      ],
      concrete,
      { cap: false },
    );
  }
}
function build(out, level) {
  hall(out, level, [-40, -18, 29, 19], 21.4, 3);
  hall(out, level, [-43, 17, 32, 30], 10.2, 2);
  hall(out, level, [-25, -29, 10, -16], 14.25, 2);
  block(out, 'base', -18, 0, 29, 9, 0.56, 34.3, concrete);
  block(out, 'trim', -18, 5.36, 29.6, 9, 5.72, 34.5, trim);
  block(out, 'glass', -13, 1.55, 30.01, 5, 4.9, 30.16, glass);
  chimney(out, level);
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'));
