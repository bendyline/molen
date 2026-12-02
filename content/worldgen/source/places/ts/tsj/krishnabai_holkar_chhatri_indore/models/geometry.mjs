/** Krishnabai Holkar's riverside memorial pavilion. */
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.9 },
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.89 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.83 },
  pale: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  dark: { slot: 'trim', graph: 'wood_plain', roughness: 0.76 },
};
const red = rgb('a56c56'),
  beige = rgb('c19571'),
  light = rgb('d1b18c');
const cap = rgb('9d6e57'),
  ivory = rgb('ded0b4'),
  dark = rgb('655445');
const ground = rgb('a08c75'),
  roof = rgb('ae7b60');

function B(out, slot, x0, x1, z0, z1, y0, y1, c) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], c);
}
function prism(out, slot, x, z, y0, y1, r0, r1, n, c) {
  loft(out, slot, [radialRing(y0, r0, r0, n, [x, z]), radialRing(y1, r1, r1, n, [x, z])], c);
}

function socle(out, detail) {
  const rings = [
    chamferedRectangle(0, -0.45, 0, 15.2, 12.4, 0.4),
    chamferedRectangle(0, 0.19, 0, 15.2, 12.4, 0.4),
    chamferedRectangle(0, 0.55, 0, 14.51, 11.96, 0.42),
    chamferedRectangle(0, 0.96, 0, 14.12, 11.62, 0.44),
  ];
  loft(out, 'base', rings, ground);
  B(out, 'trim', -6.97, 6.97, -5.67, 5.73, 0.92, 1.27, beige);
  const n = [4, 6, 8, 9][detail];
  for (let i = 0; i < n; i++) {
    const z = 5.72 + (2.44 * i) / n,
      y = 1.22 - (i * 1.1) / n;
    B(out, 'base', -3.55, 3.55, z, z + 2.46 / n, -0.04, y, ground);
  }
  for (const x of [-4.1, 4.1]) B(out, 'stone', x - 0.42, x + 0.42, 5.67, 7.88, 0.12, 0.91, red);
}

function column(out, x, z, detail) {
  if (detail === 0) {
    B(out, 'stone', x - 0.285, x + 0.285, z - 0.285, z + 0.285, 1.2, 5.69, red);
    B(out, 'trim', x - 0.42, x + 0.42, z - 0.42, z + 0.42, 5.59, 5.95, beige);
    return;
  }
  B(out, 'stone', x - 0.41, x + 0.41, z - 0.42, z + 0.42, 1.17, 1.49, red);
  const n = [5, 7, 9, 12][detail];
  const rings = [
    [1.47, 0.34],
    [1.85, 0.28],
    [4.91, 0.223],
    [5.24, 0.315],
    [5.63, 0.36],
  ];
  loft(
    out,
    'stone',
    rings.map(([y, r]) => radialRing(y, r, r, n, [x, z], Math.PI / 7)),
    red,
  );
  B(out, 'trim', x - 0.475, x + 0.475, z - 0.474, z + 0.474, 5.55, 5.96, beige);
  if (detail > 1) {
    prism(out, 'trim', x, z, 1.71, 1.89, 0.34, 0.28, n, beige);
    prism(out, 'trim', x, z, 4.82, 5.06, 0.235, 0.305, n, light);
  }
}
function arc(out, plane, u0, u1, detail) {
  const n = [4, 6, 8, 12][detail],
    mid = (u0 + u1) / 2,
    r = (u1 - u0) / 2;
  const hs = 5.285,
    top = 6.68;
  const path = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      a = 1 - 2 * t;
    const c = Math.pow(Math.max(0, 1 - a * a), 0.67);
    const scallop = detail > 1 ? 0.067 * Math.sin(9 * Math.PI * t) : 0;
    return [mid + r * a, hs + 1.06 * c + scallop];
  });
  for (let i = 1; i < path.length; i++) {
    const [a, y] = path[i - 1],
      [b, v] = path[i];
    const strip = [plane(b, v, 0), plane(a, y, 0), plane(a, top, 0), plane(b, top, 0)];
    quad(out, 'stone', strip, normalFor(...strip), red);
    if (detail > 0) {
      const under = [plane(a, y, 0), plane(b, v, 0), plane(b, v, -0.36), plane(a, y, -0.36)];
      quad(out, 'stone', under, normalFor(...under), cap);
    }
  }
  if (detail > 0)
    beamPath(
      out,
      'trim',
      path.map(([x, y]) => plane(x, y, 0.063)),
      0.142,
      0.15,
      beige,
    );
}

function arcade(out, detail) {
  const row = [-5.64, -2.12, 2.12, 5.64],
    side = [-4.72, 0, 4.72];
  for (const z of [-4.72, 4.72]) for (const x of row) column(out, x, z, detail);
  for (const x of [-5.64, 5.64]) column(out, x, 0, detail);
  for (const s of [-1, 1]) {
    const end = (u, y, d) => [s * u, y, s * (4.72 + d)];
    const wing = (u, y, d) => [s * (5.64 + d), y, -s * u];
    for (let i = 1; i < row.length; i++) arc(out, end, row[i - 1], row[i], detail);
    for (let i = 1; i < side.length; i++) arc(out, wing, side[i - 1], side[i], detail);
  }
  B(out, 'stone', -5.98, 5.98, -5.02, 5.02, 6.62, 7.05, red);
  B(out, 'trim', -6.37, 6.37, -5.38, 5.38, 7.02, 7.24, light);
  const silhouette = [
    [-6.08, -5.07],
    [-6.08, 5.07],
    [6.08, 5.07],
    [6.08, -5.07],
  ];
  if (detail > 0)
    for (const [i, [x, z]] of silhouette.entries()) {
      const [a, b] = silhouette[(i + 1) % silhouette.length],
        n = detail === 1 ? 8 : 13;
      for (let j = 0; j < n; j++) {
        const t = (j + 0.5) / n,
          p = x + (a - x) * t,
          q = z + (b - z) * t;
        B(out, 'trim', p - 0.11, p + 0.11, q - 0.12, q + 0.12, 6.46, 7.02, beige);
      }
    }
}

function dome(out, x, z, y, scale, detail, main = false) {
  const n = [8, 12, 18, 24][detail];
  const uplift = (y0, r) =>
    radialRing(y + y0 * scale, r * scale, r * scale, n, [x, z], Math.PI / 8);
  const levels = [
    [-0.02, 3.65],
    [0.44, 3.45],
    [0.82, 2.99],
    [1.36, 3.1],
    [1.96, 2.89],
    [2.65, 2.42],
    [3.3, 1.77],
    [3.94, 1.07],
    [4.21, 0.55],
    [4.35, 0.28],
  ];
  loft(
    out,
    'stone',
    levels.map(([y, r]) => uplift(y, r)),
    roof,
  );
  prism(
    out,
    'trim',
    x,
    z,
    y + 4.24 * scale,
    y + 4.64 * scale,
    0.55 * scale,
    0.29 * scale,
    [7, 8, 10, 12][detail],
    beige,
  );
  prism(
    out,
    'stone',
    x,
    z,
    y + 4.6 * scale,
    y + (main ? 5.18 : 5.06) * scale,
    0.27 * scale,
    0.07 * scale,
    [7, 8, 10, 12][detail],
    cap,
  );
  if (detail > 0) {
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * i) / 4,
        x0 = x + 2.95 * Math.cos(a) * scale,
        z0 = z + 2.95 * Math.sin(a) * scale;
      const x1 = x + 1.62 * Math.cos(a) * scale,
        z1 = z + 1.62 * Math.sin(a) * scale;
      beam(
        out,
        'trim',
        [x0, y + 1.83 * scale, z0],
        [x1, y + 3.43 * scale, z1],
        0.08 * scale,
        0.077 * scale,
        light,
      );
    }
  }
}

function shrine(out, detail) {
  B(out, 'stone', -2.2, 2.2, -2.12, 1.72, 1.21, 5.9, red);
  B(out, 'pale', -1.43, 1.43, 1.67, 1.91, 2.12, 4.83, ivory);
  B(out, 'dark', -0.68, 0.68, 1.91, 1.985, 2.21, 4.32, dark);
  for (const x of [-1.14, 1.14]) {
    B(out, 'pale', x - 0.14, x + 0.14, 1.85, 2.13, 2.06, 5.07, ivory);
  }
  if (detail > 0) {
    for (const z of [-1.31, -0.42, 0.48]) {
      B(out, 'pale', -2.28, -2.12, z - 0.12, z + 0.12, 2.72, 3.96, ivory);
      B(out, 'pale', 2.12, 2.28, z - 0.12, z + 0.12, 2.72, 3.96, ivory);
    }
  }
}
function build(out, detail) {
  socle(out, detail);
  shrine(out, detail);
  arcade(out, detail);
  loft(
    out,
    'stone',
    [
      chamferedRectangle(0, 7.22, 0, 12.8, 10.81, 0.38),
      chamferedRectangle(0, 8.57, 0, 9.18, 8.85, 0.48),
    ],
    red,
  );
  prism(out, 'trim', 0, 0, 8.54, 9.57, 3.15, 3.04, [8, 12, 16, 20][detail], beige);
  dome(out, 0, 0, 9.57, 1, detail, true);
  if (detail > 0)
    for (const x of [-4.35, 4.35])
      for (const z of [-3.64, 3.64]) dome(out, x, z, 8.16, 0.34, detail - 1, false);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
