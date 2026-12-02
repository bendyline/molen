/** The dockside gallery, glazed steel vault and fixed open state of its twelve shades. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'wall', roughness: 0.89, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.53, metallic: 0.21 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.85, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.15 },
};

const concrete = [0.736, 0.737, 0.698];
const base = [0.575, 0.578, 0.542];
const shade = [0.643, 0.709, 0.717];
const metal = [0.348, 0.443, 0.462];
const glaze = [0.352, 0.514, 0.55];
const side = [0.285, 0.407, 0.438];
const tint = (color, k) => color.map((v) => v * k);
const half = 39.6;
const count = 12;

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function roofPoint(x, angle, offset = 0) {
  return [x, 5.12 + (9.45 + offset) * Math.sin(angle), -0.4 + (10.5 + offset) * Math.cos(angle)];
}

function roofSurface(out, tier) {
  const master = tier === 'master';
  const detail = tier !== 'skyline';
  const rows = master ? 18 : detail ? 11 : 6;
  const length = master ? 24 : detail ? 12 : 6;
  const arc = 2.19;
  const detailFinish = (slot, x0, x1, a, b, offset, color) =>
    panel(
      out,
      slot,
      [
        roofPoint(x0, a, offset),
        roofPoint(x1, a, offset),
        roofPoint(x1, b, offset),
        roofPoint(x0, b, offset),
      ],
      color,
    );
  for (let column = 0; column < length; column++) {
    const left = -half + (2 * half * column) / length;
    const right = -half + (2 * half * (column + 1)) / length;
    for (let row = 0; row < rows; row++) {
      const a = (row * arc) / rows;
      const b = ((row + 1) * arc) / rows;
      detailFinish(
        'glass',
        left,
        right,
        a,
        b,
        0,
        tint(glaze, 0.92 + ((column * 11 + row * 19) % 9) * 0.018),
      );
    }
  }
  for (let index = 0; index <= count; index++) {
    const x = -half + (2 * half * index) / count;
    if (detail) {
      const rib = Array.from({ length: rows + 1 }, (_, i) => roofPoint(x, (i * arc) / rows, 0.13));
      tubePath(
        out,
        'steel',
        rib,
        index === 0 || index === count ? 0.215 : 0.095,
        metal,
        master ? 6 : 4,
      );
    } else {
      for (let row = 0; row < rows; row++) {
        detailFinish(
          'steel',
          x - 0.12,
          x + 0.12,
          (row * arc) / rows,
          ((row + 1) * arc) / rows,
          0.15,
          metal,
        );
      }
    }
    if (index === count) continue;
    const a = 0.74 + (index % 3) * 0.045;
    const b = 1.45 + (index % 3) * 0.045;
    const sections = detail ? 7 : 3;
    const offset = 0.39;
    for (let span = 0; span < sections; span++) {
      const p = a + ((b - a) * span) / sections;
      const q = a + ((b - a) * (span + 1)) / sections;
      detailFinish('steel', x + 0.29, x + (2 * half) / count - 0.29, p, q, offset, shade);
    }
  }
  for (const x of [-half, half]) {
    const cap = [roofPoint(x, 0), roofPoint(x, arc)];
    const ref = 'palette:#ffffff';
    const points = Array.from({ length: rows + 1 }, (_, i) => roofPoint(x, (arc * i) / rows));
    out.addConvexPolygon(
      'glass',
      ref,
      points,
      x > 0 ? [1, 0, 0] : [-1, 0, 0],
      ([, y, z]) => [z, y],
      side,
    );
    const wall = [cap[0], cap[1], [x, 4.08, cap[1][2]], [x, 4.08, cap[0][2]]];
    panel(out, 'glass', x > 0 ? wall.reverse() : wall, side);
  }
}

function dockside(out, tier) {
  // Extend the concrete apron into the retained dockside grade.
  box(out, 'stone', [-45.7, -1.45, -13.18], [48.3, 0.29, 13.82], base);
  box(out, 'stone', [-43.2, 0.29, -13.12], [42.3, 14.9, -6.2], concrete);
  box(out, 'roof', [-43.35, 14.87, -13.23], [42.4, 15.12, -6.05], base);
  for (const [left, right] of [
    [-40, -9],
    [-0.8, 38.7],
  ]) {
    box(out, 'stone', [left, 0.29, -6.37], [right, 4.18, 9.26], concrete);
    box(out, 'glass', [left + 1, 0.31, 8.95], [right - 1, 3.3, 9.33], side);
    box(out, 'stone', [left - 0.5, 3.33, -6.32], [right + 0.5, 4.34, 10.69], concrete);
    if (tier !== 'skyline') {
      const bays = Math.round((right - left) / 4);
      for (let bay = 1; bay < bays; bay++) {
        const x = left + ((right - left) * bay) / bays;
        box(out, 'steel', [x - 0.041, 0.34, 9.28], [x + 0.041, 3.33, 9.38], metal);
      }
    }
  }
  box(out, 'glass', [-39.6, 4.27, 9.98], [39.6, 5.14, 10.12], side);
  for (const [left, right] of [
    [-45.6, -38.3],
    [37.4, 48.2],
  ]) {
    box(out, 'stone', [left, 3.92, -5.95], [right, 4.18, 10.35], concrete);
    box(out, 'steel', [left, 5.21, 9.99], [right, 5.32, 10.14], metal);
    if (tier !== 'skyline') {
      for (let x = left + 0.22; x < right; x += 1.65) {
        box(out, 'steel', [x - 0.041, 4.16, 10], [x + 0.041, 5.21, 10.1], metal);
      }
    }
  }
}

function museum(out, tier) {
  dockside(out, tier);
  roofSurface(out, tier);
}

export const buildMaster = (out) => museum(out, 'master');
export const buildDistrict = (out) => museum(out, 'district');
export const buildSkyline = (out) => museum(out, 'skyline');
