import { pointInPolygon } from '../../../../../../../../packages/terrain/dist/kernel.mjs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../sastavci-plan.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96, doubleSided: true },
  tufa: { slot: 'trim', graph: 'stone_travertine', roughness: 0.94, doubleSided: true },
  water: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.43, doubleSided: true },
  foam: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.74, doubleSided: true },
  brush: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1 },
};

const limestone = rgb('9d937e'),
  stain = rgb('635646'),
  tufa = rgb('c5a673');
const moss = rgb('506d35'),
  foliage = rgb('658744'),
  lightLeaf = rgb('839750');
const river = rgb('488e7c'),
  deep = rgb('306e63'),
  white = rgb('f5f4e7'),
  aerated = rgb('b9d8cf');
const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const s = (n) => Math.sin(n);
const smooth = (v) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
const sheet = (out, slot, a, b, c, d, color) => {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
};
const { origin, step, cols, rows, values } = plan.grid;

function stock([x, z]) {
  const u = clamp((x - origin[0]) / step, 0, cols - 1),
    v = clamp((z - origin[1]) / step, 0, rows - 1);
  const i = Math.min(cols - 2, Math.floor(u)),
    j = Math.min(rows - 2, Math.floor(v));
  const spot = (a, b) => values[(j + b) * cols + i + a];
  return lerp(lerp(spot(0, 0), spot(1, 0), u - i), lerp(spot(0, 1), spot(1, 1), u - i), v - j);
}

function project([x, z], a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz));
  return [t, Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz)];
}

const waterSegments = plan.branches.flatMap(({ rows }) =>
  rows.slice(1).map((p, i) => [rows[i], p]),
);
const edges = plan.outline.map((a, i) => [a, plan.outline[(i + 1) % plan.outline.length]]);
const bankDistance = (p) => Math.min(...edges.map(([a, b]) => project(p, a, b)[1]));

function closestWater(p) {
  let nearest;
  for (const [a, b] of waterSegments) {
    const [t, distance] = project(p, a, b);
    const width = lerp(a[3], b[3], t);
    const unit = distance / width;
    if (nearest === undefined || unit < nearest.unit) nearest = { unit, y: lerp(a[2], b[2], t) };
  }
  return nearest;
}

function grade(p) {
  const natural = stock(p);
  const [x, z] = p;
  const nearest = closestWater(p);
  const edge = bankDistance(p);
  const waterBed = nearest.y - 0.75 - 0.19 * s(x * 0.58 + z * 0.37);
  const within = smooth((2.23 - nearest.unit) / 1.16) * smooth(edge / 0.93);
  const strata = 0.43 * s(x * 0.21 + z * 0.29) + 0.23 * s(z * 0.39 - x * 0.25);
  const rough = strata * smooth(edge / 5) * (1 - within);
  return lerp(natural, waterBed, within) + rough;
}

const cap = new MeshBufferBuilder();
cap.addCap(
  'wall',
  'palette:#ffffff',
  plan.outline,
  [],
  () => 0,
  [0, 1, 0],
  () => [0, 0],
  [1, 1, 1],
);
const flat = cap.finalize();
const point = (i) => [flat.positions[i * 3], flat.positions[i * 3 + 2]];
const triangles = [];
for (let i = 0; i < flat.indices.length; i += 3)
  triangles.push(Array.from(flat.indices.slice(i, i + 3), point));

function sculpt(out, a, b, c, depth) {
  if (depth > 0) {
    const ab = midpoint(a, b),
      bc = midpoint(b, c),
      ca = midpoint(c, a);
    sculpt(out, a, ab, ca, depth - 1);
    sculpt(out, ab, b, bc, depth - 1);
    sculpt(out, ca, bc, c, depth - 1);
    sculpt(out, ab, bc, ca, depth - 1);
    return;
  }
  const center = a.map((v, i) => (v + b[i] + c[i]) / 3);
  const [x, z] = center,
    { unit } = closestWater(center);
  const w =
    (0.5 + 0.5 * s(x * 0.77 + z * 0.37)) * (0.4 + 0.6 * (0.5 + 0.5 * s(z * 0.74 - x * 0.13)));
  const raw = mix(limestone, stain, 0.2 + 0.43 * w);
  const verdure = smooth((unit - 0.56) / 0.98) * (0.56 + 0.26 * w);
  const color = mix(raw, moss, verdure);
  tri(
    out,
    unit < 1.2 ? 'tufa' : 'limestone',
    ...[a, b, c].map((p) => [p[0], grade(p), p[1]]),
    color,
  );
}

function hostBanks(out) {
  for (const [a, b] of edges) {
    const count = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 3));
    for (let i = 0; i < count; i++) {
      const p = mix(a, b, i / count),
        q = mix(a, b, (i + 1) / count);
      sheet(
        out,
        'limestone',
        [p[0], stock(p), p[1]],
        [p[0], -12, p[1]],
        [q[0], -12, q[1]],
        [q[0], stock(q), q[1]],
        stain,
      );
    }
  }
}

function water(out, { name, rows }, lod, phase) {
  const along = [1, 2, 4, 6][lod],
    across = [2, 3, 5, 8][lod];
  const tangent = (i) => {
    const a = rows[Math.max(0, i - 1)],
      b = rows[Math.min(rows.length - 1, i + 1)];
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz);
    return [-dz / length, dx / length];
  };
  const normals = rows.map((_, i) => tangent(i));
  const steepness = rows.slice(1).map((b, i) => {
    const a = rows[i];
    return clamp(((a[2] - b[2]) / Math.hypot(a[0] - b[0], a[1] - b[1])) * 1.68);
  });
  for (let i = 0; i < rows.length - 1; i++) {
    const [a, b] = rows.slice(i, i + 2);
    const plume = steepness[i];
    const prior = (steepness[Math.max(0, i - 1)] + plume) / 2;
    const next = (steepness[Math.min(steepness.length - 1, i + 1)] + plume) / 2;
    const at = (f, u) => {
      const [x, z, y, w] = mix(a, b, f),
        [nx, nz] = mix(normals[i], normals[i + 1], f);
      const curl = 0.22 * s(x * 0.75 + z * 0.89 + u * 6.2) * Math.abs(u);
      const cross =
        w * (name === 'Korana outlet' ? 0.83 : 0.58 + 0.27 * (1 - lerp(prior, next, f)));
      return [
        x + nx * (u * cross + curl),
        y + 0.04 + 0.06 * s(u * 6 + z),
        z + nz * (u * cross + curl),
      ];
    };
    for (let k = 0; k < along; k++)
      for (let j = 0; j < across; j++) {
        const f = k / along,
          g = (k + 1) / along,
          u = -1 + (2 * j) / across,
          v = -1 + (2 * (j + 1)) / across;
        const drift = 0.5 + 0.5 * s(j * 1.7 + (i + f) * 0.43 + phase);
        const current = lerp(prior, next, (f + g) / 2) * (0.72 + 0.28 * drift);
        const tint = mix(
          mix(deep, river, 0.6 + 0.22 * drift),
          mix(aerated, white, 0.37 + 0.56 * drift),
          current,
        );
        const edgeTint = mix(tint, river, 0.3 * Math.max(0, Math.abs((u + v) / 2) - 0.63));
        sheet(out, 'water', at(f, u), at(g, u), at(g, v), at(f, v), edgeTint);
      }
    if (plume > 0.39 && lod > 0 && name !== 'Korana outlet') {
      const splashes = lod === 3 ? 9 : 4;
      for (let j = 0; j < splashes; j++) {
        const u = 0.75 * s(i * 2.1 + j * 3.99);
        const [x, h, z] = at(0.81 + 0.13 * s(j * 1.21), u);
        const r = 0.16 + 0.28 * (0.5 + 0.5 * s(j * 2.13 + i * 0.81));
        tri(
          out,
          'foam',
          [x - r, h + 0.13, z],
          [x + r * 0.6, h + 0.12, z + r * 0.9],
          [x + r, h + 0.14, z - r * 0.29],
          mix(aerated, white, 0.8),
        );
      }
    }
  }
}

const scrub = plan.grove.slice();
const scope = { outer: plan.outline };
for (let x = -20; x < 37; x += 3.4)
  for (let z = -21; z < 30; z += 3.3) {
    const p = [x + 0.72 * s(x * 0.7 + z * 0.6), z + 0.83 * s(x + z * 0.49)];
    if (!pointInPolygon(p, scope) || bankDistance(p) < 0.9 || closestWater(p).unit < 1.28) continue;
    if (s(x * 0.79 + z * 0.23) + s(z * 0.54 - x * 0.31) > 0.3) scrub.push(p);
  }

function grove(out, lod) {
  const count = [5, 16, 34, scrub.length][lod];
  for (let i = 0; i < count; i++) {
    const [x, z] = scrub[i];
    const y = grade([x, z]),
      { unit } = closestWater([x, z]);
    if (unit < 1.16) continue;
    const width = 0.62 + 1.37 * (0.5 + 0.5 * s(i * 2.93)),
      height = 0.4 + 1.63 * (0.5 + 0.5 * s(i * 0.81));
    const green = mix(foliage, lightLeaf, 0.32 + 0.19 * s(i * 2.26));
    sphere(
      out,
      'brush',
      [x, y + height * 0.44, z],
      [width, height * 0.6, width * 0.82],
      green,
      lod > 1 ? 7 : 5,
      lod > 1 ? 4 : 3,
    );
    if (lod > 2)
      sphere(
        out,
        'brush',
        [x + 0.59 * width, y + height * 0.73, z],
        [width * 0.66, height * 0.37, width * 0.55],
        green,
        6,
        3,
      );
  }
}

function build(out, lod) {
  for (const points of triangles) sculpt(out, ...points, [2, 2, 3, 4][lod]);
  hostBanks(out);
  plan.branches.forEach((branch, i) => {
    water(out, branch, lod, i * 2.39);
  });
  grove(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
