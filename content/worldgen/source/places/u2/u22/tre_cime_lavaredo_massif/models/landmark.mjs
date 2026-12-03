import { clipTerrainPolygonToTile } from '../../../../../../../../packages/terrain/dist/client.mjs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../ridge-plan.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96, doubleSided: true },
  scree: {
    slot: 'foundation',
    graph: 'stone_limestone_weathered',
    roughness: 0.99,
    doubleSided: true,
  },
};

const {
  datum,
  outline,
  peaks,
  grid: { origin, cols, rows, step, values },
} = plan;
const edges = outline.map((point, index) => [point, outline[(index + 1) % outline.length]]);
const sites = new Map(peaks.map((peak) => [peak.id, peak]));
const towers = plan.towers.map((tower) => ({
  ...tower,
  ...sites.get(tower.id),
  cosine: Math.cos(tower.turn),
  sine: Math.sin(tower.turn),
}));
const gaps = plan.gaps.map((gap) => ({ ...gap, ...sites.get(gap.id) }));
const mix = (a, b, t) => a + (b - a) * t;
const unit = (t) => Math.min(1, Math.max(0, t));
const ease = (t) => {
  const s = unit(t);
  return s * s * (3 - 2 * s);
};
const blendColor = (a, b, t) => a.map((channel, i) => mix(channel, b[i], t));
const rock = rgb('c9c2b5');
const bedding = rgb('9b9082');
const cool = rgb('a8aeb0');
const debris = rgb('aba799');
const alpine = rgb('898b73');

function ground(x, z) {
  const u = unit((x - origin[0]) / ((cols - 1) * step)) * (cols - 1);
  const v = unit((z - origin[1]) / ((rows - 1) * step)) * (rows - 1);
  const i = Math.min(cols - 2, Math.floor(u));
  const j = Math.min(rows - 2, Math.floor(v));
  const at = (a, b) => values[(j + b) * cols + i + a];
  return mix(mix(at(0, 0), at(1, 0), u - i), mix(at(0, 1), at(1, 1), u - i), v - j);
}

function edgeDistance(x, z) {
  let nearest = Infinity;
  for (const [a, b] of edges) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const t = unit(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz));
    nearest = Math.min(nearest, Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz));
  }
  return nearest;
}

function profileElevation(tower, x, z) {
  const dx = x - tower.point[0],
    dz = z - tower.point[1];
  const east = Math.abs(dx * tower.cosine + dz * tower.sine) / tower.radii[0];
  const south = (dz * tower.cosine - dx * tower.sine) / tower.radii[1];
  // North walls rise abruptly above the scree. Southern ridges descend over a longer run.
  const along = Math.abs(south) * (south < 0 ? 1.28 : 0.91);
  const fissure =
    1 + 0.043 * Math.sin(dx * 0.093 + dz * 0.028) + 0.038 * Math.cos(dz * 0.069 - dx * 0.033);
  const radius = mix(Math.hypot(east, along), Math.max(east, along), tower.square) * fissure;
  for (let i = 1; i < tower.profile.length; i++) {
    const [end, height] = tower.profile[i];
    if (radius > end) continue;
    const [start, previous] = tower.profile[i - 1];
    return mix(previous, height, (radius - start) / (end - start)) - datum;
  }
  return -Infinity;
}

function elevation(x, z) {
  const calibrated = peaks.find(({ point }) => Math.hypot(point[0] - x, point[1] - z) < 0.0002);
  if (calibrated) return calibrated.m - datum;
  const stock = ground(x, z);
  const edge = ease((edgeDistance(x, z) - 4.2) / 25);
  if (edge === 0) return stock;
  const pinnacle = Math.max(...towers.map((tower) => profileElevation(tower, x, z)));
  let height = mix(stock, Math.max(stock, pinnacle), edge);
  for (const gap of gaps) {
    const dx = (x - gap.point[0]) / gap.radii[0],
      dz = (z - gap.point[1]) / gap.radii[1];
    const radial = Math.hypot(dx, dz);
    const saddle = gap.m - datum + Math.abs(dx) * 73;
    height = mix(height, saddle, ease(1 - radial) * edge);
  }
  const ribs = 2.25 * Math.sin(x * 0.167 + z * 0.027) + 1.8 * Math.cos(z * 0.137 - x * 0.061);
  return height + ribs * edge * ease((height - stock - 8) / 88) * ease((715 - height) / 27);
}

function surface(out, points, wall, slope) {
  const [x, y, z] = points[0].map((_, axis) => points.reduce((m, p) => m + p[axis], 0) / 3);
  const bed = (y + x * 0.026 - z * 0.048) / 44;
  const depth = 44 * (bed - Math.floor(bed));
  const strata =
    (depth < 4 ? 0.82 : depth < 20 ? 0.26 : 0.54) + 0.12 * Math.sin(y * 0.115 - x * 0.004);
  const cleft = ease((Math.sin(x * 0.059 + z * 0.033) - 0.31) * 1.18);
  const layers = blendColor(blendColor(rock, bedding, strata * 0.63), cool, cleft * 0.41);
  const base = blendColor(debris, alpine, ease((238 - y) / 83) * ease((0.97 - slope) / 0.63));
  tri(
    out,
    wall > 0.31 ? 'limestone' : 'scree',
    ...points,
    blendColor(base, layers, 0.46 + wall * 0.54),
  );
}

function slice(points, level, field, above) {
  const ring = [];
  for (const [i, a] of points.entries()) {
    const b = points[(i + 1) % points.length];
    const va = field(a) - level,
      vb = field(b) - level;
    if (above ? va >= 0 : va < 0) ring.push(a);
    if (va >= 0 !== vb >= 0) ring.push(a.map((value, axis) => mix(value, b[axis], va / (va - vb))));
  }
  return ring;
}

function triangulate(ring, emit) {
  for (let i = 1; i < ring.length - 1; i++) {
    const [a, b, c] = [ring[0], ring[i], ring[i + 1]];
    const area = (b[0] - a[0]) * (c.at(-1) - a.at(-1)) - (b.at(-1) - a.at(-1)) * (c[0] - a[0]);
    if (Math.abs(area) > 0.001) emit(a, b, c);
  }
}

function face(out, a, b, c, detail) {
  const points = [a, b, c].map(([x, z]) => [x, elevation(x, z), z]);
  const height = points.map((p) => p[1]);
  const climb = Math.max(...height) - Math.min(...height);
  const width = Math.max(
    Math.hypot(b[0] - a[0], b[1] - a[1]),
    Math.hypot(c[0] - a[0], c[1] - a[1]),
    1,
  );
  const slope = climb / width;
  const wall = ease((slope - 0.58) / 0.85);
  if (detail < 2 || wall < 0.28 || climb < 19) {
    surface(out, points, wall, slope);
    return;
  }
  // Cut long steep faces into tilted beds to keep the marks horizontal across adjacent triangles.
  const field = ([x, y, z]) => y + x * 0.026 - z * 0.048;
  const widths = detail === 3 ? [0, 4, 20, 44] : [0, 6, 44];
  const min = Math.floor(Math.min(...points.map(field)) / 44) * 44;
  const max = Math.max(...points.map(field));
  for (let y = min; y < max; y += 44) {
    for (let i = 1; i < widths.length; i++) {
      const ring = slice(
        slice(points, y + widths[i - 1], field, true),
        y + widths[i],
        field,
        false,
      );
      triangulate(ring, (p, q, r) => surface(out, [p, q, r], wall, slope));
    }
  }
}

function cuts(axis, size) {
  const source = outline.map((point) => point[axis]);
  const min = Math.floor(Math.min(...source) / size) * size;
  const max = Math.ceil(Math.max(...source) / size) * size;
  const pinned = peaks.map(({ point }) => point[axis]);
  const grid = [];
  for (let edge = min; edge <= max; edge += size) {
    if (pinned.every((p) => Math.abs(p - edge) > 1.2)) grid.push(edge);
  }
  return [...grid, ...pinned].sort((a, b) => a - b);
}

function build(out, detail) {
  const step = [128, 50, 26, 13][detail];
  const east = cuts(0, step),
    south = cuts(1, step);
  const coordinates = new Map();
  for (let j = 1; j < south.length; j++) {
    for (let i = 1; i < east.length; i++) {
      const x = east[i - 1],
        z = south[j - 1];
      const w = east[i] - x,
        d = south[j] - z;
      const patch = { outer: outline.map(([a, b]) => [(a - x) / w, (b - z) / d]) };
      for (const { outer, holes } of clipTerrainPolygonToTile(patch)) {
        const local = (ring) => ring.slice(0, -1).map(([u, v]) => [x + u * w, z + v * d]);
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
        const mesh = cap.finalize();
        const point = (k) => [mesh.positions[k * 3], mesh.positions[k * 3 + 2]];
        for (let k = 0; k < mesh.indices.length; k += 3) {
          const [a, b, c] = Array.from(mesh.indices.slice(k, k + 3), point);
          const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
          if (Math.abs(area) < 0.001) continue;
          const ring = [a, b, c];
          const edgeBand = (point) => edgeDistance(...point);
          if (
            detail > 0 &&
            ring.some((p) => edgeBand(p) < 4.2) &&
            ring.some((p) => edgeBand(p) > 4.2)
          ) {
            const emit = (p, q, r) => face(out, p, q, r, detail);
            triangulate(slice(ring, 4.2, edgeBand, false), emit);
            triangulate(slice(ring, 4.2, edgeBand, true), emit);
          } else face(out, a, b, c, detail);
          // Retain each exposed cap edge at the same sampled terrain elevation.
          for (const [p, q] of [
            [a, b],
            [b, c],
            [c, a],
          ]) {
            if (edgeDistance(...p) > 0.001 || edgeDistance(...q) > 0.001) continue;
            const [px, pz] = p,
              [qx, qz] = q;
            if (edgeDistance((px + qx) / 2, (pz + qz) / 2) > 0.001) continue;
            const key = [p.join(','), q.join(',')].sort().join('/');
            coordinates.set(key, [p, q]);
          }
        }
      }
    }
  }
  for (const [p, q] of coordinates.values()) {
    const a = [p[0], ground(...p), p[1]],
      b = [q[0], ground(...q), q[1]];
    const c = [b[0], b[1] - 8, b[2]],
      d = [a[0], a[1] - 8, a[2]];
    tri(out, 'scree', a, b, c, debris);
    tri(out, 'scree', a, c, d, debris);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
