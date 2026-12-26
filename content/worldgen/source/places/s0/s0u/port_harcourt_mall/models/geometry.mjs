/**
 * Port Harcourt Mall, Azikiwe Road. Metres; y 0 is the entrance level; +x runs along the front to the
 * south-east, +z points south-west to the parking and the road. The plan is the mapped outline. No
 * open photograph is known: three retail levels follow a published study, everything else is plain.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.05 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'Entrance and band glazing', roughness: 0.32 },
};
const pale = rgb('dcd9cf');
const shade = rgb('c9c5ba');
const grey = rgb('9a9d9b');
const light = rgb('e4e2da');
const base = rgb('a9a599');
const glass = rgb('4c6468');

// mapped outline, seen from above counter-clockwise from the north corner of the rear side
const outline = [
  [-38, -46.7], [-38.1, -42.9], [-41.9, -42.9], [-42.4, 37.2], [-27.9, 37.2], [-27.9, 42.4], [-18.6, 42.4], [-18.5, 44.5],
  [28.7, 44.5], [28.8, 37], [51.8, 37], [52.2, -21.7], [37, -21.8], [37.1, -41.3], [13, -41.4], [13.1, -46.6],
];
const TOP = 14.4;

/** A flat piece, front on the side of `look`. */
function face(out, slot, points, look, color) {
  for (let i = 1; i + 1 < points.length; i++) {
    let p = [points[0], points[i], points[i + 1]];
    const u = p[1].map((v, k) => v - p[0][k]),
      w = p[2].map((v, k) => v - p[0][k]);
    if (Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) < 1e-3) continue;
    let n = normalFor(...p);
    if (n[0] * look[0] + n[1] * look[1] + n[2] * look[2] < 0) {
      p = [p[0], p[2], p[1]];
      n = normalFor(...p);
    }
    const uv = Math.abs(n[1]) > 0.6 ? (q) => [q[2] / 4, q[0] / 4] : Math.abs(n[0]) > Math.abs(n[2]) ? (q) => [q[2] / 4, q[1] / 4] : (q) => [q[0] / 4, q[1] / 4];
    out.addTriangle(slot, 'palette:#ffffff', p, n, p.map(uv), color);
  }
}
/** Wall over the plan line a-b, front to the left of the way from a to b seen from above (the outside of `outline`). */
function wall(out, slot, a, b, y0, y1, color, o = 0) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    l = Math.hypot(dx, dz),
    nx = -dz / l,
    nz = dx / l;
  const [t0, t1] = Array.isArray(y1) ? y1 : [y1, y1],
    [b0, b1] = Array.isArray(y0) ? y0 : [y0, y0];
  face(out, slot, [[a[0] + nx * o, b0, a[1] + nz * o], [b[0] + nx * o, b1, b[1] + nz * o], [b[0] + nx * o, t1, b[1] + nz * o], [a[0] + nx * o, t0, a[1] + nz * o]], [nx, 0, nz], color);
}
function level(out, slot, plan, height, color, up = 1) {
  const index = earcut(plan.flat(), [], 2);
  for (let i = 0; i < index.length; i += 3)
    face(out, slot, index.slice(i, i + 3).map((k) => [plan[k][0], typeof height === 'function' ? height(...plan[k]) : height, plan[k][1]]), [0, up, 0], color);
}

function build(out, detail) {
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length],
      length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    wall(out, 'base', a, b, -3, 0.5, base);
    const front = i === 7;
    wall(out, 'wall', a, b, 0.5, TOP, pale);
    if (detail > 0) {
      const u = [((b[0] - a[0]) / length) * 0.12, ((b[1] - a[1]) / length) * 0.12];
      wall(out, 'trim', [a[0] - u[0], a[1] - u[1]], [b[0] + u[0], b[1] + u[1]], TOP - 0.9, TOP + 0.05, light, 0.12);
    }
    if (detail > 1 && !front && length > 12) {
      // plain joints between the wall panels
      const n = Math.round(length / 7.5);
      for (let k = 1; k < n; k++) {
        const at = (k * 1) / n,
          p = [a[0] + (b[0] - a[0]) * at, a[1] + (b[1] - a[1]) * at],
          u = [((b[0] - a[0]) / length) * 0.09, ((b[1] - a[1]) / length) * 0.09];
        wall(out, 'trim', [p[0] - u[0], p[1] - u[1]], [p[0] + u[0], p[1] + u[1]], 0.5, TOP - 0.9, shade, 0.05);
      }
    }
    // upright inner side of the parapet
    if (detail > 0) face(out, 'wall', [[a[0], TOP - 1.1, a[1]], [b[0], TOP - 1.1, b[1]], [b[0], TOP, b[1]], [a[0], TOP, a[1]]], [b[1] - a[1], 0, a[0] - b[0]], shade);
  });
  level(out, 'roof', outline, detail > 0 ? TOP - 1.1 : TOP, grey);
  // the one customer entrance, in the middle of the south-west front
  const x0 = -4,
    x1 = 14,
    z = 44.5;
  for (const [y0, y1] of [[0.6, 4.6], [5.4, 9], [9.8, 12.8]]) {
    wall(out, 'glass', [x0, z], [x1, z], y0, y1, glass, 0.08);
    if (detail > 1) for (let x = x0; x <= x1 + 0.01; x += 3) wall(out, 'trim', [x - 0.08, z], [x + 0.08, z], y0, y1, light, 0.14);
  }
  // the entrance roof on four posts
  for (const [y, up] of [[5, 1], [4.7, -1]]) face(out, 'trim', [[x0 - 1, y, z], [x1 + 1, y, z], [x1 + 1, y, z + 4], [x0 - 1, y, z + 4]], [0, up, 0], light);
  wall(out, 'trim', [x0 - 1, z + 4], [x1 + 1, z + 4], 4.7, 5, light);
  wall(out, 'trim', [x0 - 1, z], [x0 - 1, z + 4], 4.7, 5, light);
  wall(out, 'trim', [x1 + 1, z + 4], [x1 + 1, z], 4.7, 5, light);
  if (detail > 0)
    for (const x of [x0 - 0.6, x0 + 5.5, x1 - 5.5, x1 + 0.6])
      for (const [a, b] of [[[-0.2, 3.8], [0.2, 3.8]], [[0.2, 3.8], [0.2, 3.4]], [[0.2, 3.4], [-0.2, 3.4]], [[-0.2, 3.4], [-0.2, 3.8]]])
        wall(out, 'trim', [x + a[0], z + a[1]], [x + b[0], z + b[1]], -1, 4.7, light);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
