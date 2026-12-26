/** Qintai Art Museum: a hill of contour terraces over concrete galleries on Wuhan's Moon Lake. */
import { createRequire } from 'node:module';
import {
  beam,
  cross,
  loft,
  normalFor,
  normalize,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  riser: { graph: 'metal_painted', slot: 'wall', metallic: 0.12, roughness: 0.57 },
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

const stone = [0.7, 0.72, 0.73];
const silver = [0.62, 0.66, 0.69];
const concrete = [0.74, 0.74, 0.72];
const soffitGrey = [0.6, 0.61, 0.62];
const glassDark = [0.12, 0.18, 0.22];
const frame = [0.22, 0.25, 0.28];
const steel = [0.66, 0.68, 0.69];
const deck = [0.6, 0.61, 0.6];
const grass = [0.4, 0.49, 0.22];

/*
 * Plan, meters: x east and z south of the anchor, turned by the placement heading. The roof's
 * outline, the tree court, the planted beds and the walks are OpenStreetMap's (February 2026).
 * Each run lists the roof edge and, under it, the wall set back from it, station by station. The
 * walls and bays of the north front were measured in two photographs fitted to that plan; those of
 * the west side and the arch in the south were read from a third one. The east side is an estimate.
 */
const north = {
  edge: [
    [56, -72.5],
    [-54.3, -72.5],
  ],
  wall: [
    [53.4, -69.2],
    [-50.6, -69.2],
  ],
};
const west = {
  edge: [
    [-54.3, -72.5],
    [-54.8, -17.6],
    [-57.2, 3],
    [-58.7, 14.6],
    [-60.3, 25.5],
    [-62.3, 37],
  ],
  wall: [
    [-50.6, -69.2],
    [-50.7, -17.6],
    [-53.1, 3],
    [-53.4, 14.6],
    [-57.4, 25.5],
    [-62.3, 37],
  ],
};
const southwestCurb = [
  [-62.3, 37],
  [-64.5, 49.4],
  [-66.6, 56.8],
  [-69.2, 64.1],
  [-73.4, 74.3],
  [-62, 78.4],
];
const southArch = {
  edge: [
    [-62, 78.4],
    [-57, 80.25],
    [-51, 82.4],
    [-43.5, 84.5],
    [-35.7, 86.6],
    [-31.5, 87.6],
  ],
  wall: [
    [-62, 78.4],
    [-55.7, 76.6],
    [-49.7, 78.5],
    [-42.5, 80.5],
    [-34.8, 82.7],
    [-31.5, 87.6],
  ],
};
const lakeCurb = [
  [-31.5, 87.6],
  [-25.8, 89],
  [-19, 90.1],
  [-11.6, 90.5],
  [-3.9, 90.7],
  [3.8, 90.5],
  [11.9, 90],
  [18.1, 89.2],
  [25.6, 87.5],
  [34.9, 85.1],
  [42.5, 81.4],
  [50, 76],
  [47.3, 73.1],
  [50.9, 68.7],
  [54.6, 62.3],
  [56.9, 56.3],
  [58.4, 48.7],
  [58.5, 44.9],
  [57.8, 35.1],
  [57.2, 25.3],
];
const east = {
  edge: [
    [57.2, 25.3],
    [56.3, 17.5],
    [56, 7.4],
    [56, -20],
    [56, -72.5],
  ],
  wall: [
    [57.2, 25.3],
    [53.6, 15],
    [53.3, 6],
    [53.3, -20],
    [53.4, -69.2],
  ],
};
/**
 * Open courts. The west one was read from the southwest photograph; the tree court is mapped. The
 * terrace court's south and east rims follow the mapped beds, and the skylight is an estimate.
 */
const courts = [
  {
    name: 'northSkylight',
    floor: 9.6,
    ring: [
      [-22, -47.8],
      [-14.2, -51.8],
      [-5.6, -50.7],
      [0.2, -43.1],
      [0.2, -36.1],
      [-4.4, -28.5],
      [-11.9, -27.7],
      [-18.7, -31.6],
      [-22.8, -39.8],
    ],
  },
  {
    name: 'westCourt',
    floor: 3.4,
    ring: [
      [-43.9, 22.6],
      [-39, 20.6],
      [-34.4, 25],
      [-33.5, 31.8],
      [-36.1, 38.4],
      [-42, 40.3],
      [-46.9, 35.9],
      [-47.8, 29.6],
    ],
  },
  {
    name: 'terraceCourt',
    floor: 6.9,
    ring: [
      [4.2, 58.6],
      [6.2, 63.7],
      [9.5, 65.7],
      [13.5, 66.3],
      [18.7, 65.5],
      [22.1, 63.5],
      [24.7, 60.2],
      [27.5, 53.2],
      [27.9, 49.5],
      [27.2, 43.6],
      [25.2, 36],
      [21.3, 29.8],
      [16, 27],
      [10.8, 30],
      [7, 37],
      [4.6, 46],
      [3.6, 53],
    ],
  },
  {
    name: 'treeCourt',
    floor: 1.75,
    ring: [
      [31.5, -50.7],
      [29.1, -48.8],
      [28.7, -46.5],
      [29.3, -44.7],
      [31.1, -43.7],
      [33.4, -43.4],
      [35.9, -43.6],
      [38.3, -44.8],
      [39, -47.3],
      [38.1, -49.6],
      [35.3, -50.9],
      [33.8, -51],
    ],
  },
];

/** Planted roof, from the mapped flower beds; the lakeside ones are cut by the roof's own edge. */
const beds = [
  [
    [-33.9, -74],
    [-35.7, -68.8],
    [-37.5, -67.5],
    [-44.4, -65.7],
    [-47, -63.9],
    [-47.9, -60.5],
    [-47.4, -53.5],
    [-45.5, -49.4],
    [-43, -48.6],
    [-39.2, -49.2],
    [-32.2, -52.3],
    [-21.8, -55.4],
    [-2.2, -65],
    [0.4, -68],
    [1.7, -74],
  ],
  [
    [-70, 34],
    [-55.3, 34.9],
    [-51.8, 36.3],
    [-48, 39.7],
    [-45.5, 43.5],
    [-42.2, 50.8],
    [-37.8, 56.6],
    [-30.2, 62.5],
    [-23.4, 64.4],
    [-15.4, 63.9],
    [3.2, 59.2],
    [7.7, 64.8],
    [13.5, 66.3],
    [18.7, 65.5],
    [24.7, 60.2],
    [27.9, 49.5],
    [27.2, 43.6],
    [30.7, 38.5],
    [33.6, 31.5],
    [39, 24.7],
    [47.4, 13.4],
    [49.8, 12.2],
    [52.4, 12.7],
    [56.3, 17.5],
    [70, 17.5],
    [70, 100],
    [-85, 100],
    [-85, 60],
  ],
];

const walks = [
  {
    name: 'terraceLoop',
    points: [
      [31.9, 26.1],
      [33.3, 17.5],
      [35.3, 11.2],
      [39.5, 2.4],
      [41.2, -5.1],
      [40.4, -12.1],
      [36.3, -19.9],
      [28.3, -30.9],
      [24.4, -37.4],
      [21.5, -43.2],
      [17.5, -48.2],
      [11.1, -53],
      [3.8, -55.3],
      [-4.8, -55.5],
      [-14.4, -53.2],
      [-21, -49.7],
      [-28, -42.7],
      [-31.8, -34.9],
      [-33.6, -28.3],
      [-36.2, -12.7],
      [-40.4, -3.8],
      [-46.8, 2.6],
      [-49.8, 7],
      [-49.8, 10.3],
      [-46.8, 18.9],
      [-51.8, 27.6],
      [-53.1, 31.1],
      [-50.5, 36],
      [-46.3, 40.4],
      [-40.5, 52.4],
      [-34.5, 58.4],
      [-27.7, 62.6],
      [-19.2, 63.3],
      [-11.5, 60.8],
      [2.4, 56.8],
      [7.4, 56],
      [21.4, 55.9],
    ],
  },
  {
    name: 'southwestStair',
    points: [
      [-62.6, 75.8],
      [-59.5, 74.8],
      [-57.1, 73.1],
      [-56, 71.2],
      [-55.8, 68.2],
      [-57.9, 61.5],
      [-60.1, 54.2],
      [-58.9, 51.4],
      [-56, 50.7],
      [-53.7, 51.8],
      [-46, 60],
      [-38.5, 68],
      [-36.2, 69.1],
      [-33.7, 68.2],
      [-34.2, 65.2],
      [-40.5, 52.4],
    ],
  },
  {
    name: 'highWalk',
    points: [
      [21.4, 55.9],
      [27.7, 55.1],
      [32.6, 51.6],
      [36.2, 46.8],
      [37.6, 42.2],
      [36.5, 34.8],
      [31.9, 26.1],
      [24, 15.3],
      [18.5, 6],
      [16.9, -1.5],
      [17.8, -7],
      [24, -22],
      [25.5, -31.6],
      [24.4, -37.4],
    ],
  },
  {
    name: 'shoreStair',
    points: [
      [6.4, 93],
      [7.7, 89.8],
      [10.2, 88.2],
      [16.9, 86.8],
      [19.8, 84.7],
      [20.8, 81.4],
      [17.7, 78.9],
      [13.4, 78.1],
      [-9.9, 77.8],
      [-15.2, 76.8],
      [-16.6, 74.5],
      [-14, 72],
      [-4.5, 69.5],
      [-1.4, 66.4],
      [-3.4, 62.6],
      [-11.5, 60.8],
    ],
  },
  {
    name: 'northStair',
    points: [
      [-14.6, -73.8],
      [-16.2, -70.1],
      [-19.7, -66.6],
      [-26.1, -63.6],
      [-33.4, -61.3],
      [-37.9, -57.3],
      [-37.7, -53.7],
      [-34, -50.3],
      [-28.3, -48.9],
      [-21, -49.7],
    ],
  },
];

const PEAK = 23.55;
/** A lip stands this far over the hill, level by level; the slab's face is `SLAB` deep. */
const LIP = [0, 0.12, 0.12];
const SLAB = 0.65;
const up = [0, 1, 0];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const ease = (v) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const at = ([x, z], y) => [x, y, z];
const loop = (ring) => ring.map((point, i) => [point, ring[(i + 1) % ring.length]]);
const closed = (ring) => [[...ring, ring[0]]];
/** Clipping needs points that agree exactly, so every polygon goes back on a millimeter grid. */
const snap = (p) => p.map((v) => Math.round(v * 1024) / 1024);
const snapped = (polygons) =>
  polygons.flatMap((poly) => {
    const rings = poly
      .map((ring) =>
        ring.map(snap).filter((p, i, all) => !i || p[0] !== all[i - 1][0] || p[1] !== all[i - 1][1]),
      )
      .filter((ring) => ring.length > 3);
    return rings.length ? [rings] : [];
  });
/** Outward from a line walked with the building on its left: north side west, west side south. */
const outwardOf = (a, b) => {
  const length = span(a, b);
  return [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
};
/** Piecewise curve through [position, value] pairs, without overshoot at the flat stretches. */
function curve(table, v) {
  if (v <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [x1, y1] = table[i];
    if (v > x1) continue;
    const [x0, y0] = table[i - 1];
    const slope = (y1 - y0) / (x1 - x0);
    const near = (other, a, b) => {
      if (!other) return slope;
      const s = (b[1] - a[1]) / (b[0] - a[0]);
      return s * slope <= 0 ? 0 : (2 * s * slope) / (s + slope);
    };
    const m0 = near(table[i - 2], table[i - 2] ?? table[i - 1], table[i - 1]);
    const m1 = near(table[i + 1], table[i], table[i + 1] ?? table[i]);
    const t = (v - x0) / (x1 - x0);
    const h = x1 - x0;
    return (
      y0 * (1 + 2 * t) * (1 - t) * (1 - t) +
      h * m0 * t * (1 - t) * (1 - t) +
      y1 * t * t * (3 - 2 * t) +
      h * m1 * t * t * (t - 1)
    );
  }
  return table.at(-1)[1];
}

/*
 * How high the roof's edge runs over the main floor. North, east half: measured in the photographs;
 * its west half mirrors it about the middle of the mapped bed. West and southwest: measured.
 */
const northEdge = [
  [-54.3, 9.2],
  [-48, 9.4],
  [-42.9, 9],
  [-37, 7.9],
  [-32.7, 6.7],
  [-28.5, 5.4],
  [-24, 4.2],
  [-16.1, 3.1],
  [-8, 4.2],
  [-3.7, 5.4],
  [0.5, 6.7],
  [4.8, 7.9],
  [10.7, 9],
  [16, 9.5],
  [40, 9.5],
  [56, 9.2],
];
const westEdge = [
  [-72.5, 9.2],
  [-52, 9],
  [-35, 8.7],
  [-23, 9.4],
  [-15, 10.6],
  [-5, 12.2],
  [3, 13],
  [7, 12.7],
  [13.5, 11],
  [19, 9.2],
  [26, 7.3],
  [30.5, 6],
  [35, 5],
  [40, 3.9],
  [48.5, 2.2],
  [58.5, 0.6],
  [66, 0],
  [74.3, -0.5],
];
const southEdge = [
  [-73.4, -0.5],
  [-66, -0.5],
  [-62, -0.2],
  [-56.5, 1.7],
  [-51, 2.9],
  [-45, 2.9],
  [-38, 1.4],
  [-31.5, -0.5],
  [-19, -1.2],
  [26, -1.2],
  [50, -1],
];
const eastEdge = [
  [-72.5, 9.2],
  [-20, 9.3],
  [0, 8.6],
  [10, 7.2],
  [17.5, 5.4],
  [27, 3.6],
  [36, 2.1],
  [45, 1],
  [54, 0.2],
  [62, -0.4],
  [76, -1],
];
/** Points of the hill itself: sight lines of the southwest photograph and the published height. */
const hill = [
  [-8.6, -17.3, 24],
  [-24, 4, 22.2],
  [-7, 13, 22.4],
  [2, 26, 21],
  [-40, 20.4, 13.4],
  [-50, 8.4, 13.5],
  [-53, 31, 7.6],
  [-42, 40.6, 6.3],
  [-33.2, 31.5, 11.6],
  [-6, 41, 14],
  [-4, 47, 11.8],
  [3.5, 57, 7.4],
  [16, 66.3, 6.4],
  [28.5, 48, 8.8],
  [-56.5, 72.3, 1.2],
  [-60, 54, 2.5],
  [-20, 78, 2.2],
  [16.9, -1.5, 20.6],
  [-24, -40, 15],
  [33.8, -47, 12.6],
];

function thinPlate(knots) {
  const count = knots.length;
  const size = count + 3;
  const bend = (dx, dz) => {
    const q = dx * dx + dz * dz;
    return q < 1e-12 ? 0 : q * Math.log(q);
  };
  const rows = Array.from({ length: size }, (_, i) =>
    Array.from({ length: size + 1 }, (_, j) => {
      if (i < count && j < count) return bend(knots[i][0] - knots[j][0], knots[i][1] - knots[j][1]);
      if (j === size) return i < count ? knots[i][2] : 0;
      if (i >= count && j >= count) return 0;
      const [knot, k] = i < count ? [knots[i], j - count] : [knots[j], i - count];
      return [1, knot[0], knot[1]][k];
    }),
  );
  for (let i = 0; i < size; i++) {
    let best = i;
    for (let j = i + 1; j < size; j++)
      if (Math.abs(rows[j][i]) > Math.abs(rows[best][i])) best = j;
    [rows[i], rows[best]] = [rows[best], rows[i]];
    for (let j = i + 1; j < size; j++) {
      const k = rows[j][i] / rows[i][i];
      if (k) for (let c = i; c <= size; c++) rows[j][c] -= k * rows[i][c];
    }
  }
  const weights = new Array(size).fill(0);
  for (let i = size - 1; i >= 0; i--) {
    let sum = rows[i][size];
    for (let c = i + 1; c < size; c++) sum -= rows[i][c] * weights[c];
    weights[i] = sum / rows[i][i];
  }
  return (x, z) => {
    let y = weights[count] + weights[count + 1] * x + weights[count + 2] * z;
    for (let i = 0; i < count; i++) y += weights[i] * bend(x - knots[i][0], z - knots[i][1]);
    return y;
  };
}
function sampled(line, step) {
  return line.slice(1).flatMap((b, i) => {
    const count = Math.max(1, Math.round(span(line[i], b) / step));
    return Array.from({ length: count }, (_, k) => mix(line[i], b, k / count));
  });
}
const free = thinPlate([
  ...sampled(north.edge, 4).map(([x, z]) => [x, z, curve(northEdge, x)]),
  ...sampled([...west.edge, ...southwestCurb.slice(1, -1)], 5).map(([x, z]) => [
    x,
    z,
    curve(westEdge, z),
  ]),
  ...sampled([southwestCurb.at(-2), ...southArch.edge, ...lakeCurb.slice(1, 12)], 6).map(
    ([x, z]) => [x, z, curve(southEdge, x)],
  ),
  ...sampled([...lakeCurb.slice(11), ...east.edge.slice(1)], 7).map(([x, z]) => [
    x,
    z,
    curve(eastEdge, z),
  ]),
  ...hill,
]);
const known = new Map();
/** The roof as one smooth hill, meters over the main floor. */
function height([x, z]) {
  const key = `${x},${z}`;
  let y = known.get(key);
  if (y === undefined) {
    y = Math.min(free(x, z), PEAK);
    known.set(key, y);
  }
  return y;
}
/** Ground beside the building: level in the north, falling past the middle to the lake garden. */
const ground = ([, z]) => -0.1 - 0.9 * ease((z + 30) / 50) - 1.1 * ease((z - 20) / 75);

function triangle(out, role, ps, facing, color) {
  const normal = cross(
    ps[1].map((v, i) => v - ps[0][i]),
    ps[2].map((v, i) => v - ps[0][i]),
  );
  if (Math.hypot(...normal) < 2e-4) return;
  if (normal.reduce((sum, v, i) => sum + v * facing[i], 0) < 0) ps.reverse();
  const steep = Math.abs(normal[1]) < Math.hypot(...normal) * 0.6;
  const uv = ps.map(([x, y, z]) =>
    steep
      ? [(Math.abs(normal[0]) >= Math.abs(normal[2]) ? z : x) * 0.24, y * 0.24]
      : [x * 0.18, z * 0.18],
  );
  out.addTriangle(role, 'palette:#ffffff', ps, normalFor(...ps), uv, color);
}
function panel(out, role, a, b, c, d, facing, color) {
  triangle(out, role, [a, b, c], facing, color);
  triangle(out, role, [a, c, d], facing, color);
}
function cap(out, role, polygons, y, color, facing = up) {
  for (const poly of polygons) {
    const flat = [];
    const holes = [];
    for (const ring of poly) {
      if (flat.length) holes.push(flat.length);
      flat.push(...ring.slice(0, -1));
    }
    const indices = earcut(flat.flat(), holes);
    for (let i = 0; i < indices.length; i += 3)
      triangle(
        out,
        role,
        indices.slice(i, i + 3).map((k) => at(flat[k], y(flat[k]))),
        facing,
        color,
      );
  }
}
/** A bar without end faces: square, or three-sided where it is thin. */
function rod(out, a, b, width, color, depth = width) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const across = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? up : [1, 0, 0]));
  const other = cross(axis, across);
  const corners =
    width < 0.07
      ? [
          [-1, -0.8],
          [1, -0.8],
          [0, 1],
        ]
      : [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ];
  const ring = (center) =>
    corners.map(([u, v]) =>
      center.map((n, i) => n + (across[i] * u * width) / 2 + (other[i] * v * depth) / 2),
    );
  loft(out, 'riser', [ring(a), ring(b)], color, { cap: false });
}
/** A closed block over a plan quad a-b-c-d, with its top heights corner by corner. */
function block(out, role, corners, tops, bottom, color) {
  const mid = corners.reduce(([x, z], p) => [x + p[0] / 4, z + p[1] / 4], [0, 0]);
  panel(out, role, ...corners.map((p, i) => at(p, tops[i])), up, color);
  panel(out, role, ...corners.map((p, i) => at(p, bottom[i])), [0, -1, 0], color);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const [p, q] = [corners[i], corners[j]];
    const facing = [(p[0] + q[0]) / 2 - mid[0], 0, (p[1] + q[1]) / 2 - mid[1]];
    panel(out, role, at(p, bottom[i]), at(q, bottom[j]), at(q, tops[j]), at(p, tops[i]), facing, color);
  }
}

/** Contour lines of the hill, as closed rings, on a grid that reaches past the building. */
function contourRegions(levels, step, tolerance) {
  const [x0, z0] = [-84, -84];
  const nx = Math.round(152 / step);
  const nz = Math.round(186 / step);
  const values = Array.from({ length: (nx + 1) * (nz + 1) }, (_, k) => {
    const i = k % (nx + 1);
    const j = Math.floor(k / (nx + 1));
    if (i === 0 || j === 0 || i === nx || j === nz) return -99;
    return free(x0 + i * step, z0 + j * step);
  });
  const value = (i, j) => values[j * (nx + 1) + i];
  return levels.map((level) => {
    const next = new Map();
    const place = new Map();
    const crossing = (i, j, k, l) => {
      const key = i < k || (i === k && j < l) ? `${i},${j},${k},${l}` : `${k},${l},${i},${j}`;
      if (!place.has(key)) {
        const t = clamp((level - value(i, j)) / (value(k, l) - value(i, j)), 0.02, 0.98);
        place.set(key, [x0 + lerp(i, k, t) * step, z0 + lerp(j, l, t) * step]);
      }
      return key;
    };
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const corners = [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1],
        ];
        const inside = corners.map(([a, b]) => value(a, b) >= level);
        const enters = [];
        const leaves = [];
        for (let k = 0; k < 4; k++) {
          const m = (k + 1) % 4;
          if (inside[k] === inside[m]) continue;
          (inside[k] ? leaves : enters).push([k, crossing(...corners[k], ...corners[m])]);
        }
        for (const [k, key] of leaves) {
          const [, to] =
            enters.length === 1 ? enters[0] : enters.find(([m]) => m === (k + 1) % 4) ?? enters[0];
          next.set(key, to);
        }
      }
    const rings = [];
    while (next.size) {
      const [start] = next.keys();
      const ring = [];
      for (let key = start; next.has(key); ) {
        ring.push(place.get(key));
        const following = next.get(key);
        next.delete(key);
        key = following;
      }
      const plain = simplified(ring.map(snap), tolerance);
      if (plain.length > 3) rings.push(closed(plain));
    }
    return rings.length ? polygon.xor(rings[0], ...rings.slice(1)) : [];
  });
}
function simplified(ring, tolerance) {
  const keep = new Set([0, Math.floor(ring.length / 2)]);
  const walk = (from, to) => {
    const a = ring[from];
    const b = ring[to % ring.length];
    const length = span(a, b) || 1e-9;
    let far = 0;
    let pick = -1;
    for (let i = from + 1; i < to; i++) {
      const [x, z] = ring[i];
      const off = Math.abs((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / length;
      if (off > far) [far, pick] = [off, i];
    }
    if (far <= tolerance) return;
    keep.add(pick);
    walk(from, pick);
    walk(pick, to);
  };
  walk(0, Math.floor(ring.length / 2));
  walk(Math.floor(ring.length / 2), ring.length);
  return [...keep].sort((a, b) => a - b).map((i) => ring[i]);
}

/** The hill as a visitor sees it from afar: smooth, on a square net, bare above and planted below. */
function smoothHill(out, tier, domain) {
  const size = [24, 9][tier];
  const planted = beds.map(closed);
  for (const [role, area, color] of [
    ['gravel', snapped(polygon.difference(domain, ...planted)), stone],
    ['garden', snapped(polygon.intersection(domain, polygon.union(...planted))), grass],
  ])
    for (let x = -80; x < 62; x += size)
      for (let z = -80; z < 96; z += size) {
        const cell = [
          [x, z],
          [x + size, z],
          [x + size, z + size],
          [x, z + size],
        ];
        cap(out, role, snapped(polygon.intersection(closed(cell), area)), height, color);
      }
}

/** Level treads and upright risers between contour lines. */
function terraces(out, tier, { inner, rounds }) {
  const domain = snapped(
    polygon.difference(closed(inner), ...rounds.map(({ collar }) => closed(collar))),
  );
  if (tier < 2) {
    smoothHill(out, tier, domain);
    return;
  }
  const count = 24;
  const lowest = -1.6;
  const step = (PEAK - lowest) / count;
  const levels = Array.from({ length: count + 1 }, (_, i) => lerp(lowest, PEAK, i / count));
  // The top terrace is the last hand's breadth of the hill, so that it has an area to stand on.
  const regions = contourRegions(
    levels.map((y, i) => (i === count ? PEAK - 0.12 : y)),
    2,
    0.17,
  );
  const rims = [inner, ...rounds.map(({ collar }) => collar)].flatMap(loop);
  const onRim = ([x, z]) =>
    rims.some(([a, b]) => {
      const length = span(a, b);
      const along = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / length;
      if (along < -0.01 || along > length + 0.01) return false;
      return Math.abs((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / length < 0.004;
    });
  const planted = beds.map(closed);
  const within = regions.map((region, i) =>
    i === 0 ? domain : region.length ? snapped(polygon.intersection(domain, region)) : [],
  );
  // Half a step up from its lower contour, a tread is never lower than the slab under it.
  const treadAt = (i) => (i === count ? PEAK : levels[i] + step / 2);
  within.forEach((region, i) => {
    if (!region.length) return;
    const above = within[i + 1] ?? [];
    const tread = above.length ? snapped(polygon.difference(region, above)) : region;
    const y = treadAt(i);
    cap(out, 'gravel', polygon.difference(tread, ...planted), () => y, stone);
    cap(out, 'garden', polygon.intersection(tread, polygon.union(...planted)), () => y, grass);
    // The end of a tread stands up behind the smooth lip where the edge climbs.
    for (const [ring] of tread)
      for (let k = 1; k < ring.length; k++) {
        const [a, b] = [ring[k - 1], ring[k]];
        if (span(a, b) < 0.01 || !onRim(mix(a, b, 0.5))) continue;
        const [ya, yb] = [height(a), height(b)];
        if (Math.max(y - ya, y - yb) < LIP[tier]) continue;
        const facing = at(outwardOf(a, b), 0).map((v) => -v);
        panel(out, 'riser', at(a, Math.min(y, ya)), at(b, Math.min(y, yb)), at(b, y), at(a, y), facing, silver);
      }
    if (i === 0) return;
    const under = treadAt(i - 1);
    for (const poly of region)
      for (const ring of poly)
        for (let k = 1; k < ring.length; k++) {
          const [a, b] = [ring[k - 1], ring[k]];
          if (span(a, b) < 0.01 || onRim(mix(a, b, 0.5))) continue;
          // Downhill is on the right of a ring walked with the hill on its left.
          const facing = at(outwardOf(a, b), 0).map((v) => -v);
          panel(out, 'riser', at(a, under), at(b, under), at(b, y), at(a, y), facing, silver);
        }
  });
}

/** The smooth concrete band round the roof: its top, and the face toward the terraces. */
function lip(out, line, inner, tier, bottom) {
  const drop = SLAB - 0.005;
  for (let i = 1; i < line.length; i++) {
    const [a, b, c, d] = [line[i - 1], line[i], inner[i], inner[i - 1]];
    const [ya, yb] = [height(a) + LIP[tier], height(b) + LIP[tier]];
    const facing = at(outwardOf(a, b), 0);
    panel(out, 'concrete', at(a, bottom(a, i - 1)), at(b, bottom(b, i)), at(b, yb), at(a, ya), facing, concrete);
    panel(out, 'concrete', at(a, ya), at(b, yb), at(c, yb), at(d, ya), up, concrete);
    if (tier > 0)
      panel(out, 'concrete', at(d, ya - drop), at(c, yb - drop), at(c, yb), at(d, ya), facing.map((v) => -v), concrete);
  }
}
/** A closed outline pushed `by` meters into the plan. */
function pushedIn(ring, by) {
  return ring.map((p, i) => {
    const [m, n] = [
      outwardOf(ring[(i + ring.length - 1) % ring.length], p),
      outwardOf(p, ring[(i + 1) % ring.length]),
    ];
    const k = Math.max(0.4, 1 + m[0] * n[0] + m[1] * n[1]);
    return [p[0] - ((m[0] + n[0]) / k) * by, p[1] - ((m[1] + n[1]) / k) * by];
  });
}

/*
 * Bays, in meters along the wall from the run's start. Bands are [bottom, top, options]; a top of
 * undefined reaches the soffit. North: three glass bays measured in the photographs, then the same
 * bays mirrored about the stairs. West: glass over and under the gallery, then the entrance.
 */
const at53 = (x) => 53.4 - x;
const tall = { recess: 0, pane: 1, bars: [1.85, 5.8] };
const entry = { recess: 1, pane: 1.05, bars: [2.9, 4.4, 7.8] };
const northBays = [
  [0, at53(41.6), [[0.94, undefined, tall]]],
  [at53(28.7), at53(16.2), [[0.02, undefined, entry]]],
  [at53(2.75), at53(-6.6), [[0.02, undefined, { recess: 0.35, pane: 1.04, bars: [2.9] }]]],
  [at53(-25.6), at53(-34.9), [[0.02, undefined, { recess: 0.35, pane: 1.04, bars: [2.9] }]]],
];
const low = { recess: 0.3, pane: 2.6, bars: [] };
const westBays = [
  [9, 40, [
    [0.02, 3, low],
    [3.9, undefined, { recess: 0.3, pane: 1.3, bars: [6] }],
  ]],
  [42.5, 50.5, [[0.02, 3, low]]],
  [54, 70.5, [[0.02, 3, low]]],
  [72.8, 83.6, [[0.02, 3.05, entry]]],
];
const eastBays = [
  [44, 57, [[0.02, undefined, { recess: 0.35, pane: 1.3, bars: [2.9, 5.8] }]]],
  [82, 95.12, [[0.94, undefined, tall]]],
];
const archBays = [[7, 27.4, [[ground([0, 80]), undefined, { recess: 0.3, pane: 1.7, bars: [] }]]]];

function stationsOf({ edge, wall }, bays, tier) {
  const starts = [0];
  for (let i = 1; i < wall.length; i++) starts.push(starts[i - 1] + span(wall[i - 1], wall[i]));
  const end = starts.at(-1);
  const marks = new Set(starts);
  if (tier > 0) for (const [from, to] of bays) marks.add(from).add(to);
  const sorted = [...marks].sort((a, b) => a - b);
  const fine = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] - fine.at(-1) < 0.02) continue;
    const from = fine.at(-1);
    const count = Math.max(1, Math.ceil((sorted[i] - from) / [40, 9, 3.2][tier]));
    for (let k = 1; k <= count; k++) fine.push(lerp(from, sorted[i], k / count));
  }
  return fine.map((t) => {
    let i = 1;
    while (i < starts.length - 1 && t > starts[i] + 1e-6) i++;
    const f = clamp((t - starts[i - 1]) / (starts[i] - starts[i - 1]));
    return { t: Math.min(t, end), edge: mix(edge[i - 1], edge[i], f), wall: mix(wall[i - 1], wall[i], f) };
  });
}
function canopy(out, tier, { stations, bays, line, inner }) {
  const top = (p) => height(p) + LIP[tier] - SLAB;
  lip(out, line, inner, tier, top);
  for (let i = 1; i < stations.length; i++) {
    const [p, q] = [stations[i - 1], stations[i]];
    const [yp, yq] = [top(p.edge), top(q.edge)];
    panel(out, 'concrete', at(p.edge, yp), at(q.edge, yq), at(q.wall, yq), at(p.wall, yp), [0, -1, 0], soffitGrey);
    const n = outwardOf(p.wall, q.wall);
    const facing = at(n, 0);
    const foot = Math.min(ground(p.wall), ground(q.wall)) - 0.7;
    const mid = (p.t + q.t) / 2;
    const bands = tier > 0 ? (bays.find(([from, to]) => mid > from && mid < to)?.[2] ?? []) : [];
    const wall = (y0, y1, z0, z1) => {
      if (y1 - y0 > 0.02 || z1 - z0 > 0.02)
        panel(out, 'concrete', at(p.wall, y0), at(q.wall, z0), at(q.wall, z1), at(p.wall, y1), facing, concrete);
    };
    let [below, belowQ] = [foot, foot];
    for (const [y0, y1, { recess, pane, bars }] of bands) {
      wall(below, y0, belowQ, y0);
      const heads = [y1 ?? yp, y1 ?? yq];
      const back = [p.wall, q.wall].map(([x, z]) => [x - n[0] * recess, z - n[1] * recess]);
      panel(out, 'glass', at(back[0], y0), at(back[1], y0), at(back[1], heads[1]), at(back[0], heads[0]), facing, glassDark);
      if (tier > 1 && recess > 0) {
        panel(out, 'concrete', at(p.wall, y0), at(q.wall, y0), at(back[1], y0), at(back[0], y0), up, concrete);
        panel(out, 'concrete', at(p.wall, heads[0]), at(q.wall, heads[1]), at(back[1], heads[1]), at(back[0], heads[0]), [0, -1, 0], soffitGrey);
      }
      const [from, to] = bays.find(([a, b]) => mid > a && mid < b);
      if (tier > 0 && recess > 0)
        for (const [end, k, sign] of [
          [from, 0, 1],
          [to, 1, -1],
        ]) {
          if (Math.abs([p.t, q.t][k] - end) > 0.01) continue;
          const w = [p.wall, q.wall][k];
          const along = [(q.wall[0] - p.wall[0]) * sign, 0, (q.wall[1] - p.wall[1]) * sign];
          panel(out, 'concrete', at(w, y0), at(back[k], y0), at(back[k], heads[k]), at(w, heads[k]), along, concrete);
        }
      if (tier > 1) {
        const face = (t, y) => {
          const f = (t - p.t) / (q.t - p.t);
          const [x, z] = mix(back[0], back[1], f);
          return [x + n[0] * 0.07, y, z + n[1] * 0.07];
        };
        const panes = Math.round((to - from) / pane);
        for (let k = 0; k <= panes; k++) {
          const t = clamp(lerp(from, to, k / panes), from + 0.05, to - 0.05);
          if (t < p.t - 1e-6 || t >= q.t - 1e-6) continue;
          const f = (t - p.t) / (q.t - p.t);
          rod(out, face(t, y0), face(t, lerp(heads[0], heads[1], f)), 0.08, frame, 0.14);
        }
        for (const y of bars)
          if (y < Math.min(...heads) - 0.3) rod(out, face(p.t, y), face(q.t, y), 0.09, frame);
      }
      [below, belowQ] = heads;
      if (y1 === undefined) [below, belowQ] = [yp, yq];
    }
    wall(below, yp, belowQ, yq);
  }
}
function curb(out, tier, { line, inner }) {
  lip(out, line, inner, tier, (p) => Math.min(height(p), ground(p)) - 0.8);
}
/** The roof's edge as one ring of stations, with the inner line of its lip, and the court rims. */
function outline(tier) {
  const runs = [
    { run: north, bays: northBays },
    { run: west, bays: westBays },
    { line: southwestCurb },
    tier === 0
      ? { line: southArch.edge }
      : { run: southArch, bays: archBays },
    { line: lakeCurb },
    { run: east, bays: eastBays },
  ].map(({ run, bays, line }) => {
    if (!run) {
      const kept = tier ? line : line.filter((_, i) => i % 2 === 0 || i === line.length - 1);
      return { line: [...sampled(kept, [40, 10, 4][tier]), line.at(-1)] };
    }
    const stations = stationsOf(run, bays, tier);
    return { bays, stations, line: stations.map(({ edge }) => edge) };
  });
  const ring = runs.flatMap(({ line }) => line.slice(0, -1));
  const inner = pushedIn(ring, 0.45).map(snap);
  let start = 0;
  for (const run of runs) {
    run.inner = run.line.map((_, i) => inner[(start + i) % ring.length]);
    start += run.line.length - 1;
  }
  // The small tree court is left out where it is only a dot.
  const shown = courts.filter((court) => tier > 0 || court.name !== 'treeCourt');
  const rounds = shown.map((court) => {
    const { name, ring: listed } = court;
    // A curve through the listed corners, so that the rims read as round.
    const round =
      tier === 0
        ? listed.filter((_, i) => listed.length < 10 || i % 2 === 0)
        : tier === 1 || name === 'treeCourt'
          ? listed
          : listed.flatMap((p, i) => {
              const [a, b, c] = [-1, 1, 2].map(
                (k) => listed[(i + k + listed.length) % listed.length],
              );
              return [p, p.map((v, axis) => (-a[axis] + 9 * v + 9 * b[axis] - c[axis]) / 16)];
            });
    const mid = listed.reduce(
      ([x, z], p) => [x + p[0] / listed.length, z + p[1] / listed.length],
      [0, 0],
    );
    const collar = round.map((p) => {
      const length = span(mid, p);
      return snap(tier === 0 ? p : mix(mid, p, (length + 0.5) / length));
    });
    return { ...court, round, mid, collar };
  });
  return { runs, inner, rounds };
}
function envelope(out, tier, { runs }) {
  for (const run of runs) (run.stations ? canopy : curb)(out, tier, run);
}

function openCourts(out, tier, { rounds }) {
  for (const { name, floor, round, mid, collar } of rounds) {
    const tree = name === 'treeCourt';
    cap(out, tree ? 'garden' : 'concrete', [closed(round)], () => floor, tree ? grass : soffitGrey);
    round.forEach((a, i) => {
      const next = (i + 1) % round.length;
      const b = round[next];
      const facing = [mid[0] - (a[0] + b[0]) / 2, 0, mid[1] - (a[1] + b[1]) / 2];
      const rise = tier === 0 ? 0 : 0.5;
      const [ya, yb] = [height(a) + rise, height(b) + rise];
      const [c, d] = [collar[next], collar[i]];
      const band = (y) => Math.max(floor, y - 2.3);
      panel(out, 'concrete', at(a, band(ya)), at(b, band(yb)), at(b, yb), at(a, ya), facing, concrete);
      panel(out, tree ? 'concrete' : 'glass', at(a, floor), at(b, floor), at(b, band(yb)), at(a, band(ya)), facing, tree ? concrete : glassDark);
      if (tier === 0) return;
      panel(out, 'concrete', at(a, ya), at(b, yb), at(c, yb), at(d, ya), up, concrete);
      const drop = 1.4;
      panel(out, 'concrete', at(d, ya - drop), at(c, yb - drop), at(c, yb), at(d, ya), facing.map((v) => -v), concrete);
    });
    if (!tree || tier === 0) continue;
    beam(out, 'concrete', at(mid, floor), at(mid, floor + 7.4), 0.22, 0.2, [0.36, 0.3, 0.23]);
    sphere(out, 'garden', at(mid, floor + 9.6), [2.6, 2.7, 2.4], [0.34, 0.42, 0.25], tier > 1 ? 9 : 6, 4);
  }
}

/** A rail along the side of a deck, with a post at every station. */
function railing(out, points) {
  for (let i = 0; i < points.length; i++) {
    const [x, y, z] = points[i];
    rod(out, [x, y - 0.1, z], [x, y + 1.05, z], 0.06, steel);
    if (i === 0) continue;
    const before = points[i - 1];
    rod(out, [before[0], before[1] + 1.05, before[2]], [x, y + 1.05, z], 0.06, steel);
  }
}
/** Measured heights of the southwest stair, by meters along it: then it follows the roof. */
const southwestRise = [
  [0, 0.7],
  [6, 2.2],
  [9, 2.7],
  [24, 3.1],
  [34, 3.2],
];
function roofWalks(out, tier) {
  for (const { name, points } of walks) {
    const path =
      tier === 2 ? points : points.filter((_, i) => i % [4, 2][tier] === 0 || i === points.length - 1);
    const half = name === 'terraceLoop' ? 1.2 : 0.95;
    let along = 0;
    const stations = path.map((p, i) => {
      if (i) along += span(path[i - 1], p);
      const [a, b] = [path[Math.max(0, i - 1)], path[Math.min(path.length - 1, i + 1)]];
      const n = outwardOf(a, b);
      const sides = [1, -1].map((s) => [p[0] + n[0] * half * s, p[1] + n[1] * half * s]);
      let y = Math.max(...[p, ...sides].map(height)) + 0.34;
      if (name === 'southwestStair') y = Math.max(along < 36 ? curve(southwestRise, along) : 0, y);
      if (name === 'shoreStair' && i === 0) y = -1.9;
      return { p, sides, y: Math.min(y, 21.9) };
    });
    for (let i = 1; i < stations.length; i++) {
      const [s, e] = [stations[i - 1], stations[i]];
      panel(out, 'walkway', at(s.sides[0], s.y), at(e.sides[0], e.y), at(e.sides[1], e.y), at(s.sides[1], s.y), up, deck);
      if (tier === 0) continue;
      for (const k of [0, 1]) {
        const n = outwardOf(s.p, e.p).map((v) => (k ? -v : v));
        panel(out, 'riser', at(s.sides[k], s.y - 0.24), at(e.sides[k], e.y - 0.24), at(e.sides[k], e.y), at(s.sides[k], s.y), at(n, 0), steel);
      }
      if (tier === 2)
        panel(out, 'walkway', at(s.sides[0], s.y - 0.24), at(e.sides[0], e.y - 0.24), at(e.sides[1], e.y - 0.24), at(s.sides[1], s.y - 0.24), [0, -1, 0], deck);
    }
    if (tier < 2) continue;
    for (const k of [0, 1]) railing(out, stations.map(({ sides, y }) => at(sides[k], y)));
    for (const { p, y } of stations)
      if (y - height(p) > 0.9) rod(out, at(p, height(p) - 1), at(p, y - 0.24), 0.14, frame);
  }
}

/** Two flights before the north front rise to the landing where the roof comes down. */
function northFlights(out, tier) {
  const flights = [
    [[4.2, -76.9], [0.9, -75.8], [-3.5, -75], [-8, -74.4], [-12.6, -74.1]],
    [[-32.2, -76.5], [-28.4, -75.4], [-24.2, -74.8], [-20.6, -74.3], [-16.6, -74.1]],
  ];
  const [foot, landing, half] = [-0.05, 2.95, 1.35];
  const sidesAt = (p, a, b) => {
    const n = outwardOf(a, b);
    return [1, -1].map((s) => [p[0] + n[0] * half * s, p[1] + n[1] * half * s]);
  };
  for (const path of flights) {
    const lengths = path.map((_, i) => path.slice(1, i + 1).reduce((sum, p, k) => sum + span(path[k], p), 0));
    const total = lengths.at(-1);
    const where = (s) => {
      let i = 1;
      while (i < path.length - 1 && s > lengths[i]) i++;
      return mix(path[i - 1], path[i], (s - lengths[i - 1]) / (lengths[i] - lengths[i - 1]));
    };
    const count = [1, 5, 16][tier];
    for (let k = 0; k < count; k++) {
      const [s, e] = [where((total * k) / count), where((total * (k + 1)) / count)];
      const [a, b] = sidesAt(s, where(Math.max(0, (total * (k - 0.5)) / count)), where((total * (k + 0.5)) / count));
      const [d, c] = sidesAt(e, where((total * (k + 0.5)) / count), where(Math.min(total, (total * (k + 1.5)) / count)));
      const y = lerp(foot, landing, (k + 1) / count);
      const start = tier === 2 ? y : lerp(foot, landing, k / count);
      const down = y - (landing - foot) / count;
      const forward = [s[0] - e[0], 0, s[1] - e[1]];
      panel(out, 'concrete', at(a, start), at(b, start), at(c, y), at(d, y), up, concrete);
      if (tier === 2) panel(out, 'concrete', at(a, down), at(b, down), at(b, y), at(a, y), forward, concrete);
      for (const [p, q] of [
        [a, d],
        [b, c],
      ]) {
        const facing = [(p[0] + q[0]) / 2 - (s[0] + e[0]) / 2, 0, (p[1] + q[1]) / 2 - (s[1] + e[1]) / 2];
        panel(out, 'concrete', at(p, -0.6), at(q, -0.6), at(q, y), at(p, start), facing, concrete);
      }
    }
    if (tier < 2) continue;
    const rail = Array.from({ length: 6 }, (_, k) => {
      const s = (total * k) / 5;
      const [a, b] = sidesAt(where(s), where(Math.max(0, s - 0.6)), where(Math.min(total, s + 0.6)));
      return at(a[1] < b[1] ? a : b, lerp(foot + 0.15, landing, k / 5));
    });
    railing(out, rail);
  }
  block(out, 'concrete', [[-12.6, -75.45], [-16.6, -75.45], [-16.6, -72.62], [-12.6, -72.62]], [landing, landing, landing, landing], [-0.6, -0.6, -0.6, -0.6], concrete);
}

/** The low terrace before the northeast gallery, and the gallery hung under the west eaves. */
function approaches(out, tier) {
  if (tier === 0) return;
  const flat = (y) => [y, y, y, y];
  block(out, 'concrete', [[32.9, -73.7], [53.2, -73.7], [53.2, -69.1], [32.9, -69.1]], flat(0.9), flat(-0.6), concrete);
  block(out, 'concrete', [[53.2, -73.7], [57.9, -73.7], [57.9, -57], [53.2, -57]], flat(0.9), flat(-0.6), concrete);
  const stops = [
    [-66, 3.45],
    [-40, 3.45],
    [-17.6, 3.45],
    [3, 4.1],
    [14.6, 4.6],
    [25.5, 5],
  ];
  const along = (line, z) => {
    for (let i = 1; i < line.length; i++)
      if (z <= line[i][1] + 1e-6)
        return lerp(line[i - 1][0], line[i][0], (z - line[i - 1][1]) / (line[i][1] - line[i - 1][1]));
    return line.at(-1)[0];
  };
  const sections = stops.map(([z, y]) => ({
    inner: [along(west.wall, z), z],
    outer: [Math.min(along(west.edge, z) + 1.1, along(west.wall, z) - 0.9), z],
    y,
  }));
  for (let i = 1; i < sections.length; i++) {
    const [s, e] = [sections[i - 1], sections[i]];
    const faces = [
      [s.outer, e.outer, e.inner, s.inner, 0, up],
      [s.outer, e.outer, e.inner, s.inner, -0.4, [0, -1, 0]],
    ];
    for (const [a, b, c, d, dy, facing] of faces)
      panel(out, 'concrete', at(a, s.y + dy), at(b, e.y + dy), at(c, e.y + dy), at(d, s.y + dy), facing, concrete);
    panel(out, 'concrete', at(s.outer, s.y - 0.4), at(e.outer, e.y - 0.4), at(e.outer, e.y), at(s.outer, s.y), [-1, 0, 0], concrete);
  }
  for (const [s, sign] of [
    [sections[0], -1],
    [sections.at(-1), 1],
  ])
    panel(out, 'concrete', at(s.outer, s.y - 0.4), at(s.inner, s.y - 0.4), at(s.inner, s.y), at(s.outer, s.y), [0, 0, sign], concrete);
  if (tier < 2) return;
  const rail = sections.slice(1).flatMap((e, i) => {
    const s = sections[i];
    const count = Math.ceil(span(s.outer, e.outer) / 3);
    return Array.from({ length: count }, (_, k) => {
      const [x, z] = mix(s.outer, e.outer, k / count);
      return [x + 0.12, lerp(s.y, e.y, k / count), z];
    });
  });
  railing(out, rail);
  // Wide slabs climb from the lakeside corner to the southwest stair.
  const [from, to] = [
    [-72.3, 78.2],
    [-62.4, 75.8],
  ];
  const n = outwardOf(from, to);
  const count = 8;
  for (let k = 0; k < count; k++) {
    const y = lerp(-1.25, 0.62, k / (count - 1));
    const [a, b] = [mix(from, to, k / count), mix(from, to, (k + 0.92) / count)];
    const side = (p, s) => [p[0] + n[0] * 1.35 * s, p[1] + n[1] * 1.35 * s];
    block(out, 'concrete', [side(a, 1), side(b, 1), side(b, -1), side(a, -1)], flat(y), flat(k < 3 ? -2.4 : y - 0.9), stone);
  }
}

/** The garden footway by the lake, on its mapped line. */
function gardenFootway(out, tier) {
  const route = [
    [14.9, 101.3, -2.05],
    [11, 104.2, -2.09],
    [9.7, 110.3, -2.18],
    [8.2, 113.4, -2.23],
    [6, 114.8, -2.26],
    [1.9, 116, -2.29],
    [-3.8, 116.6, -2.3],
    [-10.8, 115.7, -2.28],
    [-27.6, 109.4, -2.14],
  ];
  const sides = route.map(([x, z, y], i) => {
    const n = outwardOf(route[Math.max(0, i - 1)], route[Math.min(route.length - 1, i + 1)]);
    return [1, -1].map((s) => [x + n[0] * 1.24 * s, y, z + n[1] * 1.24 * s]);
  });
  const skirt = ([x, y, z]) => [x, y - 0.7, z];
  for (let i = 1; i < sides.length; i++) {
    const [p, q] = sides[i - 1];
    const [a, b] = sides[i];
    panel(out, 'walkway', p, q, b, a, up, [0.71, 0.72, 0.68]);
    if (tier === 0) continue;
    const n = outwardOf([route[i - 1][0], route[i - 1][1]], [route[i][0], route[i][1]]);
    panel(out, 'concrete', skirt(p), skirt(a), a, p, at(n, 0), concrete);
    panel(out, 'concrete', skirt(q), skirt(b), b, q, at(n.map((v) => -v), 0), concrete);
  }
}

function build(out, tier) {
  const plan = outline(tier);
  terraces(out, tier, plan);
  envelope(out, tier, plan);
  openCourts(out, tier, plan);
  if (tier > 0) roofWalks(out, tier);
  northFlights(out, tier);
  approaches(out, tier);
  if (tier > 0) gardenFootway(out, tier);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 });
