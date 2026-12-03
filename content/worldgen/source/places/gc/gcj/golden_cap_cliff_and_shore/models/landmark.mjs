import { clipTerrainPolygonToTile } from '../../../../../../../../packages/terrain/dist/client.mjs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../cliff-plan.json' with { type: 'json' };

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97, doubleSided: true },
  bedrock: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97, doubleSided: true },
};
const {
  regions,
  grid: { origin, step, cols, rows, values },
} = plan;
const edges = regions.flatMap(({ outer }) =>
  outer.map((p, i) => [p, outer[(i + 1) % outer.length]]),
);
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
const tint = (a, b, t) => a.map((c, i) => mix(c, b[i], t));
const rock = rgb('b0afa5');
const darkBeds = rgb('797c73');
const gold = rgb('be9153');
const pale = rgb('ddbe81');
const vegetation = rgb('64744a');
const darkerGrowth = rgb('4c6141');
const surround = rgb('959e70');

function ground(x, z) {
  const u = clamp((x - origin[0]) / ((cols - 1) * step)) * (cols - 1);
  const v = clamp((z - origin[1]) / ((rows - 1) * step)) * (rows - 1);
  const i = Math.min(cols - 2, Math.floor(u)),
    j = Math.min(rows - 2, Math.floor(v));
  const a = values[j * cols + i],
    b = values[j * cols + i + 1];
  const c = values[(j + 1) * cols + i],
    d = values[(j + 1) * cols + i + 1];
  return mix(mix(a, b, u - i), mix(c, d, u - i), v - j);
}
function margin(x, z) {
  let distance = Infinity;
  for (const [[a, b], [c, d]] of edges) {
    const dx = c - a,
      dz = d - b;
    const u = clamp(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz));
    distance = Math.min(distance, Math.hypot(x - a - u * dx, z - b - u * dz));
  }
  return distance;
}
function terrainSlope(x, z) {
  return Math.hypot(ground(x + 4, z) - ground(x - 4, z), ground(x, z + 4) - ground(x, z - 4)) / 8;
}
function elevation(x, z) {
  const folds = 0.78 * Math.sin(x * 0.167 + z * 0.114) + 0.36 * Math.sin(x * 0.34 + z * 0.147);
  return (
    ground(x, z) + smooth(margin(x, z) / 13) * smooth((terrainSlope(x, z) - 0.28) / 0.67) * folds
  );
}
function face(out, points) {
  const [x, y, z] = [0, 1, 2].map((axis) => points.reduce((sum, p) => sum + p[axis], 0) / 3);
  const slope = terrainSlope(x, z);
  const ribs = 0.6 + 0.24 * Math.sin(0.61 * y + 0.033 * x) + 0.15 * Math.sin(x * 0.45 + z * 0.091);
  const oldBeds = tint(darkBeds, rock, smooth(0.2 + ribs * 0.92));
  const sandstone = tint(gold, pale, smooth(ribs + 0.15));
  // The upper weathered band dips east. Rock also reappears at the coastal toe.
  const upper = smooth((y + 0.15 * x - 153 + 6 * Math.sin(z * 0.11 + x * 0.038)) / 14);
  const stone = tint(oldBeds, sandstone, upper);
  const growth =
    0.5 + 0.23 * Math.sin(0.138 * x - 0.084 * z) + 0.21 * Math.cos(0.082 * z + 0.09 * x);
  const coast = smooth((z - 252) / 36) * (1 - smooth((y - 42) / 24));
  const ribsOnSlope = 0.24 * Math.sin(y * 0.147 + 0.019 * x);
  const exposure = smooth(
    (slope - 0.39 + coast * 0.49 + upper * 0.43 + ribsOnSlope - growth * 0.23) / 0.68,
  );
  const transition = smooth(margin(x, z) / 31);
  const green = tint(vegetation, darkerGrowth, smooth(growth));
  tri(
    out,
    upper > 0.51 ? 'sandstone' : 'bedrock',
    ...points,
    tint(surround, tint(green, stone, exposure), transition),
  );
}
function build(out, detail) {
  const stride = [20, 11, 6, 3.5][detail];
  for (const { outer, holes } of regions) {
    const interval = (axis) => [
      Math.floor(Math.min(...outer.map((p) => p[axis])) / stride) * stride,
      Math.max(...outer.map((p) => p[axis])),
    ];
    const [left, right] = interval(0),
      [top, bottom] = interval(1);
    for (let z = top; z < bottom; z += stride)
      for (let x = left; x < right; x += stride) {
        const relative = (ring) => ring.map(([a, b]) => [(a - x) / stride, (b - z) / stride]);
        for (const cell of clipTerrainPolygonToTile({
          outer: relative(outer),
          holes: holes.map(relative),
        })) {
          const local = (ring) =>
            ring.slice(0, -1).map(([u, v]) => [x + u * stride, z + v * stride]);
          const cap = new MeshBufferBuilder();
          cap.addCap(
            'wall',
            'palette:#ffffff',
            local(cell.outer),
            (cell.holes ?? []).map(local),
            () => 0,
            [0, 1, 0],
            () => [0, 0],
            [1, 1, 1],
          );
          const flat = cap.finalize();
          for (let i = 0; i < flat.indices.length; i += 3) {
            const points = [0, 1, 2].map((j) => {
              const p = 3 * flat.indices[i + j],
                x = flat.positions[p],
                z = flat.positions[p + 2];
              return [x, elevation(x, z), z];
            });
            const [a, b, c] = points;
            if (Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])) > 0.0004)
              face(out, points);
          }
        }
      }
    // Host terrain resolutions differ. A shallow buried edge closes the blend
    // where the host and archived heightfields round the cut to different samples.
    for (const [i, [x, z]] of outer.entries()) {
      const [ex, ez] = outer[(i + 1) % outer.length];
      const segments = Math.ceil(Math.hypot(ex - x, ez - z) / stride);
      for (let j = 0; j < segments; j++) {
        const edgePoint = (t) => [mix(x, ex, t), 0, mix(z, ez, t)];
        const a = edgePoint(j / segments),
          b = edgePoint((j + 1) / segments);
        a[1] = ground(a[0], a[2]);
        b[1] = ground(b[0], b[2]);
        quad4(out, 'bedrock', a, [a[0], a[1] - 2.4, a[2]], [b[0], b[1] - 2.4, b[2]], b, surround);
      }
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
