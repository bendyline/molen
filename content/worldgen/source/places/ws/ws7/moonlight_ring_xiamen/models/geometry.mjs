/**
 * The Moonlight Ring in Xinglin Bay: a hollow glass body 36 m across, deepest between its two sharp
 * edges, with the opening off center so that the ring waxes from a thin side to a broad one like the
 * moon. The proportions were measured on two open photographs (see reference-rights/open-review.md).
 */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Laminated green glass',
    roughness: 0.42,
    metallic: 0.1,
  },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.15 },
};
const PANES = ['7c9d92', '84a498', '77988e', '8aa99d', '7fa095'].map(rgb);
const INNER = ['6f9086', '76978c', '6b8b82', '7b9b90', '729388'].map(rgb);
const EDGE = rgb('a9c2b6');
const SEAM = rgb('5d7b72');
const STRUT = rgb('c9d2cd');

const CENTER = 14; // of the 36 m circle, so that 32 m stand above the water
/** Shift of the opening against the outer circle, seen from the island: to the left and up. */
const SHIFT = [-3.5, 2.6];
/** Circles from the outer ridge over the edge into the opening: radius, depth, share of the shift. */
const OUTSIDE = [
  [18, 0, 0],
  [17.5, 2, 0.06],
  [16.35, 3.6, 0.22],
  [14.6, 4.8, 0.47],
];
const INSIDE = [
  [14.6, 4.8, 0.47],
  [12.35, 2.75, 0.76],
  [10.6, 0, 1],
];

const at = ([radius, depth, share], angle, side, lift = 0) => [
  SHIFT[0] * share + (radius + lift) * Math.cos(angle),
  CENTER + SHIFT[1] * share + (radius + lift) * Math.sin(angle),
  depth * side,
];
/** A pane between two circles, turned toward `toward`. */
function pane(out, points, toward, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const flip = n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0;
  const p = flip ? [...points].reverse() : points;
  quad(out, 'glass', p, normalFor(p[0], p[1], p[2]), color);
}
function shell(out, circles, count, outer, seams) {
  const tones = outer ? PANES : INNER;
  for (const side of [-1, 1])
    for (let j = 1; j < circles.length; j++)
      for (let i = 0; i < count; i++) {
        const a = (2 * Math.PI * i) / count;
        const b = (2 * Math.PI * (i + 1)) / count;
        const mid = (a + b) / 2;
        const away = outer ? 1 : -1;
        const toward = [Math.cos(mid) * away, Math.sin(mid) * away, 0.35 * side];
        pane(
          out,
          [
            at(circles[j - 1], a, side),
            at(circles[j - 1], b, side),
            at(circles[j], b, side),
            at(circles[j], a, side),
          ],
          toward,
          tones[(i * 3 + j * 2 + (side > 0 ? 1 : 0) + ((i * i) % 7)) % tones.length],
        );
        if (!seams) continue;
        const lift = 0.02 * away;
        if (i % seams === 0)
          beam(
            out,
            'frame',
            at(circles[j - 1], a, side, lift),
            at(circles[j], a, side, lift),
            0.09,
            0.05,
            SEAM,
          );
        if (j < circles.length - 1)
          beam(
            out,
            'frame',
            at(circles[j], a, side, lift),
            at(circles[j], b, side, lift),
            0.09,
            0.05,
            SEAM,
          );
      }
}
/** The pale edge where the outside meets the inside. */
function rims(out, count, width) {
  for (const side of [-1, 1])
    for (let i = 0; i < count; i++)
      beam(
        out,
        'frame',
        at(OUTSIDE.at(-1), (2 * Math.PI * i) / count, side),
        at(OUTSIDE.at(-1), (2 * Math.PI * (i + 1)) / count, side),
        width,
        width,
        EDGE,
      );
}
/** Three pairs of struts on either side hold the ring over its piles. */
function struts(out, width) {
  for (const side of [-1, 1])
    for (const [x, y, left, right] of [
      [-7.6, 1.9, -10.6, -6.6],
      [-1.8, 0.7, -3.8, 0.6],
      [4.4, 1.9, 3, 8.2],
    ])
      for (const foot of [left, right])
        beam(out, 'frame', [x, y, side * 4.55], [foot, -3.4, side * 6.2], width, width, STRUT);
}
function ring(out, count, { far = false, seams = 0 } = {}) {
  const pick = (circles) => (far ? [circles[0], circles.at(-1)] : circles);
  shell(out, far ? [OUTSIDE[0], OUTSIDE[2], OUTSIDE[3]] : OUTSIDE, count, true, seams);
  shell(out, pick(INSIDE), count, false, seams);
  if (!far) rims(out, count, 0.3);
  struts(out, far ? 0.6 : 0.42);
}
export const buildSkyline = (out) => ring(out, 32, { far: true });
export const buildDistrict = (out) => ring(out, 64);
export const buildStreet = (out) => ring(out, 96, { seams: 4 });
export const buildCloseup = (out) => ring(out, 96, { seams: 2 });
