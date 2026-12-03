import { clipTerrainPolygonToTile } from '../../../../../../../../packages/terrain/dist/client.mjs';
import { pointInPolygon } from '../../../../../../../../packages/terrain/dist/kernel.mjs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../crater-plan.json' with { type: 'json' };

export const surfaces = {
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.96, doubleSided: true },
  talus: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.99, doubleSided: true },
  tephra: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.99, doubleSided: true },
};
const {
  outline,
  grid: { origin, step, cols, rows, values },
} = plan;
const clamp = (t) => Math.max(0, Math.min(1, t));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};
const mixV = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const basalt = rgb('525356'),
  charcoal = rgb('292b30'),
  ash = rgb('6d6151'),
  cliff = rgb('716055');
const edges = outline.map((p, i) => [p, outline[(i + 1) % outline.length]]);
function margin([x, z]) {
  return Math.min(
    ...edges.map(([a, b]) => {
      const dx = b[0] - a[0],
        dz = b[1] - a[1];
      const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz));
      return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
    }),
  );
}
function base([x, z]) {
  const u = Math.min(cols - 1, Math.max(0, (x - origin[0]) / step)),
    v = Math.min(rows - 1, Math.max(0, (z - origin[1]) / step));
  const i = Math.min(cols - 2, Math.floor(u)),
    j = Math.min(rows - 2, Math.floor(v));
  const h = (a, b) => values[(j + b) * cols + i + a];
  return mix(mix(h(0, 0), h(1, 0), u - i), mix(h(0, 1), h(1, 1), u - i), v - j);
}
function lavaAge(x, z) {
  const drift = 0.9 * Math.sin(x * 0.008 + z * 0.004);
  const long = Math.sin(x * 0.012 - z * 0.009 + drift);
  const lobes = Math.cos(x * 0.018 + z * 0.021 + 0.9 * Math.sin(z * 0.017));
  const crust = Math.sin(x * 0.049 - z * 0.032) * Math.sin(z * 0.039);
  return smooth((0.54 * long + 0.37 * lobes + 0.18 * crust + 0.26) * 1.58);
}

export function ground(point) {
  const [x, z] = point,
    d = margin(point);
  const rib = Math.sin(x * 0.057 + z * 0.063 + Math.sin(x * 0.026));
  const weathering = 1.45 * rib + 1.06 * Math.sin(z * 0.094 - x * 0.077);
  const apron = 0.5 + 0.5 * Math.sin(x * 0.003 - z * 0.005 + 0.8);
  const lip = 25 + 30 * apron + 7 * Math.sin(x * 0.034 + z * 0.025);
  const bench = 30 + 36 * apron + 14 * Math.sin(x * 0.018 - z * 0.016);
  const floor = -20 + 3.3 * (lavaAge(x, z) - 0.5) + 1.5 * Math.sin(x * 0.019 + z * 0.032);
  const rest = mix(
    base(point),
    floor,
    0.67 * smooth(d / lip) + 0.33 * smooth((d - lip - 7) / bench),
  );
  const talus =
    8.1 *
    (0.5 + 0.5 * Math.sin(x * 0.014 - z * 0.027)) *
    Math.exp(-(((d - lip - bench) / 27) ** 2));
  const crease = Math.max(0, Math.sin(d * 0.24 + 0.8 * Math.sin(z * 0.021 - x * 0.022)));
  const wallGrain =
    (weathering - 3.8 * Math.pow(crease, 5)) * smooth(d / 17) * smooth((144 - d) / 88);
  return rest + talus * smooth(d / 13) + wallGrain;
}
function triangle(out, a, b, c) {
  const p = mixV(mixV(a, b, 0.5), c, 1 / 3),
    [x, z] = p,
    d = margin(p);
  const mottling = 0.5 + 0.5 * Math.sin(x * 0.025 + z * 0.014) * Math.sin(z * 0.021 - x * 0.011);
  const exposed = smooth((128 - d) / 87);
  const strata = 0.5 + 0.5 * Math.sin(ground(p) * 0.38 + x * 0.011 - z * 0.009);
  const rubble = 0.5 + 0.5 * Math.sin(x * 0.271 + z * 0.311) * Math.cos(z * 0.093 - x * 0.197);
  const tint = mixV(
    mixV(charcoal, basalt, 0.09 + lavaAge(x, z) * 0.69 + mottling * 0.1 + rubble * 0.11),
    mixV(ash, cliff, 0.21 + 0.47 * strata + 0.23 * mottling),
    exposed * 0.88,
  );
  const slot = d < 29 ? 'tephra' : d < 104 ? 'talus' : 'basalt';
  tri(out, slot, ...[a, b, c].map(([x, z]) => [x, ground([x, z]), z]), tint);
}
function scree(out, lod) {
  const spacing = [0, 88, 46, 29][lod];
  if (!spacing) return;
  const boundary = { outer: outline };
  for (const [i, [a, b]] of edges.entries()) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz);
    const count = Math.max(1, Math.ceil(length / spacing));
    for (let j = 0; j < count; j++) {
      const [x, z] = mixV(a, b, (j + 0.47) / count);
      const phase = i * 1.739 + j * 3.125;
      const reach = 51 + 34 * (0.5 + 0.5 * Math.sin(phase));
      let at = [x - (dz / length) * reach, z + (dx / length) * reach];
      if (!pointInPolygon(at, boundary))
        at = [x + (dz / length) * reach, z - (dx / length) * reach];
      if (!pointInPolygon(at, boundary) || margin(at) < 21) continue;
      const pieces = lod === 3 ? 3 : 1;
      for (let k = 0; k < pieces; k++) {
        const spread = phase + k * 2.404;
        const cx = at[0] + Math.sin(spread) * k * 5;
        const cz = at[1] + Math.cos(spread) * k * 5;
        const size = 1.1 + (lod > 1 ? 5.4 : 7.2) * (0.5 + 0.5 * Math.sin(spread * 2.84));
        const ring = Array.from({ length: 5 }, (_, corner) => {
          const theta = spread + corner * ((2 * Math.PI) / 5);
          const u = cx + Math.cos(theta) * size,
            v = cz + Math.sin(theta) * size * 0.7;
          return [u, ground([u, v]) - 0.55, v];
        });
        const crest = [cx + 0.13 * size, ground([cx, cz]) + size * 0.65, cz - 0.19 * size];
        for (let n = 0; n < ring.length; n++) {
          const shade = mixV(basalt, cliff, 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(spread + n * 1.77)));
          tri(out, 'talus', ring[n], crest, ring[(n + 1) % ring.length], shade);
        }
      }
    }
  }
}
function build(out, lod) {
  const size = [84, 48, 24, 14][lod],
    startX = Math.floor(Math.min(...outline.map((p) => p[0])) / size) * size;
  const startZ = Math.floor(Math.min(...outline.map((p) => p[1])) / size) * size;
  const endX = Math.max(...outline.map((p) => p[0])),
    endZ = Math.max(...outline.map((p) => p[1]));
  for (let z = startZ; z < endZ; z += size) {
    for (let x = startX; x < endX; x += size) {
      const tile = { outer: outline.map(([px, pz]) => [(px - x) / size, (pz - z) / size]) };
      for (const patch of clipTerrainPolygonToTile(tile)) {
        const map = (points) => points.slice(0, -1).map(([u, v]) => [x + u * size, z + v * size]);
        const vertices = map(patch.outer);
        if (
          lod > 1 &&
          !patch.holes?.length &&
          vertices.length === 4 &&
          patch.outer.every(([u, v]) => (u === 0 || u === 1) && (v === 0 || v === 1))
        ) {
          const phase = x * 0.143 + z * 0.317;
          const center = [
            x + size * (0.5 + 0.18 * Math.sin(phase)),
            z + size * (0.5 + 0.19 * Math.cos(phase * 1.29)),
          ];
          for (let i = 0; i < vertices.length; i++) {
            triangle(out, vertices[(i + 1) % vertices.length], vertices[i], center);
          }
          continue;
        }
        const cap = new MeshBufferBuilder();
        cap.addCap(
          'wall',
          'palette:#ffffff',
          vertices,
          patch.holes?.map(map) ?? [],
          () => 0,
          [0, 1, 0],
          () => [0, 0],
          [1, 1, 1],
        );
        const mesh = cap.finalize();
        const at = (i) => [mesh.positions[i * 3], mesh.positions[i * 3 + 2]];
        for (let i = 0; i < mesh.indices.length; i += 3) {
          const a = at(mesh.indices[i]),
            b = at(mesh.indices[i + 1]),
            c = at(mesh.indices[i + 2]);
          if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) > 0.0004)
            triangle(out, a, b, c);
        }
      }
    }
  }
  for (const [a, b] of edges) {
    const count = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (size * 0.7)));
    for (let i = 0; i < count; i++) {
      const [x, z] = mixV(a, b, i / count),
        [u, v] = mixV(a, b, (i + 1) / count);
      const p = [x, base([x, z]), z],
        q = [u, base([u, v]), v];
      const bottom = ([px, y, pz]) => [px, y - 7, pz];
      tri(out, 'tephra', p, bottom(p), bottom(q), ash);
      tri(out, 'tephra', p, bottom(q), q, ash);
    }
  }
  scree(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
