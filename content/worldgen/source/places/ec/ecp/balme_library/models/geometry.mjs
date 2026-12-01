/** The original Legon library, arched tower entrance and hipped clay roof ranges. */
import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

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
  box(out, 'wall', [-6.35, 0.7, 6.5], [6.35, 20.21, 13.66], warm);
  box(out, 'wall', [-6.36, 0.39, 13.62], [-2.84, 8.83, 16.4], pale);
  box(out, 'wall', [2.84, 0.39, 13.62], [6.36, 8.83, 16.4], pale);
  box(out, 'wall', [-6.35, 6.73, 13.62], [6.35, 20.85, 16.4], warm);
  box(out, 'trim', [-6.65, 20.47, 6.18], [6.65, 21.18, 16.77], pale);
  aperture(out, 0, 16.52, 0.71, 5.63, 6.2, detail, true);
  aperture(out, 0, 16.42, 9.05, 2.36, 4.13, detail);
  box(out, 'trim', [-6.61, 7.02, 16.27], [6.61, 7.31, 16.63], stone);
  box(out, 'trim', [-5.36, 0.06, 16.32], [5.36, 0.45, 18.22], stone);
  box(out, 'trim', [-4.48, 0.44, 16.3], [4.48, 0.72, 17.42], pale);
  hip(out, 0, 11.48, 21.18, 6.8, 5.71, 3.49, red);
  loft(
    out,
    'metal',
    [radialRing(24.45, 0.29, 0.29, 6, [0, 11.48]), radialRing(25.8, 0.055, 0.055, 6, [0, 11.48])],
    dark,
  );
  clocks(out, detail, 16.45);
}
function wings(out, detail) {
  for (const sign of [-1, 1]) {
    const x = sign * 20.5;
    box(out, 'wall', [x - 15.3, -0.34, -13.3], [x + 15.3, 9.42, 10.68], warm);
    box(out, 'trim', [x - 15.7, 9.18, -13.7], [x + 15.7, 9.54, 11.04], pale);
    hip(out, x, -1.4, 9.52, 15.98, 12.6, 4.17, roof);
    const center = sign * 42;
    box(out, 'wall', [center - 7.4, -0.32, -20.1], [center + 7.4, 6.96, 7.82], warm);
    hip(out, center, -6.14, 6.92, 8.15, 14.7, 3.38, red);
    box(out, 'trim', [x - 15.4, 0, 9.91], [x + 15.4, 0.53, 11.46], stone);
    const repeat = [4, 6, 8, 8][detail];
    for (let i = 0; i < repeat; i++) {
      const b = x - 13.52 + (27.04 * i) / (repeat - 1);
      aperture(out, b, 10.7, 0.75, 2.05, 4.06, detail);
      box(out, 'glass', [b - 1.06, 6.19, 10.675], [b + 1.06, 8.54, 10.764], glass);
      if (detail > 1) {
        box(out, 'trim', [b - 1.27, 5.96, 10.65], [b + 1.27, 6.15, 10.83], pale);
        box(out, 'metal', [b - 0.045, 6.17, 10.76], [b + 0.045, 8.54, 10.803], dark);
      }
    }
    if (detail) {
      const endX = center + sign * 7.4;
      for (let i = 0; i < 6; i++) {
        const z = -17.76 + i * 4.15;
        box(out, 'glass', [endX - 0.08, 1.0, z - 1.15], [endX + 0.08, 5.28, z + 1.15], shade);
      }
    }
  }
  box(out, 'wall', [-12, -0.32, -15.21], [12, 10.85, 6.82], warm);
  hip(out, 0, -4.29, 10.82, 12.4, 11.5, 4.75, red);
  if (detail) {
    for (let ix = -5; ix <= 5; ix++) {
      if (Math.abs(ix) < 3) {
        box(out, 'glass', [ix * 4 - 0.8, 2.2, -15.24], [ix * 4 + 0.8, 7.71, -15.17], shade);
      } else {
        box(out, 'glass', [ix * 4 - 0.8, 2.2, -13.35], [ix * 4 + 0.8, 7.71, -13.24], shade);
      }
    }
  }
}
function library(out, detail) {
  wings(out, detail);
  mainEntry(out, detail);
}
export const buildSkyline = (out) => library(out, 0);
export const buildDistrict = (out) => library(out, 1);
export const buildStreet = (out) => library(out, 2);
export const buildCloseup = (out) => library(out, 3);
