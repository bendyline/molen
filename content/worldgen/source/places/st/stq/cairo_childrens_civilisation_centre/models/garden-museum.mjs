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
};
const tau = 2 * Math.PI,
  cream = [0.67, 0.60, 0.49],
  pale = [0.76, 0.72, 0.63],
  sand = [0.53, 0.49, 0.41];
const glass = [0.089, 0.19, 0.26],
  dome = [0.067, 0.19, 0.39],
  frame = [0.49, 0.56, 0.56],
  wood = [0.28, 0.106, 0.047];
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
  const point = (t, v, y) => [-11.5 + 0.45 * t + v, y, 38.7 - 13.65 * t];
  const width = 5.05;
  for (let i = 0; i < steps; i++) {
    const a = i / steps,
      b = (i + 1) / steps,
      y = 0.05 + (4.81 * (i + 1)) / steps;
    const p = point(a, -width, y),
      q = point(a, width, y),
      r = point(b, width, y),
      s = point(b, -width, y);
    const lo = y - 4.81 / steps;
    face(out, 'paving', [p, s, r, q], [0, 1, 0], tint(pale, 0.9 + 0.04 * (i % 3)));
    face(out, 'paving', [p, q, point(a, width, lo), point(a, -width, lo)], [0, 0, 1], sand);
    for (const side of [-1, 1]) {
      const x = side * width;
      face(
        out,
        'paving',
        [point(a, x, 0), point(b, x, 0), point(b, x, y), point(a, x, y)],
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
  deckChannel(out, point);
}
function deckChannel(out, point) {
  for (let row = 0; row < 5; row++) {
    const a = row / 5;
    const b = (row + 1) / 5 - 0.018;
    const height = (t) => 0.62 + 4.55 * t;
    face(out, 'glazing', [point(a, -1.38, height(a)), point(b, -1.38, height(b)),
      point(b, 1.38, height(b)), point(a, 1.38, height(a))], [0, 1, 0], dome);
  }
}

function forecourtFacade(out, detail) {
  // The independent stair opens onto the west terrace above the recessed lower entry.
  box(out, 'stone', [-25.3, -2.2, -0.8], [-16.7, 4.85, 28.2], cream);
  box(out, 'stone', [11.6, -2.2, -16.7], [21.6, 4.3, 24.8], cream);
  box(out, 'stone', [-13.4, -2.2, -19.9], [21.6, 4.56, 1.2], cream);
  box(out, 'paving', [-25.4, 4.54, 5], [22.2, 4.86, 28.5], pale);
  box(out, 'paving', [-3.9, -0.35, 18.55], [12.3, 0.34, 31.0], pale);
  box(out, 'glazing', [-3.2, 0.34, 20.25], [11.7, 4.23, 24.25], glass);
  box(out, 'glazing', [11.94, 1.12, 24.51], [21.45, 2.01, 24.91], glass);
  box(out, 'glazing', [11.94, 3.0, 24.51], [21.45, 3.91, 24.91], glass);
  box(out, 'glazing', [21.48, 1.12, -10.0], [21.66, 2.01, 24.55], glass);
  box(out, 'glazing', [21.48, 3.0, -10.0], [21.66, 3.91, 24.55], glass);
  box(out, 'glazing', [-13.9, 4.86, 18.23], [4.95, 7.3, 22.18], glass);
  if (!detail) return;
  for (const x of [-3.1, 0.55, 4.3, 8.05, 11.7]) {
    box(out, 'stone', [x - 0.15, 0.34, 26.65], [x + 0.15, 4.56, 27.02], pale);
    box(out, 'rim', [x - 0.045, 0.34, 24.26], [x + 0.045, 4.23, 24.35], frame);
  }
  for (const x of [-25.1, -20.5, -16.7]) {
    for (const z of [14.5, 21.3, 27.0])
      box(out, 'rim', [x, 4.86, z], [x + 0.16, 7.06, z + 0.16], wood);
    box(out, 'rim', [x, 7.04, 14.14], [x + 0.18, 7.27, 27.5], wood);
  }
  for (let i = 0; i < 9; i++) {
    const z = 14.35 + 1.58*i;
    box(out, 'rim', [-25.47, 7.22, z], [-16.1, 7.39, z + 0.14], wood);
  }
}
function build(out, sides, rows, mode) {
  const details = mode !== 'skyline';
  forecourtFacade(out, details);
  const support = Array.from({length: sides}, (_, i) => {
    const a = (i * tau) / sides;
    return [17.5*Math.sin(a),17.5*Math.cos(a)];
  });
  prism(out,'stone',support,-4,0.35,sand);
  const domePoint = (a, p, lift = 0) =>
    at(a, 11.77 + 7.3 * Math.cos(p) + lift, 15.56 * Math.sin(p));
  const domeTop = [0, 19.07, 0];
  for (let i = 0; i < sides; i++) {
    const a = (i * tau) / sides,
      b = ((i + 1) * tau) / sides;
    const front = Math.cos((a + b) / 2) > 0.32;
    const shade = tint(cream, 0.96 + 0.024 * (i % 5));
    belt(out, 'stone', a, b, 0.23, 17.48, 1.35, 17.58, shade);
    belt(out, front ? 'glazing' : 'stone', a, b, 1.35, 17.58, 4.4, 17.75, front ? glass : shade);
    belt(out, 'stone', a, b, 4.4, 17.75, 5.48, 17.83, pale);
    belt(
      out,
      'stone',
      a,
      b,
      5.48,
      17.83,
      8.8,
      18.62,
      shade,
    );
    belt(out, 'stone', a, b, 8.8, 18.62, 11.33, 19.03, shade);
    belt(out, 'stone', a, b, 11.33, 19.03, 11.62, 19.14, pale);
    belt(out, 'roof', a, b, 11.62, 19.14, 11.77, 15.56, pale);
    if (details && front) {
      belt(out, 'rim', a, a + 0.004, 1.35, 17.63, 4.4, 17.81, frame);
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
}
export const buildSkyline = (out) => build(out, 20, 6, 'skyline');
export const buildDistrict = (out) => build(out, 37, 9, 'district');
export const buildMaster = (out) => build(out, 64, 15, 'master');
