import {
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.85 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.88 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.48 },
  copper: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.6, metallic: 0.21 },
};
const white = rgb('d9d2bf');
const sand = rgb('bdb29b');
const red = rgb('ad624e');
const rose = rgb('914d43');
const frame = rgb('928d7b');
const glass = rgb('576e6c');
const tile = rgb('97634f');
const cap = rgb('8d5341');
const copper = rgb('ad8448');
const bronze = rgb('7f673c');

function chamfered(out, material, bands, color) {
  loft(
    out,
    material,
    bands.map(([y, w, d, chamfer]) => chamferedRectangle(0, y, 0, w, d, chamfer)),
    color,
  );
}

function disk(out, radius, cx, cy, z, color, n) {
  const edge = Array.from({ length: n }, (_, i) => {
    const a = (i * Math.PI * 2) / n;
    return [cx + radius * Math.cos(a), cy + radius * Math.sin(a), z];
  });
  out.addConvexPolygon('copper', 'palette:#ffffff', edge, [0, 0, 1], (p) => [p[0], p[1]], color);
}

function entry(out, detail) {
  const n = detail === 2 ? 51 : detail ? 20 : 8;
  const run = 18.7;
  for (let i = 0; i < n; i++) {
    const f = i / n;
    B(out, 'trim', 0, -0.14, 50.95 + f * run, 61.1, 6.63 - 6.39 * f, 0.23 + run / n, sand);
  }
  B(out, 'trim', 0, -0.18, 60.09, 66.1, 0.53, 23.3, sand);
  for (const x of [-26.14, 26.14]) {
    B(out, 'wall', x, 6.47, 47.91, 6.77, 10.54, 5.11, red);
    B(out, 'trim', x, 16.74, 48.1, 7.22, 0.36, 5.59, white);
  }
  B(out, 'brick', 0, 15.9, 48.48, 60.58, 7.03, 1.3, rose);
  B(out, 'trim', 0, 22.59, 49.13, 63.3, 0.58, 1.0, white);
  B(out, 'glass', 0, 6.46, 44.99, 43.82, 8.49, 0.81, glass);
  const radial = detail === 2 ? 32 : detail ? 20 : 12;
  disk(out, 4.35, 0, 19.75, 49.19, bronze, radial);
  disk(out, 3.92, 0, 19.75, 49.23, copper, radial);
  if (detail) {
    disk(out, 2.93, 0, 19.75, 49.27, bronze, radial);
    disk(out, 2.68, 0, 19.75, 49.31, copper, radial);
    B(out, 'copper', 0, 18.8, 49.34, 1.45, 1.89, 0.11, bronze);
    for (const x of [-1.3, 1.3]) disk(out, 0.79, x, 19.64, 49.39, bronze, radial);
  }
}

function colonnades(out, detail) {
  const count = detail === 2 ? 40 : detail ? 23 : 9;
  for (let i = 0; i < count; i++) {
    const span = -43.84 + (87.68 * i) / (count - 1);
    for (const side of [-1, 1]) {
      if (side < 0 || Math.abs(span) > 7.8) {
        B(out, 'trim', span, 6.24, side * 45.88, 0.84, 18.88, 1.04, white);
      }
      B(out, 'trim', side * 46.31, 6.24, span, 1.05, 18.88, 0.84, white);
    }
  }
  const bays = detail === 2 ? 18 : 9;
  for (const y of [9.7, 14.68, 19.78]) {
    for (let i = 0; i < bays; i++) {
      if (!detail) continue;
      const band = -40.5 + (81 * i) / (bays - 1);
      for (const side of [-1, 1]) {
        if (side < 0 || Math.abs(band) > 22.0)
          B(out, 'glass', band, y, side * 43.1, 2.8, 2.92, 0.25, glass);
        B(out, 'glass', side * 43.2, y, band, 0.25, 2.92, 2.8, glass);
      }
    }
    B(out, 'wall', 0, y - 0.48, 0, 87.21, 0.36, 86.72, frame);
  }
}

function emit(out, detail) {
  chamfered(
    out,
    'trim',
    [
      [-0.23, 106.5, 106.4, 3.45],
      [0.55, 106.41, 105.93, 3.62],
    ],
    sand,
  );
  chamfered(
    out,
    'wall',
    [
      [0.45, 101.62, 100.4, 1.83],
      [6.45, 96.6, 98.33, 1.67],
    ],
    red,
  );
  chamfered(
    out,
    'trim',
    [
      [6.22, 98.3, 99.0, 1.83],
      [6.78, 98.21, 98.84, 1.83],
    ],
    white,
  );
  B(out, 'brick', 0, 6.71, 0, 86.25, 18.1, 86.2, red);
  colonnades(out, detail);
  entry(out, detail);
  chamfered(
    out,
    'trim',
    [
      [24.8, 100.2, 99.2, 2.3],
      [25.84, 100.2, 99.2, 2.3],
    ],
    white,
  );
  chamfered(
    out,
    'roof',
    [
      [25.77, 101.2, 100.4, 2.8],
      [27.01, 92.88, 91.4, 2.2],
      [35.43, 31.31, 29.9, 1.3],
    ],
    tile,
  );
  B(out, 'wall', 0, 31.71, -3.47, 31.1, 5.36, 32.1, red);
  chamfered(
    out,
    'trim',
    [
      [36.29, 32.1, 33.36, 1.41],
      [37.1, 32.12, 33.39, 1.4],
    ],
    white,
  );
  chamfered(
    out,
    'roof',
    [
      [37.02, 34.3, 34.2, 1.3],
      [38.31, 31.14, 31.1, 1.1],
      [43.92, 17.1, 1.5, 0.42],
    ],
    cap,
  );
  if (detail === 2) {
    for (const x of [-11.4, -7.8, -3.9, 0, 3.9, 7.8, 11.4])
      B(out, 'glass', x, 33.81, 12.71, 1.01, 1.59, 0.15, glass);
  }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
