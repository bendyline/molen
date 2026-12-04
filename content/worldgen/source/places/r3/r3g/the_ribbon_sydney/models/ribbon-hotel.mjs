import { readFileSync } from 'node:fs';
import {
  ShapeUtils,
  Vector2,
} from '../../../../../../../../packages/client/node_modules/three/build/three.module.js';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const frame = JSON.parse(readFileSync(new URL('../map-frame.json', import.meta.url), 'utf8'));
const ring = frame.localOutline;
export const surfaces = {
  podium: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.86 },
  glass: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.29, metallic: 0.19 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
};
const tint = {
  podium: rgb('9b9c92'),
  roof: rgb('727c80'),
  frame: rgb('697680'),
  glass: ['526f86', '57748a', '58758a', '59768b', '5b7689', '59768b'].map(rgb),
};
const profiles = [
  [0, 0.63, 0.72, 7, 0],
  [5, 0.72, 0.75, 5, 0],
  [11, 0.88, 0.86, 0, 0],
  [16, 0.98, 0.95, -2, 0],
  [24, 1, 1, -2, 0],
  [35, 0.96, 0.91, -1, -1],
  [50, 0.87, 0.81, 2, -2],
  [63, 0.79, 0.75, 5, -3],
  [72, 0.71, 0.68, 7, 0],
  [77, 0.62, 0.62, 8, 2],
];
function profile(y) {
  const k = profiles.findIndex(([height]) => height >= y);
  if (k <= 0) return profiles[Math.max(k, 0)];
  const a = profiles[k - 1],
    b = profiles[k];
  const t = (y - a[0]) / (b[0] - a[0]);
  return a.map((item, i) => item + (b[i] - item) * t);
}
function point(y, index) {
  const [x, z] = ring[index];
  const [, sx, sz, dx, dz] = profile(y);
  const curve = Math.sin(x * 0.067 + y * 0.064);
  return [x * sx + dx, y, z * sz + dz + 1.3 * curve];
}
function cap(out, y, slot, color) {
  const top = ring.map((_, i) => point(y, i));
  const triangles = ShapeUtils.triangulateShape(
    top.map(([x, , z]) => new Vector2(x, z)),
    [],
  );
  for (const indexes of triangles) {
    let [a, b, c] = indexes.map((i) => top[i]);
    if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < 0) [b, c] = [c, b];
    tri(out, slot, a, b, c, color);
  }
}

function build(out, detail) {
  const heights = detail
    ? [0, 5, 11, 16, ...Array.from({ length: 20 }, (_, i) => 19 + i * 2.9), 77]
    : [0, 11, 24, 50, 72, 77];
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    for (let k = 1; k < heights.length; k++) {
      const y0 = heights[k - 1],
        y1 = heights[k];
      const a = point(y0, i),
        b = point(y0, j),
        c = point(y1, j),
        d = point(y1, i);
      const glass = tint.glass[(i + Math.floor(k / 5)) % tint.glass.length];
      const solid = k === 1;
      quad4(out, solid ? 'podium' : 'glass', a, d, c, b, solid ? tint.podium : glass);
      if (!detail) continue;
      const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const nx = (b[2] - a[2]) / len,
        nz = (a[0] - b[0]) / len;
      const on = (u, v, shift) => {
        const left = a.map((value, index) => value + (d[index] - value) * v);
        const right = b.map((value, index) => value + (c[index] - value) * v);
        return [
          left[0] * (1 - u) + right[0] * u + nx * shift,
          left[1],
          left[2] * (1 - u) + right[2] * u + nz * shift,
        ];
      };
      quad4(
        out,
        'edge',
        on(0, 0.91, 0.09),
        on(0, 1, 0.09),
        on(1, 1, 0.09),
        on(1, 0.91, 0.09),
        tint.frame,
      );
      if (detail < 2 || solid) continue;
      const columns = Math.floor(len / 4.1);
      for (let m = 1; m < columns; m++) {
        const t = m / columns;
        const half = 0.058 / len;
        quad4(
          out,
          'edge',
          on(t - half, 0, 0.08),
          on(t - half, 1, 0.08),
          on(t + half, 1, 0.08),
          on(t + half, 0, 0.08),
          tint.frame,
        );
      }
    }
  }
  cap(out, 77, 'roof', tint.roof);
  box(out, 'roof', [-5.9, 77, -4.4], [16.0, 78.8, 10.2], tint.roof);
  if (detail) {
    const north = ring.map((p, index) => [p[1], index]).sort((a, b) => a[0] - b[0])[0][1];
    const anchor = point(64, north);
    const sign = [
      [-2.7, 2],
      [-1.28, -2],
      [0, 1.3],
      [1.28, -2],
      [2.7, 2],
    ].map(([x, y]) => [anchor[0] + x, 64 + y, anchor[2] - 0.38]);
    for (let j = 1; j < sign.length; j++)
      beam(out, 'edge', sign[j - 1], sign[j], 0.22, 0.22, rgb('d6d4ce'));
  }
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
