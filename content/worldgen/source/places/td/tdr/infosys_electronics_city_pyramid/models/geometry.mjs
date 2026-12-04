/** Original geometric reconstruction of the Electronics City glass pyramid. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.82 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.45, roughness: 0.53 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque blue-silver pyramid facets',
    roughness: 0.32,
    metallic: 0.45,
  },
};
const footing = rgb('a5a69a');
const rim = rgb('c8c7b5');
const dark = rgb('3c5159');
const trim = rgb('8b9997');
const reflected = rgb('67848a');
const stone = rgb('a9a79b');
const glass = ['7192a3', '5d8197', '537489', '839fab', '597d90', '93acb4', '678999', '638091'].map(
  rgb,
);

function sidePoint(side, x, y, z) {
  if (side === 0) return [x, y, z];
  if (side === 1) return [z, y, -x];
  if (side === 2) return [-x, y, -z];
  return [-z, y, x];
}

function triangle(out, pts, tint) {
  out.addTriangle(
    'glass',
    'palette:#ffffff',
    pts,
    normalFor(...pts),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}

function glazing(out, detail) {
  const segments = [5, 9, 14, 19][detail];
  const half = 17.9,
    base = 0.51,
    top = 22;
  for (const side of [0, 1, 2, 3]) {
    const p = (i, j, offset = 0) => {
      const u = i / segments,
        v = j / segments;
      return sidePoint(
        side,
        half * (2 * u + v - 1),
        base + (top - base) * v,
        half * (1 - v) + offset * (1 - v),
      );
    };
    for (let row = 0; row < segments; row++) {
      for (let col = 0; col < segments - row; col++) {
        const a = p(col, row),
          b = p(col + 1, row),
          c = p(col, row + 1);
        triangle(out, [a, b, c], glass[(side * 2 + col * 3 + row * 2) % glass.length]);
        if (col + 1 < segments - row) {
          const d = p(col + 1, row + 1);
          triangle(out, [b, d, c], glass[(side * 2 + col * 3 + row * 2 + 1) % glass.length]);
          if (detail === 3 && row % 2 === 0 && col % 2 === 0)
            beam(out, 'steel', p(col + 1, row, 0.035), p(col, row + 1, 0.035), 0.055, 0.045, trim);
        }
      }
      const frequency = detail === 3 ? 3 : 4;
      if (detail && row > 0 && row % frequency === 0)
        beam(out, 'steel', p(0, row, 0.075), p(segments - row, row, 0.075), 0.15, 0.11, trim);
    }
    beam(out, 'steel', p(0, 0, 0.017), p(0, segments, 0.017), 0.29, 0.24, trim);
    beam(out, 'steel', p(0, 0, 0.009), p(segments, 0, 0.009), 0.31, 0.22, dark);
  }
}

function buildPyramid(out, detail) {
  box(out, 'stone', [-18.08, -0.49, -18.08], [18.08, 0.52, 18.08], footing);
  glazing(out, detail);
  box(out, 'steel', [-5.43, 0.35, 13.4], [5.43, 3.31, 18.96], dark);
  box(out, 'glass', [-4.33, 0.58, 18.95], [4.33, 2.93, 19.11], reflected);
  box(out, 'steel', [-5.81, 3.16, 14.22], [5.81, 3.45, 19.85], trim);
  for (const x of detail ? [-4.35, -2.9, -1.45, 0, 1.45, 2.9, 4.35] : [-4.35, 0, 4.35])
    beam(out, 'steel', [x, 0.56, 19.13], [x, 2.94, 19.13], 0.085, 0.12, dark);
  for (const side of [-1, 1]) {
    const x = side * 11.6;
    box(out, 'stone', [x - 6.9, -0.2, 18], [x + 6.9, 0.37, 28.91], rim);
    box(out, 'glass', [x - 6.54, 0.35, 18.19], [x + 6.54, 0.405, 28.54], reflected);
    for (const c of [x - 6.72, x + 6.72])
      beam(out, 'stone', [c, 0.45, 18.13], [c, 0.45, 28.73], 0.22, 0.24, stone);
  }
  box(out, 'stone', [-4.83, -0.34, 18.46], [4.83, 0.54, 29.9], stone);
  box(out, 'stone', [-4.62, -0.11, 29.84], [4.62, 0.27, 31.15], rim);
}

export const buildSkyline = (out) => buildPyramid(out, 0);
export const buildDistrict = (out) => buildPyramid(out, 1);
export const buildStreet = (out) => buildPyramid(out, 2);
export const buildCloseup = (out) => buildPyramid(out, 3);
