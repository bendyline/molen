/** Original medium-fi construction of the Ilustre memorial. */
import {
  beam,
  chamferedRectangle,
  loft,
  radialRing,
  sphere,
  torus,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.76, metallic: 0 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  bronze: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.3 },
};
const pale = rgb('e1dbcc');
const cream = rgb('d9d3c3');
const mold = rgb('b8b3a6');
const relief = rgb('a39988');
const dark = rgb('483f36');
const figure = rgb('cbba96');
const wreath = rgb('89764b');

function terrace(out, y0, y1, radius, sides, color) {
  loft(
    out,
    'concrete',
    [radialRing(y0, radius, radius, sides), radialRing(y1, radius, radius, sides)],
    color,
  );
}

function buildShrine(out, detail) {
  const n = [16, 32, 48, 64][detail];
  const treads = [3, 7, 11, 16][detail];
  terrace(out, -0.7, 0.35, 23, n, mold);
  for (let i = 0; i < treads; i++) {
    const radius = 20.8 - (i * 5.45) / treads;
    terrace(
      out,
      0.3 + (2.6 * i) / treads,
      0.35 + (2.6 * (i + 1)) / treads,
      radius,
      n,
      i % 3 ? cream : pale,
    );
  }
  const chamber = (y, radius) => radialRing(y, radius, radius, 3, [0, 0], -Math.PI / 2);
  loft(out, 'stone', [chamber(2.75, 12.5), chamber(9.1, 11.85), chamber(9.95, 12.5)], cream);
  loft(out, 'stone', [chamber(9.93, 12.5), chamber(10.32, 12.5)], mold);
  box(out, 'bronze', [-2.2, 2.92, 5.85], [2.2, 7.15, 6.36], dark);
  box(out, 'stone', [-2.4, 7.15, 5.91], [2.4, 7.5, 6.36], pale);
  if (detail) {
    for (const x of [-5.7, -4.3, 4.3, 5.7]) {
      box(out, 'stone', [x - 0.56, 4.15, 5.76], [x + 0.56, 6.7, 6.24], relief);
      if (detail === 3) {
        for (let i = 0; i < 3; i++) {
          const p = x + 0.22 * (i - 1);
          beam(out, 'stone', [p, 4.47, 6.24], [p + 0.06, 6.24, 6.25], 0.12, 0.11, mold);
        }
      }
    }
  }
  for (let leg = 0; leg < 3; leg++) {
    const a = -Math.PI / 2 + (Math.PI * 2 * leg) / 3;
    const inward = [Math.cos(a), Math.sin(a)];
    const right = [inward[1], -inward[0]];
    const map = (x, y, z) => [x * right[0] + z * inward[0], y, x * right[1] + z * inward[1]];
    const shaft = (y, d, w, th) =>
      chamferedRectangle(0, y, d, w, th, 0.63).map(([x, y, z]) => map(x, y, z));
    loft(
      out,
      'stone',
      [
        shaft(2.7, 10.3, 6.0, 5.25),
        shaft(8.8, 10.24, 5.95, 5.0),
        shaft(52.4, 7.25, 3.32, 3.75),
        shaft(64.1, 6.94, 2.27, 2.78),
        shaft(66, 6.72, 0.83, 1.07),
      ],
      pale,
    );
    loft(out, 'stone', [shaft(3.0, 10.35, 6.5, 5.58), shaft(4.1, 10.32, 6.5, 5.58)], mold);
    if (detail) {
      for (const x of [-1.7, 1.7]) {
        beam(out, 'stone', map(x, 7.1, 12.71), map(x * 0.54, 51.8, 9.11), 0.27, 0.2, cream);
      }
    }
    const p = (x, y, d) => map(x, y, 9.25 + d);
    beam(out, 'stone', p(0, 53.2, 0.15), p(0, 62.25, 0.03), 1.33, 1.44, figure);
    beam(out, 'stone', p(0, 53.25, 0.13), p(0, 56.9, 0.27), 2.25, 1.64, figure);
    sphere(
      out,
      'stone',
      p(0, 62.65, 0.12),
      [0.57, 0.82, 0.62],
      figure,
      detail ? 10 : 6,
      detail ? 6 : 3,
    );
    for (const sign of [-1, 1]) {
      beam(
        out,
        'stone',
        p(sign * 0.43, 59.2, 0.1),
        p(sign * 1.93, 64.7, -0.35),
        0.87,
        0.68,
        figure,
      );
      beam(
        out,
        'stone',
        p(sign * 1.63, 64.01, -0.31),
        p(sign * 2.29, 65.45, -0.52),
        0.48,
        0.44,
        figure,
      );
      beam(
        out,
        'stone',
        p(sign * 0.56, 61.32, 0.35),
        p(sign * 0.58, 58.74, 0.82),
        0.39,
        0.43,
        figure,
      );
      if (detail >= 2) {
        for (let i = 0; i < 4; i++) {
          beam(
            out,
            'stone',
            p(sign * (0.69 + i * 0.25), 60.1 + i * 0.7, 0.36),
            p(sign * (1.07 + i * 0.26), 61.11 + i * 0.94, 0.18),
            0.22,
            0.19,
            cream,
          );
        }
      }
    }
    if (detail) {
      const wrap = {
        addTriangle: (slot, ref, points, normal, uvs, color) =>
          out.addTriangle(
            slot,
            ref,
            points.map(([x, y, z]) => p(x, y, z)),
            map(...normal),
            uvs,
            color,
          ),
        addQuad: (slot, ref, points, normal, uvs, color) =>
          out.addQuad(
            slot,
            ref,
            points.map(([x, y, z]) => p(x, y, z)),
            map(...normal),
            uvs,
            color,
          ),
      };
      torus(wrap, 'bronze', [0, 58.47, 0.92], 0.64, 0.11, wreath, detail * 4 + 6, 5);
    }
  }
}

export const buildSkyline = (out) => buildShrine(out, 0);
export const buildDistrict = (out) => buildShrine(out, 1);
export const buildStreet = (out) => buildShrine(out, 2);
export const buildCloseup = (out) => buildShrine(out, 3);
