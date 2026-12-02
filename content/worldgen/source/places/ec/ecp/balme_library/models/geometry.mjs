/** The original Legon library, arched tower entrance and hipped clay roof ranges. */
import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.75 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.82 },
  glass: {
    slot: 'window',
    localRef: 'palette:#717872',
    name: 'Set-back shaded openings',
    roughness: 0.65,
  },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.66 },
};
const warm = rgb('ddd9ca'),
  pale = rgb('e7e3d8'),
  stone = rgb('b6b2a4');
const roof = rgb('a95e4e'),
  red = rgb('985947'),
  shade = rgb('676c66'),
  glass = rgb('81918b');
const dark = rgb('4b4a43');
function rectangle(x, y, z, w, d) {
  return [
    [x - w, y, z - d],
    [x - w, y, z + d],
    [x + w, y, z + d],
    [x + w, y, z - d],
  ];
}
function hip(out, x, z, y, w, d, rise, tint) {
  const wRidge = Math.max(0.24, w - d * 0.84);
  const dRidge = Math.max(0.24, d - w * 0.84);
  loft(
    out,
    'roof',
    [
      rectangle(x, y, z, w, d),
      rectangle(x, y + 0.2, z, w, d),
      rectangle(x, y + rise, z, wRidge, dRidge),
    ],
    tint,
  );
}
function aperture(out, x, z, y, w, height, detail, entry = false) {
  const step = [4, 6, 10, 14][detail];
  const r = w / 2,
    shoulder = y + height - r * 0.71;
  const arch = (a, m, zo) => [
    x + (r + m) * Math.cos(a),
    shoulder + (r * 0.71 + m) * Math.sin(a),
    zo,
  ];
  const inset = z - (entry ? 0.8 : 0.01);
  const p = [
    [x - r, y, inset],
    [x + r, y, inset],
    [x + r, shoulder, inset],
  ];
  for (let i = 1; i <= step; i++) p.push(arch((i * Math.PI) / step, 0, inset));
  out.addConvexPolygon('glass', 'palette:#ffffff', p, [0, 0, 1], (q) => q.slice(0, 2), shade);
  if (entry || detail)
    for (let i = 0; i < step; i++) {
      const a = (i * Math.PI) / step,
        b = ((i + 1) * Math.PI) / step;
      quad(
        out,
        'trim',
        [arch(a, 0, z), arch(a, 0.21, z), arch(b, 0.21, z), arch(b, 0, z)],
        [0, 0, 1],
        pale,
      );
    }
  if (entry || detail)
    for (const sign of [-1, 1])
      box(
        out,
        'trim',
        [x + sign * r - 0.095, y, z - 0.17],
        [x + sign * r + 0.095, shoulder, z + 0.06],
        pale,
      );
  if (detail > 1) {
    box(
      out,
      'metal',
      [x - 0.045, y + 0.12, inset + 0.03],
      [x + 0.045, shoulder, inset + 0.095],
      dark,
    );
    box(
      out,
      'metal',
      [x - r, shoulder - 0.048, inset + 0.03],
      [x + r, shoulder + 0.048, inset + 0.095],
      dark,
    );
  }
}
function clocks(out, detail, z) {
  const cy = 19.25,
    n = [8, 12, 20, 26][detail];
  for (const [r, d, tint] of [
    [0.94, z, dark],
    [0.76, z + 0.013, pale],
  ]) {
    const face = radialRing(0, r, r, n);
    out.addConvexPolygon(
      'trim',
      'palette:#ffffff',
      face.map(([x, , y]) => [x, cy - y, d]),
      [0, 0, 1],
      (p) => p.slice(0, 2),
      tint,
    );
  }
  if (detail) {
    beam(out, 'metal', [0, cy, z + 0.027], [0.41, cy + 0.31, z + 0.027], 0.05, 0.025, dark);
    beam(out, 'metal', [0, cy, z + 0.028], [-0.29, cy + 0.24, z + 0.028], 0.067, 0.025, dark);
  }
  if (detail > 1)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        sa = Math.sin(a),
        ca = Math.cos(a);
      beam(
        out,
        'metal',
        [0.59 * sa, cy + 0.59 * ca, z + 0.02],
        [0.67 * sa, cy + 0.67 * ca, z + 0.02],
        0.033,
        0.018,
        dark,
      );
    }
}
function mainEntry(out, detail) {
  box(out, 'wall', [-6.35, 0.7, 7.05], [6.35, 20.21, 13.66], warm);
  box(out, 'wall', [-6.36, 0.39, 13.62], [-2.84, 8.83, 16.4], pale);
  box(out, 'wall', [2.84, 0.39, 13.62], [6.36, 8.83, 16.4], pale);
  box(out, 'wall', [-6.35, 6.73, 13.62], [6.35, 20.85, 16.4], warm);
  box(out, 'trim', [-6.65, 20.47, 7.01], [6.65, 21.18, 16.77], pale);
  aperture(out, 0, 16.52, 0.71, 5.63, 6.2, detail, true);
  aperture(out, 0, 16.42, 9.05, 2.36, 4.13, detail);
  box(out, 'trim', [-6.61, 7.02, 16.27], [6.61, 7.31, 16.63], stone);
  box(out, 'trim', [-5.36, site.entryApronBottom, 16.32], [5.36, site.entryTread, 20], stone);
  box(out, 'trim', [-5.01, site.entryTread, 16.32], [5.01, 0.17, 18.85], pale);
  box(out, 'trim', [-4.81, 0.17, 16.32], [4.81, 0.45, 18.03], stone);
  box(out, 'trim', [-4.48, 0.44, 16.3], [4.48, 0.72, 17.42], pale);
  hip(out, 0, 11.82, 21.18, 6.8, 4.77, 3.49, red);
  loft(
    out,
    'metal',
    [radialRing(24.45, 0.29, 0.29, 6, [0, 11.82]), radialRing(25.8, 0.055, 0.055, 6, [0, 11.82])],
    dark,
  );
  clocks(out, detail, 16.45);
}
const eaveHeight = 8.35;
const glazedBay = (out, point, normal, first, last, low, high, detail, darkGlass) => {
  const panel = (slot, a, b, lo, hi, lift, color) =>
    quad(
      out,
      slot,
      [point(a, lo, lift), point(b, lo, lift), point(b, hi, lift), point(a, hi, lift)],
      normal,
      color,
    );
  panel('glass', first, last, low, high, 0.022, darkGlass ? shade : glass);
  if (detail > 1) {
    const center = (first + last) / 2;
    panel('trim', first - 0.12, last + 0.12, low - 0.13, low, 0.06, stone);
    panel('metal', center - 0.055, center + 0.055, low, high, 0.042, dark);
  }
};

function roofRanges(out) {
  const { vertices, indices } = site.roofDeck;
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices.slice(i, i + 3).map((index) => {
      const [x, z] = vertices[index];
      return [x, eaveHeight, z];
    });
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      [0, 1, 0],
      points.map(([x, , z]) => [x, z]),
      red,
    );
  }
  for (const [x0, x1, z0, z1, rise] of site.roofs) {
    hip(
      out,
      (x0 + x1) / 2,
      (z0 + z1) / 2,
      eaveHeight + 0.02,
      (x1 - x0) / 2,
      (z1 - z0) / 2,
      rise,
      roof,
    );
  }
}

function facade(out, a, b, inner, portal, detail) {
  const x = b[0] - a[0],
    z = b[1] - a[1],
    length = Math.hypot(x, z);
  if (length < 4.25) return;
  const normal = [z / length, 0, -x / length];
  const point = (t, y, lift) => [
    a[0] + x * t + normal[0] * lift,
    y,
    a[1] + z * t + normal[2] * lift,
  ];
  const count = Math.max(1, Math.floor(length / [7.8, 5.2, 4.1, 3.8][detail]));
  const width = [0.24, 0.28, 0.31, 0.31][detail] / count;
  for (let i = 0; i < count; i++) {
    const at = (i + 0.5) / count;
    if (portal && Math.abs(point(at, 0, 0)[0]) < 7.1) continue;
    glazedBay(out, point, normal, at - width, at + width, 4.82, 7.16, detail, !inner);
    if (detail > 0) glazedBay(out, point, normal, at - width, at + width, 1.12, 3.6, detail, inner);
  }
}

function library(out, detail) {
  roofRanges(out);
  const spans = detail ? site.walls : site.coarseWalls;
  for (const { a, b, portal } of spans) {
    const dx = b[0] - a[0],
      dz = b[2] - a[2],
      length = Math.hypot(dx, dz);
    const normal = [dz / length, 0, -dx / length];
    const edge = ([x, , z], y) => [x, y, z];
    const aBase = portal ? edge(a, 6.42) : a;
    const bBase = portal ? edge(b, 6.42) : b;
    quad(out, 'wall', [aBase, bBase, edge(b, eaveHeight), edge(a, eaveHeight)], normal, warm);
  }
  for (const { a, b, inner, portal } of site.edges) facade(out, a, b, inner, portal, detail);
  mainEntry(out, detail);
}
export const buildSkyline = (out) => library(out, 0);
export const buildDistrict = (out) => library(out, 1);
export const buildStreet = (out) => library(out, 2);
export const buildCloseup = (out) => library(out, 3);
