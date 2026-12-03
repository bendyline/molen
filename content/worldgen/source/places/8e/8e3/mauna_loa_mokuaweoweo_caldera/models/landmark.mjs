import { clipTerrainPolygonToTile } from '../../../../../../../../packages/terrain/dist/client.mjs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../summit-plan.json' with { type: 'json' };

export const surfaces = {
  lava: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.93, doubleSided: true },
  scarp: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.98, doubleSided: true },
};
const {
  outline,
  grid: { origin, cols, rows, step, values },
} = plan;
const edges = outline.map((a, i) => [a, outline[(i + 1) % outline.length]]);
const mix = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const clip = (t) => Math.max(0, Math.min(1, t));
const smooth = (t) => {
  const u = clip(t);
  return u * u * (3 - 2 * u);
};
const pale = rgb('515660'),
  dense = rgb('3e444f'),
  cliff = rgb('67544e'),
  weathered = rgb('827668'),
  dark = rgb('323640');
function terrain([x, z]) {
  const u = Math.max(0, Math.min(cols - 1, (x - origin[0]) / step)),
    v = Math.max(0, Math.min(rows - 1, (z - origin[1]) / step));
  const i = Math.min(cols - 2, Math.floor(u)),
    j = Math.min(rows - 2, Math.floor(v));
  const at = (a, b) => values[(j + b) * cols + i + a];
  return mix(mix(at(0, 0), at(1, 0), u - i), mix(at(0, 1), at(1, 1), u - i), v - j);
}
function distance([x, z]) {
  let min = Infinity;
  for (const [a, b] of edges) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const t = clip(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz));
    min = Math.min(min, Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz));
  }
  return min;
}
function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z);
  const at = (u, v) => {
    let h = Math.imul(u + 31, 0x45d9f3b) ^ Math.imul(v + 197, 0x450e97b);
    h = Math.imul(h ^ (h >>> 13), 0x27d4eb2d);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967295;
  };
  const a = smooth(x - i),
    b = smooth(z - j);
  return mix(mix(at(i, j), at(i + 1, j), a), mix(at(i, j + 1), at(i + 1, j + 1), a), b);
}
function top([x, z]) {
  const seam = smooth(distance([x, z]) / 49);
  const effect = 1.17 * (noise(x / 138, z / 234) - 0.5) + 0.61 * (noise(x / 28, z / 42) - 0.5);
  return terrain([x, z]) + seam * effect;
}
function color([x, z], slope) {
  const warp = 340 * (noise(x / 880, z / 1010) - 0.5);
  const crust = noise((x + warp - 0.29 * z) / 280, z / 513);
  const channel = noise((x - warp) / 127, (z + 0.42 * x) / 245);
  const grains = noise(x / 26, z / 33);
  const lavas = blend(
    dark,
    blend(dense, pale, smooth((channel - 0.21) / 0.63)),
    0.41 + 0.47 * crust + 0.11 * grains,
  );
  const scarp = smooth((slope - 0.1) / 0.24);
  const margin = smooth((25 - distance([x, z])) / 26);
  const band = 0.49 + 0.43 * Math.sin(terrain([x, z]) * 0.22 - z * 0.007);
  return blend(blend(lavas, blend(cliff, weathered, band), scarp), weathered, margin * 0.71);
}
function face(out, a, b, c) {
  const x = (a[0] + b[0] + c[0]) / 3,
    z = (a[1] + b[1] + c[1]) / 3,
    p = [x, z];
  const slope =
    Math.hypot(
      terrain([x + 19, z]) - terrain([x - 19, z]),
      terrain([x, z + 19]) - terrain([x, z - 19]),
    ) / 38;
  const points = [a, b, c].map((q) => [q[0], top(q), q[1]]);
  tri(out, slope > 0.21 ? 'scarp' : 'lava', ...points, color(p, slope));
}
function build(out, lod) {
  const size = [238, 124, 62, 34][lod];
  const x0 = Math.floor(Math.min(...outline.map((p) => p[0])) / size) * size;
  const z0 = Math.floor(Math.min(...outline.map((p) => p[1])) / size) * size;
  const xmax = Math.max(...outline.map((p) => p[0])),
    zmax = Math.max(...outline.map((p) => p[1]));
  for (let z = z0; z < zmax; z += size)
    for (let x = x0; x < xmax; x += size) {
      const patch = { outer: outline.map(([a, b]) => [(a - x) / size, (b - z) / size]) };
      for (const { outer, holes } of clipTerrainPolygonToTile(patch)) {
        const local = (ring) => ring.slice(0, -1).map(([a, b]) => [x + a * size, z + b * size]);
        const cap = new MeshBufferBuilder();
        cap.addCap(
          'wall',
          'palette:#ffffff',
          local(outer),
          holes?.map(local) ?? [],
          () => 0,
          [0, 1, 0],
          () => [0, 0],
          [1, 1, 1],
        );
        const m = cap.finalize(),
          point = (i) => [m.positions[i * 3], m.positions[i * 3 + 2]];
        for (let i = 0; i < m.indices.length; i += 3) {
          const [a, b, c] = Array.from(m.indices.slice(i, i + 3), point);
          if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) > 0.0006)
            face(out, a, b, c);
        }
      }
    }
  for (const [a, b] of edges) {
    const count = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / (size * 0.8)));
    for (let i = 0; i < count; i++) {
      const p = blend(a, b, i / count),
        q = blend(a, b, (i + 1) / count);
      const y = terrain(p),
        Y = terrain(q);
      const A = [p[0], y, p[1]],
        B = [q[0], Y, q[1]],
        C = [q[0], Y - 10, q[1]],
        D = [p[0], y - 10, p[1]];
      tri(out, 'scarp', A, B, C, weathered);
      tri(out, 'scarp', A, C, D, weathered);
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
