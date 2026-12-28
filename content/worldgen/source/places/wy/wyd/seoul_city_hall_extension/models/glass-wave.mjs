/** The new civic building's independent glazed eave and office enclosure. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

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
const facade = [0.076, 0.151, 0.184];
const soft = [0.134, 0.232, 0.263];
const trim = [0.296, 0.368, 0.38];
const dark = [0.23, 0.31, 0.31];
const pale = [0.55, 0.58, 0.55];
const stone = [0.48, 0.49, 0.46];
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const tint = (color, f) => color.map((x) => x * f);
const nudge = ([x, y, z], n) => [x, y, z + n];
const crestY = (u) => 46.4 + 1.3 * u * u - 1.4 * u;
const frontAtGrade = (u) => 10.8 + 7.3 * Math.exp(-((u - 0.26) ** 2) / 0.23) - 1.8 * u;
const portalGlass = [0.11, 0.16, 0.18];
const silver = [0.68, 0.69, 0.68];

function curtain(u, t) {
  const width = 48.8 + 3.4 * t;
  const bulb = Math.pow(t, 3.1);
  const ground = frontAtGrade(u);
  return [
    u * width,
    0.16 + (crestY(u) - 0.16) * t,
    ground + (24.1 - ground) * bulb - 2.6 * t * (1 - t),
  ];
}
function rearRidge(u) {
  return [u * 52.4, 45.3 + 0.8 * (1 - u * u), -24.05];
}
function panel(out, surface, points, direction, color) {
  const n = normalFor(points[0], points[1], points[2]);
  const forward = n.reduce((sum, value, axis) => sum + value * direction[axis], 0) > 0;
  const vertices = forward ? points : [...points].reverse();
  quad(out, surface, vertices, normalFor(...vertices.slice(0, 3)), color);
}

function doors(out) {
  // Plaza arrival on the low south forecourt and the higher west sidewalk.
  box(out, 'base', [5.15, 0, 15.1], [12.63, 0.38, 25.05], stone);
  box(out, 'glass', [5.43, 0.38, 16.3], [12.35, 3.62, 19.05], portalGlass);
  box(out, 'frame', [5.29, 3.6, 16.3], [12.49, 3.8, 19.18], silver);
  for (const x of [5.43, 7.72, 10.04, 12.35])
    box(out, 'frame', [x - 0.045, 0.38, 19.08], [x + 0.045, 3.61, 19.15], silver);
  box(out, 'base', [-53.2, 0, -2.16], [-47.72, 7.32, 4.1], stone);
  box(out, 'glass', [-52.88, 7.32, -1.99], [-47.86, 10.42, 3.96], portalGlass);
  box(out, 'frame', [-53.12, 10.39, -2.06], [-47.91, 10.58, 4.03], silver);
  for (const z of [-1.99, -0.02, 1.97, 3.96])
    box(out, 'frame', [-52.98, 7.32, z - 0.046], [-52.86, 10.42, z + 0.046], silver);
}

function roofPenthouses(out, edge) {
  for (const [left, right, front, height] of [
    [-48.8, -31.3, -3.0, 50.8],
    [-29.3, -10.8, 12.6, 51.15],
    [-8.0, 17.8, 14.9, 50.65],
    [22.4, 47.8, 14.1, 49.9],
  ]) {
    // The skylight stands 3 cm proud of its roof, and reaches the published height.
    const roof = edge ? height - 0.03 : height;
    box(out, 'zinc', [left, 44.8, -22.55], [right, roof, front], pale);
    if (!edge) continue;
    box(
      out,
      'frame',
      [left + 0.45, height - 0.6, front],
      [right - 0.45, height - 0.18, front + 0.12],
      dark,
    );
    const x = left + (right - left) * 0.62;
    box(out, 'glass', [x - 2.5, roof - 0.006, -21.7], [x + 2.5, height, front - 1.6], facade);
  }
}

function build(out, columns, floors, mode) {
  const edge = mode !== 'skyline';
  const face = (a, b, c, d) => [a, b, c, d];
  const crest = Array.from({ length: columns + 1 }, (_, i) => curtain((i * 2) / columns - 1, 1));
  const rear = Array.from({ length: columns + 1 }, (_, i) => rearRidge((i * 2) / columns - 1));
  box(out, 'base', [-52.39, 0, -24.05], [52.39, 0.16, 6.9], stone);
  roofPenthouses(out, edge);
  doors(out);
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
        const diagonal = (i + j) % 2 === 0 ? [a, b, c, d] : [b, a, d, c];
        panel(
          out,
          'frame',
          [
            nudge(diagonal[0], 0.09),
            nudge(lerp(diagonal[0], diagonal[1], 0.035), 0.09),
            nudge(diagonal[2], 0.09),
            nudge(lerp(diagonal[2], diagonal[3], 0.035), 0.09),
          ],
          [0, 0, 1],
          dark,
        );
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
    const midA = lerp(a, d, 0.57);
    const midB = lerp(b, c, 0.57);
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
export const buildSkyline = layered((out) => build(out, 12, 7, 'skyline'), { grade: 0 });
export const buildDistrict = layered((out) => build(out, 19, 10, 'district'), { grade: 0 });
export const buildMaster = layered((out) => build(out, 36, 13, 'master'), { grade: 0 });
