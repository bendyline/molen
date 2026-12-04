/** The new civic building's independent glazed eave and office enclosure. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: {
    localRef: 'palette:#ffffff',
    name: 'turquoise glazing',
    slot: 'window',
    metallic: 0.16,
    roughness: 0.24,
  },
  zinc: { graph: 'metal_painted', slot: 'roof', metallic: 0.2, roughness: 0.58 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.55 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.83 },
};
const facade = [0.11, 0.36, 0.38];
const soft = [0.22, 0.48, 0.47];
const trim = [0.39, 0.53, 0.51];
const dark = [0.23, 0.31, 0.31];
const pale = [0.55, 0.58, 0.55];
const stone = [0.48, 0.49, 0.46];
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const tint = (color, f) => color.map((x) => x * f);
const nudge = ([x, y, z], n) => [x, y, z + n];
const crestY = (u) => 38 + 23.5 * Math.max(0, Math.cos((u + 0.13) * 1.54)) + 1.7 * u;

function curtain(u, t) {
  const width = 42 + 7.2 * t;
  const offset = 3.9 * t;
  const bulb = Math.pow(t, 2.28);
  const lateralBend = 9.5 * u * u + 2.2 * u;
  return [
    u * width + offset,
    0.5 + (crestY(u) - 0.5) * t,
    14.5 + lateralBend + 38 * bulb - 9.6 * t,
  ];
}
function rearRidge(u) {
  return [u * 41, 45 + 8.5 * Math.max(0, 1 - u * u) - 1.7 * u, -24];
}
function panel(out, surface, points, direction, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const forward = n.reduce((sum, value, axis) => sum + value * direction[axis], 0) > 0;
  const vertices = forward ? points : [...points].reverse();
  quad(out, surface, vertices, normalFor(...vertices.slice(0, 3)), color);
}
function build(out, columns, floors, mode) {
  const edge = mode !== 'skyline';
  const face = (a, b, c, d) => [a, b, c, d];
  const crest = Array.from({ length: columns + 1 }, (_, i) => curtain((i * 2) / columns - 1, 1));
  const rear = Array.from({ length: columns + 1 }, (_, i) => rearRidge((i * 2) / columns - 1));
  box(out, 'base', [-43, 0, -31], [43, 0.78, 25.4], stone);
  for (let i = 0; i < columns; i++) {
    const u0 = (i * 2) / columns - 1;
    const u1 = ((i + 1) * 2) / columns - 1;
    for (let j = 0; j < floors; j++) {
      const t0 = j / floors,
        t1 = (j + 1) / floors;
      const [a, b, c, d] = [curtain(u0, t0), curtain(u1, t0), curtain(u1, t1), curtain(u0, t1)];
      const color = j >= floors - 3 ? soft : facade;
      panel(
        out,
        'glass',
        [a, b, c, d],
        [0, 0, 1],
        tint(color, 0.84 + 0.03 * ((i * 11 + j * 7) % 10)),
      );
      if (edge) {
        panel(
          out,
          'frame',
          [
            nudge(a, 0.075),
            nudge(lerp(a, b, 0.038), 0.075),
            nudge(lerp(d, c, 0.038), 0.075),
            nudge(d, 0.075),
          ],
          [0, 0, 1],
          trim,
        );
        panel(
          out,
          'frame',
          [
            nudge(a, 0.08),
            nudge(b, 0.08),
            nudge(lerp(b, c, 0.039), 0.08),
            nudge(lerp(a, d, 0.039), 0.08),
          ],
          [0, 0, 1],
          trim,
        );
      }
    }
    const a = crest[i],
      b = crest[i + 1],
      c = rear[i + 1],
      d = rear[i];
    const midA = lerp(a, d, 0.48);
    const midB = lerp(b, c, 0.48);
    panel(out, 'glass', face(a, b, midB, midA), [0, 1, 0], tint(soft, 0.84 + (i % 3) * 0.04));
    panel(out, 'zinc', face(midA, midB, c, d), [0, 1, 0], pale);
    if (edge)
      panel(
        out,
        'frame',
        [
          nudge(a, 0.1),
          nudge(b, 0.1),
          [b[0], b[1] - 0.25, b[2] + 0.1],
          [a[0], a[1] - 0.25, a[2] + 0.1],
        ],
        [0, 0, 1],
        pale,
      );
    for (let j = 0; j < floors; j++) {
      const lower = j / floors,
        upper = (j + 1) / floors;
      const startA = [d[0], 0.78 + lower * (d[1] - 0.78), d[2]],
        startB = [c[0], 0.78 + lower * (c[1] - 0.78), c[2]];
      const endA = [d[0], 0.78 + upper * (d[1] - 0.78), d[2]],
        endB = [c[0], 0.78 + upper * (c[1] - 0.78), c[2]];
      panel(
        out,
        'glass',
        [startA, startB, endB, endA],
        [0, 0, -1],
        tint(facade, 0.68 + 0.033 * ((i * 7 + j * 3) % 12)),
      );
      if (edge) {
        const points = [startA, startB, lerp(startB, endB, 0.12), lerp(startA, endA, 0.12)];
        panel(
          out,
          'frame',
          points.map((p) => nudge(p, -0.06)),
          [0, 0, -1],
          dark,
        );
      }
    }
  }
  for (const sign of [-1, 1]) {
    for (let j = 0; j < floors; j++) {
      const t0 = j / floors,
        t1 = (j + 1) / floors;
      const a = curtain(sign, t0),
        b = curtain(sign, t1);
      const [rx, ry, rz] = rearRidge(sign);
      const c = [rx, 0.78 + (ry - 0.78) * t1, rz],
        d = [rx, 0.78 + (ry - 0.78) * t0, rz];
      panel(out, 'glass', [a, b, c, d], [sign, 0, 0], tint(facade, 0.76 + 0.08 * (j % 3)));
      if (edge) {
        panel(
          out,
          'frame',
          [a, lerp(a, b, 0.055), lerp(d, c, 0.055), d].map(([x, y, z]) => [x + sign * 0.09, y, z]),
          [sign, 0, 0],
          trim,
        );
      }
    }
  }
}
export const buildSkyline = (out) => build(out, 12, 7, 'skyline');
export const buildDistrict = (out) => build(out, 22, 11, 'district');
export const buildMaster = (out) => build(out, 36, 13, 'master');
