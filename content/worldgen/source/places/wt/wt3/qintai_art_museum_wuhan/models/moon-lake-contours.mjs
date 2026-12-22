/** Qintai Art Museum's stepped, publicly walkable landscape roof on Wuhan's Moon Lake. */
import { createRequire } from 'node:module';
import {
  beam,
  cross,
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default;
const polygon = createRequire(
  new URL('../../../../../../../../packages/terrain/package.json', import.meta.url),
)('polygon-clipping');

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.85 },
  gravel: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.91 },
  riser: { graph: 'metal_painted', slot: 'wall', metallic: 0.25, roughness: 0.57 },
  garden: {
    localRef: 'palette:#ffffff',
    name: 'roof sedum',
    slot: 'roof',
    metallic: 0,
    roughness: 0.96,
  },
  walkway: {
    localRef: 'palette:#ffffff',
    name: 'light decking',
    slot: 'trim',
    metallic: 0,
    roughness: 0.82,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'gallery glazing',
    slot: 'window',
    metallic: 0.19,
    roughness: 0.24,
  },
};

// Local metres from the December 8 Protomaps building and customer paths, reconciled with
// the architect's completed photographs and plans. Tiny tree court follows the mapped ring.
const footprint = [
  [-50.92, 82.72],
  [-73.36, 74.66],
  [-69.14, 64.33],
  [-64.44, 49.59],
  [-59.16, 20.12],
  [-54.95, -17.78],
  [-54.61, -71.41],
  [-53.65, -72.5],
  [56.13, -72.5],
  [55.98, 7.4],
  [56.38, 17.43],
  [58.44, 41.0],
  [58.45, 48.99],
  [56.89, 56.56],
  [54.71, 62.64],
  [52.88, 66.11],
  [51.01, 69.06],
  [47.43, 73.42],
  [49.94, 76.35],
  [42.56, 81.73],
  [35.08, 85.57],
  [18.08, 89.53],
  [3.74, 90.98],
  [-3.97, 91.23],
  [-18.98, 90.42],
  [-25.75, 89.31],
  [-35.69, 87.13],
];

const northSkylight = [
  [-22.03, -47.81],
  [-14.22, -51.84],
  [-5.56, -50.65],
  [0.24, -43.11],
  [0.2, -36.08],
  [-4.35, -28.45],
  [-11.87, -27.66],
  [-18.69, -31.61],
  [-22.77, -39.84],
];

const westCourt = [
  [-43.88, 23.11],
  [-38.97, 21.03],
  [-34.38, 25.42],
  [-33.46, 31.81],
  [-36.05, 38.43],
  [-41.99, 40.29],
  [-46.57, 35.9],
  [-47.19, 30.37],
];

const cafeCourt = [
  [6.52, 48.53],
  [9.58, 41.3],
  [10.8, 33.01],
  [15.93, 26.51],
  [21.63, 28.78],
  [26.54, 34.32],
  [29.2, 44.11],
  [27.84, 54.17],
  [24.01, 61.16],
  [16.97, 65.44],
  [10.49, 62.93],
  [5.33, 57.41],
];

const treeCourt = [
  [31.52, -51.04],
  [29.07, -49.07],
  [28.71, -46.73],
  [29.34, -44.97],
  [31.22, -43.8],
  [33.29, -43.68],
  [35.85, -43.85],
  [38.35, -45.04],
  [38.97, -47.4],
  [38.03, -49.92],
  [35.38, -51.03],
];

const northGarden = [
  [-51.54, -70.5],
  [-36.71, -71.47],
  [-23.99, -69.96],
  [-7.6, -70.16],
  [-0.15, -68.3],
  [-3.95, -60.72],
  [-14.49, -55.93],
  [-28.95, -53.22],
  [-42.74, -47.91],
  [-47.57, -56.1],
];

const shoreGarden = [
  [-76.83, 82.45],
  [-70.38, 57.69],
  [-65.04, 42.98],
  [-57.96, 35.47],
  [-48.02, 36.87],
  [-31.48, 58.07],
  [-19.67, 61.1],
  [1.04, 53.59],
  [5.83, 65.0],
  [18.22, 69.17],
  [31.94, 58.88],
  [40.94, 42.17],
  [46.94, 25.94],
  [55.36, 11.9],
  [60.52, 17.43],
  [61.74, 36.11],
  [58.62, 57.72],
  [50.49, 72.32],
  [38.92, 84.52],
  [10.9, 96.03],
  [-18.89, 95.94],
  [-54.05, 95.03],
];

const documentedWalks = [
  {
    name: 'terraceLoop',
    points: [
      [31.96, 26.25],
      [34.05, 15.03],
      [40.5, -0.6],
      [41.24, -5.03],
      [40.9, -10.16],
      [39.01, -15.45],
      [28.2, -30.98],
      [21.45, -43.42],
      [17.52, -48.31],
      [13.69, -51.67],
      [11.01, -53.3],
      [6.0, -55.03],
      [-1.54, -56.08],
      [-7.67, -55.16],
      [-14.26, -53.44],
      [-20.98, -49.91],
      [-28.0, -43.0],
      [-31.0, -37.65],
      [-32.91, -31.34],
      [-36.07, -12.84],
      [-37.82, -8.08],
      [-40.37, -3.79],
      [-49.53, 5.83],
      [-49.76, 10.23],
      [-46.98, 17.26],
      [-46.86, 19.06],
      [-48.18, 22.49],
      [-52.65, 28.97],
      [-52.96, 32.09],
      [-52.04, 34.34],
      [-46.21, 40.66],
      [-40.53, 52.66],
      [-32.55, 60.38],
      [-29.86, 62.01],
      [-25.13, 63.5],
      [-19.19, 63.63],
      [-8.1, 59.81],
      [2.54, 57.05],
      [7.38, 56.21],
      [21.55, 56.05],
    ],
  },

  {
    name: 'northDropoffLink',
    points: [
      [-31.5, -76.53],
      [-22.88, -74.78],
      [-14.6, -74.29],
      [-5.36, -74.9],
      [3.52, -77.03],
    ],
  },

  {
    name: 'westStair',
    points: [
      [-71.56, 78.41],
      [-59.42, 75.03],
      [-57.67, 74.15],
      [-56.49, 72.52],
      [-55.72, 68.61],
      [-60.25, 54.47],
      [-59.6, 52.62],
      [-57.91, 50.97],
      [-56.11, 50.85],
      [-53.72, 51.98],
      [-38.47, 68.25],
      [-36.08, 69.38],
      [-34.06, 68.73],
      [-33.97, 66.14],
      [-40.53, 52.66],
    ],
  },

  {
    name: 'highWalk',
    points: [
      [21.55, 56.05],
      [26.44, 55.99],
      [30.91, 53.38],
      [34.54, 49.79],
      [37.04, 44.73],
      [37.52, 40.31],
      [35.46, 32.46],
      [31.96, 26.25],
      [20.03, 9.51],
      [17.59, 3.74],
      [16.9, -2.92],
      [17.23, -5.77],
      [24.77, -24.31],
      [25.34, -27.44],
      [25.56, -31.83],
      [24.41, -37.69],
    ],
  },

  {
    name: 'shoreStair',
    points: [
      [6.47, 93.38],
      [7.81, 90.2],
      [9.27, 88.82],
      [16.9, 87.28],
      [18.88, 86.12],
      [20.55, 83.95],
      [20.6, 80.86],
      [14.79, 78.66],
      [-12.84, 77.9],
      [-15.22, 77.03],
      [-16.62, 75.31],
      [-15.73, 73.19],
      [-4.35, 69.87],
      [-2.12, 68.43],
      [-0.97, 66.3],
      [-1.64, 64.02],
      [-2.44, 63.56],
      [-14.14, 62.01],
    ],
  },

  {
    name: 'northStair',
    points: [
      [-14.6, -74.29],
      [-15.32, -72.43],
      [-16.14, -70.33],
      [-18.04, -67.88],
      [-23.0, -64.98],
      [-33.36, -61.72],
      [-37.98, -57.55],
      [-38.36, -55.47],
      [-37.74, -53.96],
      [-33.91, -50.6],
      [-28.15, -49.18],
      [-20.98, -49.91],
    ],
  },
];

const lightStone = [0.81, 0.82, 0.82];
const silver = [0.68, 0.73, 0.75];
const fairConcrete = [0.69, 0.69, 0.66];
const darkGlass = [0.19, 0.28, 0.31];
const doorFrames = [0.59, 0.62, 0.62];
const deck = [0.64, 0.65, 0.64];
const lowPlanting = [0.49, 0.53, 0.31];
function roundCourt(ring) {
  return ring.flatMap((point, i) => {
    const prior = ring[(i + ring.length - 1) % ring.length];
    const next = ring[(i + 1) % ring.length];
    const nextFar = ring[(i + 2) % ring.length];
    return [
      point,
      point.map((v, axis) => (-prior[axis] + 9 * v + 9 * next[axis] - nextFar[axis]) / 16),
    ];
  });
}
const holes = [roundCourt(northSkylight), roundCourt(westCourt), roundCourt(cafeCourt), treeCourt];
const gardens = [northGarden, shoreGarden];
const center = [-8.65, -17.3];
const peak = 23.55;
const up = [0, 1, 0];

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const ease = (v) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const as3d = ([x, z], y) => [x, y, z];
const within = ([x, z], ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i];
    const [c, d] = ring[j];
    if (b > z !== d > z && x < a + ((c - a) * (z - b)) / (d - b)) inside = !inside;
  }
  return inside;
};
const asPolygon = (ring) => [[...ring, ring[0]]];
const segments = (ring) => ring.map((point, i) => [point, ring[(i + 1) % ring.length]]);
const det = ([a, b], [c, d]) => a * d - b * c;
const subtract = (a, b) => [a[0] - b[0], a[1] - b[1]];
function crossing(a, b, start, end) {
  const ab = subtract(b, a);
  const se = subtract(end, start);
  const den = det(ab, se);
  if (Math.abs(den) < 1e-10) return undefined;
  const as = subtract(start, a);
  const t = det(as, se) / den;
  const u = det(as, ab) / den;
  return u >= -1e-7 && u <= 1 + 1e-7 ? t : undefined;
}

function triangle(out, role, ps, outward, color) {
  const ab = ps[1].map((v, i) => v - ps[0][i]);
  const ac = ps[2].map((v, i) => v - ps[0][i]);
  const normal = cross(ab, ac);
  if (Math.hypot(...normal) < 0.000015) return;
  if (normal.reduce((d, v, i) => d + v * outward[i], 0) < 0) ps.reverse();
  const vertical = Math.abs(normal[1]) < Math.hypot(...normal) * 0.6;
  const uv = ps.map(([x, y, z]) =>
    vertical
      ? [(Math.abs(normal[0]) >= Math.abs(normal[2]) ? z : x) * 0.24, y * 0.24]
      : [x * 0.18, z * 0.18],
  );
  out.addTriangle(role, 'palette:#ffffff', ps, normalFor(...ps), uv, color);
}
function panel(out, role, a, b, c, d, outward, color) {
  triangle(out, role, [a, b, c], outward, color);
  triangle(out, role, [a, c, d], outward, color);
}

function cap(out, role, polygons, height, color) {
  for (const poly of polygons) {
    const flat = [];
    const offsets = [];
    for (const ring of poly) {
      if (flat.length) offsets.push(flat.length);
      flat.push(...ring.slice(0, -1));
    }
    const indices = earcut(flat.flat(), offsets);
    for (let i = 0; i < indices.length; i += 3) {
      const ps = indices.slice(i, i + 3).map((k) => as3d(flat[k], height(flat[k])));
      triangle(out, role, ps, up, color);
    }
  }
}

function foundation([x, z]) {
  return -0.18 - ease((z - 16) / 78) * (x < -56 ? 1.9 : 2.06);
}

// The near-horizontal north and east rims sit against vertical walls. The western
// gallery eaves alternate between an entrance saddle and the deeper south-facing canopy.
function eave(point) {
  const [x, z] = point;
  const northBand =
    8.2 -
    6.2 * Math.exp(-Math.pow((x + 15) / 19, 2)) -
    1.7 * Math.exp(-Math.pow((x + 15.4) / 4.2, 2));
  const westBand =
    7.75 -
    3.1 * Math.exp(-Math.pow((z + 13) / 15, 2)) +
    1.8 * Math.exp(-Math.pow((z - 14) / 21, 2));
  const eastBand = 8.5 + 1.4 * Math.exp(-Math.pow((z - 2) / 27, 2));
  const shore = foundation(point) + 0.44;
  if (z <= -71.4) return northBand;
  const west = x < 0;
  const tall = lerp(northBand, west ? westBand : eastBand, ease((z + 73) / 11));
  const fall = west ? ease((z - 21) / 53.5) : ease((z - 14) / 60);
  return lerp(tall, shore, fall);
}

function rayFraction(point, ring) {
  const candidates = segments(ring)
    .map(([a, b]) => crossing(center, point, a, b))
    .filter((v) => v !== undefined && v > 0);
  return Math.min(...candidates);
}
function edgePoint(point) {
  if (Math.hypot(...subtract(point, center)) < 1e-9) return footprint[0];
  return mix(center, point, rayFraction(point, footprint));
}
function scaffold(point, f) {
  // Keep north tight around the high skylight and let the terraces turn more
  // gently into the wider cafe bowl and planted lakeside foot.
  const offset = Math.sin(f * Math.PI);
  const [x, z] = subtract(point, center);
  const radius = Math.hypot(x / 64, z / 76);
  const rounded = mix(
    point,
    [center[0] + x / radius, center[1] + z / radius],
    0.79 * ease(f / 0.7),
  );
  return [
    lerp(rounded[0], center[0], f) + 2.3 * offset * Math.cos((point[1] - 15) / 83),
    lerp(rounded[1], center[1], f) + 3.7 * offset * Math.sin((point[0] + 8) / 61),
  ];
}
function broadRoof(edge, f) {
  const [x, z] = scaffold(edge, f);
  const bevel = 3.6 * Math.exp(-Math.pow((x - 28) / 18, 2) - Math.pow((z + 4) / 24, 2));
  const rise = Math.pow(Math.sin((f * Math.PI) / 2), 1.46);
  return Math.min(peak - 0.025, lerp(eave(edge), peak, rise) + bevel * Math.sin(f * Math.PI));
}
function roofCourse(tier) {
  const levels = [3, 9, 24][tier];
  const inset = 0.94;
  const rim = segments(footprint).flatMap(([a, b]) => {
    const count = Math.max(1, Math.ceil(Math.hypot(...subtract(a, b)) / [120, 16, 8.4][tier]));
    return Array.from({ length: count }, (_, i) => mix(a, b, i / count));
  });
  const rings = Array.from({ length: levels + 1 }, (_, i) =>
    rim.map((p) => scaffold(p, (i / levels) * inset)),
  );
  const measured = (point, index, next = false) => {
    const edge = edgePoint(point);
    const f = (index / levels) * inset;
    const old = broadRoof(edge, f);
    if (!next) return old;
    return lerp(old, broadRoof(edge, f + inset / levels), 0.16);
  };
  const roofAt = (point) => {
    if (!within(point, footprint)) return foundation(point);
    const index = rings.findIndex((ring, i) => i > 0 && !within(point, ring));
    if (index < 0) return peak;
    return measured(point, index - 1, true);
  };
  return { rings, levels, measured, roofAt };
}
function roof(out, tier, course) {
  const { rings, levels, measured } = course;
  const open = holes.map(asPolygon);
  const green = gardens.map(asPolygon);
  const trimRing = (ring, lower, upper) => {
    for (const [a, b] of segments(ring)) {
      const splits = [0, 1];
      for (const hole of holes)
        for (const [p, q] of segments(hole)) {
          const t = crossing(a, b, p, q);
          if (t !== undefined && t > 1e-5 && t < 1 - 1e-5) splits.push(t);
        }
      splits.sort((p, q) => p - q);
      for (let i = 1; i < splits.length; i++) {
        const p = mix(a, b, splits[i - 1]);
        const q = mix(a, b, splits[i]);
        const mid = mix(p, q, 0.5);
        if (holes.some((hole) => within(mid, hole))) continue;
        const outward = [mid[0] - center[0], 0, mid[1] - center[1]];
        panel(
          out,
          'riser',
          as3d(p, lower(p)),
          as3d(q, lower(q)),
          as3d(q, upper(q)),
          as3d(p, upper(p)),
          outward,
          silver,
        );
      }
    }
  };
  for (let i = 0; i < levels; i++) {
    const lo = rings[i];
    const hi = rings[i + 1];
    const ring = [asPolygon(lo)[0], asPolygon(hi)[0]];
    const withoutCavities = polygon.difference(ring, ...open);
    const tread = (p) => {
      const f = rayFraction(p, hi);
      const g = rayFraction(p, lo);
      const t = g > f ? clamp((g - 1) / (g - f)) : 0;
      return lerp(measured(p, i), measured(p, i, true), t);
    };
    cap(out, 'gravel', polygon.difference(withoutCavities, ...green), tread, lightStone);
    cap(
      out,
      'garden',
      polygon.intersection(withoutCavities, polygon.union(...green)),
      tread,
      lowPlanting,
    );
    trimRing(
      hi,
      (p) => measured(p, i, true),
      i === levels - 1 ? () => peak : (p) => measured(p, i + 1),
    );
  }
  cap(out, 'gravel', polygon.difference(asPolygon(rings.at(-1)), ...open), () => peak, lightStone);
}

function boundaries(out, tier) {
  const facade = segments(footprint).flatMap(([a, b]) => {
    const count = Math.max(1, Math.ceil(Math.hypot(...subtract(a, b)) / [100, 10, 3.7][tier]));
    return Array.from({ length: count }, (_, i) => [
      mix(a, b, i / count),
      mix(a, b, (i + 1) / count),
    ]);
  });
  const glazingAt = ([x, z]) => {
    const onNorthEave = Math.abs(z + 72.5) < 0.15;
    return (
      (onNorthEave && (x <= -23 || x >= -8) && (x < 15 || x > 28)) ||
      (x < -50 && z < 38 && z > -65) ||
      (x > 54 && z < 54 && z > -63)
    );
  };
  facade.forEach(([p, q], i) => {
    const mid = mix(p, q, 0.5);
    const [x, z] = mid;
    const normal = [q[1] - p[1], 0, p[0] - q[0]];
    const bottom = (pt) => foundation(pt) - 0.17;
    const north = Math.abs(z + 72.5) < 0.15;
    if (!glazingAt(mid)) {
      panel(
        out,
        'concrete',
        as3d(p, bottom(p)),
        as3d(q, bottom(q)),
        as3d(q, eave(q)),
        as3d(p, eave(p)),
        normal,
        fairConcrete,
      );
      return;
    }
    const inner = ([a, b]) =>
      north ? [a, b + 1.9] : [a - Math.sign(a) * (a < 0 ? 1.55 : 0.75), b];
    const a1 = inner(p);
    const b1 = inner(q);
    const head = (pt) => eave(pt) - 0.5;
    panel(
      out,
      'glass',
      as3d(a1, bottom(p) + 0.13),
      as3d(b1, bottom(q) + 0.13),
      as3d(b1, head(q)),
      as3d(a1, head(p)),
      normal,
      darkGlass,
    );
    panel(
      out,
      'concrete',
      as3d(p, head(p)),
      as3d(q, head(q)),
      as3d(q, eave(q)),
      as3d(p, eave(p)),
      normal,
      fairConcrete,
    );
    panel(
      out,
      'concrete',
      as3d(p, head(p)),
      as3d(q, head(q)),
      as3d(b1, head(q)),
      as3d(a1, head(p)),
      [0, -1, 0],
      fairConcrete,
    );
    const prev = facade[(i + facade.length - 1) % facade.length];
    const next = facade[(i + 1) % facade.length];
    for (const [edge, inset, neighbor, sign] of [
      [p, a1, prev, 1],
      [q, b1, next, -1],
    ]) {
      if (glazingAt(mix(...neighbor, 0.5))) continue;
      panel(
        out,
        'concrete',
        as3d(edge, bottom(edge)),
        as3d(inset, bottom(edge)),
        as3d(inset, head(edge)),
        as3d(edge, head(edge)),
        [sign * (q[0] - p[0]), 0, sign * (q[1] - p[1])],
        fairConcrete,
      );
    }
    if (tier > 0) {
      const frame = north ? [a1[0], a1[1] - 0.09] : [a1[0] + Math.sign(x) * 0.09, a1[1]];
      beam(
        out,
        'riser',
        as3d(frame, bottom(p) + 0.15),
        as3d(frame, head(p)),
        0.11,
        0.11,
        doorFrames,
      );
    }
  });
  if (tier === 0) return;
  for (const [x, z] of [
    [-44.5, -71.6],
    [-31.5, -71.6],
    [5, -71.6],
    [43, -71.6],
  ]) {
    const h = eave([x, -72.5]) - 0.4;
    beam(out, 'concrete', [x, 0, z], [x, h, z], 0.49, 0.49, fairConcrete);
  }
  const doors = [
    { x: -53.1, z: -36, width: 6.6, bottom: 0.03 },
    { x: -53.95, z: -16.5, width: 6.5, bottom: 0.03 },
    { x: -58.1, z: 14.25, width: 4.9, bottom: -0.04 },
  ];
  for (const { x, z, width, bottom } of doors) {
    box(
      out,
      'concrete',
      [x - 4.3, bottom - 0.19, z - width / 2 - 0.35],
      [x + 0.2, bottom, z + width / 2 + 0.35],
      fairConcrete,
    );
    const top = bottom + 3.05;
    for (const dz of [-0.5, -0.25, 0, 0.25, 0.5]) {
      beam(
        out,
        'riser',
        [x, bottom, z + width * dz],
        [x, top, z + width * dz],
        0.09,
        0.08,
        doorFrames,
      );
    }
    beam(out, 'riser', [x, top, z - width / 2], [x, top, z + width / 2], 0.09, 0.09, doorFrames);
  }
  for (const [x, z] of [
    [-54.2, -62],
    [-55.8, -50],
    [-56.1, -24],
    [-59, 10],
    [-60.5, 26],
  ]) {
    const h = eave([x, z]) - 0.5;
    if (h > 2) beam(out, 'concrete', [x, 0, z], [x, h, z], 0.42, 0.46, fairConcrete);
  }
}

function courts(out, tier, roofAt) {
  const cutStyle = [
    { floor: 11.1, side: 'glass', color: darkGlass },
    { floor: 5.25, side: 'concrete', color: fairConcrete },
    { floor: 2.3, side: 'glass', color: darkGlass },
    { floor: 1.75, side: 'concrete', color: fairConcrete },
  ];
  holes.forEach((ring, index) => {
    const { floor, side, color } = cutStyle[index];
    const mid = ring.reduce(([x, z], [a, b]) => [x + a / ring.length, z + b / ring.length], [0, 0]);
    const rim = (p) => Math.max(floor + 0.3, roofAt(mix(p, mid, -0.055)));
    cap(
      out,
      index === 3 ? 'garden' : 'concrete',
      [asPolygon(ring)],
      () => floor,
      index === 3 ? lowPlanting : [0.56, 0.56, 0.54],
    );
    for (const [a, b] of segments(ring)) {
      const normal = [mid[0] - (a[0] + b[0]) / 2, 0, mid[1] - (a[1] + b[1]) / 2];
      const topA = rim(a);
      const topB = rim(b);
      panel(
        out,
        side,
        as3d(a, floor),
        as3d(b, floor),
        as3d(b, topB - 0.12),
        as3d(a, topA - 0.12),
        normal,
        color,
      );
      panel(
        out,
        'riser',
        as3d(a, topA - 0.16),
        as3d(b, topB - 0.16),
        as3d(b, topB + 0.035),
        as3d(a, topA + 0.035),
        normal,
        silver,
      );
    }
    if (index === 3 && tier > 0) {
      beam(
        out,
        'concrete',
        as3d(mid, floor),
        as3d(mid, floor + 2.6),
        0.17,
        0.16,
        [0.36, 0.3, 0.23],
      );
      sphere(
        out,
        'garden',
        as3d(mid, floor + 3.4),
        [1.42, 1.49, 1.25],
        [0.34, 0.42, 0.25],
        tier > 1 ? 9 : 6,
        4,
      );
    }
  });
}

function routePoints(points, simplifying) {
  if (!simplifying || points.length < 7) return points;
  return points.filter((_, i) => i % simplifying === 0 || i === points.length - 1);
}
function walks(out, tier, roofAt) {
  documentedWalks.forEach(({ name, points }) => {
    const path = routePoints(points, [4, 2, 1][tier]);
    const width = name === 'terraceLoop' ? 2.43 : 1.77;
    const distance = [0];
    for (let i = 1; i < path.length; i++)
      distance.push(distance[i - 1] + Math.hypot(...subtract(path[i], path[i - 1])));
    const lowEnd = { westStair: -1.39, shoreStair: -2.15, northStair: 0.11 }[name];
    const samples = path.map((p, i) => {
      const prior = path[Math.max(0, i - 1)];
      const next = path[Math.min(path.length - 1, i + 1)];
      const [dx, dz] = subtract(next, prior);
      const scale = width / 2 / Math.hypot(dx, dz);
      const a = [p[0] - dz * scale, p[1] + dx * scale];
      const b = [p[0] + dz * scale, p[1] - dx * scale];
      const actual =
        name === 'northDropoffLink' ? 0.12 : Math.max(roofAt(p), roofAt(a), roofAt(b)) + 0.32;
      const outside =
        lowEnd === undefined ? 1 : ease(distance[i] / (name === 'northStair' ? 3.05 : 12));
      return { a, b, y: Math.min(21.8, lerp(lowEnd ?? actual, actual, outside)) };
    });
    const heights = samples.map(({ y }) => y);
    for (let i = 1; i < samples.length - 1; i++) {
      const smoothed = 0.5 * heights[i] + 0.25 * (heights[i - 1] + heights[i + 1]);
      samples[i].y = Math.max(heights[i] - 0.28, smoothed);
    }
    for (let i = 1; i < samples.length; i++) {
      const { a, b, y } = samples[i - 1];
      const { a: c, b: d, y: z } = samples[i];
      panel(out, 'walkway', as3d(a, y), as3d(b, y), as3d(d, z), as3d(c, z), up, deck);
      if (tier === 0 || name === 'northDropoffLink') continue;
      for (const [p, q] of [
        [a, c],
        [b, d],
      ]) {
        const normal = [q[1] - p[1], 0, p[0] - q[0]];
        panel(
          out,
          'riser',
          as3d(p, y - 0.17),
          as3d(q, z - 0.17),
          as3d(q, z),
          as3d(p, y),
          normal,
          silver,
        );
        if (tier === 1) continue;
        beam(out, 'riser', as3d(p, y + 1.03), as3d(q, z + 1.03), 0.05, 0.055, silver);
        beam(out, 'riser', as3d(p, y - 0.12), as3d(p, y + 1.03), 0.044, 0.044, silver);
        const base = roofAt(p);
        if (y > base + 0.42 && i % 2 === 0) {
          beam(out, 'riser', as3d(p, base - 0.04), as3d(p, y - 0.13), 0.09, 0.09, doorFrames);
        }
      }
    }
  });
}

// Preserve the exact garden footway trace and both links, replacing only the
// map's over-tall default bridge around the on-site shallow planted court.
function gardenFootway(out, tier) {
  const route = [
    [15.02, 101.84, -2.05],
    [11.08, 104.68, -2.09],
    [9.25, 112.01, -2.2],
    [8.08, 113.89, -2.23],
    [6.11, 115.31, -2.26],
    [2.07, 116.61, -2.29],
    [-3.83, 116.99, -2.3],
    [-10.84, 116.17, -2.28],
    [-27.5, 109.79, -2.14],
  ];
  const sides = route.map(([x, z, y], i) => {
    const a = route[Math.max(0, i - 1)];
    const b = route[Math.min(route.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const r = 1.24 / Math.hypot(dx, dz);
    return [
      [x - dz * r, y, z + dx * r],
      [x + dz * r, y, z - dx * r],
    ];
  });
  for (let i = 1; i < sides.length; i++) {
    const [p, q] = sides[i - 1];
    const [a, b] = sides[i];
    panel(out, 'walkway', p, q, b, a, up, [0.71, 0.72, 0.68]);
    if (tier === 0) continue;
    for (const [from, to] of [
      [p, a],
      [q, b],
    ]) {
      const normal = [from[2] - to[2], 0, to[0] - from[0]];
      const base = ([x, y, z]) => [x, y - 0.21, z];
      panel(out, 'concrete', base(from), base(to), to, from, normal, fairConcrete);
    }
  }
}

function build(out, tier) {
  const course = roofCourse(tier);
  roof(out, tier, course);
  boundaries(out, tier);
  courts(out, tier, course.roofAt);
  walks(out, tier, course.roofAt);
  gardenFootway(out, tier);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['garden', 'gravel'], grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['garden', 'gravel'], grade: -3, maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { ground: ['garden', 'gravel'], grade: -3, maxTriangles: 16000 });
