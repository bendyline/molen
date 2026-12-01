import { clipTerrainPolygonToTile } from '../../../../../../../../packages/terrain/dist/client.mjs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../crater-plan.json' with { type: 'json' };

export const surfaces = {
  scoria: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.97, doubleSided: true },
  ash: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.99, doubleSided: true },
};
const {
  regions,
  grid: { origin, cols, rows, step, values },
} = plan;
const edges = regions.flatMap(({ outer, holes }) =>
  [outer, ...holes].flatMap((ring) => ring.map((a, i) => [a, ring[(i + 1) % ring.length]])),
);
const rock = rgb('66616a');
const dark = rgb('4b464d');
const rubble = rgb('8a807f');
const iron = rgb('9a644b');
const tephra = rgb('78584d');
const unit = (t) => Math.min(1, Math.max(0, t));
const ease = (t) => {
  const u = unit(t);
  return u * u * (3 - 2 * u);
};
const mix = (a, b, t) => a + (b - a) * t;
const colorMix = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function ground(x, z) {
  const u = unit((x - origin[0]) / ((cols - 1) * step)) * (cols - 1);
  const v = unit((z - origin[1]) / ((rows - 1) * step)) * (rows - 1);
  const i = Math.min(cols - 2, Math.floor(u)),
    j = Math.min(rows - 2, Math.floor(v));
  const at = (a, b) => values[(j + b) * cols + i + a];
  return mix(mix(at(0, 0), at(1, 0), u - i), mix(at(0, 1), at(1, 1), u - i), v - j);
}

function boundary(x, z) {
  let d = Infinity;
  for (const [a, b] of edges) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const t = unit(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz));
    d = Math.min(d, Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz));
  }
  return d;
}

function height(x, z) {
  const y = ground(x, z);
  const profile = 0.92 * Math.sin(x * 0.093 + z * 0.061) + 0.59 * Math.sin(x * 0.27 - z * 0.079);
  const eroded = 1.17 * Math.cos(Math.atan2(z - 36, x + 24) * 41 + y * 0.013);
  return y + ease(boundary(x, z) / 24) * (profile + eroded * ease((y - 75) / 130));
}

function face(out, points) {
  const [x, y, z] = [0, 1, 2].map((i) => points.reduce((m, p) => m + p[i], 0) / 3);
  const rimSlope =
    Math.hypot(ground(x + 7, z) - ground(x - 7, z), ground(x, z + 7) - ground(x, z - 7)) / 14;
  const wall = ease((rimSlope - 0.32) / 0.78);
  const angle = Math.atan2(z - 34, x + 25);
  const furrows =
    0.44 + 0.3 * Math.sin(22 * angle + y * 0.017) + 0.21 * Math.sin(x * 0.101 - z * 0.043);
  const lava = colorMix(dark, rock, ease(furrows));
  const inner = colorMix(rubble, lava, 0.18 + wall * 0.76);
  // Dark volcanic rubble dominates the bowl, with intermittent oxidized rim beds.
  const bedLine = 220 + 13 * Math.sin(angle * 2) - 5 * Math.cos(angle * 5);
  const oxidation = ease(1 - Math.abs(y - bedLine) / 37) * ease((rimSlope - 0.18) / 0.52);
  const ochre = colorMix(tephra, iron, ease(furrows));
  const tint = colorMix(inner, ochre, oxidation * 0.91);
  tri(out, wall > 0.29 ? 'scoria' : 'ash', ...points, tint);
}

function build(out, detail) {
  const stride = [113, 54, 28, 14][detail];
  for (const region of regions) {
    const { outer, holes } = region;
    const padded = (axis) => [
      Math.floor(Math.min(...outer.map((p) => p[axis])) / stride) * stride,
      Math.max(...outer.map((p) => p[axis])),
    ];
    const [xmin, xmax] = padded(0),
      [zmin, zmax] = padded(1);
    for (let z = zmin; z < zmax; z += stride)
      for (let x = xmin; x < xmax; x += stride) {
        const toTile = (ring) => ring.map(([px, pz]) => [(px - x) / stride, (pz - z) / stride]);
        const patch = { outer: toTile(outer), holes: holes.map(toTile) };
        for (const instance of clipTerrainPolygonToTile(patch)) {
          const local = (ring) =>
            ring.slice(0, -1).map(([u, v]) => [x + u * stride, z + v * stride]);
          const cap = new MeshBufferBuilder();
          cap.addCap(
            'wall',
            'palette:#ffffff',
            local(instance.outer),
            (instance.holes ?? []).map(local),
            () => 0,
            [0, 1, 0],
            () => [0, 0],
            [1, 1, 1],
          );
          const mesh = cap.finalize();
          const point = (index) => [mesh.positions[index * 3], mesh.positions[index * 3 + 2]];
          for (let i = 0; i < mesh.indices.length; i += 3) {
            const [a, b, c] = Array.from(mesh.indices.slice(i, i + 3), point);
            const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
            if (Math.abs(cross) <= 0.001) continue;
            face(
              out,
              [a, b, c].map(([px, pz]) => [px, height(px, pz), pz]),
            );
          }
        }
      }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
