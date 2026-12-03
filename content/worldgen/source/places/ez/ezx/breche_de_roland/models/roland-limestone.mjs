import { createRequire } from 'node:module';
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import control from '../relief-controls.json' with { type: 'json' };

export const surfaces = {
  strata: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.99 },
  fissure: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.98 },
  scree: { slot: 'roof', graph: 'earth_rammed', roughness: 0.99 },
};

const colors = {
  westRock: rgb('b3a896'),
  eastRock: rgb('a5a8a5'),
  paleBed: rgb('d3c9b3'),
  seam: rgb('77746b'),
  darkSeam: rgb('595e5a'),
  dryScree: rgb('918e81'),
  moss: rgb('77775a'),
};
const { heights, origin, spacing, size } = control.stock;
const clamp = (v) => Math.min(1, Math.max(0, v));
const mix = (a, b, t) => a + (b - a) * t;
const lerp = (a, b, t) => a.map((value, i) => mix(value, b[i], t));
const eased = (t) => t * t * (3 - 2 * t);
const smooth = (a, b, v) => eased(clamp((v - a) / (b - a)));
const terrain = ([x, z]) => {
  const px = (x - origin[0]) / spacing;
  const pz = (z - origin[1]) / spacing;
  const i = Math.max(0, Math.min(size[0] - 2, Math.floor(px)));
  const j = Math.max(0, Math.min(size[1] - 2, Math.floor(pz)));
  const sx = clamp(px - i);
  const sz = clamp(pz - j);
  return mix(
    mix(heights[j][i], heights[j][i + 1], sx),
    mix(heights[j + 1][i], heights[j + 1][i + 1], sx),
    sz,
  );
};

const segments = control.roads.flatMap(({ lines }) =>
  lines.flatMap((path) =>
    path.slice(1).map(([bx, bz], i) => {
      const [ax, az] = path[i];
      const dx = bx - ax,
        dz = bz - az;
      return {
        ax,
        az,
        dx,
        dz,
        length2: dx * dx + dz * dz,
        nearX: Math.min(ax, bx) - 11,
        farX: Math.max(ax, bx) + 11,
        nearZ: Math.min(az, bz) - 11,
        farZ: Math.max(az, bz) + 11,
      };
    }),
  ),
);
const require = createRequire(
  new URL('../../../../../../../../packages/worldgen-earth/package.json', import.meta.url),
);
const polygon = require('polygon-clipping');
const keepAway = 3.35;
const corridor = polygon.union(
  ...segments
    .filter((s) => s.length2 > 0)
    .map(({ ax, az, dx, dz, length2 }) => {
      const scale = keepAway / Math.sqrt(length2),
        tx = dx * scale,
        tz = dz * scale;
      const frame = (a, b) => [ax + a * dx + b * tz, az + a * dz - b * tx];
      const beyond = keepAway / Math.sqrt(length2);
      const outline = [
        frame(-beyond, -1),
        frame(1 + beyond, -1),
        frame(1 + beyond, 1),
        frame(-beyond, 1),
      ];
      return [[...outline, outline[0]]];
    }),
);
function emitFace(out, triangle, mat, color, normal) {
  if (!triangle.some((p) => p.rock > 0.55)) return;
  const points = triangle.map((p) => p.point);
  const outline = points.map(([x, , z]) => [x, z]);
  const x = outline.map((p) => p[0]),
    z = outline.map((p) => p[1]);
  const [l, r, n, s] = [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)];
  if (!segments.some((p) => p.nearX <= r && p.farX >= l && p.nearZ <= s && p.farZ >= n)) {
    out.addTriangle(
      mat,
      'palette:#ffffff',
      points,
      normal,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
    return;
  }
  const [a, b, c] = points;
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2],
    ex = c[0] - a[0],
    ey = c[1] - a[1],
    ez = c[2] - a[2];
  const area = dx * ez - dz * ex;
  const height = ([x, z]) => {
    const u = x - a[0],
      v = z - a[2];
    return a[1] + (dy * (u * ez - v * ex)) / area + (ey * (dx * v - dz * u)) / area;
  };
  const rings = polygon.difference([[...outline, outline[0]]], corridor);
  const caps = withFootprintCaps({
    addTriangle(slot, ref, points, _normal, uv, tint) {
      out.addTriangle(slot, ref, points, normal, uv, tint);
    },
  });
  for (const [outer, ...holes] of rings)
    caps.addCap(
      mat,
      'palette:#ffffff',
      outer.slice(0, -1),
      holes.map((r) => r.slice(0, -1)),
      height,
      [0, 1, 0],
      (p) => p,
      color,
    );
}

export function trailClearance(x, z) {
  let nearest = 100;
  for (const { ax, az, dx, dz, length2, nearX, farX, nearZ, farZ } of segments) {
    if (x < nearX || x > farX || z < nearZ || z > farZ || length2 === 0) continue;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / length2);
    nearest = Math.min(nearest, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return nearest;
}

// X station, crest Z and crest elevation. The fixed east cliff endpoint and retained hiking pass
// determine the inside faces. The outer stations feather into archived 7 m terrain.
const shoulders = [
  {
    side: 'west',
    crest: [
      [-246, -37, 2854],
      [-203, -28, 2867],
      [-170, -23, 2871],
      [-137, -19, 2875],
      [-105, -14, 2880],
      [-81, -12, 2877],
      [-55, -11, 2876],
      [-35, -8, 2876],
      [-22, -6, 2871],
      [-10, -4, 2869],
      [-5, -3, 2867],
      [-2, -2, 2858],
      [0, -1, 2787],
    ],
  },
  {
    side: 'east',
    crest: [
      [40, 1, 2790],
      [43, 1.4, 2819],
      [46, 1.4, 2847],
      [50, 1.2, 2852],
      [60, -0.8, 2853],
      [79, -3.9, 2854],
      [102, -7.8, 2853],
      [124, -11.3, 2851],
      [150, -9, 2845],
      [184, -7, 2834],
      [215, -5, 2817],
      [234, -3, 2803],
    ],
  },
];
const crossSections = [
  [-49, 0],
  [-34, 0.07],
  [-23, 0.18],
  [-17, 0.36],
  [-14, 0.46],
  [-11, 0.44],
  [-8, 0.7],
  [-6, 0.76],
  [-4, 0.91],
  [-2, 0.99],
  [0, 1],
  [3, 0.955],
  [6, 0.83],
  [9, 0.78],
  [13, 0.57],
  [17, 0.51],
  [20, 0.34],
  [25, 0.17],
  [33, 0.075],
  [40, 0],
];
const xSpacing = [46, 21, 9.5, 4.25];
const zSpacing = [15, 10, 6.5, 3.5];
const stratify = (x, z, y) => y + 0.014 * x - 0.053 * z;
const grooves = (x, z, y) =>
  0.64 * Math.sin(0.263 * x + 0.036 * z + 0.006 * y) +
  0.25 * Math.sin(0.71 * x - 0.16 * z + 0.008 * y) +
  0.11 * Math.sin(1.11 * x + 0.17 * z);
const fissure = (x, z, y) => Math.max(0, grooves(x, z, y) - 0.48) * 1.45;
const hillNoise = (x, z, y) =>
  0.64 * Math.sin(x * 0.12 - z * 0.08 + y * 0.3) + 0.36 * Math.sin(x * 0.19 + z * 0.23 + y * 0.44);

function refined(points, spacing) {
  return points.flatMap((a, i) => {
    if (i === points.length - 1) return [a];
    const b = points[i + 1],
      count = Math.max(1, Math.ceil((b[0] - a[0]) / spacing));
    return Array.from({ length: count }, (_, j) => lerp(a, b, j / count));
  });
}

function columns(stations, lod) {
  const rows =
    lod === 0
      ? crossSections.filter((_, i) => [0, 2, 5, 8, 10, 12, 14, 17, 19].includes(i))
      : refined(crossSections, zSpacing[lod]);
  return refined(stations, xSpacing[lod]).map(([x, center, crest]) =>
    rows.map(([offset, ratio]) => {
      const z = center + offset;
      const stock = terrain([x, z]);
      const climb = Math.max(0, crest - terrain([x, center]));
      // The sill faces need a sharp step at the measured ends. The outer tie alone is feathered.
      const fade =
        stations[0][0] < 0
          ? smooth(stations[0][0], stations[0][0] + 42, x)
          : 1 - smooth(stations.at(-1)[0] - 43, stations.at(-1)[0], x);
      const clear = smooth(4, 10.5, trailClearance(x, z));
      const rock = fade * clear * climb * Math.pow(ratio, 1.1);
      const notch = ratio * clamp(rock / 24) * fissure(x, z, stock + rock);
      const y =
        stock +
        rock -
        notch * 2.55 +
        hillNoise(x, z, stock + rock) * ratio * clamp(rock / 44) -
        0.72;
      // Do not drape any visible new skin where the authored displacement has ended.
      return { point: [x, y - control.heightDatum, z], ratio, rock };
    }),
  );
}

function tone(points, side) {
  const [x, y, z] = points[0].point.map(
    (v, i) => points.reduce((sum, p) => sum + p.point[i], 0) / points.length,
  );
  const height = y + control.heightDatum;
  const displacement = points.reduce((sum, p) => sum + p.rock, 0) / points.length;
  const tilt = stratify(x, z, height);
  const dark = fissure(x, z, height);
  const beds = 0.55 + 0.28 * Math.sin(tilt * 0.4) + 0.17 * Math.sin(tilt * 1.15 + 0.9);
  const strata = lerp(
    side === 'west' ? colors.westRock : colors.eastRock,
    colors.paleBed,
    clamp((beds - 0.32) * 0.64),
  );
  const plate = hillNoise(x, z, height);
  if (displacement < 11.5) {
    const scrub =
      smooth(0.38, 0.9, 0.55 * plate + 0.45 * grooves(x, z, height)) * (z > 6 ? 0.62 : 0.19);
    return ['scree', lerp(colors.dryScree, colors.moss, scrub)];
  }
  if (dark > 0.48)
    return ['fissure', lerp(colors.seam, colors.darkSeam, clamp(dark + 0.2 * plate))];
  return ['strata', lerp(strata, colors.seam, Math.min(0.34, dark * 0.5 + 0.12 * (1 - beds)))];
}

function build(out, lod) {
  for (const { side, crest } of shoulders) {
    const cols = columns(crest, lod);
    for (let i = 0; i < cols.length - 1; i++) {
      for (let j = 0; j < cols[i].length - 1; j++) {
        const a = cols[i][j],
          b = cols[i + 1][j],
          c = cols[i + 1][j + 1],
          d = cols[i][j + 1];
        const [mat, color] = tone([a, b, c, d], side);
        const minus = (p, q) => p.point.map((v, k) => v - q.point[k]);
        const normal = normalize(cross(minus(d, b), minus(c, a)));
        emitFace(out, [a, d, b], mat, color, normal);
        emitFace(out, [d, c, b], mat, color, normal);
      }
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
