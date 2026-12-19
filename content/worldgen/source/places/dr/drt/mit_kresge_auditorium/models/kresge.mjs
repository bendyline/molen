/** Three-point octant shell and glazed entrance of Saarinen's auditorium at MIT. */
import { loft, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  shell: { graph: 'metal_copper', slot: 'roof', roughness: 0.66, metallic: 0.14 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.56, metallic: 0.18 },
  brick: { graph: 'brick', slot: 'wall', roughness: 0.87, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'auditorium curtain wall',
    slot: 'window',
    alphaMode: 'BLEND',
    doubleSided: true,
    baseColorFactor: [0.59, 0.71, 0.71, 0.66],
    roughness: 0.23,
    metallic: 0.04,
  },
};
const green = [0.4, 0.52, 0.49];
const light = [0.63, 0.62, 0.58];
const brick = [0.43, 0.36, 0.3];
const mullion = [0.24, 0.28, 0.28];
const glass = [0.63, 0.73, 0.73];
const foot = 0.45;
const axisRadius = (15.24 - foot) / (1 - 1 / Math.sqrt(3));
const ref = 'palette:#ffffff';

function onShell(a, b, c) {
  const size = axisRadius / Math.hypot(a, b, c);
  return [
    ((a - b) * size) / Math.sqrt(2),
    foot + ((a + b + c) * size - axisRadius) / Math.sqrt(3),
    ((a + b - 2 * c) * size) / Math.sqrt(6),
  ];
}
function triangle(out, slot, points, color, top) {
  const normal = normalFor(...points);
  const p = normal[1] > 0 === top ? points : [points[0], points[2], points[1]];
  out.addTriangle(
    slot,
    ref,
    p,
    normalFor(...p),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    color,
  );
}
function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}
function roof(out, level) {
  const count = level === 'master' ? 42 : level === 'district' ? 24 : 12;
  const point = (i, j) => onShell(i / count, j / count, 1 - (i + j) / count);
  const draw = (source) => {
    triangle(out, 'shell', source, green, true);
    if (level !== 'skyline')
      triangle(
        out,
        'concrete',
        source.map(([x, y, z]) => [x, Math.max(0.43, y - 0.26), z]),
        light,
        false,
      );
  };
  for (let a = 0; a < count; a++)
    for (let b = 0; b < count - a; b++) {
      draw([point(a, b), point(a + 1, b), point(a, b + 1)]);
      if (a + b + 2 <= count) draw([point(a + 1, b), point(a + 1, b + 1), point(a, b + 1)]);
    }
}
function boundary(side, t) {
  if (side === 0) return onShell(t, 1 - t, 0);
  if (side === 1) return onShell(0, t, 1 - t);
  return onShell(1 - t, 0, t);
}
function perimeter(out, level) {
  const count = level === 'master' ? 22 : level === 'district' ? 12 : 7;
  const edge = (value, floor) => [value[0], floor, value[2]];
  for (let side = 0; side < 3; side++) {
    const outline = Array.from({ length: count + 1 }, (_, i) => boundary(side, i / count));
    if (level !== 'skyline') tubePath(out, 'concrete', outline, 0.22, light, 5);
    for (let i = 0; i < count; i++) {
      const start = outline[i],
        end = outline[i + 1];
      const bottomStart = edge(start, 0.28),
        bottomEnd = edge(end, 0.28);
      const topStart = edge(start, start[1] - 0.12),
        topEnd = edge(end, end[1] - 0.12);
      face(out, 'glass', [bottomStart, bottomEnd, topEnd, topStart], glass);
      face(out, 'brick', [edge(end, -0.47), edge(start, -0.47), bottomStart, bottomEnd], brick);
      triangle(out, 'concrete', [[0, 0.285, 0], bottomStart, bottomEnd], light, true);
      if (level !== 'skyline' && i > 0)
        tubePath(out, 'trim', [bottomStart, topStart], 0.058, mullion, 4);
    }
  }
  for (const [x, , z] of [boundary(0, 0), boundary(0, 1), boundary(1, 0)]) {
    box(out, 'concrete', [x - 0.58, -0.47, z - 0.57], [x + 0.58, 0.54, z + 0.57], light);
  }
  eastEntrance(out, level);
}

function eastEntrance(out, level) {
  const front = boundary(0, 0.5)[2];
  const width = 6.65;
  const inside = front - 1.5;
  const outside = front + 1.35;
  const sill = (x) => 0.1 + (0.13 * (x + width)) / (2 * width);
  loft(
    out,
    'concrete',
    [
      [[-width, -0.47, outside], [width, -0.47, outside], [width, -0.47, inside], [-width, -0.47, inside]],
      [[-width, sill(-width), outside], [width, sill(width), outside], [width, sill(width), inside], [-width, sill(-width), inside]],
    ],
    light,
  );
  if (level === 'skyline') return;
  for (const x of [-4.86, -2.43, 0, 2.43, 4.86]) {
    box(out, 'trim', [x - 0.045, sill(x), front + 0.058], [x + 0.045, 2.75, front + 0.18], mullion);
  }
  box(out, 'trim', [-4.905, 2.66, front + 0.058], [4.905, 2.75, front + 0.18], mullion);
  for (const x of [-3.6, -1.2, 1.2, 3.6])
    box(out, 'trim', [x - 0.55, 0.91, front + 0.07], [x + 0.55, 1.03, front + 0.14], mullion);
}

function kresge(out, level) {
  perimeter(out, level);
  roof(out, level);
}
export const buildMaster = outward((out) => kresge(out, 'master'), { open: ['glass'] });
export const buildDistrict = outward((out) => kresge(out, 'district'), { open: ['glass'] });
export const buildSkyline = outward((out) => kresge(out, 'skyline'), { open: ['glass'] });
