/** Exposed rock-cut assembly seating and the open orchestra on the slope of San Nicola. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  bedrock: surface('foundation', 'stone_limestone_weathered', 0.98),
  seats: surface('wall', 'stone_limestone_raw', 0.95),
  metal: surface('trim', 'metal_painted', 0.79, 0.11),
};

const stone = palette({
  floor: 'c0b8a1',
  fine: 'bcaf96',
  coarse: 'b0a28a',
  rough: 'a79d88',
  bank: 'b8ab91',
  rust: 'b89576',
  drain: '746f5e',
});

const ref = 'palette:#ffffff';
const radius = site.orchestraRadius;
const count = site.bounds.length;
const rays = site.bounds.map(([x, z, y], index) => {
  const distance = Math.hypot(x, z);
  const angle = index > count / 2 ? ((index - count) * 360) / count : (index * 360) / count;
  return { x: x / distance, z: z / distance, distance, angle, y };
});

function range(start, end, value) {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function shade(a, b, weight) {
  return a.map((v, i) => mix(v, b[i], weight));
}

function rockHue(phase, row) {
  const grain =
    0.5 + 0.25 * Math.sin(phase * 0.28 + row * 0.71) + 0.23 * Math.cos(phase * 1.23 - row * 1.19);
  const base = shade(stone.coarse, stone.fine, grain);
  return shade(base, stone.rust, 0.11 * range(0.78, 0.96, Math.cos(phase * 0.127 + row * 0.52)));
}

function point(index, horizontal, y) {
  const { x, z } = rays[index];
  return [x * horizontal, y, z * horizontal];
}

function triangle(out, slot, points, tint) {
  if (normalFor(...points)[1] < 0) points.reverse();
  out.addTriangle(slot, ref, points, normalFor(...points), undefined, tint);
}

function chairStrength(angle, progress) {
  const north = range(-103, -76, angle) * (1 - range(63, 86, angle));
  const east =
    range(58, 75, angle) * (1 - range(102, 125, angle)) * (1 - range(0.36, 0.7, progress));
  const westEnd = 1 - 0.9 * range(58, 102, -angle) * range(0.6, 0.95, progress);
  const broad = Math.max(north * westEnd, east);
  const centralAisle = 1 - 0.94 * (1 - range(1.6, 5.8, Math.abs(angle - 4.3)));
  const westAisle = 1 - 0.82 * (1 - range(1.5, 5.6, Math.abs(angle + 31.2)));
  const upperInterruption =
    0.96 *
    (1 - range(9.5, 14, Math.abs(angle + 2))) *
    range(0.4, 0.51, progress) *
    (1 - range(0.72, 0.82, progress));
  const erodedPatch =
    0.72 *
    range(0.5, 0.65, progress) *
    (1 - range(0.86, 0.92, progress)) *
    (1 - range(6, 13, Math.abs(angle - 58)));
  return broad * centralAisle * westAisle * (1 - upperInterruption) * (1 - erodedPatch);
}

// The support bed varies independently of the surviving sharp step. This also
// leaves the broken ends connected to the rock where the courses no longer read.
function section(index, row, tier) {
  const ray = rays[index];
  const t = row / 19;
  const last = ray.distance - Math.min(1.65, (ray.distance - radius) * 0.31);
  const edge = Math.min(last - 0.008, mix(radius, last, t));
  const roughness = tier >= 2 ? 0.9 : 0.25;
  const ridge =
    (Math.sin(index * 0.7 + row * 4.17) * 0.055 + Math.sin(index * 1.13 - row * 1.41) * 0.028) *
    roughness;
  const amplitude = Math.min(0.17, ((last - radius) / 19) * 0.19);
  const outline =
    edge + Math.sin(2.2 * row + index * 0.514) * amplitude * roughness * range(0.01, 0.23, t);
  const broad = Math.max(range(-119, -77, ray.angle) * (1 - range(80, 121, ray.angle)), 0);
  const floor = -1.36 + ray.x * outline * 0.016 + ray.z * outline * 0.014;
  const upper = Math.min(2.12, ray.y + 0.65 - ray.x * 0.13);
  const terrace =
    mix(floor, mix(ray.y - 0.1, upper, broad), t) +
    ridge * range(0.01, 0.17, t) * (1 - range(0.88, 1.05, t));
  return { edge: outline, y: terrace, angle: ray.angle, floor };
}

function orchestra(out, indices, tier) {
  const slices = tier < 2 ? [0, 0.57, 1] : [0, 0.18, 0.34, 0.53, 0.7, 0.85, 1];
  const centre = [0, -1.39, 0];
  const rings = slices.slice(1).map((f) =>
    indices.map((i) => {
      const { floor } = section(i, 0, tier);
      const p = point(i, radius * f, mix(centre[1], floor, f));
      if (tier >= 2) {
        const wave =
          Math.sin(p[0] * 0.47 + p[2] * 0.23) * 0.052 + Math.sin(p[2] * 0.59 - p[0] * 0.71) * 0.025;
        p[1] += wave * (1 - range(0.75, 1, f));
      }
      return p;
    }),
  );
  for (let n = 0; n < indices.length; n++) {
    const next = (n + 1) % indices.length;
    const blend = 0.5 + 0.28 * Math.sin(indices[n] * 0.22);
    triangle(
      out,
      'bedrock',
      [centre, rings[0][n], rings[0][next]],
      shade(stone.floor, stone.fine, 0.2 * blend),
    );
    for (let k = 1; k < rings.length; k++) {
      const hue = 0.14 + 0.16 * blend + Math.sin(indices[n] * 0.44 + k * 1.19) ** 2 * 0.12;
      face(
        out,
        'bedrock',
        [rings[k - 1][n], rings[k - 1][next], rings[k][next], rings[k][n]],
        [0, 1, 0],
        shade(stone.floor, stone.coarse, hue),
      );
    }
  }
  return rings.at(-1);
}

function seats(out, indices, inner, tier) {
  const rows = [
    [0, 4, 8, 12, 16, 19],
    [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 19],
    Array.from({ length: 20 }, (_, i) => i),
    Array.from({ length: 20 }, (_, i) => i),
  ][tier];
  for (let h = 1; h < rows.length; h++) {
    const row = rows[h];
    const previous = rows[h - 1];
    const high = indices.map((i) => {
      const { edge, y, angle } = section(i, previous, tier);
      const base = section(i, row, tier).y - y;
      const strength = chairStrength(angle, (row - 0.5) / 19);
      const rise = Math.max(0.009, base) * 0.8 * strength;
      return point(i, edge + Math.min(0.065, Math.abs(rise) * 0.24), y + Math.max(0.003, rise));
    });
    const outer = indices.map((i) => {
      const { edge, y } = section(i, row, tier);
      return point(i, edge, y);
    });
    for (let n = 0; n < indices.length; n++) {
      const j = (n + 1) % indices.length;
      const i = indices[n];
      const density = Math.max(
        chairStrength(rays[i].angle, (previous + row) / 38),
        chairStrength(rays[indices[j]].angle, (previous + row) / 38),
      );
      const faceTint = rockHue(i, row);
      const outward = [-rays[i].x, 0, -rays[i].z];
      const stepped = density > 0.035;
      if (stepped)
        face(
          out,
          'seats',
          [inner[n], inner[j], high[j], high[n]],
          outward,
          shade(faceTint, stone.rough, 0.31 + 0.18 * density),
        );
      const flat = stepped ? [high[n], high[j]] : [inner[n], inner[j]];
      face(
        out,
        'seats',
        [...flat, outer[j], outer[n]],
        [0, 1, 0],
        shade(faceTint, stone.bank, 0.8 - 0.46 * density),
      );
    }
    inner = outer;
  }
  return inner;
}

function seam(out, indices, inner) {
  // Let the outer skin just meet the clipped stock triangles on both sides
  // of the seam even when the host ground uses a coarser tessellation.
  const edge = site.bounds.map(([x, z, y], i) => [
    x + rays[i].x * 0.046,
    y + 0.014,
    z + rays[i].z * 0.046,
  ]);
  const step = indices[1];
  for (let n = 0; n < indices.length; n++) {
    const start = indices[n];
    const top = inner[n],
      adjacent = inner[(n + 1) % indices.length];
    for (let j = 0; j < step; j++) {
      const a = edge[(start + j) % count],
        b = edge[(start + j + 1) % count];
      triangle(
        out,
        'seats',
        [top, a, b],
        shade(stone.bank, stone.coarse, 0.21 + 0.15 * Math.sin(start * 0.27)),
      );
    }
    triangle(out, 'seats', [top, edge[(start + step) % count], adjacent], stone.bank);
  }
}

function drainage(out, tier) {
  const from = 30,
    to = 65,
    stride = tier === 0 ? 7 : tier === 1 ? 5 : 3;
  const channel = radius - 0.36;
  for (let i = from; i < to; i += stride) {
    const j = Math.min(i + stride, to),
      a = section(i, 0, tier).floor,
      b = section(j, 0, tier).floor;
    const low = [point(i, channel - 0.11, a + 0.023), point(j, channel - 0.11, b + 0.023)];
    const high = [point(i, channel + 0.1, a + 0.027), point(j, channel + 0.1, b + 0.027)];
    face(out, 'metal', [low[0], low[1], high[1], high[0]], [0, 1, 0], stone.drain);
    if (tier === 3) {
      for (let t = 1; t < 11; t++) {
        const f = t / 11;
        const bottom = low[0].map((v, d) => mix(v, low[1][d], f));
        const top = high[0].map((v, d) => mix(v, high[1][d], f));
        beam(
          out,
          'metal',
          bottom.map((v, d) => (d === 1 ? v + 0.018 : v)),
          top.map((v, d) => (d === 1 ? v + 0.018 : v)),
          0.023,
          0.019,
          shade(stone.drain, stone.fine, 0.22),
        );
      }
    }
  }
}

function brokenStones(out, tier) {
  if (tier < 1) return;
  const stones = [
    [-6.79, -6.54, 0.56, 0.31, 0.19],
    [-8.36, -7.51, 0.67, 0.36, 0.24],
    [-9.63, -8.67, 0.9, 0.53, 0.29],
    [-11.05, -8.16, 1.24, 0.55, 0.32],
    [-12.51, -8.35, 1.03, 0.6, 0.32],
    [-10.21, -10.14, 1.15, 0.43, 0.26],
    [-11.18, -10.64, 0.6, 0.52, 0.25],
    [-12.28, -11.56, 0.78, 0.51, 0.27],
    [-3.27, 1.63, 0.44, 0.31, 0.16],
  ];
  for (const [i, [x, z, w, d, h]] of stones.entries()) {
    if (tier === 1 && i % 2 === 1) continue;
    const a = Math.atan2(x, -z),
      dist = Math.hypot(x, z);
    const ray = (Math.round((a / (2 * Math.PI)) * count) + count) % count;
    const edge = section(ray, 19, tier).edge;
    const row = Math.max(0, (19 * (dist - radius)) / (edge - radius));
    const y = section(ray, row, tier).y;
    const plan = [
      [-0.5, -0.41],
      [-0.57, 0.22],
      [-0.28, 0.5],
      [0.38, 0.49],
      [0.52, 0.12],
      [0.36, -0.51],
    ];
    const ring = (height, spread) =>
      plan.map(([u, v], j) => [
        x + w * u * spread + v * 0.12,
        y + height * (0.76 + 0.24 * Math.cos(i * 1.87 + j * 1.42)),
        z + d * v * spread + u * 0.17,
      ]);
    loft(out, 'bedrock', [ring(-0.09, 1), ring(h, 0.85)], rockHue(8 * i, 5));
  }
}

function build(out, tier) {
  const stride = [4, 3, 2, 1][tier];
  const indices = rays.map((_, i) => i).filter((i) => i % stride === 0);
  const inner = orchestra(out, indices, tier);
  seam(out, indices, seats(out, indices, inner, tier));
  drainage(out, tier);
  brokenStones(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
