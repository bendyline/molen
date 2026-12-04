import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  limestone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.87, metallic: 0 },
  masonry: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.87, metallic: 0 },
  roof: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.81, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.79, metallic: 0 },
  wood: { graph: 'wood_vertical', slot: 'trim', roughness: 0.68, metallic: 0 },
  window: {
    localRef: 'palette:#ffffff',
    name: 'dark interior glazing',
    slot: 'window',
    roughness: 0.56,
    metallic: 0,
  },
};
const limestone = [0.81, 0.73, 0.56],
  line = [0.86, 0.78, 0.61],
  gray = [0.58, 0.54, 0.43],
  roof = [0.43, 0.43, 0.38];
const window = [0.22, 0.24, 0.21],
  wood = [0.34, 0.23, 0.14];
function facet(out, slot, points, c) {
  const n = normalFor(...points.slice(0, 3));
  if (points.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      c,
    );
  else quad(out, slot, points, n, c);
}
function octagon(x, z, height, r) {
  return Array.from({ length: 8 }, (_, i) => {
    const angle = Math.PI / 8 - (i * Math.PI) / 4;
    return [x + r * Math.cos(angle), height, z + r * Math.sin(angle)];
  });
}
function round(out, slot, x, z, profile, color) {
  loft(
    out,
    slot,
    profile.map(([y, r]) => octagon(x, z, y, r)),
    color,
  );
}
function gable(out, x, z, w, d, eave, rise) {
  const left = x - w / 2,
    right = x + w / 2,
    front = z + d / 2,
    back = z - d / 2,
    top = eave + rise;
  facet(
    out,
    'roof',
    [
      [left, eave, front],
      [x, top, front],
      [x, top, back],
      [left, eave, back],
    ],
    roof,
  );
  facet(
    out,
    'roof',
    [
      [x, top, front],
      [right, eave, front],
      [right, eave, back],
      [x, top, back],
    ],
    roof,
  );
  facet(
    out,
    'limestone',
    [
      [left, eave, front],
      [right, eave, front],
      [x, top, front],
    ],
    limestone,
  );
  facet(
    out,
    'limestone',
    [
      [right, eave, back],
      [left, eave, back],
      [x, top, back],
    ],
    limestone,
  );
  box(out, 'trim', [left, eave - 0.28, front - 0.1], [right, eave + 0.08, front + 0.11], line);
}
function arch(out, z, x, y, w, h, detail) {
  const r = w / 2,
    spring = y + h - r;
  const at = (theta, R, Z) => [x + Math.cos(theta) * R, spring + Math.sin(theta) * R, Z];
  facet(
    out,
    'window',
    [
      [x - r, y, z],
      [x + r, y, z],
      [x + r, spring, z],
      [x - r, spring, z],
    ],
    window,
  );
  const n = detail === 2 ? 9 : 5;
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    facet(out, 'window', [[x, spring, z], at(a, r, z), at(b, r, z)], window);
    facet(
      out,
      'trim',
      [
        at(a, r, z + 0.04),
        at(a, r + 0.18, z + 0.06),
        at(b, r + 0.18, z + 0.06),
        at(b, r, z + 0.04),
      ],
      line,
    );
  }
}
function church(out, detail) {
  box(out, 'masonry', [-16.6, 0, -20], [17.2, 2.2, 14.52], gray);
  box(out, 'limestone', [-10.2, 2.16, -19.6], [10.2, 16.15, 13.2], limestone);
  box(out, 'limestone', [-15.1, 2.16, -8.38], [14.9, 15.55, 5.6], limestone);
  gable(out, 0, -3.15, 20.65, 33.1, 16.17, 5.6);
  box(out, 'limestone', [-7.45, 2.12, 12.8], [7.45, 13.78, 14.66], limestone);
  gable(out, 0, 13.8, 15.02, 2.0, 13.79, 4.26);

  round(
    out,
    'limestone',
    0,
    -3.8,
    [
      [18.52, 8.4],
      [22.39, 7.51],
      [30.26, 7.51],
    ],
    limestone,
  );
  round(
    out,
    'trim',
    0,
    -3.8,
    [
      [29.46, 7.73],
      [30.4, 7.76],
    ],
    line,
  );
  round(
    out,
    'roof',
    0,
    -3.8,
    [
      [30.35, 7.88],
      [32.2, 6.64],
      [38.18, 0.46],
    ],
    roof,
  );
  if (detail) {
    tube(out, 'wood', [0, 38.16, -3.8], [0, 40.35, -3.8], 0.077, wood, 6);
    tube(out, 'wood', [-0.54, 39.7, -3.8], [0.54, 39.7, -3.8], 0.063, wood, 6);
    for (let i = 0; i < 8; i++) {
      const angle = (-i * Math.PI) / 4;
      const p = [Math.cos(angle), Math.sin(angle)];
      const side = [Math.sin(angle), -Math.cos(angle)];
      const radius = 7.51 * Math.cos(Math.PI / 8) + 0.045;
      const v = (x, y) => [p[0] * radius + side[0] * x, y, -3.8 + p[1] * radius + side[1] * x];
      facet(
        out,
        'window',
        [v(-0.35, 23.48), v(0.35, 23.48), v(0.35, 28.6), v(-0.35, 28.6)],
        window,
      );
    }
  }
  box(out, 'limestone', [9.45, 2.2, 10.65], [13.13, 21.4, 14.39], limestone);
  round(
    out,
    'trim',
    11.3,
    12.55,
    [
      [19.5, 2.75],
      [20.3, 2.78],
      [24.65, 2.39],
    ],
    line,
  );
  round(
    out,
    'roof',
    11.3,
    12.55,
    [
      [24.58, 2.56],
      [28.62, 0.2],
    ],
    roof,
  );
  if (detail) {
    box(out, 'trim', [10.69, 20.63, 14.5], [11.91, 23.95, 15.05], line);
    arch(out, 15.09, 11.3, 20.95, 0.76, 2.76, detail);
  }
  const steps = detail === 2 ? 10 : 3;
  for (let i = 0; i < steps; i++) {
    const z = 14.51 + (6.45 * i) / steps;
    box(out, 'masonry', [-9.23, 0, z], [8.88, (2.2 * (steps - i)) / steps, z + 6.45 / steps], line);
  }
  if (detail) {
    box(out, 'trim', [-2.35, 2.19, 14.42], [2.35, 9.85, 14.81], line);
    arch(out, 14.87, 0, 2.21, 3.45, 6.97, detail);
    arch(out, 14.84, 0, 11.2, 1.06, 2.87, detail);
    for (const x of [-5.83, 5.83]) arch(out, 14.73, x, 7.56, 1.03, 3.65, detail);
  }
  if (detail === 2) {
    for (const x of [-7.5, -3.75, 3.75, 7.5]) {
      box(out, 'trim', [x - 0.27, 1.98, 16.75], [x + 0.27, 2.66, 17.25], gray);
    }
    for (const x of [-13.8, 13.8]) {
      box(out, 'trim', [x - 0.5, 2.2, 11.0], [x + 0.5, 2.95, 12.0], line);
      box(out, 'limestone', [x - 0.37, 2.95, 11.15], [x + 0.37, 5.2, 11.85], line);
      box(out, 'limestone', [x - 0.72, 4.17, 11.15], [x + 0.72, 4.57, 11.85], line);
    }
  }
}
export function buildMaster(out) {
  church(out, 2);
}
export function buildDistrict(out) {
  church(out, 1);
}
export function buildSkyline(out) {
  church(out, 0);
}
