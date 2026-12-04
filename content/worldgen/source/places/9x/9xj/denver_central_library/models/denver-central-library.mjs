import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24 },
  dark: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.94 },
};

const tier = (detail, coarse, middle, fine) =>
  detail === 0 ? coarse : detail === 1 ? middle : fine;
const box = (out, slot, x, z, w, d, bottom, top, paint) =>
  abox(out, slot, [x - w / 2, bottom, z - d / 2], [x + w / 2, top, z + d / 2], paint);
const quad = (out, slot, a, b, c, d, paint) => {
  tri(out, slot, a, b, c, paint);
  tri(out, slot, a, c, d, paint);
};
function polygonCourses(out, slot, center, sections, detail, paint) {
  const n = tier(detail, 8, 16, 24);
  const rings = sections.map(([h, rx, rz]) =>
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      return [center[0] + rx * Math.cos(a), h, center[1] + rz * Math.sin(a)];
    }),
  );
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      quad(out, slot, rings[j][i], rings[j + 1][i], rings[j + 1][k], rings[j][k], paint);
    }
  for (const [j, reverse] of [
    [0, false],
    [rings.length - 1, true],
  ]) {
    const p = rings[j],
      mid = [center[0], sections[j][0], center[1]];
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      if (reverse) tri(out, slot, mid, p[k], p[i], paint);
      else tri(out, slot, mid, p[i], p[k], paint);
    }
  }
}

function hip(out, slot, x, z, w, d, eave, ridge, paint) {
  const a = [x - w / 2, eave, z - d / 2],
    b = [x + w / 2, eave, z - d / 2];
  const c = [x + w / 2, eave, z + d / 2],
    d0 = [x - w / 2, eave, z + d / 2];
  const p = [x - w * 0.37, ridge, z],
    q = [x + w * 0.37, ridge, z];
  quad(out, slot, d0, c, q, p, paint);
  tri(out, slot, c, b, q, paint);
  quad(out, slot, b, a, p, q, paint);
  tri(out, slot, a, d0, p, paint);
}

function insetWindows(out, slot, x, z, w, d, y, span, rows, bays, tint) {
  const H = span / rows;
  for (const face of [-1, 1])
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < bays; i++) {
        const x0 = x - w / 2 + ((i + 0.5) * w) / bays,
          y0 = y + j * H;
        box(
          out,
          slot,
          x0,
          z + face * (d / 2 + 0.042),
          (w / bays) * 0.67,
          0.11,
          y0 + 0.18 * H,
          y0 + 0.82 * H,
          tint,
        );
      }
}

function exportLevels(make) {
  return {
    buildSkyline: (out) => make(out, 0),
    buildDistrict: (out) => make(out, 1),
    buildMaster: (out) => make(out, 2),
  };
}

const peach = rgb('c7ac92'),
  warm = rgb('d6c4a9'),
  stone = rgb('c5c0ad'),
  dark = rgb('a69d89'),
  glass = rgb('6d8488'),
  blue = rgb('729292');
function make(out, detail) {
  box(out, 'base', 0, 0, 114, 83, 0, 0.78, stone);
  box(out, 'stone', 12, -22.1, 87.8, 39.1, 0.78, 20.62, stone);
  box(out, 'wall', -11.4, 2.8, 71.7, 55, 0.78, 29.35, peach);
  box(out, 'stone', -15.14, 0, 61.18, 33.2, 28.7, 36.95, warm);
  box(out, 'wall', -8.76, 14.2, 58.2, 23.75, 28.3, 32.3, warm);
  box(out, 'wall', 24.3, 16.5, 57.18, 26.8, 0.78, 21.76, warm);
  box(out, 'stone', -42.6, 5.4, 21, 31, 1.18, 35.32, warm);
  box(out, 'roof', -42.6, 5.4, 21.3, 31.6, 35.15, 36.26, blue);
  polygonCourses(
    out,
    'wall',
    [-24.6, 28.7],
    [
      [0.7, 15.05, 15.05],
      [6.2, 15.05, 15.05],
      [25.14, 14.62, 14.62],
    ],
    detail,
    peach,
  );
  polygonCourses(
    out,
    'roof',
    [-24.6, 28.7],
    [
      [25.14, 15.3, 15.3],
      [26.48, 15.84, 15.84],
      [34.4, 1.5, 1.5],
    ],
    detail,
    blue,
  );
  polygonCourses(
    out,
    'wall',
    [38.4, 34.1],
    [
      [0.78, 7.7, 7.7],
      [9.74, 7.7, 7.7],
    ],
    0,
    peach,
  );
  polygonCourses(
    out,
    'roof',
    [38.4, 34.1],
    [
      [9.74, 8, 8],
      [14.15, 0.66, 0.66],
    ],
    0,
    blue,
  );
  hip(out, 'roof', -12.5, -2.6, 39.7, 24.5, 36.7, 43.1, blue);
  const rows = tier(detail, 2, 3, 5),
    bays = tier(detail, 4, 9, 13);
  insetWindows(out, 'glass', 11.1, -22, 86, 39.36, 2.57, 15.58, rows, bays, glass);
  if (detail) {
    insetWindows(out, 'glass', -11, 2.8, 70.2, 55, 2.57, 24.1, rows, bays, glass);
    insetWindows(out, 'glass', 24.3, 16.5, 55.62, 26.92, 2.7, 17.3, rows, bays, glass);
  }
  for (const y of [1.8, 8.12, 16.1, 20.47])
    box(out, 'stone', 11.8, -22.1, 88.6, 39.74, y, y + 0.47, dark);
  for (const a of [
    Math.PI * 0.18,
    Math.PI * 0.32,
    Math.PI * 0.46,
    Math.PI * 0.61,
    Math.PI * 0.75,
    Math.PI * 0.9,
  ]) {
    const x = -24.6 + 14.62 * Math.cos(a),
      z = 28.7 + 14.62 * Math.sin(a);
    box(out, 'glass', x, z, 0.75, 0.73, 3.1, 23.6, glass);
  }
  if (detail)
    for (const x of [-26.4, -19.7, -13, -6.3, 0.4])
      for (const side of [-1, 1]) {
        beam(out, 'trim', [x, 36.04, -2.6 + side * 11.4], [x, 43.05, -2.6], 0.35, 0.46, stone);
      }
}
export const { buildSkyline, buildDistrict, buildMaster } = exportLevels(make);
