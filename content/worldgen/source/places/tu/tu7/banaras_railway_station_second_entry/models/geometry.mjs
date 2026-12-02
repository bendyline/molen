import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  cream: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.8 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.84 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.47, metallic: 0.15 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.79 },
};

const sculpt = (out, material, center, levels, tint) =>
  loft(
    out,
    material,
    levels.map(([y, w, d = w, c = w * 0.083]) =>
      chamferedRectangle(center[0], y, center[1], w, d, c),
    ),
    tint,
  );
const round = (out, material, center, levels, n, tint) =>
  loft(
    out,
    material,
    levels.map(([y, r]) => radialRing(y, r, r, n, center)),
    tint,
  );
const rust = rgb('a56b53');
const brick = rgb('91634f');
const sand = rgb('d3bea3');
const stone = rgb('baa182');
const blue = rgb('67828b');
const glass = rgb('7e9698');
const seam = rgb('a9b0a6');
const roof = rgb('8e9b97');

function barrel(out, center, y, width, depth, rise, steps, detail) {
  const [x, z] = center;
  const half = width * 0.5;
  const arc = Array.from({ length: steps + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / steps);
    return [x + half * Math.cos(a), y + rise * Math.sin(a)];
  });
  for (let i = 1; i < arc.length; i++) {
    const [a, b] = [arc[i - 1], arc[i]];
    const p = [
      [a[0], a[1], z - depth * 0.5],
      [a[0], a[1], z + depth * 0.5],
      [b[0], b[1], z + depth * 0.5],
      [b[0], b[1], z - depth * 0.5],
    ];
    quad(out, 'roof', p, normalFor(...p), roof);
    if (detail === 2) beam(out, 'metal', p[0], p[1], 0.11, 0.12, seam);
    if (detail)
      for (const dz of [-depth * 0.5, depth * 0.5])
        beam(out, 'trim', [a[0], a[1], z + dz], [b[0], b[1], z + dz], 0.21, 0.18, sand);
  }
  for (const d of [-1, 1]) {
    const section = arc.map(([px, py]) => [px, py, z + d * (depth * 0.5 - 0.032)]);
    if (d === 1) section.reverse();
    out.addConvexPolygon(
      'metal',
      'palette:#ffffff',
      section,
      [0, 0, d],
      ([px, py]) => [px, py],
      glass,
    );
    if (detail)
      for (let k = 1; k < arc.length - 1; k++) {
        const [px, py] = arc[k];
        B(out, 'metal', px, y, z + d * depth * 0.501, 0.1, py - y, 0.22, seam);
      }
  }
}

function emit(out, detail) {
  B(out, 'stone', 0, -0.2, 0, 100, 0.5, 46, stone);
  B(out, 'stone', 0, 0.27, -1.66, 96, 5.06, 40.41, rust);
  B(out, 'stone', -0.3, 5.24, -1.66, 91, 6.7, 38.41, rust);
  B(out, 'trim', 0, 5.17, 1.99, 96.43, 0.31, 42.17, sand);
  B(out, 'cream', -30, 11.71, -2.66, 36.92, 2.78, 33.86, sand);
  B(out, 'roof', -30, 14.22, -2.66, 37.57, 0.48, 34.53, roof);
  for (const x of [-43.87, -8.42]) {
    B(out, 'stone', x, 0.37, 11.7, 9.4, 16.31, 17.58, brick);
    B(out, 'trim', x, 16.54, 11.7, 9.93, 0.45, 18.13, sand);
    B(out, 'metal', x, 5.47, 20.54, 5.09, 8.29, 0.23, blue);
    if (detail)
      for (const dx of [-1.55, 0, 1.55])
        B(out, 'trim', x + dx, 5.46, 20.68, 0.116, 8.31, 0.22, sand);
  }
  B(out, 'cream', -26.15, 0.31, 17.72, 28.23, 13.96, 6.39, sand);
  B(out, 'metal', -26.15, 0.68, 21.02, 24.65, 12.45, 0.26, blue);
  B(out, 'metal', -26.15, 10.36, 21.24, 18.42, 1.37, 0.33, glass);
  B(out, 'trim', -26.15, 6.53, 21.44, 24.87, 0.42, 0.81, sand);
  B(out, 'trim', -26.15, 12.99, 20.77, 27.87, 0.53, 0.53, sand);
  const mullions = detail === 2 ? 19 : detail === 1 ? 12 : 7;
  for (let i = 0; i < mullions; i++) {
    const x = -37.87 + (i * 23.44) / (mullions - 1);
    B(out, 'trim', x, 0.66, 21.31, 0.14, 12.44, 0.26, sand);
  }
  B(out, 'concrete', -26.12, -0.1, 23.25, 27.5, 0.7, 7.71, stone);
  B(out, 'cream', -26.12, 4.92, 23.09, 29.16, 0.31, 7.75, sand);
  for (const x of [-39.41, -13.51]) B(out, 'trim', x, 0.24, 25.96, 0.55, 4.8, 0.68, sand);
  B(out, 'stone', 22.2, 4.95, -1.51, 48.24, 6.03, 38.28, rust);
  barrel(
    out,
    [23.5, -1.02],
    10.95,
    46.82,
    37.11,
    9.07,
    detail === 2 ? 24 : detail === 1 ? 14 : 8,
    detail,
  );
  const count = detail === 2 ? 8 : detail === 1 ? 6 : 4;
  for (let i = 0; i < count; i++) {
    const x = 4.9 + (i * 37.2) / (count - 1);
    for (const z of [-21.01, 17.65]) {
      B(out, 'metal', x, 0.67, z, 3.63, 8.11, 0.24, blue);
      if (detail) B(out, 'trim', x, 4.86, z + 0.1, 3.64, 0.12, 0.24, sand);
    }
  }
  if (detail) {
    for (const side of [-1, 1])
      for (const x of [-43.9, -39.2, -33.4, -27.6, -21.8, -16, -10.2]) {
        const z = side === 1 ? 17.73 : -19.89;
        B(out, 'metal', x, 7.15, z, 3.35, 2.39, 0.12, glass);
      }
  }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
