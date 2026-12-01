import { clipTerrainPolygonToTile } from '../../../../../../../../packages/terrain/dist/client.mjs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../mound-plan.json' with { type: 'json' };

export const surfaces = {
  earth: { slot: 'foundation', graph: 'gravel', roughness: 1, doubleSided: true },
};
const {
  outline,
  grid: { origin, step, cols, rows, values },
} = plan;
const outlineEdges = outline.map((a, i) => [a, outline[(i + 1) % outline.length]]);
const stairSegments = plan.stairs.flatMap(({ coords }) =>
  coords.slice(1).map((b, i) => [coords[i], b]),
);
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
const tint = (a, b, t) => a.map((c, i) => mix(c, b[i], t));
const turf = rgb('879955');
const longerTurf = rgb('738448');
const sunnyGrass = rgb('9ca460');
const dryTurf = rgb('a39464');
const edgeTurf = rgb('92996b');

function stock(x, z) {
  const u = clamp((x - origin[0]) / (step * (cols - 1))) * (cols - 1);
  const v = clamp((z - origin[1]) / (step * (rows - 1))) * (rows - 1);
  const i = Math.min(cols - 2, Math.floor(u));
  const j = Math.min(rows - 2, Math.floor(v));
  const k = j * cols + i;
  return mix(
    mix(values[k], values[k + 1], u - i),
    mix(values[k + cols], values[k + cols + 1], u - i),
    v - j,
  );
}
function distance(x, z, segments) {
  let nearest = Infinity;
  for (const [[a, b], [c, d]] of segments) {
    const dx = c - a,
      dz = d - b;
    const t = clamp(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz));
    nearest = Math.min(nearest, Math.hypot(x - a - dx * t, z - b - dz * t));
  }
  return nearest;
}
function yAt(x, z) {
  // Keep the mapped stair approach and the original boundary at stock elevation.
  const fade =
    smooth(distance(x, z, outlineEdges) / 16) * smooth((distance(x, z, stairSegments) - 2.8) / 4.8);
  return (
    stock(x, z) +
    fade * (0.092 * Math.sin(x * 0.168 + z * 0.081) + 0.047 * Math.cos(x * 0.229 - z * 0.188))
  );
}
function drawCell(out, points) {
  const [x, y, z] = [0, 1, 2].map((i) => points.reduce((s, p) => s + p[i], 0) / 3);
  const slope =
    Math.hypot(stock(x + 3, z) - stock(x - 3, z), stock(x, z + 3) - stock(x, z - 3)) / 6;
  const surface =
    0.53 + 0.21 * Math.sin(x * 0.071 + z * 0.064) + 0.18 * Math.cos(x * 0.14 - z * 0.118);
  const high = smooth((y - 12) / 15);
  const darken = smooth((slope - 0.12) / 0.37);
  const color = tint(tint(turf, sunnyGrass, high * 0.83), longerTurf, darken * 0.62);
  const sunDry = smooth((slope - 0.42 + surface * 0.15) / 0.31);
  const grass = tint(color, dryTurf, sunDry * 0.38 + surface * 0.07);
  const margin = smooth(distance(x, z, outlineEdges) / 14);
  tri(out, 'earth', ...points, tint(edgeTurf, grass, margin));
}
function build(out, detail) {
  const stride = [15, 8, 4.4, 2.65][detail];
  const bounds = (axis) => [
    Math.floor(Math.min(...outline.map((p) => p[axis])) / stride) * stride,
    Math.max(...outline.map((p) => p[axis])),
  ];
  const [left, right] = bounds(0),
    [top, bottom] = bounds(1);
  for (let z = top; z < bottom; z += stride)
    for (let x = left; x < right; x += stride) {
      const cellOutline = outline.map(([u, v]) => [(u - x) / stride, (v - z) / stride]);
      for (const cell of clipTerrainPolygonToTile({ outer: cellOutline })) {
        const polygon = (ring) =>
          ring.slice(0, -1).map(([u, v]) => [x + u * stride, z + v * stride]);
        const builder = new MeshBufferBuilder();
        builder.addCap(
          'foundation',
          'palette:#ffffff',
          polygon(cell.outer),
          (cell.holes ?? []).map(polygon),
          () => 0,
          [0, 1, 0],
          () => [0, 0],
          [1, 1, 1],
        );
        const { indices, positions } = builder.finalize();
        for (let i = 0; i < indices.length; i += 3) {
          const points = [0, 1, 2].map((j) => {
            const n = 3 * indices[i + j],
              x = positions[n],
              z = positions[n + 2];
            return [x, yAt(x, z), z];
          });
          const [a, b, c] = points;
          if (Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])) > 0.0004)
            drawCell(out, points);
        }
      }
    }
  for (const [[x, z], [u, v]] of outlineEdges) {
    const steps = Math.ceil(Math.hypot(u - x, v - z) / stride);
    for (let j = 0; j < steps; j++) {
      const point = (t) => [mix(x, u, t), mix(z, v, t)];
      const a = point(j / steps),
        b = point((j + 1) / steps);
      const ay = stock(...a),
        by = stock(...b);
      quad4(
        out,
        'earth',
        [a[0], ay, a[1]],
        [a[0], ay - 2.4, a[1]],
        [b[0], by - 2.4, b[1]],
        [b[0], by, b[1]],
        edgeTurf,
      );
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
