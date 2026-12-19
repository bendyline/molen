import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const { outline, grid } = JSON.parse(readFileSync(new URL('../booth-site.json', import.meta.url)));
const indices = earcut(outline.flat());
const rootFaces = Array.from({ length: indices.length / 3 }, (_, i) =>
  indices.slice(i * 3, i * 3 + 3).map((n) => outline[n]),
);
const amber = rgb('9a8753'),
  green = rgb('858b56');

export const surfaces = { turf: { slot: 'foundation', graph: 'gravel', roughness: 0.98 } };

const linear = (a, b, t) => a + (b - a) * t;
const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

function nativeHeight(x, z) {
  const u = (x - grid.origin[0]) / grid.step,
    v = (z - grid.origin[1]) / grid.step;
  const a = Math.floor(u),
    b = Math.floor(v),
    at = (i, j) => grid.values[j * grid.cols + i];
  return linear(
    linear(at(a, b), at(a + 1, b), u - a),
    linear(at(a, b + 1), at(a + 1, b + 1), u - a),
    v - b,
  );
}

function height(x, z) {
  const distance = Math.min(
    ...outline.map(([ax, az], i) => {
      const [bx, bz] = outline[(i + 1) % outline.length],
        dx = bx - ax,
        dz = bz - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      return Math.hypot(x - ax - t * dx, z - az - t * dz);
    }),
  );
  const f = distance / (distance + 0.22);
  const crown = 0.92 + 0.08 * Math.sin(0.55 * x - 0.91 * z) + 0.033 * Math.sin(2.6 * x + 3.4 * z);
  return nativeHeight(x, z) - 0.083 + f * f * crown;
}

function add(out, a, b, c, depth) {
  if (depth) {
    const ab = midpoint(a, b),
      bc = midpoint(b, c),
      ca = midpoint(c, a);
    add(out, a, ab, ca, depth - 1);
    add(out, ab, b, bc, depth - 1);
    add(out, ca, bc, c, depth - 1);
    add(out, ab, bc, ca, depth - 1);
    return;
  }
  const points = [a, b, c].map(([x, z]) => [x, height(x, z), z]);
  if (normalFor(...points)[1] < 0) points.reverse();
  const [x, , z] = points[0].map((_, i) => (points[0][i] + points[1][i] + points[2][i]) / 3);
  const mix = 0.52 + 0.31 * Math.sin(x * 0.78 + z * 0.93) + 0.1 * Math.sin(z * 2.45 - x * 3.61);
  const color = amber.map((v, i) => linear(v, green[i], mix));
  out.addTriangle('turf', 'palette:#ffffff', points, normalFor(...points), [], color);
}

function build(out, level) {
  for (const [a, b, c] of rootFaces) add(out, a, b, c, level);
}

export const buildSkyline = outward((out) => build(out, 2), { ground: ['turf'] });
export const buildDistrict = outward((out) => build(out, 3), { ground: ['turf'] });
export const buildStreet = outward((out) => build(out, 4), { ground: ['turf'] });
export const buildCloseup = outward((out) => build(out, 5), { ground: ['turf'] });
export const buildMaster = buildCloseup;
