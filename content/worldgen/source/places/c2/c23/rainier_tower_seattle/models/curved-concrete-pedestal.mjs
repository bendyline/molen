import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  tile: { graph: 'tile_ceramic', slot: 'foundation', roughness: 0.85, metallic: 0 },
  concrete: { graph: 'concrete_panel', slot: 'wall', roughness: 0.86, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.57, metallic: 0.2 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.9, metallic: 0 },
  glazing: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.25, metallic: 0.21 },
};
const concrete = [0.73, 0.71, 0.65];
const white = [0.85, 0.85, 0.8];
const aluminum = [0.61, 0.64, 0.61];
const dark = [0.24, 0.31, 0.31];
const glass = [0.16, 0.25, 0.29];
const lightGlass = [0.21, 0.31, 0.34];
const halfWidth = 21.55;
const halfDepth = 22.85;
const pedestalTop = 121 * 0.3048;
const roof = 514 * 0.3048;

function ring(x, z, y, chamfer) {
  return [
    [-x + chamfer, y, z],
    [x - chamfer, y, z],
    [x, y, z - chamfer],
    [x, y, -z + chamfer],
    [x - chamfer, y, -z],
    [-x + chamfer, y, -z],
    [-x, y, -z + chamfer],
    [-x, y, z - chamfer],
  ];
}

function rectangle(out, slot, side, sign, a, b, lo, hi, offset, color) {
  const plane = sign * ((side === 'x' ? halfWidth : halfDepth) + offset);
  const point = side === 'x' ? (u, y) => [plane, y, u] : (u, y) => [u, y, plane];
  const p = [point(a, lo), point(b, lo), point(b, hi), point(a, hi)];
  if ((side === 'x') === sign > 0) p.reverse();
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function pedestal(out, detail) {
  const bands = [
    [0, 10.76, 10.56],
    [1.55, 10.6, 10.42],
    [5.85, 10.41, 10.26],
    [12.2, 10.62, 10.67],
    [18.35, 10.71, 12.06],
    [23.51, 12.23, 13.59],
    [28.26, 14.37, 15.74],
    [31.92, 16.68, 18.04],
    [34.72, 19.0, 20.36],
    [pedestalTop, halfWidth, halfDepth],
  ];
  const rings = bands
    .filter((_, i) => detail > 0 || i % 2 === 0 || i === bands.length - 1)
    .map(([y, x, z]) =>
      ring(x, z, y, 0.82 + (y / pedestalTop) * 0.33).map(([a, b, c]) => [
        a - 0.84 * (1 - y / pedestalTop),
        b,
        c - 1.16 * (1 - y / pedestalTop),
      ]),
    );
  loft(out, 'tile', rings, concrete);
  loft(
    out,
    'concrete',
    [
      // Extend the existing footing below the retained downhill terrain.
      ring(11.04, 10.84, -1.1, 0.84).map(([x, y, z]) => [x - 0.84, y, z - 1.16]),
      ring(11.04, 10.84, 0, 0.84).map(([x, y, z]) => [x - 0.84, y, z - 1.16]),
      ring(10.89, 10.69, 0.48, 0.84).map(([x, y, z]) => [x - 0.83, y, z - 1.14]),
    ],
    concrete,
  );
  fifthAvenueEntry(out, detail);
}

function fifthAvenueEntry(out, detail) {
  const south = -5.1;
  const north = 2.7;
  const stone = [0.73, 0.72, 0.68];
  // Match the retained plaza crossfall at the approach and keep the risers even.
  for (const [inner, outer, height] of [
    [9.76, 12.2, 1.97],
    [12.2, 12.9, 1.79],
    [12.9, 13.6, 1.61],
    [13.6, 14.32, 1.43],
  ]) {
    loft(
      out,
      'concrete',
      [
        [
          [inner, 0.5, north],
          [outer, 0.5, north],
          [outer, 0.5, south],
          [inner, 0.5, south],
        ],
        [
          [inner, height + 0.4, north],
          [outer, height + 0.4, north],
          [outer, height, south],
          [inner, height, south],
        ],
      ],
      stone,
    );
  }
  if (detail === 0) return;

  // The public glass lobby faces Fifth Avenue under the pedestal's east side.
  const threshold = 2.3;
  const head = 6.37;
  const face = 10.49;
  box(out, 'metal', [9.48, 1.98, south], [face, head, north], dark);
  box(out, 'concrete', [9.42, head, south - 0.16], [10.88, head + 0.32, north + 0.16], stone);
  for (let i = 0; i < 6; i++) {
    const left = south + ((north - south) * i) / 6 + 0.045;
    const right = left + (north - south) / 6 - 0.09;
    for (const [bottom, top] of [
      [threshold, 4.94],
      [5.06, head - 0.12],
    ]) {
      quad(
        out,
        'glazing',
        [
          [face + 0.02, bottom, right],
          [face + 0.02, bottom, left],
          [face + 0.02, top, left],
          [face + 0.02, top, right],
        ],
        [1, 0, 0],
        i === 2 || i === 3 ? lightGlass : glass,
      );
    }
    if (i === 2 || i === 3) {
      const middle = (left + right) / 2;
      box(
        out,
        'metal',
        [face, 3.52, middle - 0.018],
        [face + 0.12, 3.59, middle + 0.018],
        aluminum,
      );
    }
  }
}

function office(out, detail) {
  loft(
    out,
    'concrete',
    [ring(halfWidth, halfDepth, pedestalTop, 1.15), ring(halfWidth, halfDepth, roof - 0.45, 1.15)],
    white,
  );
  loft(
    out,
    'roof',
    [
      ring(halfWidth + 0.04, halfDepth + 0.04, roof - 0.47, 1.15),
      ring(halfWidth + 0.04, halfDepth + 0.04, roof, 1.15),
    ],
    concrete,
  );
  const floorCount = 29;
  const start = pedestalTop + 0.32,
    height = (roof - 0.65 - start) / floorCount;
  for (const side of ['x', 'z']) {
    const limit = (side === 'x' ? halfDepth : halfWidth) - 1.18;
    const grid = side === 'x' ? 15 : 14;
    const count = detail === 0 ? Math.ceil(grid / 2) : grid;
    const span = (limit * 2) / count;
    for (const sign of [-1, 1]) {
      for (let bay = 0; bay < count; bay++) {
        const left = -limit + span * bay + (detail === 0 ? 0.49 : 0.23);
        const right = -limit + span * (bay + 1) - (detail === 0 ? 0.49 : 0.23);
        if (detail === 0) {
          rectangle(out, 'glazing', side, sign, left, right, start, roof - 1.12, 0.025, glass);
          continue;
        }
        for (let floor = 0; floor < floorCount; floor++) {
          const lo = start + floor * height;
          const tint = (bay + floor * 3) % 9 <= 1 ? lightGlass : glass;
          rectangle(
            out,
            'glazing',
            side,
            sign,
            left,
            right,
            lo + 0.16,
            lo + height - 0.71,
            0.035,
            tint,
          );
        }
        if (detail === 2) {
          const edge = left - 0.27;
          rectangle(
            out,
            'metal',
            side,
            sign,
            edge,
            edge + 0.25,
            start,
            roof - 0.68,
            0.12,
            aluminum,
          );
        }
      }
    }
  }
  if (detail > 0) box(out, 'roof', [-7.8, roof - 1.3, -6.1], [7.7, roof - 0.08, 6.3], dark);
}

function build(out, detail) {
  pedestal(out, detail);
  office(out, detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
