/** Elevated Ladozhsky rail concourse and arched light-hall roof ranges. */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.84 },
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.68 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.61 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#78959d',
    name: 'Blue-gray railway hall glazing',
    roughness: 0.44,
  },
};
const limestone = rgb('bdbfb7'),
  pale = rgb('455157'),
  silver = rgb('bfc8ca');
const slate = rgb('98a9ae'),
  seam = rgb('a2aaab'),
  glass = rgb('7b9197'),
  shade = rgb('526a72');
function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points), color);
}
function vault(out, x, width, depth, top, detail) {
  const count = [6, 10, 18, 28][detail];
  const start = 14.2,
    rise = top - start;
  const radius = width / 2;
  const at = (angle, z, extra = 0) => [
    x + (radius + extra) * Math.cos(angle),
    start + (rise + extra) * Math.sin(angle) * (1 - 0.39 * Math.abs(Math.cos(angle))),
    z,
  ];
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * i) / count,
      b = (Math.PI * (i + 1)) / count;
    const A = at(a, -depth),
      B = at(a, depth),
      C = at(b, depth),
      D = at(b, -depth);
    face(out, 'roof', [D, C, B, A], i % 4 === 0 ? slate : silver);
    if (detail > 1 && i % 2 === 0)
      beam(out, 'frame', at(a, -depth, 0.038), at(a, depth, 0.038), 0.081, 0.055, seam);
    for (const sign of [-1, 1]) {
      const z = sign * (depth - 0.42);
      const u = at(a, z),
        v = at(b, z);
      const bottomU = [u[0], 8.88, z],
        bottomV = [v[0], 8.88, z];
      const order = [bottomV, bottomU, u, v];
      quad(out, 'glazing', order, [0, 0, sign], i % 3 === 0 ? shade : glass);
      if (detail) {
        const zz = z + sign * 0.09;
        beam(out, 'frame', [u[0], 8.9, zz], [u[0], u[1], zz], 0.18, 0.18, pale);
        beam(out, 'frame', at(a, z + sign * 0.12), at(b, z + sign * 0.12), 0.5, 0.43, pale);
      }
    }
  }
  for (const side of [-1, 1]) {
    const end = x + side * radius;
    box(
      out,
      'glazing',
      [end - 0.12, 8.67, -depth + 0.04],
      [end + 0.12, 14.37, depth - 0.04],
      shade,
    );
    box(out, 'frame', [end - 0.38, 13.96, -depth - 0.11], [end + 0.38, 14.41, depth + 0.11], pale);
  }
  for (const sign of [-1, 1]) {
    for (const y of detail ? [10.4, 13.9, 17.19] : [13.9]) {
      const limit = radius * Math.sqrt(Math.max(0.06, 1 - Math.pow((y - start) / rise, 2)));
      box(
        out,
        'frame',
        [x - limit, y, sign * (depth - 0.41) - 0.1],
        [x + limit, y + 0.205, sign * (depth - 0.41) + 0.1],
        pale,
      );
    }
  }
}

function office(out, detail) {
  const count = [12, 18, 32, 48][detail];
  const ring = (y, radius) => radialRing(y, radius, radius, count, [45, 1]);
  const brick = rgb('a07869');
  loft(out, 'brick', [ring(-0.4, 14.45), ring(23, 14.45)], brick);
  loft(out, 'roof', [ring(22.84, 14.74), ring(23.57, 14.74)], slate);
  if (detail) {
    const point = (t, y) => [45 + Math.cos(t) * 14.56, y, 1 + Math.sin(t) * 14.56];
    for (let k = 0; k < count; k++) {
      const a = ((k + 0.23) * 2 * Math.PI) / count,
        b = ((k + 0.75) * 2 * Math.PI) / count;
      for (const y of [1, 5, 10, 13.6, 17.2, 20.6]) {
        const pane = [point(a, y), point(a, y + 2), point(b, y + 2), point(b, y)];
        face(out, 'glazing', pane, shade);
        face(out, 'glazing', [...pane].reverse(), shade);
        if (detail > 1) beam(out, 'frame', point(a, y), point(b, y), 0.25, 0.14, limestone);
        if (detail === 3) beam(out, 'frame', point(a, y), point(a, y + 2), 0.1, 0.14, pale);
      }
    }
  }
}
function station(out, detail) {
  box(out, 'stone', [-29.7, 6.85, -32.6], [31.9, 8.91, 32.6], limestone);
  for (const z of [-29, -1, 29]) {
    for (const x of [-27, -18, -9, 0, 9, 18, 27]) {
      box(out, 'stone', [x - 0.68, -0.35, z - 0.85], [x + 0.68, 6.97, z + 0.85], limestone);
      if (detail) box(out, 'stone', [x - 1, 6.25, z - 1.12], [x + 1, 6.9, z + 1.12], silver);
    }
  }
  for (const side of [-1, 1]) {
    const x = side * 28;
    box(out, 'brick', [x - 1.32, 8.49, -30.38], [x + 1.32, 19, 30.38], rgb('9b7666'));
    for (const z of [-29, 29]) {
      const n = [5, 8, 12, 16][detail];
      loft(
        out,
        'frame',
        [radialRing(18, 1.1, 1.1, n, [x, z]), radialRing(25, 1.1, 1.1, n, [x, z])],
        slate,
      );
    }
  }
  for (const [cx, width, depth, rise] of [
    [-18.75, 16.4, 29, 24.5],
    [0, 20, 30, 26.45],
    [18.75, 16.4, 29, 24.5],
  ]) {
    vault(out, cx, width, depth, rise, detail);
  }
  office(out, detail);
}
export const buildSkyline = layered(outward((out) => station(out, 0), { maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => station(out, 1), { maxTriangles: 4000 }));
export const buildStreet = layered(outward((out) => station(out, 2), { maxTriangles: 16000 }));
export const buildCloseup = layered(outward((out) => station(out, 3), { maxTriangles: 64000 }));
