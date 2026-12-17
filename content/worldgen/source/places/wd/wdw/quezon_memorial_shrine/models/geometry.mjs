/** Original medium-fi construction of the Ilustre memorial. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
  sphere,
  torus,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_marble', roughness: 0.76, metallic: 0 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  bronze: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.3 },
};
const pale = rgb('e0e2df');
const cream = rgb('d1d4d1');
const mold = rgb('b3bab9');
const relief = rgb('a9afad');
const dark = rgb('483f36');
const figure = rgb('cbba96');
const wreath = rgb('89764b');

// Near-equilateral sharp-corner triangle of OSM way 5137720 (55.6 m edge, 48.1 m deep), centred
// on the model origin. Stair toes sit 0.8 m beyond the mapped entrance blocks 563648115 and 563648114.
const corners = [[0, -32.07], [-27.8, 16.03], [27.8, 16.03]];
function podiumRing(y, scale) {
  return corners.flatMap(([x, z], i) => {
    const prev = corners[(i + 2) % 3];
    const next = corners[(i + 1) % 3];
    return [prev, next].map(([a, b]) => [scale * (x + (a - x) * 0.052), y, scale * (z + (b - z) * 0.052)]);
  });
}

function rotated(out, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const turn = ([x, y, z]) => [x * c + z * s, y, z * c - x * s];
  return {
    addQuad: (slot, ref, points, normal, uv, color) =>
      out.addQuad(slot, ref, points.map(turn), turn(normal), uv, color),
  };
}

function stairs(out, detail, toe, low, width) {
  const steps = [2, 5, 9, 15][detail];
  for (let i = 0; i < steps; i++) {
    const fraction = i / steps;
    const y = low + (3.68 - low) * ((i + 1) / steps);
    const front = toe - (toe - 15.73) * fraction;
    for (const [left, right] of [[-width, -1.52], [1.52, width]])
      box(out, 'concrete', [left, y - (3.68 - low) / steps - 0.025, 15.68], [right, y, front], i % 3 ? cream : pale);
  }
  box(out, 'stone', [-1.65, low - 0.4, 15.61], [1.65, low + 2.83, toe - 0.8], pale);
  box(out, 'bronze', [-0.92, low + 0.12, toe - 0.87], [0.92, low + 2.12, toe - 0.75], dark);
}

function reliefPanel(out, x, halfWidth, bottom, top, offset, color) {
  const wall = (y) => 16.03 - 0.26 * y + offset;
  const corners = [
    [x - halfWidth, bottom, wall(bottom)],
    [x + halfWidth, bottom, wall(bottom)],
    [x + halfWidth, top, wall(top)],
    [x - halfWidth, top, wall(top)],
  ];
  quad(out, 'stone', corners, normalFor(...corners.slice(0, 3)), color);
}

function buildShrine(out, detail) {
  loft(out, 'stone', [podiumRing(-2.6, 1), podiumRing(0.05, 1)], mold);
  loft(out, 'stone', [podiumRing(0.04, 1), podiumRing(3.45, 0.939), podiumRing(3.68, 0.961)], cream);
  if (detail) {
    for (const a of [0, -2 * Math.PI / 3, 2 * Math.PI / 3]) {
      const face = rotated(out, a);
      for (const x of [-19.6, -16.8, -14, 14, 16.8, 19.6]) {
        reliefPanel(face, x, 1.1, 0.63, 2.89, 0.09, relief);
        reliefPanel(face, x, 0.73, 0.97, 2.56, 0.12, cream);
      }
    }
  }
  stairs(out, detail, 22.83, 0.4, 12.7);
  stairs(rotated(out, -2 * Math.PI / 3), detail, 24.43, 0.82, 9.0);
  const chamber = (y, radius) => radialRing(y, radius, radius, 3, [0, 0], -Math.PI / 2);
  const rotunda = (y, radius) => radialRing(y, radius, radius, [10, 16, 24, 32][detail]);
  loft(out, 'stone', [rotunda(3.66, 6.45), rotunda(15.2, 5.66), rotunda(16, 5.2)], pale);
  box(out, 'bronze', [-0.7, 7.9, 5.8], [0.7, 11.03, 6.17], dark);
  loft(out, 'stone', [chamber(49.1, 2.3), chamber(54.5, 7.38), chamber(55.3, 7.38)], mold);
  loft(out, 'stone', [chamber(56.84, 7.09), chamber(59.4, 7.16)], cream);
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
