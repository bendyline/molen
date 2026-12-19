import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  terrazzo: { graph: 'concrete_plain', slot: 'trim', roughness: 0.91, metallic: 0 },
  walls: { graph: 'concrete_panel', slot: 'wall', roughness: 0.9, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.9, metallic: 0 },
  wood: { graph: 'wood_plain', slot: 'trim', roughness: 0.82, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.83, metallic: 0.07 },
  glass: {
    localRef: 'palette:#ffffff',
    slot: 'window',
    roughness: 0.49,
    metallic: 0.12,
    name: 'Cedar framed foyer glazing',
  },
};

const cream = [0.87, 0.84, 0.75];
const walls = [0.75, 0.74, 0.67];
const concrete = [0.64, 0.64, 0.59];
const stone = [0.67, 0.64, 0.57];
const shadow = [0.27, 0.36, 0.37];
const cedar = [0.46, 0.36, 0.29];
const dullRoof = [0.6, 0.61, 0.58];
const footprint = [
  [-21.85, 7.17],
  [-22.08, -16.99],
  [5.42, -16.99],
  [5.63, -20.48],
  [16.06, -20.5],
  [15.46, 18.48],
  [6.55, 20.96],
  [2.81, 12.88],
  [-1.25, 9.49],
  [-5.74, 7.52],
];
const auditorium = [
  [-21.76, -16.92],
  [5.6, -16.92],
  [5.74, 9.78],
  [5.3, 17.8],
  [2.71, 12.81],
  [-1.34, 9.37],
  [-5.82, 7.38],
  [-21.78, 7.05],
];
const screenPath = [
  [-21.78, 7.05],
  [-5.82, 7.38],
  [-1.34, 9.37],
  [2.71, 12.81],
  [5.3, 17.8],
];
const left = -1.12;
const right = 1.15;
const lower = 4.48;
const upper = 11.66;
const distances = [0];
for (let i = 1; i < screenPath.length; i++) {
  const [a, b] = screenPath[i - 1];
  const [x, z] = screenPath[i];
  distances.push(distances[i - 1] + Math.hypot(x - a, z - b));
}
const screenLength = distances.at(-1);
const radius = screenLength / (right - left);

function arc(theta, y, offset = 0) {
  const distance = Math.min(screenLength, Math.max(0, (theta - left) * radius));
  const index = distances.findIndex((value, i) => i > 0 && value >= distance);
  const [a, b] = screenPath[index - 1];
  const [x, z] = screenPath[index];
  const length = distances[index] - distances[index - 1];
  const t = (distance - distances[index - 1]) / length;
  return [
    a + (x - a) * t - (offset * (z - b)) / length,
    y,
    b + (z - b) * t + (offset * (x - a)) / length,
  ];
}

function face(out, material, points, tint) {
  quad(out, material, points, normalFor(...points.slice(0, 3)), tint);
}

function screenCell(out, theta, y, halfArc, halfHeight, detail) {
  const segments = detail === 2 ? 12 : 8;
  const holeRadius = Math.min(halfArc * radius, halfHeight) * 0.76;
  function section(index, offset) {
    const angle = Math.PI / 4 + (2 * Math.PI * index) / segments;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const edge = 1 / Math.max(Math.abs(c), Math.abs(s));
    const shell = arc(theta + halfArc * c * edge, y + halfHeight * s * edge, offset);
    const cutout = arc(theta + (holeRadius * c) / radius, y + holeRadius * s, offset);
    return [shell, cutout];
  }
  for (let i = 0; i < segments; i++) {
    const [a, b] = section(i, 0);
    const [c, d] = section(i + 1, 0);
    face(out, 'terrazzo', [a, c, d, b], cream);
    if (detail) {
      const [p, q] = section(i, -0.19);
      const [r, s] = section(i + 1, -0.19);
      face(out, 'terrazzo', [b, d, s, q], walls);
      if (detail === 2) face(out, 'terrazzo', [p, q, s, r], walls);
    }
  }
}

function bowedAuditorium(out, detail) {
  const columns = [9, 16, 30][detail];
  const rows = [3, 4, 6][detail];
  const width = (right - left) / columns;
  const height = (upper - lower) / rows;
  for (let i = 0; i < columns; i++) {
    const a = left + width * i;
    const b = a + width;
    const middle = (a + b) / 2;
    for (let j = 0; j < rows; j++)
      screenCell(out, middle, lower + height * (j + 0.5), width / 2, height / 2, detail);
    face(
      out,
      'glass',
      [arc(a, lower, -0.76), arc(b, lower, -0.76), arc(b, upper, -0.76), arc(a, upper, -0.76)],
      shadow,
    );
    face(
      out,
      'terrazzo',
      [arc(a, 3.77, 0.04), arc(b, 3.77, 0.04), arc(b, lower, 0.04), arc(a, lower, 0.04)],
      cream,
    );
    face(
      out,
      'terrazzo',
      [arc(a, upper, 0.16), arc(b, upper, 0.16), arc(b, 12.39, 0.16), arc(a, 12.39, 0.16)],
      cream,
    );
    if (detail) {
      const l = middle - 0.003;
      const r = middle + 0.003;
      face(
        out,
        'wood',
        [arc(l, lower, -0.67), arc(r, lower, -0.67), arc(r, upper, -0.67), arc(l, upper, -0.67)],
        cedar,
      );
    }
  }
  flat(out, 'roof', auditorium, 12.49, dullRoof);
  for (let i = 0; i < 3; i++) {
    const a = auditorium[i],
      b = auditorium[i + 1];
    wall(out, 'walls', b, a, 4.27, 12.49, walls);
  }
  wall(out, 'walls', auditorium[0], auditorium.at(-1), 4.27, 12.49, walls);
}
function flat(out, slot, ring, y, color, up = true) {
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices.slice(i, i + 3).map((index) => [ring[index][0], y, ring[index][1]]);
    const normal = up ? 1 : -1;
    if (normalFor(...points)[1] * normal < 0) points.reverse();
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      [0, normal, 0],
      points.map(([x, , z]) => [x / 4, z / 4]),
      color,
    );
  }
}
function wall(out, slot, [a, b], [x, z], low, high, color) {
  face(
    out,
    slot,
    [
      [a, low, b],
      [x, low, z],
      [x, high, z],
      [a, high, b],
    ],
    color,
  );
}
function approach(out, detail) {
  flat(out, 'stone', footprint, -2.3, stone, false);
  flat(out, 'terrazzo', footprint, 4.27, cream);
  for (let i = 0; i < footprint.length; i++) {
    const a = footprint[i],
      b = footprint[(i + 1) % footprint.length];
    wall(out, 'stone', b, a, -2.3, 0.27, stone);
    if (i < 6) wall(out, 'walls', b, a, 0.27, 4.27, walls);
  }
  box(out, 'walls', [8.15, 0.23, -3.38], [15.25, 4.26, 16.72], walls);
  box(out, 'terrazzo', [8.02, 0.24, 18.63], [8.55, 4.26, 19.12], cream);
  box(out, 'walls', [6.07, 4.24, -19.98], [15.53, 16.07, -3.35], walls);
  box(out, 'roof', [6.15, 16.05, -19.89], [15.45, 16.39, -3.44], dullRoof);
  box(out, 'walls', [7.1, 16.38, -17.83], [12.82, 17.11, -6.92], walls);
  box(out, 'roof', [7.02, 17.08, -17.88], [12.9, 17.34, -6.87], dullRoof);
  const sections = detail === 2 ? 32 : detail === 1 ? 17 : 9;
  for (let i = 0; i < sections; i++) {
    const a = left + (i * (right - left)) / sections;
    const b = left + ((i + 1) * (right - left)) / sections;
    const p = arc(a, 0, -0.63),
      q = arc(b, 0, -0.63);
    wall(out, 'glass', [p[0], p[2]], [q[0], q[2]], 0.27, 3.86, shadow);
    if (detail) {
      const r = arc(a + 0.005, 0, -0.61);
      wall(out, 'wood', [p[0], p[2]], [r[0], r[2]], 0.27, 3.86, cedar);
    }
  }
  if (detail) {
    const vents = detail === 2 ? 8 : 4;
    for (let i = 0; i < vents; i++) {
      const y = 10.25 + i * 0.38;
      box(out, 'wood', [8.2, y, -3.36], [13.7, y + 0.072, -3.29], cedar);
    }
  }
}

function build(out, detail) {
  approach(out, detail);
  bowedAuditorium(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildMaster = outward((out) => build(out, 2), { grade: -2 });
