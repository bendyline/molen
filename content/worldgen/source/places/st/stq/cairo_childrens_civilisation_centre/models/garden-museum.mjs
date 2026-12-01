/** Heliopolis museum's pale drum, glazed dome and diagonal garden stair. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.82 },
  paving: { graph: 'stone_travertine', slot: 'foundation', metallic: 0, roughness: 0.85 },
  rim: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.59 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.86 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'blue geometric glass',
    slot: 'window',
    metallic: 0.18,
    roughness: 0.25,
  },
  garden: {
    localRef: 'palette:#ffffff',
    name: 'garden planting plane',
    slot: 'roof',
    metallic: 0,
    roughness: 0.99,
  },
};
const tau = 2 * Math.PI,
  cream = [0.72, 0.64, 0.51],
  pale = [0.83, 0.74, 0.6],
  sand = [0.53, 0.49, 0.41];
const glass = [0.14, 0.33, 0.42],
  dome = [0.15, 0.42, 0.57],
  frame = [0.49, 0.56, 0.56],
  moss = [0.3, 0.42, 0.22];
const tint = (color, f) => color.map((x) => x * f);
const at = (a, y, r) => [r * Math.sin(a), y, r * Math.cos(a)];
function face(out, name, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((n0, x, i) => n0 + x * dir[i], 0) >= 0 ? points : [...points].reverse();
  if (p.length === 3)
    out.addTriangle(
      name,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, name, p, normalFor(...p.slice(0, 3)), color);
}
function belt(out, key, a, b, y0, r0, y1, r1, color) {
  face(
    out,
    key,
    [at(a, y0, r0), at(b, y0, r0), at(b, y1, r1), at(a, y1, r1)],
    [Math.sin((a + b) / 2), 0, Math.cos((a + b) / 2)],
    color,
  );
}
function stair(out, steps, rails) {
  const point = (t, v, y) => [-10 + 16 * t + v, y, 36 - 17 * t];
  const width = 4.5;
  for (let i = 0; i < steps; i++) {
    const a = i / steps,
      b = (i + 1) / steps,
      y = 0.23 + (4.63 * (i + 1)) / steps;
    const p = point(a, -width, y),
      q = point(a, width, y),
      r = point(b, width, y),
      s = point(b, -width, y);
    const lo = y - 4.63 / steps;
    face(out, 'paving', [p, s, r, q], [0, 1, 0], tint(pale, 0.9 + 0.04 * (i % 3)));
    face(out, 'paving', [p, q, point(a, width, lo), point(a, -width, lo)], [0, 0, 1], sand);
    for (const side of [-1, 1]) {
      const x = side * width;
      face(
        out,
        'paving',
        [point(a, x, 0.16), point(b, x, 0.16), point(b, x, y), point(a, x, y)],
        [side, 0, 0],
        sand,
      );
      if (rails) {
        face(
          out,
          'glazing',
          [
            point(a, x, lo + 0.18),
            point(b, x, y + 0.18),
            point(b, x, y + 0.96),
            point(a, x, lo + 0.96),
          ],
          [side, 0, 0],
          tint(glass, 1.33),
        );
        face(
          out,
          'rim',
          [
            point(a, x, lo + 0.98),
            point(b, x, y + 0.98),
            point(b, x, y + 1.05),
            point(a, x, lo + 1.05),
          ],
          [side, 0, 0],
          frame,
        );
      }
    }
  }
  const p0 = point(1, -width, 4.86),
    p1 = point(1, width, 4.86),
    p2 = point(1.16, width, 4.86),
    p3 = point(1.16, -width, 4.86);
  face(out, 'paving', [p0, p1, p2, p3], [0, 1, 0], pale);
}
function build(out, sides, rows, mode) {
  const details = mode !== 'skyline';
  box(out, 'paving', [-32, 0, -23], [31, 0.23, 34], sand);
  const west = [
    [-33, -18],
    [-18, -23],
    [-9, -9],
    [-10, 13],
    [-16, 18],
    [-29, 11],
  ];
  const east = [
    [16, -23],
    [31, -14],
    [32, 8],
    [15, 14],
    [8, -8],
  ];
  prism(out, 'stone', west, 0.23, 8.9, cream);
  prism(out, 'stone', east, 0.23, 7.7, tint(cream, 0.97));
  prism(out, 'roof', west, 8.9, 9.27, pale);
  prism(out, 'roof', east, 7.7, 8.1, pale);
  for (const side of [-1, 1]) {
    const x = side * 21;
    box(out, 'paving', [x - 4.4, 0.23, 21], [x + 4.4, 0.59, 32], sand);
    box(out, 'garden', [x - 4.2, 0.59, 21.2], [x + 4.2, 0.64, 31.8], moss);
  }
  const domePoint = (a, p, lift = 0) =>
    at(a, 15.79 + 10.7 * Math.cos(p) + lift, 16.9 * Math.sin(p));
  const domeTop = [0, 26.49, 0];
  for (let i = 0; i < sides; i++) {
    const a = (i * tau) / sides,
      b = ((i + 1) * tau) / sides;
    const front = Math.cos((a + b) / 2) > 0.32;
    const shade = tint(cream, 0.96 + 0.024 * (i % 5));
    belt(out, 'stone', a, b, 0.23, 18.6, 1.35, 18.6, shade);
    belt(out, front ? 'glazing' : 'stone', a, b, 1.35, 18.48, 4.4, 18.35, front ? glass : shade);
    belt(out, 'stone', a, b, 4.4, 18.6, 5.48, 18.5, pale);
    belt(
      out,
      front ? 'glazing' : 'stone',
      a,
      b,
      5.48,
      18.4,
      8.8,
      18.4,
      front ? tint(glass, 0.88 + 0.06 * (i % 4)) : shade,
    );
    belt(out, 'stone', a, b, 8.8, 18.55, 15.11, 18.55, shade);
    belt(out, 'rim', a, b, 15.11, 18.55, 15.38, 18.66, frame);
    belt(out, 'stone', a, b, 15.38, 18.66, 15.79, 16.9, pale);
    if (details && front) {
      belt(out, 'rim', a, a + 0.004, 1.35, 18.54, 4.4, 18.41, frame);
      belt(out, 'rim', a, a + 0.004, 5.48, 18.47, 8.8, 18.47, frame);
    }
    const cap = Math.PI / (2 * rows);
    face(out, 'glazing', [domeTop, domePoint(a, cap), domePoint(b, cap)], [0, 1, 0], dome);
    for (let j = 1; j < rows; j++) {
      const q0 = j * cap,
        q1 = (j + 1) * cap;
      const rowTint = tint(dome, 0.88 + 0.041 * ((i * 5 + j * 7) % 7));
      face(
        out,
        'glazing',
        [domePoint(a, q0), domePoint(a, q1), domePoint(b, q1), domePoint(b, q0)],
        [0, 1, 0],
        rowTint,
      );
      if (details) {
        const p = (t, r) => domePoint(t, r, 0.045);
        face(
          out,
          'rim',
          [p(a, q0), p(a, q1), p(a + 0.004, q1), p(a + 0.004, q0)],
          [0, 1, 0],
          frame,
        );
        if (j % 2 === 1)
          face(
            out,
            'rim',
            [p(a, q0), p(b, q0), p(b, q0 + 0.007), p(a, q0 + 0.007)],
            [0, 1, 0],
            frame,
          );
      }
    }
  }
  stair(out, details ? 17 : 5, details);
  if (details) {
    for (let i = 0; i < 5; i++) {
      const x = -30 + i * 2.9;
      box(out, 'rim', [x, 0.23, 16], [x + 0.19, 3.05, 16.19], tint(sand, 0.79));
      box(out, 'rim', [x, 0.23, 20.8], [x + 0.19, 3.05, 20.99], tint(sand, 0.79));
      box(out, 'rim', [x - 0.08, 2.94, 15.83], [x + 0.27, 3.12, 21.17], tint(sand, 0.79));
    }
    box(out, 'rim', [-30, 3.09, 16.08], [-18.22, 3.25, 16.28], sand);
    box(out, 'rim', [-30, 3.09, 20.84], [-18.22, 3.25, 21.04], sand);
  }
}
export const buildSkyline = (out) => build(out, 20, 6, 'skyline');
export const buildDistrict = (out) => build(out, 37, 9, 'district');
export const buildMaster = (out) => build(out, 64, 15, 'master');
