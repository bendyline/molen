/** Original Art Deco exterior study of Juan Arellano's Metropolitan Theater. */
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.75 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.8 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  tile: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.66 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.28 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque theater stained glass',
    roughness: 0.36,
  },
};
const cream = rgb('dfccba');
const pale = rgb('eddfcd');
const sand = rgb('c9aa8e');
const rose = rgb('b57f72');
const terracotta = rgb('a97163');
const darker = rgb('524c51');
const roof = rgb('6d6a68');
const colors = ['60848a', 'cbaa7a', '91a18c', 'a46b61', '3c676e', '7c9891'].map(rgb);

function layer(out, slot, width, depth, z, y0, y1, chamfer, tint) {
  const ring = (y) => chamferedRectangle(0, y, z, width, depth, chamfer);
  loft(out, slot, [ring(y0), ring(y1)], tint);
}

function polygon(out, slot, points, tint) {
  const normal = normalFor(points[0], points[1], points[2]);
  out.addConvexPolygon(slot, 'palette:#ffffff', points, normal, ([x, y]) => [x, y], tint);
}

function marquee(out, detail) {
  const curve = (i, steps, width, height, y, z) => {
    const t = (Math.PI * i) / steps;
    return [width * Math.cos(t), y + height * Math.sin(t), z];
  };
  const edge = (width, height, y, z, n) =>
    Array.from({ length: n + 1 }, (_, i) => curve(i, n, width, height, y, z));
  const div = [7, 12, 16, 20][detail];
  const z = 36.83;
  const points = edge(13.0, 8.9, 14.12, z, div);
  box(out, 'glass', [-13, 8.2, z - 0.1], [13, 14.12, z], colors[4]);
  polygon(out, 'glass', points, colors[0]);
  for (const x of [-12.45, 12.45])
    beam(out, 'wall', [x, 7.54, z + 0.22], [x, 14.2, z + 0.22], 1.05, 0.36, rose);
  beamPath(out, 'wall', edge(13.7, 9.5, 14.2, z + 0.28, div), 0.96, 0.62, rose);
  beamPath(out, 'wall', edge(15.18, 10.18, 14.3, z + 0.16, div), 0.57, 0.37, pale);
  if (!detail) return;
  const count = [0, 5, 7, 9][detail];
  for (let k = 0; k < count; k++) {
    const x = ((2 * k) / (count - 1) - 1) * 11.5;
    const h = 8.9 * Math.sqrt(1 - Math.pow(x / 13, 2));
    beam(out, 'metal', [x, 8.24, z + 0.14], [x, 14.12 + h, z + 0.14], 0.13, 0.11, darker);
    for (let i = 0; i < detail + 1; i++) {
      const y = 9.05 + ((h + 3.55) * i) / (detail + 1);
      const r = 0.73 + i * 0.18;
      polygon(
        out,
        'tile',
        [
          [x, y - r, z + 0.18],
          [x + r, y, z + 0.18],
          [x, y + r, z + 0.18],
          [x - r, y, z + 0.18],
        ],
        colors[(i + k) % colors.length],
      );
    }
  }
  for (const sign of [-1, 1]) {
    const x0 = sign * 17.1;
    box(out, 'wall', [x0 - 1.59, 7.65, 35.8], [x0 + 1.59, 19.9, 36.51], sand);
    const bands = [0, 3, 5, 7][detail];
    for (let i = 0; i < bands; i++) {
      const y = 8.8 + (i * 10.1) / bands;
      const x = x0 + (i % 2 ? 0.23 : -0.23);
      polygon(
        out,
        'tile',
        [
          [x, y - 0.54, 36.55],
          [x + 1.13, y, 36.55],
          [x, y + 0.54, 36.55],
          [x - 1.13, y, 36.55],
        ],
        colors[(i + 3) % colors.length],
      );
    }
  }
}

function buildTheater(out, detail) {
  layer(out, 'concrete', 93, 65, -2, -0.55, 0.8, 3.5, sand);
  layer(out, 'wall', 54, 62, -1, 0.78, 19.2, 3.5, cream);
  layer(out, 'wall', 49, 46, -5, 19.1, 23.4, 2.55, cream);
  layer(out, 'roof', 43, 39, -7, 23.33, 24.5, 2.9, roof);
  layer(out, 'wall', 39, 18, 24.8, 0.72, 20.85, 2.2, cream);
  layer(out, 'wall', 38.5, 9, 30.65, 13.6, 25.27, 1.34, cream);
  layer(out, 'wall', 33, 8, 31.15, 23.91, 26.5, 1.07, pale);
  layer(out, 'wall', 35.5, 3.12, 35.2, 7.02, 24.63, 0.74, cream);
  layer(out, 'wall', 43, 3.9, 34.86, 6.91, 7.88, 0.74, rose);
  layer(out, 'metal', 37.6, 3.6, 35.0, 6.66, 7.09, 0.9, darker);
  for (const side of [-1, 1]) {
    const x = side * 34.25;
    box(out, 'wall', [x - 11.8, 0.76, -25.2], [x + 11.8, 12.54, 25.55], cream);
    box(out, 'roof', [x - 12.16, 12.46, -25.6], [x + 12.16, 13.28, 25.9], roof);
    box(out, 'wall', [x - 9.45, 0.78, 19.4], [x + 9.45, 13.84, 28.3], pale);
    box(out, 'wall', [x - 10.0, 13.71, 18.95], [x + 10.0, 14.53, 28.65], rose);
    box(out, 'wall', [x - 4.32, 14.49, 21.45], [x + 4.32, 16.66, 27.7], sand);
    box(out, 'wall', [x - 4.7, 16.58, 21.15], [x + 4.7, 17.35, 28.02], pale);
    for (const m of detail ? [-7.15, -3.65, 0, 3.65, 7.15] : [-5, 0, 5]) {
      box(out, 'glass', [x + m - 0.95, 3.0, 28.21], [x + m + 0.95, 6.55, 28.46], darker);
      box(out, 'glass', [x + m - 0.96, 8.15, 28.2], [x + m + 0.96, 11.73, 28.48], colors[0]);
      if (detail >= 2)
        box(out, 'wall', [x + m - 1.11, 7.84, 28.26], [x + m + 1.11, 8.11, 28.66], pale);
    }
    if (detail >= 2)
      for (const z of [-18, -11, -4, 3, 10, 17]) {
        const edge = side * 46.05;
        box(out, 'wall', [edge - 0.42, 0.78, z - 0.36], [edge + 0.42, 12.0, z + 0.36], rose);
        box(out, 'glass', [edge - 0.14, 3.36, z + 1.5], [edge + 0.14, 7.62, z + 3.7], darker);
      }
  }
  box(out, 'concrete', [-23.4, -0.25, 32.5], [23.4, 0.59, 39.4], sand);
  box(out, 'concrete', [-21.7, 0.51, 32.4], [21.7, 0.89, 38.28], cream);
  for (const x of detail ? [-12, -8, -4, 0, 4, 8, 12] : [-9, 0, 9]) {
    box(out, 'glass', [x - 1.53, 0.86, 33.77], [x + 1.53, 5.38, 34.4], darker);
    if (detail >= 2) beam(out, 'metal', [x, 0.87, 34.43], [x, 5.37, 34.43], 0.16, 0.09, sand);
  }
  marquee(out, detail);
}

export const buildSkyline = (out) => buildTheater(out, 0);
export const buildDistrict = (out) => buildTheater(out, 1);
export const buildStreet = (out) => buildTheater(out, 2);
export const buildCloseup = (out) => buildTheater(out, 3);
