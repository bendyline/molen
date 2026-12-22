/** Boston City Hall's stepped brick plinth, external hoods and exposed concrete frames. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'foundation', roughness: 0.87, metallic: 0 },
  concrete: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.84, metallic: 0 },
  trim: { graph: 'concrete_plain', slot: 'trim', roughness: 0.85, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'bronze-framed civic glazing',
    slot: 'window',
    doubleSided: true,
    roughness: 0.28,
    metallic: 0.08,
  },
};
const brick = [0.49, 0.355, 0.3];
const red = [0.47, 0.34, 0.28];
const concrete = [0.68, 0.65, 0.6];
const light = [0.74, 0.715, 0.676];
const shadow = [0.53, 0.515, 0.488];
const dark = [0.24, 0.28, 0.28];
const ref = 'palette:#ffffff';

function slab(out, s, x0, z0, x1, z1, y0, y1, tint) {
  box(out, s, [x0, y0, z0], [x1, y1, z1], tint);
}
function face(out, slot, p, c) {
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), c);
}
function triangle(out, slot, p, c) {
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
    c,
  );
}
function envelope(points) {
  return [
    Math.min(...points.map((x) => x[0])),
    Math.min(...points.map((x) => x[1])),
    Math.max(...points.map((x) => x[0])),
    Math.max(...points.map((x) => x[1])),
  ];
}
function partBox(out, id, slot, y0, y1, tint) {
  const shape = site.parts.find((p) => p.id === id);
  slab(out, slot, ...envelope(shape.outline), y0, y1, tint);
}
function base(out, level) {
  const wallTop = ([x, z]) => [x, 3.6 + Math.min(1.5, (z + 39) * 0.018), z];
  for (let index = 0; index < site.plinthOutline.length; index++) {
    const a = site.plinthOutline[index];
    const b = site.plinthOutline[(index + 1) % site.plinthOutline.length];
    const bottom = ([x, z]) => [x, -0.6, z];
    const rim = [wallTop(a), wallTop(b)];
    face(out, 'brick', [bottom(a), bottom(b), rim[1], rim[0]], index % 3 === 0 ? red : brick);
    face(
      out,
      'brick',
      [
        rim[0],
        rim[1],
        [rim[1][0] * 0.992, rim[1][1], rim[1][2] * 0.992],
        [rim[0][0] * 0.992, rim[0][1], rim[0][2] * 0.992],
      ],
      red,
    );
  }
  partBox(out, 35185792381987, 'brick', 1.5, 5.2, red);
  partBox(out, 35185792381988, 'brick', 4.7, 8.05, brick);
  partBox(out, 35185792381989, 'concrete', 7.15, 10.6, concrete);
  partBox(out, 35185792381986, 'brick', 3.9, 8.65, red);
  slab(out, 'brick', -38.2, -31.1, 58.9, 37.3, 3.25, 7.08, brick);
  slab(out, 'trim', -36.8, -35.12, 58.6, 41.5, 7.08, 7.58, shadow);
  plazaEntrance(out, level);
}

function plazaEntrance(out, level) {
  const left = 2.7;
  const right = 11.1;
  const plaza = 53.5;
  const landing = 38.25;
  const entrance = 37.4;
  loft(
    out,
    'brick',
    [
      [
        [left, 1.2, plaza],
        [right, 1.2, plaza],
        [right, 1.2, landing],
        [left, 1.2, landing],
      ],
      [
        [left, 2.42, plaza],
        [right, 2.42, plaza],
        [right, 3.38, landing],
        [left, 3.38, landing],
      ],
    ],
    red,
  );
  slab(out, 'brick', left, entrance, right, landing, 1.2, 3.38, red);
  if (level === 'skyline') return;

  slab(out, 'trim', left - 0.18, 37.22, right + 0.18, 37.58, 3.38, 6.84, shadow);
  const bay = (right - left - 0.3) / 5;
  for (let index = 0; index < 5; index++) {
    const x = left + 0.15 + index * bay;
    slab(out, 'glass', x, 37.58, x + bay - 0.07, 37.6, 3.42, 6.68, dark);
  }
  slab(out, 'trim', left - 0.25, 37.24, right + 0.25, 37.89, 6.69, 6.94, shadow);
}

function lobby(out, level) {
  slab(out, 'glass', -30.1, -27.2, 50.6, 30.5, 7.56, 13.88, dark);
  const count = level === 'master' ? 20 : level === 'district' ? 11 : 3;
  for (let i = 0; i < count; i++) {
    const x = -32.18 + (85.6 * i) / (count - 1);
    const w = level === 'skyline' ? 0.45 : 0.3;
    for (const z of [-28.15, 31.1])
      slab(out, 'concrete', x - w, z - 0.42, x + w, z + 0.42, 7.55, 14.25, concrete);
  }
  for (const x of [-28.8, -8.7, 15.5, 39.5, 53.1]) {
    slab(out, 'concrete', x - 0.72, -31.5, x + 0.72, -26.7, 7.38, 17.6, concrete);
    slab(out, 'concrete', x - 0.8, 29.9, x + 0.8, 35.2, 7.38, 19.6, concrete);
  }
  const hoods = [
    [-31, -13.4, 38.9, 12.68, 17.75],
    [-7.65, 12.9, 41.15, 13.62, 20.95],
    [17.9, 36.85, 41.55, 14.46, 19.13],
    [40.5, 55.5, 40.05, 13.42, 19.32],
  ];
  for (const [x0, x1, z, y0, y1] of hoods) {
    slab(out, 'concrete', x0, 28.75, x1, z, y0, y1, concrete);
    face(
      out,
      'concrete',
      [
        [x0, 11.1, 30.4],
        [x1, 11.1, 30.4],
        [x1, y0, z],
        [x0, y0, z],
      ],
      shadow,
    );
    slab(out, 'glass', x0 + 1.13, z + 0.015, x1 - 1.14, z + 0.035, y0 + 1, y1 - 1.03, dark);
    slab(out, 'trim', x0 - 0.23, z - 0.19, x1 + 0.23, z + 0.65, y1 - 0.85, y1, light);
    if (level !== 'skyline') {
      const count = level === 'master' ? 5 : 3;
      const step = (x1 - x0 - 2.25) / count;
      for (let i = 1; i < count; i++) {
        const x = x0 + 1.13 + i * step;
        slab(out, 'trim', x - 0.065, z + 0.015, x + 0.065, z + 0.13, y0 + 1, y1 - 1.03, shadow);
      }
    }
  }
  slab(out, 'concrete', -31.1, -31.9, 58.21, -25.15, 12.9, 20.08, concrete);
  if (level !== 'skyline')
    for (let i = 0; i < 10; i++) {
      const x = -29.3 + i * 8.8;
      slab(out, 'glass', x, -31.955, x + 6.3, -31.89, 14.07, 17.68, dark);
    }
}
const courtyard = [-12.2, -11, 21.0, 14.6];
function ringSlab(out, slot, x0, z0, x1, z1, y0, y1, tint) {
  const [a, b, c, d] = courtyard;
  slab(out, slot, x0, z0, a, z1, y0, y1, tint);
  slab(out, slot, c, z0, x1, z1, y0, y1, tint);
  slab(out, slot, a, z0, c, b, y0, y1, tint);
  slab(out, slot, a, d, c, z1, y0, y1, tint);
}
function bands(out, level) {
  const bounds = [
    [-35.7, -33.5, 56.35, 38.12, 19.4, 22.5],
    [-36.85, -34.7, 57.55, 39.3, 22.5, 25.5],
    [-38.1, -36.05, 58.78, 40.5, 25.5, 28.7],
    [-39.4, -36.85, 60.2, 41.7, 28.7, 29.9],
  ];
  for (const [x0, z0, x1, z1, y0, y1] of bounds) {
    ringSlab(out, 'concrete', x0 + 0.84, z0 + 0.81, x1 - 0.85, z1 - 0.78, y0, y1, concrete);
    if (level !== 'skyline' || y1 === 29.9)
      ringSlab(out, 'trim', x0, z0, x1, z1, y1 - 0.71, y1, light);
    if (y1 === 29.9 || level === 'skyline') continue;
    const n = level === 'master' ? 24 : 8;
    for (let index = 0; index < n; index++) {
      const w = (x1 - x0 - 1.6) / n;
      const sx = x0 + 0.9 + index * w;
      for (const side of [z0, z1]) {
        slab(
          out,
          'glass',
          sx + 0.32,
          side - 0.025,
          sx + w - 0.42,
          side + 0.025,
          y0 + 0.28,
          y1 - 0.73,
          dark,
        );
        slab(
          out,
          'trim',
          sx - 0.155,
          side - 0.42,
          sx + 0.205,
          side + 0.42,
          y0 + 0.03,
          y1,
          concrete,
        );
      }
      const l = (z1 - z0 - 1.51) / n;
      const sy = z0 + 0.91 + index * l;
      for (const side of [x0, x1]) {
        slab(
          out,
          'glass',
          side - 0.024,
          sy + 0.27,
          side + 0.028,
          sy + l - 0.31,
          y0 + 0.28,
          y1 - 0.73,
          dark,
        );
        slab(out, 'trim', side - 0.42, sy - 0.18, side + 0.42, sy + 0.18, y0 + 0.08, y1, concrete);
      }
    }
  }
  ringSlab(out, 'roof', -38.75, -36.2, 59.5, 41.02, 29.9, 29.94, [0.45, 0.46, 0.44]);
  for (const part of site.parts)
    if (part.height === 32) slab(out, 'concrete', ...envelope(part.outline), 28.95, 32, concrete);
  slab(out, 'brick', -14.2, -14.25, 23, 16.05, 13.87, 14.15, brick);
  const peak = [4.4, 17.35, 2.2];
  const ring = [
    [-6.3, 14.15, -4.4],
    [14.3, 14.15, -4.4],
    [14.3, 14.15, 8.8],
    [-6.3, 14.15, 8.8],
  ];
  for (let i = 0; i < 4; i++)
    triangle(out, 'glass', [ring[i], peak, ring[(i + 1) % 4]], [0.47, 0.58, 0.61]);
}
function cityHall(out, level) {
  base(out, level);
  lobby(out, level);
  bands(out, level);
}
export const buildMaster = layered((out) => cityHall(out, 'master'));
export const buildDistrict = layered((out) => cityHall(out, 'district'));
export const buildSkyline = layered((out) => cityHall(out, 'skyline'));
