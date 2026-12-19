import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  piles: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.98, metallic: 0 },
  paving: { slot: 'trim', graph: 'concrete_panel', roughness: 0.96, metallic: 0 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.96, metallic: 0 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.78, metallic: 0.13 },
  lawn: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 1, metallic: 0 },
};
const ref = 'palette:#ffffff';
const tones = {
  pearl: rgb('e3e0d7'),
  stone: rgb('a6a69c'),
  paving: rgb('b5b0a3'),
  reeds: rgb('758353'),
  lawn: rgb('698649'),
  grass: rgb('7e9252'),
  wood: rgb('9c7855'),
  brown: rgb('5a5842'),
  brightLeaves: rgb('829453'),
  darkLeaves: rgb('577345'),
  rail: rgb('777f7d'),
};
function face(out, surface, points, color) {
  const normal = normalFor(...points);
  const uv = points.map(([x, y, z]) => [x + z, y]);
  if (points.length === 3) out.addTriangle(surface, ref, points, normal, uv, color);
  else out.addQuad(surface, ref, points, normal, uv, color);
}
function ring(cx, cy, cz, radius, n, angle = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = angle + (2 * Math.PI * i) / n;
    return [cx + radius * Math.cos(a), cy, cz + radius * Math.sin(a)];
  });
}
function profile(out, surface, rings, color, cap = true) {
  const n = rings[0].length;
  for (let k = 1; k < rings.length; k++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      face(out, surface, [rings[k - 1][i], rings[k][i], rings[k][j], rings[k - 1][j]], color);
    }
  if (!cap) return;
  const top = rings.at(-1);
  const center = top.reduce((a, p) => a.map((v, i) => v + p[i] / n), [0, 0, 0]);
  for (let i = 0; i < n; i++) face(out, surface, [center, top[(i + 1) % n], top[i]], color);
}
const bump = (x, z, cx, cz, size) =>
  Math.exp(-((x - cx) * (x - cx) + (z - cz) * (z - cz)) / (size * size));
function height(x, z) {
  const terrain =
    5.7 +
    10.5 * bump(x, z, 43, -42, 14) +
    12.3 * bump(x, z, -38, -36, 19) +
    5.4 * bump(x, z, 37, 23, 21) +
    3.2 * bump(x, z, -17, -11, 28);
  const northGate = bump(x, z, 47.5, 8.35, 10);
  const southGate = bump(x, z, -17.3, 48.4, 11);
  return terrain + northGate * (4.98 - terrain) + southGate * (4.42 - terrain);
}

// Registered path centerlines and 2022 NYC photogrammetric bridge deck points.
export const northAccess = [
  [43.7, height(43.7, 8.35) + 0.08, 8.35],
  [47.472, 4.983, 8.35],
  [73.091, 4.48, 8.459],
  [73.236, 3.237, 48.146],
  [72.626, 2.508, 81.778],
];
export const southAccess = [
  [-17.3, height(-17.3, 46.8) + 0.08, 46.8],
  [-17.284, 4.37, 50.678],
  [-16.96, 3.309, 76.857],
  [-17.591, 2.47, 107.387],
];
export const accessWidth = { north: 7.468, south: 8.433 };

function sideOffsets(points, width) {
  const sides = points.slice(1).map((p, i) => {
    const [x, , z] = points[i];
    const [dx, dz] = [p[0] - x, p[2] - z];
    const length = Math.hypot(dx, dz);
    return [dz / length, -dx / length];
  });
  return points.map((p, i) => {
    const a = sides[Math.max(0, i - 1)];
    const b = sides[Math.min(i, sides.length - 1)];
    const scale = width / (2 * (1 + a[0] * b[0] + a[1] * b[1]));
    return [(a[0] + b[0]) * scale, (a[1] + b[1]) * scale];
  });
}

function walk(out, points, width, detail) {
  const offsets = sideOffsets(points, width);
  const edge = (i, s, lift = 0) => [points[i][0] + s * offsets[i][0], points[i][1] + lift, points[i][2] + s * offsets[i][1]];
  for (let i = 1; i < points.length; i++) {
    face(out, 'paving', [edge(i - 1, -1), edge(i, -1), edge(i, 1), edge(i - 1, 1)], tones.paving);
    if (!detail) continue;
    for (const side of [-1, 1]) {
      face(
        out,
        'concrete',
        [edge(i - 1, side, -0.35), edge(i, side, -0.35), edge(i, side), edge(i - 1, side)],
        tones.stone,
      );
      beam(out, 'rail', edge(i - 1, side, 0.93), edge(i, side, 0.93), 0.1, 0.1, tones.rail);
    }
  }
}

function bridge(out, points, width, pilePairs, detail) {
  walk(out, points, width, detail);
  if (!detail) return;
  if (detail === 2) {
    const offsets = sideOffsets(points, width);
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      const posts = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 3.1);
      for (let j = 0; j < posts; j++) {
        const t = j / posts;
        const [x, y, z] = a.map((p, axis) => p + t * (b[axis] - p));
        const [dx, dz] = offsets[i - 1].map((p, axis) => p + t * (offsets[i][axis] - p));
        for (const side of [-1, 1])
          B(out, 'rail', x + side * dx, y - 0.03, z + side * dz, 0.07, 0.99, 0.07, tones.rail);
      }
    }
  }
  const segmentLengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[2] - points[i][2]));
  const length = segmentLengths.reduce((sum, run) => sum + run, 0);
  for (let index = 0; index < pilePairs; index++) {
    let d = (length * (index + 0.56)) / (pilePairs + 0.2);
    let i = 0;
    while (d > segmentLengths[i] && i < segmentLengths.length - 1) d -= segmentLengths[i++];
    const [a, b] = [points[i], points[i + 1]];
    const t = d / segmentLengths[i];
    const [x, y, z] = a.map((v, axis) => v + (b[axis] - v) * t);
    const across = (width * 0.28) / segmentLengths[i];
    const [dx, dz] = [(b[2] - a[2]) * across, (a[0] - b[0]) * across];
    for (const side of [-1, 1])
      B(out, 'piles', x + dx * side, -0.7, z + dz * side, 0.61, y + 0.7, 0.61, tones.pearl);
  }
}
function amphitheater(out, detail) {
  const rows = detail === 2 ? 8 : detail === 1 ? 5 : 3;
  const parts = detail === 2 ? 14 : detail === 1 ? 8 : 6;
  const point = (r, a, y) => [21.2 + Math.cos(a) * r, y, -38.2 + Math.sin(a) * r * 0.83];
  const floor = 6.27;
  B(out, 'wood', 21.2, floor, -39.1, 15, 0.45, 7.5, tones.wood);
  for (let row = 0; row < rows; row++) {
    const radius = 7 + (row * 12) / rows;
    const next = radius + 12 / rows;
    const y = floor + 0.8 + (row * 4.8) / rows;
    for (let i = 0; i < parts; i++) {
      const a = 0.16 + (i * (Math.PI - 0.32)) / parts;
      const b = 0.16 + ((i + 1) * (Math.PI - 0.32)) / parts;
      face(
        out,
        'wood',
        [point(radius, a, y), point(radius, b, y), point(next, b, y), point(next, a, y)],
        tones.wood,
      );
      face(
        out,
        'wood',
        [
          point(radius, b, y - 0.6),
          point(radius, a, y - 0.6),
          point(radius, a, y),
          point(radius, b, y),
        ],
        tones.wood,
      );
    }
  }
}
function tree(out, x, z, tall) {
  const y = height(x, z);
  beam(out, 'wood', [x, y, z], [x, y + tall * 0.73, z], 0.23, 0.23, tones.brown);
  profile(
    out,
    'lawn',
    [
      ring(x, y + tall * 0.39, z, tall * 0.22, 5),
      ring(x + 0.28, y + tall * 0.83, z, tall * 0.38, 5),
      ring(x, y + tall, z, tall * 0.075, 5),
    ],
    tall > 5 ? tones.darkLeaves : tones.brightLeaves,
  );
}

function parkSurface(out, detail) {
  const columns = detail ? 12 : 5;
  const rows = detail ? 11 : 5;
  const point = (col, row) => {
    const x = -47.5 + (95 * col) / columns;
    const z = -46.5 + (93 * row) / rows;
    return [x, height(x, z) + 0.08, z];
  };
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const points = [
        point(col, row),
        point(col, row + 1),
        point(col + 1, row + 1),
        point(col + 1, row),
      ];
      const x = (points[0][0] + points[2][0]) / 2;
      const z = (points[0][2] + points[2][2]) / 2;
      if (Math.abs(x - 21.2) < 18 && z < -22 && z > -43) continue;
      const paved = z > 25 || (x < -33 && z > 6);
      const color = paved ? tones.paving : (row + col) % 3 === 0 ? tones.grass : tones.lawn;
      const surface = paved ? 'paving' : 'lawn';
      face(out, surface, points.slice(0, 3), color);
      face(out, surface, [points[0], points[2], points[3]], color);
    }
  }
}
function build(out, detail) {
  for (let row = 0; row < 11; row++)
    for (let col = 0; col < 12; col++) {
      const edge = row === 0 || row === 10 || col === 0 || col === 11;
      if (!detail && !(edge || (row % 3 === 0 && col % 4 === 0))) continue;
      const x = (col - 5.5) * 8.27 + (row % 2 ? 0.55 : -0.55);
      const z = (row - 5) * 8.85;
      const amph = Math.abs(x - 21.2) < 18 && z < -22 && z > -43;
      const y = amph ? Math.min(height(x, z), 5.96 + (z + 43) * 0.16) : height(x, z);
      const sides = detail === 2 ? 8 : detail === 1 ? 5 : 5;
      const angle = ((col % 2) + (row % 3)) * 0.17;
      const mouth = detail === 2 ? 5.36 : 5.29;
      const stemTop = Math.max(0.4, y - 4.55);
      const rings = [ring(x, -5.8, z, 0.46, sides, angle)];
      if (detail === 2) rings.push(ring(x, stemTop, z, 0.46, sides, angle));
      if (detail === 2 || (detail === 1 && edge))
        rings.push(ring(x, stemTop + (y - stemTop) * 0.58, z, 2.7, sides, angle));
      rings.push(ring(x, y - 0.26, z, mouth, sides, angle));
      profile(out, 'concrete', rings, tones.pearl, false);
      const ground = ring(x, y, z, mouth, sides, angle);
      const top = [x, y + 0.03, z];
      const paved = z > 28 || amph;
      for (let i = 0; i < sides; i++) {
        if (detail === 1 || detail === 2 || edge) {
          face(
            out,
            paved ? 'paving' : 'lawn',
            [top, ground[(i + 1) % sides], ground[i]],
            paved ? tones.paving : (row + col) % 3 === 0 ? tones.grass : tones.lawn,
          );
        }
      }
    }
  parkSurface(out, detail);
  bridge(out, southAccess, accessWidth.south, 10, detail);
  bridge(out, northAccess, accessWidth.north, 13, detail);
  if (detail)
    walk(
      out,
      [
        [-31, 6.4, 42],
        [-17, 6.18, 32],
        [10, 6.85, 27],
        [31, 7.3, 43],
      ],
      5.2,
      detail,
    );
  amphitheater(out, detail);
  if (detail === 2) {
    for (const [x, z, h] of [
      [-38, -37, 6], [-28, -45, 5], [-42, -22, 4.8], [-14, -43, 5.8],
      [-30, -22, 5.4], [-11, -32, 4.9], [-45, -9, 6.2], [-35, -6, 4.8],
      [43, -43, 6.4], [45, -26, 4.8], [43, -15, 5.9], [45, -4, 4.5],
      [45, 15, 5.8], [42, 27, 4.8], [45, 44, 4.1], [34, 42, 4.1],
      [18, 45, 4.6], [6, 39, 4.85], [-4, 41, 5.3], [-15, 37, 4.4],
      [-28, 43, 5.8], [-39, 41, 4.75], [-35, 29, 4.55], [-45, 28, 4.55],
      [-23, 18, 4.3], [-31, 11, 5.4], [-43, 9, 4.8], [-9, 24, 5.2],
      [11, -14, 4.4], [25, -13, 4.7], [36, -16, 5.6], [12, 36, 4.5],
    ])
      tree(out, x, z, h);
  }
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2));
